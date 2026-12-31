import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Lock,
  RotateCcw,
} from 'lucide-react';
import {
  TWO_LITTLE_HANDS_GRAMMAR_TOPICS,
  type GrammarGalaxyTopic,
  type GrammarPracticeQuestion,
} from '../../../data/twoLittleHandsGrammarData';
import { QuestionListenButton } from '../QuestionListenButton';

export type GrammarTopicStatus = 'not_started' | 'learning' | 'completed';

interface GrammarGalaxyModuleProps {
  studentKey: string;
  completedIds: string[];
  isKannada: boolean;
  showKannada: boolean;
  unlockAllTabs?: boolean;
  nextStageLabel: string;
  topics?: GrammarGalaxyTopic[];
  lessonTitle?: string;
  onSaveTopicCompleted: (
    topicId: string,
    topicName: string,
    allDone: boolean,
    nextIds: string[]
  ) => Promise<void> | void;
  onContinueNextStage: () => void;
}

const TOPIC_VISUALS: Record<
  string,
  { emoji: string; preview: string; accentBg: string; borderHover: string; badgeBg: string; badgeText: string }
> = {
  'gg-naming-words': {
    emoji: '✋',
    preview: 'hand, leg, nose, eye',
    accentBg: 'from-[#E8F3FF] to-[#F5FAFF]',
    borderHover: 'hover:border-[#3B82F6]',
    badgeBg: 'bg-[#DBEAFE]',
    badgeText: 'text-[#1E40AF]',
  },
  'gg-action-words': {
    emoji: '👏',
    preview: 'clap, tap, look, walk',
    accentBg: 'from-[#FEF3C7] to-[#FFFBEB]',
    borderHover: 'hover:border-[#F59E0B]',
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
  },
  'gg-one-and-many': {
    emoji: '👀',
    preview: 'hand → hands, eye → eyes',
    accentBg: 'from-[#DCFCE7] to-[#F0FDF4]',
    borderHover: 'hover:border-[#22C55E]',
    badgeBg: 'bg-[#DCFCE7]',
    badgeText: 'text-[#166534]',
  },
  'gg-this-and-these': {
    emoji: '👉',
    preview: 'This is · These are',
    accentBg: 'from-[#F3E8FF] to-[#FAF5FF]',
    borderHover: 'hover:border-[#A855F7]',
    badgeBg: 'bg-[#F3E8FF]',
    badgeText: 'text-[#6B21A8]',
  },
  'gg-is-and-are': {
    emoji: '⚖️',
    preview: 'one (is) · many (are)',
    accentBg: 'from-[#FFE4E6] to-[#FFF1F2]',
    borderHover: 'hover:border-[#F43F5E]',
    badgeBg: 'bg-[#FFE4E6]',
    badgeText: 'text-[#9F1239]',
  },
  'gg-i-and-my': {
    emoji: '🙋',
    preview: 'I clap · my hands',
    accentBg: 'from-[#CFFAFE] to-[#ECFEFF]',
    borderHover: 'hover:border-[#06B6D4]',
    badgeBg: 'bg-[#CFFAFE]',
    badgeText: 'text-[#155E75]',
  },
  'gg-with': {
    emoji: '🔗',
    preview: 'clap with my hands',
    accentBg: 'from-[#FFEDD5] to-[#FFF7ED]',
    borderHover: 'hover:border-[#F97316]',
    badgeBg: 'bg-[#FFEDD5]',
    badgeText: 'text-[#9A3412]',
  },
  'gg-describing-words': {
    emoji: '✨',
    preview: 'little, open, wide',
    accentBg: 'from-[#FCE7F3] to-[#FDF2F8]',
    borderHover: 'hover:border-[#EC4899]',
    badgeBg: 'bg-[#FCE7F3]',
    badgeText: 'text-[#9D174D]',
  },
  'gg-sentence-formation': {
    emoji: '📝',
    preview: 'This is my nose.',
    accentBg: 'from-[#E0E7FF] to-[#EEF2FF]',
    borderHover: 'hover:border-[#6366F1]',
    badgeBg: 'bg-[#E0E7FF]',
    badgeText: 'text-[#3730A3]',
  },
};

function getLearningStorageKey(studentKey: string) {
  return `smartlearn_tlh_grammar_learning_${studentKey || 'default'}`;
}

function readLearningSet(studentKey: string): string[] {
  try {
    const raw = localStorage.getItem(getLearningStorageKey(studentKey));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveLearningSet(studentKey: string, ids: string[]) {
  try {
    localStorage.setItem(getLearningStorageKey(studentKey), JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

function normalizeWord(s: string) {
  return (s || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

const FALLBACK_VISUAL_STYLES = [
  { accentBg: 'from-[#E8F3FF] to-[#F5FAFF]', borderHover: 'hover:border-[#3B82F6]', badgeBg: 'bg-[#DBEAFE]', badgeText: 'text-[#1E40AF]' },
  { accentBg: 'from-[#FEF3C7] to-[#FFFBEB]', borderHover: 'hover:border-[#F59E0B]', badgeBg: 'bg-[#FEF3C7]', badgeText: 'text-[#92400E]' },
  { accentBg: 'from-[#DCFCE7] to-[#F0FDF4]', borderHover: 'hover:border-[#22C55E]', badgeBg: 'bg-[#DCFCE7]', badgeText: 'text-[#166534]' },
  { accentBg: 'from-[#F3E8FF] to-[#FAF5FF]', borderHover: 'hover:border-[#A855F7]', badgeBg: 'bg-[#F3E8FF]', badgeText: 'text-[#6B21A8]' },
  { accentBg: 'from-[#FFE4E6] to-[#FFF1F2]', borderHover: 'hover:border-[#F43F5E]', badgeBg: 'bg-[#FFE4E6]', badgeText: 'text-[#9F1239]' },
  { accentBg: 'from-[#CFFAFE] to-[#ECFEFF]', borderHover: 'hover:border-[#06B6D4]', badgeBg: 'bg-[#CFFAFE]', badgeText: 'text-[#155E75]' },
];

function getTopicVisual(topic: GrammarGalaxyTopic) {
  if (TOPIC_VISUALS[topic.id]) return TOPIC_VISUALS[topic.id];
  const palette = FALLBACK_VISUAL_STYLES[(Math.max(1, topic.order) - 1) % FALLBACK_VISUAL_STYLES.length];
  const emoji = topic.wordCards?.[0]?.emoji || topic.pairTable?.[0]?.emoji || topic.practice?.[0]?.emoji || '✨';
  const preview = topic.wordCards
    ? topic.wordCards.slice(0, 3).map((w) => w.word).join(', ')
    : topic.pairTable
      ? topic.pairTable.slice(0, 2).map((p) => `${p.one} → ${p.many}`).join(' · ')
      : topic.titleEn;
  return { emoji, preview, ...palette };
}

export function GrammarGalaxyModule({
  studentKey,
  completedIds,
  isKannada,
  showKannada,
  unlockAllTabs = false,
  nextStageLabel,
  topics: customTopics,
  lessonTitle = 'Two Little Hands',
  onSaveTopicCompleted,
  onContinueNextStage,
}: GrammarGalaxyModuleProps) {
  const topics = customTopics && customTopics.length > 0 ? customTopics : TWO_LITTLE_HANDS_GRAMMAR_TOPICS;
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [learningIds, setLearningIds] = useState<string[]>(() => readLearningSet(studentKey));
  const [activeQIndex, setActiveQIndex] = useState(0);

  const [pickedAnswers, setPickedAnswers] = useState<Record<string, string>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [orderDrafts, setOrderDrafts] = useState<Record<string, string[]>>({});
  const [savingTopic, setSavingTopic] = useState(false);

  useEffect(() => {
    setLearningIds(readLearningSet(studentKey));
  }, [studentKey]);

  const completedTopicSet = useMemo(() => new Set(completedIds), [completedIds]);
  const completedCount = useMemo(
    () => topics.filter((t) => completedTopicSet.has(t.id)).length,
    [topics, completedTopicSet]
  );
  const allCompleted = completedCount === topics.length;
  const canContinue = allCompleted || unlockAllTabs;
  const progressPct = Math.round((completedCount / topics.length) * 100);

  const getStatus = (topicId: string): GrammarTopicStatus => {
    if (completedTopicSet.has(topicId)) return 'completed';
    if (learningIds.includes(topicId)) return 'learning';
    return 'not_started';
  };

  const selectedIndex = useMemo(
    () => (selectedTopicId ? topics.findIndex((t) => t.id === selectedTopicId) : -1),
    [selectedTopicId, topics]
  );
  const selectedTopic: GrammarGalaxyTopic | null = selectedIndex >= 0 ? topics[selectedIndex] : null;

  const openTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setActiveQIndex(0);
    if (!completedTopicSet.has(topicId) && !learningIds.includes(topicId)) {
      const next = [...learningIds, topicId];
      setLearningIds(next);
      saveLearningSet(studentKey, next);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToMenu = () => {
    setSelectedTopicId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isQuestionCorrect = (q: GrammarPracticeQuestion): boolean => {
    if (q.type === 'word_order') {
      const draft = orderDrafts[q.id] || [];
      return normalizeWord(draft.join(' ')) === normalizeWord(q.correctAnswer);
    }
    return normalizeWord(pickedAnswers[q.id] || '') === normalizeWord(q.correctAnswer);
  };

  const handlePickOption = (q: GrammarPracticeQuestion, opt: string) => {
    setPickedAnswers((prev) => ({ ...prev, [q.id]: opt }));
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: true }));
  };

  const handleTapOrderWord = (q: GrammarPracticeQuestion, word: string) => {
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: false }));
    setOrderDrafts((prev) => {
      const cur = prev[q.id] || [];
      const totalAllowed = (q.wordsToOrder || []).filter((w) => w === word).length;
      const used = cur.filter((w) => w === word).length;
      if (used >= totalAllowed) return prev;
      return { ...prev, [q.id]: [...cur, word] };
    });
  };

  const handleUndoOrderWord = (q: GrammarPracticeQuestion, pos: number) => {
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: false }));
    setOrderDrafts((prev) => {
      const cur = prev[q.id] || [];
      return { ...prev, [q.id]: cur.filter((_, i) => i !== pos) };
    });
  };

  const handleClearOrder = (q: GrammarPracticeQuestion) => {
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: false }));
    setOrderDrafts((prev) => ({ ...prev, [q.id]: [] }));
  };

  const handleCheckOrder = (q: GrammarPracticeQuestion) => {
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: true }));
  };

  const handleTryAgainQuestion = (q: GrammarPracticeQuestion) => {
    setCheckedQuestions((prev) => ({ ...prev, [q.id]: false }));
    if (q.type === 'word_order') {
      setOrderDrafts((prev) => ({ ...prev, [q.id]: [] }));
    } else {
      setPickedAnswers((prev) => ({ ...prev, [q.id]: '' }));
    }
  };

  const handleMarkTopicCompleted = async (topic: GrammarGalaxyTopic) => {
    if (savingTopic) return;
    setSavingTopic(true);
    try {
      const nextIds = Array.from(new Set([...completedIds, topic.id]));
      const nextAllDone = topics.every((t) => nextIds.includes(t.id));
      await onSaveTopicCompleted(topic.id, topic.titleEn, nextAllDone, nextIds);
    } finally {
      setSavingTopic(false);
    }
  };

  const renderHighlightedSentence = (text: string, highlights: string[]) => {
    if (!highlights.length) return text;
    const escaped = highlights
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!escaped.length) return text;
    const rx = new RegExp(`(\\b(?:${escaped.join('|')})\\b)`, 'gi');
    const parts = text.split(rx);
    return parts.map((part, i) => {
      const isHit = highlights.some((h) => h.toLowerCase() === part.toLowerCase());
      return isHit ? (
        <span
          key={i}
          className="rounded-md bg-[#FFC93C]/65 px-1.5 py-0.5 font-extrabold text-[#0B3C7D]"
        >
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      );
    });
  };

  // =========================================================================
  // VIEW 1: ATTRACTIVE 3x3 GRAMMAR MENU (9 Topics, single action per card)
  // =========================================================================
  if (!selectedTopic) {
    return (
      <div className="space-y-4">
        <div className="sh-card p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                {isKannada ? 'ವ್ಯಾಕರಣ ವಲಯ' : 'Grammar Galaxy'}
              </span>
              <h2 className="sh-display mt-1 text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
                {isKannada ? `${lessonTitle} — ಸರಳ ವ್ಯಾಕರಣ` : `${lessonTitle} — Simple Grammar`}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-[#5B6B85]">
                Learn → Example → Understand → Practice → Complete
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-28 sm:w-32">
                <div className="mb-1 flex justify-between text-[11px] font-bold text-[#14532D]">
                  <span>{isKannada ? 'ಪ್ರಗತಿ' : 'Progress'}</span>
                  <span>
                    {completedCount}/{topics.length}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E3F6E7]">
                  <div
                    className="h-full rounded-full bg-[#2E9E4A] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <span className="rounded-xl bg-[#E3F6E7] px-3 py-1.5 text-xs font-extrabold text-[#14532D]">
                {completedCount} / {topics.length} {isKannada ? 'ಪೂರ್ಣ' : 'Done'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => {
            const status = getStatus(topic.id);
            const isDone = status === 'completed';
            const isLearning = status === 'learning';
            const vis = TOPIC_VISUALS[topic.id] || {
              emoji: '📘',
              preview: '',
              accentBg: 'from-[#F4F9FF] to-white',
              borderHover: 'hover:border-[#0B3C7D]',
              badgeBg: 'bg-[#E6F0FC]',
              badgeText: 'text-[#0B3C7D]',
            };
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => openTopic(topic.id)}
                className={`group flex flex-col justify-between rounded-2xl border-2 bg-gradient-to-br p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                  vis.accentBg
                } ${
                  isDone
                    ? 'border-[#2E9E4A]/60'
                    : isLearning
                      ? 'border-[#FFC93C]'
                      : `border-[#D9E6F5] ${vis.borderHover}`
                }`}
              >
                <div className="w-full space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/80 bg-white text-xl shadow-sm">
                        {vis.emoji}
                      </span>
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${vis.badgeBg} ${vis.badgeText}`}
                      >
                        Topic {topic.order}
                      </span>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                        isDone
                          ? 'bg-[#2E9E4A] text-white'
                          : isLearning
                            ? 'bg-[#FFC93C] text-[#0B3C7D]'
                            : 'bg-white/90 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          {isKannada ? 'ಪೂರ್ಣ' : 'Done'}
                        </>
                      ) : isLearning ? (
                        <>
                          <BookOpen className="h-3 w-3" />
                          {isKannada ? 'ಕಲಿಯುತ್ತಿದೆ' : 'Learning'}
                        </>
                      ) : (
                        <>
                          <Circle className="h-3 w-3" />
                          {isKannada ? 'ಬಾಕಿ' : 'Pending'}
                        </>
                      )}
                    </span>
                  </div>

                  <div>
                    <h3 className="sh-display text-base font-extrabold text-[#0B3C7D] group-hover:text-[#0e4a99]">
                      {topic.titleEn}
                    </h3>
                    {(showKannada || isKannada) && (
                      <p className="student-kn text-xs font-semibold text-[#5B6B85]">
                        {topic.titleKn}
                      </p>
                    )}
                    {vis.preview && (
                      <p className="mt-1.5 inline-block rounded-lg bg-white/80 px-2 py-0.5 text-xs font-bold text-[#334155]">
                        {vis.preview}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex w-full items-center justify-between border-t border-black/5 pt-2.5 text-xs font-extrabold text-[#0B3C7D]">
                  <span>
                    {isDone
                      ? isKannada
                        ? 'ಮತ್ತೆ ನೋಡಿ (Review)'
                        : 'Review Topic'
                      : isKannada
                        ? 'ಕಲಿ ಮತ್ತು ಅಭ್ಯಾಸ ಮಾಡಿ'
                        : 'Learn & Practice'}
                  </span>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white shadow-sm transition group-hover:translate-x-0.5 group-hover:bg-[#0B3C7D] group-hover:text-white">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-3.5 sm:p-4">
          <div className="text-xs font-bold text-[#5B6B85]">
            {canContinue ? (
              <span className="text-[#14532D]">
                {isKannada
                  ? 'ಎಲ್ಲಾ 9 ವ್ಯಾಕರಣ ವಿಷಯಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ! ಮುಂದಿನ ಹಂತಕ್ಕೆ ಸಾಗೋಣ.'
                  : 'All 9 Grammar topics completed! Ready for the next stage.'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
                {isKannada
                  ? `ಇನ್ನೂ ${topics.length - completedCount} ವ್ಯಾಕರಣ ವಿಷಯ(ಗಳು) ಬಾಕಿ ಇವೆ.`
                  : `${topics.length - completedCount} grammar topic(s) remaining.`}
              </span>
            )}
          </div>
          {canContinue ? (
            <button
              type="button"
              onClick={onContinueNextStage}
              className="inline-flex items-center gap-2 rounded-xl bg-[#FFC93C] px-5 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] sm:text-sm"
            >
              <span>{nextStageLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const firstPending = topics.find((t) => !completedTopicSet.has(t.id));
                if (firstPending) openTopic(firstPending.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#0e4a99] sm:text-sm"
            >
              <span>{isKannada ? 'ಮುಂದಿನ ವಿಷಯ ತೆರೆಯಿರಿ' : 'Open Next Topic'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: TOPIC LEARNING PAGE (Matched App Text Sizes, 6 Clear Steps)
  // =========================================================================
  const status = getStatus(selectedTopic.id);
  const isDone = status === 'completed';
  const prevTopic = selectedIndex > 0 ? topics[selectedIndex - 1] : null;
  const nextTopic = selectedIndex < topics.length - 1 ? topics[selectedIndex + 1] : null;
  const practiceList = selectedTopic.practice;
  const currentQ = practiceList[activeQIndex] || practiceList[0];
  const isCurrentChecked = currentQ ? Boolean(checkedQuestions[currentQ.id]) : false;
  const isCurrentRight = currentQ ? isQuestionCorrect(currentQ) : false;
  const solvedCountInTopic = practiceList.filter(
    (q) => checkedQuestions[q.id] && isQuestionCorrect(q)
  ).length;
  const allPracticeSolved = solvedCountInTopic === practiceList.length;
  const vis = getTopicVisual(selectedTopic);

  return (
    <div className="space-y-4">
      {/* Compact Top Bar */}
      <div className="sh-card flex flex-wrap items-center justify-between gap-2 p-3.5 sm:px-5">
        <button
          type="button"
          onClick={handleBackToMenu}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#E6F0FC] sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isKannada ? 'ಎಲ್ಲಾ ವಿಷಯಗಳು' : 'All Grammar Topics'}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#F4F9FF] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D]">
            {selectedTopic.order} / {topics.length}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
              isDone ? 'bg-[#E3F6E7] text-[#14532D]' : 'bg-[#FFF3CD] text-[#8A5A00]'
            }`}
          >
            {isDone ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E4A]" />
                {isKannada ? 'ಪೂರ್ಣ' : 'Completed'}
              </>
            ) : isKannada ? (
              'ಕಲಿಯುತ್ತಿದೆ'
            ) : (
              'Learning'
            )}
          </span>
        </div>
      </div>

      {/* Topic Header */}
      <div className="sh-card flex flex-wrap items-center gap-3 p-4 sm:p-5">
        {vis && (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] text-2xl">
            {vis.emoji}
          </span>
        )}
        <div>
          <span className="inline-block rounded-full bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B3C7D]">
            Topic {selectedTopic.order}
          </span>
          <h2 className="sh-display mt-0.5 text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
            {selectedTopic.titleEn}
          </h2>
          <p className="student-kn text-sm font-semibold text-[#5B6B85]">
            {selectedTopic.titleKn}
          </p>
        </div>
      </div>

      {/* STEP 1 – LEARN THE TOPIC */}
      <div className="sh-card space-y-2.5 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block rounded-md bg-[#E6F0FC] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#0B3C7D]">
            Step 1 · Learn the Topic
          </span>
          <QuestionListenButton
            text={`${selectedTopic.titleEn}. ${selectedTopic.learnEn}`}
            preferKannada={false}
            compact
          />
        </div>
        <p className="text-sm font-extrabold text-[#0B3C7D] sm:text-base">
          {selectedTopic.learnEn}
        </p>
        <div className="rounded-xl border border-[#F3D785] bg-[#FFFBEB] p-3">
          <p className="text-[11px] font-extrabold text-[#8A5A00]">
            How to Learn — ಕನ್ನಡದಲ್ಲಿ ಸರಳ ವಿವರಣೆ
          </p>
          <p className="student-kn mt-0.5 text-sm font-bold leading-relaxed text-[#1D2B45]">
            {selectedTopic.learnKn}
          </p>
        </div>
      </div>

      {/* STEP 2 – SEE THE TEXTBOOK EXAMPLE */}
      <div className="sh-card space-y-3 p-4 sm:p-5">
        <span className="inline-block rounded-md bg-[#E3F6E7] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
          Step 2 · See the Textbook Example
        </span>

        {selectedTopic.imageUrl && (
          <div className="overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#F8FBFF]">
            <img
              src={selectedTopic.imageUrl}
              alt={selectedTopic.imageCaptionEn || selectedTopic.titleEn}
              className="mx-auto max-h-52 w-full bg-white object-contain p-2"
            />
            {(selectedTopic.imageCaptionEn || selectedTopic.imageCaptionKn) && (
              <div className="border-t border-[#D9E6F5] px-3 py-1.5 text-center">
                <p className="text-xs font-extrabold text-[#0B3C7D]">
                  {selectedTopic.imageCaptionEn}
                </p>
                {selectedTopic.imageCaptionKn && (
                  <p className="student-kn text-[11px] font-semibold text-[#5B6B85]">
                    {selectedTopic.imageCaptionKn}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {selectedTopic.wordCards && selectedTopic.wordCards.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {selectedTopic.wordCards.map((wc) => (
              <div
                key={wc.word}
                className="flex flex-col items-center rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-2.5 text-center"
              >
                <span className="whitespace-nowrap text-xl leading-tight sm:text-2xl" role="img" aria-label={wc.word}>
                  {wc.emoji}
                </span>
                <span className="sh-display mt-1.5 text-sm font-extrabold text-[#0B3C7D]">
                  {wc.word}
                </span>
                <span className="student-kn text-xs font-semibold text-[#5B6B85]">
                  {wc.meaningKn}
                </span>
                <div className="mt-1">
                  <QuestionListenButton text={wc.word} preferKannada={false} compact />
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTopic.pairTable && selectedTopic.pairTable.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[#D9E6F5]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#0B3C7D] text-white">
                <tr>
                  <th className="px-3 py-2 font-extrabold">
                    {selectedTopic.pairTableHeaders?.[0] || 'One (ಒಂದು)'}
                  </th>
                  <th className="px-3 py-2 font-extrabold">
                    {selectedTopic.pairTableHeaders?.[1] || 'Many (ಹಲವು)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9E6F5] bg-white">
                {selectedTopic.pairTable.map((row) => {
                  const leftEmoji = row.oneEmoji || row.emoji;
                  const rightEmoji = row.manyEmoji || row.emoji;
                  const leftCount = row.oneCount ?? 1;
                  const rightCount = row.manyCount ?? 2;
                  const leftVisual = leftEmoji.repeat(Math.max(1, leftCount));
                  const rightVisual = rightEmoji.repeat(Math.max(1, rightCount));
                  return (
                    <tr key={row.one}>
                      <td className="px-3 py-2.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {row.oneDistance === 'near' && (
                            <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#E3F6E7] px-2 py-0.5 text-sm border border-[#86EFAC]">
                              <span aria-hidden="true">👉</span>
                              <span className="tracking-tight">{leftVisual}</span>
                            </span>
                          )}
                          {row.oneDistance === 'far' && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-xs border border-[#FCD34D]">
                              <span className="text-sm" aria-hidden="true">👉</span>
                              <span className="font-bold text-[#92400E] tracking-widest">···</span>
                              <span className="text-xs opacity-90">{leftVisual}</span>
                            </span>
                          )}
                          {!row.oneDistance && (
                            <span className="mr-0.5 text-base">{leftVisual}</span>
                          )}
                          <span className="sh-display font-extrabold text-[#0B3C7D]">{row.one}</span>
                        </div>
                        <span className="student-kn mt-0.5 block text-xs font-semibold text-[#5B6B85]">
                          ({row.oneKn})
                        </span>
                      </td>
                      <td className="px-3 py-2.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {row.manyDistance === 'near' && (
                            <span className="inline-flex items-center gap-0.5 rounded-lg bg-[#E3F6E7] px-2 py-0.5 text-sm border border-[#86EFAC]">
                              <span aria-hidden="true">👉</span>
                              <span className="tracking-tight">{rightVisual}</span>
                            </span>
                          )}
                          {row.manyDistance === 'far' && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-xs border border-[#FCD34D]">
                              <span className="text-sm" aria-hidden="true">👉</span>
                              <span className="font-bold text-[#92400E] tracking-widest">····→</span>
                              <span className="text-[11px] opacity-90">{rightVisual}</span>
                            </span>
                          )}
                          {!row.manyDistance && (
                            <span className="mr-0.5 text-base">{rightVisual}</span>
                          )}
                          <span className="sh-display font-extrabold text-[#14532D]">{row.many}</span>
                        </div>
                        <span className="student-kn mt-0.5 block text-xs font-semibold text-[#5B6B85]">
                          ({row.manyKn})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="space-y-2">
          {selectedTopic.examples.map((ex, idx) => (
            <div
              key={idx}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-extrabold text-[#1D2B45] sm:text-base">
                  {renderHighlightedSentence(ex.en, ex.highlightWords)}
                </p>
                <p className="student-kn text-xs font-semibold text-[#5B6B85]">{ex.kn}</p>
              </div>
              <QuestionListenButton text={ex.en} preferKannada={false} compact />
            </div>
          ))}
        </div>
      </div>

      {/* STEP 3 – UNDERSTAND THE EXAMPLE */}
      <div className="sh-card space-y-2.5 p-4 sm:p-5">
        <span className="inline-block rounded-md bg-[#FFF3CD] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#8A5A00]">
          Step 3 · Understand the Example
        </span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {selectedTopic.understandPoints.map((pt, i) => (
            <div key={i} className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
              <p className="inline-block rounded-md bg-[#FFC93C] px-2 py-0.5 text-xs font-extrabold text-[#0B3C7D]">
                {pt.highlight}
              </p>
              <p className="student-kn mt-1.5 text-sm font-bold text-[#1D2B45]">{pt.kn}</p>
              <p className="mt-0.5 text-xs font-semibold text-[#5B6B85]">{pt.en}</p>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 4 & 5 – TRY YOURSELF & CHECK YOUR ANSWER */}
      <div className="sh-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-md bg-[#0B3C7D] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
            Step 4 · Try Yourself
          </span>
          <span className="text-xs font-extrabold text-[#0B3C7D]">
            {isKannada ? 'ಪ್ರಶ್ನೆ' : 'Question'} {activeQIndex + 1} / {practiceList.length}
            {' · '}
            {solvedCountInTopic} {isKannada ? 'ಸರಿ' : 'right'}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {practiceList.map((pq, i) => {
            const pChecked = Boolean(checkedQuestions[pq.id]);
            const pRight = isQuestionCorrect(pq);
            return (
              <button
                key={pq.id}
                type="button"
                onClick={() => setActiveQIndex(i)}
                className={`h-8 min-w-[32px] rounded-lg border px-2.5 text-xs font-extrabold transition ${
                  i === activeQIndex
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                    : pChecked && pRight
                      ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#F4F9FF]'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>

        {currentQ && (
          <div className="space-y-3 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
              {currentQ.emoji && (
                currentQ.distance === 'far' ? (
                  <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#FCD34D] bg-[#FFFBEB] px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl" aria-hidden="true">👉</span>
                      <span className="text-xs font-black tracking-widest text-[#92400E]">····→</span>
                      <span className="text-base opacity-85">
                        {currentQ.emoji.repeat(Math.max(1, currentQ.emojiCount ?? 1))}
                      </span>
                    </div>
                    <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#92400E]">
                      {isKannada ? 'ದೂರ (Far)' : 'Far Away'}
                    </span>
                  </div>
                ) : currentQ.distance === 'near' ? (
                  <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border-2 border-[#86EFAC] bg-[#F0FDF4] px-3 py-2">
                    <div className="flex items-center gap-1">
                      <span className="text-xl" aria-hidden="true">👉</span>
                      <span className="text-2xl">
                        {currentQ.emoji.repeat(Math.max(1, currentQ.emojiCount ?? 1))}
                      </span>
                    </div>
                    <span className="mt-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#14532D]">
                      {isKannada
                        ? (currentQ.emojiCount ?? 1) > 1
                          ? 'ಹತ್ತಿರ · ಹಲವು'
                          : 'ಹತ್ತಿರ · ಒಂದು'
                        : (currentQ.emojiCount ?? 1) > 1
                          ? 'Near · Many'
                          : 'Near · One'}
                    </span>
                  </div>
                ) : (
                  <div className="grid h-12 min-w-[3rem] shrink-0 place-items-center rounded-xl border border-[#D9E6F5] bg-white px-2 text-2xl">
                    {currentQ.emoji.repeat(Math.max(1, currentQ.emojiCount ?? 1))}
                  </div>
                )
              )}
              <div className="flex-1 space-y-0.5">
                <div className="flex items-start gap-2">
                  <QuestionListenButton
                    text={currentQ.promptEn}
                    preferKannada={false}
                    compact
                  />
                  <p className="text-sm font-extrabold text-[#0B3C7D] sm:text-base">
                    {currentQ.promptEn}
                  </p>
                </div>
                <p className="student-kn text-xs font-semibold text-[#5B6B85]">
                  {currentQ.promptKn}
                </p>
              </div>
            </div>

            {currentQ.sentenceWithBlank && (
              <div className="rounded-xl border border-dashed border-[#0B3C7D]/40 bg-white px-3.5 py-2.5 text-center text-base font-extrabold text-[#0B3C7D]">
                {pickedAnswers[currentQ.id]
                  ? currentQ.sentenceWithBlank.replace(
                      /_{2,}/,
                      ` ${pickedAnswers[currentQ.id]} `
                    )
                  : currentQ.sentenceWithBlank}
              </div>
            )}

            {(currentQ.type === 'mcq' || currentQ.type === 'fill_blank') && currentQ.options && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {currentQ.options.map((opt) => {
                  const isSel = pickedAnswers[currentQ.id] === opt;
                  const isRight = normalizeWord(opt) === normalizeWord(currentQ.correctAnswer);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handlePickOption(currentQ, opt)}
                      className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-bold transition ${
                        isCurrentChecked && isSel && isRight
                          ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                          : isCurrentChecked && isSel && !isRight
                            ? 'border-[#E4572E] bg-[#FDE4DC] text-[#7A2410]'
                            : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D] hover:bg-[#EDF4FF]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'word_order' && currentQ.wordsToOrder && (
              <div className="space-y-2.5">
                <div className="min-h-[48px] rounded-xl border border-dashed border-[#0B3C7D]/50 bg-white p-2.5">
                  {(orderDrafts[currentQ.id] || []).length === 0 ? (
                    <p className="text-center text-xs font-semibold text-[#5B6B85]">
                      {isKannada
                        ? 'ಕೆಳಗಿನ ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಕ್ಲಿಕ್ ಮಾಡಿ ವಾಕ್ಯ ರಚಿಸಿ.'
                        : 'Tap the words below in order to build the sentence.'}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {(orderDrafts[currentQ.id] || []).map((w, pos) => (
                        <button
                          key={`${w}-${pos}`}
                          type="button"
                          onClick={() => handleUndoOrderWord(currentQ, pos)}
                          className="rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-sm font-bold text-white"
                          title="Tap to remove"
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {currentQ.wordsToOrder.map((w, idx) => {
                    const draft = orderDrafts[currentQ.id] || [];
                    const totalAllowed = currentQ.wordsToOrder!.filter((x) => x === w).length;
                    const used = draft.filter((x) => x === w).length;
                    const isUsed = used >= totalAllowed;
                    return (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={isUsed}
                        onClick={() => handleTapOrderWord(currentQ, w)}
                        className={`rounded-lg border-2 px-3 py-1.5 text-sm font-bold transition ${
                          isUsed
                            ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                            : 'border-[#0B3C7D] bg-white text-[#0B3C7D] hover:bg-[#FFC93C]'
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={(orderDrafts[currentQ.id] || []).length === 0}
                    onClick={() => handleCheckOrder(currentQ)}
                    className="rounded-lg bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                  >
                    {isKannada ? 'ಉತ್ತರ ಪರಿಶೀಲಿಸಿ' : 'Check Answer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleClearOrder(currentQ)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isKannada ? 'ಮತ್ತೆ ಜೋಡಿಸಿ' : 'Clear'}
                  </button>
                </div>
              </div>
            )}

            {isCurrentChecked && (
              <div
                className={`space-y-1.5 rounded-xl border p-3 ${
                  isCurrentRight
                    ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#FDBA74] bg-[#FFF8E1] text-[#7A2410]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold">
                    {isCurrentRight
                      ? isKannada
                        ? 'ಸರಿಯಾದ ಉತ್ತರ! ತುಂಬಾ ಚೆನ್ನಾಗಿದೆ!'
                        : 'Correct Answer! Well done!'
                      : isKannada
                        ? 'ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ (Try Again)'
                        : 'Try Again!'}
                  </p>
                  {!isCurrentRight && (
                    <button
                      type="button"
                      onClick={() => handleTryAgainQuestion(currentQ)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#0B3C7D]/30 bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Try Again
                    </button>
                  )}
                </div>
                <p className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#14532D]">
                  {isKannada ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                  {currentQ.correctAnswer}
                </p>
                <p className="student-kn text-xs font-bold text-[#1D2B45]">
                  {currentQ.explanationKn}
                </p>
                <p className="text-xs font-semibold text-[#5B6B85]">
                  {currentQ.explanationEn}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={activeQIndex === 0}
                onClick={() => setActiveQIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {isKannada ? 'ಹಿಂದಿನ' : 'Previous'}
              </button>
              <button
                type="button"
                disabled={activeQIndex >= practiceList.length - 1}
                onClick={() => setActiveQIndex((i) => Math.min(practiceList.length - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white disabled:opacity-40"
              >
                {isKannada ? 'ಮುಂದಿನ' : 'Next'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STEP 6 – COMPLETE */}
      <div className="sh-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <div>
          <span className="inline-block rounded-md bg-[#E3F6E7] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#14532D]">
            Step 6 · Complete
          </span>
          <p className="mt-1 text-xs font-bold text-[#1D2B45] sm:text-sm">
            {isDone
              ? isKannada
                ? 'ಈ Grammar Topic ಪೂರ್ಣಗೊಂಡಿದೆ!'
                : 'This Grammar Topic is marked Completed!'
              : allPracticeSolved
                ? isKannada
                  ? 'ಎಲ್ಲಾ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು ಸರಿಯಾಗಿವೆ! ಈಗ Completed ಎಂದು ಗುರುತಿಸಿ.'
                  : 'All practice items solved! Mark this topic Completed.'
                : isKannada
                  ? `ಅಭ್ಯಾಸ: ${solvedCountInTopic} / ${practiceList.length} ಸರಿ. ಪೂರ್ಣಗೊಳಿಸಿದ ನಂತರ Completed ಒತ್ತಿ.`
                  : `Practice: ${solvedCountInTopic} / ${practiceList.length} right. Tap Completed when ready.`}
          </p>
        </div>

        <button
          type="button"
          disabled={isDone || savingTopic}
          onClick={() => void handleMarkTopicCompleted(selectedTopic)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition sm:text-sm ${
            isDone
              ? 'cursor-default bg-[#E3F6E7] text-[#14532D]'
              : 'bg-[#2E9E4A] text-white hover:bg-[#25863e] disabled:opacity-60'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {isDone
              ? isKannada
                ? 'ಪೂರ್ಣಗೊಂಡಿದೆ'
                : 'Completed'
              : savingTopic
                ? 'Saving...'
                : isKannada
                  ? 'ಪೂರ್ಣ ಎಂದು ಗುರುತಿಸಿ'
                  : 'Mark Completed'}
          </span>
        </button>
      </div>

      {/* Bottom Topic Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => openTopic(prevTopic.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#F4F9FF] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{prevTopic.titleEn}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBackToMenu}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isKannada ? 'ವ್ಯಾಕರಣ ಮೆನು' : 'Grammar Menu'}</span>
          </button>
        )}

        {nextTopic ? (
          <button
            type="button"
            onClick={() => openTopic(nextTopic.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] sm:text-sm"
          >
            <span>Next: {nextTopic.titleEn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleBackToMenu}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] sm:text-sm"
          >
            <span>{isKannada ? 'ಮೆನುಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Grammar Menu'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
