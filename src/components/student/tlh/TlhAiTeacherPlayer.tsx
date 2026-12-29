import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  TLH_TEXTBOOK_PDF_URL,
  type TlhSceneData,
} from '../../../data/twoLittleHandsClassroomData';
import {
  FIVE_E_STAGES,
  type AiTeacherStep,
  type FiveEStageId,
} from '../../../data/twoLittleHands5EPlanData';
import { SafeImage } from '../../SafeImage';
import { PdfPagePreview } from '../PdfPagePreview';
import {
  pauseTlhAudio,
  resumeTlhAudio,
  singPoemText,
  speakEnglishText,
  speakExplanationText,
  stopEnglishSpeech,
  TlhAudioStatusBanner,
  TlhVoiceSelectorBar,
  unlockTlhAudio,
  useTlhAudioRuntime,
  useTlhVoicePrefs,
} from './TlhAudioControls';
import { TlhInteractiveReader } from './TlhInteractiveReader';
import { Page6HotspotOverlay } from './TlhSceneActivities';

interface TlhAiTeacherPlayerProps {
  open: boolean;
  scene: TlhSceneData;
  steps: AiTeacherStep[];
  initialStepIdx?: number;
  autoPlayOnOpen?: boolean;
  onClose: () => void;
}

export function TlhAiTeacherPlayer({
  open,
  scene,
  steps,
  initialStepIdx = 0,
  autoPlayOnOpen = false,
  onClose,
}: TlhAiTeacherPlayerProps) {
  const [prefs, setPrefs] = useTlhVoicePrefs();
  const audioRt = useTlhAudioRuntime();

  const [stepIdx, setStepIdx] = useState(initialStepIdx);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const [showExplanation, setShowExplanation] = useState(true);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [speakExplInAuto, setSpeakExplInAuto] = useState(false);
  const [waitingPause, setWaitingPause] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [answerShown, setAnswerShown] = useState(false);

  const runSeqRef = useRef(0);
  const advanceTimerRef = useRef<number | null>(null);
  const wasOpenRef = useRef(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;
  const speakExplInAutoRef = useRef(speakExplInAuto);
  speakExplInAutoRef.current = speakExplInAuto;

  const safeIdx = steps.length > 0 ? Math.min(stepIdx, steps.length - 1) : 0;
  const step = steps[safeIdx];
  const slide =
    scene.bigBookSlides[Math.min(step?.slideIdx || 0, Math.max(0, scene.bigBookSlides.length - 1))] ||
    scene.bigBookSlides[0];
  const eMeta = FIVE_E_STAGES.find((e) => e.id === step?.eStage) || FIVE_E_STAGES[0];

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    runSeqRef.current += 1;
    clearAdvanceTimer();
    stopEnglishSpeech();
    setPlaying(false);
    setPaused(false);
    setHighlightIdx(-1);
  }, [clearAdvanceTimer]);

  const speakStepAtIndex = useCallback(
    (targetIdx: number) => {
      const target = steps[targetIdx];
      if (!target) return;

      clearAdvanceTimer();
      const myRun = ++runSeqRef.current;

      unlockTlhAudio();
      setHintShown(false);
      setAnswerShown(false);
      setWaitingPause(false);
      setHighlightIdx(-1);
      setPaused(false);
      setPlaying(true);

      const finishAfterExplanation = () => {
        if (myRun !== runSeqRef.current) return;
        setPlaying(false);
        setPaused(false);
        setHighlightIdx(-1);

        if (target.hasQuestionPause) {
          setWaitingPause(true);
          return;
        }

        if (autoAdvanceRef.current && targetIdx < steps.length - 1) {
          advanceTimerRef.current = window.setTimeout(() => {
            if (myRun !== runSeqRef.current) return;
            const nextIdx = targetIdx + 1;
            setStepIdx(nextIdx);
            speakStepAtIndex(nextIdx);
          }, 900);
        }
      };

      const afterEnglish = () => {
        if (myRun !== runSeqRef.current) return;
        const expText =
          prefsRef.current.explanationLang === 'hi'
            ? target.explanationHi
            : target.explanationKn;
        if (speakExplInAutoRef.current && expText && expText.trim()) {
          speakExplanationText(
            expText,
            prefsRef.current.explanationLang,
            finishAfterExplanation,
            finishAfterExplanation
          );
        } else {
          finishAfterExplanation();
        }
      };

      if (target.isPoem) {
        singPoemText(
          target.voiceTextEn,
          (wi) => {
            if (myRun === runSeqRef.current) setHighlightIdx(wi);
          },
          afterEnglish,
          undefined,
          afterEnglish
        );
      } else {
        speakEnglishText(
          target.voiceTextEn,
          0.9,
          (wi) => {
            if (myRun === runSeqRef.current) setHighlightIdx(wi);
          },
          afterEnglish,
          undefined,
          afterEnglish
        );
      }
    },
    [clearAdvanceTimer, steps]
  );

  // Sync open/close transitions WITHOUT killing autoplay on mount
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      const startIdx = steps.length > 0 ? Math.min(Math.max(0, initialStepIdx), steps.length - 1) : 0;
      setStepIdx(startIdx);
      setHintShown(false);
      setAnswerShown(false);
      setWaitingPause(false);
      setHighlightIdx(-1);
      if (autoPlayOnOpen && steps.length > 0) {
        // Start immediately (audio was unlocked inside click handler)
        speakStepAtIndex(startIdx);
      }
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      stopAll();
    }
  }, [open, initialStepIdx, autoPlayOnOpen, steps.length, speakStepAtIndex, stopAll]);

  useEffect(() => {
    return () => {
      clearAdvanceTimer();
      stopEnglishSpeech();
    };
  }, [clearAdvanceTimer]);

  if (!open || !step || !slide) return null;

  const goToStep = (nextIdx: number, shouldPlay = false) => {
    const clamped = Math.min(Math.max(0, nextIdx), steps.length - 1);
    setStepIdx(clamped);
    setHintShown(false);
    setAnswerShown(false);
    setWaitingPause(false);
    setHighlightIdx(-1);
    if (shouldPlay) {
      speakStepAtIndex(clamped);
    } else {
      stopAll();
    }
  };

  const jumpToStage = (eId: FiveEStageId) => {
    const matchIdx = steps.findIndex((s) => s.eStage === eId);
    if (matchIdx >= 0) {
      goToStep(matchIdx, false);
    }
  };

  const handlePauseResume = () => {
    if (paused) {
      resumeTlhAudio();
      setPaused(false);
    } else {
      clearAdvanceTimer();
      pauseTlhAudio();
      setPaused(true);
    }
  };

  const handlePlayHint = () => {
    unlockTlhAudio();
    clearAdvanceTimer();
    setHintShown(true);
    if (step.hintEn) {
      const myRun = ++runSeqRef.current;
      setPlaying(true);
      speakEnglishText(step.hintEn, 0.88, undefined, () => {
        if (myRun === runSeqRef.current) setPlaying(false);
      });
    }
  };

  const handleRevealAnswer = () => {
    unlockTlhAudio();
    clearAdvanceTimer();
    setAnswerShown(true);
    setWaitingPause(false);
    const line = [step.expectedAnswerEn, step.praiseEn].filter(Boolean).join(' ');
    if (line) {
      const myRun = ++runSeqRef.current;
      setPlaying(true);
      const afterAnswer = () => {
        if (myRun !== runSeqRef.current) return;
        setPlaying(false);
        if (autoAdvanceRef.current && safeIdx < steps.length - 1) {
          advanceTimerRef.current = window.setTimeout(() => {
            if (myRun === runSeqRef.current) goToStep(safeIdx + 1, true);
          }, 1100);
        }
      };
      speakEnglishText(line, 0.9, undefined, afterAnswer, undefined, afterAnswer);
    }
  };

  const handleExplainVoice = () => {
    unlockTlhAudio();
    clearAdvanceTimer();
    const txt = prefs.explanationLang === 'hi' ? step.explanationHi : step.explanationKn;
    if (!txt) return;
    const myRun = ++runSeqRef.current;
    setPlaying(true);
    speakExplanationText(txt, prefs.explanationLang, () => {
      if (myRun === runSeqRef.current) setPlaying(false);
    });
  };

  const explanationText = prefs.explanationLang === 'hi' ? step.explanationHi : step.explanationKn;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#082047] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="AI Teacher Teaching Mode"
    >
      {/* Top Bar */}
      <header className="flex flex-col gap-2 border-b border-white/15 bg-[#0B3C7D] px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFC93C] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                <Sparkles className="h-3 w-3" /> AI Teacher Mode
              </span>
              <span className="rounded-lg bg-white/15 px-2 py-0.5 text-[10px] font-extrabold text-sky-100">
                {eMeta.shortLabel} ({eMeta.minutes} min)
              </span>
              <span className="text-[11px] font-bold text-white/75 tabular-nums">
                Step {safeIdx + 1} / {steps.length}
              </span>
            </div>
            <h2 className="sh-display truncate text-base font-extrabold sm:text-lg">
              Session {scene.sceneNumber}: {step.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TlhVoiceSelectorBar compact />
            <div className="inline-flex rounded-xl border border-white/25 bg-[#082F6B] p-0.5">
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, explanationLang: 'kn' })}
                className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                  prefs.explanationLang === 'kn' ? 'bg-[#047857] text-white' : 'text-white/75'
                }`}
              >
                ಕನ್ನಡ
              </button>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, explanationLang: 'hi' })}
                className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                  prefs.explanationLang === 'hi' ? 'bg-[#B45309] text-white' : 'text-white/75'
                }`}
              >
                हिन्दी
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                stopAll();
                onClose();
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span>Stop AI Teaching</span>
            </button>
          </div>
        </div>

        {/* 5E Quick-Jump Bar + Auto-Teach Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1">
            {FIVE_E_STAGES.map((st) => {
              const isCur = st.id === step.eStage;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jumpToStage(st.id)}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                    isCur
                      ? 'bg-[#FFC93C] text-[#0B3C7D]'
                      : 'bg-white/10 text-sky-100 hover:bg-white/20'
                  }`}
                >
                  {st.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-sky-100">
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#FFC93C]"
              />
              <span>Auto-Teach All 5E Steps</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-extrabold text-sky-100">
              <input
                type="checkbox"
                checked={speakExplInAuto}
                onChange={(e) => setSpeakExplInAuto(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#34D399]"
              />
              <span>Auto-Speak {prefs.explanationLang === 'hi' ? 'हिन्दी' : 'ಕನ್ನಡ'}</span>
            </label>
          </div>
        </div>
      </header>

      {/* Main Split Stage */}
      <main className="flex flex-1 flex-col gap-4 overflow-auto p-4 lg:flex-row lg:p-6">
        {/* Left: Actual Textbook / Big Book Visual */}
        <div className="flex flex-1 items-center justify-center overflow-auto rounded-3xl bg-white p-3 sm:p-5 shadow-2xl">
          {slide.pdfPage ? (
            <PdfPagePreview
              pdfUrl={TLH_TEXTBOOK_PDF_URL}
              pageNumber={slide.pdfPage}
              alt={slide.title}
              maxWidth={900}
              fallbackImageUrl={scene.coverImage}
              className="mx-auto max-h-[68vh] w-full max-w-lg"
              overlay={slide.pdfPage === 6 ? <Page6HotspotOverlay /> : undefined}
            />
          ) : slide.imageUrl ? (
            <SafeImage
              src={slide.imageUrl}
              alt={slide.title}
              className="mx-auto max-h-[68vh] w-auto rounded-2xl object-contain"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <span className="text-[110px] leading-none">{slide.emoji || '📘'}</span>
              {slide.word && (
                <p className="sh-display text-5xl font-extrabold text-[#0B3C7D]">{slide.word}</p>
              )}
            </div>
          )}
        </div>

        {/* Right: AI Teacher Narration & Interactive Pause Controls */}
        <aside className="flex w-full shrink-0 flex-col gap-3 overflow-auto rounded-3xl border border-white/15 bg-[#0D2E5E] p-5 lg:w-[440px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-extrabold text-[#FFC93C]">
              {step.isPoem ? <Music className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {step.isPoem
                ? 'Sing Along Step'
                : step.isDemonstration
                  ? 'Action Demonstration'
                  : 'Guided Teaching'}
            </span>
            <button
              type="button"
              onClick={() => setShowExplanation((s) => !s)}
              className="rounded-lg border border-white/20 px-2.5 py-1 text-[10px] font-extrabold text-sky-200 hover:bg-white/10 cursor-pointer"
            >
              {showExplanation ? 'Hide Explanation' : 'Show Explanation'}
            </button>
          </div>

          {/* Live Voice Status Indicator (Loading / Speaking / Error) */}
          <TlhAudioStatusBanner />

          <div className="rounded-2xl bg-white/10 p-4">
            <TlhInteractiveReader
              text={step.voiceTextEn}
              activeWordIdx={highlightIdx}
              darkSurface
              size="lg"
              newWords={scene.keyWords}
            />
          </div>

          <div className="rounded-xl border border-white/15 bg-[#082F6B] px-3.5 py-2.5 text-xs font-bold text-sky-100">
            <span className="text-[#FFC93C]">Action Cue: </span>
            {step.actionInstruction}
          </div>

          {/* Primary AI Teacher Playback Controls */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => speakStepAtIndex(safeIdx)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] cursor-pointer"
            >
              {audioRt.state === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : step.isPoem ? (
                <Music className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              <span>
                {audioRt.state === 'loading'
                  ? 'Generating Voice...'
                  : playing
                    ? 'Replay AI Voice'
                    : step.isPoem
                      ? 'Sing with AI Teacher'
                      : 'Play AI Teacher Voice'}
              </span>
            </button>
            {(playing || audioRt.state === 'playing' || audioRt.state === 'paused') && (
              <button
                type="button"
                onClick={handlePauseResume}
                className="inline-flex items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-3 py-2.5 text-xs font-extrabold hover:bg-white/20 cursor-pointer"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>
            )}
            {(playing || audioRt.state === 'loading' || audioRt.state === 'playing') && (
              <button
                type="button"
                onClick={stopAll}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3 py-2.5 text-xs font-extrabold text-rose-100 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop</span>
              </button>
            )}
          </div>

          {/* Supporting Language Explanation */}
          {showExplanation && explanationText && (
            <div className="flex items-start justify-between gap-2 rounded-2xl border border-[#FDE68A]/40 bg-[#FFF8E1]/10 p-3">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
                  {prefs.explanationLang === 'hi'
                    ? 'हिन्दी व्याख्या (बच्चों के लिए)'
                    : 'ಕನ್ನಡ ವಿವರಣೆ (ಮಕ್ಕಳಿಗಾಗಿ)'}
                </p>
                <p className="student-kn mt-0.5 text-xs font-bold leading-relaxed text-[#FEF3C7]">
                  {explanationText}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExplainVoice}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#FFC93C] px-2.5 py-1.5 text-[10px] font-extrabold text-[#0B3C7D] cursor-pointer"
                aria-label="Play explanation audio"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{prefs.explanationLang === 'hi' ? 'सुनें' : 'ಕೇಳಿ'}</span>
              </button>
            </div>
          )}

          {/* Question & Response Pause Panel */}
          {step.hasQuestionPause && (
            <div className="space-y-2.5 rounded-2xl border-2 border-[#4FC3F7]/60 bg-[#0B3C7D] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#7DD3FC]">
                <HelpCircle className="h-4 w-4" />
                <span>
                  {waitingPause
                    ? 'Pause — Waiting for Children to Answer!'
                    : 'Interactive Question Pause'}
                </span>
              </div>
              <p className="text-sm font-extrabold text-white">{step.questionEn}</p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    unlockTlhAudio();
                    speakEnglishText(step.questionEn || step.voiceTextEn, 0.88);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-extrabold hover:bg-white/25 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Repeat Question
                </button>
                <button
                  type="button"
                  onClick={handlePlayHint}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2.5 py-1.5 text-[11px] font-extrabold text-[#FFC93C] hover:bg-amber-400/30 cursor-pointer"
                >
                  <Lightbulb className="h-3.5 w-3.5" /> Give Hint
                </button>
                <button
                  type="button"
                  onClick={handleRevealAnswer}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  Reveal &amp; Speak Answer
                </button>
              </div>
              {hintShown && step.hintEn && (
                <p className="rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs font-bold text-[#FEF3C7]">
                  Hint: {step.hintEn}
                </p>
              )}
              {answerShown && (
                <p className="rounded-lg bg-emerald-600/30 px-2.5 py-1.5 text-xs font-extrabold text-emerald-100">
                  Answer: {step.expectedAnswerEn} — {step.praiseEn}
                </p>
              )}
            </div>
          )}

          {/* Step Navigation */}
          <div className="mt-auto flex items-center gap-2 pt-2">
            <button
              type="button"
              disabled={safeIdx <= 0}
              onClick={() => goToStep(safeIdx - 1, false)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-2xl border border-white/25 bg-white/10 py-2.5 text-xs font-extrabold hover:bg-white/20 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Previous Step
            </button>
            <button
              type="button"
              disabled={safeIdx >= steps.length - 1}
              onClick={() => goToStep(safeIdx + 1, false)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-2xl bg-[#FFC93C] py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] disabled:opacity-40 cursor-pointer"
            >
              Next Step <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}
