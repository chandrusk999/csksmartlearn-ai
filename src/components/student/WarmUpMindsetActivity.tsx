import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Hand,
  Music2,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  Wind,
} from 'lucide-react';
import type { WarmUpMindsetPlan } from '../../utils/sessionThemeHelper';
import { speakEnglishText, unlockTlhAudio } from './tlh/TlhAudioControls';
import { DualTeacherScriptCard } from './DualTeacherScriptCard';

interface WarmUpMindsetActivityProps {
  sessionId: string;
  plan: WarmUpMindsetPlan;
  onComplete?: () => void;
  onReadyForExplore?: () => void;
}

const BEAT_COLORS = [
  'border-[#60A5FA] bg-[#EFF6FF] text-[#1D4ED8]',
  'border-[#FBBF24] bg-[#FFFBEB] text-[#92400E]',
  'border-[#34D399] bg-[#ECFDF5] text-[#065F46]',
  'border-[#C084FC] bg-[#FAF5FF] text-[#6B21A8]',
];

const BEAT_FREQS = [523.25, 587.33, 659.25, 783.99];

function playSoftNote(freq: number, duration = 0.16): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    window.setTimeout(() => void ctx.close().catch(() => undefined), duration * 1000 + 80);
  } catch {
    // Ignore audio context issues silently
  }
}

export function WarmUpMindsetActivity({
  sessionId,
  plan,
  onComplete,
  onReadyForExplore,
}: WarmUpMindsetActivityProps) {
  const [doneSteps, setDoneSteps] = useState<number[]>([]);
  const [beatHits, setBeatHits] = useState<number[]>([]);
  const [activeBeat, setActiveBeat] = useState<number | null>(null);
  const [pollChoice, setPollChoice] = useState<string | null>(null);
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [breathCycle, setBreathCycle] = useState(0);
  const [mindReady, setMindReady] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setDoneSteps([]);
    setBeatHits([]);
    setActiveBeat(null);
    setPollChoice(null);
    setBreathRunning(false);
    setBreathPhase('in');
    setBreathCycle(0);
    setMindReady(false);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [sessionId, plan.id]);

  const markComplete = () => {
    if (!mindReady) {
      setMindReady(true);
      onComplete?.();
    }
  };

  const toggleStep = (idx: number) => {
    playSoftNote(BEAT_FREQS[idx % BEAT_FREQS.length], 0.14);
    setDoneSteps((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length >= plan.steps.length) {
        onComplete?.();
      }
      return next;
    });
  };

  const hitBeat = (idx: number) => {
    playSoftNote(BEAT_FREQS[idx % BEAT_FREQS.length], 0.22);
    setActiveBeat(idx);
    window.setTimeout(() => setActiveBeat((cur) => (cur === idx ? null : cur)), 220);
    setBeatHits((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length >= 4) {
        onComplete?.();
      }
      return next;
    });
  };

  const startBreathingGuide = () => {
    if (breathRunning) {
      setBreathRunning(false);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }
    setBreathRunning(true);
    setBreathCycle(1);
    setBreathPhase('in');

    const runStep = (cycle: number, phase: 'in' | 'hold' | 'out') => {
      const delay = phase === 'hold' ? 1800 : 2800;
      timerRef.current = window.setTimeout(() => {
        if (phase === 'in') {
          setBreathPhase('hold');
          runStep(cycle, 'hold');
        } else if (phase === 'hold') {
          setBreathPhase('out');
          runStep(cycle, 'out');
        } else if (cycle < 3) {
          setBreathCycle(cycle + 1);
          setBreathPhase('in');
          runStep(cycle + 1, 'in');
        } else {
          setBreathRunning(false);
          playSoftNote(783.99, 0.28);
          markComplete();
        }
      }, delay);
    };
    runStep(1, 'in');
  };

  const beatWords = plan.beatWords || ['Clap', 'Tap', 'Smile', 'Cheer!'];
  const pollOptions = plan.pollOptions || [
    { label: 'Ready!', emoji: '😄', replyEn: 'Awesome! Big smiles!' },
    { label: 'Curious!', emoji: '🤩', replyEn: 'Curiosity brings super learning!' },
    { label: 'Calm!', emoji: '😊', replyEn: 'Peaceful minds learn fast!' },
  ];

  const isActivityFinished =
    (plan.format === 'rhythm_clap' && beatHits.length >= 4) ||
    (plan.format === 'quick_poll' && Boolean(pollChoice)) ||
    (plan.format === 'breathing_wave' && breathCycle >= 3 && !breathRunning) ||
    doneSteps.length >= plan.steps.length ||
    mindReady;

  const panelTheme =
    plan.format === 'rhythm_clap'
      ? 'border-[#C4B5FD] bg-[#F5F3FF]'
      : plan.format === 'breathing_wave'
        ? 'border-[#7DD3FC] bg-[#F0F9FF]'
        : plan.format === 'quick_poll'
          ? 'border-[#86EFAC] bg-[#F0FDF4]'
          : plan.format === 'sky_trace'
            ? 'border-[#FDBA74] bg-[#FFF7ED]'
            : 'border-[#FDE68A] bg-[#FFFBEB]';

  const HeaderIcon =
    plan.format === 'rhythm_clap'
      ? Music2
      : plan.format === 'breathing_wave'
        ? Wind
        : plan.format === 'quick_poll'
          ? Sparkles
          : Hand;

  return (
    <div className={`space-y-3 rounded-2xl border-2 p-4 ${panelTheme}`}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="inline-flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0B3C7D]">
            <HeaderIcon className="h-3.5 w-3.5 text-[#1B5FB0]" />
            <span>
              E1 Warm-Up · {plan.badge} · Topic: {plan.topicTag} · {plan.duration}
            </span>
          </p>
          <h4 className="text-base font-extrabold text-[#0B3C7D]">{plan.title}</h4>
          <p className="text-xs font-bold text-[#334155]">{plan.goal}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            unlockTlhAudio();
            speakEnglishText(`${plan.title}. ${plan.actionCue}`, 0.9);
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Say Cue</span>
        </button>
      </div>

      {/* FORMAT 1: 4-Beat Musical Rhythm Pad */}
      {plan.format === 'rhythm_clap' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#5B21B6]">
            <span>Tap all 4 beats in order while the class acts and chants together!</span>
            <span>{beatHits.length}/4 Beats</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {beatWords.map((word, idx) => {
              const hit = beatHits.includes(idx);
              const pulsing = activeBeat === idx;
              return (
                <button
                  key={`${sessionId}-beat-${idx}`}
                  type="button"
                  onClick={() => hitBeat(idx)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-3 py-4 text-center font-extrabold transition cursor-pointer ${
                    BEAT_COLORS[idx]
                  } ${pulsing ? 'scale-95 ring-4 ring-[#FFC93C]' : 'hover:-translate-y-0.5'} ${
                    hit ? 'shadow-sm' : ''
                  }`}
                >
                  <span className="text-[10px] uppercase opacity-75">Beat {idx + 1}</span>
                  <span className="text-base font-black">{word}</span>
                  {hit && <CheckCircle2 className="h-4 w-4 text-[#15803D]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FORMAT 2: Animated Calm Breathing Circle */}
      {plan.format === 'breathing_wave' && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#BAE6FD] bg-white/85 p-5 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`grid h-24 w-24 shrink-0 place-items-center rounded-full border-4 border-[#38BDF8] bg-gradient-to-br from-[#BAE6FD] to-[#E0F2FE] text-center transition-all duration-[2500ms] ease-in-out ${
                breathRunning && breathPhase === 'in'
                  ? 'scale-110 shadow-lg'
                  : breathRunning && breathPhase === 'out'
                    ? 'scale-90 opacity-85'
                    : 'scale-100'
              }`}
            >
              <div>
                <p className="text-[10px] font-extrabold uppercase text-[#0369A1]">
                  {breathRunning
                    ? `Cycle ${breathCycle}/3`
                    : breathCycle >= 3
                      ? 'Done!'
                      : 'Ready'}
                </p>
                <p className="text-xs font-black text-[#0B3C7D]">
                  {breathRunning
                    ? breathPhase === 'in'
                      ? 'Breathe In'
                      : breathPhase === 'hold'
                        ? 'Hold & Smile'
                        : 'Breathe Out'
                    : '3 Breaths'}
                </p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#0B3C7D]">{plan.actionCue}</p>
              <ul className="space-y-1 text-xs font-semibold text-[#334155]">
                {plan.steps.map((st, idx) => (
                  <li key={`${sessionId}-br-${idx}`}>• {st}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={startBreathingGuide}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0369A1] cursor-pointer"
          >
            {breathRunning ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{breathCycle >= 3 ? 'Repeat Breaths' : 'Start 3 Breaths'}</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* FORMAT 3: Interactive Topic Spark Poll */}
      {plan.format === 'quick_poll' && (
        <div className="space-y-2.5">
          <p className="text-sm font-extrabold text-[#14532D]">
            {plan.pollQuestion || plan.actionCue}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {pollOptions.map((opt) => {
              const picked = pollChoice === opt.label;
              return (
                <button
                  key={`${sessionId}-poll-${opt.label}`}
                  type="button"
                  onClick={() => {
                    playSoftNote(659.25, 0.16);
                    setPollChoice(opt.label);
                    onComplete?.();
                  }}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-3 py-3.5 text-center transition cursor-pointer ${
                    picked
                      ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D] ring-2 ring-[#86EFAC]'
                      : 'border-[#BBF7D0] bg-white text-[#0B3C7D] hover:border-[#15803D]'
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-xs font-black">{opt.label}</span>
                  {picked && (
                    <span className="text-[10px] font-bold text-[#166534]">{opt.replyEn}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* FORMAT 4 & 5: Teacher Says Action Game OR Magic Air-Trace Challenge */}
      {(plan.format === 'simon_says' || plan.format === 'sky_trace') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#92400E]">
            <span>
              {plan.format === 'simon_says'
                ? 'Tap each action tile — do it together and freeze!'
                : 'Magic finger challenge — tap each card after trying it in the air!'}
            </span>
            <span>
              {doneSteps.length}/{plan.steps.length} Done
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {plan.steps.map((stepText, idx) => {
              const done = doneSteps.includes(idx);
              const badgeEmoji =
                plan.format === 'simon_says'
                  ? ['👏', '🙌', '🧊'][idx % 3]
                  : ['✏️', '✨', '🌟'][idx % 3];
              return (
                <button
                  key={`${sessionId}-wu-step-${idx}`}
                  type="button"
                  onClick={() => toggleStep(idx)}
                  className={`flex flex-col items-start gap-1.5 rounded-2xl border-2 p-3 text-left text-xs font-bold transition cursor-pointer ${
                    done
                      ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                      : 'border-[#D9E6F5] bg-white text-[#1E293B] hover:border-[#F59E0B]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-lg">{badgeEmoji}</span>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                    ) : (
                      <span className="rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-black text-[#92400E]">
                        {plan.format === 'simon_says' ? `Do ${idx + 1}` : `Try ${idx + 1}`}
                      </span>
                    )}
                  </div>
                  <span className="leading-snug">{stepText}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Mindset Check & Jump to E2 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2.5">
        <p className="min-w-0 flex-1 text-xs font-extrabold text-[#0B3C7D]">
          {mindReady || isActivityFinished ? `✓ ${plan.readyCheckPraise}` : plan.readyCheckPrompt}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {!mindReady && (
            <button
              type="button"
              onClick={() => {
                playSoftNote(783.99, 0.22);
                setMindReady(true);
                onComplete?.();
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                isActivityFinished
                  ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                  : 'border border-[#1B5FB0] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              Yes, Ready to Learn!
            </button>
          )}
          {(mindReady || isActivityFinished) && onReadyForExplore && (
            <button
              type="button"
              onClick={onReadyForExplore}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
            >
              <span>Play E2 Explore Game</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2-Part Simple English + Kannada Script */}
      <DualTeacherScriptCard
        heading={`Teacher Script for E1 Warm-Up — ${plan.badge} (Simple English + ಕನ್ನಡ)`}
        interactText={plan.interactScriptEn}
        interactTextKn={plan.interactScriptKn}
        explainText={plan.explainScriptEn}
        explainTextKn={plan.explainScriptKn}
        compact
      />
    </div>
  );
}
