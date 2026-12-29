import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { isSpeechToTextSupported, transcribeAudioBlob } from './VoiceTypingButton';
import { speakStrictIndianText } from '../../services/voiceService';

interface OralAnswerRecorderProps {
  prompt: string;
  modelPhrase?: string;
  oralPrompts?: string[];
  value: string;
  onChange: (val: string) => void;
  onSave?: (val: string) => Promise<void> | void;
  saving?: boolean;
  hideSaveButton?: boolean;
  isKannada?: boolean;
}

export function OralAnswerRecorder({
  prompt,
  modelPhrase,
  oralPrompts,
  value,
  onChange,
  onSave,
  saving,
  hideSaveButton = false,
  isKannada = false,
}: OralAnswerRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micNote, setMicNote] = useState<string>('');
  const [micError, setMicError] = useState<string>('');
  const [speechLang, setSpeechLang] = useState<'kn-IN' | 'en-IN'>(isKannada ? 'kn-IN' : 'en-IN');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const autoStopTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  const speechSupported = isSpeechToTextSupported();
  const micCaptureSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (autoStopTimerRef.current !== null) {
        window.clearTimeout(autoStopTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [audioUrl]);

  const speakModel = () => {
    void speakStrictIndianText({
      text: modelPhrase || oralPrompts?.[0] || prompt,
      language: isKannada ? 'kn' : 'en',
      speed: 'slow',
    });
  };

  const stopOralRecording = () => {
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    setRecording(false);
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // Ignore
    }
  };

  const startOralRecording = async () => {
    setMicNote('');
    setMicError('');
    if (!micCaptureSupported && !speechSupported) {
      setMicError(
        isKannada
          ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್/ಧ್ವನಿ ಟೈಪಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ.'
          : 'Microphone voice input is unavailable on this browser. Please type your response below.'
      );
      return;
    }

    if (!micCaptureSupported) {
      setMicError(
        isKannada
          ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆಡಿಯೋ ರೆಕಾರ್ಡಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ವಾಕ್ಯ ಒತ್ತಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.'
          : 'Audio recording unavailable here. Tap a quick phrase or type below.'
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
        if (autoStopTimerRef.current !== null) {
          window.clearTimeout(autoStopTimerRef.current);
          autoStopTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setRecording(false);

        const rawChunks = chunksRef.current;
        chunksRef.current = [];
        if (rawChunks.length === 0) {
          setMicError(
            isKannada
              ? 'ಯಾವುದೇ ಧ್ವನಿ ದಾಖಲಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಬಳಿ ಮಾತನಾಡಿ.'
              : 'No voice audio captured. Please speak clearly near the mic.'
          );
          return;
        }

        const blob = new Blob(rawChunks, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl((prevUrl) => {
          if (prevUrl) URL.revokeObjectURL(prevUrl);
          return url;
        });

        setTranscribing(true);
        setMicNote(
          isKannada
            ? 'ಧ್ವನಿ ದಾಖಲಾಗಿದೆ! ಪಠ್ಯಕ್ಕೆ ಪರಿವರ್ತಿಸಲಾಗುತ್ತಿದೆ...'
            : 'Audio recorded! Converting your voice into text...'
        );

        try {
          const transcript = await transcribeAudioBlob(blob, speechLang);
          if (transcript) {
            const base = latestValueRef.current.trim();
            const merged = base ? `${base} ${transcript}` : transcript;
            onChange(merged);
            setMicNote(
              isKannada
                ? 'ನಿಮ್ಮ ಧ್ವನಿ ಪಠ್ಯವಾಗಿ ಸೇರಿಸಲಾಗಿದೆ! ಸಲ್ಲಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.'
                : 'Speech transcribed into text! Review or save your answer below.'
            );
          } else {
            setMicNote(
              isKannada
                ? 'ಆಡಿಯೋ ದಾಖಲಾಗಿದೆ. ಕೆಳಗೆ ಕೇಳಿ ಅಥವಾ ಮಾದರಿ ವಾಕ್ಯ ಒತ್ತಿ ಉಳಿಸಿ.'
                : 'Audio recorded! Listen back, or tap a phrase / type if needed before saving.'
            );
          }
        } catch {
          setMicNote(
            isKannada
              ? 'ಆಡಿಯೋ ದಾಖಲಾಗಿದೆ! ಬೇಕಾದರೆ ಪಠ್ಯ ತಿದ್ದುಪಡಿ ಮಾಡಿ ಉಳಿಸಿ.'
              : 'Audio clip recorded! Listen back and save your oral answer below.'
          );
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      setRecording(true);
      setMicNote(
        speechLang === 'kn-IN'
          ? 'ಮಾತನಾಡಿ... ಮುಗಿದ ನಂತರ "ದಾಖಲೆ ನಿಲ್ಲಿಸಿ" ಒತ್ತಿ'
          : 'Speak now... tap "Stop Recording" when done'
      );
      recorder.start();
      autoStopTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 15000);
    } catch {
      setRecording(false);
      setMicError(
        isKannada
          ? 'ಮೈಕ್ರೊಫೋನ್ ಪ್ರವೇಶ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಕೆಳಗಿನ ಮಾದರಿ ವಾಕ್ಯ ಒತ್ತಿ/ಟೈಪ್ ಮಾಡಿ.'
          : 'Microphone access unavailable. Please allow mic permission, tap a phrase, or type below.'
      );
    }
  };

  const effectiveSaveValue =
    value.trim() ||
    (audioUrl
      ? isKannada
        ? 'ಮೌಖಿಕ ಧ್ವನಿ ಉತ್ತರ ದಾಖಲಾಗಿದೆ'
        : 'Recorded oral voice answer'
      : '');

  return (
    <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          {isKannada ? 'ಮಾತನಾಡಿ ಮತ್ತು ಧ್ವನಿ ದಾಖಲಿಸಿ' : 'Speak & Record Oral Answer'}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={speakModel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#1B5FB0]" />
            {isKannada ? 'ಮಾದರಿ ಕೇಳಿ' : 'Hear Example'}
          </button>

          {speechSupported || micCaptureSupported ? (
            <>
              <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-[11px] font-extrabold">
                <button
                  type="button"
                  disabled={recording || transcribing}
                  onClick={() => setSpeechLang('kn-IN')}
                  className={`student-kn px-2 py-1 ${
                    speechLang === 'kn-IN' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                  }`}
                >
                  ಕನ್ನಡ
                </button>
                <button
                  type="button"
                  disabled={recording || transcribing}
                  onClick={() => setSpeechLang('en-IN')}
                  className={`px-2 py-1 ${
                    speechLang === 'en-IN' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                  }`}
                >
                  EN-IN
                </button>
              </div>
              <button
                type="button"
                disabled={transcribing}
                onClick={() => (recording ? stopOralRecording() : void startOralRecording())}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-white transition disabled:opacity-60 ${
                  recording ? 'animate-pulse bg-[#E4572E]' : 'bg-[#0B3C7D] hover:bg-[#093268]'
                }`}
              >
                {transcribing ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#FFC93C]" />
                ) : recording ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4 text-[#FFC93C]" />
                )}
                {transcribing
                  ? isKannada
                    ? 'ಪಠ್ಯಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ...'
                    : 'Transcribing Voice...'
                  : recording
                    ? isKannada
                      ? 'ದಾಖಲೆ ನಿಲ್ಲಿಸಿ'
                      : 'Stop Recording'
                    : isKannada
                      ? 'ನಿಮ್ಮ ಉತ್ತರ ಮಾತನಾಡಿ'
                      : 'Speak Your Answer'}
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-bold text-[#5B6B85]">
              <MicOff className="h-3.5 w-3.5" />
              {isKannada ? 'ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ' : 'Voice input unavailable — use keyboard'}
            </span>
          )}
        </div>
      </div>

      {micNote && (
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E4A]" />
          {micNote}
        </p>
      )}
      {micError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
          {micError}
        </p>
      )}

      {audioUrl && (
        <div className="rounded-xl border border-[#D9E6F5] bg-white p-2.5">
          <p className="mb-1 text-[11px] font-extrabold uppercase text-[#5B6B85]">
            {isKannada ? 'ನಿಮ್ಮ ಧ್ವನಿ ಮರುಕೇಳಿ:' : 'Listen to Your Voice Recording:'}
          </p>
          <audio controls src={audioUrl} className="h-9 w-full" />
        </div>
      )}

      {oralPrompts && oralPrompts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-[#5B6B85]">
            {isKannada ? 'ಸುಲಭ ಮಾದರಿ ವಾಕ್ಯಗಳು:' : 'Quick Spoken Phrases:'}
          </span>
          {oralPrompts.map((phrase) => (
            <button
              key={phrase}
              type="button"
              onClick={() => onChange(phrase)}
              className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                value.trim().toLowerCase() === phrase.trim().toLowerCase()
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                  : 'border-[#4FC3F7] bg-white text-[#0B3C7D] hover:bg-[#FFF8E1]'
              }`}
            >
              “{phrase}”
            </button>
          ))}
        </div>
      )}

      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={
          isKannada
            ? 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿ ಮೂಲಕ ಸೇರಿಸಿ...'
            : 'Type your oral answer here or speak into the mic...'
        }
        className={`${isKannada ? 'student-kn' : 'student-en'} w-full rounded-xl border-2 border-[#D9E6F5] bg-white p-3 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none`}
      />

      {!hideSaveButton && onSave && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={saving || transcribing || !effectiveSaveValue}
            onClick={() => void onSave(effectiveSaveValue)}
            className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4 text-[#FFC93C]" />
            {saving
              ? isKannada
                ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                : 'Saving...'
              : isKannada
                ? 'ಮೌಖಿಕ ಉತ್ತರ ಉಳಿಸಿ ⭐'
                : 'Save Oral Answer ⭐'}
          </button>
        </div>
      )}
    </div>
  );
}
