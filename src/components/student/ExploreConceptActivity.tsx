import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Grid2X2,
  HelpCircle,
  Lightbulb,
  MessageCircleQuestion,
  Puzzle,
  RotateCcw,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SafeImage } from '../SafeImage';
import {
  EXPLORE_MODE_LABELS,
  type ExploreActivityMode,
  type ExploreMemoryPair,
  type ExploreScrambleConfig,
  type ExploreSortConfig,
} from '../../utils/sessionThemeHelper';
import { speakEnglishText, unlockTlhAudio } from './tlh/TlhAudioControls';
import { DualTeacherScriptCard } from './DualTeacherScriptCard';

export interface ExploreConceptActivityProps {
  sessionId: string;
  sessionTitle: string;
  /** Session 1 asks about the lesson name; Session 2+ focuses strictly on THIS session's key points & main theme. */
  isFirstSession?: boolean;
  themePhrase: string;
  keyPoints?: string[];
  conceptImageUrl: string;
  conceptImageAlt?: string;
  keyWords: string[];
  conceptPrompt?: string;
  exploreMode?: ExploreActivityMode;
  riddleLines?: [string, string];
  oddWord?: string;
  memoryPairs?: ExploreMemoryPair[];
  sortConfig?: ExploreSortConfig;
  scrambleConfig?: ExploreScrambleConfig;
  interactionScriptEn: string;
  explainScriptEn: string;
  themePhraseKn?: string;
  interactionScriptKn?: string;
  explainScriptKn?: string;
  distractorTopics?: string[];
  onReadyForExplain?: () => void;
}

const DEFAULT_DISTRACTORS = [
  'counting stars in the night sky',
  'building a toy boat on a rainy day',
  'riding a big yellow school bus',
  'painting pictures of a train',
];

const CURTAIN_COLORS = [
  'from-[#0B3C7D] to-[#1B5FB0]',
  'from-[#1B5FB0] to-[#2563EB]',
  'from-[#B45309] to-[#D97706]',
  'from-[#047857] to-[#10B981]',
];

function deterministicOrder<T>(items: T[], seedText: string): T[] {
  const seed = seedText.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (seed + i * 13) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function playDing(freq = 660, duration = 0.14): void {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    window.setTimeout(() => void ctx.close().catch(() => undefined), duration * 1000 + 60);
  } catch {
    // ignore
  }
}

export function ExploreConceptActivity({
  sessionId,
  sessionTitle,
  isFirstSession = true,
  themePhrase,
  keyPoints,
  conceptImageUrl,
  conceptImageAlt,
  keyWords,
  conceptPrompt,
  exploreMode = 'mystery_clues',
  riddleLines,
  oddWord,
  memoryPairs,
  sortConfig,
  scrambleConfig,
  interactionScriptEn,
  explainScriptEn,
  themePhraseKn,
  interactionScriptKn,
  explainScriptKn,
  distractorTopics,
  onReadyForExplain,
}: ExploreConceptActivityProps) {
  const [revealedClues, setRevealedClues] = useState<number[]>([]);
  const [openedTiles, setOpenedTiles] = useState<number[]>([]);
  const [yesNoAnswers, setYesNoAnswers] = useState<Record<number, boolean>>({});
  const [yesNoIdx, setYesNoIdx] = useState(0);
  const [pickedOdd, setPickedOdd] = useState<string | null>(null);
  const [pickedOption, setPickedOption] = useState<string | null>(null);

  // Memory flip state
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [memoryLocked, setMemoryLocked] = useState(false);

  // Sorting basket state
  const [sortChoices, setSortChoices] = useState<Record<number, 'left' | 'right'>>({});
  const [activeSortIdx, setActiveSortIdx] = useState(0);

  // Word scramble state
  const [pickedTileIndices, setPickedTileIndices] = useState<number[]>([]);

  useEffect(() => {
    setRevealedClues([]);
    setOpenedTiles([]);
    setYesNoAnswers({});
    setYesNoIdx(0);
    setPickedOdd(null);
    setPickedOption(null);
    setFlippedIndices([]);
    setMatchedPairIds([]);
    setMemoryLocked(false);
    setSortChoices({});
    setActiveSortIdx(0);
    setPickedTileIndices([]);
  }, [sessionId, exploreMode]);

  const bridgeSentence = `Let us learn today about ${themePhrase}!`;
  const targetAnswer = isFirstSession ? sessionTitle : themePhrase;
  const modeMeta = EXPLORE_MODE_LABELS[exploreMode];

  const clues = useMemo(() => {
    const source = keyPoints && keyPoints.length > 0 ? keyPoints : keyWords;
    const unique = Array.from(
      new Set(
        source
          .map((w) => w.trim())
          .filter((w) => w.length >= 2 && w.length <= 42)
      )
    ).slice(0, 4);
    return unique.length > 0 ? unique : [targetAnswer];
  }, [keyPoints, keyWords, targetAnswer]);

  const choices = useMemo(() => {
    const pool = (distractorTopics && distractorTopics.length > 0
      ? distractorTopics
      : DEFAULT_DISTRACTORS
    ).filter((t) => t.toLowerCase() !== targetAnswer.toLowerCase());
    const d1 = pool[0] || DEFAULT_DISTRACTORS[0];
    const d2 = pool[1] || DEFAULT_DISTRACTORS[1];
    return deterministicOrder([targetAnswer, d1, d2], sessionId);
  }, [sessionId, targetAnswer, distractorTopics]);

  const yesNoItems = useMemo(() => {
    const real = clues.slice(0, 2).map((pt) => ({
      text: `Does today’s session include "${pt}"?`,
      expectedYes: true,
    }));
    const dPool = (distractorTopics && distractorTopics.length > 0
      ? distractorTopics
      : DEFAULT_DISTRACTORS
    ).slice(0, 2);
    const fake = dPool.map((d) => ({
      text: `Are we learning about "${d}" right now?`,
      expectedYes: false,
    }));
    return deterministicOrder([...real, ...fake], `${sessionId}-yn`).slice(0, 4);
  }, [clues, distractorTopics, sessionId]);

  const oddCards = useMemo(() => {
    const keep = clues.slice(0, 3);
    while (keep.length < 3) {
      keep.push(keyWords[keep.length] || themePhrase.split(' ').slice(0, 2).join(' '));
    }
    const oddLabel = oddWord || distractorTopics?.[0] || 'Flying a rocket';
    const items = [
      ...keep.map((label) => ({ label, isOdd: false })),
      { label: oddLabel, isOdd: true },
    ];
    return {
      oddLabel,
      items: deterministicOrder(items, `${sessionId}-odd`),
    };
  }, [clues, keyWords, themePhrase, oddWord, distractorTopics, sessionId]);

  const memoryDeck = useMemo(() => {
    const fallbackEmojis = ['🌟', '🎯', '🎨', '📚'];
    const base: ExploreMemoryPair[] =
      memoryPairs && memoryPairs.length >= 2
        ? memoryPairs.slice(0, 4)
        : clues.slice(0, 4).map((c, i) => ({
            id: `m-${i}`,
            label: c,
            emoji: fallbackEmojis[i % fallbackEmojis.length],
          }));
    const doubled = base.flatMap((p) => [
      { uid: `${p.id}-a`, pairId: p.id, label: p.label, emoji: p.emoji },
      { uid: `${p.id}-b`, pairId: p.id, label: p.label, emoji: p.emoji },
    ]);
    return {
      pairCount: base.length,
      cards: deterministicOrder(doubled, `${sessionId}-mem`),
    };
  }, [memoryPairs, clues, sessionId]);

  const activeSort = useMemo<ExploreSortConfig>(() => {
    if (sortConfig && sortConfig.items.length >= 2) return sortConfig;
    return {
      promptEn: 'Drop each card in the right basket:',
      leftTitle: 'Today’s Topic',
      leftEmoji: '✅',
      rightTitle: 'Not Today',
      rightEmoji: '❌',
      items: [
        { label: clues[0] || sessionTitle, emoji: '⭐', bucket: 'left' },
        { label: 'Flying a rocket', emoji: '🚀', bucket: 'right' },
        { label: clues[1] || 'Listening well', emoji: '🎯', bucket: 'left' },
        { label: 'Sleeping in class', emoji: '😴', bucket: 'right' },
      ],
    };
  }, [sortConfig, clues, sessionTitle]);

  const activeScramble = useMemo(() => {
    const fallbackWord =
      keyWords
        .map((w) => w.replace(/[^A-Za-z]/g, '').toUpperCase())
        .find((w) => w.length >= 3 && w.length <= 6) || 'SMILE';
    const word = (scrambleConfig?.word || fallbackWord).replace(/[^A-Za-z]/g, '').toUpperCase();
    const tiles = deterministicOrder(
      word.split('').map((ch, idx) => ({ ch, idx })),
      `${sessionId}-scr-${word}`
    );
    // Avoid showing the word already solved if possible
    if (tiles.map((t) => t.ch).join('') === word && tiles.length >= 2) {
      [tiles[0], tiles[1]] = [tiles[1], tiles[0]];
    }
    return {
      word,
      hintEn: scrambleConfig?.hintEn || 'Look at the picture and tap letters in order!',
      emoji: scrambleConfig?.emoji || '🧩',
      tiles,
    };
  }, [scrambleConfig, keyWords, sessionId]);

  const riddleText = useMemo<[string, string]>(() => {
    if (riddleLines) return riddleLines;
    return [
      `I am about ${clues.slice(0, 2).join(' and ')}.`,
      `Look at the picture for one big hint — what will we learn today?`,
    ];
  }, [riddleLines, clues]);

  const promptText =
    conceptPrompt ||
    (isFirstSession ? modeMeta.headingS1 : modeMeta.headingS2);

  const builtScrambleWord = pickedTileIndices
    .map((ti) => activeScramble.tiles[ti]?.ch || '')
    .join('');
  const scrambleSolved = builtScrambleWord === activeScramble.word;
  const memorySolved = matchedPairIds.length >= memoryDeck.pairCount;
  const sortAllCorrect =
    activeSort.items.length > 0 &&
    activeSort.items.every((it, idx) => sortChoices[idx] === it.bucket);
  const allYesNoCorrect =
    yesNoItems.length > 0 &&
    yesNoItems.every((it, idx) => yesNoAnswers[idx] === it.expectedYes);
  const oddSolved = pickedOdd === oddCards.oddLabel;
  const isGuessCorrect = pickedOption === targetAnswer;

  const activitySolved =
    isGuessCorrect ||
    (exploreMode === 'yes_no_spotter' && allYesNoCorrect) ||
    (exploreMode === 'odd_one_out' && oddSolved) ||
    (exploreMode === 'memory_flip' && memorySolved) ||
    (exploreMode === 'picture_sort' && sortAllCorrect) ||
    (exploreMode === 'word_scramble' && scrambleSolved);

  const toggleClue = (idx: number) => {
    playDing(587, 0.12);
    setRevealedClues((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const openCurtainTile = (idx: number) => {
    playDing(523 + idx * 80, 0.14);
    const next = openedTiles.includes(idx) ? openedTiles : [...openedTiles, idx];
    setOpenedTiles(next);
  };

  const handleFlipMemoryCard = (idx: number) => {
    const card = memoryDeck.cards[idx];
    if (!card || memoryLocked || flippedIndices.includes(idx) || matchedPairIds.includes(card.pairId)) {
      return;
    }
    playDing(587, 0.1);
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = memoryDeck.cards[nextFlipped[0]];
      const second = memoryDeck.cards[nextFlipped[1]];
      if (first.pairId === second.pairId) {
        const nextMatched = [...matchedPairIds, first.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedIndices([]);
        playDing(784, 0.2);
      } else {
        setMemoryLocked(true);
        window.setTimeout(() => {
          setFlippedIndices([]);
          setMemoryLocked(false);
        }, 700);
      }
    }
  };

  const handleSortPick = (itemIdx: number, bucket: 'left' | 'right') => {
    const item = activeSort.items[itemIdx];
    if (!item) return;
    const right = item.bucket === bucket;
    setSortChoices((prev) => ({ ...prev, [itemIdx]: bucket }));
    if (right) {
      playDing(740, 0.16);
      const nextMap = { ...sortChoices, [itemIdx]: bucket };
      const allDone = activeSort.items.every((it, i) => nextMap[i] === it.bucket);
      if (!allDone && itemIdx === activeSortIdx) {
        const nextPending = activeSort.items.findIndex((it, i) => nextMap[i] !== it.bucket);
        if (nextPending >= 0) setActiveSortIdx(nextPending);
      }
    } else {
      playDing(300, 0.14);
    }
  };

  const handlePickScrambleTile = (tileIdx: number) => {
    if (pickedTileIndices.includes(tileIdx) || scrambleSolved) return;
    const next = [...pickedTileIndices, tileIdx];
    setPickedTileIndices(next);
    const attempt = next.map((i) => activeScramble.tiles[i]?.ch || '').join('');
    if (attempt === activeScramble.word) {
      playDing(820, 0.24);
    } else {
      playDing(520 + next.length * 40, 0.1);
    }
  };

  const renderChoicePicker = (labelText: string) => (
    <div className="space-y-1.5 border-t border-[#FDE68A] pt-3">
      <p className="text-[11px] font-extrabold text-[#78350F]">{labelText}</p>
      <div className="flex flex-col gap-1.5">
        {choices.map((opt) => {
          const selected = pickedOption === opt;
          const right = opt === targetAnswer;
          return (
            <button
              key={`${sessionId}-opt-${opt}`}
              type="button"
              onClick={() => {
                setPickedOption(opt);
                if (right) {
                  playDing(784, 0.2);
                } else {
                  playDing(290, 0.15);
                }
              }}
              className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition cursor-pointer ${
                selected
                  ? right
                    ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                    : 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <span className="capitalize">{opt}</span>
              {selected && right && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  const ModeIcon =
    exploreMode === 'magic_curtain'
      ? Eye
      : exploreMode === 'quick_riddle'
        ? MessageCircleQuestion
        : exploreMode === 'yes_no_spotter'
          ? ThumbsUp
          : exploreMode === 'odd_one_out'
            ? Search
            : exploreMode === 'memory_flip'
              ? Grid2X2
              : exploreMode === 'word_scramble'
                ? Puzzle
                : Lightbulb;

  const currentYesNoItem = yesNoItems[Math.min(yesNoIdx, yesNoItems.length - 1)];
  const currentSortItem = activeSort.items[Math.min(activeSortIdx, activeSort.items.length - 1)];
  const yesNoRightCount = yesNoItems.filter((it, i) => yesNoAnswers[i] === it.expectedYes).length;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
        {/* Single Dedicated Concept-Discovery Image (NOT Big Book!) */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#D9E6F5] bg-[#FFFDF7] shadow-xs lg:col-span-6">
          <SafeImage
            src={conceptImageUrl}
            alt={conceptImageAlt || `${themePhrase} concept picture`}
            className="aspect-[16/10] w-full object-cover"
          />

          {/* Magic Curtain overlay ONLY in magic_curtain mode */}
          {exploreMode === 'magic_curtain' && (
            <>
              <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                {[0, 1, 2, 3].map((tileIdx) => {
                  const isOpen = openedTiles.includes(tileIdx);
                  return (
                    <button
                      key={`${sessionId}-curtain-${tileIdx}`}
                      type="button"
                      onClick={() => openCurtainTile(tileIdx)}
                      aria-label={`Open picture tile ${tileIdx + 1}`}
                      className={`flex flex-col items-center justify-center border border-white/40 bg-gradient-to-br text-white transition-all duration-300 cursor-pointer ${
                        CURTAIN_COLORS[tileIdx]
                      } ${
                        isOpen
                          ? 'pointer-events-none scale-95 opacity-0'
                          : 'opacity-95 hover:brightness-110'
                      }`}
                    >
                      <Sparkles className="mb-1 h-5 w-5 text-[#FFC93C]" />
                      <span className="text-sm font-black tracking-wide">Tap {tileIdx + 1}</span>
                      <span className="text-[10px] font-bold text-white/85">Peek Inside</span>
                    </button>
                  );
                })}
              </div>
              {openedTiles.length < 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenedTiles([0, 1, 2, 3]);
                    playDing(784, 0.2);
                  }}
                  className="absolute right-2.5 bottom-2.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] shadow-sm hover:bg-white cursor-pointer"
                >
                  Open All ({openedTiles.length}/4)
                </button>
              )}
            </>
          )}
        </div>

        {/* Varied Focused Concept-Discovery Game Panel */}
        <div className="space-y-3 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#92400E]">
              <ModeIcon className="h-4 w-4 text-[#D97706]" />
              <span>
                {modeMeta.badge} · {isFirstSession ? 'Lesson Discovery' : 'Theme Discovery'}
              </span>
            </p>
            <button
              type="button"
              onClick={() => {
                unlockTlhAudio();
                speakEnglishText(
                  exploreMode === 'quick_riddle'
                    ? `${riddleText[0]} ${riddleText[1]}`
                    : promptText,
                  0.9
                );
              }}
              className="grid h-7 w-7 place-items-center rounded-lg border border-[#FDE68A] bg-white text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
              aria-label="Listen to activity prompt"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="text-sm font-extrabold text-[#0B3C7D]">{promptText}</p>

          {/* GAME 1: Memory Pair Match */}
          {exploreMode === 'memory_flip' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#78350F]">
                <span>Flip 2 cards to find matching pairs!</span>
                <span>
                  Matched: {matchedPairIds.length} / {memoryDeck.pairCount}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {memoryDeck.cards.map((card, idx) => {
                  const isMatched = matchedPairIds.includes(card.pairId);
                  const isFlipped = flippedIndices.includes(idx) || isMatched;
                  return (
                    <button
                      key={`${sessionId}-${card.uid}`}
                      type="button"
                      onClick={() => handleFlipMemoryCard(idx)}
                      className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border-2 p-2 text-center transition cursor-pointer ${
                        isMatched
                          ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                          : isFlipped
                            ? 'border-[#1B5FB0] bg-white text-[#0B3C7D] shadow-xs'
                            : 'border-[#F59E0B] bg-gradient-to-br from-[#FDE68A] to-[#FCD34D] text-[#78350F] hover:brightness-105'
                      }`}
                    >
                      {isFlipped ? (
                        <>
                          <span className="text-2xl leading-none">{card.emoji}</span>
                          <span className="mt-1 line-clamp-2 text-[10px] font-extrabold leading-tight">
                            {card.label}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg font-black">?</span>
                      )}
                    </button>
                  );
                })}
              </div>
              {memorySolved && (
                <p className="text-center text-xs font-extrabold text-[#15803D]">
                  All pairs matched! Wonderful memory!
                </p>
              )}
            </div>
          )}

          {/* GAME 2: Two-Basket Sorting Game */}
          {exploreMode === 'picture_sort' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#78350F]">
                <span>{activeSort.promptEn}</span>
                <span>
                  {activeSort.items.filter((it, i) => sortChoices[i] === it.bucket).length} /{' '}
                  {activeSort.items.length} Sorted
                </span>
              </div>

              {/* Active card chips */}
              <div className="flex flex-wrap gap-1.5">
                {activeSort.items.map((it, idx) => {
                  const done = sortChoices[idx] === it.bucket;
                  const active = idx === activeSortIdx && !sortAllCorrect;
                  return (
                    <button
                      key={`${sessionId}-sort-chip-${idx}`}
                      type="button"
                      onClick={() => setActiveSortIdx(idx)}
                      className={`inline-flex items-center gap-1 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                        done
                          ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                          : active
                            ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                            : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                      }`}
                    >
                      {it.emoji && <span>{it.emoji}</span>}
                      <span>{it.label}</span>
                      {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </div>

              {!sortAllCorrect && currentSortItem && (
                <div className="rounded-2xl border-2 border-[#BFDBFE] bg-white p-3 text-center">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    Where does this go?
                  </p>
                  <p className="mt-1 text-lg font-black text-[#0B3C7D]">
                    {currentSortItem.emoji ? `${currentSortItem.emoji} ` : ''}
                    {currentSortItem.label}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSortPick(activeSortIdx, 'left')}
                      className="rounded-xl border-2 border-[#60A5FA] bg-[#EFF6FF] px-3 py-2.5 text-xs font-extrabold text-[#1E3A8A] hover:bg-[#DBEAFE] cursor-pointer"
                    >
                      <span className="block text-lg">{activeSort.leftEmoji || '🧺'}</span>
                      <span>{activeSort.leftTitle}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSortPick(activeSortIdx, 'right')}
                      className="rounded-xl border-2 border-[#FBBF24] bg-[#FEF3C7] px-3 py-2.5 text-xs font-extrabold text-[#92400E] hover:bg-[#FDE68A] cursor-pointer"
                    >
                      <span className="block text-lg">{activeSort.rightEmoji || '🧺'}</span>
                      <span>{activeSort.rightTitle}</span>
                    </button>
                  </div>
                </div>
              )}

              {sortAllCorrect && (
                <p className="rounded-xl bg-[#DCFCE7] px-3 py-2 text-center text-xs font-extrabold text-[#14532D]">
                  All cards sorted into the right baskets!
                </p>
              )}
            </div>
          )}

          {/* GAME 3: Word Scramble Puzzle */}
          {exploreMode === 'word_scramble' && (
            <div className="space-y-3 rounded-2xl border-2 border-[#C7DDF6] bg-white p-3.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-2xl">
                  {activeScramble.emoji}
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    Secret Word Hint
                  </p>
                  <p className="text-xs font-bold text-[#0B3C7D]">{activeScramble.hintEn}</p>
                </div>
              </div>

              {/* Answer slots */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeScramble.word.split('').map((_, slotIdx) => {
                  const chosenTileIdx = pickedTileIndices[slotIdx];
                  const ch =
                    chosenTileIdx !== undefined ? activeScramble.tiles[chosenTileIdx]?.ch : '';
                  return (
                    <span
                      key={`${sessionId}-slot-${slotIdx}`}
                      className={`grid h-11 w-11 place-items-center rounded-xl border-2 text-lg font-black transition ${
                        scrambleSolved
                          ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                          : ch
                            ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                            : 'border-dashed border-[#94A3B8] bg-[#F8FAFC] text-[#94A3B8]'
                      }`}
                    >
                      {ch || '_'}
                    </span>
                  );
                })}
              </div>

              {/* Scrambled letter buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeScramble.tiles.map((tile, tIdx) => {
                  const used = pickedTileIndices.includes(tIdx);
                  return (
                    <button
                      key={`${sessionId}-tile-${tIdx}`}
                      type="button"
                      disabled={used || scrambleSolved}
                      onClick={() => handlePickScrambleTile(tIdx)}
                      className={`h-11 w-11 rounded-xl border-2 text-base font-black transition cursor-pointer ${
                        used
                          ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#CBD5E1] cursor-default'
                          : 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      {tile.ch}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-extrabold text-[#64748B]">
                  {pickedTileIndices.length === activeScramble.word.length && !scrambleSolved
                    ? 'Almost! Tap Clear and try again.'
                    : 'Tap the letters in the right order!'}
                </span>
                {pickedTileIndices.length > 0 && !scrambleSolved && (
                  <button
                    type="button"
                    onClick={() => setPickedTileIndices([])}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* GAME 4: Mystery Clue Cards */}
          {exploreMode === 'mystery_clues' && (
            <>
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#78350F]">
                  {isFirstSession
                    ? 'Tap each card to reveal a clue word:'
                    : 'Tap each card to reveal a key point:'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {clues.map((point, idx) => {
                    const open = revealedClues.includes(idx);
                    return (
                      <button
                        key={`${sessionId}-clue-${idx}`}
                        type="button"
                        onClick={() => toggleClue(idx)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border-2 px-2.5 py-2 text-center text-xs font-extrabold transition cursor-pointer ${
                          open
                            ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                            : 'border-[#F59E0B] bg-white text-[#92400E] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        {open ? (
                          <>
                            <Eye className="h-3.5 w-3.5 shrink-0" />
                            <span className="line-clamp-2">{point}</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {isFirstSession ? `Clue ${idx + 1}` : `Key Point ${idx + 1}`}
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              {renderChoicePicker(
                isFirstSession
                  ? 'Now guess — what is the name of our lesson?'
                  : 'Now guess — what are we going to learn today?'
              )}
            </>
          )}

          {/* GAME 5: Magic Picture Curtain */}
          {exploreMode === 'magic_curtain' && (
            <>
              <div className="rounded-xl border border-[#FCD34D] bg-white px-3 py-2.5 text-xs font-bold text-[#78350F]">
                <p className="font-extrabold text-[#0B3C7D]">
                  Tiles Opened: {openedTiles.length} / 4
                </p>
                <p className="mt-0.5">
                  {openedTiles.length < 4
                    ? 'Ask children to tap a numbered tile on the picture, describe what peeks out, and make a prediction!'
                    : 'Great peeking! Now ask the class to pick what today’s picture shows.'}
                </p>
              </div>
              {renderChoicePicker(
                isFirstSession
                  ? 'What is today’s new lesson about?'
                  : 'What is today’s main theme?'
              )}
            </>
          )}

          {/* GAME 6: Mini Riddle */}
          {exploreMode === 'quick_riddle' && (
            <>
              <div className="space-y-2 rounded-2xl border-2 border-[#C7DDF6] bg-white p-3.5">
                <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Listen &amp; Think!</span>
                </p>
                <p className="text-xs font-extrabold leading-relaxed text-[#0B3C7D]">
                  &ldquo;{riddleText[0]}&rdquo;
                </p>
                <p className="text-xs font-bold leading-relaxed text-[#334155]">
                  &ldquo;{riddleText[1]}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    unlockTlhAudio();
                    speakEnglishText(`${riddleText[0]} ${riddleText[1]}`, 0.88);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>Read Riddle Aloud</span>
                </button>
              </div>
              {renderChoicePicker('Pick the answer to the riddle:')}
            </>
          )}

          {/* GAME 7: Rapid Yes / No Card Deck */}
          {exploreMode === 'yes_no_spotter' && currentYesNoItem && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-[#78350F]">
                <span>
                  Card {Math.min(yesNoIdx + 1, yesNoItems.length)} / {yesNoItems.length}
                </span>
                <span className="text-[#15803D]">
                  ⭐ {yesNoRightCount} / {yesNoItems.length} Right
                </span>
              </div>
              <div className="rounded-2xl border-2 border-[#BFDBFE] bg-white p-4 text-center shadow-xs">
                <p className="text-sm font-extrabold text-[#0B3C7D]">{currentYesNoItem.text}</p>
                <div className="mt-3 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const nextAns = { ...yesNoAnswers, [yesNoIdx]: true };
                      setYesNoAnswers(nextAns);
                      if (currentYesNoItem.expectedYes) {
                        playDing(740, 0.16);
                        if (yesNoIdx + 1 < yesNoItems.length) {
                          window.setTimeout(() => setYesNoIdx(yesNoIdx + 1), 500);
                        }
                      } else {
                        playDing(300, 0.14);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-5 py-2 text-xs font-black cursor-pointer ${
                      yesNoAnswers[yesNoIdx] === true
                        ? 'border-[#15803D] bg-[#15803D] text-white'
                        : 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D] hover:bg-[#DCFCE7]'
                    }`}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span>Yes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextAns = { ...yesNoAnswers, [yesNoIdx]: false };
                      setYesNoAnswers(nextAns);
                      if (!currentYesNoItem.expectedYes) {
                        playDing(740, 0.16);
                        if (yesNoIdx + 1 < yesNoItems.length) {
                          window.setTimeout(() => setYesNoIdx(yesNoIdx + 1), 500);
                        }
                      } else {
                        playDing(300, 0.14);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-5 py-2 text-xs font-black cursor-pointer ${
                      yesNoAnswers[yesNoIdx] === false
                        ? 'border-[#DC2626] bg-[#DC2626] text-white'
                        : 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
                    }`}
                  >
                    <ThumbsDown className="h-4 w-4" />
                    <span>No</span>
                  </button>
                </div>
                <div className="mt-3 flex justify-center gap-1.5">
                  {yesNoItems.map((it, i) => (
                    <button
                      key={`${sessionId}-dot-${i}`}
                      type="button"
                      onClick={() => setYesNoIdx(i)}
                      className={`h-2.5 w-6 rounded-full transition cursor-pointer ${
                        yesNoAnswers[i] === it.expectedYes
                          ? 'bg-[#15803D]'
                          : i === yesNoIdx
                            ? 'bg-[#0B3C7D]'
                            : 'bg-[#CBD5E1]'
                      }`}
                      aria-label={`Go to card ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* GAME 8: Odd One Out */}
          {exploreMode === 'odd_one_out' && (
            <div className="space-y-2">
              <p className="text-[11px] font-extrabold text-[#78350F]">
                Three cards belong to today’s theme. Tap the ONE card that does NOT belong:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {oddCards.items.map((item) => {
                  const chosen = pickedOdd === item.label;
                  const highlightKeep = oddSolved && !item.isOdd;
                  return (
                    <button
                      key={`${sessionId}-odd-${item.label}`}
                      type="button"
                      onClick={() => {
                        setPickedOdd(item.label);
                        if (item.isOdd) {
                          playDing(784, 0.2);
                        } else {
                          playDing(300, 0.14);
                        }
                      }}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 px-2.5 py-3 text-center text-xs font-extrabold transition cursor-pointer ${
                        chosen && item.isOdd
                          ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] line-through'
                          : highlightKeep
                            ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                            : chosen && !item.isOdd
                              ? 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]'
                              : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                      }`}
                    >
                      {chosen && item.isOdd && <XCircle className="h-4 w-4 text-[#DC2626]" />}
                      {highlightKeep && <CheckCircle2 className="h-4 w-4 text-[#15803D]" />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              {pickedOdd && !oddSolved && (
                <p className="rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#92400E]">
                  That card IS part of today’s theme! Spot the one that feels different.
                </p>
              )}
            </div>
          )}

          {/* Shared Solved Feedback & Bridge CTA */}
          {(pickedOption || activitySolved) && (
            <div
              className={`space-y-2 rounded-xl px-3 py-2.5 text-xs font-extrabold ${
                activitySolved
                  ? 'border border-[#86EFAC] bg-[#DCFCE7] text-[#14532D]'
                  : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <p>
                {activitySolved
                  ? `✓ "${bridgeSentence}"`
                  : 'Good try! Look at the picture and try again.'}
              </p>
              {activitySolved && onReadyForExplain && (
                <button
                  type="button"
                  onClick={onReadyForExplain}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-[11px] font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                >
                  <span>Start E3 Explain (Big Book)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Teacher Bridge Line into E3 Explain */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#B6E2BF] bg-[#F0FDF4] px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D]">
            Say Before Moving to E3 Explain
          </p>
          <p className="text-sm font-extrabold text-[#14532D]">&ldquo;{bridgeSentence}&rdquo;</p>
          {themePhraseKn && (
            <p className="student-kn mt-0.5 text-xs font-semibold text-[#166534]">
              <span className="mr-1 font-extrabold">ಕನ್ನಡ:</span>
              ಇಂದು ನಾವು {themePhraseKn} ಬಗ್ಗೆ ಕಲಿಯೋಣ!
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            unlockTlhAudio();
            speakEnglishText(bridgeSentence, 0.88);
          }}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#86EFAC] bg-white px-3 py-1.5 text-xs font-extrabold text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span>Say</span>
        </button>
      </div>

      {/* 2-Part Simple English Teacher Script (with Kannada) */}
      <DualTeacherScriptCard
        heading={`Teacher Script for E2 Explore — ${modeMeta.badge} (Simple English + ಕನ್ನಡ)`}
        interactText={interactionScriptEn}
        interactTextKn={interactionScriptKn}
        explainText={explainScriptEn}
        explainTextKn={explainScriptKn}
      />
    </div>
  );
}
