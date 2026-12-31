import React, { useMemo, useState } from 'react';
import { GraduationCap, Languages, Sparkles, Square, Volume2 } from 'lucide-react';
import { speakEnglishText, stopEnglishSpeech, unlockTlhAudio } from './tlh/TlhAudioControls';

interface DualTeacherScriptCardProps {
  heading?: string;
  interactText: string;
  explainText: string;
  /** Optional natural Kannada translation of the classroom interaction part. */
  interactTextKn?: string;
  /** Optional natural Kannada translation of the content explanation part. */
  explainTextKn?: string;
  /** Kept optional for backward compatibility; unified single-flow card is always rendered. */
  interactLabel?: string;
  /** Kept optional for backward compatibility; unified single-flow card is always rendered. */
  explainLabel?: string;
  compact?: boolean;
}

function normalizeSentence(s: string): string {
  return s
    .toLowerCase()
    .replace(/['"`“”‘’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits a teacher script into clean spoken sentences while preserving quoted dialogue
 * and avoiding awkward breaks inside ellipses or abbreviations.
 */
function splitIntoSpokenSteps(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const steps: string[] = [];
  let buf = '';
  let inQuotes = false;

  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    buf += ch;

    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (inQuotes) continue;

    const isTerminator = ch === '.' || ch === '!' || ch === '?';
    if (!isTerminator) continue;

    const next = trimmed[i + 1];
    const nextIsBoundary = next === undefined || /\s/.test(next);
    const prevIsEllipsis = trimmed[i - 1] === '.' || next === '.';

    if (nextIsBoundary && !prevIsEllipsis) {
      const sentence = buf.trim();
      if (sentence) steps.push(sentence);
      buf = '';
    }
  }

  const tail = buf.trim();
  if (tail) steps.push(tail);
  return steps;
}

function mergeUniqueSentences(partA: string, partB: string): string[] {
  const all = [...splitIntoSpokenSteps(partA), ...splitIntoSpokenSteps(partB)];
  const out: string[] = [];
  const seen = new Set<string>();

  for (const s of all) {
    const norm = normalizeSentence(s);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(s);
  }
  return out;
}

function mergeKannadaExplanation(knA?: string, knB?: string): string {
  const a = (knA || '').trim();
  const b = (knB || '').trim();
  if (!a) return b;
  if (!b) return a;
  if (a === b || b.includes(a)) return b;
  if (a.includes(b)) return a;
  return `${a} ${b}`;
}

/**
 * Unified Simple English Teacher Guide Card:
 *   Top    — Single combined, step-by-step simple English script (interaction + lesson explanation)
 *            with Slow & Normal Read Aloud controls and a concise delivery tip.
 *   Bottom — Complete Kannada explanation directly underneath so children understand easily.
 */
export function DualTeacherScriptCard({
  heading,
  interactText,
  explainText,
  interactTextKn,
  explainTextKn,
  compact = false,
}: DualTeacherScriptCardProps) {
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const spokenSteps = useMemo(
    () => mergeUniqueSentences(interactText, explainText),
    [interactText, explainText]
  );

  const fullEnglishScript = useMemo(() => spokenSteps.join(' '), [spokenSteps]);

  const combinedKannada = useMemo(
    () => mergeKannadaExplanation(interactTextKn, explainTextKn),
    [interactTextKn, explainTextKn]
  );

  const handlePlay = (key: string, text: string, rate: number) => {
    unlockTlhAudio();
    if (speakingKey === key) {
      stopEnglishSpeech();
      setSpeakingKey(null);
      return;
    }
    stopEnglishSpeech();
    setSpeakingKey(key);
    speakEnglishText(text, rate, undefined, () => setSpeakingKey(null));
  };

  return (
    <div
      className={`rounded-2xl border-2 border-[#B9D5F7] bg-gradient-to-b from-[#EEF5FF] to-[#F7FBFF] shadow-xs ${
        compact ? 'space-y-2.5 p-3' : 'space-y-3 p-4'
      }`}
    >
      {/* Unified Header + Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#0B3C7D] text-[#FFC93C]">
            <GraduationCap className="h-4 w-4" />
          </span>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0B3C7D] sm:text-xs">
            {heading || 'How to Teach in Simple English (+ ಕನ್ನಡ)'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePlay('slow', fullEnglishScript, 0.78)}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[10px] font-extrabold transition cursor-pointer sm:text-[11px] ${
              speakingKey === 'slow'
                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                : 'border-[#B9D5F7] bg-white text-[#0B3C7D] hover:bg-[#DCEBFF]'
            }`}
            title="Play slowly so Class 1 children hear every English word clearly"
          >
            {speakingKey === 'slow' ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
            <span>{speakingKey === 'slow' ? 'Stop' : 'Say Slowly'}</span>
          </button>

          <button
            type="button"
            onClick={() => handlePlay('full', fullEnglishScript, 0.9)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[10px] font-extrabold transition cursor-pointer sm:text-[11px] ${
              speakingKey === 'full'
                ? 'bg-[#DC2626] text-white'
                : 'bg-[#0B3C7D] text-[#FFC93C] hover:bg-[#1B5FB0]'
            }`}
            title="Listen to the full combined teaching script"
          >
            {speakingKey === 'full' ? (
              <Square className="h-3 w-3 fill-current" />
            ) : (
              <Volume2 className="h-3 w-3" />
            )}
            <span>{speakingKey === 'full' ? 'Stop' : 'Listen All'}</span>
          </button>
        </div>
      </div>

      {/* Top Block: Unified Detailed Simple English Teaching Script */}
      <div className="space-y-2 rounded-xl border border-[#CBE0FA] bg-white px-3.5 py-3">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          Teach in Simple English · Say Step by Step
        </p>

        <ol className="space-y-1.5">
          {spokenSteps.map((line, idx) => {
            const lineKey = `line-${idx}`;
            const isLineSpeaking = speakingKey === lineKey;
            return (
              <li
                key={`${idx}-${line.slice(0, 18)}`}
                className="flex items-start gap-2.5 rounded-lg px-1.5 py-1 transition hover:bg-[#F4F9FF]"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0B3C7D] text-[10px] font-extrabold text-[#FFC93C]">
                  {idx + 1}
                </span>
                <span
                  className={`flex-1 font-bold leading-relaxed text-[#0B2A5B] ${
                    compact ? 'text-xs' : 'text-[13px] sm:text-sm'
                  }`}
                >
                  {line}
                </span>
                <button
                  type="button"
                  onClick={() => handlePlay(lineKey, line, 0.84)}
                  aria-label={`Play step ${idx + 1}`}
                  title="Listen to this line"
                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer ${
                    isLineSpeaking
                      ? 'border-[#DC2626] bg-[#DC2626] text-white'
                      : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#1B5FB0] hover:border-[#0B3C7D] hover:bg-[#DCEBFF]'
                  }`}
                >
                  {isLineSpeaking ? (
                    <Square className="h-2.5 w-2.5 fill-current" />
                  ) : (
                    <Volume2 className="h-3 w-3" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Practical Delivery Tip for Class 1 Simple English */}
        <p className="flex items-start gap-1.5 rounded-lg border border-[#E6F0FC] bg-[#F6FAFF] px-2.5 py-1.5 text-[11px] font-semibold leading-snug text-[#33517A]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
          <span>
            <strong>How to deliver:</strong> Speak slowly with a smile, point clearly or show the action, pause 2 seconds after each line, and let children repeat together so every child understands simple English.
          </span>
        </p>
      </div>

      {/* Bottom Block: Complete Kannada Explanation Right Underneath */}
      {combinedKannada && (
        <div className="space-y-1 rounded-xl border border-[#BCE3C6] bg-[#F2FBF4] px-3.5 py-2.5">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#15803D]">
            <Languages className="h-3.5 w-3.5 shrink-0" />
            <span>ಕನ್ನಡ ವಿವರಣೆ (ಮಕ್ಕಳಿಗೆ ಸುಲಭವಾಗಿ ಅರ್ಥವಾಗಲು)</span>
          </p>
          <p
            className={`student-kn font-semibold leading-relaxed text-[#14532D] ${
              compact ? 'text-xs' : 'text-[13px] sm:text-sm'
            }`}
          >
            {combinedKannada}
          </p>
        </div>
      )}
    </div>
  );
}
