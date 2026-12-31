import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  LayoutGrid,
  Maximize2,
  MessageSquare,
  Pause,
  PenTool,
  Play,
  Presentation,
  RotateCcw,
  Settings2,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import {
  FIVE_E_STAGES,
  TOTAL_PERIOD_MINUTES,
  type FiveEStageId,
} from '../../data/twoLittleHands5EPlanData';
import { SafeImage } from '../SafeImage';
import { PdfPagePreview } from './PdfPagePreview';
import {
  BigBookTracingCanvas,
  BigBookTracingToolbar,
  isWritingTracingSlide,
  TRACING_BRUSH_SIZES,
  TRACING_COLORS,
  type TracingStroke,
} from './BigBookTracingOverlay';
import {
  speakEnglishText,
  stopEnglishSpeech,
  TlhAudioControls,
  TlhAudioStatusBanner,
  TlhExplanationAudioBtn,
  TlhVoiceSettingsPanel,
  unlockTlhAudio,
  useTlhVoicePrefs,
} from './tlh/TlhAudioControls';
import { TlhInteractiveReader } from './tlh/TlhInteractiveReader';
import { ExploreConceptActivity } from './ExploreConceptActivity';
import { WarmUpMindsetActivity } from './WarmUpMindsetActivity';
import { DualTeacherScriptCard } from './DualTeacherScriptCard';
import { E5EvaluationPanel } from './E5EvaluationPanel';
import {
  FullscreenTeachPointsModal,
  type TeachPointsCustomActivity,
  type TeachPointsSessionData,
} from './FullscreenTeachPointsModal';
import { ensureMinE5Questions } from '../../utils/ensureE5Questions';
import {
  buildDualStageScripts,
  EXPLORE_MODE_LABELS,
  type SessionThemeMeta,
} from '../../utils/sessionThemeHelper';

const PERIOD_SECONDS = TOTAL_PERIOD_MINUTES * 60;

export interface SharedBigBookCollageItem {
  imageUrl: string;
  caption: string;
  emoji?: string;
}

export interface SharedTeachingStep {
  id: string;
  stepNumber: number;
  label: string;
  englishContent: string;
  action: string;
  audioText: string;
  explainScriptEn?: string;
  teacherInstructionKn?: string;
  emoji?: string;
  slideId?: string;
  preferredPdfPage?: number;
  autoOpenBrush?: boolean;
}

export interface SharedBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn?: string;
  teacherScriptEn?: string;
  pdfPage?: number;
  imageUrl?: string;
  collageImages?: SharedBigBookCollageItem[];
  emoji?: string;
  isOriginalPdf?: boolean;
}

export interface SharedListenItem {
  label: string;
  text: string;
}

export interface SharedCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no' | 'oral_action' | 'short_oral';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface SharedSessionItem {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  durationMinutes?: number;
  contentMode: 'poem' | 'story' | 'lesson' | 'language';
  coverImageUrl: string;
  coverAlt?: string;
  keyWords: string[];
  objectives?: string[];
  materialsNeeded?: string[];
  readingLines: string[];
  teachingSteps: SharedTeachingStep[];
  bigBookSlides: SharedBigBookSlide[];
  checkQuestions: SharedCheckQuestion[];
  listenItems?: SharedListenItem[];
  revisionSummary: string;
  revisionSummaryKn: string;
  accentColor?: string;
  exploreConceptImageUrl?: string;
  stageFocusKn?: Partial<Record<FiveEStageId, string>>;
  stageFocusHi?: Partial<Record<FiveEStageId, string>>;
  contentModeLabel?: string;
  activityTitle?: string;
  activityInstructions?: string;
}

interface Unit1Style5EShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  chapterTitle: string;
  pdfUrl?: string;
  storageKey: string;
  sessions: SharedSessionItem[];
  getTheme: (session: SharedSessionItem) => SessionThemeMeta;
  renderElaborateActivity: (
    session: SharedSessionItem,
    onAttempt?: (ok: boolean) => void
  ) => React.ReactNode;
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
  /** Enable interactive brush/colour tracing overlay on PDF Big Book pages (Class 1 English only). */
  enableBigBookTracing?: boolean;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function findMatchingSlideIdx(
  stepText: string,
  slides: SharedBigBookSlide[],
  fallbackIdx: number,
  preferredSlideId?: string
): number {
  if (slides.length <= 1) return 0;
  if (preferredSlideId) {
    const exact = slides.findIndex((sl) => sl.id === preferredSlideId);
    if (exact >= 0) return exact;
  }
  const words = stepText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  let bestIdx = Math.min(Math.max(0, fallbackIdx), slides.length - 1);
  let bestScore = -1;
  slides.forEach((sl, idx) => {
    const hay = `${sl.title} ${sl.word || ''} ${sl.sentence}`.toLowerCase();
    let score = 0;
    words.forEach((w) => {
      if (hay.includes(w)) score += 1;
    });
    // Slightly prefer illustrated Big Book slides over static PDF pages on ties
    const hasIllustration =
      !sl.isOriginalPdf && Boolean(sl.imageUrl || (sl.collageImages && sl.collageImages.length > 0));
    const weighted = score + (hasIllustration ? 0.25 : 0);
    if (weighted > bestScore) {
      bestScore = weighted;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

function getStepExplainEnglishScript(step: SharedTeachingStep): string {
  const line = step.englishContent.trim();
  const spokenLine = line.replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ');
  const action = step.action.trim();
  const core = step.explainScriptEn?.trim()
    ? step.explainScriptEn.trim()
    : `Look at the picture. Listen to me: "${spokenLine}".`;
  return action
    ? `${core} Do this action: ${action} Now read the textbook line with me: "${spokenLine}"!`
    : `${core} Now read the textbook line with me: "${spokenLine}"!`;
}

function TeacherEnglishScriptCard({
  label = 'Teacher Script (Simple English)',
  text,
  compact = false,
}: {
  label?: string;
  text: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#B9D5F7] bg-[#EEF5FF] ${
        compact ? 'px-3 py-2' : 'px-3.5 py-2.5'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
            <MessageSquare className="h-3 w-3 shrink-0" />
            <span>{label}</span>
          </p>
          <p
            className={`font-bold leading-relaxed text-[#0B3C7D] ${
              compact ? 'text-[11px]' : 'text-xs'
            }`}
          >
            &ldquo;{text}&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            unlockTlhAudio();
            speakEnglishText(text, 0.88);
          }}
          title="Listen to Teacher Script"
          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#B9D5F7] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Say</span>
        </button>
      </div>
    </div>
  );
}

interface SessionProgressStats {
  correctCount: number;
  incorrectCount: number;
  attempts: number;
  needsRevision: boolean;
}

export function Unit1Style5EShell({
  eyebrow,
  title,
  subtitle,
  chapterTitle,
  pdfUrl,
  storageKey,
  sessions,
  getTheme,
  renderElaborateActivity,
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel = 'Continue to Vocabulary Zone',
  enableBigBookTracing = false,
}: Unit1Style5EShellProps) {
  const [prefs, setPrefs] = useTlhVoicePrefs();
  const [viewMode, setViewMode] = useState<'dashboard' | 'teaching'>('dashboard');
  const [focusMode, setFocusMode] = useState(true);
  const [controlsExpanded, setControlsExpanded] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeE, setActiveE] = useState<FiveEStageId>('engage');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [bigBookOpen, setBigBookOpen] = useState(false);
  const [teachPointsOpen, setTeachPointsOpen] = useState(false);
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [showExplanations, setShowExplanations] = useState(true);

  // Interactive brush/colour tracing state over Big Book textbook PDF pages (shared inline <-> fullscreen)
  const [tracingStrokesByKey, setTracingStrokesByKey] = useState<Record<string, TracingStroke[]>>({});
  const [tracingOpenOverrides, setTracingOpenOverrides] = useState<Record<string, boolean>>({});
  const [tracingMode, setTracingMode] = useState<'draw' | 'scroll'>('draw');
  const [tracingColor, setTracingColor] = useState<string>(TRACING_COLORS[0].value);
  const [tracingWidthRatio, setTracingWidthRatio] = useState<number>(TRACING_BRUSH_SIZES[1].widthRatio);
  const [tracingEraser, setTracingEraser] = useState<boolean>(false);
  const [showModelTextbookPdf, setShowModelTextbookPdf] = useState<boolean>(false);
  const [showBigBookPdfMode, setShowBigBookPdfMode] = useState<boolean>(false);
  const [modelPdfIdx, setModelPdfIdx] = useState<number>(0);

  const [stageSubStep, setStageSubStep] = useState<Record<string, number>>({});
  const [completedStages, setCompletedStages] = useState<Record<string, boolean>>({});
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [statsMap, setStatsMap] = useState<Record<string, SessionProgressStats>>({});

  // Live 40-minute timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Word highlights
  const [readingHighlightIdx, setReadingHighlightIdx] = useState(-1);
  const [stepHighlightIdx, setStepHighlightIdx] = useState(-1);

  const scene = sessions[Math.min(sceneIdx, Math.max(0, sessions.length - 1))] || sessions[0];
  const sessionStats: SessionProgressStats = statsMap[scene?.id || ''] || {
    correctCount: 0,
    incorrectCount: 0,
    attempts: 0,
    needsRevision: false,
  };

  const sessionTheme = useMemo(
    () => (scene ? getTheme(scene) : null),
    [scene, getTheme]
  );

  const evalQuestions = useMemo(
    () =>
      scene
        ? ensureMinE5Questions(
            scene.checkQuestions.map((q) => ({
              ...q,
              format: q.format === 'short_oral' ? 'oral_action' : q.format,
            })),
            {
              id: scene.id,
              title: scene.title,
              keyWords: scene.keyWords,
              importantSentences: scene.readingLines,
              teachingSteps: scene.teachingSteps,
              bigBookSlides: scene.bigBookSlides,
            },
            5,
            7
          )
        : [],
    [scene]
  );

  const effectiveAudioMode: 'poem' | 'lesson' =
    scene?.contentMode === 'poem' ? 'poem' : 'lesson';

  const dualScripts = useMemo(
    () =>
      scene && sessionTheme
        ? buildDualStageScripts(activeE, {
            sessionTitle: scene.title,
            themePhrase: sessionTheme.themePhrase,
            themePhraseKn: sessionTheme.themePhraseKn,
            isFirstSession: sessionTheme.isFirstSession,
            warmUpMindset: sessionTheme.warmUpMindset,
            exploreMode: sessionTheme.exploreMode,
            contentMode: scene.contentMode === 'poem' ? 'poem' : 'lesson',
            keyWords: scene.keyWords,
          })
        : null,
    [activeE, scene, sessionTheme]
  );

  const exploreDualScripts = useMemo(
    () =>
      scene && sessionTheme
        ? buildDualStageScripts('explore', {
            sessionTitle: scene.title,
            themePhrase: sessionTheme.themePhrase,
            themePhraseKn: sessionTheme.themePhraseKn,
            isFirstSession: sessionTheme.isFirstSession,
            warmUpMindset: sessionTheme.warmUpMindset,
            exploreMode: sessionTheme.exploreMode,
            contentMode: scene.contentMode === 'poem' ? 'poem' : 'lesson',
            keyWords: scene.keyWords,
          })
        : null,
    [scene, sessionTheme]
  );

  useEffect(() => {
    if (viewMode === 'teaching') {
      setFocusMode(true);
      setControlsExpanded(false);
    }
  }, [viewMode]);

  useEffect(() => {
    onTeachingFocusChange?.(viewMode === 'teaching' && focusMode);
    return () => {
      onTeachingFocusChange?.(false);
    };
  }, [viewMode, focusMode, onTeachingFocusChange]);

  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  useEffect(() => {
    if (!scene) return;
    stopEnglishSpeech();
    setActiveE('engage');
    setGalleryIdx(0);
    setStepIdx(0);
    setBigBookOpen(false);
    setReadingHighlightIdx(-1);
    setStepHighlightIdx(-1);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setModelPdfIdx(0);
    setShowBigBookPdfMode(false);
    const hasTracingPdf =
      enableBigBookTracing &&
      scene.bigBookSlides.some(
        (sl) =>
          sl.isOriginalPdf &&
          Boolean(sl.pdfPage) &&
          isWritingTracingSlide(sl.title, scene.title, sl.word)
      );
    setShowModelTextbookPdf(hasTracingPdf);
  }, [scene?.id, enableBigBookTracing]);

  // Ensure Big Book modal closes if teacher leaves E3 Explain;
  // when entering E3 Explain, sync the Big Book to the current teaching line's matched illustrated slide.
  useEffect(() => {
    if (activeE !== 'explain') {
      if (bigBookOpen) setBigBookOpen(false);
      return;
    }
    if (!scene || scene.bigBookSlides.length === 0) return;
    setShowBigBookPdfMode(false);
    const illu = scene.bigBookSlides.filter(
      (sl) =>
        !sl.isOriginalPdf &&
        Boolean(sl.imageUrl || (sl.collageImages && sl.collageImages.length > 0))
    );
    const targetSlides = illu.length > 0 ? illu : scene.bigBookSlides;
    const step =
      scene.teachingSteps[Math.min(Math.max(0, stepIdx), Math.max(0, scene.teachingSteps.length - 1))];
    if (step) {
      const pdfList = scene.bigBookSlides.filter((sl) => sl.isOriginalPdf && sl.pdfPage && pdfUrl);
      const shouldAutoPdf =
        Boolean(step.preferredPdfPage) ||
        Boolean(step.autoOpenBrush) ||
        /circle\s+the\s+words?.*in\s+the\s+poem|encircle.*words?.*['"]?p['"]?/i.test(step.englishContent);
      if (shouldAutoPdf && pdfList.length > 0) {
        const targetPdfIdx = step.preferredPdfPage
          ? pdfList.findIndex((sl) => sl.pdfPage === step.preferredPdfPage)
          : 0;
        const resolvedPdfIdx = targetPdfIdx >= 0 ? targetPdfIdx : 0;
        const targetPdfSlide = pdfList[resolvedPdfIdx];
        setModelPdfIdx(resolvedPdfIdx);
        setShowBigBookPdfMode(true);
        if (targetPdfSlide) {
          setTracingOpenOverrides((prev) => ({
            ...prev,
            [`${scene.id}:${targetPdfSlide.id}`]: true,
          }));
          setTracingMode('draw');
        }
      } else {
        setShowBigBookPdfMode(false);
        setGalleryIdx(
          findMatchingSlideIdx(
            `${step.label} ${step.englishContent}`,
            targetSlides,
            stepIdx,
            step.slideId
          )
        );
      }
    }
  }, [activeE, scene?.id]);

  if (!scene || !sessionTheme || !dualScripts || !exploreDualScripts) return null;

  const activeEMeta = FIVE_E_STAGES.find((s) => s.id === activeE) || FIVE_E_STAGES[0];
  const activeEIndex = FIVE_E_STAGES.findIndex((s) => s.id === activeE);
  const modeKey = `${scene.id}:${activeE}`;
  const curSubStep = stageSubStep[modeKey] || 0;
  const setCurSubStep = (idx: number) =>
    setStageSubStep((prev) => ({ ...prev, [modeKey]: idx }));

  const remainingSeconds = Math.max(0, PERIOD_SECONDS - elapsedSeconds);
  const allSlides = scene.bigBookSlides;
  const pdfSlides = allSlides.filter((sl) => sl.isOriginalPdf && sl.pdfPage && pdfUrl);
  const illustratedSlides = allSlides.filter(
    (sl) =>
      !sl.isOriginalPdf &&
      Boolean(sl.imageUrl || (sl.collageImages && sl.collageImages.length > 0))
  );
  // Big Book on the right shows ONLY custom story/scene illustrations when available.
  // Original textbook PDF pages live cleanly inside Step 1 Model Reading on the left.
  const slides = illustratedSlides.length > 0 ? illustratedSlides : allSlides;
  const safeGalleryIdx = Math.min(Math.max(0, galleryIdx), Math.max(0, slides.length - 1));
  const activeSlide = slides[safeGalleryIdx];
  const safeModelPdfIdx = Math.min(Math.max(0, modelPdfIdx), Math.max(0, pdfSlides.length - 1));
  const activeModelPdfSlide = pdfSlides[safeModelPdfIdx];
  const isShowingPdfInBigBook = Boolean(showBigBookPdfMode && pdfSlides.length > 0 && activeModelPdfSlide);
  const activeDisplaySlide = isShowingPdfInBigBook ? activeModelPdfSlide : activeSlide;
  const safeStepIdx = Math.min(Math.max(0, stepIdx), Math.max(0, scene.teachingSteps.length - 1));
  const activeStep = scene.teachingSteps[safeStepIdx];

  const syncBigBookToStep = (st: SharedTeachingStep, idx: number) => {
    const shouldAutoPdf =
      Boolean(st.preferredPdfPage) ||
      Boolean(st.autoOpenBrush) ||
      /circle\s+the\s+words?.*in\s+the\s+poem|encircle.*words?.*['"]?p['"]?/i.test(st.englishContent);
    if (shouldAutoPdf && pdfSlides.length > 0) {
      const targetPdfIdx = st.preferredPdfPage
        ? pdfSlides.findIndex((sl) => sl.pdfPage === st.preferredPdfPage)
        : 0;
      const resolvedPdfIdx = targetPdfIdx >= 0 ? targetPdfIdx : 0;
      const targetPdfSlide = pdfSlides[resolvedPdfIdx];
      setModelPdfIdx(resolvedPdfIdx);
      setShowBigBookPdfMode(true);
      if (targetPdfSlide) {
        setTracingOpenOverrides((prev) => ({
          ...prev,
          [`${scene.id}:${targetPdfSlide.id}`]: true,
        }));
        setTracingMode('draw');
      }
      return;
    }
    setShowBigBookPdfMode(false);
    setGalleryIdx(
      findMatchingSlideIdx(`${st.label} ${st.englishContent}`, slides, idx, st.slideId)
    );
  };

  const objectives =
    scene.objectives && scene.objectives.length > 0
      ? scene.objectives
      : [
          `Understand and enjoy "${scene.title}" (${scene.pagesLabel}).`,
          scene.keyWords.length > 0
            ? `Recognise and say key words: ${scene.keyWords.slice(0, 4).join(', ')}.`
            : `Speak key words from "${scene.title}" clearly.`,
          'Participate happily in warm-up, reading, and classroom activity.',
        ];

  const readingLines =
    scene.readingLines.length > 0
      ? scene.readingLines
      : scene.teachingSteps.map((st) => st.englishContent);
  const fullReadingText = readingLines.join(' ');

  const listenItems: SharedListenItem[] =
    scene.listenItems && scene.listenItems.length > 0
      ? scene.listenItems
      : readingLines.slice(0, 6).map((line, idx) => ({
          label: `Practice Line ${idx + 1}`,
          text: line,
        }));

  const defaultFocusKn: Record<FiveEStageId, string> = {
    engage: `ಮಕ್ಕಳ ಗಮನ ಸೆಳೆಯಿರಿ: "${scene.title}" ಪಾಠದ ಚಟುವಟಿಕೆಯೊಂದಿಗೆ ಸಿದ್ಧಪಡಿಸಿ (5 ನಿಮಿಷ).`,
    explore: `ಚಿತ್ರ ಮತ್ತು ಸುಳಿವುಗಳ ಮೂಲಕ "${sessionTheme.themePhraseKn}" ಕಲ್ಪನೆಗೆ ಮಕ್ಕಳನ್ನು ಕರೆತನ್ನಿ (8 ನಿಮಿಷ).`,
    explain: `ಬಿಗ್ ಬುಕ್ ತೋರಿಸುತ್ತಾ ಪ್ರತಿಯೊಂದು ಸಾಲನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ/ಹಾಡಿ ಅಭಿನಯದೊಂದಿಗೆ ವಿವರಿಸಿ (12 ನಿಮಿಷ).`,
    elaborate: `ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆ ಮತ್ತು ಜೋಡಿ ಅಭ್ಯಾಸದಲ್ಲಿ "${scene.title}" ಕಲಿಕೆಯನ್ನು ಗಟ್ಟಿಮಾಡಿ (10 ನಿಮಿಷ).`,
    evaluate: `ಸರಳ ಪ್ರಶ್ನೆಗಳ ಮೂಲಕ ಇಂದಿನ ಕಲಿಕೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಮಕ್ಕಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸಿ (5 ನಿಮಿಷ).`,
  };
  const stageFocusKn = scene.stageFocusKn?.[activeE] || defaultFocusKn[activeE];
  const stageFocusHi = scene.stageFocusHi?.[activeE] || stageFocusKn;
  const activeExplanation = prefs.explanationLang === 'hi' ? stageFocusHi : stageFocusKn;

  const markSessionComplete = (id: string) => {
    setCompletedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const recordAttempt = (ok: boolean) => {
    setStatsMap((prev) => {
      const cur = prev[scene.id] || {
        correctCount: 0,
        incorrectCount: 0,
        attempts: 0,
        needsRevision: false,
      };
      return {
        ...prev,
        [scene.id]: {
          ...cur,
          attempts: cur.attempts + 1,
          correctCount: ok ? cur.correctCount + 1 : cur.correctCount,
          incorrectCount: ok ? cur.incorrectCount : cur.incorrectCount + 1,
        },
      };
    });
  };

  const completeCurrentStageAndNext = () => {
    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
    if (activeEIndex < FIVE_E_STAGES.length - 1) {
      const nextId = FIVE_E_STAGES[activeEIndex + 1].id;
      setActiveE(nextId);
      setStageSubStep((prev) => ({ ...prev, [`${scene.id}:${nextId}`]: 0 }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openSession = (idx: number) => {
    stopEnglishSpeech();
    const target = sessions[idx];
    setSceneIdx(idx);
    setActiveE('engage');
    if (target) {
      setStageSubStep((prev) => ({ ...prev, [`${target.id}:engage`]: 0 }));
    }
    setViewMode('teaching');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSlideVisual = (sl: SharedBigBookSlide, tall = false) => {
    if (sl.collageImages && sl.collageImages.length >= 2) {
      const items = sl.collageImages.slice(0, 6);
      const gridCols =
        items.length === 2
          ? tall
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1'
          : items.length === 3
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-2';
      return (
        <div
          className={`grid gap-2 rounded-2xl border border-[#D9E6F5] bg-[#EEF5FF] p-2 ${gridCols} ${
            tall ? 'max-h-[68vh] overflow-y-auto' : ''
          }`}
        >
          {items.map((item, idx) => (
            <figure
              key={`${sl.id}-col-${idx}`}
              className={`overflow-hidden rounded-xl border border-[#D9E6F5] bg-white shadow-xs ${
                items.length === 3 && idx === 0 ? 'sm:col-span-2' : ''
              }`}
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.caption}
                className={`w-full ${
                  tall
                    ? items.length === 3 && idx === 0
                      ? 'max-h-[44vh] bg-[#FFFDF7] object-contain'
                      : 'aspect-[4/3] object-cover'
                    : items.length === 3 && idx === 0
                      ? 'aspect-[4/3] bg-[#FFFDF7] object-contain'
                      : 'aspect-[4/3] object-cover'
                }`}
              />
              <figcaption className="flex items-center gap-1.5 bg-[#FFFDF7] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D]">
                <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0B3C7D] text-[10px] text-[#FFC93C]">
                  {idx + 1}
                </span>
                <span className="leading-snug">
                  {item.emoji ? `${item.emoji} ` : ''}
                  {item.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    }
    if (sl.isOriginalPdf && sl.pdfPage && pdfUrl) {
      const slideKey = `${scene.id}:${sl.id}`;
      const isWriting = enableBigBookTracing && isWritingTracingSlide(sl.title, scene.title, sl.word);
      const tracingEnabled = tracingOpenOverrides[slideKey] ?? isWriting;
      const strokes = tracingStrokesByKey[slideKey] || [];
      const updateStrokes = (next: TracingStroke[]) =>
        setTracingStrokesByKey((prev) => ({ ...prev, [slideKey]: next }));

      return (
        <div className="space-y-2">
          {tracingEnabled && (
            <BigBookTracingToolbar
              mode={tracingMode}
              onModeChange={setTracingMode}
              color={tracingColor}
              onColorChange={setTracingColor}
              widthRatio={tracingWidthRatio}
              onWidthChange={setTracingWidthRatio}
              eraser={tracingEraser}
              onEraserToggle={() => setTracingEraser((v) => !v)}
              canUndo={strokes.length > 0}
              onUndo={() => updateStrokes(strokes.slice(0, -1))}
              canClear={strokes.length > 0}
              onClear={() => updateStrokes([])}
            />
          )}
          <div
            className={`${
              tall ? (tracingEnabled ? 'max-h-[62vh]' : 'max-h-[68vh]') : 'max-h-[420px]'
            } overflow-y-auto overflow-x-hidden rounded-2xl border border-[#D9E6F5] bg-white`}
          >
            <PdfPagePreview
              pdfUrl={pdfUrl}
              pageNumber={sl.pdfPage}
              alt={sl.title}
              fallbackImageUrl={scene.coverImageUrl}
              maxWidth={tall ? 920 : 560}
              className="h-full w-full"
              overlay={
                tracingEnabled || strokes.length > 0 ? (
                  <BigBookTracingCanvas
                    strokes={strokes}
                    onStrokesChange={updateStrokes}
                    active={tracingEnabled && tracingMode === 'draw'}
                    color={tracingColor}
                    widthRatio={tracingWidthRatio}
                    eraser={tracingEraser}
                  />
                ) : null
              }
            />
          </div>
        </div>
      );
    }
    if (sl.imageUrl) {
      return (
        <div className="overflow-hidden rounded-2xl border border-[#D9E6F5] bg-[#FFFDF7]">
          <SafeImage
            src={sl.imageUrl}
            alt={sl.title}
            className={`w-full object-contain ${tall ? 'max-h-[64vh]' : 'aspect-[4/3]'}`}
          />
        </div>
      );
    }
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-6 text-center">
        <span className="text-7xl">{sl.emoji || '📘'}</span>
        {sl.word && <p className="mt-2 text-base font-extrabold text-[#0B3C7D]">{sl.word}</p>}
      </div>
    );
  };

  const renderFullscreenTeachPointsModal = () => {
    if (!scene) return null;
    const fsListenItems =
      scene.listenItems && scene.listenItems.length > 0 ? scene.listenItems : [];
    const customActivities: TeachPointsCustomActivity[] = [
      {
        id: `${scene.id}:fs-e1-warmup`,
        stage: 'engage',
        kicker: `E1 Engage · ${sessionTheme.warmUpMindset.badge}`,
        title: sessionTheme.warmUpMindset.title,
        subtitle: 'Do this joyful warm-up activity with the whole class!',
        render: ({ goToStage }) => (
          <WarmUpMindsetActivity
            key={`${scene.id}-fs-warmup`}
            sessionId={scene.id}
            plan={sessionTheme.warmUpMindset}
            onReadyForExplore={() => {
              setCompletedStages((prev) => ({ ...prev, [`${scene.id}:engage`]: true }));
              goToStage('explore');
            }}
          />
        ),
      },
      {
        id: `${scene.id}:fs-e2-explore`,
        stage: 'explore',
        kicker: `E2 Explore · ${EXPLORE_MODE_LABELS[sessionTheme.exploreMode].badge}`,
        title: sessionTheme.isFirstSession
          ? EXPLORE_MODE_LABELS[sessionTheme.exploreMode].headingS1
          : EXPLORE_MODE_LABELS[sessionTheme.exploreMode].headingS2,
        subtitle: 'Interactive discovery activity — solve together with the class!',
        render: ({ goToStage }) => (
          <ExploreConceptActivity
            key={`${scene.id}-fs-explore`}
            sessionId={scene.id}
            sessionTitle={scene.title}
            isFirstSession={sessionTheme.isFirstSession}
            themePhrase={sessionTheme.themePhrase}
            themePhraseKn={sessionTheme.themePhraseKn}
            keyPoints={sessionTheme.keyPoints}
            conceptImageUrl={scene.exploreConceptImageUrl || scene.coverImageUrl}
            conceptImageAlt={`Discover today's concept: ${sessionTheme.themePhrase}`}
            keyWords={scene.keyWords}
            conceptPrompt={sessionTheme.conceptPrompt}
            exploreMode={sessionTheme.exploreMode}
            riddleLines={sessionTheme.riddleLines}
            oddWord={sessionTheme.oddWord}
            memoryPairs={sessionTheme.memoryPairs}
            sortConfig={sessionTheme.sortConfig}
            scrambleConfig={sessionTheme.scrambleConfig}
            interactionScriptEn={exploreDualScripts.interactText}
            interactionScriptKn={exploreDualScripts.interactTextKn}
            explainScriptEn={exploreDualScripts.explainText}
            explainScriptKn={exploreDualScripts.explainTextKn}
            distractorTopics={sessionTheme.distractorThemes}
            onReadyForExplain={() => {
              setCompletedStages((prev) => ({ ...prev, [`${scene.id}:explore`]: true }));
              goToStage('explain');
            }}
          />
        ),
      },
      {
        id: `${scene.id}:fs-e4-activity`,
        stage: 'elaborate',
        kicker: 'E4 Elaborate · Classroom Activity',
        title: scene.activityTitle || `Practice — ${scene.title}`,
        subtitle: scene.activityInstructions || 'Guide children to play, point, act, and speak together!',
        render: () => (
          <div className="space-y-3">
            <DualTeacherScriptCard
              heading="Activity & Pair Practice Script (Simple English + ಕನ್ನಡ)"
              interactText="Watch me first! Take turns with your friend. One speaks, one listens. I will come and help you!"
              interactTextKn="ಮೊದಲು ನನ್ನನ್ನು ನೋಡಿ! ನಿಮ್ಮ ಸ್ನೇಹಿತನ ಜೊತೆ ಸರದಿಯಲ್ಲಿ ಆಡಿ. ಒಬ್ಬರು ಹೇಳಿ, ಒಬ್ಬರು ಕೇಳಿ. ನಾನು ಬಂದು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ!"
              explainText={`Now let us play and practice ${sessionTheme.themePhrase}. Say each English word slowly with a smile!`}
              explainTextKn={`ಈಗ ಆಟದ ಮೂಲಕ ${sessionTheme.themePhraseKn} ಅಭ್ಯಾಸ ಮಾಡೋಣ. ಪ್ರತಿಯೊಂದು ಇಂಗ್ಲಿಷ್ ಪದವನ್ನು ನಗುತ್ತಾ ನಿಧಾನವಾಗಿ ಹೇಳಿ!`}
              compact
            />
            {renderElaborateActivity(scene, recordAttempt)}
          </div>
        ),
      },
      ...(fsListenItems.length > 0
        ? [
            {
              id: `${scene.id}:fs-e4-listen`,
              stage: 'elaborate' as FiveEStageId,
              kicker: 'E4 Elaborate · Listen & Repeat',
              title: 'Listen & Repeat Practice',
              subtitle: 'Play each line and ask children to repeat aloud in chorus!',
              render: () => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {fsListenItems.map((it) => (
                    <div
                      key={`${it.label}-${it.text}`}
                      className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-3.5"
                    >
                      <p className="text-xs font-extrabold text-[#1B5FB0]">{it.label}</p>
                      <TlhInteractiveReader
                        text={it.text}
                        size="sm"
                        newWords={scene.keyWords}
                      />
                      <TlhAudioControls
                        text={it.text}
                        mode={scene.contentMode === 'poem' ? 'poem' : 'lesson'}
                        compact
                      />
                    </div>
                  ))}
                </div>
              ),
            },
          ]
        : []),
      {
        id: `${scene.id}:fs-e5-eval`,
        stage: 'evaluate',
        kicker: 'E5 Evaluate · Quick Class Check',
        title: `Interactive Evaluation (${evalQuestions.length})`,
        subtitle: 'Read each question aloud and answer together with children!',
        render: () => (
          <div className="space-y-3">
            <DualTeacherScriptCard
              heading="Say Before Asking Questions (Simple English + ಕನ್ನಡ)"
              interactText="Raise your hand quietly when you know! Do not worry about mistakes. Every try is good!"
              interactTextKn="ಗೊತ್ತಾದಾಗ ಶಾಂತವಾಗಿ ಕೈ ಎತ್ತಿ! ತಪ್ಪಾದರೆ ಚಿಂತೆ ಬೇಡ. ಪ್ರತಿಯೊಂದು ಪ್ರಯತ್ನವೂ ಒಳ್ಳೆಯದು!"
              explainText={`Let us check what we learned about ${sessionTheme.themePhrase}. Listen to the question. Answer in simple English!`}
              explainTextKn={`ನಾವು ${sessionTheme.themePhraseKn} ಬಗ್ಗೆ ಏನು ಕಲಿತಿದ್ದೇವೆ ಎಂದು ನೋಡೋಣ. ಪ್ರಶ್ನೆ ಕೇಳಿ. ಸರಳ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಉತ್ತರ ಹೇಳಿ!`}
              compact
            />
            <E5EvaluationPanel
              key={`${scene.id}-fs-e5`}
              sessionKey={scene.id}
              questions={evalQuestions}
              onAttempt={(_qId, ok) => recordAttempt(ok)}
            />
          </div>
        ),
      },
    ];

    return (
      <FullscreenTeachPointsModal
        open={teachPointsOpen}
        session={{
          id: scene.id,
          sceneNumber: scene.sceneNumber,
          title: scene.title,
          titleKn: scene.titleKn,
          pagesLabel: scene.pagesLabel,
          contentMode: scene.contentMode,
          pdfUrl,
          coverImageUrl: scene.coverImageUrl,
          keyWords: scene.keyWords,
          readingLines: scene.readingLines,
          objectives: scene.objectives,
          teachingSteps: scene.teachingSteps,
          bigBookSlides: scene.bigBookSlides,
          checkQuestions: scene.checkQuestions,
          revisionSummary: scene.revisionSummary,
          revisionSummaryKn: scene.revisionSummaryKn,
          activityTitle: scene.activityTitle,
          activityInstructions: scene.activityInstructions,
          stageFocusKn: scene.stageFocusKn,
        } satisfies TeachPointsSessionData}
        customActivities={customActivities}
        initialStage={activeE}
        chapterTitle={chapterTitle}
        onClose={() => setTeachPointsOpen(false)}
        onStageChange={(st) => setActiveE(st)}
        hasPrevSession={sceneIdx > 0}
        hasNextSession={sceneIdx < sessions.length - 1}
        onPrevSession={() => setSceneIdx((i) => Math.max(0, i - 1))}
        onNextSession={() => setSceneIdx((i) => Math.min(sessions.length - 1, i + 1))}
      />
    );
  };

  /* ════════════════════ SESSION DASHBOARD VIEW ════════════════════ */
  if (viewMode === 'dashboard') {
    return (
      <div className="space-y-5">
        <div className="sh-card border-2 border-[#D9E6F5] bg-gradient-to-br from-[#F4F9FF] via-white to-[#EEF5FF] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                {eyebrow}
              </p>
              <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                {title}
              </h2>
              <p className="mt-1 text-xs font-bold text-[#5B6B85]">{subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
                {completedIds.length} / {sessions.length} Done
              </span>
              <button
                type="button"
                onClick={() => setVoiceSettingsOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
              >
                <Settings2 className="h-3.5 w-3.5" />
                <span>Voice</span>
              </button>
              <button
                type="button"
                onClick={() => openSession(0)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" /> Start Session 1
              </button>
            </div>
          </div>
        </div>

        {voiceSettingsOpen && <TlhVoiceSettingsPanel />}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sessions.map((sc, idx) => {
            const done = completedIds.includes(sc.id);
            const modeLabel =
              sc.contentMode === 'poem'
                ? 'Poem · 5E'
                : sc.contentMode === 'story'
                  ? 'Story · 5E'
                  : '5E Session';
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => openSession(idx)}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition hover:-translate-y-0.5 hover:border-[#0B3C7D] cursor-pointer ${
                  done ? 'border-[#15803D]' : 'border-[#D9E6F5]'
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#FFFDF7]">
                  <SafeImage
                    src={sc.coverImageUrl}
                    alt={sc.coverAlt || sc.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-2 top-2 rounded-lg bg-[#0B3C7D] px-2 py-0.5 text-[10px] font-extrabold text-[#FFC93C]">
                    Session {sc.sceneNumber} · {sc.pagesLabel}
                  </span>
                  {done && (
                    <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-[#15803D] text-white">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0B3C7D] group-hover:text-[#1B5FB0]">
                      {sc.title}
                    </h3>
                    <p className="student-kn text-[11px] font-bold text-[#5B6B85]">
                      {sc.titleKn}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {(() => {
                        const illuCount = sc.bigBookSlides.filter(
                          (sl) =>
                            !sl.isOriginalPdf &&
                            Boolean(sl.imageUrl || (sl.collageImages && sl.collageImages.length > 0))
                        ).length;
                        const displayCount = illuCount > 0 ? illuCount : sc.bigBookSlides.length;
                        return `${modeLabel} · ${displayCount} Big Book Slide${displayCount === 1 ? '' : 's'}`;
                      })()}
                    </p>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        stopEnglishSpeech();
                        setSceneIdx(idx);
                        setActiveE('engage');
                        setTeachPointsOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          stopEnglishSpeech();
                          setSceneIdx(idx);
                          setActiveE('engage');
                          setTeachPointsOpen(true);
                        }
                      }}
                      title="Open key teaching points fullscreen"
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0B3C7D] px-2 py-1 text-[10px] font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
                    >
                      <Presentation className="h-3 w-3" />
                      <span>Teach</span>
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {renderFullscreenTeachPointsModal()}
      </div>
    );
  }

  /* ════════════════════ ACTIVE TEACHING SCREEN ════════════════════ */
  const showFullTopChrome = !focusMode || controlsExpanded;

  const stepCards: Array<{
    id: string;
    label: string;
    title: string;
    content: React.ReactNode;
  }> =
    activeE === 'engage'
      ? [
          {
            id: 'engage-prep',
            label: 'Step 1',
            title: 'Prepare & Session Goal',
            content: (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    What Children Will Learn
                  </p>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {objectives.map((obj) => (
                      <li
                        key={obj}
                        className="flex items-start gap-2 rounded-xl bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1E3A5F]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {scene.materialsNeeded && scene.materialsNeeded.length > 0 && (
                  <div className="space-y-2 border-t border-[#E6EFF9] pt-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      Quick Materials &amp; Preparation
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {scene.materialsNeeded.map((m) => (
                        <span
                          key={m}
                          className="rounded-lg border border-[#B9D5F7] bg-[#F4F9FF] px-2.5 py-1 text-xs font-bold text-[#0B3C7D]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {scene.keyWords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[#E6EFF9] pt-3">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      Key Words Today:
                    </span>
                    {scene.keyWords.slice(0, 8).map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          unlockTlhAudio();
                          speakEnglishText(kw, 0.84);
                        }}
                        className="rounded-lg border border-dotted border-[#1B5FB0] bg-[#EEF5FF] px-2.5 py-0.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                )}

                <DualTeacherScriptCard
                  heading="Start the Class (Simple English + ಕನ್ನಡ)"
                  interactText="Good morning, children! Sit nicely. Look at me and smile! When I raise my hand, listen quietly."
                  interactTextKn="ಶುಭೋದಯ ಮಕ್ಕಳೇ! ಚೆನ್ನಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ನನ್ನ ಕಡೆ ನೋಡಿ ನಗಿ! ನಾನು ಕೈ ಎತ್ತಿದಾಗ ಶಾಂತವಾಗಿ ಕೇಳಿ."
                  explainText={`Today, we will learn about ${sessionTheme.themePhrase}. Let us learn happily together!`}
                  explainTextKn={`ಇಂದು ನಾವು ${sessionTheme.themePhraseKn} ಬಗ್ಗೆ ಕಲಿಯೋಣ. ಎಲ್ಲರೂ ಖುಷಿಯಿಂದ ಕಲಿಯೋಣ!`}
                  compact
                />
              </div>
            ),
          },
          {
            id: 'engage-warmup',
            label: sessionTheme.warmUpMindset.badge,
            title: sessionTheme.warmUpMindset.title,
            content: (
              <WarmUpMindsetActivity
                key={`${scene.id}-warmup`}
                sessionId={scene.id}
                plan={sessionTheme.warmUpMindset}
                onReadyForExplore={() => {
                  setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                  setActiveE('explore');
                  setStageSubStep((prev) => ({ ...prev, [`${scene.id}:explore`]: 0 }));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ),
          },
        ]
      : activeE === 'explore'
        ? [
            {
              id: 'explore-concept',
              label: EXPLORE_MODE_LABELS[sessionTheme.exploreMode].badge,
              title: sessionTheme.isFirstSession
                ? EXPLORE_MODE_LABELS[sessionTheme.exploreMode].headingS1
                : EXPLORE_MODE_LABELS[sessionTheme.exploreMode].headingS2,
              content: (
                <ExploreConceptActivity
                  key={`${scene.id}-explore`}
                  sessionId={scene.id}
                  sessionTitle={scene.title}
                  isFirstSession={sessionTheme.isFirstSession}
                  themePhrase={sessionTheme.themePhrase}
                  themePhraseKn={sessionTheme.themePhraseKn}
                  keyPoints={sessionTheme.keyPoints}
                  conceptImageUrl={scene.exploreConceptImageUrl || scene.coverImageUrl}
                  conceptImageAlt={`Discover today's concept: ${sessionTheme.themePhrase}`}
                  keyWords={scene.keyWords}
                  conceptPrompt={sessionTheme.conceptPrompt}
                  exploreMode={sessionTheme.exploreMode}
                  riddleLines={sessionTheme.riddleLines}
                  oddWord={sessionTheme.oddWord}
                  memoryPairs={sessionTheme.memoryPairs}
                  sortConfig={sessionTheme.sortConfig}
                  scrambleConfig={sessionTheme.scrambleConfig}
                  interactionScriptEn={exploreDualScripts.interactText}
                  interactionScriptKn={exploreDualScripts.interactTextKn}
                  explainScriptEn={exploreDualScripts.explainText}
                  explainScriptKn={exploreDualScripts.explainTextKn}
                  distractorTopics={sessionTheme.distractorThemes}
                  onReadyForExplain={() => {
                    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                    setActiveE('explain');
                    setStageSubStep((prev) => ({ ...prev, [`${scene.id}:explain`]: 0 }));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ),
            },
          ]
        : activeE === 'explain'
          ? [
              {
                id: 'explain-read',
                label: 'Step 1',
                title:
                  scene.contentMode === 'poem'
                    ? 'Sing Along Poem (Textbook Text)'
                    : 'Read Aloud (Textbook Text)',
                content: (
                  <div className="space-y-3">
                    <TlhAudioControls
                      text={fullReadingText}
                      mode={effectiveAudioMode}
                      showWordByWord
                      onWordHighlight={setReadingHighlightIdx}
                    />
                    <div className="space-y-1.5 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
                      {(() => {
                        let offset = 0;
                        return readingLines.map((line, lineIdx) => {
                          const wordCount = line.trim().split(/\s+/).filter(Boolean).length;
                          const localHighlight =
                            readingHighlightIdx >= offset &&
                            readingHighlightIdx < offset + wordCount
                              ? readingHighlightIdx - offset
                              : -1;
                          offset += wordCount;
                          return (
                            <TlhInteractiveReader
                              key={`${scene.id}-line-${lineIdx}`}
                              text={line}
                              activeWordIdx={localHighlight}
                              size="lg"
                              newWords={scene.keyWords}
                            />
                          );
                        });
                      })()}
                    </div>
                    {scene.keyWords.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-extrabold uppercase text-[#1B5FB0]">
                          New Words:
                        </span>
                        {scene.keyWords.map((kw) => (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => {
                              unlockTlhAudio();
                              speakEnglishText(kw, 0.8);
                            }}
                            className="rounded-lg border border-dotted border-[#1B5FB0] bg-[#EEF5FF] px-2.5 py-0.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                          >
                            {kw}
                          </button>
                        ))}
                      </div>
                    )}
                    {pdfSlides.length > 0 && activeModelPdfSlide && pdfUrl && (
                      <div className="overflow-hidden rounded-2xl border border-[#B9D5F7] bg-[#F4F9FF]">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                          <button
                            type="button"
                            onClick={() => setShowModelTextbookPdf((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] border border-[#B9D5F7] hover:bg-[#DCEBFF] cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#1B5FB0]" />
                            <span>
                              {showModelTextbookPdf
                                ? 'Hide Textbook Page'
                                : `Show Textbook Page (PDF${pdfSlides.length > 1 ? ` · ${pdfSlides.length} pages` : ''})`}
                            </span>
                          </button>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {showModelTextbookPdf &&
                              (() => {
                                const sk = `${scene.id}:${activeModelPdfSlide.id}`;
                                const isOpen =
                                  tracingOpenOverrides[sk] ??
                                  isWritingTracingSlide(
                                    activeModelPdfSlide.title,
                                    scene.title,
                                    activeModelPdfSlide.word
                                  );
                                return (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = !isOpen;
                                      setTracingOpenOverrides((prev) => ({ ...prev, [sk]: next }));
                                      if (next) setTracingMode('draw');
                                    }}
                                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                                      isOpen
                                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                                        : 'border-[#B9D5F7] bg-white text-[#0B3C7D] hover:bg-[#DCEBFF]'
                                    }`}
                                    title={
                                      isOpen ? 'Hide brush toolbar' : 'Write with brush on textbook page'
                                    }
                                  >
                                    <PenTool className="h-3.5 w-3.5" />
                                    <span>{isOpen ? 'Brush On' : 'Brush'}</span>
                                  </button>
                                );
                              })()}
                            {activeModelPdfSlide.pdfPage && (
                              <span className="rounded-lg bg-[#0B3C7D] px-2 py-1 text-[10px] font-extrabold text-[#FFC93C]">
                                Page {activeModelPdfSlide.pdfPage}
                              </span>
                            )}
                          </div>
                        </div>

                        {showModelTextbookPdf && (
                          <div className="space-y-2 border-t border-[#D9E6F5] bg-white p-3">
                            {renderSlideVisual(activeModelPdfSlide)}
                            {pdfSlides.length > 1 && (
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  disabled={safeModelPdfIdx <= 0}
                                  onClick={() => setModelPdfIdx((v) => Math.max(0, v - 1))}
                                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                  <span>Prev Page</span>
                                </button>
                                <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                                  Page {safeModelPdfIdx + 1} / {pdfSlides.length}
                                </span>
                                <button
                                  type="button"
                                  disabled={safeModelPdfIdx >= pdfSlides.length - 1}
                                  onClick={() =>
                                    setModelPdfIdx((v) => Math.min(pdfSlides.length - 1, v + 1))
                                  }
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] disabled:opacity-40 cursor-pointer"
                                >
                                  <span>Next Page</span>
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                    <DualTeacherScriptCard
                      heading={
                        scene.contentMode === 'poem'
                          ? 'How to Say This Poem (Simple English + ಕನ್ನಡ)'
                          : 'How to Explain This Page (Simple English + ಕನ್ನಡ)'
                      }
                      interactText={
                        scene.contentMode === 'poem'
                          ? 'Children, look at the picture on the right. First listen to me. Then clap softly and say it with me!'
                          : 'Children, look at the picture on the right. Listen to me first. Then say the line with me!'
                      }
                      interactTextKn={
                        scene.contentMode === 'poem'
                          ? 'ಮಕ್ಕಳೇ, ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಮೊದಲು ನನ್ನ ಮಾತನ್ನು ಕೇಳಿ. ನಂತರ ಮೆತ್ತಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ನನ್ನ ಜೊತೆ ಹೇಳಿ!'
                          : 'ಮಕ್ಕಳೇ, ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಮೊದಲು ನನ್ನ ಮಾತನ್ನು ಕೇಳಿ. ನಂತರ ನನ್ನ ಜೊತೆ ಈ ಸಾಲನ್ನು ಹೇಳಿ!'
                      }
                      explainText={
                        scene.contentMode === 'poem'
                          ? `Today we learn ${sessionTheme.themePhrase}. Read one line slowly and act it out with a smile!`
                          : `Today we learn ${sessionTheme.themePhrase}. Tap any dotted word to hear it. Match each word with the picture.`
                      }
                      explainTextKn={
                        scene.contentMode === 'poem'
                          ? `ಇಂದು ನಾವು ${sessionTheme.themePhraseKn} ಕಲಿಯೋಣ. ಒಂದೊಂದೇ ಸಾಲನ್ನು ನಿಧಾನವಾಗಿ ಓದಿ ನಗುತ್ತಾ ಅಭಿನಯ ಮಾಡಿ!`
                          : `ಇಂದು ನಾವು ${sessionTheme.themePhraseKn} ಕಲಿಯೋಣ. ಚುಕ್ಕೆ ಇರುವ ಪದವನ್ನು ಒತ್ತಿ ಕೇಳಿ. ಚಿತ್ರದೊಂದಿಗೆ ಹೊಂದಿಸಿ.`
                      }
                      compact
                    />
                  </div>
                ),
              },
              {
                id: 'explain-steps',
                label: 'Step 2',
                title: 'Teach Line-by-Line',
                content: activeStep ? (
                  <div className="space-y-3 rounded-2xl border border-[#B9D5F7] bg-[#F8FBFF] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        Line {activeStep.stepNumber} of {scene.teachingSteps.length}: {activeStep.label}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pdfSlides.length > 0 && pdfUrl && (
                          <button
                            type="button"
                            onClick={() => setShowBigBookPdfMode((v) => !v)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                              isShowingPdfInBigBook
                                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                                : 'border-[#B9D5F7] bg-white text-[#0B3C7D] hover:bg-[#DCEBFF]'
                            }`}
                            title="Open or hide the original textbook PDF page in the Big Book panel"
                          >
                            {isShowingPdfInBigBook ? (
                              <BookOpen className="h-3 w-3" />
                            ) : (
                              <FileText className="h-3 w-3" />
                            )}
                            <span>{isShowingPdfInBigBook ? 'Story Picture' : 'Textbook Page'}</span>
                          </button>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {scene.teachingSteps.map((st, i) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                setStepIdx(i);
                                syncBigBookToStep(st, i);
                                setStepHighlightIdx(-1);
                              }}
                              className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                                i === safeStepIdx
                                  ? 'bg-[#0B3C7D] text-white'
                                  : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
                              }`}
                            >
                              {st.stepNumber}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <TlhInteractiveReader
                      text={activeStep.englishContent}
                      activeWordIdx={stepHighlightIdx}
                      size="lg"
                      newWords={scene.keyWords}
                    />
                    <TlhAudioControls
                      text={activeStep.audioText}
                      mode={effectiveAudioMode}
                      compact
                      showWordByWord
                      onWordHighlight={setStepHighlightIdx}
                    />
                    {activeStep.action && (
                      <p className="rounded-lg bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#92400E]">
                        <strong>Action:</strong> {activeStep.action}
                      </p>
                    )}
                    {(activeStep.preferredPdfPage || activeStep.autoOpenBrush) &&
                      pdfSlides.length > 0 &&
                      (() => {
                        const targetPdfIdx = activeStep.preferredPdfPage
                          ? pdfSlides.findIndex((sl) => sl.pdfPage === activeStep.preferredPdfPage)
                          : 0;
                        const resolvedIdx = targetPdfIdx >= 0 ? targetPdfIdx : 0;
                        const targetSlide = pdfSlides[resolvedIdx];
                        if (!targetSlide) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              setModelPdfIdx(resolvedIdx);
                              setShowBigBookPdfMode(true);
                              setTracingOpenOverrides((prev) => ({
                                ...prev,
                                [`${scene.id}:${targetSlide.id}`]: true,
                              }));
                              setTracingMode('draw');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3C7D] bg-[#EEF5FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                          >
                            <PenTool className="h-3.5 w-3.5 text-[#1B5FB0]" />
                            <span>
                              Open Textbook {targetSlide.word || `PDF p.${targetSlide.pdfPage}`} with Brush to Circle
                            </span>
                          </button>
                        );
                      })()}
                    <DualTeacherScriptCard
                      heading="Explain This Line (Simple English + ಕನ್ನಡ)"
                      interactText={`Look at the picture on the right. ${activeStep.action ? `Do this with me: ${activeStep.action}.` : 'Point and look nicely.'} Say it softly once. Now say it together!`}
                      interactTextKn="ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ನನ್ನ ಜೊತೆ ಅಭಿನಯ ಮಾಡಿ! ಮೊದಲು ಮೆತ್ತಗೆ ಹೇಳಿ. ಈಗ ಎಲ್ಲರೂ ಒಟ್ಟಿಗೆ ಹೇಳಿ!"
                      explainText={getStepExplainEnglishScript(activeStep)}
                      explainTextKn={activeStep.teacherInstructionKn || `ಈ ಸಾಲನ್ನು ನಿಧಾನವಾಗಿ ಓದಿ ಮಕ್ಕಳಿಗೆ ಅರ್ಥ ಹೇಳಿ: "${activeStep.englishContent}"`}
                      compact
                    />
                    {showExplanations && activeStep.teacherInstructionKn && (
                      <p className="student-kn rounded-lg bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#065F46]">
                        {activeStep.teacherInstructionKn}
                      </p>
                    )}
                    {scene.teachingSteps.length > 1 && (
                      <div className="flex items-center justify-between gap-2 border-t border-[#D9E6F5] pt-2.5">
                        <button
                          type="button"
                          disabled={safeStepIdx <= 0}
                          onClick={() => {
                            const next = Math.max(0, safeStepIdx - 1);
                            const st = scene.teachingSteps[next];
                            setStepIdx(next);
                            syncBigBookToStep(st, next);
                            setStepHighlightIdx(-1);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                          <span>Prev Line</span>
                        </button>
                        <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                          {safeStepIdx + 1} / {scene.teachingSteps.length}
                        </span>
                        <button
                          type="button"
                          disabled={safeStepIdx >= scene.teachingSteps.length - 1}
                          onClick={() => {
                            const next = Math.min(scene.teachingSteps.length - 1, safeStepIdx + 1);
                            const st = scene.teachingSteps[next];
                            setStepIdx(next);
                            syncBigBookToStep(st, next);
                            setStepHighlightIdx(-1);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#1B5FB0] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                        >
                          <span>Next Line</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : null,
              },
            ]
          : activeE === 'elaborate'
            ? [
                {
                  id: 'elab-activity',
                  label: 'Step 1',
                  title: `Classroom Activity — ${scene.activityTitle || scene.title}`,
                  content: (
                    <div className="space-y-3">
                      <DualTeacherScriptCard
                        heading="Activity & Pair Practice Script (Simple English + ಕನ್ನಡ)"
                        interactText="Watch me first! Take turns with your friend. One speaks, one listens. I will come and help you!"
                        interactTextKn="ಮೊದಲು ನನ್ನನ್ನು ನೋಡಿ! ನಿಮ್ಮ ಸ್ನೇಹಿತನ ಜೊತೆ ಸರದಿಯಲ್ಲಿ ಆಡಿ. ಒಬ್ಬರು ಹೇಳಿ, ಒಬ್ಬರು ಕೇಳಿ. ನಾನು ಬಂದು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ!"
                        explainText={`Now let us play and practice ${sessionTheme.themePhrase}. Say each English word slowly with a smile!`}
                        explainTextKn={`ಈಗ ಆಟದ ಮೂಲಕ ${sessionTheme.themePhraseKn} ಅಭ್ಯಾಸ ಮಾಡೋಣ. ಪ್ರತಿಯೊಂದು ಇಂಗ್ಲಿಷ್ ಪದವನ್ನು ನಗುತ್ತಾ ನಿಧಾನವಾಗಿ ಹೇಳಿ!`}
                        compact
                      />
                      {scene.activityInstructions && (
                        <p className="rounded-xl bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1E3A5F]">
                          {scene.activityInstructions}
                        </p>
                      )}
                      {renderElaborateActivity(scene, recordAttempt)}
                    </div>
                  ),
                },
                {
                  id: 'elab-listen',
                  label: 'Step 2',
                  title: 'Listen & Repeat Practice',
                  content: (
                    <div className="space-y-3">
                      <DualTeacherScriptCard
                        heading="Practice & Speaking Script (Simple English + ಕನ್ನಡ)"
                        interactText="Sit with your friend. Listen nicely when your friend speaks. Smile and help each other!"
                        interactTextKn="ನಿಮ್ಮ ಸ್ನೇಹಿತನ ಪಕ್ಕ ಕುಳಿತುಕೊಳ್ಳಿ. ಅವರು ಹೇಳುವಾಗ ಚೆನ್ನಾಗಿ ಕೇಳಿ. ನಗುತ್ತಾ ಒಬ್ಬರಿಗೊಬ್ಬರು ಸಹಾಯ ಮಾಡಿ!"
                        explainText={`Listen to each line about ${sessionTheme.themePhrase}. Say it with me first. Then say it to your friend!`}
                        explainTextKn={`${sessionTheme.themePhraseKn} ಕುರಿತ ಪ್ರತಿಯೊಂದು ಸಾಲನ್ನು ಕೇಳಿ. ಮೊದಲು ನನ್ನ ಜೊತೆ ಹೇಳಿ. ನಂತರ ನಿಮ್ಮ ಸ್ನೇಹಿತನಿಗೆ ಹೇಳಿ!`}
                        compact
                      />
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {listenItems.map((it) => (
                          <div
                            key={`${it.label}-${it.text}`}
                            className="space-y-1.5 rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] p-3"
                          >
                            <p className="text-[11px] font-extrabold text-[#1B5FB0]">
                              {it.label}
                            </p>
                            <TlhInteractiveReader
                              text={it.text}
                              size="sm"
                              newWords={scene.keyWords}
                            />
                            <TlhAudioControls
                              text={it.text}
                              mode={effectiveAudioMode}
                              compact
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ),
                },
              ]
            : [
                {
                  id: 'eval-checks',
                  label: 'Step 1',
                  title: `Quick Evaluation Checks (${evalQuestions.length})`,
                  content: (
                    <div className="space-y-3">
                      <DualTeacherScriptCard
                        heading="Say Before Asking Questions (Simple English + ಕನ್ನಡ)"
                        interactText="Raise your hand quietly when you know! Do not worry about mistakes. Every try is good!"
                        interactTextKn="ಗೊತ್ತಾದಾಗ ಶಾಂತವಾಗಿ ಕೈ ಎತ್ತಿ! ತಪ್ಪಾದರೆ ಚಿಂತೆ ಬೇಡ. ಪ್ರತಿಯೊಂದು ಪ್ರಯತ್ನವೂ ಒಳ್ಳೆಯದು!"
                        explainText={`Let us check what we learned about ${sessionTheme.themePhrase}. Listen to the question. Answer in simple English!`}
                        explainTextKn={`ನಾವು ${sessionTheme.themePhraseKn} ಬಗ್ಗೆ ಏನು ಕಲಿತಿದ್ದೇವೆ ಎಂದು ನೋಡೋಣ. ಪ್ರಶ್ನೆ ಕೇಳಿ. ಸರಳ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಉತ್ತರ ಹೇಳಿ!`}
                        compact
                      />
                      <E5EvaluationPanel
                        key={`${scene.id}-e5`}
                        sessionKey={scene.id}
                        questions={evalQuestions}
                        onAttempt={(_qId, ok) => recordAttempt(ok)}
                      />
                    </div>
                  ),
                },
                {
                  id: 'eval-finish',
                  label: 'Step 2',
                  title: 'Teacher Reflection & Complete Session',
                  content: (
                    <div className="space-y-3 rounded-2xl border-2 border-[#7BD389] bg-[#F0FDF4] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="sh-display text-base font-extrabold text-[#14532D]">
                          Session {scene.sceneNumber} Wrap-Up Summary
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
                          <Star className="h-3.5 w-3.5 fill-[#FFC93C] text-[#F59E0B]" />
                          {sessionStats.correctCount} Correct
                        </span>
                      </div>
                      <div className="space-y-1 rounded-xl bg-white p-3">
                        <p className="text-xs font-extrabold text-[#0B3C7D]">
                          {scene.revisionSummary}
                        </p>
                        <p className="student-kn text-xs font-semibold text-[#5B6B85]">
                          {scene.revisionSummaryKn}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                              markSessionComplete(scene.id);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                          >
                            <ClipboardCheck className="h-4 w-4" />
                            <span>
                              {completedIds.includes(scene.id)
                                ? 'Session Completed ✓'
                                : 'Mark Session Completed'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStatsMap((prev) => ({
                                ...prev,
                                [scene.id]: {
                                  ...sessionStats,
                                  needsRevision: !sessionStats.needsRevision,
                                },
                              }))
                            }
                            className="rounded-xl border border-[#BBF7D0] bg-white px-3 py-2 text-xs font-extrabold text-[#166534] cursor-pointer"
                          >
                            {sessionStats.needsRevision
                              ? 'Revision Marked'
                              : 'Mark Revision Needed'}
                          </button>
                        </div>
                        {sceneIdx < sessions.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                              markSessionComplete(scene.id);
                              openSession(sceneIdx + 1);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                          >
                            <span>Go to Session {scene.sceneNumber + 1}</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        ) : onContinueToVocabulary ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                              markSessionComplete(scene.id);
                              onContinueToVocabulary();
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                          >
                            <span>{finishButtonLabel}</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                              markSessionComplete(scene.id);
                              setViewMode('dashboard');
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                          >
                            <span>Finish Chapter!</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ),
                },
              ];

  const safeSub = Math.min(curSubStep, stepCards.length - 1);
  const currentCard = stepCards[safeSub];
  const isLastStep = safeSub >= stepCards.length - 1;

  // CRITICAL: Big Book ONLY opens in E3 Explain!
  const showExplainBigBook =
    activeE === 'explain' && slides.length > 0 && Boolean(activeSlide);

  const stepSectionNode = (
    <section className="space-y-4 rounded-3xl border-2 border-[#D9E6F5] bg-white p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EFF9] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-[#0B3C7D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#FFC93C]">
            {currentCard.label} / {stepCards.length}
          </span>
          <h4 className="sh-display text-base font-extrabold text-[#0B3C7D] sm:text-lg">
            {currentCard.title}
          </h4>
        </div>
      </div>

      <div>{currentCard.content}</div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3">
        <button
          type="button"
          disabled={safeSub <= 0}
          onClick={() => setCurSubStep(Math.max(0, safeSub - 1))}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous Step</span>
        </button>

        {!isLastStep ? (
          <button
            type="button"
            onClick={() => {
              const nextIdx = safeSub + 1;
              const nextCard = stepCards[nextIdx];
              setCurSubStep(nextIdx);
              if (nextCard?.id === 'explain-steps' && activeStep) {
                syncBigBookToStep(activeStep, safeStepIdx);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
          >
            <span>Next: {stepCards[safeSub + 1].label}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : activeEIndex < FIVE_E_STAGES.length - 1 ? (
          <button
            type="button"
            onClick={completeCurrentStageAndNext}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#065F46] cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              Complete {activeEMeta.label} &amp; Go to{' '}
              {FIVE_E_STAGES[activeEIndex + 1].shortLabel}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </section>
  );

  const explainBigBookAside =
    showExplainBigBook && activeDisplaySlide ? (
      <aside
        aria-label="Big Book Visual Reference"
        className="overflow-hidden rounded-3xl border-2 border-[#B9D5F7] bg-white shadow-xs lg:sticky lg:top-16"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E6F5] bg-[#EEF5FF] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B3C7D] text-[#FFC93C]">
              {isShowingPdfInBigBook ? (
                <FileText className="h-4 w-4" />
              ) : (
                <BookOpen className="h-4 w-4" />
              )}
            </span>
            <div>
              <p className="sh-display text-sm font-extrabold leading-tight text-[#0B3C7D]">
                {isShowingPdfInBigBook ? 'Textbook Page' : 'Big Book'}
              </p>
              <p className="text-[11px] font-bold text-[#1B5FB0] tabular-nums">
                {isShowingPdfInBigBook
                  ? `Page ${safeModelPdfIdx + 1} of ${pdfSlides.length}${
                      activeDisplaySlide.pdfPage ? ` · PDF p.${activeDisplaySlide.pdfPage}` : ''
                    }`
                  : `Slide ${safeGalleryIdx + 1} of ${slides.length}${
                      activeDisplaySlide.isOriginalPdf && activeDisplaySlide.pdfPage
                        ? ` · Page ${activeDisplaySlide.pdfPage}`
                        : ''
                    }`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {pdfSlides.length > 0 && pdfUrl && (
              <button
                type="button"
                onClick={() => setShowBigBookPdfMode((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                  isShowingPdfInBigBook
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                    : 'border-[#B9D5F7] bg-white text-[#0B3C7D] hover:bg-[#DCEBFF]'
                }`}
                title={
                  isShowingPdfInBigBook
                    ? 'Switch back to custom story picture'
                    : 'Show original textbook PDF page'
                }
              >
                {isShowingPdfInBigBook ? (
                  <>
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Story Picture</span>
                  </>
                ) : (
                  <>
                    <FileText className="h-3.5 w-3.5" />
                    <span>Textbook Page</span>
                  </>
                )}
              </button>
            )}
            {activeDisplaySlide.isOriginalPdf && activeDisplaySlide.pdfPage && pdfUrl && (() => {
              const sk = `${scene.id}:${activeDisplaySlide.id}`;
              const isOpen =
                tracingOpenOverrides[sk] ??
                isWritingTracingSlide(
                  activeDisplaySlide.title,
                  scene.title,
                  activeDisplaySlide.word
                );
              return (
                <button
                  type="button"
                  onClick={() => {
                    const next = !isOpen;
                    setTracingOpenOverrides((prev) => ({ ...prev, [sk]: next }));
                    if (next) setTracingMode('draw');
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                    isOpen
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                      : 'border-[#B9D5F7] bg-white text-[#0B3C7D] hover:bg-[#DCEBFF]'
                  }`}
                  title={isOpen ? 'Hide brush toolbar' : 'Write with brush on textbook page'}
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>{isOpen ? 'Brush On' : 'Brush'}</span>
                </button>
              );
            })()}
            <button
              type="button"
              onClick={() => setBigBookOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#F5BC22] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        <div className="space-y-3 bg-[#F7FBFF] p-3">
          {renderSlideVisual(activeDisplaySlide)}

          {isShowingPdfInBigBook ? (
            pdfSlides.length > 1 && (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={safeModelPdfIdx <= 0}
                  onClick={() => setModelPdfIdx(Math.max(0, safeModelPdfIdx - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev Page</span>
                </button>
                <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                  {safeModelPdfIdx + 1} / {pdfSlides.length}
                </span>
                <button
                  type="button"
                  disabled={safeModelPdfIdx >= pdfSlides.length - 1}
                  onClick={() =>
                    setModelPdfIdx(Math.min(pdfSlides.length - 1, safeModelPdfIdx + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] disabled:opacity-40 cursor-pointer"
                >
                  <span>Next Page</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={safeGalleryIdx <= 0}
                onClick={() => {
                  const next = Math.max(0, safeGalleryIdx - 1);
                  setGalleryIdx(next);
                  const target = slides[next];
                  if (target) {
                    const matchedStep = scene.teachingSteps.findIndex((st) => st.slideId === target.id);
                    if (matchedStep >= 0) {
                      setStepIdx(matchedStep);
                      setStepHighlightIdx(-1);
                    }
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev</span>
              </button>
              <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                {safeGalleryIdx + 1} / {slides.length}
              </span>
              <button
                type="button"
                disabled={safeGalleryIdx >= slides.length - 1}
                onClick={() => {
                  const next = Math.min(slides.length - 1, safeGalleryIdx + 1);
                  setGalleryIdx(next);
                  const target = slides[next];
                  if (target) {
                    const matchedStep = scene.teachingSteps.findIndex((st) => st.slideId === target.id);
                    if (matchedStep >= 0) {
                      setStepIdx(matchedStep);
                      setStepHighlightIdx(-1);
                    }
                  }
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {isShowingPdfInBigBook
            ? pdfSlides.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {pdfSlides.map((sl, i) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setModelPdfIdx(i)}
                      className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                        i === safeModelPdfIdx
                          ? 'bg-[#0B3C7D] text-white'
                          : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#1B5FB0]'
                      }`}
                    >
                      {sl.word && /poem/i.test(sl.word)
                        ? sl.word
                        : sl.pdfPage
                          ? `PDF p.${sl.pdfPage}`
                          : sl.word || `Page ${i + 1}`}
                    </button>
                  ))}
                </div>
              )
            : slides.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {slides.map((sl, i) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => {
                        setGalleryIdx(i);
                        const matchedStep = scene.teachingSteps.findIndex((st) => st.slideId === sl.id);
                        if (matchedStep >= 0) {
                          setStepIdx(matchedStep);
                          setStepHighlightIdx(-1);
                        }
                      }}
                      className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                        i === safeGalleryIdx
                          ? 'bg-[#0B3C7D] text-white'
                          : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#1B5FB0]'
                      }`}
                    >
                      {sl.isOriginalPdf && sl.pdfPage
                        ? `p.${sl.pdfPage}`
                        : sl.word || `Card ${i + 1}`}
                    </button>
                  ))}
                </div>
              )}

          <div className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-xs font-extrabold text-[#0B3C7D]">{activeDisplaySlide.title}</p>
            <TlhInteractiveReader
              text={activeDisplaySlide.sentence}
              size="sm"
              newWords={scene.keyWords}
            />
            {activeDisplaySlide.question && (
              <p className="text-xs font-bold text-[#1B5FB0]">Ask: {activeSlide.question}</p>
            )}
            <TeacherEnglishScriptCard
              label="Teacher Script (Simple English)"
              text={
                activeSlide.teacherScriptEn ||
                `Look at this picture: ${activeSlide.title}. ${activeSlide.sentence} ${activeSlide.question}`.trim()
              }
              compact
            />
            {showExplanations && activeSlide.teacherNoteKn && (
              <p className="student-kn rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-[11px] font-bold text-[#065F46]">
                {activeSlide.teacherNoteKn}
              </p>
            )}
          </div>
        </div>
      </aside>
    ) : null;

  return (
    <div className="space-y-3">
      {/* Compact Sticky Focus Teaching Bar (Unit 1 Gold Standard) */}
      <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#B9D5F7] bg-white/95 px-2.5 py-2 shadow-sm backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => setViewMode('dashboard')}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sessions</span>
          </button>

          <div className="inline-flex items-center gap-0.5 rounded-xl bg-[#0B3C7D] px-2 py-1 text-white">
            <button
              type="button"
              disabled={sceneIdx <= 0}
              onClick={() => openSession(Math.max(0, sceneIdx - 1))}
              aria-label="Previous session"
              className="rounded p-0.5 hover:bg-white/15 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 text-[11px] font-extrabold whitespace-nowrap">
              S{scene.sceneNumber}: <span className="hidden md:inline">{scene.title}</span>
              <span className="md:hidden">Session {scene.sceneNumber}</span>
            </span>
            <button
              type="button"
              disabled={sceneIdx >= sessions.length - 1}
              onClick={() => openSession(Math.min(sessions.length - 1, sceneIdx + 1))}
              aria-label="Next session"
              className="rounded p-0.5 hover:bg-white/15 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {FIVE_E_STAGES.map((st) => {
            const isActive = activeE === st.id;
            const stDone = Boolean(completedStages[`${scene.id}:${st.id}`]);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  stopEnglishSpeech();
                  setActiveE(st.id);
                }}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                  isActive
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C] shadow-2xs'
                    : stDone
                      ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                      : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                <span>{stDone && !isActive ? '✓' : `E${st.stepNumber}`}</span>
                <span className="hidden lg:inline">{st.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-2 py-1.5 text-[11px] font-extrabold tabular-nums text-[#78350F] cursor-pointer"
            title={timerRunning ? 'Pause 40-min timer' : 'Start 40-min timer'}
          >
            <Clock className="h-3 w-3 text-[#B45309]" />
            <span>{formatClock(remainingSeconds)}</span>
          </button>

          {/* Fullscreen Key Teaching Points button — available in ALL sessions & ALL 5E stages! */}
          <button
            type="button"
            onClick={() => {
              stopEnglishSpeech();
              setTeachPointsOpen(true);
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-2.5 py-1.5 text-[11px] font-extrabold text-[#FFC93C] shadow-xs hover:bg-[#1B5FB0] cursor-pointer"
            title="Show only key teaching points fullscreen for students"
          >
            <Presentation className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Teach Fullscreen</span>
          </button>

          {/* Big Book button ONLY in E3 Explain! */}
          {activeE === 'explain' && slides.length > 0 && (
            <button
              type="button"
              onClick={() => setBigBookOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Big Book</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setControlsExpanded((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold cursor-pointer ${
              controlsExpanded
                ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D]'
            }`}
          >
            <Settings2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{controlsExpanded ? 'Hide' : 'More'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !focusMode;
              setFocusMode(next);
              if (next) setControlsExpanded(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
            title={focusMode ? 'Show full lesson header and tabs' : 'Focus only on active 5E stage'}
          >
            {focusMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden xl:inline">{focusMode ? 'Show Tabs' : 'Focus'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Full Header & Session Controls */}
      {showFullTopChrome && (
        <>
          <section className="sh-card space-y-3 border-2 border-[#D9E6F5] bg-gradient-to-r from-[#F4F9FF] via-white to-[#FFFBEB] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('dashboard')}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>All {sessions.length} Sessions</span>
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-2.5 py-1 text-[11px] font-extrabold uppercase text-[#FFC93C]">
                  <GraduationCap className="h-3.5 w-3.5" /> Teacher-Only
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-[#B45309]" />
                  <span className="text-xs font-extrabold tabular-nums text-[#78350F]">
                    {formatClock(remainingSeconds)} left
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="rounded-md bg-[#F59E0B] p-1 text-white hover:bg-[#D97706] cursor-pointer"
                    aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  >
                    {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTimerRunning(false);
                      setElapsedSeconds(0);
                    }}
                    className="rounded-md bg-white p-1 text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                    aria-label="Reset timer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>

                <div className="inline-flex rounded-xl border border-[#D9E6F5] bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setPrefs({ ...prefs, explanationLang: 'kn' })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                      prefs.explanationLang === 'kn' ? 'bg-[#047857] text-white' : 'text-[#047857]'
                    }`}
                  >
                    ಕನ್ನಡ
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrefs({ ...prefs, explanationLang: 'hi' })}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                      prefs.explanationLang === 'hi' ? 'bg-[#B45309] text-white' : 'text-[#B45309]'
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setVoiceSettingsOpen((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                    voiceSettingsOpen
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                  }`}
                >
                  <Settings2 className="h-3.5 w-3.5" />
                  <span>Voice Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowExplanations((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
                >
                  <span>{showExplanations ? 'Hide Explanation' : 'Show Explanation'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {sessions.map((sc, i) => {
                const isDone = completedIds.includes(sc.id);
                const isCur = i === sceneIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => openSession(i)}
                    className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                      isCur
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : isDone
                          ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {isDone ? '✓ ' : ''}
                    {sc.contentMode === 'poem' ? '🎵 ' : ''}Session {sc.sceneNumber}
                  </button>
                );
              })}
            </div>
          </section>

          <TlhAudioStatusBanner />
          {voiceSettingsOpen && <TlhVoiceSettingsPanel />}

          <section
            className="rounded-3xl p-5 text-white shadow-md"
            style={{ backgroundColor: scene.accentColor || '#0B3C7D' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
                  Session {scene.sceneNumber} · 40 Min Plan · {scene.pagesLabel}
                  {scene.contentModeLabel ? ` · ${scene.contentModeLabel}` : ''}
                </p>
                <h3 className="sh-display mt-1 text-2xl font-extrabold sm:text-3xl">
                  Session {scene.sceneNumber}: {scene.title}
                </h3>
                <p className="student-kn text-sm font-bold text-white/90">{scene.titleKn}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={sceneIdx <= 0}
                  onClick={() => openSession(Math.max(0, sceneIdx - 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-extrabold hover:bg-white/25 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" /> Prev Session
                </button>
                <button
                  type="button"
                  disabled={sceneIdx >= sessions.length - 1}
                  onClick={() => openSession(Math.min(sessions.length - 1, sceneIdx + 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] disabled:opacity-40 cursor-pointer"
                >
                  Next Session <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {!showFullTopChrome && <TlhAudioStatusBanner />}

      {/* Compact Stage Goal Strip + Kannada Audio Button (EXACT Unit 1 Screenshot Match!) */}
      <div className="space-y-2">
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 px-4 py-2.5"
          style={{
            backgroundColor: activeEMeta.accentBg,
            borderColor: activeEMeta.accentBorder,
            color: activeEMeta.accentText,
          }}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold uppercase tracking-wider">
              {activeEMeta.label} · {activeEMeta.minutes} min (of {TOTAL_PERIOD_MINUTES} min)
            </p>
            <p className="student-kn mt-0.5 text-xs font-bold">{activeExplanation}</p>
          </div>
          <TlhExplanationAudioBtn knText={stageFocusKn} hiText={stageFocusHi} />
        </div>

        {/* Hidden in E1 Engage & E2 Explore (just like Unit 1!) */}
        {activeE !== 'engage' && activeE !== 'explore' && (
          <DualTeacherScriptCard
            heading={`${activeEMeta.label} — Simple English Teacher Script (+ ಕನ್ನಡ)`}
            interactText={dualScripts.interactText}
            interactTextKn={dualScripts.interactTextKn}
            explainText={dualScripts.explainText}
            explainTextKn={dualScripts.explainTextKn}
            compact
          />
        )}
      </div>

      {/* Step 1 -> Step 2 Selector Strip (EXACT Unit 1 Screenshot Match!) */}
      <div className="flex flex-wrap items-center gap-2">
        {stepCards.map((sc, i) => {
          const isActive = i === safeSub;
          const isPast = i < safeSub || Boolean(completedStages[modeKey]);
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setCurSubStep(i);
                if (sc.id === 'explain-steps' && activeStep) {
                  syncBigBookToStep(activeStep, safeStepIdx);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                isActive
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-xs'
                  : isPast
                    ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                  isActive ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-[#EEF5FF] text-[#1B5FB0]'
                }`}
              >
                {isPast && !isActive ? '✓' : sc.label}
              </span>
              <span className="hidden sm:inline">{sc.title.split('—')[0].trim()}</span>
            </button>
          );
        })}
      </div>

      {/* Focused Active Step Card (+ Sticky Right-Side Big Book Panel ONLY in E3 Explain!) */}
      {showExplainBigBook ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">{stepSectionNode}</div>
          <div className="min-w-0 lg:col-span-5">{explainBigBookAside}</div>
        </div>
      ) : (
        stepSectionNode
      )}

      {/* Bottom 5E Navigation */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-white px-4 py-3">
        <button
          type="button"
          disabled={activeEIndex <= 0}
          onClick={() => {
            if (activeEIndex > 0) setActiveE(FIVE_E_STAGES[activeEIndex - 1].id);
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>{activeEIndex > 0 ? FIVE_E_STAGES[activeEIndex - 1].shortLabel : 'Start'}</span>
        </button>
        <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
          {activeEMeta.shortLabel} ({activeEMeta.minutes} min) · {TOTAL_PERIOD_MINUTES} min total
        </span>
        <button
          type="button"
          disabled={activeEIndex >= FIVE_E_STAGES.length - 1}
          onClick={() => {
            if (activeEIndex < FIVE_E_STAGES.length - 1) {
              setActiveE(FIVE_E_STAGES[activeEIndex + 1].id);
            }
          }}
          className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
        >
          <span>
            {activeEIndex < FIVE_E_STAGES.length - 1
              ? FIVE_E_STAGES[activeEIndex + 1].shortLabel
              : 'Done'}
          </span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Fullscreen Big Book Modal (ONLY reachable in E3 Explain!) */}
      {bigBookOpen && activeDisplaySlide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061D3D]/85 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Big Book Fullscreen"
        >
          <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-[#FFC93C] bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E6F5] bg-[#0B3C7D] px-4 py-3 text-white">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
                  {chapterTitle} · {isShowingPdfInBigBook ? 'Textbook PDF' : 'Big Book'} ·{' '}
                  {isShowingPdfInBigBook
                    ? `Page ${safeModelPdfIdx + 1} of ${pdfSlides.length}`
                    : `Slide ${safeGalleryIdx + 1} of ${slides.length}`}
                </p>
                <h4 className="text-base font-extrabold">{activeDisplaySlide.title}</h4>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {pdfSlides.length > 0 && pdfUrl && (
                  <button
                    type="button"
                    onClick={() => setShowBigBookPdfMode((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                      isShowingPdfInBigBook
                        ? 'bg-[#FFC93C] text-[#0B3C7D]'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {isShowingPdfInBigBook ? (
                      <>
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Story Picture</span>
                      </>
                    ) : (
                      <>
                        <FileText className="h-3.5 w-3.5" />
                        <span>Textbook Page</span>
                      </>
                    )}
                  </button>
                )}
                {activeDisplaySlide.isOriginalPdf && activeDisplaySlide.pdfPage && pdfUrl && (() => {
                  const sk = `${scene.id}:${activeDisplaySlide.id}`;
                  const isOpen =
                    tracingOpenOverrides[sk] ??
                    isWritingTracingSlide(
                      activeDisplaySlide.title,
                      scene.title,
                      activeDisplaySlide.word
                    );
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isOpen;
                        setTracingOpenOverrides((prev) => ({ ...prev, [sk]: next }));
                        if (next) setTracingMode('draw');
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        isOpen
                          ? 'bg-[#FFC93C] text-[#0B3C7D]'
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      <PenTool className="h-3.5 w-3.5" />
                      <span>{isOpen ? 'Brush On' : 'Brush Pen'}</span>
                    </button>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => setBigBookOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                  aria-label="Close Big Book"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="grid flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div>{renderSlideVisual(activeDisplaySlide, true)}</div>
              <div className="space-y-3">
                <div className="space-y-1.5 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-3.5">
                  <p className="text-sm font-extrabold text-[#0B3C7D]">{activeDisplaySlide.sentence}</p>
                  {activeDisplaySlide.question && (
                    <p className="text-xs font-bold text-[#1B5FB0]">Ask: {activeDisplaySlide.question}</p>
                  )}
                  {activeDisplaySlide.teacherNoteKn && (
                    <p className="student-kn text-xs font-bold text-[#065F46]">
                      {activeDisplaySlide.teacherNoteKn}
                    </p>
                  )}
                </div>
                <TeacherEnglishScriptCard
                  label="Simple English Teacher Script"
                  text={
                    activeDisplaySlide.teacherScriptEn ||
                    `Look at this picture: ${activeDisplaySlide.title}. ${activeDisplaySlide.sentence} ${activeDisplaySlide.question}`.trim()
                  }
                />
                {isShowingPdfInBigBook ? (
                  pdfSlides.length > 1 && (
                    <div className="flex items-center justify-between gap-2 pt-2">
                      <button
                        type="button"
                        disabled={safeModelPdfIdx <= 0}
                        onClick={() => setModelPdfIdx(Math.max(0, safeModelPdfIdx - 1))}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" /> Prev Page
                      </button>
                      <button
                        type="button"
                        disabled={safeModelPdfIdx >= pdfSlides.length - 1}
                        onClick={() =>
                          setModelPdfIdx(Math.min(pdfSlides.length - 1, safeModelPdfIdx + 1))
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-[#FFC93C] disabled:opacity-40 cursor-pointer"
                      >
                        Next Page <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      disabled={safeGalleryIdx <= 0}
                      onClick={() => setGalleryIdx(Math.max(0, safeGalleryIdx - 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={safeGalleryIdx >= slides.length - 1}
                      onClick={() => setGalleryIdx(Math.min(slides.length - 1, safeGalleryIdx + 1))}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-[#FFC93C] disabled:opacity-40 cursor-pointer"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Key Teaching Points & Live E1–E5 Activities Presenter */}
      {renderFullscreenTeachPointsModal()}
    </div>
  );
}
