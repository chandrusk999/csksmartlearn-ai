import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import type { LbaQuestionAttempt, LbaQuestionItem } from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { VoiceReaderBar } from './VoiceReaderBar';
import { PictureBadge } from './PictureVisuals';
import { DrawingPadActivity } from './DrawingPadActivity';
import { OralAnswerRecorder } from './OralAnswerRecorder';
import { QuestionListenButton } from './QuestionListenButton';
import { VoiceTypingButton } from './VoiceTypingButton';
import { isMostlyKannadaText, isSameDisplayText } from '../../utils/kannadaSubject';
import { shuffleMcqOptions, shuffleStringList } from '../../utils/optionShuffle';

interface LbaPracticePanelProps {
  items: LbaQuestionItem[];
  attempts: Record<string, LbaQuestionAttempt>;
  initialIndex: number;
  isKannada?: boolean;
  onSaveAttempt: (attempt: LbaQuestionAttempt, nextIndex: number) => Promise<void>;
  unitTestUnlocked?: boolean;
  onContinueToUnitTest?: () => void;
}

function splitLbaWordTiles(word: string): string[] {
  const clean = (word || '').replace(/\s+/g, '');
  if (!clean) return [];
  try {
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter?: new (
          locale: string,
          opts: { granularity: string }
        ) => { segment: (input: string) => Iterable<{ segment: string }> };
      }
    ).Segmenter;
    if (SegmenterCtor) {
      const seg = new SegmenterCtor('kn', { granularity: 'grapheme' });
      return Array.from(seg.segment(clean), (s) => s.segment).filter(Boolean);
    }
  } catch {
    // fallback below
  }
  const matches = clean.match(
    /[\u0C80-\u0CFF](?:[\u0CCD][\u0C80-\u0CFF]|[\u0CBE-\u0CCD\u0CD5\u0CD6\u0C81-\u0C83])*|[^\s]/g
  );
  return matches ? matches : clean.split('');
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
}

function isMatchingAnswer(studentAnswer: string, item: LbaQuestionItem): boolean {
  const norm = normalizeAnswer(studentAnswer);
  if (!norm) return false;
  const candidates = [item.verifiedAnswer || '', ...(item.acceptedAnswers || [])]
    .map(normalizeAnswer)
    .filter(Boolean);
  return candidates.includes(norm);
}

function formatLbaCorrectAnswer(item: LbaQuestionItem): string {
  if (item.verifiedAnswer && item.verifiedAnswer.trim()) return item.verifiedAnswer.trim();
  if (item.matchPairs?.length) {
    return item.matchPairs.map((p) => `${p.left} → ${p.right}`).join(', ');
  }
  if (item.sequenceItems?.length) {
    return item.sequenceItems.join(' → ');
  }
  return '';
}

function getFriendlySectionName(item: LbaQuestionItem, knMode = false): string {
  if (item.sectionTitle && item.sectionTitle.trim().length > 0) {
    return item.sectionTitle.trim();
  }
  if (knMode) {
    const knMap: Record<string, string> = {
      multiple_choice: 'ಒತ್ತಿ ಆರಿಸಿ',
      true_false: 'ಸರಿ ಅಥವಾ ತಪ್ಪು',
      fill_in_blanks: 'ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ',
      matching: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
      jumbled_words: 'ಪದ ಜೋಡಿಸಿ',
      missing_letters: 'ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ',
      picture_question: 'ಚಿತ್ರ ನೋಡಿ ಹೇಳಿ',
      sequencing: 'ಕ್ರಮವಾಗಿ ಜೋಡಿಸಿ',
      one_word: 'ಒಂದು ಪದದಲ್ಲಿ ಉತ್ತರಿಸಿ',
      reading_comprehension: 'ಓದಿ ಉತ್ತರಿಸಿ',
      writing: 'ಬರೆಯುವ ಚಟುವಟಿಕೆ',
      speaking: 'ಮಾತನಾಡಿ ಹೇಳಿ',
      drawing: 'ಚಿತ್ರ ಬಿಡಿಸಿ ಬಣ್ಣ ತುಂಬಿ',
    };
    return knMap[item.interactionType] || 'ಕಲಿಕಾ ಚಟುವಟಿಕೆ';
  }
  const map: Record<string, string> = {
    multiple_choice: 'Tap & Choose',
    true_false: 'True or False',
    fill_in_blanks: 'Fill the Blanks',
    matching: 'Match Pairs',
    jumbled_words: 'Word Scramble',
    missing_letters: 'Missing Letters',
    picture_question: 'Picture Explorer',
    sequencing: 'Order the Steps',
    one_word: 'Quick Word Mission',
    reading_comprehension: 'Read & Discover',
    writing: 'Creative Corner',
    speaking: 'Speak & Share',
    drawing: 'Draw & Colour',
  };
  return map[item.interactionType] || 'Learning Mission';
}

export function LbaPracticePanel({
  items,
  attempts,
  initialIndex,
  isKannada = false,
  onSaveAttempt,
  unitTestUnlocked = false,
  onContinueToUnitTest,
}: LbaPracticePanelProps) {
  const knMode =
    isKannada ||
    items.some(
      (it) =>
        isMostlyKannadaText(it.originalQuestionText) || isMostlyKannadaText(it.sectionTitle)
    );
  const textCls = knMode ? 'student-kn' : 'student-en';

  const [selectedSection, setSelectedSection] = useState<string>('ALL');
  const [playMode, setPlayMode] = useState<'missions' | 'star_quiz' | 'flashcards'>('missions');
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.max(0, Math.min(items.length - 1, initialIndex || 0))
  );
  const [textAnswer, setTextAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [selectedMatchLeft, setSelectedMatchLeft] = useState<string | null>(null);
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [tileLetters, setTileLetters] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [flashIndex, setFlashIndex] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizStars, setQuizStars] = useState(0);
  const [localFeedback, setLocalFeedback] = useState<{
    kind: 'correct' | 'try_again' | 'saved';
    message: string;
  } | null>(null);

  // Group LBA items cleanly by section so kids explore section-by-section playfully!
  const sectionGroups = useMemo(() => {
    const map = new Map<string, LbaQuestionItem[]>();
    for (const item of items) {
      const sec = getFriendlySectionName(item, knMode);
      if (!map.has(sec)) map.set(sec, []);
      map.get(sec)!.push(item);
    }
    return Array.from(map.entries()).map(([name, groupItems]) => ({
      name,
      items: groupItems,
      doneCount: groupItems.filter((it) => {
        const a = attempts[it.id];
        return (
          a &&
          (a.status === 'correct' ||
            a.status === 'pending_teacher_review' ||
            a.status === 'reviewed')
        );
      }).length,
    }));
  }, [items, attempts, knMode]);

  const visibleItems = useMemo(() => {
    if (selectedSection === 'ALL') return items;
    return items.filter((it) => getFriendlySectionName(it, knMode) === selectedSection);
  }, [items, selectedSection, knMode]);

  const safeIndex = Math.max(0, Math.min(Math.max(0, visibleItems.length - 1), currentIndex));
  const currentItem = visibleItems[safeIndex];
  const currentAttempt = currentItem ? attempts[currentItem.id] : undefined;

  const completedCount = useMemo(
    () =>
      items.filter((it) => {
        const a = attempts[it.id];
        return (
          a &&
          (a.status === 'correct' ||
            a.status === 'pending_teacher_review' ||
            a.status === 'reviewed')
        );
      }).length,
    [items, attempts]
  );

  const lbaFirstAttemptStats = useMemo(() => {
    let total = 0;
    let correct = 0;
    for (const it of items) {
      const a = attempts[it.id];
      if (!a) continue;
      if (typeof a.firstAttemptCorrect === 'boolean') {
        total += 1;
        if (a.firstAttemptCorrect) correct += 1;
      } else if (a.status === 'correct' || a.status === 'incorrect') {
        total += 1;
        if (a.status === 'correct') correct += 1;
      }
    }
    return {
      total,
      correct,
      percent: total > 0 ? Math.round((correct / total) * 100) : null,
    };
  }, [items, attempts]);

  // Sync local input state when switching LBA mission
  useEffect(() => {
    if (!currentItem) return;
    setLocalFeedback(null);
    setShowHint(false);
    setSelectedMatchLeft(null);
    setTextAnswer(currentAttempt?.studentAnswer || '');
    setSelectedOption(currentAttempt?.studentAnswer || '');
    setMatchSelections({});
    if (currentItem.sequenceItems?.length) {
      setSequenceOrder([...currentItem.sequenceItems].reverse());
    } else {
      setSequenceOrder([]);
    }
    if (currentItem.targetWord) {
      setTileLetters(splitLbaWordTiles(currentItem.targetWord).reverse());
    } else {
      setTileLetters([]);
    }
  }, [currentItem?.id]);

  // Reset index when switching sections
  useEffect(() => {
    setCurrentIndex(0);
    setFlashIndex(0);
    setFlashFlipped(false);
    setQuizIdx(0);
    setQuizPicked(null);
  }, [selectedSection]);

  // Build joyful rapid-tap Quick-Play Star Quiz deck from visible LBA items
  const starQuizDeck = useMemo(() => {
    const answerPool = Array.from(
      new Set(
        items
          .flatMap((it) => [
            it.verifiedAnswer || '',
            ...(it.options || []),
            ...(it.wordBank || []),
          ])
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length <= 80)
      )
    );

    return visibleItems
      .map((item) => {
        const canonical = (item.verifiedAnswer || '').trim();
        let choices: string[] = [];
        if (item.options && item.options.length >= 2) {
          choices = [...item.options];
        } else if (item.interactionType === 'true_false') {
          choices = knMode ? ['ಸರಿ', 'ತಪ್ಪು'] : ['True', 'False'];
        } else if (item.wordBank && item.wordBank.length >= 2 && canonical) {
          choices = Array.from(new Set([canonical, ...item.wordBank])).slice(0, 4);
        } else if (canonical && canonical.length <= 80) {
          const distractors = answerPool
            .filter((p) => normalizeAnswer(p) !== normalizeAnswer(canonical))
            .slice(0, 3);
          if (distractors.length >= 1) {
            choices = [canonical, ...distractors];
          }
        }
        if (choices.length < 2 || !canonical) return null;
        const shuffled =
          shuffleMcqOptions(choices, canonical, `lba-star-${item.id}`) || choices;
        return { item, canonical, choices: shuffled };
      })
      .filter((entry): entry is { item: LbaQuestionItem; canonical: string; choices: string[] } =>
        Boolean(entry)
      );
  }, [items, visibleItems, knMode]);

  if (items.length === 0) {
    return (
      <div className="sh-card p-6 text-center">
        <p className="text-sm font-bold text-[#5B6B85]">
          {knMode
            ? 'ಈ ಪಾಠಕ್ಕೆ ಇನ್ನೂ ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ ಚಟುವಟಿಕೆಗಳು ಸೇರಿಲ್ಲ.'
            : 'No LBA Practice activities are linked to this lesson yet.'}
        </p>
      </div>
    );
  }

  const handleSubmit = async (overrideText?: string) => {
    if (!currentItem) return;

    let studentAnswer = '';
    let isSubjective =
      currentItem.interactionType === 'writing' ||
      currentItem.interactionType === 'speaking' ||
      currentItem.interactionType === 'drawing' ||
      currentItem.verificationLevel === 'LEVEL_5_SUBJECTIVE_REVIEW' ||
      currentItem.verificationLevel === 'NEEDS_TEACHER_REVIEW' ||
      (!currentItem.verifiedAnswer && !(currentItem.acceptedAnswers?.length));

    let isCorrect: boolean | null = null;

    if (
      currentItem.interactionType === 'multiple_choice' ||
      currentItem.interactionType === 'true_false' ||
      (currentItem.options &&
        currentItem.options.length > 0 &&
        currentItem.interactionType !== 'fill_in_blanks')
    ) {
      studentAnswer = selectedOption;
      if (!studentAnswer) return;
      if (!isSubjective) {
        isCorrect = isMatchingAnswer(studentAnswer, currentItem);
      }
    } else if (currentItem.interactionType === 'matching' && currentItem.matchPairs?.length) {
      const pairStrings = currentItem.matchPairs.map(
        (p) => `${p.left} -> ${matchSelections[p.left] || ''}`
      );
      studentAnswer = pairStrings.join(' | ');
      const allMatched = currentItem.matchPairs.every(
        (p) => normalizeAnswer(matchSelections[p.left] || '') === normalizeAnswer(p.right)
      );
      isSubjective = false;
      isCorrect = allMatched;
    } else if (currentItem.interactionType === 'sequencing' && currentItem.sequenceItems?.length) {
      studentAnswer = sequenceOrder.join(' -> ');
      isSubjective = false;
      isCorrect =
        sequenceOrder.length === currentItem.sequenceItems.length &&
        sequenceOrder.every(
          (val, idx) => normalizeAnswer(val) === normalizeAnswer(currentItem.sequenceItems![idx])
        );
    } else {
      studentAnswer = (overrideText ?? textAnswer).trim();
      if (!studentAnswer) return;
      if (!isSubjective) {
        isCorrect = isMatchingAnswer(studentAnswer, currentItem);
      }
    }

    const status: LbaQuestionAttempt['status'] = isSubjective
      ? 'pending_teacher_review'
      : isCorrect
        ? 'correct'
        : 'incorrect';

    const firstAttemptCorrect =
      currentAttempt && currentAttempt.firstAttemptCorrect !== undefined
        ? currentAttempt.firstAttemptCorrect
        : isSubjective
          ? null
          : Boolean(isCorrect);

    const nextAttempt: LbaQuestionAttempt = {
      questionId: currentItem.id,
      originalQuestionNumber: currentItem.originalQuestionNumber,
      studentAnswer,
      isCorrect: isSubjective ? null : Boolean(isCorrect),
      firstAttemptCorrect,
      status,
      attempts: (currentAttempt?.attempts || 0) + 1,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      const globalIdx = items.findIndex((x) => x.id === currentItem.id);
      const nextIdx =
        status === 'correct' || status === 'pending_teacher_review'
          ? Math.min(items.length - 1, Math.max(0, globalIdx) + 1)
          : Math.max(0, globalIdx);
      await onSaveAttempt(nextAttempt, nextIdx);

      if (status === 'correct') {
        setStreak((s) => s + 1);
        setLocalFeedback({
          kind: 'correct',
          message: knMode
            ? `ಭೇಷ್! ಸರಿಯಾದ ಉತ್ತರ! ⭐ ${currentItem.explanationKn || currentItem.explanation || ''}`
            : `Awesome Star! ⭐ ${currentItem.explanation || 'You got it right!'}`,
        });
      } else if (status === 'pending_teacher_review') {
        setStreak((s) => s + 1);
        setLocalFeedback({
          kind: 'saved',
          message: knMode
            ? 'ಅದ್ಭುತ ಪ್ರಯತ್ನ! ⭐ ನಿಮ್ಮ ಉತ್ತರ ಉಳಿಸಲಾಗಿದೆ — ಮುಂದಿನ ಚಟುವಟಿಕೆಗೆ ಹೋಗೋಣ!'
            : 'Wonderful effort! ⭐ Your response is saved — let’s move to the next fun mission!',
        });
      } else {
        setStreak(0);
        setShowHint(true);
        setLocalFeedback({
          kind: 'try_again',
          message: knMode
            ? 'ತಪ್ಪಾಗಿದೆ! ಕೆಳಗಿನ ಸುಳಿವು ಮತ್ತು ಸರಿಯಾದ ಉತ್ತರ ನೋಡಿ ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ (ಒಟ್ಟು ಶೇಕಡಾವಾರು ಅಂಕಕ್ಕೆ ಮೊದಲ ಪ್ರಯತ್ನವನ್ನು ಮಾತ್ರ ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ).'
            : 'Not quite! Check the clue and correct answer below, then try again to earn your star (your 1st attempt counts toward Total Marks %).',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const activeFlashItem = visibleItems[Math.min(flashIndex, Math.max(0, visibleItems.length - 1))];
  const activeQuizEntry =
    starQuizDeck.length > 0
      ? starQuizDeck[Math.min(quizIdx, starQuizDeck.length - 1)]
      : null;

  const handleStarQuizPick = async (choice: string) => {
    if (!activeQuizEntry || quizPicked !== null) return;
    setQuizPicked(choice);
    const isRight = isMatchingAnswer(choice, activeQuizEntry.item);
    if (isRight) {
      setQuizStars((s) => s + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
    const existing = attempts[activeQuizEntry.item.id];
    const firstAttemptCorrect =
      existing && existing.firstAttemptCorrect !== undefined
        ? existing.firstAttemptCorrect
        : isRight;
    const globalIdx = items.findIndex((x) => x.id === activeQuizEntry.item.id);
    await onSaveAttempt(
      {
        questionId: activeQuizEntry.item.id,
        originalQuestionNumber: activeQuizEntry.item.originalQuestionNumber,
        studentAnswer: choice,
        isCorrect: isRight,
        firstAttemptCorrect,
        status: isRight ? 'correct' : 'incorrect',
        attempts: (existing?.attempts || 0) + 1,
        updatedAt: new Date().toISOString(),
      },
      Math.max(0, globalIdx)
    );
  };

  return (
    <div className={`space-y-4 ${knMode ? 'kannada-subject-only' : ''}`}>
      {/* Playful Mission Header */}
      <div className="sh-card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {knMode
                ? 'ಎಲ್.ಬಿ.ಎ ಆಟದ ಮೈದಾನ · ಆಡುತ್ತಾ ಕಲಿಯಿರಿ'
                : 'LBA Interactive Playground · Learn by Playing'}
            </p>
            <h2 className="sh-display mt-0.5 text-xl font-extrabold text-[#0B3C7D]">
              {knMode
                ? 'ಪ್ರತಿ ಎಲ್.ಬಿ.ಎ ಪ್ರಶ್ನೆಯೂ ಮೋಜಿನ ಆಟವಾಗಿದೆ'
                : 'Every LBA Question Turned Into Fun Activities'}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {knMode
                ? 'ಪ್ರತಿ ವಿಭಾಗವನ್ನು ಆಟದಂತೆ ಅಭ್ಯಾಸ ಮಾಡಿ — ಬೇಕಾದಾಗ ಸುಳಿವು ಒತ್ತಿ, ನಕ್ಷತ್ರಗಳನ್ನು ಗಳಿಸಿ!'
                : 'Explore every LBA section like a game — tap clues anytime, collect stars, and practice without exam stress!'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {lbaFirstAttemptStats.percent !== null && (
              <span className="sh-display inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4FF] px-3 py-1.5 text-sm font-extrabold text-[#0B3C7D] tabular-nums">
                {knMode
                  ? `1ನೇ ಪ್ರಯತ್ನದ ಅಂಕ: ${lbaFirstAttemptStats.percent}% (${lbaFirstAttemptStats.correct}/${lbaFirstAttemptStats.total})`
                  : `1st-Try Marks: ${lbaFirstAttemptStats.percent}% (${lbaFirstAttemptStats.correct}/${lbaFirstAttemptStats.total})`}
              </span>
            )}
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFF3D1] px-3 py-1.5 text-sm font-extrabold text-[#B45309] tabular-nums">
                <Flame className="h-4 w-4 text-[#E4572E]" />
                {knMode ? `${streak} ಸರಣಿ` : `${streak} Streak`}
              </span>
            )}
            <span className="sh-display inline-flex items-center gap-1.5 rounded-xl bg-[#E3F6E7] px-3.5 py-1.5 text-base font-extrabold text-[#14532D] tabular-nums">
              <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
              {knMode
                ? `${completedCount} / ${items.length} ನಕ್ಷತ್ರಗಳು`
                : `${completedCount} / ${items.length} Stars`}
            </span>
          </div>
        </div>

        {/* Visual LBA Section Mission Map */}
        {sectionGroups.length > 1 && (
          <div className="grid grid-cols-1 gap-2 border-t border-[#E6EFF9] pt-3 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => setSelectedSection('ALL')}
              className={`flex items-center justify-between rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                selectedSection === 'ALL'
                  ? 'border-[#0B3C7D] bg-[#EEF6FF] ring-2 ring-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
              }`}
            >
              <div>
                <p className="sh-display text-sm font-extrabold text-[#0B3C7D]">
                  {knMode ? 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು' : 'All LBA Sections'}
                </p>
                <p className="text-xs font-bold text-[#5B6B85]">
                  {knMode ? `${items.length} ಚಟುವಟಿಕೆಗಳು` : `${items.length} activities`}
                </p>
              </div>
              <span className="sh-display text-xs font-extrabold text-[#14532D] tabular-nums">
                ★ {completedCount}/{items.length}
              </span>
            </button>
            {sectionGroups.map((grp) => {
              const allDone = grp.doneCount === grp.items.length && grp.items.length > 0;
              const isActive = selectedSection === grp.name;
              return (
                <button
                  key={grp.name}
                  type="button"
                  onClick={() => setSelectedSection(grp.name)}
                  className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-left transition ${
                    isActive
                      ? 'border-[#0B3C7D] bg-[#EEF6FF] ring-2 ring-[#FFC93C]'
                      : allDone
                        ? 'border-[#7BD389] bg-[#F5FDF7] hover:border-[#0B3C7D]'
                        : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="sh-display truncate text-sm font-extrabold text-[#0B3C7D]">
                      {grp.name}
                    </p>
                    <p className="text-xs font-bold text-[#5B6B85]">
                      {knMode ? `${grp.items.length} ಚಟುವಟಿಕೆಗಳು` : `${grp.items.length} activities`}
                    </p>
                  </div>
                  <span
                    className={`sh-display shrink-0 text-xs font-extrabold tabular-nums ${
                      allDone ? 'text-[#2E9E4A]' : 'text-[#5B6B85]'
                    }`}
                  >
                    {allDone ? (knMode ? '★ ಮುಗಿದಿದೆ' : '★ Done') : `${grp.doneCount}/${grp.items.length}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFF9] pt-3">
          <div className="inline-flex flex-wrap rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-0.5">
            <button
              type="button"
              onClick={() => setPlayMode('missions')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                playMode === 'missions'
                  ? 'bg-[#0B3C7D] text-white'
                  : 'text-[#0B3C7D] hover:bg-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {knMode ? 'ಆಡಿ ಕಲಿಯಿರಿ' : 'Play Missions'}
            </button>
            {starQuizDeck.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPlayMode('star_quiz');
                  setQuizIdx(0);
                  setQuizPicked(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  playMode === 'star_quiz'
                    ? 'bg-[#2E9E4A] text-white'
                    : 'text-[#0B3C7D] hover:bg-white'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                {knMode
                  ? `ನಕ್ಷತ್ರ ಆಟ (${starQuizDeck.length})`
                  : `Star Tap Game (${starQuizDeck.length})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setPlayMode('flashcards');
                setFlashFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                playMode === 'flashcards'
                  ? 'bg-[#FFC93C] text-[#0B3C7D]'
                  : 'text-[#0B3C7D] hover:bg-white'
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              {knMode ? 'ಫ್ಲ್ಯಾಶ್‌ಕಾರ್ಡ್ ಆಟ' : 'Flashcard Game'}
            </button>
          </div>

          <span className="text-xs font-bold text-[#5B6B85]">
            {knMode
              ? playMode === 'missions'
                ? `ಒಟ್ಟು ${visibleItems.length} ಚಟುವಟಿಕೆಗಳು`
                : playMode === 'star_quiz'
                  ? 'ಸರಿಯಾದ ಉತ್ತರ ಒತ್ತಿ ನಕ್ಷತ್ರ ಗಳಿಸಿ'
                  : 'ಕಾರ್ಡ್ ತಿರುಗಿಸಿ ಕಲಿಯಿರಿ'
              : playMode === 'missions'
                ? `Showing ${visibleItems.length} interactive missions`
                : playMode === 'star_quiz'
                  ? `Tap answers fast to collect bonus stars`
                  : `Flip cards to revise & learn`}
          </span>
        </div>

        {/* Circular Star-Step Dots */}
        {playMode === 'missions' && (
          <div className="flex flex-wrap gap-2">
            {visibleItems.map((it, idx) => {
              const att = attempts[it.id];
              const done =
                att?.status === 'correct' ||
                att?.status === 'pending_teacher_review' ||
                att?.status === 'reviewed';
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`sh-display grid h-9 w-9 place-items-center rounded-full border-2 text-xs font-extrabold transition ${
                    isCurrent
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-4 ring-[#FFC93C]'
                      : done
                        ? 'border-[#7BD389] bg-[#7BD389] text-[#0B3C7D]'
                        : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D]'
                  }`}
                >
                  {done && !isCurrent ? '★' : idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK-PLAY STAR TAP GAME MODE */}
      {playMode === 'star_quiz' && activeQuizEntry && (
        <div className="sh-card space-y-5 bg-gradient-to-b from-white to-[#F4F9FF] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-[#5B6B85]">
            <span className="text-[#1B5FB0] uppercase tracking-wider">
              {getFriendlySectionName(activeQuizEntry.item, knMode)} ·{' '}
              {knMode
                ? `ಸುತ್ತು ${quizIdx + 1} / ${starQuizDeck.length}`
                : `Star Tap Round ${quizIdx + 1} of ${starQuizDeck.length}`}
            </span>
            <span className="text-[#14532D] tabular-nums">
              ★ {knMode ? `${quizStars} ನಕ್ಷತ್ರಗಳು` : `${quizStars} Stars This Round`}
            </span>
          </div>

          {(activeQuizEntry.item.imageUrl || activeQuizEntry.item.visualKey) && (
            <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-[#D9E6F5] bg-white p-3">
              {activeQuizEntry.item.visualKey && (
                <PictureBadge visualKey={activeQuizEntry.item.visualKey} size="lg" />
              )}
              {activeQuizEntry.item.imageUrl && (
                <SafeImage
                  src={activeQuizEntry.item.imageUrl}
                  alt="LBA visual"
                  className="max-h-56 rounded-xl object-contain"
                />
              )}
            </div>
          )}

          <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
            <QuestionListenButton
              text={activeQuizEntry.item.originalQuestionText}
              textKn={activeQuizEntry.item.explanationKn}
              preferKannada={knMode}
              compact
            />
            <p className={`${textCls} min-w-0 flex-1 text-xl font-extrabold leading-relaxed text-[#0B3C7D]`}>
              {activeQuizEntry.item.originalQuestionText}
            </p>
          </div>

          <VoiceReaderBar
            textEn={activeQuizEntry.item.originalQuestionText}
            textKn={activeQuizEntry.item.explanationKn || activeQuizEntry.item.originalQuestionText}
            label={knMode ? 'ಪ್ರಶ್ನೆ ಕೇಳಿ' : 'Hear Question'}
            isKannada={knMode}
            compact
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {activeQuizEntry.choices.map((choice) => {
              const isRight = isMatchingAnswer(choice, activeQuizEntry.item);
              const isPicked = quizPicked === choice;
              let cardClass =
                'border-[#D9E6F5] bg-white text-[#1D2B45] hover:-translate-y-0.5 hover:border-[#0B3C7D]';
              if (quizPicked !== null) {
                if (isRight) {
                  cardClass = 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]';
                } else if (isPicked) {
                  cardClass = 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]';
                } else {
                  cardClass = 'border-[#E6EFF9] bg-white/70 text-[#64748B]';
                }
              }
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={quizPicked !== null}
                  onClick={() => void handleStarQuizPick(choice)}
                  className={`${textCls} min-h-[54px] rounded-[16px] border-2 px-4 py-3 text-left text-base font-bold transition ${cardClass}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {quizPicked !== null && (
            <div className="space-y-3">
              <div
                className={`rounded-2xl border-2 p-4 text-sm font-bold ${
                  isMatchingAnswer(quizPicked, activeQuizEntry.item)
                    ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]'
                }`}
              >
                <p>
                  {isMatchingAnswer(quizPicked, activeQuizEntry.item)
                    ? knMode
                      ? `ಭೇಷ್! ⭐ ${activeQuizEntry.item.explanationKn || activeQuizEntry.item.explanation || 'ಸರಿಯಾದ ಉತ್ತರ!'}`
                      : `Super Star! ⭐ ${activeQuizEntry.item.explanation || 'You picked the right answer!'}`
                    : knMode
                      ? `ತಪ್ಪಾಗಿದೆ! ಸರಿಯಾದ ಉತ್ತರ: "${activeQuizEntry.canonical}". ${activeQuizEntry.item.explanationKn || activeQuizEntry.item.explanation || ''}`
                      : `Not quite! Correct answer: "${activeQuizEntry.canonical}". ${activeQuizEntry.item.explanation || ''}`}
                </p>
                {attempts[activeQuizEntry.item.id]?.firstAttemptCorrect === false && (
                  <p className="mt-1 text-xs font-extrabold text-[#7A2410]">
                    {knMode
                      ? 'ಮೊದಲ ಪ್ರಯತ್ನ ತಪ್ಪಾಗಿದ್ದರಿಂದ ಒಟ್ಟು ಶೇಕಡಾವಾರು ಅಂಕಕ್ಕೆ 0 ಅಂಕ (ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ).'
                      : '1st attempt was incorrect (0 marks in Total % — keep practicing!).'}
                  </p>
                )}
                {!knMode &&
                  activeQuizEntry.item.explanationKn &&
                  !isSameDisplayText(
                    activeQuizEntry.item.explanation,
                    activeQuizEntry.item.explanationKn
                  ) && (
                    <p className="student-kn mt-1 text-xs text-[#1D2B45]">
                      {activeQuizEntry.item.explanationKn}
                    </p>
                  )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setQuizPicked(null)}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {knMode ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Try Again'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (quizIdx + 1 < starQuizDeck.length) {
                      setQuizIdx((i) => i + 1);
                    } else {
                      setQuizIdx(0);
                    }
                    setQuizPicked(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                >
                  {knMode
                    ? quizIdx + 1 < starQuizDeck.length
                      ? 'ಮುಂದಿನ ಸುತ್ತು'
                      : 'ಮತ್ತೆ ಆಡಿ'
                    : quizIdx + 1 < starQuizDeck.length
                      ? 'Next Star Round'
                      : 'Play Round Again'}
                  <ChevronRight className="h-4 w-4 text-[#FFC93C]" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FLASHCARD MINI-GAME MODE */}
      {playMode === 'flashcards' && activeFlashItem && (
        <div className="sh-card p-6 sm:p-8 space-y-5 text-center bg-gradient-to-b from-white to-[#F4F9FF]">
          <div className="flex items-center justify-between text-xs font-extrabold text-[#5B6B85]">
            <span className="rounded-full bg-[#EEF4FF] px-3 py-1 text-[#0B3C7D]">
              {getFriendlySectionName(activeFlashItem, knMode)}
            </span>
            <span>
              {knMode
                ? `ಕಾರ್ಡ್ ${flashIndex + 1} / ${visibleItems.length}`
                : `Card ${flashIndex + 1} of ${visibleItems.length}`}
            </span>
          </div>

          {(activeFlashItem.imageUrl || activeFlashItem.visualKey) && (
            <div className="flex flex-wrap items-center justify-center gap-4">
              {activeFlashItem.visualKey && (
                <PictureBadge visualKey={activeFlashItem.visualKey} size="lg" />
              )}
              {activeFlashItem.imageUrl && (
                <SafeImage
                  src={activeFlashItem.imageUrl}
                  alt="LBA card visual"
                  className="max-h-56 rounded-2xl border border-[#D9E6F5] bg-white p-2 object-contain"
                />
              )}
            </div>
          )}

          <div
            onClick={() => setFlashFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setFlashFlipped((f) => !f);
            }}
            className={`cursor-pointer rounded-3xl border-2 p-6 sm:p-8 transition ${
              flashFlipped
                ? 'border-[#7BD389] bg-[#E3F6E7]/60'
                : 'border-[#4FC3F7] bg-white hover:border-[#0B3C7D]'
            }`}
          >
            {!flashFlipped ? (
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-[11px] font-extrabold uppercase text-[#0B3C7D]">
                  {knMode ? 'ಉತ್ತರ ನೋಡಲು ಕಾರ್ಡ್ ಒತ್ತಿ!' : 'Tap Card to Flip & Discover Answer!'}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <QuestionListenButton
                    text={activeFlashItem.originalQuestionText}
                    textKn={activeFlashItem.explanationKn}
                    preferKannada={knMode}
                    compact
                  />
                  <p className={`${textCls} text-xl font-extrabold text-[#0B3C7D]`}>
                    {activeFlashItem.originalQuestionText}
                  </p>
                </div>
                {activeFlashItem.options && activeFlashItem.options.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-2 pt-2">
                    {activeFlashItem.options.map((o) => (
                      <span
                        key={o}
                        className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-1 text-sm font-bold text-[#1D2B45]"
                      >
                        {o}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <span className="inline-block rounded-full bg-[#2E9E4A] px-3 py-0.5 text-[11px] font-extrabold uppercase text-white">
                  {knMode ? 'ಉತ್ತರ ಮತ್ತು ಕಲಿಕಾ ಸಲಹೆ ⭐' : 'Answer & Learning Tip ⭐'}
                </span>
                <p className="sh-display text-2xl font-extrabold text-[#14532D]">
                  {activeFlashItem.verifiedAnswer ||
                    (activeFlashItem.matchPairs?.length
                      ? activeFlashItem.matchPairs.map((p) => `${p.left} = ${p.right}`).join(' · ')
                      : activeFlashItem.sequenceItems?.join(' → ') ||
                        (knMode ? 'ನಿಮ್ಮ ಸ್ವಂತ ಉತ್ತರವನ್ನು ಹೇಳಿ!' : 'Share your creative answer!'))}
                </p>
                {(knMode
                  ? activeFlashItem.explanationKn || activeFlashItem.explanation
                  : activeFlashItem.explanation) && (
                  <p className="text-sm font-bold text-[#1D2B45]">
                    {knMode
                      ? activeFlashItem.explanationKn || activeFlashItem.explanation
                      : activeFlashItem.explanation}
                  </p>
                )}
                {!knMode &&
                  activeFlashItem.explanationKn &&
                  !isSameDisplayText(activeFlashItem.explanation, activeFlashItem.explanationKn) && (
                    <p className="student-kn text-sm text-[#8A5A00]">
                      {activeFlashItem.explanationKn}
                    </p>
                  )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={flashIndex === 0}
              onClick={() => {
                setFlashIndex((i) => Math.max(0, i - 1));
                setFlashFlipped(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> {knMode ? 'ಹಿಂದಿನ ಕಾರ್ಡ್' : 'Previous Card'}
            </button>
            <button
              type="button"
              onClick={() => setFlashFlipped((f) => !f)}
              className="rounded-xl bg-[#FFC93C] px-5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
            >
              {knMode
                ? flashFlipped
                  ? 'ಪ್ರಶ್ನೆ ತೋರಿಸಿ'
                  : 'ಕಾರ್ಡ್ ತಿರುಗಿಸಿ'
                : flashFlipped
                  ? 'Show Question'
                  : 'Flip Card'}
            </button>
            <button
              type="button"
              disabled={flashIndex >= visibleItems.length - 1}
              onClick={() => {
                setFlashIndex((i) => Math.min(visibleItems.length - 1, i + 1));
                setFlashFlipped(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-40"
            >
              {knMode ? 'ಮುಂದಿನ ಕಾರ್ಡ್' : 'Next Card'} <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* PLAYFUL INTERACTIVE MISSION CARD */}
      {playMode === 'missions' && currentItem && (
        <div className="sh-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EFF9] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="sh-display grid h-8 w-8 place-items-center rounded-full bg-[#FFC93C] text-sm font-extrabold text-[#0B3C7D]">
                {safeIndex + 1}
              </span>
              <div>
                <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  {getFriendlySectionName(currentItem, knMode)}
                </span>
                <span className="sh-display text-base font-extrabold text-[#0B3C7D]">
                  {knMode
                    ? `ಚಟುವಟಿಕೆ ${safeIndex + 1} / ${visibleItems.length}`
                    : `Mission ${safeIndex + 1} of ${visibleItems.length}`}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#FFC93C] bg-[#FFF8E1] px-3 py-1 text-xs font-extrabold text-[#8A5A00] hover:bg-[#FFF0B8]"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {knMode
                  ? showHint
                    ? 'ಸುಳಿವು ಮುಚ್ಚಿ'
                    : 'ಸುಳಿವು ಬೇಕೇ?'
                  : showHint
                    ? 'Hide Clue'
                    : 'Need a Clue?'}
              </button>
              {currentAttempt && (
                <span
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold ${
                    currentAttempt.status === 'correct' || currentAttempt.status === 'reviewed'
                      ? 'bg-[#E3F6E7] text-[#14532D]'
                      : currentAttempt.status === 'pending_teacher_review'
                        ? 'bg-[#EEF4FF] text-[#0B3C7D]'
                        : 'bg-[#FFF3D1] text-[#8A5A00]'
                  }`}
                >
                  {currentAttempt.status === 'correct' && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {currentAttempt.status === 'pending_teacher_review' && (
                    <Clock className="h-3.5 w-3.5" />
                  )}
                  {knMode
                    ? currentAttempt.status === 'correct'
                      ? 'ನಕ್ಷತ್ರ ಗಳಿಸಲಾಗಿದೆ ⭐'
                      : currentAttempt.status === 'pending_teacher_review'
                        ? 'ಉಳಿಸಲಾಗಿದೆ ⭐'
                        : currentAttempt.status === 'reviewed'
                          ? 'ಶಿಕ್ಷಕರು ಪರಿಶೀಲಿಸಿದ್ದಾರೆ ⭐'
                          : 'ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ'
                    : currentAttempt.status === 'correct'
                      ? 'Star Earned ⭐'
                      : currentAttempt.status === 'pending_teacher_review'
                        ? 'Saved ⭐'
                        : currentAttempt.status === 'reviewed'
                          ? 'Teacher Reviewed ⭐'
                          : 'Keep Exploring'}
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {currentItem.passage && (
              <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#1B5FB0]">
                    {knMode ? 'ಓದಿ ಮತ್ತು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ' : 'Read & Explore'}
                  </p>
                  <QuestionListenButton text={currentItem.passage} preferKannada={knMode} compact />
                </div>
                <p className={`${textCls} mt-1 whitespace-pre-line text-base font-semibold leading-relaxed text-[#1D2B45]`}>
                  {currentItem.passage}
                </p>
              </div>
            )}

            {(currentItem.imageUrl || currentItem.visualKey) && (
              <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-[#D9E6F5] bg-white p-3">
                {currentItem.visualKey && (
                  <PictureBadge visualKey={currentItem.visualKey} size="lg" />
                )}
                {currentItem.imageUrl && (
                  <SafeImage
                    src={currentItem.imageUrl}
                    alt="LBA visual"
                    className="max-h-60 rounded-xl object-contain"
                  />
                )}
              </div>
            )}

            <div>
              {currentItem.instructions &&
                !isSameDisplayText(currentItem.originalQuestionText, currentItem.instructions) && (
                  <p className="text-xs font-extrabold text-[#1B5FB0]">{currentItem.instructions}</p>
                )}
              <div className="mt-1 flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                <QuestionListenButton
                  text={`${currentItem.instructions && !isSameDisplayText(currentItem.originalQuestionText, currentItem.instructions) ? currentItem.instructions + '. ' : ''}${currentItem.originalQuestionText}`}
                  textKn={currentItem.explanationKn}
                  preferKannada={knMode}
                  compact
                />
                <p className={`${textCls} min-w-0 flex-1 text-lg font-extrabold leading-relaxed text-[#0B3C7D]`}>
                  {currentItem.originalQuestionText}
                </p>
              </div>
            </div>

            <VoiceReaderBar
              textEn={currentItem.originalQuestionText}
              textKn={currentItem.explanationKn || currentItem.originalQuestionText}
              label={knMode ? 'ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ' : 'Listen to Mission'}
              isKannada={knMode}
              compact
            />

            {showHint && (
              <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFF8E1] p-3.5 text-sm font-bold text-[#8A5A00]">
                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
                  <Lightbulb className="h-4 w-4" /> {knMode ? 'ಸಹಾಯಕ ಸುಳಿವು' : 'Friendly Clue'}
                </p>
                <p className="mt-1 text-[#1D2B45]">
                  {(knMode
                    ? currentItem.explanationKn || currentItem.explanation
                    : currentItem.explanation) ||
                    (knMode
                      ? 'ಪಾಠದ ಕಥೆ ಅಥವಾ ಪದ್ಯವನ್ನು ಒಮ್ಮೆ ನೆನಪಿಸಿಕೊಳ್ಳಿ!'
                      : 'Look back at your lesson story for the clue!')}
                </p>
                {!knMode &&
                  currentItem.explanationKn &&
                  !isSameDisplayText(currentItem.explanation, currentItem.explanationKn) && (
                    <p className="student-kn mt-1 text-xs text-[#8A5A00]">
                      {currentItem.explanationKn}
                    </p>
                  )}
              </div>
            )}

            {/* TAP-TO-CHOOSE OPTIONS */}
            {(currentItem.interactionType === 'multiple_choice' ||
              currentItem.interactionType === 'true_false' ||
              (currentItem.options &&
                currentItem.options.length > 0 &&
                currentItem.interactionType !== 'fill_in_blanks')) && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(currentItem.options?.length
                  ? shuffleMcqOptions(
                      currentItem.options,
                      currentItem.verifiedAnswer,
                      `lba-mission-${currentItem.id}`
                    ) || currentItem.options
                  : knMode
                    ? ['ಸರಿ', 'ತಪ್ಪು']
                    : ['True', 'False']
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedOption(opt)}
                    className={`${textCls} rounded-[16px] border-2 px-4 py-3.5 text-left text-base font-bold transition ${
                      selectedOption === opt
                        ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                        : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:-translate-y-0.5 hover:border-[#0B3C7D]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* PLAYFUL TAP-TO-MATCH CARDS */}
            {currentItem.interactionType === 'matching' && currentItem.matchPairs && (
              <div className="space-y-3">
                <p className="text-xs font-extrabold text-[#1B5FB0]">
                  {knMode
                    ? 'ಎಡಭಾಗದ ಕಾರ್ಡ್ ಒತ್ತಿ, ನಂತರ ಬಲಭಾಗದ ಸರಿಯಾದ ಜೋಡಿ ಒತ್ತಿ!'
                    : 'Tap a card on the left, then tap its matching partner on the right!'}
                </p>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="space-y-2">
                    {currentItem.matchPairs.map((pair) => {
                      const pickedRight = matchSelections[pair.left];
                      const active = selectedMatchLeft === pair.left;
                      return (
                        <button
                          key={pair.left}
                          type="button"
                          onClick={() => setSelectedMatchLeft(pair.left)}
                          className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                            active
                              ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                              : pickedRight
                                ? 'border-[#7BD389] bg-[#E3F6E7]/60 text-[#14532D]'
                                : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                          }`}
                        >
                          <PictureBadge visualKey={pair.visualKey} textHint={pair.left} size="sm" />
                          <div className="min-w-0 flex-1">
                            <span>{pair.left}</span>
                            {pickedRight && (
                              <span className="mt-0.5 block text-xs font-extrabold text-[#2E9E4A]">
                                → {pickedRight}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="space-y-2">
                    {shuffleStringList(
                      currentItem.matchPairs.map((opt) => opt.right),
                      `lba-match-${currentItem.id}`
                    ).map((rightVal) => {
                      const used = Object.values(matchSelections).includes(rightVal);
                      return (
                        <button
                          key={rightVal}
                          type="button"
                          disabled={!selectedMatchLeft}
                          onClick={() => {
                            if (!selectedMatchLeft) return;
                            setMatchSelections((prev) => ({
                              ...prev,
                              [selectedMatchLeft]: rightVal,
                            }));
                            setSelectedMatchLeft(null);
                          }}
                          className={`w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                            used
                              ? 'border-[#7BD389] bg-[#E3F6E7]/50 text-[#14532D]'
                              : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-60'
                          }`}
                        >
                          {rightVal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* INTERACTIVE SEQUENCE BUILDER */}
            {currentItem.interactionType === 'sequencing' && sequenceOrder.length > 0 && (
              <div className="space-y-2">
                {sequenceOrder.map((step, idx) => (
                  <div
                    key={`${step}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-4 py-2.5"
                  >
                    <span className={`${textCls} text-sm font-bold text-[#0B3C7D]`}>
                      {idx + 1}. {step}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const copy = [...sequenceOrder];
                          [copy[idx], copy[idx - 1]] = [copy[idx - 1], copy[idx]];
                          setSequenceOrder(copy);
                        }}
                        className="rounded-xl border border-[#D9E6F5] bg-white p-1.5 disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4 text-[#0B3C7D]" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sequenceOrder.length - 1}
                        onClick={() => {
                          const copy = [...sequenceOrder];
                          [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                          setSequenceOrder(copy);
                        }}
                        className="rounded-xl border border-[#D9E6F5] bg-white p-1.5 disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4 text-[#0B3C7D]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PLAYFUL LETTER / AKSHARA TILES */}
            {(currentItem.interactionType === 'jumbled_words' ||
              currentItem.interactionType === 'missing_letters') &&
              tileLetters.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold text-[#1B5FB0]">
                    {knMode
                      ? 'ಅಕ್ಷರದ ಬಿಲ್ಲೆಗಳನ್ನು ಒತ್ತಿ ಸರಿಯಾದ ಪದ ರಚಿಸಿ:'
                      : 'Tap letter tiles to build the magic word:'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {tileLetters.map((ch, idx) => (
                      <button
                        key={`${ch}-${idx}`}
                        type="button"
                        onClick={() => setTextAnswer((prev) => prev + ch)}
                        className="sh-display h-11 min-w-[44px] rounded-xl border-2 border-[#4FC3F7] bg-white px-3 text-base font-extrabold text-[#0B3C7D] shadow-sm hover:-translate-y-0.5 hover:bg-[#FFF8E1] hover:border-[#FFC93C]"
                      >
                        {ch}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setTextAnswer('')}
                      className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3 text-xs font-extrabold text-[#5B6B85]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {knMode ? 'ಅಳಿಸಿ' : 'Clear'}
                    </button>
                  </div>
                </div>
              )}

            {/* CLICKABLE WORD BANK CHIPS */}
            {currentItem.wordBank && currentItem.wordBank.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                <span className="text-xs font-extrabold text-[#1B5FB0]">
                  {knMode ? 'ಪದವನ್ನು ಒತ್ತಿ ಆರಿಸಿ:' : 'Tap a Word:'}
                </span>
                {currentItem.wordBank.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setTextAnswer(w)}
                    className={`${textCls} rounded-xl border-2 px-3.5 py-1.5 text-sm font-extrabold transition ${
                      normalizeAnswer(textAnswer) === normalizeAnswer(w)
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                        : 'border-[#4FC3F7] bg-white text-[#0B3C7D] hover:bg-[#FFF8E1]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            )}

            {/* DRAWING / COLOURING PAD */}
            {currentItem.interactionType === 'drawing' && (
              <DrawingPadActivity
                storageKey={`lba_${currentItem.id}`}
                prompt={currentItem.originalQuestionText}
                guideTemplate={currentItem.guideTemplate || 'free'}
                initialValue={currentAttempt?.studentAnswer}
                isKannada={knMode}
                saving={saving}
                onSave={async (summary) => {
                  setTextAnswer(summary);
                  await handleSubmit(summary);
                }}
              />
            )}

            {/* ORAL SPEAKING RECORDER */}
            {currentItem.interactionType === 'speaking' && (
              <OralAnswerRecorder
                prompt={currentItem.originalQuestionText}
                modelPhrase={currentItem.verifiedAnswer}
                oralPrompts={currentItem.oralPrompts}
                value={textAnswer}
                isKannada={knMode}
                onChange={setTextAnswer}
                hideSaveButton
              />
            )}

            {/* TEXT / WRITING INPUT */}
            {!(
              currentItem.interactionType === 'multiple_choice' ||
              currentItem.interactionType === 'true_false' ||
              currentItem.interactionType === 'matching' ||
              currentItem.interactionType === 'sequencing' ||
              currentItem.interactionType === 'drawing' ||
              currentItem.interactionType === 'speaking' ||
              (currentItem.options &&
                currentItem.options.length > 0 &&
                currentItem.interactionType !== 'fill_in_blanks')
            ) && (
              <div className="space-y-2">
                {currentItem.interactionType === 'writing' ||
                currentItem.interactionType === 'reading_comprehension' ? (
                  <textarea
                    rows={3}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder={knMode ? 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...' : 'Share your answer here...'}
                    className={`${textCls} w-full rounded-2xl border-2 border-[#D9E6F5] p-3.5 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none`}
                  />
                ) : (
                  <input
                    type="text"
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && textAnswer.trim() && !saving) void handleSubmit();
                    }}
                    placeholder={knMode ? 'ಮೇಲಿನ ಪದವನ್ನು ಒತ್ತಿ ಅಥವಾ ಇಲ್ಲಿ ಬರೆಯಿರಿ...' : 'Tap a word above or type your answer...'}
                    className={`${textCls} w-full rounded-2xl border-2 border-[#D9E6F5] px-4 py-3 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none`}
                  />
                )}
                <VoiceTypingButton
                  currentValue={textAnswer}
                  onChange={setTextAnswer}
                  defaultLang={knMode ? 'kn-IN' : 'en-IN'}
                  isKannada={knMode}
                  compact
                />
              </div>
            )}

            {/* WARM, ENCOURAGING FEEDBACK */}
            {localFeedback && (
              <div
                className={`flex items-start gap-2.5 rounded-2xl border-2 p-4 text-sm font-bold ${
                  localFeedback.kind === 'correct'
                    ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : localFeedback.kind === 'saved'
                      ? 'border-[#4FC3F7] bg-[#EEF6FF] text-[#0B3C7D]'
                      : 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]'
                }`}
              >
                {localFeedback.kind === 'correct' ? (
                  <Star className="mt-0.5 h-5 w-5 shrink-0 fill-[#FFC93C] text-[#D97706]" />
                ) : localFeedback.kind === 'saved' ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B5FB0]" />
                ) : (
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                )}
                <div className="space-y-1">
                  <p>{localFeedback.message}</p>
                  {localFeedback.kind === 'try_again' && formatLbaCorrectAnswer(currentItem) && (
                    <p className="rounded-lg bg-white/80 px-2.5 py-1.5 text-xs font-extrabold text-[#14532D]">
                      {knMode ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                      <span className={textCls}>{formatLbaCorrectAnswer(currentItem)}</span>
                    </p>
                  )}
                  {localFeedback.kind === 'correct' && currentAttempt?.firstAttemptCorrect === false && (
                    <p className="text-xs font-extrabold text-[#8A5A00]">
                      {knMode
                        ? '★ ಅಭ್ಯಾಸ ನಕ್ಷತ್ರ ಗಳಿಸಲಾಗಿದೆ (ಒಟ್ಟು ಶೇಕಡಾವಾರು ಅಂಕಕ್ಕೆ ಮೊದಲ ಪ್ರಯತ್ನವನ್ನು ಮಾತ್ರ ಪರಿಗಣಿಸಲಾಗಿದೆ)'
                        : '★ Practice star earned! (Your 1st attempt remains locked in Total Marks %)'}
                    </p>
                  )}
                  {!knMode &&
                    currentItem.explanationKn &&
                    localFeedback.kind !== 'saved' &&
                    !isSameDisplayText(localFeedback.message, currentItem.explanationKn) &&
                    !isSameDisplayText(currentItem.explanation, currentItem.explanationKn) && (
                      <p className="student-kn mt-1 text-xs text-[#1D2B45]">
                        {currentItem.explanationKn}
                      </p>
                    )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {knMode ? 'ಹಿಂದಿನದು' : 'Previous'}
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= visibleItems.length - 1}
                  onClick={() => setCurrentIndex((i) => Math.min(visibleItems.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40"
                >
                  {knMode ? 'ಮುಂದಿನದು' : 'Next Mission'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {currentItem.interactionType !== 'drawing' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSubmit()}
                  className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#0B3C7D] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-50"
                >
                  <Star className="h-4 w-4 text-[#FFC93C]" />
                  {knMode
                    ? saving
                      ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಕ್ಷತ್ರ ಪಡೆಯಿರಿ'
                    : saving
                      ? 'Saving...'
                      : 'Check & Collect Star'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stage Continuation Footer: 2. LBA Practice -> 3. Final Unit Test */}
      {onContinueToUnitTest && (() => {
        const isAttemptDone = (item: LbaQuestionItem) => {
          const att = attempts[item.id];
          return Boolean(
            att &&
              (att.status === 'correct' ||
                att.status === 'pending_teacher_review' ||
                att.status === 'reviewed')
          );
        };
        const doneCount = items.filter(isAttemptDone).length;
        const firstIncomplete = items.find((it) => !isAttemptDone(it));

        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
            <div className="text-xs font-bold text-[#5B6B85]">
              {unitTestUnlocked ? (
                <span className="text-[#14532D]">
                  {knMode
                    ? `ಭೇಷ್! ಎಲ್ಲಾ ${items.length} ಎಲ್.ಬಿ.ಎ ಪ್ರಶ್ನೆಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಈಗ 3. ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆಗೆ ಮುಂದುವರಿಯಿರಿ.`
                    : `Great job! All ${items.length} LBA missions completed — ready for 3. Final Unit Test.`}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
                  {knMode
                    ? `ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ (${doneCount}/${items.length}) — ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆಯನ್ನು ತೆರೆಯಲು ಉಳಿದ ಪ್ರಶ್ನೆಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.`
                    : `LBA Progress: ${doneCount}/${items.length} completed — finish the remaining mission(s) to unlock 3. Final Unit Test.`}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!unitTestUnlocked && firstIncomplete && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSection('ALL');
                    setPlayMode('missions');
                    const idx = items.findIndex((it) => it.id === firstIncomplete.id);
                    if (idx >= 0) setCurrentIndex(idx);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#4FC3F7] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF6FF]"
                >
                  <span>
                    {knMode
                      ? `ಉಳಿದ ಪ್ರಶ್ನೆ #${firstIncomplete.originalQuestionNumber} ಗೆ ಹೋಗಿ`
                      : `Jump to Unfinished Mission #${firstIncomplete.originalQuestionNumber}`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              {unitTestUnlocked && (
                <button
                  type="button"
                  onClick={onContinueToUnitTest}
                  className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#ffd562]"
                >
                  <span>
                    {knMode
                      ? '3. ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆಗೆ ಮುಂದುವರಿಯಿರಿ'
                      : 'Continue to 3. Final Unit Test'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
