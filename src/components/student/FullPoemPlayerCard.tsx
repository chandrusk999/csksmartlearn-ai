import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import type { FullPoemEntry } from '../../data/lessonPoems';
import {
  discoverAvailableVoices,
  getStoredVoicePreferences,
  pauseVoicePlayback,
  resolvePreferredVoiceForSlot,
  resumeVoicePlayback,
  setStoredVoicePreferences,
  speakTextWithVoice,
  stopAllVoicePlayback,
  subscribeVoicePreferences,
  type VoiceServiceStatus,
  type VoiceSlotGender,
} from '../../services/voiceService';
import type { StudentVoicePreferences } from '../../types/step4';

interface FullPoemPlayerCardProps {
  poems: FullPoemEntry[];
  isKannada: boolean;
  showKannadaSupport?: boolean;
  defaultExpanded?: boolean;
}

export function FullPoemPlayerCard({
  poems,
  isKannada,
  showKannadaSupport = false,
  defaultExpanded = true,
}: FullPoemPlayerCardProps) {
  const { student, updateVoicePreferences } = useStudentIdentity();
  const [selectedPoemIdx, setSelectedPoemIdx] = useState(0);
  const [expanded, setExpanded] = useState(defaultExpanded);

  const [voiceStatus, setVoiceStatus] = useState<VoiceServiceStatus | null>(null);
  const initialPrefs = useMemo(
    () => student?.voicePreferences || getStoredVoicePreferences(isKannada),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [student?.resumeKeyId, isKannada]
  );
  const [voiceGender, setVoiceGender] = useState<VoiceSlotGender>(initialPrefs.gender);
  const [speed, setSpeed] = useState<'slow' | 'normal'>(initialPrefs.speed);
  const [volume, setVolume] = useState<number>(initialPrefs.volume ?? 1);

  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [activeStanzaIdx, setActiveStanzaIdx] = useState<number | null>(null);
  const [playAllActive, setPlayAllActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isMountedRef = useRef(true);
  const playSequenceIdRef = useRef(0);

  const safePoemIdx = selectedPoemIdx < poems.length ? selectedPoemIdx : 0;
  const activePoem = poems[safePoemIdx];

  useEffect(() => {
    setSelectedPoemIdx(0);
    setActiveStanzaIdx(null);
    setPlayAllActive(false);
    setPlaybackState('idle');
    setErrorMsg('');
  }, [poems]);

  useEffect(() => {
    isMountedRef.current = true;
    void discoverAvailableVoices().then((res) => {
      if (isMountedRef.current) setVoiceStatus(res);
    });

    const unsub = subscribeVoicePreferences((nextPrefs) => {
      if (!isMountedRef.current) return;
      setVoiceGender(nextPrefs.gender);
      setSpeed(nextPrefs.speed);
      setVolume(nextPrefs.volume);
    });

    return () => {
      isMountedRef.current = false;
      playSequenceIdRef.current += 1;
      unsub();
      stopAllVoicePlayback();
    };
  }, []);

  if (!activePoem) return null;

  const poemLang = activePoem.language;
  const resolvedVoiceSlot = resolvePreferredVoiceForSlot(
    voiceStatus,
    poemLang,
    voiceGender
  );
  const activeVoice =
    resolvedVoiceSlot.voice ||
    voiceStatus?.voices.find((v) =>
      poemLang === 'kn'
        ? v.lang.toLowerCase().replace(/_/g, '-').startsWith('kn')
        : v.lang.toLowerCase().replace(/_/g, '-').startsWith('en-in')
    ) ||
    null;

  const persistPrefs = (patch: Partial<StudentVoicePreferences>) => {
    const next: StudentVoicePreferences = {
      language: poemLang,
      gender: patch.gender ?? voiceGender,
      speed: patch.speed ?? speed,
      volume: patch.volume ?? volume,
      updatedAt: new Date().toISOString(),
    };
    setStoredVoicePreferences(next);
    if (student?.resumeKeyId) {
      void updateVoicePreferences(next);
    }
  };

  const handleStop = () => {
    playSequenceIdRef.current += 1;
    stopAllVoicePlayback();
    setPlaybackState('idle');
    setActiveStanzaIdx(null);
    setPlayAllActive(false);
  };

  const speakStanzaAt = async (
    stanzaIdx: number,
    continuous: boolean,
    seqId: number
  ) => {
    if (!isMountedRef.current || playSequenceIdRef.current !== seqId) return;
    const stanza = activePoem.stanzas[stanzaIdx];
    if (!stanza) {
      setPlaybackState('idle');
      setActiveStanzaIdx(null);
      setPlayAllActive(false);
      return;
    }

    setErrorMsg('');
    setActiveStanzaIdx(stanzaIdx);
    setPlayAllActive(continuous);

    const stanzaText = stanza.lines.join('\n');

    await speakTextWithVoice({
      text: stanzaText,
      voice: activeVoice,
      speed,
      volume,
      mode: 'poem',
      onStart: () => {
        if (!isMountedRef.current || playSequenceIdRef.current !== seqId) return;
        setPlaybackState('playing');
      },
      onEnd: () => {
        if (!isMountedRef.current || playSequenceIdRef.current !== seqId) return;
        if (continuous && stanzaIdx + 1 < activePoem.stanzas.length) {
          void speakStanzaAt(stanzaIdx + 1, true, seqId);
        } else {
          setPlaybackState('idle');
          setActiveStanzaIdx(null);
          setPlayAllActive(false);
        }
      },
      onError: (msg) => {
        if (!isMountedRef.current || playSequenceIdRef.current !== seqId) return;
        setErrorMsg(msg);
        setPlaybackState('idle');
        setActiveStanzaIdx(null);
        setPlayAllActive(false);
      },
    });
  };

  const handlePlayFullPoem = () => {
    setExpanded(true);
    playSequenceIdRef.current += 1;
    const seqId = playSequenceIdRef.current;
    void speakStanzaAt(0, true, seqId);
  };

  const handlePlaySingleStanza = (idx: number) => {
    if (playbackState === 'playing' && activeStanzaIdx === idx && !playAllActive) {
      handleStop();
      return;
    }
    playSequenceIdRef.current += 1;
    const seqId = playSequenceIdRef.current;
    void speakStanzaAt(idx, false, seqId);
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

  const displayTitle = isKannada
    ? activePoem.titleKn || activePoem.titleEn
    : activePoem.titleEn;
  const poetDisplay = isKannada
    ? activePoem.poetNameKn || activePoem.poetName
    : activePoem.poetName || activePoem.poetNameKn;

  return (
    <section
      aria-label={isKannada ? 'ಪೂರ್ತಿ ಪದ್ಯ ಮತ್ತು ಹಾಡು' : 'Full Poem & Audio Player'}
      className="rounded-2xl border border-[#D9E6F5] bg-white p-4 sm:p-6"
    >
      {/* Top Bar: Title, Metadata & Primary Play CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
            <Music className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="sh-display text-lg font-extrabold text-[#0B3C7D] sm:text-xl">
              {isKannada
                ? `ಪೂರ್ತಿ ಪದ್ಯ: ${displayTitle}`
                : `Full Poem: ${displayTitle}`}
            </h2>
            <p className="text-xs font-semibold text-[#5B6B85] tabular-nums">
              <span>
                {isKannada
                  ? `${activePoem.stanzas.length} ಚರಣಗಳು · ಕೇಳಿ ಮತ್ತು ಹಾಡಿ`
                  : `${activePoem.stanzas.length} ${activePoem.stanzas.length === 1 ? 'stanza' : 'stanzas'} · Listen & sing along`}
              </span>
              {poetDisplay && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {isKannada ? `ಕವಿ: ${poetDisplay}` : `Poet: ${poetDisplay}`}
                  </span>
                </>
              )}
              {activePoem.sourcePageRange && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>{activePoem.sourcePageRange}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Transport & Expand Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!activeVoice}
            onClick={handlePlayFullPoem}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#1B5FB0] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current text-[#FFC93C]" />
            <span>
              {isKannada
                ? playbackState !== 'idle' && playAllActive
                  ? 'ಮತ್ತೆ ಹಾಡಿ'
                  : 'ಪೂರ್ತಿ ಪದ್ಯ ಹಾಡು ಕೇಳಿ'
                : playbackState !== 'idle' && playAllActive
                  ? 'Replay Song'
                  : 'Play Full Poem'}
            </span>
          </button>

          {playbackState !== 'idle' && (
            <>
              <button
                type="button"
                onClick={handlePauseOrResume}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:border-[#0B3C7D] whitespace-nowrap shrink-0"
              >
                {playbackState === 'paused' ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
                <span>
                  {playbackState === 'paused'
                    ? isKannada
                      ? 'ಮುಂದುವರಿಸಿ'
                      : 'Resume'
                    : isKannada
                      ? 'ವಿರಾಮ'
                      : 'Pause'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:border-[#0B3C7D] whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>{isKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85] transition hover:border-[#0B3C7D] hover:text-[#0B3C7D] whitespace-nowrap shrink-0"
            aria-expanded={expanded}
          >
            <span>
              {expanded
                ? isKannada
                  ? 'ಮರೆಮಾಡಿ'
                  : 'Hide Poem'
                : isKannada
                  ? 'ಪದ್ಯ ತೋರಿಸಿ'
                  : 'Show Poem'}
            </span>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Multi-Poem Switcher inside the Lesson (only when lesson contains 2+ poems/rhymes) */}
      {poems.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F4F9FF] p-1">
          {poems.map((p, idx) => {
            const selected = idx === safePoemIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  handleStop();
                  setSelectedPoemIdx(idx);
                  setExpanded(true);
                }}
                className={`rounded-lg px-3 py-2 text-xs font-extrabold transition whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#0B3C7D] text-white'
                    : 'text-[#5B6B85] hover:bg-white hover:text-[#0B3C7D]'
                }`}
              >
                {isKannada ? p.titleKn || p.titleEn : p.titleEn}
              </button>
            );
          })}
        </div>
      )}

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-[#E6EFF9] pt-4">
          {/* Compact Voice & Pace Toolbar synced with Common Voice */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] font-extrabold">
                {(['female', 'male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      handleStop();
                      setVoiceGender(g);
                      persistPrefs({ gender: g });
                    }}
                    className={`px-3 py-1.5 transition whitespace-nowrap shrink-0 ${
                      voiceGender === g
                        ? 'bg-[#0B3C7D] text-white'
                        : 'text-[#5B6B85] hover:text-[#0B3C7D]'
                    }`}
                  >
                    {g === 'female'
                      ? isKannada
                        ? 'ಮಹಿಳಾ ಧ್ವನಿ'
                        : 'Female Voice'
                      : isKannada
                        ? 'ಪುರುಷ ಧ್ವನಿ'
                        : 'Male Voice'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextSpeed = speed === 'normal' ? 'slow' : 'normal';
                  setSpeed(nextSpeed);
                  persistPrefs({ speed: nextSpeed });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-extrabold transition whitespace-nowrap shrink-0 ${
                  speed === 'slow'
                    ? 'border-[#FFC93C] bg-[#FFFBEB] text-[#8A5A00]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {isKannada
                    ? `ವೇಗ: ${speed === 'slow' ? 'ನಿಧಾನ (ಕಲಿಯಲು)' : 'ಸಾಮಾನ್ಯ (ಹಾಡು)'}`
                    : `Pace: ${speed === 'slow' ? 'Slow (Sing Along)' : 'Normal'}`}
                </span>
              </button>
            </div>

            {activeVoice && (
              <span className="font-semibold text-[#5B6B85]">
                {activeVoice.label}
              </span>
            )}
          </div>

          {!activeVoice && voiceStatus && (
            <p className="rounded-xl border border-[#FFC93C] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#8A5A00]">
              {isKannada ? resolvedVoiceSlot.honestNoteKn : resolvedVoiceSlot.honestNote}
            </p>
          )}

          {/* Complete Stanza-by-Stanza Poem Verses */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {activePoem.stanzas.map((stanza, idx) => {
              const isSinging = activeStanzaIdx === idx && playbackState !== 'idle';
              return (
                <article
                  key={`${activePoem.id}-stanza-${stanza.stanzaNumber}`}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition ${
                    isSinging
                      ? 'border-[#FFC93C] bg-[#FFFBEB]'
                      : 'border-[#E6EFF9] bg-[#F7FBFF]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0] tabular-nums">
                        {isKannada
                          ? `ಚರಣ ${String(stanza.stanzaNumber).padStart(2, '0')}`
                          : `Stanza ${String(stanza.stanzaNumber).padStart(2, '0')}`}
                        {isSinging && (
                          <span className="ml-2 text-[#8A5A00]">
                            {isKannada ? '· ಹಾಡಲಾಗುತ್ತಿದೆ ♪' : '· Singing Now ♪'}
                          </span>
                        )}
                      </p>
                      <div
                        className={`space-y-1 pt-1 text-base leading-relaxed text-[#0B3C7D] sm:text-lg ${
                          poemLang === 'kn' ? 'student-kn font-bold' : 'student-en font-bold'
                        }`}
                      >
                        {stanza.lines.map((line, lineIdx) => (
                          <p key={lineIdx}>{line}</p>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!activeVoice}
                      onClick={() => handlePlaySingleStanza(idx)}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition whitespace-nowrap ${
                        isSinging
                          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                      } disabled:opacity-50`}
                      aria-label={
                        isKannada
                          ? `ಚರಣ ${stanza.stanzaNumber} ಕೇಳಿ`
                          : `Listen to stanza ${stanza.stanzaNumber}`
                      }
                    >
                      {isSinging && !playAllActive ? (
                        <>
                          <Square className="h-3.5 w-3.5 fill-current" />
                          <span>{isKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop'}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>{isKannada ? 'ಕೇಳಿ' : 'Play'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {((showKannadaSupport && stanza.meaningHintKn) ||
                    (isKannada && stanza.meaningHintKn) ||
                    (!isKannada && stanza.meaningHint)) && (
                    <p className="student-kn border-t border-[#E6EFF9] pt-2 text-xs font-semibold text-[#5B6B85]">
                      {isKannada || showKannadaSupport
                        ? stanza.meaningHintKn || stanza.meaningHint
                        : stanza.meaningHint}
                    </p>
                  )}
                </article>
              );
            })}
          </div>

          {errorMsg && (
            <p className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
              {errorMsg}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
