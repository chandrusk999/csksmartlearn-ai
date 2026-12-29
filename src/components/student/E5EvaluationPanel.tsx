import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Link2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SafeImage } from '../SafeImage';
import type { BaseCheckQuestion, MatchPairItem } from '../../utils/ensureE5Questions';
import { speakEnglishText, unlockTlhAudio } from './tlh/TlhAudioControls';

interface E5EvaluationPanelProps {
  questions: BaseCheckQuestion[];
  sessionKey: string;
  onAttempt?: (questionId: string, isCorrect: boolean) => void;
}

const FORMAT_LABELS: Record<string, { label: string; className: string }> = {
  mcq: { label: 'Multiple Choice', className: 'bg-[#EEF5FF] text-[#0B3C7D] border-[#B9D5F7]' },
  true_false: { label: 'True or False', className: 'bg-[#F5F3FF] text-[#5B21B6] border-[#DDD6FE]' },
  yes_no: { label: 'Yes or No', className: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]' },
  fill_blank: { label: 'Fill in the Blank', className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]' },
  match_pairs: { label: 'Match the Pairs', className: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]' },
  odd_one: { label: 'Odd One Out', className: 'bg-[#FFF7ED] text-[#9A3412] border-[#FED7AA]' },
  oral_action: { label: 'Oral / Action', className: 'bg-[#F0FDF4] text-[#14532D] border-[#BBF7D0]' },
};

function deterministicOrder<T>(items: T[], seedText: string): T[] {
  const seed = seedText.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (seed + i * 19) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function MatchPairsWidget({
  qId,
  pairs,
  showKey,
  onAllMatched,
}: {
  qId: string;
  pairs: MatchPairItem[];
  showKey: boolean;
  onAllMatched: () => void;
}) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, string>>({});
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const rightOptions = useMemo(
    () => deterministicOrder(pairs.map((p) => p.right), `${qId}-right`),
    [pairs, qId]
  );

  const matchedRightSet = useMemo(() => new Set(Object.values(matched)), [matched]);
  const allDone = Object.keys(matched).length >= pairs.length;

  const handleRightTap = (rightVal: string) => {
    if (!selectedLeft || matchedRightSet.has(rightVal)) return;
    const expected = pairs.find((p) => p.left === selectedLeft)?.right;
    if (expected === rightVal) {
      const next = { ...matched, [selectedLeft]: rightVal };
      setMatched(next);
      setSelectedLeft(null);
      setWrongFlash(null);
      if (Object.keys(next).length >= pairs.length) {
        onAllMatched();
      }
    } else {
      setWrongFlash(`${selectedLeft}::${rightVal}`);
      setTimeout(() => setWrongFlash(null), 900);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#5B6B85]">
        <span className="inline-flex items-center gap-1">
          <Link2 className="h-3.5 w-3.5 text-[#1B5FB0]" />
          Tap one item on the left, then tap its partner on the right.
        </span>
        {Object.keys(matched).length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMatched({});
              setSelectedLeft(null);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          {pairs.map((p, i) => {
            const isMatched = Boolean(matched[p.left]);
            const isSelected = selectedLeft === p.left;
            return (
              <button
                key={`${qId}-L-${p.left}`}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  setSelectedLeft(p.left);
                }}
                className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition cursor-pointer ${
                  isMatched
                    ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                    : isSelected
                      ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#1B5FB0]'
                }`}
              >
                <span>
                  {i + 1}. {p.left}
                </span>
                {isMatched && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          {rightOptions.map((rVal) => {
            const isMatched = matchedRightSet.has(rVal);
            const isWrong = wrongFlash?.endsWith(`::${rVal}`);
            return (
              <button
                key={`${qId}-R-${rVal}`}
                type="button"
                disabled={isMatched || !selectedLeft}
                onClick={() => handleRightTap(rVal)}
                className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition ${
                  isMatched
                    ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                    : isWrong
                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : selectedLeft
                        ? 'border-[#93C5FD] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D] cursor-pointer'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] cursor-default'
                }`}
              >
                <span>{rVal}</span>
                {isMatched && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />}
              </button>
            );
          })}
        </div>
      </div>

      {allDone && (
        <p className="rounded-xl bg-[#DCFCE7] px-3 py-2 text-xs font-extrabold text-[#14532D]">
          ✓ All {pairs.length} pairs matched correctly!
        </p>
      )}
      {showKey && (
        <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] font-bold text-[#92400E]">
          Answer Key: {pairs.map((p) => `${p.left} → ${p.right}`).join(' · ')}
        </div>
      )}
    </div>
  );
}

export function E5EvaluationPanel({
  questions,
  sessionKey,
  onAttempt,
}: E5EvaluationPanelProps) {
  const [answers, setAnswers] = useState<Record<string, { value: string; correct: boolean }>>({});
  const [blankDrafts, setBlankDrafts] = useState<Record<string, string>>({});
  const [showKey, setShowKey] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.values(answers).filter((a) => a.correct).length;

  const recordAnswer = (q: BaseCheckQuestion, picked: string) => {
    const fmt = (q.format || 'mcq').toLowerCase();
    const isCorrect =
      fmt === 'oral_action' ||
      fmt === 'match_pairs' ||
      picked.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
    setAnswers((prev) => ({
      ...prev,
      [q.id]: { value: picked, correct: isCorrect },
    }));
    onAttempt?.(q.id, isCorrect);
  };

  return (
    <div className="space-y-3">
      {/* Compact Score & Answer Key Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-[#0B3C7D]">
          <span>
            Answered: <strong className="tabular-nums">{answeredCount}</strong> /{' '}
            <strong className="tabular-nums">{questions.length}</strong>
          </span>
          <span className="text-[#15803D]">
            Correct: <strong className="tabular-nums">{correctCount}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setBlankDrafts({});
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowKey((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-[#FFF8E1] px-2.5 py-1 text-[11px] font-extrabold text-[#92400E] cursor-pointer"
          >
            {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showKey ? 'Hide Answer Key' : 'Show Answer Key'}</span>
          </button>
        </div>
      </div>

      {/* Question Cards */}
      {questions.map((q, qi) => {
        const fmt = (q.format || 'mcq').toLowerCase();
        const badge = FORMAT_LABELS[fmt] || FORMAT_LABELS.mcq;
        const result = answers[q.id];
        const explanation = q.teacherExplanation || q.explanation;

        return (
          <div
            key={`${sessionKey}-${q.id}`}
            className="space-y-2.5 rounded-2xl border-2 border-[#D9E6F5] bg-white p-4"
          >
            {/* Question Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <span
                  className={`inline-block rounded-lg border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${badge.className}`}
                >
                  Q{qi + 1} · {badge.label}
                </span>
                <p className="text-sm font-extrabold text-[#0B3C7D]">
                  {q.emoji ? `${q.emoji} ` : ''}
                  {q.prompt}
                </p>
                {q.promptKn && (
                  <p className="student-kn text-xs font-semibold text-[#475569]">
                    {q.promptKn}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  unlockTlhAudio();
                  speakEnglishText(q.prompt.replace(/_+/g, 'blank'), 0.88);
                }}
                aria-label="Listen to question"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            {/* Optional Real Picture Card (essential for picture-based questions) */}
            {q.imageUrl && (
              <div className="overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#FFFDF7] sm:max-w-xs">
                <SafeImage
                  src={q.imageUrl}
                  alt={q.imageAlt || q.prompt}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            )}

            {/* Answer Controls by Format */}
            {fmt === 'match_pairs' && q.matchPairs && q.matchPairs.length >= 2 ? (
              <MatchPairsWidget
                qId={`${sessionKey}-${q.id}`}
                pairs={q.matchPairs}
                showKey={showKey}
                onAllMatched={() => recordAnswer(q, 'Done')}
              />
            ) : fmt === 'fill_blank' ? (
              <div className="space-y-2">
                {q.wordBank && q.wordBank.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
                      Word Bank:
                    </span>
                    {q.wordBank.map((word) => (
                      <button
                        key={word}
                        type="button"
                        onClick={() => {
                          setBlankDrafts((d) => ({ ...d, [q.id]: word }));
                          recordAnswer(q, word);
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                          result?.value === word
                            ? result.correct
                              ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                              : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={blankDrafts[q.id] || ''}
                    onChange={(e) =>
                      setBlankDrafts((d) => ({ ...d, [q.id]: e.target.value }))
                    }
                    placeholder={q.hint || 'Type the missing word'}
                    className="min-w-[160px] flex-1 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] px-3 py-1.5 text-xs font-bold text-[#0B3C7D]"
                  />
                  <button
                    type="button"
                    onClick={() => recordAnswer(q, blankDrafts[q.id] || '')}
                    className="rounded-xl bg-[#0B3C7D] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
                  >
                    Check
                  </button>
                </div>
              </div>
            ) : fmt === 'oral_action' ? (
              <button
                type="button"
                onClick={() => recordAnswer(q, 'Done')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
                  result?.correct
                    ? 'bg-[#DCFCE7] text-[#14532D] border border-[#86EFAC]'
                    : 'bg-[#047857] text-white hover:bg-[#065F46]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{result?.correct ? 'Action Completed ✓' : 'Mark Action Completed'}</span>
              </button>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(q.options || []).map((opt) => {
                  const chosen = result?.value === opt;
                  const rightOpt =
                    opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => recordAnswer(q, opt)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                        chosen
                          ? result.correct
                            ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                            : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                          : showKey && rightOpt
                            ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                            : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                      }`}
                    >
                      {chosen && result.correct && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {chosen && !result.correct && <XCircle className="h-3.5 w-3.5" />}
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback & Answer Key */}
            {result && fmt !== 'match_pairs' && (
              <p
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                  result.correct
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                {result.correct
                  ? `✓ ${explanation || 'Great job!'}`
                  : `Try again! ${q.hint ? `Hint: ${q.hint}` : ''}`}
              </p>
            )}
            {showKey && fmt !== 'match_pairs' && (
              <p className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-[11px] font-bold text-[#92400E]">
                Answer: <strong>{q.correctAnswer}</strong>
                {explanation ? ` — ${explanation}` : ''}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
