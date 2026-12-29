import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  LBA_PDF_URL,
  type LbaSubQuestion,
} from '../../../types/lbaWorkbook';
import { QuestionListenButton } from '../QuestionListenButton';
import { VoiceTypingButton } from '../VoiceTypingButton';
import { DrawingPadActivity } from '../DrawingPadActivity';
import { PdfPagePreview } from '../PdfPagePreview';
import { shuffleStringList } from '../../../utils/optionShuffle';

export interface LbaWbSavedEntry {
  done: boolean;
  correct?: boolean;
  answer?: string;
}

interface LbaQuestionCardProps {
  item: LbaSubQuestion;
  sectionWordBox?: string[];
  saved?: LbaWbSavedEntry;
  forceShowAnswer?: boolean;
  onMark: (itemId: string, entry: LbaWbSavedEntry) => void;
}

function norm(s: string): string {
  return (s || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"’‘()\-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isCorrectText(userVal: string, item: LbaSubQuestion): boolean {
  const n = norm(userVal);
  if (!n) return false;
  const candidates = [item.correctAnswer, ...(item.acceptedAnswers || [])]
    .map(norm)
    .filter(Boolean);
  return candidates.includes(n);
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const COLOUR_PALETTE = ['#E4572E', '#F59E0B', '#2E9E4A', '#0284C7', '#7C3AED'];

export function LbaQuestionCard({
  item,
  sectionWordBox,
  saved,
  forceShowAnswer = false,
  onMark,
}: LbaQuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const [showAnswerLocal, setShowAnswerLocal] = useState(false);
  const [textVal, setTextVal] = useState(saved?.answer || '');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showAnswerKeyPdf, setShowAnswerKeyPdf] = useState(false);

  // Matching state
  const [matchLeft, setMatchLeft] = useState<string | null>(null);
  const [matchMap, setMatchMap] = useState<Record<string, string>>({});

  // Sequencing state
  const [seqOrder, setSeqOrder] = useState<string[]>(() =>
    item.sequenceItems ? [...item.sequenceItems].reverse() : []
  );

  // Jumbled sentence state
  const [pickedTokens, setPickedTokens] = useState<number[]>([]);

  // Syllable state
  const [pickedStars, setPickedStars] = useState<number>(0);

  // Classify table state
  const [activeClassifyWord, setActiveClassifyWord] = useState<string | null>(null);
  const [classifyMap, setClassifyMap] = useState<Record<string, string>>({});

  // Colour letters state
  const [colouredLetters, setColouredLetters] = useState<Record<string, string>>({});

  // Dialogue fill state
  const [dialogueInputs, setDialogueInputs] = useState<Record<number, string>>({});

  const showAnswer = forceShowAnswer || showAnswerLocal;
  const wordBank = item.wordBank?.length ? item.wordBank : sectionWordBox;

  const shuffledRight = useMemo(
    () =>
      item.matchPairs
        ? shuffleStringList(
            item.matchPairs.map((p) => p.right),
            `wb-match-${item.id}`
          )
        : [],
    [item.id, item.matchPairs]
  );

  const shuffledClassifyWords = useMemo(
    () =>
      item.classifyWords
        ? shuffleStringList(
            item.classifyWords.map((w) => w.word),
            `wb-cls-${item.id}`
          )
        : [],
    [item.id, item.classifyWords]
  );

  const handleCheckOption = (opt: string) => {
    const ok = isCorrectText(opt, item);
    setTextVal(opt);
    setFeedback({
      ok,
      msg: ok
        ? 'Great job! Correct answer!'
        : `Not quite — try again or tap Hint!`,
    });
    onMark(item.id, { done: ok || Boolean(saved?.done), correct: ok, answer: opt });
  };

  const handleCheckText = (override?: string) => {
    const val = (override ?? textVal).trim();
    if (!val) return;
    if (
      item.type === 'short_answer' ||
      item.type === 'oral' ||
      item.type === 'poem_sing' ||
      item.type === 'create_stanza'
    ) {
      // Generous check: exact match OR saved as practised!
      const exact = isCorrectText(val, item);
      setFeedback({
        ok: true,
        msg: exact
          ? 'Awesome! Exact match!'
          : 'Great answer saved! Tap "Show Answer" to compare with the textbook key.',
      });
      onMark(item.id, { done: true, correct: true, answer: val });
      return;
    }
    const ok = isCorrectText(val, item);
    setFeedback({
      ok,
      msg: ok
        ? 'Well done! You got it right!'
        : 'Close! Check the Hint or try another word.',
    });
    onMark(item.id, { done: ok || Boolean(saved?.done), correct: ok, answer: val });
  };

  const handleCheckMatch = () => {
    if (!item.matchPairs?.length) return;
    const allRight = item.matchPairs.every(
      (p) => norm(matchMap[p.left] || '') === norm(p.right)
    );
    setFeedback({
      ok: allRight,
      msg: allRight
        ? 'All pairs matched perfectly!'
        : 'Some pairs need another look. Tap a left item to change its match!',
    });
    onMark(item.id, {
      done: allRight || Boolean(saved?.done),
      correct: allRight,
      answer: JSON.stringify(matchMap),
    });
  };

  const handleCheckSequence = () => {
    if (!item.sequenceItems?.length) return;
    const ok =
      seqOrder.length === item.sequenceItems.length &&
      seqOrder.every((v, i) => norm(v) === norm(item.sequenceItems![i]));
    setFeedback({
      ok,
      msg: ok
        ? 'Perfect order! Well sequenced!'
        : 'Not in the right order yet — use the up/down arrows to try again.',
    });
    onMark(item.id, {
      done: ok || Boolean(saved?.done),
      correct: ok,
      answer: seqOrder.join(' → '),
    });
  };

  const handleCheckJumble = () => {
    if (!item.scrambleTokens?.length) return;
    const sentence = pickedTokens.map((i) => item.scrambleTokens![i]).join(' ');
    const ok = isCorrectText(sentence, item);
    setFeedback({
      ok,
      msg: ok
        ? `Brilliant! "${sentence}"`
        : 'Almost! Clear the chips and check the Hint.',
    });
    onMark(item.id, {
      done: ok || Boolean(saved?.done),
      correct: ok,
      answer: sentence,
    });
  };

  const handleCheckSyllable = (count: number) => {
    setPickedStars(count);
    const ok = count === item.syllableTarget;
    setFeedback({
      ok,
      msg: ok
        ? `Yes! ${item.correctAnswer}!`
        : 'Clap slowly and count each beat again!',
    });
    onMark(item.id, {
      done: ok || Boolean(saved?.done),
      correct: ok,
      answer: String(count),
    });
  };

  const handleCheckClassify = () => {
    if (!item.classifyWords?.length) return;
    const rightCount = item.classifyWords.filter(
      (w) => classifyMap[w.word] === w.column
    ).length;
    const allRight = rightCount === item.classifyWords.length;
    setFeedback({
      ok: allRight,
      msg: allRight
        ? `Super sorting! All ${rightCount}/${item.classifyWords.length} words placed right!`
        : `${rightCount} of ${item.classifyWords.length} words are in the right column. Tap any word to move it!`,
    });
    onMark(item.id, {
      done: allRight || Boolean(saved?.done),
      correct: allRight,
      answer: `${rightCount}/${item.classifyWords.length}`,
    });
  };

  const handleCheckColourLetters = () => {
    const targets = new Set((item.colourTargetLetters || []).map((c) => c.toUpperCase()));
    const picked = new Set(Object.keys(colouredLetters).map((c) => c.toUpperCase()));
    const exact =
      targets.size === picked.size && [...targets].every((t) => picked.has(t));
    setFeedback({
      ok: exact,
      msg: exact
        ? `Wonderful! You coloured ${item.colourTargetLetters?.join(', ')}!`
        : `Colour only these letters: ${item.colourTargetLetters?.join(', ')}. Tap a coloured box to uncolour it.`,
    });
    onMark(item.id, {
      done: exact || Boolean(saved?.done),
      correct: exact,
      answer: [...picked].sort().join(', '),
    });
  };

  const handleCheckDialogue = () => {
    if (!item.dialogueLines) return;
    const blanks = item.dialogueLines
      .map((l, idx) => ({ l, idx }))
      .filter(({ l }) => l.blankAnswer);
    const filled = blanks.filter(({ idx }) => (dialogueInputs[idx] || '').trim().length > 0);
    if (filled.length === 0) return;
    const ok = filled.length === blanks.length;
    setFeedback({
      ok,
      msg: ok
        ? 'Lovely conversation! Read it aloud with a partner!'
        : `Great start! Fill the remaining ${blanks.length - filled.length} blank(s).`,
    });
    onMark(item.id, {
      done: ok || Boolean(saved?.done),
      correct: ok,
      answer: blanks.map(({ idx }) => dialogueInputs[idx] || '').join(' · '),
    });
  };

  const isDone = Boolean(saved?.done);

  return (
    <div
      className={`rounded-2xl border-2 p-4 transition ${
        isDone
          ? 'border-[#7BD389] bg-[#F5FDF7]'
          : 'border-[#D9E6F5] bg-white hover:border-[#9EC5F2]'
      }`}
    >
      {/* Question Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <span
            className={`sh-display mt-0.5 inline-flex h-7 min-w-[34px] shrink-0 items-center justify-center rounded-lg px-2 text-xs font-extrabold ${
              isDone
                ? 'bg-[#2E9E4A] text-white'
                : 'bg-[#EEF4FF] text-[#0B3C7D]'
            }`}
          >
            {isDone ? '✓ ' : ''}
            {item.qNo}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {item.visualEmoji && (
                <span className="text-xl leading-none" aria-hidden="true">
                  {item.visualEmoji}
                </span>
              )}
              <p className="student-en text-sm font-extrabold leading-snug text-[#0B3C7D] sm:text-[15px]">
                {item.prompt}
              </p>
            </div>
            {(item.objectiveTag || item.marks) && (
              <p className="mt-0.5 text-[11px] font-bold text-[#64748B]">
                {item.marks ? `${item.marks} ${item.marks === 1 ? 'Mark' : 'Marks'}` : ''}
                {item.marks && item.objectiveTag ? ' · ' : ''}
                {item.objectiveTag || ''}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons: Listen, Hint, Show Answer */}
        <div className="flex flex-wrap items-center gap-1.5">
          <QuestionListenButton text={item.prompt} compact />
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#FFC93C] bg-[#FFF8E1] px-2.5 py-1 text-[11px] font-extrabold text-[#8A5A00] transition hover:bg-[#FFF0B8]"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? 'Hide Hint' : 'Hint'}
          </button>
          <button
            type="button"
            onClick={() => setShowAnswerLocal((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#C7DCFA] bg-[#EEF6FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] transition hover:bg-[#DCEBFF]"
          >
            {showAnswer ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showAnswer ? 'Hide Ans' : 'Show Answer'}
          </button>
        </div>
      </div>

      {/* Question-level Cropped Picture */}
      {item.visualCrop && (
        <div className="mt-2.5 flex flex-col items-start gap-1.5">
          {item.visualCrop.caption && (
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {item.visualCrop.caption}
            </span>
          )}
          <div className="overflow-hidden rounded-xl border border-[#C7DCFA] bg-white p-1.5">
            <PdfPagePreview
              pdfUrl={LBA_PDF_URL}
              pageNumber={item.visualCrop.page}
              crop={{
                x: item.visualCrop.x,
                y: item.visualCrop.y,
                w: item.visualCrop.w,
                h: item.visualCrop.h,
              }}
              alt={item.visualCrop.caption || item.prompt}
              maxWidth={item.visualCrop.maxWidth || 420}
              className="max-w-full"
            />
          </div>
        </div>
      )}

      {/* Hint Drawer */}
      {showHint && (
        <div className="mt-2.5 rounded-xl border border-[#FFC93C] bg-[#FFFDF2] px-3 py-2 text-xs font-bold text-[#8A5A00]">
          <span className="font-extrabold">Hint: </span>
          {item.hint}
          {item.hintKn && <span className="student-kn ml-2 block text-[#1D2B45]">{item.hintKn}</span>}
        </div>
      )}

      {/* Interactive Controls per Type */}
      <div className="mt-3 space-y-2.5">
        {/* MCQ / ODD ONE OUT */}
        {(item.type === 'mcq' || item.type === 'odd_one_out') && item.options && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {item.options.map((opt) => {
              const selected = norm(textVal) === norm(opt);
              const isRight = isCorrectText(opt, item);
              let cls =
                'border-[#D9E6F5] bg-[#F8FBFF] text-[#1D2B45] hover:border-[#0B3C7D] hover:bg-white';
              if (selected) {
                cls = isRight
                  ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#F59E0B] bg-[#FFF8E1] text-[#8A5A00]';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleCheckOption(opt)}
                  className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {/* TRUE / FALSE */}
        {item.type === 'true_false' && (
          <div className="flex flex-wrap gap-2">
            {['True', 'False'].map((opt) => {
              const selected = norm(textVal) === norm(opt);
              const isRight = isCorrectText(opt, item);
              let cls =
                'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]';
              if (selected) {
                cls = isRight
                  ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#F59E0B] bg-[#FFF8E1] text-[#8A5A00]';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleCheckOption(opt)}
                  className={`min-w-[120px] rounded-xl border-2 px-5 py-2 text-sm font-extrabold transition ${cls}`}
                >
                  {opt === 'True' ? '✓ True' : '✕ False'}
                </button>
              );
            })}
          </div>
        )}

        {/* FILL IN BLANK / MISSING LETTERS / COPY WORDS */}
        {(item.type === 'fill_blank' ||
          item.type === 'missing_letters' ||
          item.type === 'copy_words') && (
          <div className="space-y-2">
            {item.blanksTemplate && (
              <p className="sh-display inline-block rounded-xl border-2 border-dashed border-[#4FC3F7] bg-[#F4F9FF] px-4 py-1.5 text-lg font-extrabold tracking-widest text-[#0B3C7D]">
                {item.blanksTemplate}
              </p>
            )}
            {item.type === 'fill_blank' && wordBank && wordBank.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {wordBank.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setTextVal(w);
                      handleCheckText(w);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                      norm(textVal) === norm(w)
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                        : 'border-[#B9D6F8] bg-[#EEF6FF] text-[#0B3C7D] hover:bg-[#DCEBFF]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheckText();
                }}
                placeholder={
                  item.type === 'copy_words'
                    ? `Type "${item.correctAnswer}" here...`
                    : item.type === 'missing_letters'
                      ? 'Type the complete word...'
                      : 'Tap a word above or type answer...'
                }
                className="min-w-[180px] flex-1 rounded-xl border-2 border-[#D9E6F5] px-3.5 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
              <VoiceTypingButton
                currentValue={textVal}
                onChange={setTextVal}
                defaultLang="en-IN"
                compact
              />
              <button
                type="button"
                onClick={() => handleCheckText()}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268]"
              >
                Check
              </button>
            </div>
          </div>
        )}

        {/* ORAL / POEM / SHORT ANSWER / CREATE STANZA */}
        {(item.type === 'oral' ||
          item.type === 'poem_sing' ||
          item.type === 'short_answer' ||
          item.type === 'create_stanza') && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={textVal}
                onChange={(e) => setTextVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCheckText();
                }}
                placeholder={
                  item.type === 'oral' || item.type === 'poem_sing'
                    ? 'Say it aloud or type your spoken answer...'
                    : item.type === 'create_stanza'
                      ? 'Write your animal & sound (e.g., cat – miaon-miaon)...'
                      : 'Type or speak your answer...'
                }
                className="min-w-[200px] flex-1 rounded-xl border-2 border-[#D9E6F5] px-3.5 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
              <VoiceTypingButton
                currentValue={textVal}
                onChange={setTextVal}
                defaultLang="en-IN"
                compact
              />
              <button
                type="button"
                onClick={() => {
                  if (textVal.trim()) {
                    handleCheckText();
                  } else {
                    setFeedback({ ok: true, msg: 'Great speaking practice! Star earned!' });
                    onMark(item.id, { done: true, correct: true, answer: 'Completed aloud' });
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#2E9E4A] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#25853d]"
              >
                <Star className="h-3.5 w-3.5 fill-[#FFC93C] text-[#FFC93C]" />
                {textVal.trim() ? 'Save & Check' : 'I Said It!'}
              </button>
            </div>
          </div>
        )}

        {/* MATCHING */}
        {item.type === 'matching' && item.matchPairs && (
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-[#1B5FB0]">
              Tap an item on the left, then tap its matching partner on the right:
            </p>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <div className="space-y-1.5">
                {item.matchPairs.map((pair) => {
                  const active = matchLeft === pair.left;
                  const picked = matchMap[pair.left];
                  const isCorrectPair = picked && norm(picked) === norm(pair.right);
                  return (
                    <button
                      key={pair.left}
                      type="button"
                      onClick={() => setMatchLeft(pair.left)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition sm:text-sm ${
                        active
                          ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                          : isCorrectPair
                            ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                            : picked
                              ? 'border-[#F59E0B] bg-[#FFF8E1] text-[#8A5A00]'
                              : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#1D2B45]'
                      }`}
                    >
                      <span>
                        {pair.emoji ? `${pair.emoji} ` : ''}
                        {pair.left}
                      </span>
                      {picked && (
                        <span className="truncate text-[11px] font-extrabold">→ {picked}</span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1.5">
                {shuffledRight.map((r) => {
                  const used = Object.values(matchMap).includes(r);
                  return (
                    <button
                      key={r}
                      type="button"
                      disabled={!matchLeft}
                      onClick={() => {
                        if (!matchLeft) return;
                        setMatchMap((prev) => ({ ...prev, [matchLeft]: r }));
                        setMatchLeft(null);
                      }}
                      className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition sm:text-sm ${
                        used
                          ? 'border-[#7BD389] bg-[#F5FDF7] text-[#14532D]'
                          : 'border-[#B9D6F8] bg-[#EEF6FF] text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-55'
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCheckMatch}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
              >
                Check Matches
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchMap({});
                  setMatchLeft(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        )}

        {/* SEQUENCING */}
        {item.type === 'sequencing' && seqOrder.length > 0 && (
          <div className="space-y-2">
            {seqOrder.map((step, idx) => (
              <div
                key={`${step}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2"
              >
                <span className="text-xs font-bold text-[#0B3C7D] sm:text-sm">
                  {idx + 1}. {step}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const copy = [...seqOrder];
                      [copy[idx], copy[idx - 1]] = [copy[idx - 1], copy[idx]];
                      setSeqOrder(copy);
                    }}
                    className="rounded-lg border border-[#D9E6F5] bg-white p-1.5 disabled:opacity-40"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5 text-[#0B3C7D]" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === seqOrder.length - 1}
                    onClick={() => {
                      const copy = [...seqOrder];
                      [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                      setSeqOrder(copy);
                    }}
                    className="rounded-lg border border-[#D9E6F5] bg-white p-1.5 disabled:opacity-40"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5 text-[#0B3C7D]" />
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={handleCheckSequence}
              className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
            >
              Check Order
            </button>
          </div>
        )}

        {/* JUMBLED SENTENCE */}
        {item.type === 'jumbled_sentence' && item.scrambleTokens && (
          <div className="space-y-2.5">
            <div className="min-h-[42px] rounded-xl border-2 border-dashed border-[#4FC3F7] bg-[#F4F9FF] px-3 py-2 text-sm font-extrabold text-[#0B3C7D]">
              {pickedTokens.length > 0
                ? pickedTokens.map((i) => item.scrambleTokens![i]).join(' ')
                : 'Tap the word chips below in order...'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.scrambleTokens.map((tok, idx) => {
                const used = pickedTokens.includes(idx);
                return (
                  <button
                    key={`${tok}-${idx}`}
                    type="button"
                    disabled={used}
                    onClick={() => setPickedTokens((prev) => [...prev, idx])}
                    className={`rounded-xl border-2 px-3 py-1.5 text-sm font-extrabold transition ${
                      used
                        ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8]'
                        : 'border-[#4FC3F7] bg-white text-[#0B3C7D] hover:bg-[#FFF8E1]'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCheckJumble}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
              >
                Check Sentence
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickedTokens([]);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear
              </button>
            </div>
          </div>
        )}

        {/* SYLLABLE COUNTER */}
        {item.type === 'syllable_count' && (
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleCheckSyllable(n)}
                className={`inline-flex items-center gap-1 rounded-xl border-2 px-4 py-2 text-sm font-extrabold transition ${
                  pickedStars === n
                    ? n === item.syllableTarget
                      ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                      : 'border-[#F59E0B] bg-[#FFF8E1] text-[#8A5A00]'
                    : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                {'⭐'.repeat(n)} {n}
              </button>
            ))}
          </div>
        )}

        {/* CLASSIFY TABLE */}
        {item.type === 'classify_table' && item.classifyColumns && item.classifyWords && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-2.5">
              {shuffledClassifyWords.map((w) => {
                const placed = classifyMap[w];
                const isSelected = activeClassifyWord === w;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setActiveClassifyWord(isSelected ? null : w)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                      isSelected
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : placed
                          ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#B9D6F8] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] font-bold text-[#1B5FB0]">
              {activeClassifyWord
                ? `Now tap a column below to place "${activeClassifyWord}":`
                : 'Tap any word chip above, then tap the matching column below:'}
            </p>
            <div
              className={`grid grid-cols-1 gap-2.5 ${
                item.classifyColumns.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
              }`}
            >
              {item.classifyColumns.map((col) => {
                const placedHere = item.classifyWords!.filter((w) => classifyMap[w.word] === col);
                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      if (!activeClassifyWord) return;
                      setClassifyMap((prev) => ({ ...prev, [activeClassifyWord]: col }));
                      setActiveClassifyWord(null);
                    }}
                    className="flex min-h-[110px] flex-col items-stretch rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-2.5 text-left transition hover:border-[#0B3C7D]"
                  >
                    <span className="sh-display border-b border-[#D9E6F5] pb-1 text-xs font-extrabold text-[#0B3C7D]">
                      {col} ({placedHere.length})
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {placedHere.map((w) => (
                        <span
                          key={w.word}
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                            w.column === col
                              ? 'bg-[#E3F6E7] text-[#14532D]'
                              : 'bg-[#FFF3D1] text-[#8A5A00]'
                          }`}
                        >
                          {w.word}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCheckClassify}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
              >
                Check Table
              </button>
              <button
                type="button"
                onClick={() => {
                  setClassifyMap({});
                  setActiveClassifyWord(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>
        )}

        {/* COLOUR LETTERS (A–Z) */}
        {item.type === 'colour_letters' && (
          <div className="space-y-2.5">
            <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10">
              {ALPHABET.map((letter, idx) => {
                const bg = colouredLetters[letter];
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() =>
                      setColouredLetters((prev) => {
                        const copy = { ...prev };
                        if (copy[letter]) delete copy[letter];
                        else copy[letter] = COLOUR_PALETTE[idx % COLOUR_PALETTE.length];
                        return copy;
                      })
                    }
                    className={`sh-display grid h-10 place-items-center rounded-xl border-2 text-sm font-extrabold transition ${
                      bg
                        ? 'scale-105 border-[#0B3C7D] text-white'
                        : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#FFF8E1]'
                    }`}
                    style={bg ? { backgroundColor: bg } : undefined}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCheckColourLetters}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
              >
                Check Letters
              </button>
              <button
                type="button"
                onClick={() => {
                  setColouredLetters({});
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear
              </button>
            </div>
          </div>
        )}

        {/* DIALOGUE FILL */}
        {item.type === 'dialogue_fill' && item.dialogueLines && (
          <div className="space-y-2 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3">
            {item.dialogueLines.map((line, idx) => {
              const parts = line.text.split('___');
              return (
                <div key={idx} className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-[#1D2B45]">
                  <span className="rounded-md bg-[#EEF4FF] px-2 py-0.5 text-xs font-extrabold text-[#0B3C7D]">
                    {line.speaker}:
                  </span>
                  {parts.length === 1 ? (
                    <span>{line.text}</span>
                  ) : (
                    <>
                      <span>{parts[0]}</span>
                      <input
                        type="text"
                        value={dialogueInputs[idx] || ''}
                        onChange={(e) =>
                          setDialogueInputs((prev) => ({ ...prev, [idx]: e.target.value }))
                        }
                        placeholder={line.blankHint || 'fill in'}
                        className="w-36 rounded-lg border-2 border-[#4FC3F7] bg-white px-2.5 py-0.5 text-xs font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none sm:w-44"
                      />
                      <span>{parts[1]}</span>
                    </>
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleCheckDialogue}
              className="mt-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
            >
              Save Dialogue
            </button>
          </div>
        )}

        {/* DRAWING PAD (Thin/Medium/Thick brushes + Eraser built in!) */}
        {item.type === 'drawing' && (
          <DrawingPadActivity
            storageKey={`lba_wb_${item.id}`}
            prompt={item.prompt}
            guideTemplate={item.guideTemplate || 'free'}
            initialValue={saved?.answer}
            onSave={(summary) => {
              setFeedback({ ok: true, msg: 'Lovely artwork saved! Star earned!' });
              onMark(item.id, { done: true, correct: true, answer: summary });
            }}
          />
        )}
      </div>

      {/* Inline Feedback */}
      {feedback && (
        <div
          className={`mt-2.5 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold ${
            feedback.ok
              ? 'bg-[#E3F6E7] text-[#14532D]'
              : 'bg-[#FFF8E1] text-[#8A5A00]'
          }`}
        >
          {feedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E9E4A]" />
          ) : (
            <Sparkles className="h-4 w-4 shrink-0 text-[#D97706]" />
          )}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* Official Answer Key Drawer */}
      {showAnswer && (
        <div className="mt-2.5 space-y-2 rounded-xl border border-[#7BD389] bg-[#EEFBF1] px-3 py-2.5 text-xs font-bold text-[#14532D]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-extrabold uppercase tracking-wide text-[#2E9E4A]">
                Official Answer Key:{' '}
              </span>
              <span className="text-[#0B3C7D]">{item.correctAnswer}</span>
            </div>
            {item.answerPdfPage && (
              <button
                type="button"
                onClick={() => setShowAnswerKeyPdf((p) => !p)}
                className="rounded-lg border border-[#7BD389] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#14532D]"
              >
                {showAnswerKeyPdf ? 'Hide Key Image' : 'View Key Image'}
              </button>
            )}
          </div>
          {showAnswerKeyPdf && item.answerPdfPage && (
            <div className="overflow-hidden rounded-xl border border-[#7BD389] bg-white p-1">
              <PdfPagePreview
                pdfUrl={LBA_PDF_URL}
                pageNumber={item.answerPdfPage}
                alt={`Answer Key page for Q.${item.qNo}`}
                maxWidth={520}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
