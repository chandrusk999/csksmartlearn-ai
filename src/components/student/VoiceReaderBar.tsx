import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import {
  buildSlotId,
  discoverAvailableVoices,
  getStoredVoicePreferences,
  isStrictIndianVoice,
  pauseVoicePlayback,
  resolvePreferredVoiceForSlot,
  resumeVoicePlayback,
  setCurrentVoiceVolume,
  setStoredVoicePreferences,
  speakTextWithVoice,
  splitIntoSentences,
  stopAllVoicePlayback,
  subscribeVoicePreferences,
  type DiscoveredVoiceOption,
  type VoiceServiceStatus,
  type VoiceSlotGender,
  type VoiceSlotLanguage,
} from '../../services/voiceService';
import type { StudentVoicePreferences } from '../../types/step4';

interface VoiceReaderBarProps {
  textEn?: string;
  textKn?: string;
  label?: string;
  compact?: boolean;
  isKannada?: boolean;
}

export function VoiceReaderBar({
  textEn = '',
  textKn = '',
  label,
  compact = false,
  isKannada = false,
}: VoiceReaderBarProps) {
  const { student, updateVoicePreferences } = useStudentIdentity();
  const resolvedLabel = label ?? (isKannada ? 'ಧ್ವನಿ ಓದು ಮತ್ತು ಧ್ವನಿ ಆಯ್ಕೆ' : 'Voice Reader & Common Voice');
  const [status, setStatus] = useState<VoiceServiceStatus | null>(null);

  const initialPrefs = useMemo(
    () => student?.voicePreferences || getStoredVoicePreferences(isKannada || (!textEn.trim() && Boolean(textKn.trim()))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [student?.resumeKeyId]
  );

  const [voiceLanguage, setVoiceLanguage] = useState<VoiceSlotLanguage>(
    !textEn.trim() && textKn.trim()
      ? 'kn'
      : textEn.trim() && !textKn.trim()
        ? 'en'
        : initialPrefs.language
  );
  const [voiceGender, setVoiceGender] = useState<VoiceSlotGender>(initialPrefs.gender);
  const [speed, setSpeed] = useState<'slow' | 'normal'>(initialPrefs.speed);
  const [volume, setVolume] = useState<number>(initialPrefs.volume ?? 1);
  const [overrideVoiceId, setOverrideVoiceId] = useState<string>(initialPrefs.selectedVoiceId || '');

  const [sentenceMode, setSentenceMode] = useState(false);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [activeCharRange, setActiveCharRange] = useState<{ start: number; length: number } | null>(null);
  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const isMountedRef = useRef(true);

  const activeText = useMemo(() => {
    if (voiceLanguage === 'kn' && textKn.trim()) return textKn.trim();
    if (textEn.trim()) return textEn.trim();
    return textKn.trim();
  }, [voiceLanguage, textEn, textKn]);

  const sentences = useMemo(() => splitIntoSentences(activeText), [activeText]);

  useEffect(() => {
    isMountedRef.current = true;
    void discoverAvailableVoices().then((res) => {
      if (!isMountedRef.current) return;
      setStatus(res);
    });

    const unsub = subscribeVoicePreferences((nextPrefs) => {
      if (!isMountedRef.current) return;
      setVoiceGender(nextPrefs.gender);
      setSpeed(nextPrefs.speed);
      setVolume(nextPrefs.volume);
      if (nextPrefs.selectedVoiceId !== undefined) {
        setOverrideVoiceId(nextPrefs.selectedVoiceId || '');
      }
      if (
        (nextPrefs.language === 'kn' && textKn.trim()) ||
        (nextPrefs.language === 'en' && textEn.trim())
      ) {
        setVoiceLanguage(nextPrefs.language);
      }
    });

    return () => {
      isMountedRef.current = false;
      unsub();
      stopAllVoicePlayback();
    };
  }, [textEn, textKn]);

  const persistPrefs = (patch: Partial<StudentVoicePreferences>) => {
    const next: StudentVoicePreferences = {
      language: patch.language ?? voiceLanguage,
      gender: patch.gender ?? voiceGender,
      speed: patch.speed ?? speed,
      volume: patch.volume ?? volume,
      selectedVoiceId: patch.selectedVoiceId !== undefined ? patch.selectedVoiceId : overrideVoiceId || undefined,
      updatedAt: new Date().toISOString(),
    };
    setStoredVoicePreferences(next);
    if (student?.resumeKeyId) {
      void updateVoicePreferences(next);
    }
  };

  const resolvedSlot = useMemo(
    () => resolvePreferredVoiceForSlot(status, voiceLanguage, voiceGender, overrideVoiceId || undefined),
    [status, voiceLanguage, voiceGender, overrideVoiceId]
  );

  // Manual explicit voice ONLY if selected cleanly from genuine Indian/Kannada voices
  const activeVoice: DiscoveredVoiceOption | null = useMemo(() => {
    if (overrideVoiceId && status) {
      const picked = status.voices.find((v) => v.id === overrideVoiceId && isStrictIndianVoice(v));
      if (picked) return picked;
    }
    return resolvedSlot.voice;
  }, [overrideVoiceId, status, resolvedSlot.voice]);

  const playCurrent = async (overrideIndex?: number) => {
    setErrorMsg('');
    setActiveCharRange(null);
    const idx = overrideIndex ?? sentenceIndex;
    const textToSpeak = sentenceMode ? sentences[idx] || activeText : activeText;
    if (!textToSpeak) return;

    await speakTextWithVoice({
      text: textToSpeak,
      voice: activeVoice,
      speed,
      volume,
      onStart: () => {
        if (isMountedRef.current) setPlaybackState('playing');
      },
      onWordBoundary: (charIndex, charLength) => {
        if (isMountedRef.current) {
          setActiveCharRange({ start: charIndex, length: charLength });
        }
      },
      onEnd: () => {
        if (isMountedRef.current) {
          setPlaybackState('idle');
          setActiveCharRange(null);
        }
      },
      onError: (msg) => {
        if (isMountedRef.current) {
          setErrorMsg(msg);
          setPlaybackState('idle');
          setActiveCharRange(null);
        }
      },
    });
  };

  const handlePauseOrResume = () => {
    if (playbackState === 'playing') {
      pauseVoicePlayback();
      setPlaybackState('paused');
    } else if (playbackState === 'paused') {
      resumeVoicePlayback();
      setPlaybackState('playing');
    }
  };

  const handleStop = () => {
    stopAllVoicePlayback();
    setPlaybackState('idle');
    setActiveCharRange(null);
  };

  const handleStepSentence = (delta: number) => {
    if (sentences.length === 0) return;
    const nextIdx = Math.max(0, Math.min(sentences.length - 1, sentenceIndex + delta));
    setSentenceIndex(nextIdx);
    setSentenceMode(true);
    void playCurrent(nextIdx);
  };

  if (!activeText) return null;

  const noVoiceAtAll = status !== null && status.voices.length === 0;
  const currentSlotInfo = status?.slots[buildSlotId(voiceLanguage, voiceGender)];

  const displayedHighlightText = sentenceMode ? sentences[sentenceIndex] || activeText : activeText;
  const renderHighlightedText = () => {
    if (
      !activeCharRange ||
      playbackState === 'idle' ||
      activeCharRange.start < 0 ||
      activeCharRange.start >= displayedHighlightText.length
    ) {
      return displayedHighlightText;
    }
    const start = activeCharRange.start;
    const len =
      activeCharRange.length > 0
        ? activeCharRange.length
        : Math.max(1, displayedHighlightText.slice(start).search(/\s|$/) || 1);
    const before = displayedHighlightText.slice(0, start);
    const word = displayedHighlightText.slice(start, start + len);
    const after = displayedHighlightText.slice(start + len);
    return (
      <>
        {before}
        <mark className="rounded bg-[#FFC93C] px-1 text-[#0B3C7D] font-extrabold">{word}</mark>
        {after}
      </>
    );
  };

  return (
    <div
      className={`rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Top Row: Title, Language & Gender Voice Selection + Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B3C7D] text-[#FFC93C]">
            {noVoiceAtAll || !activeVoice ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              {resolvedLabel}
            </p>
            <p className="text-[11px] font-semibold text-[#5B6B85]">
              {activeVoice
                ? isKannada
                  ? `${currentSlotInfo?.languageLabelKn || ''} ${currentSlotInfo?.genderLabelKn || ''} • ${activeVoice.label}`
                  : `${currentSlotInfo?.languageLabel || ''} ${currentSlotInfo?.genderLabel || ''} • ${activeVoice.label}`
                : isKannada
                  ? resolvedSlot.honestNoteKn
                  : resolvedSlot.honestNote}
            </p>
          </div>
        </div>

        {/* Playback Transport Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!activeVoice}
            onClick={() => void playCurrent()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0B3C7D] px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#093268] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 text-[#FFC93C]" />
            {isKannada ? 'ಕೇಳಿ (Play)' : 'Play'}
          </button>

          {playbackState !== 'idle' && (
            <>
              <button
                type="button"
                onClick={handlePauseOrResume}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Pause className="h-3.5 w-3.5" />
                {playbackState === 'paused'
                  ? isKannada
                    ? 'ಮುಂದುವರಿಸಿ'
                    : 'Resume'
                  : isKannada
                    ? 'ವಿರಾಮ'
                    : 'Pause'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Square className="h-3.5 w-3.5" />
                {isKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}
              </button>
            </>
          )}

          <button
            type="button"
            disabled={!activeVoice}
            onClick={() => void playCurrent()}
            title={isKannada ? 'ಮತ್ತೆ ಕೇಳಿ' : 'Replay'}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isKannada ? 'ಮತ್ತೆ ಕೇಳಿ' : 'Replay'}
          </button>
        </div>
      </div>

      {/* Common Language & Male / Female Selector + Speed & Volume */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#D9E6F5] pt-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Selection: Kannada vs Indian English */}
          <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                handleStop();
                setVoiceLanguage('kn');
                setOverrideVoiceId('');
                setSentenceIndex(0);
                persistPrefs({ language: 'kn', selectedVoiceId: '' });
              }}
              className={`student-kn px-2.5 py-1.5 transition ${
                voiceLanguage === 'kn' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
              }`}
            >
              ಕನ್ನಡ (Kannada)
            </button>
            <button
              type="button"
              onClick={() => {
                handleStop();
                setVoiceLanguage('en');
                setOverrideVoiceId('');
                setSentenceIndex(0);
                persistPrefs({ language: 'en', selectedVoiceId: '' });
              }}
              className={`px-2.5 py-1.5 transition ${
                voiceLanguage === 'en' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
              }`}
            >
              Indian English
            </button>
          </div>

          {/* Gender Selection: Female vs Male with Honest Availability Dot */}
          <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-xs font-extrabold">
            {(['female', 'male'] as const).map((g) => {
              const slot = status?.slots[buildSlotId(voiceLanguage, g)];
              const active = voiceGender === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    handleStop();
                    setVoiceGender(g);
                    setOverrideVoiceId('');
                    persistPrefs({ gender: g, selectedVoiceId: '' });
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 transition ${
                    active ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      slot?.available ? 'bg-[#2E9E4A]' : 'bg-amber-400'
                    }`}
                  />
                  <span>
                    {g === 'female'
                      ? isKannada
                        ? 'ಮಹಿಳಾ ಧ್ವನಿ (Female)'
                        : 'Female Voice'
                      : isKannada
                        ? 'ಪುರುಷ ಧ್ವನಿ (Male)'
                        : 'Male Voice'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Speed + Volume Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextSpeed = speed === 'normal' ? 'slow' : 'normal';
              setSpeed(nextSpeed);
              persistPrefs({ speed: nextSpeed });
            }}
            className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
              speed === 'slow'
                ? 'border-amber-400 bg-amber-50 text-amber-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isKannada
              ? `ವೇಗ: ${speed === 'slow' ? 'ನಿಧಾನ (0.85x)' : 'ಸಾಮಾನ್ಯ (1x)'}`
              : `Speed: ${speed === 'slow' ? 'Slow' : 'Normal'}`}
          </button>

          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700">
            <Volume2 className="h-3.5 w-3.5 text-[#0B3C7D]" />
            <span>{Math.round(volume * 100)}%</span>
            <input
              type="range"
              min={20}
              max={100}
              step={10}
              value={Math.round(volume * 100)}
              onChange={(e) => {
                const nextVol = Number(e.target.value) / 100;
                setVolume(nextVol);
                setCurrentVoiceVolume(nextVol);
                persistPrefs({ volume: nextVol });
              }}
              aria-label={isKannada ? 'ಧ್ವನಿ ಪ್ರಮಾಣ' : 'Voice Volume'}
              className="h-1.5 w-16 accent-[#0B3C7D]"
            />
          </label>
        </div>
      </div>

      {/* Honest availability note + optional raw device voice selector when needed */}
      {status && !resolvedSlot.exactSlotAvailable && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <div className="flex items-start gap-2 font-semibold">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>{isKannada ? resolvedSlot.honestNoteKn : resolvedSlot.honestNote}</span>
          </div>
          {status.voices.length > 0 && (
            <select
              value={overrideVoiceId}
              onChange={(e) => {
                const nextId = e.target.value;
                setOverrideVoiceId(nextId);
                persistPrefs({ selectedVoiceId: nextId });
              }}
              className="max-w-[260px] rounded-lg border border-amber-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700"
            >
              <option value="">
                {isKannada ? 'ಲಭ್ಯವಿರುವ ಧ್ವನಿ ಆಯ್ಕೆಮಾಡಿ...' : 'Select an available device voice...'}
              </option>
              {status.voices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Sentence-by-Sentence + Word Highlight View */}
      {!compact && sentences.length > 1 && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#D9E6F5] pt-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={sentenceMode}
              onChange={(e) => setSentenceMode(e.target.checked)}
              className="rounded border-slate-300 text-[#0B3C7D]"
            />
            {isKannada ? 'ವಾಕ್ಯ-ವಾಕ್ಯವಾಗಿ ಓದಿ' : 'Sentence-by-Sentence Highlight'}
          </label>
          {sentenceMode && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleStepSentence(-1)}
                disabled={sentenceIndex === 0}
                className="rounded border border-slate-300 bg-white p-1 text-slate-700 disabled:opacity-40"
                title={isKannada ? 'ಹಿಂದಿನ ವಾಕ್ಯ' : 'Previous sentence'}
              >
                <SkipBack className="h-3.5 w-3.5" />
              </button>
              <span className="text-xs font-semibold text-slate-600">
                {sentenceIndex + 1}/{sentences.length}
              </span>
              <button
                type="button"
                onClick={() => handleStepSentence(1)}
                disabled={sentenceIndex >= sentences.length - 1}
                className="rounded border border-slate-300 bg-white p-1 text-slate-700 disabled:opacity-40"
                title={isKannada ? 'ಮುಂದಿನ ವಾಕ್ಯ' : 'Next sentence'}
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {(sentenceMode || playbackState !== 'idle') && displayedHighlightText && (
        <div className="mt-2 rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs leading-relaxed text-[#1D2B45]">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold text-[#0B3C7D]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E4A]" />
            <span>
              {sentenceMode
                ? isKannada
                  ? `ವಾಕ್ಯ ${sentenceIndex + 1} / ${sentences.length}`
                  : `Sentence ${sentenceIndex + 1} of ${sentences.length}`
                : isKannada
                  ? 'ಪ್ರಸ್ತುತ ಓದುತ್ತಿರುವ ಪಠ್ಯ'
                  : 'Currently Reading'}
            </span>
          </div>
          <p className={voiceLanguage === 'kn' ? 'student-kn font-bold' : 'student-en font-bold'}>
            {renderHighlightedText()}
          </p>
        </div>
      )}

      {errorMsg && (
        <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
          {errorMsg}
        </p>
      )}
    </div>
  );
}
