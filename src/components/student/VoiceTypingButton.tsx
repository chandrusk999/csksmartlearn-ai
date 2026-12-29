import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff } from 'lucide-react';

interface SpeechRecognitionResultAlternative {
  transcript?: string;
}

interface SpeechRecognitionResultItem {
  isFinal?: boolean;
  length: number;
  [index: number]: SpeechRecognitionResultAlternative | undefined;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives?: number;
  onresult: (event: {
    resultIndex?: number;
    results: ArrayLike<SpeechRecognitionResultItem>;
  }) => void;
  onerror: (event: { error?: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecConstructor = new () => SpeechRecognitionInstance;

let preferServerTranscription = false;

export function isSpeechToTextSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecConstructor;
    webkitSpeechRecognition?: SpeechRecConstructor;
  };
  const hasWebSpeech = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  const hasMicRecorder =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';
  return hasWebSpeech || hasMicRecorder;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

export async function transcribeAudioBlob(
  blob: Blob,
  language: 'kn-IN' | 'en-IN'
): Promise<string> {
  const audioBase64 = await blobToBase64(blob);
  const resp = await fetch('/api/public/transcribe-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audioBase64,
      mimeType: blob.type || 'audio/webm',
      language,
    }),
  });
  const data = (await resp.json().catch(() => ({}))) as { text?: string; error?: string };
  if (!resp.ok) {
    throw new Error(data.error || 'Could not convert voice to text.');
  }
  return (data.text || '').trim();
}

interface VoiceTypingButtonProps {
  currentValue: string;
  onChange: (nextValue: string) => void;
  defaultLang?: 'kn-IN' | 'en-IN';
  isKannada?: boolean;
  compact?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Reliable Voice-to-Text control supporting Kannada (kn-IN) and Indian English (en-IN).
 * Uses live SpeechRecognition with interim streaming + automatic MediaRecorder -> Gemini
 * server transcription fallback whenever Web Speech fails or is unavailable.
 */
export function VoiceTypingButton({
  currentValue,
  onChange,
  defaultLang = 'en-IN',
  isKannada = false,
  compact = false,
  disabled = false,
  className = '',
}: VoiceTypingButtonProps) {
  const supported = isSpeechToTextSupported();
  const [speechLang, setSpeechLang] = useState<'kn-IN' | 'en-IN'>(
    defaultLang === 'kn-IN' || isKannada ? 'kn-IN' : 'en-IN'
  );
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const recRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const autoStopTimerRef = useRef<number | null>(null);
  const manualStopRef = useRef(false);
  const emittedInSessionRef = useRef(false);
  const latestInterimRef = useRef('');
  const latestValueRef = useRef(currentValue);
  latestValueRef.current = currentValue;

  const appendRecognizedText = (recognized: string) => {
    const clean = recognized.trim();
    if (!clean) return false;
    const base = latestValueRef.current.trim();
    const merged = base ? `${base} ${clean}` : clean;
    latestValueRef.current = merged;
    onChange(merged);
    emittedInSessionRef.current = true;
    return true;
  };

  const cleanupStreamsAndTimers = () => {
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      try {
        recRef.current?.abort?.();
        recRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore cleanup errors
      }
      cleanupStreamsAndTimers();
    };
  }, []);

  if (!supported) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-2.5 py-1.5 text-[11px] font-bold text-[#5B6B85] ${className}`}
      >
        <MicOff className="h-3.5 w-3.5 shrink-0 text-[#8B9BB4]" />
        <span className={isKannada ? 'student-kn' : ''}>
          {isKannada
            ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ — ಕೀಬೋರ್ಡ್ ಮೂಲಕ ಟೈಪ್ ಮಾಡಿ.'
            : 'Voice typing unavailable on this browser — please use keyboard input.'}
        </span>
      </div>
    );
  }

  const startRecorderTranscription = async () => {
    setErrorMessage('');
    setInterimText('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setListening(false);
      setErrorMessage(
        isKannada
          ? 'ಮೈಕ್ರೊಫೋನ್ ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೀಬೋರ್ಡ್ ಮೂಲಕ ಟೈಪ್ ಮಾಡಿ.'
          : 'Microphone recording is unavailable in this browser. Please type manually.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : '';
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        cleanupStreamsAndTimers();
        setListening(false);
        const rawChunks = chunksRef.current;
        chunksRef.current = [];
        if (rawChunks.length === 0) {
          setErrorMessage(
            isKannada
              ? 'ಯಾವುದೇ ಧ್ವನಿ ದಾಖಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಬಳಿ ಮಾತನಾಡಿ.'
              : 'No voice audio captured. Please speak clearly and try again.'
          );
          return;
        }
        const blob = new Blob(rawChunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 256) {
          setErrorMessage(
            isKannada
              ? 'ಧ್ವನಿ ತುಂಬಾ ಚಿಕ್ಕದಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.'
              : 'Audio clip was too short. Please speak clearly and tap Stop.'
          );
          return;
        }

        setTranscribing(true);
        setStatusMessage(
          speechLang === 'kn-IN'
            ? 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಕನ್ನಡ ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...'
            : 'Converting your voice into text...'
        );
        try {
          const text = await transcribeAudioBlob(blob, speechLang);
          if (text) {
            appendRecognizedText(text);
            setErrorMessage('');
            setStatusMessage(
              speechLang === 'kn-IN'
                ? 'ಧ್ವನಿ ಪಠ್ಯ ಸೇರಿಸಲಾಗಿದೆ. ಬೇಕಾದರೆ ಸಲ್ಲಿಸುವ ಮೊದಲು ತಿದ್ದುಪಡಿ ಮಾಡಿ.'
                : 'Speech text added! You can edit it before submitting.'
            );
          } else {
            setStatusMessage('');
            setErrorMessage(
              isKannada
                ? 'ಯಾವುದೇ ಪದಗಳು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.'
                : 'No clear speech was detected. Please speak again near the mic.'
            );
          }
        } catch (err) {
          setStatusMessage('');
          setErrorMessage(
            err instanceof Error
              ? err.message
              : isKannada
                ? 'ಧ್ವನಿ ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
                : 'Could not convert speech to text.'
          );
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setListening(true);
      setStatusMessage(
        speechLang === 'kn-IN'
          ? 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ — ಮುಗಿದ ನಂತರ "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ" ಒತ್ತಿ!'
          : 'Speak now — tap "Stop Mic" when you finish!'
      );
      autoStopTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 15000);
    } catch {
      cleanupStreamsAndTimers();
      setListening(false);
      setErrorMessage(
        isKannada
          ? 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ ಅಥವಾ ಮೈಕ್ ಲಭ್ಯವಿಲ್ಲ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'
          : 'Microphone access denied or unavailable. Allow mic permission in your browser or type manually.'
      );
    }
  };

  const stopListening = () => {
    manualStopRef.current = true;
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // Ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
      return;
    }
    if (latestInterimRef.current.trim() && !emittedInSessionRef.current) {
      appendRecognizedText(latestInterimRef.current);
    }
    latestInterimRef.current = '';
    setInterimText('');
    setListening(false);
  };

  const startListening = () => {
    if (transcribing) return;
    setErrorMessage('');
    setStatusMessage('');
    setInterimText('');
    latestInterimRef.current = '';
    emittedInSessionRef.current = false;
    manualStopRef.current = false;

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecConstructor;
      webkitSpeechRecognition?: SpeechRecConstructor;
    };
    const RecCtor = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (preferServerTranscription || !RecCtor) {
      void startRecorderTranscription();
      return;
    }

    try {
      try {
        recRef.current?.abort?.();
      } catch {
        // Ignore previous instance cleanup
      }

      const rec = new RecCtor();
      rec.lang = speechLang;
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 3;

      const committedResultIndexes = new Set<number>();

      rec.onresult = (event) => {
        const startIdx = event.resultIndex || 0;
        const interimParts: string[] = [];
        const finalParts: string[] = [];

        for (let i = startIdx; i < event.results.length; i += 1) {
          const item = event.results[i];
          const t = item?.[0]?.transcript?.trim();
          if (!t) continue;
          if (item.isFinal) {
            if (!committedResultIndexes.has(i)) {
              committedResultIndexes.add(i);
              finalParts.push(t);
            }
          } else {
            interimParts.push(t);
          }
        }

        const interimCombined = interimParts.join(' ').trim();
        latestInterimRef.current = interimCombined;
        setInterimText(interimCombined);

        const finalCombined = finalParts.join(' ').trim();
        if (finalCombined) {
          appendRecognizedText(finalCombined);
          latestInterimRef.current = '';
          setInterimText('');
          setStatusMessage(
            speechLang === 'kn-IN'
              ? 'ಧ್ವನಿ ಪಠ್ಯ ಸೇರಿಸಲಾಗಿದೆ. ಬೇಕಾದರೆ ತಿದ್ದುಪಡಿ ಮಾಡಿ.'
              : 'Speech text added! You can edit it before submitting.'
          );
        }
      };

      rec.onerror = (event) => {
        const code = event.error || 'unknown';
        recRef.current = null;
        setListening(false);
        setInterimText('');

        if (
          code === 'network' ||
          code === 'service-not-allowed' ||
          code === 'language-not-supported' ||
          code === 'language-unavailable'
        ) {
          preferServerTranscription = true;
          setStatusMessage(
            speechLang === 'kn-IN'
              ? 'ಪರ್ಯಾಯ ಧ್ವನಿ ದಾಖಲೆ ಮೋಡ್‌ಗೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ...'
              : 'Switching to reliable voice recording mode...'
          );
          void startRecorderTranscription();
          return;
        }

        if (code === 'not-allowed') {
          setErrorMessage(
            isKannada
              ? 'ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'
              : 'Microphone permission denied. Allow mic access in browser settings or type manually.'
          );
        } else if (code === 'no-speech') {
          setErrorMessage(
            isKannada
              ? 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗಿನ ರೆಕಾರ್ಡ್ ಮೋಡ್ ಬಳಸಿ.'
              : 'No speech heard. Speak near the mic or tap Voice Type again.'
          );
        } else if (code === 'audio-capture') {
          setErrorMessage(
            isKannada
              ? 'ಮೈಕ್ರೊಫೋನ್ ಕಂಡುಬಂದಿಲ್ಲ. ನಿಮ್ಮ ಸಾಧನದ ಮೈಕ್ ಪರಿಶೀಲಿಸಿ.'
              : 'No microphone found on this device.'
          );
        } else if (code !== 'aborted') {
          preferServerTranscription = true;
          void startRecorderTranscription();
        }
      };

      rec.onend = () => {
        recRef.current = null;
        if (latestInterimRef.current.trim() && !emittedInSessionRef.current) {
          const ok = appendRecognizedText(latestInterimRef.current);
          if (ok) {
            setStatusMessage(
              speechLang === 'kn-IN'
                ? 'ಧ್ವನಿ ಪಠ್ಯ ಸೇರಿಸಲಾಗಿದೆ!'
                : 'Speech text added!'
            );
          }
        }
        latestInterimRef.current = '';
        setInterimText('');
        setListening(false);
      };

      recRef.current = rec;
      setListening(true);
      setStatusMessage(
        speechLang === 'kn-IN'
          ? 'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಲಾಗುತ್ತಿದೆ... ಮಾತನಾಡಿ'
          : 'Listening in Indian English... speak now'
      );
      rec.start();
    } catch {
      preferServerTranscription = true;
      void startRecorderTranscription();
    }
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-[11px] font-extrabold">
          <button
            type="button"
            disabled={disabled || listening || transcribing}
            onClick={() => setSpeechLang('kn-IN')}
            className={`student-kn px-2.5 py-1.5 transition ${
              speechLang === 'kn-IN' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
            }`}
          >
            ಕನ್ನಡ (KN)
          </button>
          <button
            type="button"
            disabled={disabled || listening || transcribing}
            onClick={() => setSpeechLang('en-IN')}
            className={`px-2.5 py-1.5 transition ${
              speechLang === 'en-IN' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
            }`}
          >
            Indian EN
          </button>
        </div>

        <button
          type="button"
          disabled={disabled || transcribing}
          onClick={() => (listening ? stopListening() : startListening())}
          className={`inline-flex items-center gap-1.5 rounded-xl font-extrabold text-white transition disabled:opacity-50 ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
          } ${
            listening
              ? 'animate-pulse bg-[#E4572E] hover:bg-[#C7431D]'
              : 'bg-[#0B3C7D] hover:bg-[#093268]'
          }`}
        >
          {transcribing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#FFC93C]" />
          ) : listening ? (
            <MicOff className="h-3.5 w-3.5" />
          ) : (
            <Mic className="h-3.5 w-3.5 text-[#FFC93C]" />
          )}
          <span>
            {transcribing
              ? isKannada
                ? 'ಪಠ್ಯಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ...'
                : 'Converting Voice...'
              : listening
                ? isKannada
                  ? 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ'
                  : 'Stop Mic'
                : isKannada
                  ? 'ಧ್ವನಿ ಟೈಪಿಂಗ್'
                  : 'Voice Type'}
          </span>
        </button>

        {!listening && !transcribing && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              preferServerTranscription = true;
              void startRecorderTranscription();
            }}
            className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-2.5 py-1.5 text-[11px] font-extrabold text-[#1B5FB0] hover:border-[#0B3C7D]"
            title={
              isKannada
                ? 'ಧ್ವನಿ ಟೈಪಿಂಗ್ ಕೆಲಸ ಮಾಡದಿದ್ದರೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ ಪಠ್ಯ ಪಡೆಯಿರಿ'
                : 'Record audio and convert to text automatically'
            }
          >
            {isKannada ? '🎙️ ರೆಕಾರ್ಡ್ → ಪಠ್ಯ' : '🎙️ Record → Text'}
          </button>
        )}
      </div>

      {interimText && (
        <p className="rounded-lg border border-[#B9D5F7] bg-[#EEF6FF] px-2.5 py-1 text-xs font-bold text-[#0B3C7D]">
          … {interimText}
        </p>
      )}
      {statusMessage && (
        <p className="text-[11px] font-bold text-[#14532D]">{statusMessage}</p>
      )}
      {errorMessage && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
