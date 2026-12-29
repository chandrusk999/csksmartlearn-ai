import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Maximize2,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  BilingualVocabWord,
  VocabChapterConfig,
} from '../../../data/vocabZoneTypes';
import { speakEnglishText } from '../tlh/TlhAudioControls';
import { VocabLearningModal } from './VocabLearningModal';
import { VocabWordCard } from './VocabWordCard';

type SimpleVocabMenu = 'all_words' | 'sight_words' | 'meanings_activity';

interface VocabProgressState {
  favourites: string[];
  learned: string[];
}

function loadVocabProgress(key: string): VocabProgressState {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { favourites: [], learned: [] };
    const parsed = JSON.parse(raw) as Partial<VocabProgressState>;
    return {
      favourites: Array.isArray(parsed.favourites) ? parsed.favourites : [],
      learned: Array.isArray(parsed.learned) ? parsed.learned : [],
    };
  } catch {
    return { favourites: [], learned: [] };
  }
}

function shuffleWithSeed<T>(arr: T[], seedOffset: number): T[] {
  const copy = [...arr];
  let seed = 17 + seedOffset * 37;
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface VocabularyZoneModuleProps {
  chapter: VocabChapterConfig;
  defaultTeacherMode: boolean;
  nextStageLabel: string;
  onContinueNextStage: () => void;
}

export function VocabularyZoneModule({
  chapter,
  defaultTeacherMode,
  nextStageLabel,
  onContinueNextStage,
}: VocabularyZoneModuleProps) {
  const storageKey = `vocab_zone_${chapter.chapterId}_v1`;

  const [state, setState] = useState<VocabProgressState>(() => loadVocabProgress(storageKey));
  const [activeMenu, setActiveMenu] = useState<SimpleVocabMenu>('all_words');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTeacherMode, setIsTeacherMode] = useState(defaultTeacherMode);

  // Teacher display toggles
  const [showKannada, setShowKannada] = useState(true);
  const [showEnglishMeaning, setShowEnglishMeaning] = useState(true);
  const [showSentence, setShowSentence] = useState(true);

  // Full-screen Word Learning Modal
  const [learningWordId, setLearningWordId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, storageKey]);

  const allWords = chapter.words;
  const sightWords = useMemo(
    () => allWords.filter((w) => w.isSightWord || w.group === 'sight_words'),
    [allWords]
  );

  const displayedWords = useMemo(() => {
    const base = activeMenu === 'sight_words' ? sightWords : allWords;
    const q = searchQuery.trim().toLowerCase();
    if (!q || activeMenu === 'sight_words') return base;
    return base.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.kannadaMeaning.toLowerCase().includes(q) ||
        w.englishMeaning.toLowerCase().includes(q) ||
        w.exampleSentence.toLowerCase().includes(q)
    );
  }, [activeMenu, allWords, sightWords, searchQuery]);

  const toggleFavourite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favourites: prev.favourites.includes(id)
        ? prev.favourites.filter((x) => x !== id)
        : [...prev.favourites, id],
    }));
  };

  const toggleLearned = (id: string) => {
    setState((prev) => ({
      ...prev,
      learned: prev.learned.includes(id)
        ? prev.learned.filter((x) => x !== id)
        : [...prev.learned, id],
    }));
  };

  return (
    <div className="space-y-5">
      {/* Compact Header Banner */}
      <section className="rounded-3xl border-2 border-[#B9D5F7] bg-gradient-to-br from-[#0B3C7D] via-[#104A96] to-[#1B5FB0] p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
              <BookOpen className="h-3.5 w-3.5" />
              {chapter.classLabel} · {chapter.subjectLabel} · Vocabulary Zone
            </p>
            <h2 className="sh-display text-2xl font-extrabold sm:text-3xl">
              {chapter.chapterTitle}
            </h2>
            <p
              className="text-sm font-bold text-white/90"
              style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
            >
              {chapter.chapterTitleKn} · Learned {state.learned.length} / {allWords.length} words
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTeacherMode((t) => !t)}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                isTeacherMode
                  ? 'bg-[#FFC93C] text-[#0B3C7D]'
                  : 'border border-white/30 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              {isTeacherMode ? 'Teacher Mode: ON' : 'Teacher Mode'}
            </button>
            <button
              type="button"
              onClick={() => {
                const target = displayedWords[0] || allWords[0];
                if (target) setLearningWordId(target.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFF8E1] cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" /> Big Word View
            </button>
          </div>
        </div>
      </section>

      {/* Teacher Display Controls (compact) */}
      {isTeacherMode && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#FFC93C] bg-[#FFFDF5] px-4 py-3">
          <span className="mr-1 text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
            Teacher Controls:
          </span>
          <button
            type="button"
            onClick={() => setShowKannada((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              showKannada ? 'bg-[#0B3C7D] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {showKannada ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showKannada ? 'Hide Kannada' : 'Show Kannada'}
          </button>
          <button
            type="button"
            onClick={() => setShowEnglishMeaning((s) => !s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              showEnglishMeaning ? 'bg-[#0B3C7D] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {showEnglishMeaning ? 'Hide EN Meaning' : 'Show EN Meaning'}
          </button>
          <button
            type="button"
            onClick={() => setShowSentence((s) => !s)}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              showSentence ? 'bg-[#0B3C7D] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {showSentence ? 'Hide Sentence' : 'Show Sentence'}
          </button>
        </div>
      )}

      {/* EXACTLY 3 CLEAN MENUS */}
      <nav
        aria-label="Vocabulary Zone Menus"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        <button
          type="button"
          onClick={() => setActiveMenu('all_words')}
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
            activeMenu === 'all_words'
              ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
              : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl leading-none">📚</span>
            <div>
              <p className="sh-display text-base font-extrabold">All Words</p>
              <p
                className={`text-xs font-bold ${
                  activeMenu === 'all_words' ? 'text-white/80' : 'text-[#5B6B85]'
                }`}
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
              >
                ಎಲ್ಲಾ ಪದಗಳನ್ನು ಕಲಿಯಿರಿ
              </p>
            </div>
          </div>
          <span
            className={`rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
              activeMenu === 'all_words' ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-[#EEF5FF] text-[#0B3C7D]'
            }`}
          >
            {allWords.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMenu('sight_words')}
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
            activeMenu === 'sight_words'
              ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
              : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl leading-none">👀</span>
            <div>
              <p className="sh-display text-base font-extrabold">Sight Words</p>
              <p
                className={`text-xs font-bold ${
                  activeMenu === 'sight_words' ? 'text-white/80' : 'text-[#5B6B85]'
                }`}
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
              >
                ದೃಷ್ಟಿ ಪದಗಳು
              </p>
            </div>
          </div>
          <span
            className={`rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
              activeMenu === 'sight_words' ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-[#FFF8E1] text-[#92400E]'
            }`}
          >
            {sightWords.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMenu('meanings_activity')}
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
            activeMenu === 'meanings_activity'
              ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
              : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl leading-none">🎯</span>
            <div>
              <p className="sh-display text-base font-extrabold">Words &amp; Meanings Activity</p>
              <p
                className={`text-xs font-bold ${
                  activeMenu === 'meanings_activity' ? 'text-white/80' : 'text-[#5B6B85]'
                }`}
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
              >
                ಪದ ಮತ್ತು ಅರ್ಥ ಚಟುವಟಿಕೆ
              </p>
            </div>
          </div>
          <span
            className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${
              activeMenu === 'meanings_activity' ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-[#DCFCE7] text-[#166534]'
            }`}
          >
            Play
          </span>
        </button>
      </nav>

      {/* MENU 1 & MENU 2: WORD CARDS */}
      {activeMenu !== 'meanings_activity' && (
        <section className="space-y-4">
          {activeMenu === 'all_words' && (
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-white p-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5B6B85]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search English word or ಕನ್ನಡ ಅರ್ಥ..."
                  className="w-full rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] py-2 pr-3 pl-9 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85] hover:text-[#0B3C7D] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Clear
                </button>
              )}
              <span className="px-2 text-xs font-extrabold text-[#5B6B85] tabular-nums">
                {displayedWords.length} words
              </span>
            </div>
          )}

          {displayedWords.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-[#D9E6F5] bg-[#F7FBFF] p-8 text-center">
              <p className="text-sm font-extrabold text-[#0B3C7D]">
                No words matched your search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {displayedWords.map((item) => (
                <VocabWordCard
                  key={item.id}
                  item={item}
                  isFavourite={state.favourites.includes(item.id)}
                  isLearned={state.learned.includes(item.id)}
                  showKannada={showKannada}
                  showEnglishMeaning={showEnglishMeaning}
                  showSentence={showSentence}
                  onToggleFavourite={toggleFavourite}
                  onToggleLearned={toggleLearned}
                  onOpenLearningScreen={(w) => setLearningWordId(w.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* MENU 3: SINGLE CLEAN WORDS & MEANINGS INTERACTIVE ACTIVITY */}
      {activeMenu === 'meanings_activity' && (
        <WordsMeaningsActivity words={allWords} />
      )}

      {/* Continue Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#B9D5F7] bg-[#F4F9FF] p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0B3C7D]">
          <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />
          <span>Once students finish reading words and trying the activity, continue ahead!</span>
        </div>
        <button
          type="button"
          onClick={onContinueNextStage}
          className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] cursor-pointer"
        >
          <span>{nextStageLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Full-Screen Word Learning Modal */}
      {learningWordId && (
        <VocabLearningModal
          words={displayedWords.length ? displayedWords : allWords}
          initialWordId={learningWordId}
          pdfUrl={chapter.pdfUrl}
          isFavourite={(id) => state.favourites.includes(id)}
          isLearned={(id) => state.learned.includes(id)}
          defaultShowKannada={showKannada}
          defaultShowEnglishMeaning={showEnglishMeaning}
          defaultShowSentence={showSentence}
          onToggleFavourite={toggleFavourite}
          onToggleLearned={toggleLearned}
          onClose={() => setLearningWordId(null)}
        />
      )}
    </div>
  );
}

/* ---------------- Single Clean Words & Meanings Matching Activity ---------------- */
function WordsMeaningsActivity({ words }: { words: BilingualVocabWord[] }) {
  const [roundSeed, setRoundSeed] = useState(1);
  const [meaningMode, setMeaningMode] = useState<'kannada' | 'english'>('kannada');
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const roundWords = useMemo(() => {
    const unique: BilingualVocabWord[] = [];
    const seen = new Set<string>();
    for (const w of shuffleWithSeed(words, roundSeed)) {
      const k = w.word.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(w);
      }
      if (unique.length >= 6) break;
    }
    return unique;
  }, [words, roundSeed]);

  const rightOrder = useMemo(
    () => shuffleWithSeed(roundWords, roundSeed + 19),
    [roundWords, roundSeed]
  );

  const handleRightTap = (target: BilingualVocabWord) => {
    if (!selectedWordId) {
      setFeedback({ ok: false, msg: 'First tap an English word on the left!' });
      return;
    }
    if (selectedWordId === target.id) {
      setMatched((prev) => ({ ...prev, [target.id]: true }));
      setSelectedWordId(null);
      setFeedback({ ok: true, msg: `Excellent! Well Done! ${target.word} matched!` });
    } else {
      setFeedback({ ok: false, msg: 'Good Try! Try Again.' });
    }
  };

  const handleNewSet = () => {
    setRoundSeed((s) => s + 1);
    setSelectedWordId(null);
    setMatched({});
    setFeedback(null);
  };

  const doneCount = Object.keys(matched).length;
  const allDone = doneCount === roundWords.length && roundWords.length > 0;

  return (
    <section className="space-y-4 rounded-3xl border-2 border-[#B9D5F7] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
            Match Words with Their Meanings
          </h3>
          <p className="text-xs font-bold text-[#5B6B85]">
            Tap an English word on the left, then tap its matching meaning on the right.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMeaningMode('kannada')}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              meaningMode === 'kannada'
                ? 'bg-[#0B3C7D] text-white'
                : 'border border-[#D9E6F5] bg-[#F7FBFF] text-[#0B3C7D]'
            }`}
          >
            Kannada Meanings
          </button>
          <button
            type="button"
            onClick={() => setMeaningMode('english')}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              meaningMode === 'english'
                ? 'bg-[#0B3C7D] text-white'
                : 'border border-[#D9E6F5] bg-[#F7FBFF] text-[#0B3C7D]'
            }`}
          >
            English Meanings
          </button>
          <button
            type="button"
            onClick={handleNewSet}
            className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New Words
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-[#EEF5FF] px-4 py-2 text-xs font-extrabold text-[#0B3C7D]">
        <span>Round {roundSeed}</span>
        <span className="tabular-nums">Matched: {doneCount} / {roundWords.length}</span>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${
            feedback.ok ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'
          }`}
        >
          {feedback.ok ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Left: English Words */}
        <div className="grid gap-2.5">
          {roundWords.map((w) => {
            const isDone = Boolean(matched[w.id]);
            const isSel = selectedWordId === w.id;
            return (
              <button
                key={w.id}
                type="button"
                disabled={isDone}
                onClick={() => {
                  setSelectedWordId(w.id);
                }}
                className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition cursor-pointer ${
                  isDone
                    ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                    : isSel
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C] ring-2 ring-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-2xl leading-none">{w.pictureEmoji}</span>
                  <span className="sh-display text-lg font-extrabold">{w.word}</span>
                </span>
                {isDone ? <CheckCircle2 className="h-5 w-5" /> : <Volume2 className="h-4 w-4 opacity-70" />}
              </button>
            );
          })}
        </div>

        {/* Right: Meanings */}
        <div className="grid gap-2.5">
          {rightOrder.map((w) => {
            const isDone = Boolean(matched[w.id]);
            return (
              <button
                key={w.id}
                type="button"
                disabled={isDone}
                onClick={() => handleRightTap(w)}
                className={`flex items-center justify-center rounded-2xl border-2 px-4 py-3 text-center transition cursor-pointer ${
                  isDone
                    ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                    : 'border-[#D9E6F5] bg-[#F7FBFF] text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#EEF5FF]'
                }`}
              >
                {meaningMode === 'kannada' ? (
                  <span
                    className="text-lg font-extrabold"
                    style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                  >
                    {w.kannadaMeaning}
                  </span>
                ) : (
                  <span className="text-sm font-bold leading-snug">{w.englishMeaning}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {allDone && (
        <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#FFF8E1] p-4 font-extrabold text-[#0B3C7D]">
          <Sparkles className="h-5 w-5 text-[#F59E0B]" />
          <span>Great job! You matched all {roundWords.length} words!</span>
          <span className="flex text-[#F59E0B]">
            {[0, 1, 2].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}
          </span>
          <button
            type="button"
            onClick={handleNewSet}
            className="rounded-xl bg-[#0B3C7D] px-4 py-1.5 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
          >
            Play Next Set →
          </button>
        </div>
      )}
    </section>
  );
}
