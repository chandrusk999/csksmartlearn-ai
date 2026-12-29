import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Headphones,
  List,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type {
  LessonLearningPackage,
  SelfReadCheckResult,
  StudentIdentityProfile,
  StudentLearningProgressRecord,
} from '../../types/step4';
import {
  buildSelfLearnLessonData,
  getSelfLearnPackageByKey,
  resolveClass1EnglishLessonKey,
  SELF_LEARN_CLASS1_ENGLISH_LESSONS,
  type SelfLearnCheckQuestion,
  type SelfLearnLessonData,
  type SelfLearnReadingMode,
  type SelfLearnSegment,
  type SelfLearnSentence,
  type SelfLearnWordMeaning,
} from '../../utils/selfLearnReadBuilder';
import { matchImageToLine } from '../../data/universalBigBookImageMap';
import {
  pauseTlhAudio,
  resumeTlhAudio,
  speakEnglishText,
  stopEnglishSpeech,
  unlockTlhAudio,
} from './tlh/TlhAudioControls';
import { SafeImage } from '../SafeImage';
import { PdfPagePreview } from './PdfPagePreview';
import {
  getStudentLessonProgress,
  saveStudentLessonProgress,
} from '../../services/step4Database';

interface SelfLearnReadModuleProps {
  pkg: LessonLearningPackage;
  student: StudentIdentityProfile | null;
  progress: Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'> | null;
  previewMode?: boolean;
  onSaveProgress?: (
    patch: Partial<
      Pick<
        StudentLearningProgressRecord,
        | 'selfReadCompletedSegmentIds'
        | 'selfReadLastSegmentId'
        | 'selfReadLastSentenceIdx'
        | 'selfReadCheckResults'
        | 'selfReadCompleted'
        | 'selfReadCompletedAt'
        | 'lastCompletedActivity'
      >
    >
  ) => void;
}

interface LocalReadState {
  completedSegmentIds: string[];
  lastSegmentId?: string;
  lastSentenceIdx: number;
  checkResults: Record<string, SelfReadCheckResult>;
  completed: boolean;
  completedAt?: string;
}

const SPEED_OPTIONS: Array<{ label: string; rate: number }> = [
  { label: '0.65× Slow', rate: 0.65 },
  { label: '0.85× Easy', rate: 0.85 },
  { label: '1.0× Normal', rate: 1.0 },
];

function localKey(studentId: string | undefined, lessonId: string): string {
  return `smartlearn_self_read_v1_${studentId || 'guest'}_${lessonId}`;
}

function loadLocalReadState(studentId: string | undefined, lessonId: string): LocalReadState {
  try {
    const raw = window.localStorage.getItem(localKey(studentId, lessonId));
    if (!raw) {
      return {
        completedSegmentIds: [],
        lastSentenceIdx: 0,
        checkResults: {},
        completed: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalReadState>;
    return {
      completedSegmentIds: Array.isArray(parsed.completedSegmentIds)
        ? parsed.completedSegmentIds
        : [],
      lastSegmentId: typeof parsed.lastSegmentId === 'string' ? parsed.lastSegmentId : undefined,
      lastSentenceIdx:
        typeof parsed.lastSentenceIdx === 'number' ? Math.max(0, parsed.lastSentenceIdx) : 0,
      checkResults: parsed.checkResults && typeof parsed.checkResults === 'object' ? parsed.checkResults : {},
      completed: Boolean(parsed.completed),
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : undefined,
    };
  } catch {
    return {
      completedSegmentIds: [],
      lastSentenceIdx: 0,
      checkResults: {},
      completed: false,
    };
  }
}

function saveLocalReadState(
  studentId: string | undefined,
  lessonId: string,
  state: LocalReadState
): void {
  try {
    window.localStorage.setItem(localKey(studentId, lessonId), JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function highlightKeywordsInText(
  text: string,
  words: SelfLearnWordMeaning[],
  activeWord: string,
  onSelectWord: (word: string) => void
): React.ReactNode {
  if (!words.length) return text;
  const escaped = words
    .map((w) => w.word.trim())
    .filter((w) => w.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;

  const rx = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = text.split(rx);

  return parts.map((part, i) => {
    const match = words.find((w) => w.word.toLowerCase() === part.toLowerCase());
    if (!match) return <React.Fragment key={i}>{part}</React.Fragment>;
    const isSelected = activeWord.toLowerCase() === match.word.toLowerCase();
    return (
      <button
        key={`${part}-${i}`}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectWord(match.word);
        }}
        className={`mx-0.5 inline rounded px-1 font-extrabold underline decoration-dotted underline-offset-4 transition cursor-pointer ${
          isSelected
            ? 'bg-[#FFC93C] text-[#0B3C7D]'
            : 'bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#DCEBFF]'
        }`}
        title={`Tap to see meaning of "${match.word}"`}
      >
        {part}
      </button>
    );
  });
}

function formatSegmentBadge(type: SelfLearnSegment['segmentType']): string {
  switch (type) {
    case 'stanza':
      return 'Stanza';
    case 'dialogue':
      return 'Dialogue';
    case 'picture':
      return 'Picture';
    case 'paragraph':
      return 'Paragraph';
    default:
      return 'Scene';
  }
}

export function SelfLearnReadModule({
  pkg,
  student,
  progress,
  previewMode = false,
  onSaveProgress,
}: SelfLearnReadModuleProps) {
  const initialKey = useMemo(() => resolveClass1EnglishLessonKey(pkg), [pkg]);
  const [selectedLessonKey, setSelectedLessonKey] = useState<string>(
    initialKey || 'two-little-hands'
  );
  const [overridePkg, setOverridePkg] = useState<LessonLearningPackage | null>(null);

  // Sync back when user navigates to a different route lesson
  useEffect(() => {
    const resolved = resolveClass1EnglishLessonKey(pkg);
    if (resolved) setSelectedLessonKey(resolved);
    setOverridePkg(null);
  }, [pkg.lessonId]);

  const activePkg = overridePkg || pkg;
  const isRouteLesson = activePkg.lessonId === pkg.lessonId;

  const lessonData: SelfLearnLessonData = useMemo(
    () => buildSelfLearnLessonData(activePkg, selectedLessonKey),
    [activePkg, selectedLessonKey]
  );

  // Reading state (hydrated from Firestore progress for route lesson, localStorage fallback otherwise)
  const [readState, setReadState] = useState<LocalReadState>(() => {
    if (isRouteLesson && progress) {
      return {
        completedSegmentIds: progress.selfReadCompletedSegmentIds || [],
        lastSegmentId: progress.selfReadLastSegmentId,
        lastSentenceIdx: progress.selfReadLastSentenceIdx || 0,
        checkResults: progress.selfReadCheckResults || {},
        completed: Boolean(progress.selfReadCompleted),
        completedAt: progress.selfReadCompletedAt,
      };
    }
    return loadLocalReadState(student?.resumeKeyId, activePkg.lessonId);
  });

  // Load saved state when switching lesson in-place
  useEffect(() => {
    let alive = true;
    if (isRouteLesson && progress) {
      const next: LocalReadState = {
        completedSegmentIds:
          progress.selfReadCompletedSegmentIds ||
          loadLocalReadState(student?.resumeKeyId, activePkg.lessonId).completedSegmentIds,
        lastSegmentId: progress.selfReadLastSegmentId,
        lastSentenceIdx: progress.selfReadLastSentenceIdx || 0,
        checkResults: progress.selfReadCheckResults || {},
        completed: Boolean(progress.selfReadCompleted),
        completedAt: progress.selfReadCompletedAt,
      };
      setReadState(next);
      return;
    }
    const local = loadLocalReadState(student?.resumeKeyId, activePkg.lessonId);
    setReadState(local);
    if (student && !previewMode) {
      void getStudentLessonProgress(student.resumeKeyId, activePkg.lessonId).then((existing) => {
        if (!alive || !existing) return;
        setReadState({
          completedSegmentIds: existing.selfReadCompletedSegmentIds || local.completedSegmentIds,
          lastSegmentId: existing.selfReadLastSegmentId || local.lastSegmentId,
          lastSentenceIdx: existing.selfReadLastSentenceIdx ?? local.lastSentenceIdx,
          checkResults: existing.selfReadCheckResults || local.checkResults,
          completed: Boolean(existing.selfReadCompleted || local.completed),
          completedAt: existing.selfReadCompletedAt || local.completedAt,
        });
      });
    }
    return () => {
      alive = false;
    };
  }, [activePkg.lessonId, isRouteLesson, progress?.lessonId, student?.resumeKeyId, previewMode]);

  // UI state
  const [readingMode, setReadingMode] = useState<SelfLearnReadingMode>('scene');
  const [segmentIdx, setSegmentIdx] = useState<number>(0);
  const [paragraphIdx, setParagraphIdx] = useState<number>(0);
  const [activeSentenceGlobalIdx, setActiveSentenceGlobalIdx] = useState<number>(0);
  const [selectedWord, setSelectedWord] = useState<string>('');
  const [showPdfPage, setShowPdfPage] = useState<boolean>(false);
  const [showMeaningHelp, setShowMeaningHelp] = useState<boolean>(false);
  const [showCompletionCard, setShowCompletionCard] = useState<boolean>(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState<boolean>(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState<boolean>(false);

  // Audio playback state (STRICTLY user-triggered — zero auto-play!)
  const [audioRate, setAudioRate] = useState<number>(0.85);
  const [audioState, setAudioState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [playbackMode, setPlaybackMode] = useState<'single' | 'sequence'>('single');
  const sequenceCancelRef = useRef<boolean>(false);
  const sequenceQueueRef = useRef<SelfLearnSentence[]>([]);
  const sequencePosRef = useRef<number>(0);

  // Informal Check Your Understanding state per segment
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [slideIdx, setSlideIdx] = useState(0);
  const [feedback, setFeedback] = useState<
    Record<string, { correct: boolean; message: string; explanation: string; explanationKn?: string }>
  >({});

  // Restore last reading position on lesson load
  useEffect(() => {
    stopEnglishSpeech();
    sequenceCancelRef.current = true;
    setAudioState('idle');
    setShowPdfPage(false);
    setShowCompletionCard(false);
    setParagraphIdx(0);
    setAnswers({});
    setFeedback({});

    if (readState.lastSegmentId) {
      const idx = lessonData.segments.findIndex((s) => s.id === readState.lastSegmentId);
      if (idx >= 0) {
        setSegmentIdx(idx);
        const firstG = lessonData.segments[idx].sentences[0]?.globalIdx ?? 0;
        const clamped = Math.min(
          Math.max(0, readState.lastSentenceIdx || firstG),
          Math.max(0, lessonData.allSentences.length - 1)
        );
        setActiveSentenceGlobalIdx(clamped);
        return;
      }
    }
    setSegmentIdx(0);
    setActiveSentenceGlobalIdx(0);
  }, [lessonData.lessonId]);

  useEffect(() => {
    return () => {
      sequenceCancelRef.current = true;
      stopEnglishSpeech();
    };
  }, []);

  const currentSegment: SelfLearnSegment | undefined =
    lessonData.segments[Math.min(segmentIdx, Math.max(0, lessonData.segments.length - 1))];

  const currentSentence: SelfLearnSentence | undefined =
    lessonData.allSentences[
      Math.min(activeSentenceGlobalIdx, Math.max(0, lessonData.allSentences.length - 1))
    ];

  // Auto-select first contextual word and reset slide index when switching segment
  useEffect(() => {
    setSlideIdx(0);
    if (!currentSegment) return;
    if (
      !selectedWord ||
      !currentSegment.contextualWords.some(
        (w) => w.word.toLowerCase() === selectedWord.toLowerCase()
      )
    ) {
      setSelectedWord(currentSegment.contextualWords[0]?.word || '');
    }
  }, [currentSegment?.id]);

  // Keep Self Learn & Read illustration matched to the active sentence when listening/reading
  useEffect(() => {
    if (!currentSegment?.slides || currentSegment.slides.length <= 1) return;
    if (!currentSentence || currentSentence.segmentIdx !== segmentIdx) return;
    const matchedUrl = matchImageToLine(
      currentSegment.id,
      currentSentence.text,
      currentSegment.imageUrl || ''
    );
    const matchedSlideIdx = currentSegment.slides.findIndex((sl) => sl.imageUrl === matchedUrl);
    if (matchedSlideIdx >= 0) {
      setSlideIdx(matchedSlideIdx);
    }
  }, [currentSentence?.id, currentSegment?.id, segmentIdx]);

  const activeWordMeta: SelfLearnWordMeaning | undefined = useMemo(() => {
    if (!currentSegment || !currentSegment.contextualWords.length) return undefined;
    return (
      currentSegment.contextualWords.find(
        (w) => w.word.toLowerCase() === selectedWord.toLowerCase()
      ) || currentSegment.contextualWords[0]
    );
  }, [currentSegment, selectedWord]);

  const persistReadState = useCallback(
    (next: LocalReadState, activityLabel?: string) => {
      setReadState(next);
      saveLocalReadState(student?.resumeKeyId, lessonData.lessonId, next);
      if (previewMode) return;

      if (isRouteLesson && onSaveProgress) {
        onSaveProgress({
          selfReadCompletedSegmentIds: next.completedSegmentIds,
          selfReadLastSegmentId: next.lastSegmentId,
          selfReadLastSentenceIdx: next.lastSentenceIdx,
          selfReadCheckResults: next.checkResults,
          selfReadCompleted: next.completed,
          selfReadCompletedAt: next.completedAt,
          ...(activityLabel ? { lastCompletedActivity: activityLabel } : {}),
        });
      } else if (student) {
        // Persist in-place switched lesson if student has an existing Firestore progress record
        void getStudentLessonProgress(student.resumeKeyId, lessonData.lessonId).then((existing) => {
          if (!existing) return;
          void saveStudentLessonProgress(student, {
            ...existing,
            selfReadCompletedSegmentIds: next.completedSegmentIds,
            selfReadLastSegmentId: next.lastSegmentId,
            selfReadLastSentenceIdx: next.lastSentenceIdx,
            selfReadCheckResults: next.checkResults,
            selfReadCompleted: next.completed,
            selfReadCompletedAt: next.completedAt,
            ...(activityLabel ? { lastCompletedActivity: activityLabel } : {}),
          }).catch(() => undefined);
        });
      }
    },
    [student, lessonData.lessonId, previewMode, isRouteLesson, onSaveProgress]
  );

  const stopAudio = useCallback(() => {
    sequenceCancelRef.current = true;
    stopEnglishSpeech();
    setAudioState('idle');
  }, []);

  const playSentenceQueue = useCallback(
    (queue: SelfLearnSentence[], startAt = 0, mode: 'single' | 'sequence' = 'sequence') => {
      if (!queue.length) return;
      unlockTlhAudio();
      sequenceCancelRef.current = false;
      sequenceQueueRef.current = queue;
      sequencePosRef.current = startAt;
      setPlaybackMode(mode);
      setAudioState('playing');

      const step = (pos: number) => {
        if (sequenceCancelRef.current) return;
        if (pos >= queue.length) {
          setAudioState('idle');
          return;
        }
        sequencePosRef.current = pos;
        const item = queue[pos];
        setActiveSentenceGlobalIdx(item.globalIdx);
        setSegmentIdx(item.segmentIdx);
        setParagraphIdx(item.paragraphIdx);

        speakEnglishText(
          item.spokenText,
          audioRate,
          undefined,
          () => {
            if (sequenceCancelRef.current) return;
            if (pos + 1 < queue.length) {
              window.setTimeout(() => step(pos + 1), 220);
            } else {
              setAudioState('idle');
            }
          },
          undefined,
          () => {
            setAudioState('idle');
          }
        );
      };

      step(startAt);
    },
    [audioRate]
  );

  const handlePlayCurrentScope = () => {
    if (audioState === 'paused') {
      resumeTlhAudio();
      setAudioState('playing');
      return;
    }
    if (readingMode === 'complete') {
      const startPos = Math.max(
        0,
        lessonData.allSentences.findIndex((s) => s.globalIdx === activeSentenceGlobalIdx)
      );
      playSentenceQueue(lessonData.allSentences, startPos, 'sequence');
    } else if (readingMode === 'sentence' && currentSentence) {
      playSentenceQueue([currentSentence], 0, 'single');
    } else if (readingMode === 'paragraph' && currentSegment) {
      const p = currentSegment.paragraphs[paragraphIdx] || currentSegment.paragraphs[0];
      if (p?.lines.length) playSentenceQueue(p.lines, 0, 'sequence');
    } else if (currentSegment?.sentences.length) {
      playSentenceQueue(currentSegment.sentences, 0, 'sequence');
    }
  };

  const handlePause = () => {
    pauseTlhAudio();
    setAudioState('paused');
  };

  const handleReplay = () => {
    stopAudio();
    window.setTimeout(() => {
      if (readingMode === 'complete') {
        playSentenceQueue(lessonData.allSentences, 0, 'sequence');
      } else if (readingMode === 'sentence' && currentSentence) {
        playSentenceQueue([currentSentence], 0, 'single');
      } else if (readingMode === 'paragraph' && currentSegment) {
        const p = currentSegment.paragraphs[paragraphIdx] || currentSegment.paragraphs[0];
        if (p?.lines.length) playSentenceQueue(p.lines, 0, 'sequence');
      } else if (currentSegment?.sentences.length) {
        playSentenceQueue(currentSegment.sentences, 0, 'sequence');
      }
    }, 60);
  };

  const handleStepSentence = (delta: number) => {
    const total = lessonData.allSentences.length;
    if (!total) return;
    const nextIdx = Math.max(0, Math.min(total - 1, activeSentenceGlobalIdx + delta));
    const target = lessonData.allSentences[nextIdx];
    stopAudio();
    setActiveSentenceGlobalIdx(nextIdx);
    if (target) {
      setSegmentIdx(target.segmentIdx);
      setParagraphIdx(target.paragraphIdx);
      persistReadState({
        ...readState,
        lastSegmentId: lessonData.segments[target.segmentIdx]?.id,
        lastSentenceIdx: nextIdx,
      });
    }
  };

  const handleSelectSegment = (idx: number) => {
    const seg = lessonData.segments[idx];
    if (!seg) return;
    stopAudio();
    setSegmentIdx(idx);
    setParagraphIdx(0);
    setShowCompletionCard(false);
    setLeftDrawerOpen(false);
    if (seg.sentences[0]) {
      setActiveSentenceGlobalIdx(seg.sentences[0].globalIdx);
    }
    persistReadState({
      ...readState,
      lastSegmentId: seg.id,
      lastSentenceIdx: seg.sentences[0]?.globalIdx ?? 0,
    });
  };

  const handleMarkSegmentCompleteAndNext = () => {
    if (!currentSegment) return;
    stopAudio();
    const nextIds = Array.from(new Set([...readState.completedSegmentIds, currentSegment.id]));
    const allDone = lessonData.segments.every((s) => nextIds.includes(s.id));
    const nextSegIdx = segmentIdx + 1;
    const hasNext = nextSegIdx < lessonData.segments.length;

    const nextState: LocalReadState = {
      ...readState,
      completedSegmentIds: nextIds,
      lastSegmentId: hasNext ? lessonData.segments[nextSegIdx].id : currentSegment.id,
      lastSentenceIdx: hasNext
        ? lessonData.segments[nextSegIdx].sentences[0]?.globalIdx ?? 0
        : currentSegment.sentences[0]?.globalIdx ?? 0,
      completed: allDone || readState.completed,
      completedAt: allDone && !readState.completedAt ? new Date().toISOString() : readState.completedAt,
    };

    persistReadState(
      nextState,
      allDone
        ? `Completed Self Learn & Read: ${lessonData.titleEn}`
        : `Read ${currentSegment.title}`
    );

    if (hasNext) {
      setSegmentIdx(nextSegIdx);
      setParagraphIdx(0);
      setActiveSentenceGlobalIdx(lessonData.segments[nextSegIdx].sentences[0]?.globalIdx ?? 0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setShowCompletionCard(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReadAgain = () => {
    stopAudio();
    setShowCompletionCard(false);
    setSegmentIdx(0);
    setParagraphIdx(0);
    setActiveSentenceGlobalIdx(0);
    setAnswers({});
    setFeedback({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckAnswer = (seg: SelfLearnSegment, q: SelfLearnCheckQuestion, rawValue: string) => {
    const val = rawValue.trim();
    if (!val) return;
    const accepted = [q.correctAnswer, ...(q.acceptedAnswers || [])].map((x) =>
      x.trim().toLowerCase()
    );
    const isCorrect = accepted.includes(val.toLowerCase());

    setAnswers((prev) => ({ ...prev, [q.id]: val }));
    const nextFb = {
      ...feedback,
      [q.id]: {
        correct: isCorrect,
        message: isCorrect ? 'Well done! That is right.' : 'Good try! Read the line again and try once more.',
        explanation: q.explanation,
        explanationKn: q.explanationKn,
      },
    };
    setFeedback(nextFb);

    // Compute informal segment check summary
    const segQs = seg.checkQuestions;
    const answered = segQs.filter((item) => nextFb[item.id] !== undefined).length;
    const correct = segQs.filter((item) => nextFb[item.id]?.correct).length;
    const nextCheckResults: Record<string, SelfReadCheckResult> = {
      ...readState.checkResults,
      [seg.id]: {
        answered,
        correct,
        total: segQs.length,
        updatedAt: new Date().toISOString(),
      },
    };
    persistReadState({
      ...readState,
      checkResults: nextCheckResults,
      lastSegmentId: seg.id,
    });
  };

  const handleTryAgainQuestion = (qId: string) => {
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
    setFeedback((prev) => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
  };

  const handleSwitchLesson = (lessonKey: string) => {
    const target = getSelfLearnPackageByKey(lessonKey);
    if (!target) return;
    stopAudio();
    setSelectedLessonKey(lessonKey);
    setOverridePkg(target.lessonId === pkg.lessonId ? null : target);
    setLeftDrawerOpen(false);
  };

  const completedCount = lessonData.segments.filter((s) =>
    readState.completedSegmentIds.includes(s.id)
  ).length;
  const readingPercent =
    lessonData.segments.length > 0
      ? Math.round((completedCount / lessonData.segments.length) * 100)
      : 0;

  const totalCheckCorrect = Object.values(readState.checkResults).reduce(
    (sum, r) => sum + (r.correct || 0),
    0
  );
  const totalCheckAnswered = Object.values(readState.checkResults).reduce(
    (sum, r) => sum + (r.answered || 0),
    0
  );

  const renderSentenceLine = (sent: SelfLearnSentence, words: SelfLearnWordMeaning[], big = false) => {
    const isActive = sent.globalIdx === activeSentenceGlobalIdx;
    return (
      <div
        key={sent.id}
        onClick={() => {
          stopAudio();
          setActiveSentenceGlobalIdx(sent.globalIdx);
          setSegmentIdx(sent.segmentIdx);
          setParagraphIdx(sent.paragraphIdx);
        }}
        className={`flex items-start justify-between gap-2.5 rounded-2xl border-2 px-3.5 py-2.5 transition cursor-pointer ${
          isActive
            ? 'border-[#F59E0B] bg-[#FEF9E7] shadow-xs'
            : 'border-transparent bg-white/80 hover:border-[#B9D5F7] hover:bg-[#F8FBFF]'
        }`}
      >
        <div className="min-w-0 flex-1">
          {sent.speaker && (
            <span className="mb-1 inline-block rounded-md bg-[#0B3C7D] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
              {sent.speaker}
            </span>
          )}
          <p
            className={`leading-relaxed font-bold text-[#0F2942] ${
              big ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
            }`}
          >
            {highlightKeywordsInText(sent.spokenText, words, selectedWord, (w) => {
              setSelectedWord(w);
              setRightDrawerOpen(true);
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            playSentenceQueue([sent], 0, 'single');
          }}
          title="Listen to this sentence"
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
            isActive && audioState === 'playing'
              ? 'border-[#F59E0B] bg-[#FFC93C] text-[#0B3C7D]'
              : 'border-[#D9E6F5] bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#DCEBFF]'
          }`}
          aria-label="Listen to this sentence"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>
    );
  };

  const leftPanelContent = (
    <div className="space-y-4">
      {/* Reading Progress Box */}
      <div className="rounded-2xl border border-[#B9D5F7] bg-[#F4F9FF] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
            Reading Progress
          </p>
          <span className="text-xs font-extrabold text-[#0B3C7D] tabular-nums">
            {completedCount}/{lessonData.segments.length}
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#DCEBFF]">
          <div
            className="h-full rounded-full bg-[#047857] transition-all duration-300"
            style={{ width: `${readingPercent}%` }}
          />
        </div>
        <p className="mt-1.5 text-[11px] font-bold text-[#5B6B85]">
          {readingPercent === 100
            ? 'Lesson completed!'
            : `${readingPercent}% read · Tap any segment to resume`}
        </p>
      </div>

      {/* Current Lesson Segments */}
      <div className="space-y-1.5">
        <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5B6B85]">
          Segments ({lessonData.segments.length})
        </p>
        <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-0.5">
          {lessonData.segments.map((seg, i) => {
            const done = readState.completedSegmentIds.includes(seg.id);
            const active = i === segmentIdx && !showCompletionCard;
            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => handleSelectSegment(i)}
                className={`flex w-full items-start gap-2 rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                  active
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-xs'
                    : done
                      ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                <span
                  className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-extrabold ${
                    active
                      ? 'bg-[#FFC93C] text-[#0B3C7D]'
                      : done
                        ? 'bg-[#047857] text-white'
                        : 'bg-[#EEF5FF] text-[#1B5FB0]'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold leading-tight">{seg.title}</p>
                  <p
                    className={`mt-0.5 text-[10px] font-bold ${
                      active ? 'text-[#FFC93C]' : 'text-[#5B6B85]'
                    }`}
                  >
                    {formatSegmentBadge(seg.segmentType)} · p.{seg.sourcePage}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* All Class 1 English Mridang Lessons */}
      <div className="space-y-1.5 border-t border-[#D9E6F5] pt-3">
        <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5B6B85]">
          Mridang Lessons (Part I &amp; II)
        </p>
        <div className="space-y-1 max-h-[260px] overflow-y-auto pr-0.5">
          {SELF_LEARN_CLASS1_ENGLISH_LESSONS.map((les) => {
            const active = les.lessonKey === lessonData.lessonKey;
            return (
              <button
                key={les.lessonKey}
                type="button"
                onClick={() => handleSwitchLesson(les.lessonKey)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-[#1B5FB0] bg-[#EEF5FF] font-extrabold text-[#0B3C7D]'
                    : 'border-transparent bg-[#F8FBFF] text-[#334155] hover:border-[#D9E6F5] hover:bg-white'
                }`}
              >
                <span className="truncate">{les.titleEn}</span>
                <span className="shrink-0 text-[10px] font-extrabold text-[#5B6B85]">
                  U{les.unitNumber} · {les.pageRangeLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const rightPanelContent = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
            Word Meanings
          </p>
          <p className="text-[10px] font-bold text-[#5B6B85]">
            Words from this {currentSegment ? formatSegmentBadge(currentSegment.segmentType).toLowerCase() : 'segment'}
          </p>
        </div>
        <Sparkles className="h-4 w-4 text-[#F59E0B]" />
      </div>

      {currentSegment && currentSegment.contextualWords.length > 0 ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {currentSegment.contextualWords.map((w) => {
              const isSel = activeWordMeta?.word.toLowerCase() === w.word.toLowerCase();
              return (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => setSelectedWord(w.word)}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    isSel
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                  }`}
                >
                  {w.word}
                </button>
              );
            })}
          </div>

          {activeWordMeta && (
            <div className="space-y-2.5 rounded-2xl border-2 border-[#B9D5F7] bg-[#F8FBFF] p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                    {activeWordMeta.word}
                  </h4>
                  <p className="text-[11px] font-bold text-[#1B5FB0]">
                    Say: <span className="italic">{activeWordMeta.pronunciation}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    unlockTlhAudio();
                    speakEnglishText(activeWordMeta.word, 0.78);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-2.5 py-1.5 text-[11px] font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                  aria-label={`Hear pronunciation of ${activeWordMeta.word}`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Hear</span>
                </button>
              </div>

              <div className="rounded-xl bg-white p-2.5">
                <p className="text-[10px] font-extrabold uppercase text-[#5B6B85]">
                  Simple Meaning
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#0F2942]">
                  {activeWordMeta.simpleMeaningEn}
                </p>
              </div>

              {activeWordMeta.meaningKn && (
                <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#047857]">
                    ಕನ್ನಡ ಅರ್ಥ
                  </p>
                  <p className="student-kn mt-0.5 text-sm font-bold text-[#065F46]">
                    {activeWordMeta.meaningKn}
                  </p>
                </div>
              )}

              {activeWordMeta.exampleLine && (
                <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#B45309]">
                    In This Line
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#78350F]">
                    &ldquo;{activeWordMeta.exampleLine}&rdquo;
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D9E6F5] bg-[#F8FBFF] p-4 text-center">
          <p className="text-xs font-bold text-[#5B6B85]">
            No special new words flagged for this segment. Tap any sentence to read and listen!
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Compact Header & Reading Mode Bar */}
      <section className="sh-card space-y-3 border-2 border-[#B9D5F7] bg-gradient-to-r from-[#F4F9FF] via-white to-[#FFFBEB] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {lessonData.textbookPartLabel} · {lessonData.unitTitle} · {lessonData.pageRangeLabel}
            </p>
            <h2 className="sh-display text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
              {lessonData.titleEn}
            </h2>
            {lessonData.titleKn && lessonData.titleKn !== lessonData.titleEn && (
              <p className="student-kn text-xs font-bold text-[#5B6B85]">{lessonData.titleKn}</p>
            )}
          </div>

          {/* Mobile / Tablet Drawer Toggles */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <button
              type="button"
              onClick={() => setLeftDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
            >
              <List className="h-3.5 w-3.5" />
              <span>Lessons</span>
            </button>
            <button
              type="button"
              onClick={() => setRightDrawerOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-[#EEF5FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Words</span>
            </button>
          </div>
        </div>

        {/* 4 Reading Mode Selectors */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'complete', label: 'Complete Lesson' },
              {
                id: 'scene',
                label:
                  lessonData.lessonFormat === 'poem'
                    ? 'Stanza by Stanza'
                    : 'Scene by Scene',
              },
              { id: 'paragraph', label: 'Paragraph by Paragraph' },
              { id: 'sentence', label: 'Sentence by Sentence' },
            ] as Array<{ id: SelfLearnReadingMode; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                stopAudio();
                setReadingMode(m.id);
                setShowCompletionCard(false);
                if (m.id === 'paragraph') setParagraphIdx(0);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                readingMode === m.id
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      {/* Main Responsive 3-Panel Reading Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
        {/* LEFT PANEL (Desktop Sticky) */}
        <aside className="hidden rounded-3xl border border-[#D9E6F5] bg-white p-3.5 shadow-xs lg:sticky lg:top-4 lg:col-span-3 lg:block">
          {leftPanelContent}
        </aside>

        {/* CENTRE PANEL: Textbook Content + Audio + Check Your Understanding */}
        <main className="min-w-0 space-y-4 lg:col-span-6">
          {showCompletionCard ? (
            <section className="sh-card space-y-4 border-2 border-[#7BD389] bg-gradient-to-br from-[#F0FDF4] via-white to-[#FFFBEB] p-6 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#047857] text-white shadow-sm">
                <Award className="h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                  Lesson Completed!
                </p>
                <h3 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                  Great reading, {student?.displayName || 'Reader'}!
                </h3>
                <p className="mt-1 text-sm font-bold text-[#334155]">
                  You finished reading <strong>{lessonData.titleEn}</strong>.
                </p>
              </div>
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#D9E6F5] bg-white p-3">
                  <p className="text-[11px] font-bold text-[#5B6B85]">Reading Progress</p>
                  <p className="sh-display text-2xl font-extrabold text-[#047857] tabular-nums">
                    {completedCount}/{lessonData.segments.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#D9E6F5] bg-white p-3">
                  <p className="text-[11px] font-bold text-[#5B6B85]">Check Understanding</p>
                  <p className="sh-display text-2xl font-extrabold text-[#0B3C7D] tabular-nums">
                    {totalCheckCorrect}/{totalCheckAnswered || lessonData.totalQuestions}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReadAgain}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-xs font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Read Lesson Again</span>
                </button>
              </div>
            </section>
          ) : currentSegment ? (
            <>
              {/* Audio Playback Control Bar */}
              <section className="rounded-2xl border border-[#B9D5F7] bg-[#EEF5FF] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {audioState === 'playing' ? (
                      <button
                        type="button"
                        onClick={handlePause}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
                      >
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handlePlayCurrentScope}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                      >
                        {audioState === 'paused' ? (
                          <Play className="h-3.5 w-3.5" />
                        ) : (
                          <Headphones className="h-3.5 w-3.5" />
                        )}
                        <span>{audioState === 'paused' ? 'Resume' : 'Listen'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-white px-2.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                      title="Replay"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Replay</span>
                    </button>
                    <button
                      type="button"
                      disabled={activeSentenceGlobalIdx <= 0}
                      onClick={() => handleStepSentence(-1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#B9D5F7] bg-white text-[#0B3C7D] disabled:opacity-35 cursor-pointer"
                      title="Previous sentence"
                      aria-label="Previous sentence"
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={activeSentenceGlobalIdx >= lessonData.allSentences.length - 1}
                      onClick={() => handleStepSentence(1)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#B9D5F7] bg-white text-[#0B3C7D] disabled:opacity-35 cursor-pointer"
                      title="Next sentence"
                      aria-label="Next sentence"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Speed selector */}
                  <div className="inline-flex rounded-xl border border-[#B9D5F7] bg-white p-0.5">
                    {SPEED_OPTIONS.map((sp) => (
                      <button
                        key={sp.rate}
                        type="button"
                        onClick={() => {
                          setAudioRate(sp.rate);
                          if (audioState === 'playing' && playbackMode === 'single' && currentSentence) {
                            playSentenceQueue([currentSentence], 0, 'single');
                          }
                        }}
                        className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                          audioRate === sp.rate
                            ? 'bg-[#0B3C7D] text-white'
                            : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
                        }`}
                      >
                        {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {/* Original Textbook Content Card */}
              <section className="sh-card space-y-4 border-2 border-[#D9E6F5] bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-lg bg-[#EEF5FF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {formatSegmentBadge(currentSegment.segmentType)} {segmentIdx + 1} of{' '}
                      {lessonData.segments.length} · Page {currentSegment.sourcePage}
                    </span>
                    <h3 className="sh-display mt-1 text-lg font-extrabold text-[#0B3C7D] sm:text-xl">
                      {currentSegment.title}
                    </h3>
                  </div>

                  {lessonData.pdfUrl && currentSegment.pdfPageNumber && (
                    <button
                      type="button"
                      onClick={() => setShowPdfPage((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        showPdfPage
                          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                      }`}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>{showPdfPage ? 'Show Illustration' : `Textbook p.${currentSegment.sourcePage}`}</span>
                    </button>
                  )}
                </div>

                {/* Illustration or Original NCERT PDF Page */}
                {readingMode !== 'complete' && (
                  <div className="overflow-hidden rounded-2xl border border-[#D9E6F5] bg-[#FFFDF7]">
                    {showPdfPage && lessonData.pdfUrl && currentSegment.pdfPageNumber ? (
                      <div className="max-h-[420px] overflow-y-auto bg-white">
                        <PdfPagePreview
                          pdfUrl={lessonData.pdfUrl}
                          pageNumber={currentSegment.pdfPageNumber}
                          alt={`${lessonData.titleEn} page ${currentSegment.sourcePage}`}
                          maxWidth={680}
                          className="w-full"
                        />
                      </div>
                    ) : currentSegment.imageUrl || (currentSegment.slides && currentSegment.slides.length > 0) ? (
                      (() => {
                        const segSlides = currentSegment.slides || [];
                        const safeSlideIdx =
                          segSlides.length > 0
                            ? Math.min(Math.max(0, slideIdx), segSlides.length - 1)
                            : 0;
                        const activeSegSlide = segSlides[safeSlideIdx];
                        const displayUrl =
                          activeSegSlide?.imageUrl ||
                          (currentSentence && currentSentence.segmentIdx === segmentIdx
                            ? matchImageToLine(
                                currentSegment.id,
                                currentSentence.text,
                                currentSegment.imageUrl || ''
                              )
                            : currentSegment.imageUrl || '');
                        const displayCaption =
                          activeSegSlide?.caption ||
                          currentSegment.imageCaption ||
                          currentSegment.title;
                        return (
                          <div className="bg-[#F8FBFF]">
                            <SafeImage
                              src={displayUrl}
                              alt={displayCaption}
                              className="max-h-[300px] w-full object-contain bg-[#F8FBFF]"
                            />
                            {segSlides.length > 1 && (
                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] bg-white px-3 py-2">
                                <p className="truncate text-[11px] font-bold text-[#1B5FB0]">
                                  {displayCaption}
                                </p>
                                <div className="flex shrink-0 items-center gap-1">
                                  {segSlides.map((sl, i) => (
                                    <button
                                      key={`${sl.imageUrl}-${i}`}
                                      type="button"
                                      onClick={() => setSlideIdx(i)}
                                      className={`rounded-lg px-2 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
                                        i === safeSlideIdx
                                          ? 'bg-[#0B3C7D] text-[#FFC93C]'
                                          : 'border border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                                      }`}
                                      title={sl.title}
                                    >
                                      {i + 1}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()
                    ) : lessonData.pdfUrl && currentSegment.pdfPageNumber ? (
                      <div className="max-h-[380px] overflow-y-auto bg-white">
                        <PdfPagePreview
                          pdfUrl={lessonData.pdfUrl}
                          pageNumber={currentSegment.pdfPageNumber}
                          alt={`${lessonData.titleEn} page ${currentSegment.sourcePage}`}
                          maxWidth={680}
                          className="w-full"
                        />
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Flag Unreadable/Missing Page Text */}
                {currentSegment.needsReview && (
                  <div className="flex items-start gap-2 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs font-bold text-[#92400E]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Textbook text on Page {currentSegment.sourcePage} is flagged for teacher review.
                      Use the original PDF button above to view the textbook page.
                    </span>
                  </div>
                )}

                {/* Text Content by Reading Mode */}
                {readingMode === 'complete' ? (
                  <div className="space-y-5">
                    {lessonData.segments.map((seg) => (
                      <div
                        key={seg.id}
                        className="space-y-2.5 rounded-2xl border border-[#E6EFF9] bg-[#F8FBFF] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-extrabold text-[#1B5FB0]">
                            {seg.title} · p.{seg.sourcePage}
                          </p>
                          {readState.completedSegmentIds.includes(seg.id) && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-extrabold text-[#166534]">
                              <CheckCircle2 className="h-3 w-3" /> Read
                            </span>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          {seg.sentences.map((sent) =>
                            renderSentenceLine(sent, seg.contextualWords)
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : readingMode === 'sentence' && currentSentence ? (
                  <div className="space-y-3 rounded-2xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 sm:p-5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      Sentence {activeSentenceGlobalIdx + 1} of {lessonData.allSentences.length}
                    </p>
                    {renderSentenceLine(currentSentence, currentSegment.contextualWords, true)}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        disabled={activeSentenceGlobalIdx <= 0}
                        onClick={() => handleStepSentence(-1)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" /> Prev Sentence
                      </button>
                      <button
                        type="button"
                        disabled={activeSentenceGlobalIdx >= lessonData.allSentences.length - 1}
                        onClick={() => handleStepSentence(1)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-[#FFC93C] disabled:opacity-35 cursor-pointer"
                      >
                        Next Sentence <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : readingMode === 'paragraph' ? (
                  <div className="space-y-3">
                    {currentSegment.paragraphs.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        {currentSegment.paragraphs.map((p, i) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              stopAudio();
                              setParagraphIdx(i);
                              if (p.lines[0]) setActiveSentenceGlobalIdx(p.lines[0].globalIdx);
                            }}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                              i === paragraphIdx
                                ? 'bg-[#0B3C7D] text-white'
                                : 'border border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                            }`}
                          >
                            {lessonData.lessonFormat === 'poem' ? `Stanza ${i + 1}` : `Para ${i + 1}`}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="space-y-1.5 rounded-2xl border border-[#E6EFF9] bg-[#F8FBFF] p-3">
                      {(
                        currentSegment.paragraphs[paragraphIdx]?.lines ||
                        currentSegment.sentences
                      ).map((sent) => renderSentenceLine(sent, currentSegment.contextualWords))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 rounded-2xl border border-[#E6EFF9] bg-[#F8FBFF] p-3">
                    {currentSegment.sentences.map((sent) =>
                      renderSentenceLine(sent, currentSegment.contextualWords)
                    )}
                  </div>
                )}

                {/* Simple Meaning & Kannada Help (Optional Collapsible) */}
                {(currentSegment.simpleExplanation || currentSegment.kannadaSupport) && (
                  <div className="space-y-2 border-t border-[#E6EFF9] pt-3">
                    <button
                      type="button"
                      onClick={() => setShowMeaningHelp((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>
                        {showMeaningHelp
                          ? 'Hide Simple Meaning & ಕನ್ನಡ'
                          : 'Understand This Part (Simple English + ಕನ್ನಡ)'}
                      </span>
                    </button>
                    {showMeaningHelp && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {currentSegment.simpleExplanation && (
                          <div className="rounded-xl bg-[#EEF5FF] p-3 text-xs font-bold text-[#0B3C7D]">
                            {currentSegment.simpleExplanation}
                          </div>
                        )}
                        {currentSegment.kannadaSupport && (
                          <div className="student-kn rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs font-bold text-[#065F46]">
                            {currentSegment.kannadaSupport}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* Small Informal CHECK YOUR UNDERSTANDING Section */}
              {currentSegment.checkQuestions.length > 0 && (
                <section className="sh-card space-y-3 border-2 border-[#FDE68A] bg-[#FFFDF7] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                        Check Your Understanding
                      </p>
                      <p className="text-xs font-bold text-[#78350F]">
                        {currentSegment.checkQuestions.length} quick{' '}
                        {currentSegment.checkQuestions.length === 1 ? 'question' : 'questions'} from
                        what you just read
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {currentSegment.checkQuestions.map((q, qi) => {
                      const fb = feedback[q.id];
                      const val = answers[q.id] || '';
                      return (
                        <div
                          key={q.id}
                          className="space-y-2 rounded-2xl border border-[#E6EFF9] bg-white p-3.5"
                        >
                          <p className="text-sm font-extrabold text-[#0B3C7D]">
                            {qi + 1}. {q.prompt}
                          </p>
                          {q.promptKn && (
                            <p className="student-kn text-xs font-bold text-[#5B6B85]">
                              {q.promptKn}
                            </p>
                          )}

                          {q.format === 'one_word' ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={val}
                                onChange={(e) =>
                                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                                }
                                placeholder="Type one word..."
                                className="w-44 rounded-xl border-2 border-[#D9E6F5] px-3 py-1.5 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleCheckAnswer(currentSegment, q, val)}
                                className="rounded-xl bg-[#0B3C7D] px-3.5 py-1.5 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
                              >
                                Check
                              </button>
                            </div>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {(q.options || []).map((opt) => {
                                const picked = val === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => handleCheckAnswer(currentSegment, q, opt)}
                                    className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                                      picked
                                        ? fb?.correct
                                          ? 'border-[#047857] bg-[#DCFCE7] text-[#14532D]'
                                          : 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                                        : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {fb && (
                            <div
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                                fb.correct
                                  ? 'bg-[#DCFCE7] text-[#14532D]'
                                  : 'bg-[#FEF2F2] text-[#991B1B]'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <p className="font-extrabold">{fb.message}</p>
                                <p>{fb.explanation}</p>
                                {fb.explanationKn && (
                                  <p className="student-kn opacity-90">{fb.explanationKn}</p>
                                )}
                              </div>
                              {!fb.correct && (
                                <button
                                  type="button"
                                  onClick={() => handleTryAgainQuestion(q.id)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#991B1B] shadow-xs cursor-pointer"
                                >
                                  <RotateCcw className="h-3 w-3" /> Try Again
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Segment Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-white px-4 py-3">
                <button
                  type="button"
                  disabled={segmentIdx <= 0}
                  onClick={() => handleSelectSegment(Math.max(0, segmentIdx - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
                  {segmentIdx + 1} / {lessonData.segments.length}
                </span>
                <button
                  type="button"
                  onClick={handleMarkSegmentCompleteAndNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#065F46] cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {segmentIdx < lessonData.segments.length - 1
                      ? 'Done Reading · Next'
                      : 'Finish Lesson'}
                  </span>
                </button>
              </div>
            </>
          ) : null}
        </main>

        {/* RIGHT PANEL (Desktop Sticky): Contextual Word Meanings */}
        <aside className="hidden rounded-3xl border border-[#D9E6F5] bg-white p-3.5 shadow-xs lg:sticky lg:top-4 lg:col-span-3 lg:block">
          {rightPanelContent}
        </aside>
      </div>

      {/* Mobile Left Drawer */}
      {leftDrawerOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/50 backdrop-blur-xs lg:hidden">
          <div className="flex h-full w-80 max-w-[85vw] flex-col bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#D9E6F5] pb-2">
              <p className="sh-display text-sm font-extrabold text-[#0B3C7D]">Lessons &amp; Segments</p>
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(false)}
                className="rounded-lg bg-[#EEF5FF] p-1.5 text-[#0B3C7D] cursor-pointer"
                aria-label="Close lessons panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{leftPanelContent}</div>
          </div>
          <button
            type="button"
            className="flex-1 cursor-pointer"
            onClick={() => setLeftDrawerOpen(false)}
            aria-label="Close backdrop"
          />
        </div>
      )}

      {/* Mobile Right Drawer */}
      {rightDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs lg:hidden">
          <button
            type="button"
            className="flex-1 cursor-pointer"
            onClick={() => setRightDrawerOpen(false)}
            aria-label="Close backdrop"
          />
          <div className="flex h-full w-80 max-w-[85vw] flex-col bg-white p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#D9E6F5] pb-2">
              <p className="sh-display text-sm font-extrabold text-[#0B3C7D]">Word Meanings</p>
              <button
                type="button"
                onClick={() => setRightDrawerOpen(false)}
                className="rounded-lg bg-[#EEF5FF] p-1.5 text-[#0B3C7D] cursor-pointer"
                aria-label="Close word meanings panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{rightPanelContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}
