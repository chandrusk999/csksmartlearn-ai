import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Delete,
  Gamepad2,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import type { GamePlaySummary, InteractiveGameConfig } from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { PictureBadge } from './PictureVisuals';
import { QuestionListenButton } from './QuestionListenButton';
import { isMostlyKannadaText, isSameDisplayText } from '../../utils/kannadaSubject';
import { shuffleMcqOptions } from '../../utils/optionShuffle';
import { getOfficialGameScorePercent } from '../../utils/firstAttemptScoring';

interface InteractiveGamePlayerProps {
  game: InteractiveGameConfig;
  existingPlay?: GamePlaySummary;
  isKannada?: boolean;
  onComplete: (result: {
    gameId: string;
    gameTitle: string;
    gameCategory: string;
    scorePercent: number;
    timeSpentSeconds: number;
    completed: boolean;
  }) => void;
  onNextGame?: () => void;
  onContinueNextStage?: () => void;
  nextStageLabel?: string;
}

function splitWordTiles(word: string): string[] {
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

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function InteractiveGamePlayer({
  game,
  existingPlay,
  isKannada = false,
  onComplete,
  onNextGame,
  onContinueNextStage,
  nextStageLabel,
}: InteractiveGamePlayerProps) {
  const knMode =
    isKannada ||
    isMostlyKannadaText(game.title) ||
    isMostlyKannadaText(game.instructions);
  const textCls = knMode ? 'student-kn' : 'student-en';

  const [phase, setPhase] = useState<'intro' | 'playing' | 'finished'>('intro');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scorePercent, setScorePercent] = useState(0);
  const [feedback, setFeedback] = useState<string>('');
  const [feedbackOk, setFeedbackOk] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  // Mode 1: Matching Challenge
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  // Mode 2: Memory Cards
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [solvedPairIndices, setSolvedPairIndices] = useState<number[]>([]);

  // Mode 3: Drag & Drop / Classify
  const [categoryAssignments, setCategoryAssignments] = useState<Record<string, string>>({});
  const [checkedClassify, setCheckedClassify] = useState(false);

  // Mode 4: Word Games (jumbled_words, fill_missing_word, word_hunt)
  const [wordIndex, setWordIndex] = useState(0);
  const [wordInput, setWordInput] = useState('');
  const [usedTileIndices, setUsedTileIndices] = useState<number[]>([]);
  const [pickedTileChunks, setPickedTileChunks] = useState<string[]>([]);
  const [wordCorrectCount, setWordCorrectCount] = useState(0);

  // Mode 5: Sequence / Timeline Challenge
  const [orderedSteps, setOrderedSteps] = useState<Array<{ label: string; detail?: string }>>([]);
  const [checkedSequence, setCheckedSequence] = useState(false);

  // Mode 6: Quiz / Number Puzzle / Picture Detective
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);

  // Timer during active play
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const shuffledRightPairs = useMemo(() => {
    if (!game.pairs?.length) return [];
    return deterministicShuffle(game.pairs, `${game.id}-right-${retryCount}`);
  }, [game.id, game.pairs, retryCount]);

  const memoryDeck = useMemo(() => {
    if (!game.pairs?.length) return [];
    const cards: Array<{ pairIdx: number; text: string; side: 'left' | 'right'; visualKey?: string }> = [];
    game.pairs.slice(0, 6).forEach((p, idx) => {
      cards.push({ pairIdx: idx, text: p.left, side: 'left', visualKey: p.visualKey });
      cards.push({ pairIdx: idx, text: p.right, side: 'right' });
    });
    return deterministicShuffle(cards, `${game.id}-mem-${retryCount}`);
  }, [game.id, game.pairs, retryCount]);

  const finishGame = (computedPercent: number) => {
    const finalSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const bounded = Math.max(0, Math.min(100, Math.round(computedPercent)));
    setElapsedSeconds(finalSeconds);
    setScorePercent(bounded);
    setPhase('finished');
    onComplete({
      gameId: game.id,
      gameTitle: game.title,
      gameCategory: game.category || game.gameType,
      scorePercent: bounded,
      timeSpentSeconds: finalSeconds,
      completed: true,
    });
  };

  const startOrRestart = () => {
    startTimeRef.current = Date.now();
    setElapsedSeconds(0);
    setFeedback('');
    setFeedbackOk(true);
    setSelectedLeft(null);
    setMatchedLefts([]);
    setWrongAttempts(0);
    setFlippedIndices([]);
    setSolvedPairIndices([]);
    setCategoryAssignments({});
    setCheckedClassify(false);
    setWordIndex(0);
    setWordInput('');
    setUsedTileIndices([]);
    setPickedTileChunks([]);
    setWordCorrectCount(0);
    setCheckedSequence(false);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizCorrectCount(0);
    setRetryCount((c) => c + 1);

    if (game.sequenceSteps?.length) {
      setOrderedSteps(deterministicShuffle(game.sequenceSteps, `${game.id}-seq-${retryCount + 1}`));
    }
    setPhase('playing');
  };

  // Determine the actual playable engine based on populated payload so every game ALWAYS works cleanly
  const engineKind = useMemo(() => {
    if (game.gameType === 'memory_cards' && game.pairs?.length) return 'memory';
    if (game.gameType === 'matching_challenge' && game.pairs?.length) return 'matching';
    if (game.gameType === 'drag_drop_classify' && game.classifyItems?.length && game.categories?.length)
      return 'classify';
    if (
      (game.gameType === 'sequence_challenge' || game.gameType === 'timeline_map_challenge') &&
      game.sequenceSteps?.length
    )
      return 'sequence';
    if (
      (game.gameType === 'jumbled_words' ||
        game.gameType === 'fill_missing_word' ||
        game.gameType === 'word_hunt') &&
      game.wordItems?.length
    )
      return 'words';
    if (game.quizQuestions?.length) return 'quiz';
    if (game.pairs?.length) return 'matching';
    if (game.wordItems?.length) return 'words';
    if (game.sequenceSteps?.length) return 'sequence';
    if (game.classifyItems?.length && game.categories?.length) return 'classify';
    return 'empty';
  }, [game]);

  // Memory card click handler
  const handleFlipCard = (idx: number) => {
    if (flippedIndices.length >= 2) return;
    if (flippedIndices.includes(idx)) return;
    const card = memoryDeck[idx];
    if (solvedPairIndices.includes(card.pairIdx)) return;

    const next = [...flippedIndices, idx];
    setFlippedIndices(next);
    if (next.length === 2) {
      const c1 = memoryDeck[next[0]];
      const c2 = memoryDeck[next[1]];
      if (c1.pairIdx === c2.pairIdx && c1.side !== c2.side) {
        const nextSolved = [...solvedPairIndices, c1.pairIdx];
        setSolvedPairIndices(nextSolved);
        setFeedbackOk(true);
        setFeedback(knMode ? 'ಅದ್ಭುತ ಜೋಡಿ! ⭐' : 'Great match!');
        window.setTimeout(() => {
          setFlippedIndices([]);
          if (nextSolved.length === Math.min(6, game.pairs?.length || 0)) {
            const penalty = Math.min(40, wrongAttempts * 6);
            finishGame(100 - penalty);
          }
        }, 450);
      } else {
        setWrongAttempts((w) => w + 1);
        setFeedbackOk(false);
        setFeedback(knMode ? 'ಕಾರ್ಡ್ ಸ್ಥಾನವನ್ನು ನೆನಪಿಸಿಕೊಂಡು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ!' : 'Try remembering the card positions!');
        window.setTimeout(() => setFlippedIndices([]), 750);
      }
    }
  };

  // Matching handler
  const handlePickRightMatch = (rightVal: string) => {
    if (!selectedLeft || !game.pairs) return;
    const targetPair = game.pairs.find((p) => p.left === selectedLeft);
    if (targetPair && targetPair.right === rightVal) {
      const nextMatched = [...matchedLefts, selectedLeft];
      setMatchedLefts(nextMatched);
      setSelectedLeft(null);
      setFeedbackOk(true);
      setFeedback(knMode ? 'ಸರಿಯಾದ ಜೋಡಿ! ⭐' : 'Correct match!');
      if (nextMatched.length === game.pairs.length) {
        const penalty = Math.min(45, wrongAttempts * 10);
        finishGame(100 - penalty);
      }
    } else {
      setWrongAttempts((w) => w + 1);
      setFeedbackOk(false);
      setFeedback(
        knMode
          ? `ಸರಿ ಜೋಡಿಯಲ್ಲ! ಸುಳಿವು: "${selectedLeft}" ಗೆ "${targetPair?.right || ''}" ಸರಿ ಹೊಂದುತ್ತದೆ.`
          : `Not quite! Hint: "${selectedLeft}" matches with "${targetPair?.right || ''}".`
      );
    }
  };

  // Word game check
  const handleCheckWord = () => {
    const items = game.wordItems || [];
    const current = items[wordIndex];
    if (!current) return;
    const isRight =
      wordInput.trim().toLowerCase() === current.word.trim().toLowerCase();
    const nextCorrect = wordCorrectCount + (isRight ? 1 : 0);
    setWordCorrectCount(nextCorrect);
    setFeedbackOk(isRight);
    setFeedback(
      isRight
        ? knMode
          ? `ಸರಿಯಾದ ಉತ್ತರ! ಪದ: "${current.word}". ⭐`
          : `Correct! The word is "${current.word}".`
        : knMode
          ? `ತಪ್ಪಾಗಿದೆ! ಸರಿಯಾದ ಪದ: "${current.word}". (${current.clueKn || current.clue})`
          : `Not quite — Answer: "${current.word}". Hint: ${current.clue}`
    );
    window.setTimeout(() => {
      if (wordIndex + 1 >= items.length) {
        finishGame((nextCorrect / items.length) * 100);
      } else {
        setWordIndex((i) => i + 1);
        setWordInput('');
        setUsedTileIndices([]);
        setPickedTileChunks([]);
        setFeedback('');
      }
    }, isRight ? 900 : 1600);
  };

  // Quiz answer check
  const handleQuizPick = (opt: string) => {
    if (quizSelected !== null) return;
    const items = game.quizQuestions || [];
    const current = items[quizIndex];
    if (!current) return;
    setQuizSelected(opt);
    const isRight = opt.trim().toLowerCase() === current.correctAnswer.trim().toLowerCase();
    const nextCorrect = quizCorrectCount + (isRight ? 1 : 0);
    setQuizCorrectCount(nextCorrect);
    setFeedbackOk(isRight);
    setFeedback(
      isRight
        ? (knMode ? 'ಸರಿ! ' : 'Correct! ') + (current.explanation || '')
        : knMode
          ? `ಸರಿಯಾದ ಉತ್ತರ: ${current.correctAnswer}. ${current.explanation || ''}`
          : `Correct answer: ${current.correctAnswer}. ${current.explanation || ''}`
    );
  };

  const handleNextQuiz = () => {
    const items = game.quizQuestions || [];
    if (quizIndex + 1 >= items.length) {
      finishGame((quizCorrectCount / Math.max(1, items.length)) * 100);
    } else {
      setQuizIndex((i) => i + 1);
      setQuizSelected(null);
      setFeedback('');
    }
  };

  // Classify check
  const handleCheckClassify = () => {
    const items = game.classifyItems || [];
    let correct = 0;
    for (const item of items) {
      if (categoryAssignments[item.item] === item.category) correct++;
    }
    setCheckedClassify(true);
    setFeedbackOk(correct === items.length);
    setFeedback(
      correct === items.length
        ? knMode
          ? 'ಅದ್ಭುತ! ಎಲ್ಲವನ್ನೂ ಸರಿಯಾಗಿ ವಿಂಗಡಿಸಿದ್ದೀರಿ! ⭐'
          : 'Awesome! All items classified correctly!'
        : knMode
          ? `${correct}/${items.length} ಸರಿ. ಕೆಂಪು ಬಣ್ಣದಲ್ಲಿ ತೋರಿಸಿದ ಸರಿಯಾದ ಗುಂಪನ್ನು ನೋಡಿ.`
          : `${correct}/${items.length} correct. Check the correct groups shown in red above.`
    );
    window.setTimeout(() => {
      finishGame((correct / Math.max(1, items.length)) * 100);
    }, correct === items.length ? 900 : 1800);
  };

  // Sequence check
  const moveStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderedSteps.length) return;
    const copy = [...orderedSteps];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrderedSteps(copy);
  };

  const handleCheckSequence = () => {
    const canonical = game.sequenceSteps || [];
    let correct = 0;
    orderedSteps.forEach((step, idx) => {
      if (canonical[idx] && canonical[idx].label === step.label) correct++;
    });
    setCheckedSequence(true);
    setFeedbackOk(correct === canonical.length);
    setFeedback(
      correct === canonical.length
        ? knMode
          ? 'ಭೇಷ್! ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿದ್ದೀರಿ! ⭐'
          : 'Great job! Everything is in the right order!'
        : knMode
          ? `${correct}/${canonical.length} ಸರಿ ಸ್ಥಾನದಲ್ಲಿದೆ. ಸರಿಯಾದ ಕ್ರಮ ಸಂಖ್ಯೆಗಳನ್ನು ಮೇಲೆ ನೋಡಿ.`
          : `${correct}/${canonical.length} in the right spot. See the correct step numbers shown above.`
    );
    window.setTimeout(() => {
      finishGame((correct / Math.max(1, canonical.length)) * 100);
    }, correct === canonical.length ? 900 : 1800);
  };

  const gameTypeLabelsKn: Record<string, string> = {
    matching_challenge: 'ಜೋಡಿಸಿ ಆಡಿ',
    memory_cards: 'ನೆನಪಿನ ಕಾರ್ಡ್ ಆಟ',
    drag_drop_classify: 'ವಿಂಗಡಿಸಿ ಆಡಿ',
    jumbled_words: 'ಪದ ಜೋಡಿಸಿ',
    missing_letters: 'ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ',
    fill_missing_word: 'ಖಾಲಿ ಪದ ತುಂಬಿ',
    sequence_challenge: 'ಕ್ರಮವಾಗಿ ಜೋಡಿಸಿ',
    timeline_map_challenge: 'ಕ್ರಮವಾಗಿ ಜೋಡಿಸಿ',
    picture_detective: 'ಚಿತ್ರ ಪತ್ತೆದಾರ',
    quiz_challenge: 'ಪ್ರಶ್ನೋತ್ತರ ಆಟ',
    number_puzzle: 'ಸಂಖ್ಯಾ ಆಟ',
    word_hunt: 'ಪದ ಹುಡುಕಾಟ',
  };

  const headerTitle = knMode && game.titleKn ? game.titleKn : game.title;
  const headerInstructions = knMode && game.instructionsKn ? game.instructionsKn : game.instructions;

  return (
    <div className={`sh-card overflow-hidden ${knMode ? 'kannada-subject-only' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E6F5] bg-[#F4F9FF] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="sh-display grid h-10 w-10 place-items-center rounded-[14px] bg-[#FFC93C] text-[#0B3C7D]">
            <Gamepad2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {[
                game.sectionLabel,
                knMode
                  ? gameTypeLabelsKn[game.gameType] || 'ಕಲಿಕಾ ಆಟ'
                  : (game.gameType || game.category).replace(/_/g, ' '),
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">{headerTitle}</h3>
            {!knMode && game.titleKn && !isSameDisplayText(headerTitle, game.titleKn) && (
              <p className="student-kn text-xs text-[#5B6B85]">{game.titleKn}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-extrabold text-[#5B6B85]">
          {phase === 'playing' && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[#0B3C7D] tabular-nums">
              <Clock className="h-3.5 w-3.5" />
              {knMode ? `${elapsedSeconds} ಸೆ.` : `${elapsedSeconds}s`}
            </span>
          )}
          {existingPlay?.completed && (() => {
            const firstPct = getOfficialGameScorePercent(existingPlay);
            return (
              <span className="inline-flex items-center gap-1.5 text-[#14532D] tabular-nums">
                <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
                {knMode ? `1ನೇ ಪ್ರಯತ್ನ ${firstPct}%` : `1st Try ${firstPct}%`}
                {existingPlay.bestScorePercent > firstPct && (
                  <span className="text-[#5B6B85]">
                    {knMode
                      ? ` · ಅಭ್ಯಾಸ ${existingPlay.bestScorePercent}%`
                      : ` · Best ${existingPlay.bestScorePercent}%`}
                  </span>
                )}
              </span>
            );
          })()}
        </div>
      </div>

      <div className="p-5">
        {phase === 'intro' && (
          <div className="space-y-4">
            {game.imageUrl && (
              <div className="rounded-2xl border border-[#D9E6F5] bg-white p-3">
                <SafeImage
                  src={game.imageUrl}
                  alt={headerTitle}
                  className="mx-auto max-h-48 rounded-xl object-contain"
                />
              </div>
            )}
            <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  {knMode ? 'ಆಡುವ ವಿಧಾನ' : 'How to Play'}
                </p>
                <QuestionListenButton
                  text={knMode ? `${headerTitle}. ${headerInstructions}` : `${game.title}. ${game.instructions}`}
                  textKn={game.instructionsKn}
                  preferKannada={knMode}
                  compact
                />
              </div>
              <p className={`mt-1 text-base font-bold text-[#1D2B45] ${textCls}`}>
                {headerInstructions}
              </p>
              {!knMode &&
                game.instructionsKn &&
                !isSameDisplayText(headerInstructions, game.instructionsKn) && (
                  <p className="student-kn mt-1.5 text-sm text-[#8A5A00]">{game.instructionsKn}</p>
                )}
            </div>
            <button
              type="button"
              disabled={engineKind === 'empty'}
              onClick={startOrRestart}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-50"
            >
              <Play className="h-4 w-4 text-[#FFC93C]" />
              {knMode
                ? existingPlay?.completed
                  ? 'ಮತ್ತೆ ಆಡಿ'
                  : 'ಆಟ ಪ್ರಾರಂಭಿಸಿ'
                : existingPlay?.completed
                  ? 'Play Again'
                  : 'Start Game'}
            </button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-4">
            {/* MATCHING */}
            {engineKind === 'matching' && game.pairs && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {knMode ? '1. ಎಡಗಡೆಯದನ್ನು ಒತ್ತಿ' : '1. Tap an item'}
                  </p>
                  {game.pairs.map((p) => {
                    const done = matchedLefts.includes(p.left);
                    const active = selectedLeft === p.left;
                    return (
                      <button
                        key={p.left}
                        type="button"
                        disabled={done}
                        onClick={() => setSelectedLeft(p.left)}
                        className={`${textCls} flex w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition ${
                          done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 line-through'
                            : active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-300'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400'
                        }`}
                      >
                        <PictureBadge visualKey={p.visualKey} textHint={p.left} size="sm" />
                        <span>{p.left}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    {knMode ? '2. ಸರಿಯಾದ ಜೋಡಿ ಒತ್ತಿ' : '2. Tap its match'}
                  </p>
                  {shuffledRightPairs.map((p) => {
                    const done = matchedLefts.includes(p.left);
                    return (
                      <button
                        key={p.right}
                        type="button"
                        disabled={done || !selectedLeft}
                        onClick={() => handlePickRightMatch(p.right)}
                        className={`${textCls} flex w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-bold transition ${
                          done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 disabled:opacity-60'
                        }`}
                      >
                        <PictureBadge textHint={p.right} size="sm" />
                        <span>{p.right}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MEMORY CARDS */}
            {engineKind === 'memory' && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {memoryDeck.map((card, idx) => {
                  const isSolved = solvedPairIndices.includes(card.pairIdx);
                  const isFlipped = isSolved || flippedIndices.includes(idx);
                  return (
                    <button
                      key={`${card.pairIdx}-${card.side}-${idx}`}
                      type="button"
                      onClick={() => handleFlipCard(idx)}
                      className={`flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center text-sm font-bold transition ${
                        isSolved
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                          : isFlipped
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-950'
                            : 'border-slate-300 bg-slate-800 text-white hover:bg-slate-700'
                      }`}
                    >
                      {isFlipped ? (
                        <>
                          {card.side === 'left' && (
                            <PictureBadge visualKey={card.visualKey} textHint={card.text} size="sm" />
                          )}
                          <span className={textCls}>{card.text}</span>
                        </>
                      ) : (
                        <Sparkles className="mx-auto h-5 w-5 text-indigo-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* DRAG / DROP CLASSIFY */}
            {engineKind === 'classify' && game.classifyItems && game.categories && (
              <div className="space-y-3">
                {game.classifyItems.map((ci) => {
                  const chosen = categoryAssignments[ci.item] || '';
                  const isRight = checkedClassify && chosen === ci.category;
                  const isWrong = checkedClassify && chosen !== ci.category;
                  return (
                    <div
                      key={ci.item}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                        isRight
                          ? 'border-emerald-300 bg-emerald-50'
                          : isWrong
                            ? 'border-rose-300 bg-rose-50'
                            : 'border-slate-200 bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PictureBadge visualKey={ci.visualKey} textHint={ci.item} size="md" />
                        <div>
                          <span className={`${textCls} text-sm font-bold text-slate-900`}>{ci.item}</span>
                          {isWrong && (
                            <p className="text-xs font-extrabold text-rose-800">
                              {knMode ? `ಸರಿ ಗುಂಪು: ${ci.category}` : `Correct group: ${ci.category}`}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {game.categories!.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            disabled={checkedClassify}
                            onClick={() =>
                              setCategoryAssignments((prev) => ({ ...prev, [ci.item]: cat }))
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                              chosen === cat
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  disabled={
                    checkedClassify ||
                    Object.keys(categoryAssignments).length < game.classifyItems.length
                  }
                  onClick={handleCheckClassify}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {knMode ? 'ವಿಂಗಡಣೆ ಪರಿಶೀಲಿಸಿ' : 'Check Classification'}
                </button>
              </div>
            )}

            {/* WORD GAMES */}
            {engineKind === 'words' && game.wordItems && game.wordItems[wordIndex] && (() => {
              const cur = game.wordItems[wordIndex];
              const letterTiles = deterministicShuffle(
                splitWordTiles(cur.word),
                `${game.id}-tiles-${wordIndex}`
              );
              const scrambled =
                cur.missingPattern ||
                letterTiles.join('  ');
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>
                      {knMode
                        ? `ಪದ ${wordIndex + 1} / ${game.wordItems.length}`
                        : `Word ${wordIndex + 1} of ${game.wordItems.length}`}
                    </span>
                    <span>
                      {knMode
                        ? `ಗಳಿಸಿದ ನಕ್ಷತ್ರಗಳು: ⭐ ${wordCorrectCount}`
                        : `Stars so far: ⭐ ${wordCorrectCount}`}
                    </span>
                  </div>
                  {(cur.imageUrl || cur.visualKey || game.imageUrl) && (
                    <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-[#D9E6F5] bg-white p-3">
                      <PictureBadge visualKey={cur.visualKey} textHint={cur.word} size="lg" />
                      {(cur.imageUrl || game.imageUrl) && (
                        <SafeImage
                          src={cur.imageUrl || game.imageUrl || ''}
                          alt={cur.clue}
                          className="max-h-40 rounded-xl object-contain"
                        />
                      )}
                    </div>
                  )}
                  <div className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
                    <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                      <QuestionListenButton
                        text={cur.clue}
                        textKn={cur.clueKn}
                        preferKannada={knMode}
                        compact
                      />
                      <div className="min-w-0 flex-1">
                        {(() => {
                          const primaryClue = knMode && cur.clueKn ? cur.clueKn : cur.clue;
                          return (
                            <>
                              <p className={`${textCls} text-base font-bold text-[#0B3C7D]`}>
                                {primaryClue}
                              </p>
                              {!knMode &&
                                cur.clueKn &&
                                !isSameDisplayText(primaryClue, cur.clueKn) && (
                                  <p className="student-kn mt-1 text-sm text-[#8A5A00]">
                                    {cur.clueKn}
                                  </p>
                                )}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                    <p className="mt-3 text-lg font-extrabold tracking-widest text-[#1B5FB0]">
                      {scrambled}
                    </p>
                  </div>
                  {/* Playful tap-to-build letter/akshara tiles for primary learners */}
                  {letterTiles.length > 0 && letterTiles.length <= 14 && (
                    <div className="space-y-2">
                      <p className="text-xs font-extrabold text-[#5B6B85]">
                        {knMode
                          ? 'ಅಕ್ಷರದ ಬಿಲ್ಲೆಗಳನ್ನು ಒತ್ತಿ ಪದ ಕಟ್ಟಿ (ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ):'
                          : 'Tap letter tiles to spell the word (or type below):'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {letterTiles.map((ch, tIdx) => {
                          const used = usedTileIndices.includes(tIdx);
                          return (
                            <button
                              key={`${ch}-${tIdx}`}
                              type="button"
                              disabled={used}
                              onClick={() => {
                                setUsedTileIndices((prev) => [...prev, tIdx]);
                                setPickedTileChunks((prev) => [...prev, ch]);
                                setWordInput((prev) => prev + ch);
                              }}
                              className={`sh-display h-11 min-w-[44px] rounded-xl border-2 px-3 text-base font-extrabold shadow-sm transition ${
                                used
                                  ? 'border-[#D9E6F5] bg-[#F1F5F9] text-[#94A3B8] opacity-55'
                                  : 'border-[#4FC3F7] bg-white text-[#0B3C7D] hover:-translate-y-0.5 hover:border-[#FFC93C] hover:bg-[#FFF8E1]'
                              }`}
                            >
                              {ch}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            if (pickedTileChunks.length > 0) {
                              const lastChunk = pickedTileChunks[pickedTileChunks.length - 1];
                              setPickedTileChunks((prev) => prev.slice(0, -1));
                              setUsedTileIndices((prev) => prev.slice(0, -1));
                              setWordInput((prev) =>
                                prev.endsWith(lastChunk)
                                  ? prev.slice(0, prev.length - lastChunk.length)
                                  : prev.slice(0, -1)
                              );
                            } else {
                              setWordInput((prev) => prev.slice(0, -1));
                            }
                          }}
                          className="inline-flex h-11 items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
                        >
                          <Delete className="h-3.5 w-3.5" />
                          {knMode ? 'ಹಿಂದೆ' : 'Undo'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setWordInput('');
                            setUsedTileIndices([]);
                            setPickedTileChunks([]);
                          }}
                          className="inline-flex h-11 items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {knMode ? 'ಅಳಿಸಿ' : 'Clear'}
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={wordInput}
                      onChange={(e) => {
                        setWordInput(e.target.value);
                        if (!e.target.value) {
                          setUsedTileIndices([]);
                          setPickedTileChunks([]);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && wordInput.trim()) handleCheckWord();
                      }}
                      placeholder={knMode ? 'ಅಕ್ಷರ ಬಿಲ್ಲೆ ಒತ್ತಿ ಅಥವಾ ಪದ ಬರೆಯಿರಿ...' : 'Tap tiles or type the word...'}
                      className={`${textCls} flex-1 rounded-xl border-2 border-[#D9E6F5] px-4 py-2.5 text-base font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none`}
                    />
                    <button
                      type="button"
                      disabled={!wordInput.trim()}
                      onClick={handleCheckWord}
                      className="rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268] disabled:opacity-50"
                    >
                      {knMode ? 'ಪದ ಪರಿಶೀಲಿಸಿ' : 'Check Word'}
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* SEQUENCE / TIMELINE */}
            {engineKind === 'sequence' && (
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase text-slate-500">
                  {knMode
                    ? 'ಬಾಣದ ಗುರುತು ಒತ್ತಿ ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿ'
                    : 'Use the arrows to arrange in the correct order'}
                </p>
                {orderedSteps.map((step, idx) => {
                  const canonicalIdx = (game.sequenceSteps || []).findIndex(
                    (s) => s.label === step.label
                  );
                  const isSpotRight = checkedSequence && canonicalIdx === idx;
                  const isSpotWrong = checkedSequence && canonicalIdx !== idx;
                  return (
                  <div
                    key={`${step.label}-${idx}`}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                      isSpotRight
                        ? 'border-emerald-300 bg-emerald-50'
                        : isSpotWrong
                          ? 'border-rose-300 bg-rose-50'
                          : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div>
                        <p className={`${textCls} text-sm text-slate-900`}>{step.label}</p>
                        {step.detail && <p className="text-xs text-slate-600">{step.detail}</p>}
                        {isSpotWrong && canonicalIdx >= 0 && (
                          <p className="text-xs font-extrabold text-rose-800">
                            {knMode
                              ? `ಸರಿಯಾದ ಸ್ಥಾನ: #${canonicalIdx + 1}`
                              : `Correct position: #${canonicalIdx + 1}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={checkedSequence || idx === 0}
                        onClick={() => moveStep(idx, -1)}
                        className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={checkedSequence || idx === orderedSteps.length - 1}
                        onClick={() => moveStep(idx, 1)}
                        className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
                <button
                  type="button"
                  disabled={checkedSequence}
                  onClick={handleCheckSequence}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {knMode ? 'ಕ್ರಮ ಪರಿಶೀಲಿಸಿ' : 'Check Order'}
                </button>
              </div>
            )}

            {/* QUIZ / NUMBER PUZZLE / PICTURE DETECTIVE */}
            {engineKind === 'quiz' && game.quizQuestions && game.quizQuestions[quizIndex] && (() => {
              const q = game.quizQuestions[quizIndex];
              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>
                      {knMode
                        ? `ಸವಾಲು ${quizIndex + 1} / ${game.quizQuestions.length}`
                        : `Challenge ${quizIndex + 1} of ${game.quizQuestions.length}`}
                    </span>
                    <span>
                      {knMode ? `ಸರಿಯಾದವು: ${quizCorrectCount}` : `Correct: ${quizCorrectCount}`}
                    </span>
                  </div>
                  {(q.imageUrl || q.visualKey) && (
                    <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-[#D9E6F5] bg-white p-3">
                      {q.visualKey && (
                        <PictureBadge visualKey={q.visualKey} size="lg" />
                      )}
                      {q.imageUrl && (
                        <SafeImage
                          src={q.imageUrl}
                          alt={q.prompt}
                          className="max-h-56 rounded-xl object-contain"
                        />
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                    <QuestionListenButton text={q.prompt} preferKannada={knMode} compact />
                    <p className={`${textCls} min-w-0 flex-1 text-base font-bold text-slate-900`}>
                      {q.prompt}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(
                      shuffleMcqOptions(
                        q.options,
                        q.correctAnswer,
                        `game-${game.id}-q-${quizIndex}`
                      ) || q.options
                    ).map((opt) => {
                      const picked = quizSelected === opt;
                      const isCorrect =
                        opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                      let style =
                        'border-slate-200 bg-white text-slate-800 hover:border-indigo-400';
                      if (quizSelected !== null) {
                        if (isCorrect) style = 'border-emerald-400 bg-emerald-50 text-emerald-900';
                        else if (picked) style = 'border-rose-400 bg-rose-50 text-rose-900';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSelected !== null}
                          onClick={() => handleQuizPick(opt)}
                          className={`${textCls} flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${style}`}
                        >
                          {game.gameType === 'picture_detective' && (
                            <PictureBadge textHint={opt} size="sm" />
                          )}
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {quizSelected !== null && (
                    <button
                      type="button"
                      onClick={handleNextQuiz}
                      className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      {quizIndex + 1 >= game.quizQuestions.length
                        ? knMode
                          ? 'ಆಟ ಮುಗಿಸಿ'
                          : 'Finish Game'
                        : knMode
                          ? 'ಮುಂದಿನ ಸವಾಲು'
                          : 'Next Challenge'}
                    </button>
                  )}
                </div>
              );
            })()}

            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-blue-900">
                {feedbackOk ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span>{feedback}</span>
              </div>
            )}
          </div>
        )}

        {phase === 'finished' && (() => {
          const starsEarned = scorePercent >= 90 ? 3 : scorePercent >= 65 ? 2 : 1;
          return (
            <div className="space-y-4 rounded-2xl border-2 border-[#7BD389] bg-[#F2FBF4] p-6 text-center">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-9 w-9 ${
                      s <= starsEarned
                        ? 'fill-[#FFC93C] text-[#D97706]'
                        : 'fill-white text-[#CBD5E1]'
                    }`}
                  />
                ))}
              </div>
              <div>
                <h4 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                  {knMode
                    ? starsEarned === 3
                      ? 'ಸೂಪರ್ ಸ್ಟಾರ್ ಚಾಂಪಿಯನ್! ⭐'
                      : starsEarned === 2
                        ? 'ಅದ್ಭುತವಾಗಿ ಆಡಿದ್ದೀರಿ!'
                        : 'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ — ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ!'
                    : starsEarned === 3
                      ? 'Super Star Champion!'
                      : starsEarned === 2
                        ? 'Great Job Playing!'
                        : 'Good Try — Keep Exploring!'}
                </h4>
                <p className="mt-1 text-sm font-bold text-[#14532D] tabular-nums">
                  {knMode
                    ? `ಅಂಕ: ${scorePercent}% · ಸಮಯ: ${elapsedSeconds} ಸೆ. · ${starsEarned}/3 ನಕ್ಷತ್ರಗಳು`
                    : `Score: ${scorePercent}% · Time: ${elapsedSeconds}s · ${starsEarned}/3 Stars`}
                </p>
                {existingPlay?.completed &&
                  typeof existingPlay.firstAttemptScorePercent === 'number' &&
                  (existingPlay.attempts || 1) > 1 && (
                    <p className="mt-1.5 text-xs font-extrabold text-[#0B3C7D]">
                      {knMode
                        ? `ಒಟ್ಟು ಶೇಕಡಾವಾರು ಅಂಕಕ್ಕೆ ಪರಿಗಣಿಸಿದ 1ನೇ ಪ್ರಯತ್ನದ ಅಂಕ: ${existingPlay.firstAttemptScorePercent}% (ಪುನಃ ಆಡಿದ್ದು ಅಭ್ಯಾಸಕ್ಕಾಗಿ)`
                        : `Official 1st-Attempt Marks in Total %: ${existingPlay.firstAttemptScorePercent}% (Replays boost practice mastery only)`}
                    </p>
                  )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startOrRestart}
                  className="inline-flex items-center gap-2 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
                >
                  <RotateCcw className="h-4 w-4" />
                  {knMode ? 'ಮತ್ತೆ ಆಡಿ' : 'Play Again'}
                </button>
                {onNextGame && (
                  <button
                    type="button"
                    onClick={onNextGame}
                    className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                  >
                    <span>{knMode ? 'ಮುಂದಿನ ಆಟ' : 'Next Game'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                {!onNextGame && onContinueNextStage && (
                  <button
                    type="button"
                    onClick={onContinueNextStage}
                    className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                  >
                    <span>
                      {nextStageLabel ||
                        (knMode ? 'ಮುಂದಿನ ಹಂತಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ' : 'Continue to Next Stage')}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
