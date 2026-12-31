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
  Music,
  Pause,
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
  TLH_TEXTBOOK_PDF_URL,
  TWO_LITTLE_HANDS_11_SCENES,
  type TlhBigBookSlide,
  type TlhCheckQuestion,
  type TlhSceneData,
  type TlhTeachingStep,
} from '../../../data/twoLittleHandsClassroomData';
import {
  FIVE_E_STAGES,
  getCompleteAiStepsForScene,
  getFiveEPlanForScene,
  TOTAL_PERIOD_MINUTES,
  type AiTeacherStep,
  type FiveEStageId,
  type SceneFiveEPlan,
} from '../../../data/twoLittleHands5EPlanData';
import { getStageConversation } from '../../../data/twoLittleHandsDialoguesData';
import {
  getTeacherGuideForScene,
  type SceneTeacherGuide,
} from '../../../data/twoLittleHandsTeacherAssistantData';
import { SafeImage } from '../../SafeImage';
import { PdfPagePreview } from '../PdfPagePreview';
import { TlhAiTeacherPlayer } from './TlhAiTeacherPlayer';
import {
  singPoemText,
  speakEnglishText,
  speakExplanationText,
  stopEnglishSpeech,
  TlhAudioControls,
  TlhAudioStatusBanner,
  TlhExplanationAudioBtn,
  TlhVoiceSettingsPanel,
  unlockTlhAudio,
  useTlhVoicePrefs,
} from './TlhAudioControls';
import { TlhBigBookModal } from './TlhBigBookModal';
import { TlhDialoguePanel } from './TlhDialoguePanel';
import { TlhInteractiveReader } from './TlhInteractiveReader';
import { Page6HotspotOverlay, TlhSceneActivities } from './TlhSceneActivities';
import { ensureMinE5Questions } from '../../../utils/ensureE5Questions';
import { ExploreConceptActivity } from '../ExploreConceptActivity';
import { WarmUpMindsetActivity } from '../WarmUpMindsetActivity';
import { DualTeacherScriptCard } from '../DualTeacherScriptCard';
import {
  FullscreenTeachPointsModal,
  type TeachPointsCustomActivity,
  type TeachPointsSessionData,
} from '../FullscreenTeachPointsModal';
import { E5EvaluationPanel } from '../E5EvaluationPanel';
import {
  buildDualStageScripts,
  EXPLORE_MODE_LABELS,
  getTlhSessionTheme,
} from '../../../utils/sessionThemeHelper';
import imgTlhE2Explore from '../../../assets/images/tlh_e2_explore_concept_1798047286392.jpg';

const STORAGE_KEY = 'tlh_classroom_progress_v2';
const PERIOD_SECONDS = TOTAL_PERIOD_MINUTES * 60; // 2400s = 40 min

function getStageEnglishScript(
  stageId: FiveEStageId,
  scene: TlhSceneData,
  plan: SceneFiveEPlan
): string {
  switch (stageId) {
    case 'engage':
      return `Good morning, my dear children! Come on, sit nicely, keep your eyes on me, and show me a big happy smile! Today we are going to learn "${scene.title}". Are you ready for a fun warm-up? ${scene.warmUp.prompt} ${scene.warmUp.actionCue ? `Let us try it together: ${scene.warmUp.actionCue}` : 'Let us do it happily together!'}`;
    case 'explore':
      return `Before we open the lesson, let us sit nicely with our hands on our lap and look at this picture together! Point gently and raise your hand quietly to tell me what you notice. Let us tap the clue cards and guess what we are going to learn today in "${scene.title}"!`;
    case 'explain':
      return plan.contentMode === 'poem'
        ? `Now listen carefully while I sing "${scene.title}" for you! Watch my face, my hands, and the Big Book picture on the right. First, just listen and enjoy. Next, copy my actions slowly and sing each line loudly and clearly with me. Let us begin!`
        : `Now listen carefully while I read "${scene.title}" slowly and clearly! Keep your eyes on the words and match them with the Big Book picture on the right. First I will show and say the line with an action, then you will repeat it happily after me. Remember, speak slowly and clearly — you can do it!`;
    case 'elaborate':
      return `Awesome listening, children! Now it is your turn to practice "${scene.title}". First, let us try the activity together on the screen. Then turn to the friend sitting next to you — take turns gently, listen carefully when your partner speaks, smile, and say the English words aloud. I will walk around and clap for every great try!`;
    case 'evaluate':
      return `You all did wonderfully today! Now let us play a quick question round to check what we learned from "${scene.title}". Listen to each question carefully, take a moment to think, and raise your hand quietly when you know the answer. Even if you make a mistake, we will learn it together with a smile!`;
  }
}

function getStepExplainEnglishScript(step: TlhTeachingStep): string {
  const line = step.englishContent.trim();
  const action = step.action.trim();
  const core = step.explainScriptEn ? step.explainScriptEn.trim() : `Look at the picture. Listen to me: "${line}".`;
  return `${core} Do this action: ${action} Now say with me: "${line}"!`;
}

function getSlideExplainEnglishScript(
  slide: TlhBigBookSlide,
  guide?: SceneTeacherGuide | null
): string {
  if (slide.teacherScriptEn) return slide.teacherScriptEn;
  const matched = guide?.bigBookScripts.find((b) => b.slideId === slide.id);
  if (matched && matched.teacherSaysEn.length > 0) {
    return matched.teacherSaysEn.join(' ');
  }
  return `Look at this picture: ${slide.title}. ${slide.sentence} ${slide.question}`.trim();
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

interface SceneProgressEntry {
  started: boolean;
  prepared: boolean;
  warmUpDone: boolean;
  completed: boolean;
  needsRevision: boolean;
  correctCount: number;
  incorrectCount: number;
  attempts: number;
  quizSolvedIds: string[];
  prepChecked: number[];
  reflectChecked: number[];
}

type ProgressMap = Record<string, SceneProgressEntry>;

function emptyEntry(): SceneProgressEntry {
  return {
    started: false,
    prepared: false,
    warmUpDone: false,
    completed: false,
    needsRevision: false,
    correctCount: 0,
    incorrectCount: 0,
    attempts: 0,
    quizSolvedIds: [],
    prepChecked: [],
    reflectChecked: [],
  };
}

function loadProgressMap(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('tlh_classroom_progress_v1');
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface TwoLittleHandsClassroomModuleProps {
  /** Kept optional for backwards-compatibility; Learn & Read is Teacher-Only */
  defaultTeacherMode?: boolean;
  onContinueToVocabulary: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function TwoLittleHandsClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel = 'Continue to Vocabulary Zone',
}: TwoLittleHandsClassroomModuleProps) {
  const [prefs, setPrefs] = useTlhVoicePrefs();
  const [viewMode, setViewMode] = useState<'dashboard' | 'teaching'>('dashboard');
  const [focusMode, setFocusMode] = useState(true);
  const [controlsExpanded, setControlsExpanded] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeE, setActiveE] = useState<FiveEStageId>('engage');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  // Per-scene, per-stage mode: Teacher-Led vs AI Teacher (flexible switching!)
  const [stageModes, setStageModes] = useState<Record<string, 'teacher' | 'ai'>>({});

  // Quick access panels & overlays
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);
  const [bigBookOpen, setBigBookOpen] = useState(false);
  const [teachPointsOpen, setTeachPointsOpen] = useState(false);
  const [aiPlayerOpen, setAiPlayerOpen] = useState(false);
  const [aiInitialStepIdx, setAiInitialStepIdx] = useState(0);
  const [scriptModalOpen, setScriptModalOpen] = useState(false);
  const [showChildResponses, setShowChildResponses] = useState(true);
  const [showExplanations, setShowExplanations] = useState(true);
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  // Step-by-step progression inside each 5E stage (only one focused step open at a time!)
  const [stageSubStep, setStageSubStep] = useState<Record<string, number>>({});
  const [completedStages, setCompletedStages] = useState<Record<string, boolean>>({});

  // Live 40-minute session timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Highlights & quizzes
  const [readingHighlightIdx, setReadingHighlightIdx] = useState(-1);
  const [stepHighlightIdx, setStepHighlightIdx] = useState(-1);
  const [inlineAiPlayingId, setInlineAiPlayingId] = useState<string | null>(null);
  const [inlineAiHighlightIdx, setInlineAiHighlightIdx] = useState(-1);
  const [inlineAiHintIds, setInlineAiHintIds] = useState<Record<string, boolean>>({});
  const [inlineAiAnswerIds, setInlineAiAnswerIds] = useState<Record<string, boolean>>({});
  const [blankDrafts, setBlankDrafts] = useState<Record<string, string>>({});
  const [qFeedback, setQFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [warmUpPicked, setWarmUpPicked] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<ProgressMap>(() => loadProgressMap());

  const scene = TWO_LITTLE_HANDS_11_SCENES[sceneIdx] || TWO_LITTLE_HANDS_11_SCENES[0];
  const sceneProg: SceneProgressEntry = { ...emptyEntry(), ...(progressMap[scene.id] || {}) };
  const guide = useMemo(() => getTeacherGuideForScene(scene.id), [scene.id]);
  const evalQuestions = useMemo(
    () => ensureMinE5Questions(scene.checkQuestions, scene, 5, 7),
    [scene]
  );
  const plan = useMemo(() => getFiveEPlanForScene(scene.id), [scene.id]);
  const sessionTheme = useMemo(
    () => getTlhSessionTheme(scene.sceneNumber, scene.title, scene.keyWords),
    [scene.sceneNumber, scene.title, scene.keyWords]
  );
  const dualScripts = useMemo(
    () =>
      buildDualStageScripts(activeE, {
        sessionTitle: scene.title,
        themePhrase: sessionTheme.themePhrase,
        themePhraseKn: sessionTheme.themePhraseKn,
        isFirstSession: sessionTheme.isFirstSession,
        warmUpMindset: sessionTheme.warmUpMindset,
        exploreMode: sessionTheme.exploreMode,
        contentMode: plan.contentMode === 'poem' ? 'poem' : 'lesson',
        keyWords: scene.keyWords,
      }),
    [activeE, scene, sessionTheme, plan.contentMode]
  );
  const exploreDualScripts = useMemo(
    () =>
      buildDualStageScripts('explore', {
        sessionTitle: scene.title,
        themePhrase: sessionTheme.themePhrase,
        themePhraseKn: sessionTheme.themePhraseKn,
        isFirstSession: sessionTheme.isFirstSession,
        warmUpMindset: sessionTheme.warmUpMindset,
        exploreMode: sessionTheme.exploreMode,
        contentMode: plan.contentMode === 'poem' ? 'poem' : 'lesson',
        keyWords: scene.keyWords,
      }),
    [scene, sessionTheme, plan.contentMode]
  );
  const completeAiSteps = useMemo(() => getCompleteAiStepsForScene(scene.id), [scene.id]);
  const activeStageAiSteps = useMemo(
    () => completeAiSteps.filter((st) => st.eStage === activeE),
    [completeAiSteps, activeE]
  );
  const conversation = useMemo(
    () => getStageConversation(scene.id, activeE),
    [scene.id, activeE]
  );

  const activeEMeta = FIVE_E_STAGES.find((s) => s.id === activeE) || FIVE_E_STAGES[0];
  const activeEIndex = FIVE_E_STAGES.findIndex((s) => s.id === activeE);
  const modeKey = `${scene.id}:${activeE}`;
  const currentStageMode = stageModes[modeKey] || 'teacher';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progressMap));
    } catch {
      // ignore storage quota
    }
  }, [progressMap]);

  // Auto-enable focused teaching chrome whenever teacher enters a session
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

  // 40-minute live session timer
  useEffect(() => {
    if (!timerRunning) return;
    const t = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerRunning]);

  // Reset per-scene local state cleanly when changing scene
  useEffect(() => {
    setActiveE('engage');
    setGalleryIdx(0);
    setStepIdx(0);
    setWarmUpPicked(null);
    setShowAnswerKey(false);
    setReadingHighlightIdx(-1);
    setStepHighlightIdx(-1);
    setElapsedSeconds(0);
    setTimerRunning(false);
    setProgressMap((prev) => {
      const cur = { ...emptyEntry(), ...(prev[scene.id] || {}) };
      if (cur.started) return prev;
      return { ...prev, [scene.id]: { ...cur, started: true } };
    });
  }, [scene.id]);

  const updateSceneProg = (updater: (cur: SceneProgressEntry) => SceneProgressEntry) => {
    setProgressMap((prev) => ({
      ...prev,
      [scene.id]: updater({ ...emptyEntry(), ...(prev[scene.id] || {}) }),
    }));
  };

  const openAiForStage = (eId: FiveEStageId) => {
    unlockTlhAudio();
    const matchIdx = completeAiSteps.findIndex((st) => st.eStage === eId);
    setAiInitialStepIdx(matchIdx >= 0 ? matchIdx : 0);
    setAiPlayerOpen(true);
  };

  const playInlineAiStep = (st: AiTeacherStep) => {
    unlockTlhAudio();
    if (inlineAiPlayingId === st.id) {
      stopEnglishSpeech();
      setInlineAiPlayingId(null);
      setInlineAiHighlightIdx(-1);
      return;
    }
    setInlineAiPlayingId(st.id);
    setInlineAiHighlightIdx(-1);
    const done = () => {
      setInlineAiPlayingId(null);
      setInlineAiHighlightIdx(-1);
    };
    if (st.isPoem) {
      singPoemText(st.voiceTextEn, setInlineAiHighlightIdx, done, undefined, done);
    } else {
      speakEnglishText(st.voiceTextEn, 0.9, setInlineAiHighlightIdx, done, undefined, done);
    }
  };

  const curSubStep = stageSubStep[modeKey] || 0;
  const setCurSubStep = (idx: number) =>
    setStageSubStep((prev) => ({ ...prev, [modeKey]: idx }));

  const completeCurrentStageAndNext = () => {
    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
    if (activeEIndex < FIVE_E_STAGES.length - 1) {
      const nextId = FIVE_E_STAGES[activeEIndex + 1].id;
      setActiveE(nextId);
      setStageSubStep((prev) => ({ ...prev, [`${scene.id}:${nextId}`]: 0 }));
    }
  };

  const completedCount = useMemo(
    () => TWO_LITTLE_HANDS_11_SCENES.filter((s) => progressMap[s.id]?.completed).length,
    [progressMap]
  );

  const activeSlide = scene.bigBookSlides[Math.min(galleryIdx, scene.bigBookSlides.length - 1)];
  const activeStep = scene.teachingSteps[Math.min(stepIdx, scene.teachingSteps.length - 1)];
  const fullReadingText = useMemo(
    () => plan.poemOrReadingLines.join(' '),
    [plan.poemOrReadingLines]
  );

  const stageFocusKn =
    activeE === 'engage'
      ? plan.engageFocusKn
      : activeE === 'explore'
        ? plan.exploreFocusKn
        : activeE === 'explain'
          ? plan.explainFocusKn
          : activeE === 'elaborate'
            ? plan.elaborateFocusKn
            : plan.evaluateFocusKn;

  const stageFocusHi =
    activeE === 'engage'
      ? plan.engageFocusHi
      : activeE === 'explore'
        ? plan.exploreFocusHi
        : activeE === 'explain'
          ? plan.explainFocusHi
          : activeE === 'elaborate'
            ? plan.elaborateFocusHi
            : plan.evaluateFocusHi;

  const activeExplanation = prefs.explanationLang === 'hi' ? stageFocusHi : stageFocusKn;
  const remainingSeconds = Math.max(0, PERIOD_SECONDS - elapsedSeconds);

  const handleCheckAnswer = (q: TlhCheckQuestion, rawAnswer: string) => {
    const clean = rawAnswer.trim().toLowerCase();
    const expected = q.correctAnswer.trim().toLowerCase();
    const isOk =
      q.format === 'oral_action'
        ? true
        : q.format === 'fill_blank'
          ? clean === expected || clean.includes(expected)
          : clean === expected;

    if (isOk) {
      setQFeedback((prev) => ({ ...prev, [q.id]: { ok: true, msg: 'Excellent! Very good!' } }));
      updateSceneProg((cur) => ({
        ...cur,
        attempts: cur.attempts + 1,
        correctCount: cur.quizSolvedIds.includes(q.id) ? cur.correctCount : cur.correctCount + 1,
        quizSolvedIds: cur.quizSolvedIds.includes(q.id)
          ? cur.quizSolvedIds
          : [...cur.quizSolvedIds, q.id],
      }));
    } else {
      setQFeedback((prev) => ({
        ...prev,
        [q.id]: { ok: false, msg: "Good try! Let's look together and try again." },
      }));
      updateSceneProg((cur) => ({
        ...cur,
        attempts: cur.attempts + 1,
        incorrectCount: cur.incorrectCount + 1,
      }));
    }
  };

  const renderFullscreenTeachPointsModal = () => {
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
            onComplete={() => updateSceneProg((c) => ({ ...c, warmUpDone: true }))}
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
            conceptImageUrl={sceneIdx === 0 ? imgTlhE2Explore : scene.coverImage}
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
        title: `Classroom Activity — ${scene.title}`,
        subtitle: 'Guide children to play, point, act, and speak together!',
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
            <TlhSceneActivities
              scene={scene}
              isTeacherMode
              onActivityAttempt={(ok) =>
                updateSceneProg((cur) => ({
                  ...cur,
                  attempts: cur.attempts + 1,
                  correctCount: ok ? cur.correctCount + 1 : cur.correctCount,
                  incorrectCount: ok ? cur.incorrectCount : cur.incorrectCount + 1,
                }))
              }
            />
          </div>
        ),
      },
      ...(scene.listenItems.length > 0
        ? [
            {
              id: `${scene.id}:fs-e4-listen`,
              stage: 'elaborate' as FiveEStageId,
              kicker: 'E4 Elaborate · Listen & Repeat',
              title: 'Listen & Repeat Practice',
              subtitle: 'Play each line and ask children to repeat aloud in chorus!',
              render: () => (
                <div className="grid gap-3 sm:grid-cols-2">
                  {scene.listenItems.map((it) => (
                    <div
                      key={it.label}
                      className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-3.5"
                    >
                      <p className="text-xs font-extrabold text-[#1B5FB0]">{it.label}</p>
                      <TlhInteractiveReader
                        text={it.text}
                        size="sm"
                        newWords={scene.keyWords}
                      />
                      <TlhAudioControls text={it.text} mode={plan.contentMode} compact />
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
              onAttempt={(_qId, ok) =>
                updateSceneProg((cur) => ({
                  ...cur,
                  attempts: cur.attempts + 1,
                  correctCount: ok ? cur.correctCount + 1 : cur.correctCount,
                  incorrectCount: ok ? cur.incorrectCount : cur.incorrectCount + 1,
                }))
              }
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
          contentMode: plan.contentMode,
          pdfUrl: TLH_TEXTBOOK_PDF_URL,
          pdfPages: scene.pdfPages,
          coverImageUrl: scene.coverImage,
          keyWords: scene.keyWords,
          sightWords: scene.sightWords,
          readingLines: scene.importantSentences,
          objectives: scene.objectives,
          warmUpPrompt: scene.warmUp?.prompt,
          warmUpPromptKn: scene.warmUp?.promptKn,
          warmUpAction: scene.warmUp?.actionCue,
          teachingSteps: scene.teachingSteps,
          bigBookSlides: scene.bigBookSlides,
          checkQuestions: scene.checkQuestions,
          revisionSummary: scene.revisionSummary,
          revisionSummaryKn: scene.revisionSummaryKn,
        } satisfies TeachPointsSessionData}
        customActivities={customActivities}
        initialStage={activeE}
        chapterTitle="Two Little Hands"
        onClose={() => setTeachPointsOpen(false)}
        onStageChange={(st) => setActiveE(st)}
        hasPrevSession={sceneIdx > 0}
        hasNextSession={sceneIdx < TWO_LITTLE_HANDS_11_SCENES.length - 1}
        onPrevSession={() => setSceneIdx((i) => Math.max(0, i - 1))}
        onNextSession={() =>
          setSceneIdx((i) => Math.min(TWO_LITTLE_HANDS_11_SCENES.length - 1, i + 1))
        }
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
                Class 1 · English · Mridang · Chapter 1
              </p>
              <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                Two Little Hands — 5E Classroom Teaching Guide
              </h2>
              <p className="mt-1 text-xs font-bold text-[#5B6B85]">
                11 focused 40-minute sessions covering Textbook pp. 1–14 · Big Book, Simple English Teacher Scripts &amp; Interactive Activities
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
                {completedCount} / {TWO_LITTLE_HANDS_11_SCENES.length} Done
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
                onClick={() => {
                  setSceneIdx(0);
                  setActiveE('engage');
                  setStageSubStep((prev) => ({
                    ...prev,
                    [`${TWO_LITTLE_HANDS_11_SCENES[0].id}:engage`]: 0,
                  }));
                  setViewMode('teaching');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-[#FFC93C] hover:bg-[#1B5FB0] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" /> Start Session 1
              </button>
            </div>
          </div>
        </div>

        {voiceSettingsOpen && <TlhVoiceSettingsPanel />}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TWO_LITTLE_HANDS_11_SCENES.map((sc, idx) => {
            const p = { ...emptyEntry(), ...(progressMap[sc.id] || {}) };
            const scPlan = getFiveEPlanForScene(sc.id);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  stopEnglishSpeech();
                  setSceneIdx(idx);
                  setActiveE('engage');
                  setStageSubStep((prev) => ({ ...prev, [`${sc.id}:engage`]: 0 }));
                  setViewMode('teaching');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left transition hover:-translate-y-0.5 hover:border-[#0B3C7D] cursor-pointer ${
                  p.completed ? 'border-[#15803D]' : 'border-[#D9E6F5]'
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#FFFDF7]">
                  <SafeImage
                    src={sc.coverImage}
                    alt={sc.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-2 top-2 rounded-lg bg-[#0B3C7D] px-2 py-0.5 text-[10px] font-extrabold text-[#FFC93C]">
                    Session {sc.sceneNumber} · {sc.pagesLabel}
                  </span>
                  {p.completed && (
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
                      {prefs.explanationLang === 'hi' ? scPlan.titleHi : sc.titleKn}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {scPlan.contentMode === 'poem' ? 'Poem · 5E' : '5E Session'} · {sc.bigBookSlides.length} Big Book Slides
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

  return (
    <div className="space-y-3">
      {/* Compact Sticky Focus Teaching Bar (replaces tall multi-row headers during live teaching) */}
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
              onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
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
              disabled={sceneIdx >= TWO_LITTLE_HANDS_11_SCENES.length - 1}
              onClick={() =>
                setSceneIdx((i) => Math.min(TWO_LITTLE_HANDS_11_SCENES.length - 1, i + 1))
              }
              aria-label="Next session"
              className="rounded p-0.5 hover:bg-white/15 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Compact 5E Stage Switcher */}
        <div className="flex flex-wrap items-center gap-1">
          {FIVE_E_STAGES.map((st) => {
            const isActive = activeE === st.id;
            const stDone = Boolean(completedStages[`${scene.id}:${st.id}`]);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveE(st.id)}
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

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-1">
          <div className="inline-flex rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-0.5">
            <button
              type="button"
              onClick={() => setStageModes((p) => ({ ...p, [modeKey]: 'teacher' }))}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                currentStageMode === 'teacher' ? 'bg-[#0B3C7D] text-white' : 'text-[#0B3C7D]'
              }`}
            >
              Teacher
            </button>
            <button
              type="button"
              onClick={() => {
                unlockTlhAudio();
                setStageModes((p) => ({ ...p, [modeKey]: 'ai' }));
              }}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                currentStageMode === 'ai' ? 'bg-[#7E22CE] text-white' : 'text-[#7E22CE]'
              }`}
            >
              AI
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTimerRunning((r) => !r)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-2 py-1.5 text-[11px] font-extrabold tabular-nums text-[#78350F] cursor-pointer"
            title={timerRunning ? 'Pause 40-min timer' : 'Start 40-min timer'}
          >
            <Clock className="h-3 w-3 text-[#B45309]" />
            <span>{formatClock(remainingSeconds)}</span>
          </button>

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

          {activeE === 'explain' && (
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

      {showFullTopChrome && (
        <>
          {/* Persistent Top Control Bar */}
          <section className="sh-card space-y-3 border-2 border-[#D9E6F5] bg-gradient-to-r from-[#F4F9FF] via-white to-[#FFFBEB] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>All 11 Sessions</span>
            </button>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-2.5 py-1 text-[11px] font-extrabold uppercase text-[#FFC93C]">
              <GraduationCap className="h-3.5 w-3.5" /> Teacher-Only
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Live 40-Min Session Timer */}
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

            {/* Explanation Language Switch (Never resets lesson or timer!) */}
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

            {activeE === 'explain' && (
              <button
                type="button"
                onClick={() => setBigBookOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Big Book</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openAiForStage(activeE)}
              className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#6B21A8] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Start AI Teaching</span>
            </button>
          </div>
        </div>

        {/* Scene Navigator Pills */}
        <div className="flex flex-wrap gap-1.5">
          {TWO_LITTLE_HANDS_11_SCENES.map((sc, i) => {
            const p = progressMap[sc.id];
            const scPlan = getFiveEPlanForScene(sc.id);
            const isCur = i === sceneIdx;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSceneIdx(i)}
                className={`rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                  isCur
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                    : p?.completed
                      ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                {p?.completed ? '✓ ' : ''}
                {scPlan.contentMode === 'poem' ? '🎵 ' : ''}Session {sc.sceneNumber}
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Voice Status Indicator (Generating / Speaking / Error) */}
      <TlhAudioStatusBanner />

      {/* Expandable Dedicated Voice Settings Panel */}
      {voiceSettingsOpen && <TlhVoiceSettingsPanel />}

      {/* Active Scene Banner */}
      <section
        className="rounded-3xl p-5 text-white shadow-md"
        style={{ backgroundColor: scene.accentColor }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
              Session {scene.sceneNumber} · 40 Min Plan · {scene.pagesLabel} · {plan.contentModeLabel}
            </p>
            <h3 className="sh-display mt-1 text-2xl font-extrabold sm:text-3xl">
              Session {scene.sceneNumber}: {scene.title}
            </h3>
            <p className="student-kn text-sm font-bold text-white/90">
              {prefs.explanationLang === 'hi' ? plan.titleHi : scene.titleKn}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={sceneIdx <= 0}
              onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-2 text-xs font-extrabold hover:bg-white/25 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" /> Prev Session
            </button>
            <button
              type="button"
              disabled={sceneIdx >= TWO_LITTLE_HANDS_11_SCENES.length - 1}
              onClick={() =>
                setSceneIdx((i) => Math.min(TWO_LITTLE_HANDS_11_SCENES.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] disabled:opacity-40 cursor-pointer"
            >
              Next Session <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 5E Stage Bar (5 + 8 + 12 + 10 + 5 = 40 Minutes!) */}
      <nav
        aria-label="5E Lesson Plan stages"
        className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-[#D9E6F5] bg-white p-2.5 sm:grid-cols-3 lg:grid-cols-5"
      >
        {FIVE_E_STAGES.map((st) => {
          const isActive = activeE === st.id;
          const stKey = `${scene.id}:${st.id}`;
          const stMode = stageModes[stKey] || 'teacher';
          const stDone = Boolean(completedStages[stKey]);
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveE(st.id)}
              className={`flex flex-col items-start rounded-xl border-2 px-3 py-2 text-left transition cursor-pointer ${
                isActive
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm ring-2 ring-[#FFC93C]'
                  : stDone
                    ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                    : 'border-[#E6EFF9] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="text-[11px] font-extrabold uppercase">
                  {stDone && !isActive ? '✓ ' : ''}
                  {st.shortLabel}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums ${
                    isActive ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-white text-[#5B6B85]'
                  }`}
                >
                  {st.minutes}m
                </span>
              </div>
              <div className="mt-0.5 flex w-full items-center justify-between gap-1">
                <span className={`student-kn text-[11px] font-bold ${isActive ? 'text-sky-100' : 'text-[#5B6B85]'}`}>
                  {prefs.explanationLang === 'hi' ? st.hindiLabel : st.kannadaLabel}
                </span>
                {stMode === 'ai' && (
                  <span className="rounded bg-[#9333EA] px-1 text-[9px] font-extrabold text-white">
                    AI
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Stage Mode Switch (Teacher-Led vs AI Teacher) + Quick Access Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-white p-3">
        <div className="inline-flex rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-1">
          <button
            type="button"
            onClick={() => setStageModes((p) => ({ ...p, [modeKey]: 'teacher' }))}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              currentStageMode === 'teacher'
                ? 'bg-[#0B3C7D] text-white'
                : 'text-[#0B3C7D] hover:bg-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Teacher-Led</span>
          </button>
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              setStageModes((p) => ({ ...p, [modeKey]: 'ai' }));
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              currentStageMode === 'ai'
                ? 'bg-[#7E22CE] text-white'
                : 'text-[#7E22CE] hover:bg-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Teacher</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScriptModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Show Teacher Script</span>
          </button>
          <button
            type="button"
            onClick={() => setShowChildResponses((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            {showChildResponses ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showChildResponses ? 'Hide Child Responses' : 'Show Child Responses'}</span>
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
        </>
      )}

      {/* Live Voice Status Indicator (only visible while speaking/loading) */}
      {!showFullTopChrome && <TlhAudioStatusBanner />}

      {/* Inline AI Teacher Classroom Console for the Active 5E Stage */}
      {currentStageMode === 'ai' && (
        <section className="space-y-4 rounded-3xl border-2 border-[#C084FC] bg-gradient-to-br from-[#FAF5FF] via-white to-[#EEF5FF] p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9D5FF] pb-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#7E22CE] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  <Sparkles className="h-3 w-3" /> AI Teacher Active · {activeEMeta.shortLabel}
                </span>
                <span className="rounded-lg bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-extrabold text-[#6B21A8]">
                  {activeStageAiSteps.length} Ready Voice {activeStageAiSteps.length === 1 ? 'Step' : 'Steps'}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#581C87]">
                AI Teacher can teach this entire {activeEMeta.label} ({activeEMeta.minutes} min) stage directly with voice, actions, question pauses, and {prefs.explanationLang === 'hi' ? 'Hindi' : 'Kannada'} explanations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAiForStage(activeE)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7E22CE] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#6B21A8] cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Auto-Teach Full Period (All 5Es)</span>
            </button>
          </div>

          <div className="space-y-3">
            {activeStageAiSteps.map((st, idx) => {
              const isPlayingThis = inlineAiPlayingId === st.id;
              const expTxt = prefs.explanationLang === 'hi' ? st.explanationHi : st.explanationKn;
              const hintOpen = Boolean(inlineAiHintIds[st.id]);
              const answerOpen = Boolean(inlineAiAnswerIds[st.id]);
              return (
                <div
                  key={st.id}
                  className="space-y-3 rounded-2xl border border-[#D8B4FE] bg-white p-4 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#0B3C7D] px-2 py-0.5 text-[10px] font-extrabold text-[#FFC93C]">
                        Step {idx + 1}
                      </span>
                      <h5 className="sh-display text-sm font-extrabold text-[#0B3C7D]">
                        {st.title}
                      </h5>
                      {st.isPoem && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF5FF] px-2 py-0.5 text-[10px] font-extrabold text-[#7E22CE]">
                          <Music className="h-3 w-3" /> Song
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => playInlineAiStep(st)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                          isPlayingThis
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-[#FFC93C] text-[#0B3C7D] hover:bg-[#FFD86B]'
                        }`}
                      >
                        {isPlayingThis ? (
                          <>
                            <Pause className="h-3.5 w-3.5" />
                            <span>Stop Voice</span>
                          </>
                        ) : st.isPoem ? (
                          <>
                            <Music className="h-3.5 w-3.5" />
                            <span>Sing AI Voice</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>Play AI Voice (This Step)</span>
                          </>
                        )}
                      </button>
                      {expTxt && (
                        <button
                          type="button"
                          onClick={() => {
                            unlockTlhAudio();
                            setInlineAiPlayingId(null);
                            speakExplanationText(expTxt, prefs.explanationLang);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-extrabold text-[#065F46] hover:bg-[#D1FAE5] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          <span>Explain in {prefs.explanationLang === 'hi' ? 'हिन्दी' : 'ಕನ್ನಡ'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E6EFF9] bg-[#F8FBFF] p-3">
                    <TlhInteractiveReader
                      text={st.voiceTextEn}
                      activeWordIdx={isPlayingThis ? inlineAiHighlightIdx : -1}
                      size="md"
                      newWords={scene.keyWords}
                    />
                  </div>

                  <p className="rounded-lg bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#92400E]">
                    <strong>Action Cue:</strong> {st.actionInstruction}
                  </p>

                  {expTxt && (
                    <p className="student-kn rounded-lg bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#065F46]">
                      <strong>{prefs.explanationLang === 'hi' ? 'हिन्दी:' : 'ಕನ್ನಡ:'}</strong> {expTxt}
                    </p>
                  )}

                  {st.hasQuestionPause && (
                    <div className="space-y-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
                      <p className="text-xs font-extrabold text-[#1E3A8A]">
                        Question Pause: {st.questionEn}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            unlockTlhAudio();
                            speakEnglishText(st.questionEn || st.voiceTextEn, 0.88);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#BFDBFE] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#1D4ED8] cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" /> Repeat Question
                        </button>
                        {st.hintEn && (
                          <button
                            type="button"
                            onClick={() => {
                              unlockTlhAudio();
                              setInlineAiHintIds((prev) => ({ ...prev, [st.id]: true }));
                              speakEnglishText(st.hintEn!, 0.88);
                            }}
                            className="rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-extrabold text-[#92400E] cursor-pointer"
                          >
                            Give Hint
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            unlockTlhAudio();
                            setInlineAiAnswerIds((prev) => ({ ...prev, [st.id]: true }));
                            const ans = [st.expectedAnswerEn, st.praiseEn].filter(Boolean).join(' ');
                            if (ans) speakEnglishText(ans, 0.9);
                          }}
                          className="rounded-lg bg-[#047857] px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer"
                        >
                          Reveal &amp; Speak Answer
                        </button>
                      </div>
                      {hintOpen && st.hintEn && (
                        <p className="text-xs font-bold text-[#92400E]">Hint: {st.hintEn}</p>
                      )}
                      {answerOpen && (
                        <p className="text-xs font-extrabold text-[#065F46]">
                          Answer: {st.expectedAnswerEn} {st.praiseEn ? `— ${st.praiseEn}` : ''}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E9D5FF] pt-3">
            {activeEIndex < FIVE_E_STAGES.length - 1 ? (
              <button
                type="button"
                onClick={completeCurrentStageAndNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#065F46] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  Complete {activeEMeta.label} &amp; Go to {FIVE_E_STAGES[activeEIndex + 1].shortLabel}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  updateSceneProg((c) => ({ ...c, completed: true }));
                  if (sceneIdx < TWO_LITTLE_HANDS_11_SCENES.length - 1) setSceneIdx((i) => i + 1);
                  else onContinueToVocabulary();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#065F46] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {sceneIdx < TWO_LITTLE_HANDS_11_SCENES.length - 1
                    ? `Complete Session ${scene.sceneNumber} & Go to Session ${scene.sceneNumber + 1}`
                    : 'Finish Sessions & Go to Vocabulary Zone'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Active 5E Stage — Focused Step-by-Step Content (ONLY what belongs to this E!) */}
      {currentStageMode === 'teacher' && (() => {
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
                          {scene.objectives.map((obj) => (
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
                      {guide && (
                        <div className="space-y-2 border-t border-[#E6EFF9] pt-3">
                          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                            Quick Materials &amp; Preparation
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {guide.beforeYouTeach.materialsNeeded.map((m) => (
                              <span
                                key={m}
                                className="rounded-lg border border-[#B9D5F7] bg-[#F4F9FF] px-2.5 py-1 text-xs font-bold text-[#0B3C7D]"
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                          <div className="space-y-1.5">
                            {guide.beforeYouTeach.preparationKn.map((item, idx) => {
                              const checked = sceneProg.prepChecked.includes(idx);
                              return (
                                <label
                                  key={item}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#F8FBFF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      updateSceneProg((cur) => {
                                        const nextPrep = checked
                                          ? cur.prepChecked.filter((i) => i !== idx)
                                          : [...cur.prepChecked, idx];
                                        return {
                                          ...cur,
                                          prepChecked: nextPrep,
                                          prepared:
                                            nextPrep.length ===
                                            guide.beforeYouTeach.preparationKn.length,
                                        };
                                      })
                                    }
                                    className="h-3.5 w-3.5 accent-[#047857]"
                                  />
                                  <span className="student-kn">{item}</span>
                                </label>
                              );
                            })}
                          </div>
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
                      onComplete={() =>
                        updateSceneProg((c) => ({ ...c, warmUpDone: true }))
                      }
                      onReadyForExplore={() => {
                        setActiveE('explore');
                        setStageSubStep((prev) => ({
                          ...prev,
                          [`${scene.id}:explore`]: 0,
                        }));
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
                        conceptImageUrl={sceneIdx === 0 ? imgTlhE2Explore : scene.coverImage}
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
                        plan.contentMode === 'poem'
                          ? 'Sing Along Poem (Textbook Text)'
                          : 'Read Aloud (Textbook Text)',
                      content: (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <TlhAudioControls
                              text={fullReadingText}
                              mode={plan.contentMode}
                              showWordByWord
                              onWordHighlight={setReadingHighlightIdx}
                            />
                            <button
                              type="button"
                              onClick={() => openAiForStage('explain')}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#7E22CE] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5" /> AI Teacher Read
                            </button>
                          </div>
                          <div className="space-y-1.5 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
                            {(() => {
                              let offset = 0;
                              return plan.poemOrReadingLines.map((line, lineIdx) => {
                                const wordCount = line.trim().split(/\s+/).filter(Boolean).length;
                                const localHighlight =
                                  readingHighlightIdx >= offset &&
                                  readingHighlightIdx < offset + wordCount
                                    ? readingHighlightIdx - offset
                                    : -1;
                                offset += wordCount;
                                const addStanzaGap =
                                  scene.id === 'tlh-s1' && (lineIdx === 4 || lineIdx === 8);
                                return (
                                  <div
                                    key={`${scene.id}-line-${lineIdx}`}
                                    className={addStanzaGap ? 'pt-3' : undefined}
                                  >
                                    <TlhInteractiveReader
                                      text={line}
                                      activeWordIdx={localHighlight}
                                      size="lg"
                                      newWords={scene.keyWords}
                                    />
                                  </div>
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
                          <DualTeacherScriptCard
                            heading={
                              plan.contentMode === 'poem'
                                ? 'How to Say This Poem (Simple English + ಕನ್ನಡ)'
                                : 'How to Explain This Page (Simple English + ಕನ್ನಡ)'
                            }
                            interactText={
                              plan.contentMode === 'poem'
                                ? 'Children, look at the picture on the right. First listen to me. Then clap softly and say it with me!'
                                : 'Children, look at the picture on the right. Listen to me first. Then say the line with me!'
                            }
                            interactTextKn={
                              plan.contentMode === 'poem'
                                ? 'ಮಕ್ಕಳೇ, ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಮೊದಲು ನನ್ನ ಮಾತನ್ನು ಕೇಳಿ. ನಂತರ ಮೆತ್ತಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ನನ್ನ ಜೊತೆ ಹೇಳಿ!'
                                : 'ಮಕ್ಕಳೇ, ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ಮೊದಲು ನನ್ನ ಮಾತನ್ನು ಕೇಳಿ. ನಂತರ ನನ್ನ ಜೊತೆ ಈ ಸಾಲನ್ನು ಹೇಳಿ!'
                            }
                            explainText={
                              plan.contentMode === 'poem'
                                ? `Today we learn ${sessionTheme.themePhrase}. Read one line slowly and act it out with a smile!`
                                : `Today we learn ${sessionTheme.themePhrase}. Tap any dotted word to hear it. Match each word with the picture.`
                            }
                            explainTextKn={
                              plan.contentMode === 'poem'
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
                              Line {activeStep.stepNumber} of {scene.teachingSteps.length}:{' '}
                              {activeStep.label}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {scene.teachingSteps.map((st, i) => (
                                <button
                                  key={st.id}
                                  type="button"
                                  onClick={() => {
                                    setStepIdx(i);
                                    setGalleryIdx(Math.min(i, Math.max(0, scene.bigBookSlides.length - 1)));
                                    setStepHighlightIdx(-1);
                                  }}
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                                    i === stepIdx
                                      ? 'bg-[#0B3C7D] text-white'
                                      : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
                                  }`}
                                >
                                  {st.stepNumber}
                                </button>
                              ))}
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
                            mode={plan.contentMode}
                            compact
                            showWordByWord
                            onWordHighlight={setStepHighlightIdx}
                          />
                          <p className="rounded-lg bg-[#FFFBEB] px-3 py-1.5 text-xs font-bold text-[#92400E]">
                            <strong>Action:</strong> {activeStep.action}
                          </p>
                          <DualTeacherScriptCard
                            heading="Explain This Line (Simple English + ಕನ್ನಡ)"
                            interactText={`Look at the picture on the right. Do this with me: ${activeStep.action}. Say it softly once. Now say it together!`}
                            interactTextKn="ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ. ನನ್ನ ಜೊತೆ ಅಭಿನಯ ಮಾಡಿ! ಮೊದಲು ಮೆತ್ತಗೆ ಹೇಳಿ. ಈಗ ಎಲ್ಲರೂ ಒಟ್ಟಿಗೆ ಹೇಳಿ!"
                            explainText={getStepExplainEnglishScript(activeStep)}
                            explainTextKn={activeStep.teacherInstructionKn}
                            compact
                          />
                          {showExplanations && (
                            <p className="student-kn rounded-lg bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#065F46]">
                              {activeStep.teacherInstructionKn}
                            </p>
                          )}
                          {scene.teachingSteps.length > 1 && (
                            <div className="flex items-center justify-between gap-2 border-t border-[#D9E6F5] pt-2.5">
                              <button
                                type="button"
                                disabled={stepIdx <= 0}
                                onClick={() => {
                                  const next = Math.max(0, stepIdx - 1);
                                  setStepIdx(next);
                                  setGalleryIdx(Math.min(next, Math.max(0, scene.bigBookSlides.length - 1)));
                                  setStepHighlightIdx(-1);
                                }}
                                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                <span>Prev Line</span>
                              </button>
                              <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                                {Math.min(stepIdx, scene.teachingSteps.length - 1) + 1} /{' '}
                                {scene.teachingSteps.length}
                              </span>
                              <button
                                type="button"
                                disabled={stepIdx >= scene.teachingSteps.length - 1}
                                onClick={() => {
                                  const next = Math.min(scene.teachingSteps.length - 1, stepIdx + 1);
                                  setStepIdx(next);
                                  setGalleryIdx(Math.min(next, Math.max(0, scene.bigBookSlides.length - 1)));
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
                        title: `Classroom Activity — ${scene.title}`,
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
                            <TlhSceneActivities
                              scene={scene}
                              isTeacherMode
                              onActivityAttempt={(ok) =>
                                updateSceneProg((cur) => ({
                                  ...cur,
                                  attempts: cur.attempts + 1,
                                  correctCount: ok ? cur.correctCount + 1 : cur.correctCount,
                                  incorrectCount: ok ? cur.incorrectCount : cur.incorrectCount + 1,
                                }))
                              }
                            />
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
                              {scene.listenItems.map((it) => (
                                <div
                                  key={it.label}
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
                                    mode={plan.contentMode}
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
                              onAttempt={(_qId, ok) =>
                                updateSceneProg((cur) => ({
                                  ...cur,
                                  attempts: cur.attempts + 1,
                                  correctCount: ok ? cur.correctCount + 1 : cur.correctCount,
                                  incorrectCount: ok ? cur.incorrectCount : cur.incorrectCount + 1,
                                }))
                              }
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
                                Session {scene.sceneNumber} Wrap-Up Checklist
                              </p>
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
                                <Star className="h-3.5 w-3.5 fill-[#FFC93C] text-[#F59E0B]" />
                                {sceneProg.correctCount} Correct
                              </span>
                            </div>

                            {guide && (
                              <div className="grid gap-1.5 sm:grid-cols-2">
                                {guide.teacherReflectionChecklistKn.map((item, idx) => {
                                  const checked = sceneProg.reflectChecked.includes(idx);
                                  return (
                                    <label
                                      key={item}
                                      className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#1D2B45]"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() =>
                                          updateSceneProg((cur) => ({
                                            ...cur,
                                            reflectChecked: checked
                                              ? cur.reflectChecked.filter((i) => i !== idx)
                                              : [...cur.reflectChecked, idx],
                                          }))
                                        }
                                        className="h-3.5 w-3.5 accent-[#047857]"
                                      />
                                      <span className="student-kn">{item}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                                    updateSceneProg((c) => ({
                                      ...c,
                                      completed: true,
                                      needsRevision: false,
                                    }));
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                  <ClipboardCheck className="h-4 w-4" />
                                  <span>
                                    {sceneProg.completed
                                      ? 'Session Completed ✓'
                                      : 'Mark Session Completed'}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSceneProg((c) => ({
                                      ...c,
                                      needsRevision: !c.needsRevision,
                                    }))
                                  }
                                  className="rounded-xl border border-[#BBF7D0] bg-white px-3 py-2 text-xs font-extrabold text-[#166534] cursor-pointer"
                                >
                                  {sceneProg.needsRevision
                                    ? 'Revision Marked'
                                    : 'Mark Revision Needed'}
                                </button>
                              </div>
                              {sceneIdx < TWO_LITTLE_HANDS_11_SCENES.length - 1 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                                    updateSceneProg((c) => ({ ...c, completed: true }));
                                    setSceneIdx((i) => i + 1);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                  <span>Go to Session {scene.sceneNumber + 1}</span>
                                  <ArrowRight className="h-4 w-4" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCompletedStages((prev) => ({ ...prev, [modeKey]: true }));
                                    updateSceneProg((c) => ({ ...c, completed: true }));
                                    onContinueToVocabulary();
                                  }}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                  <span>{finishButtonLabel}</span>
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
        const showExplainBigBook =
          activeE === 'explain' && scene.bigBookSlides.length > 0 && Boolean(activeSlide);
        const safeGalleryIdx = Math.min(
          Math.max(0, galleryIdx),
          Math.max(0, scene.bigBookSlides.length - 1)
        );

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

            {/* Step Progression Controls */}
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
                  onClick={() => setCurSubStep(safeSub + 1)}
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

        const explainBigBookAside = showExplainBigBook && activeSlide ? (
          <aside
            aria-label="Big Book Visual Reference"
            className="overflow-hidden rounded-3xl border-2 border-[#B9D5F7] bg-white shadow-xs lg:sticky lg:top-16"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9E6F5] bg-[#EEF5FF] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B3C7D] text-[#FFC93C]">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div>
                  <p className="sh-display text-sm font-extrabold leading-tight text-[#0B3C7D]">
                    Big Book
                  </p>
                  <p className="text-[11px] font-bold text-[#1B5FB0] tabular-nums">
                    Slide {safeGalleryIdx + 1} of {scene.bigBookSlides.length}
                    {activeSlide.isOriginalPdf && activeSlide.pdfPage
                      ? ` · Page ${activeSlide.pdfPage}`
                      : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBigBookOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#F5BC22] cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Fullscreen</span>
              </button>
            </div>

            {/* Scrollable Big Book Image Viewer */}
            <div className="space-y-3 bg-[#F7FBFF] p-3">
              <div className="max-h-[420px] overflow-y-auto overflow-x-hidden rounded-2xl border border-[#D9E6F5] bg-white">
                {activeSlide.isOriginalPdf && activeSlide.pdfPage ? (
                  <PdfPagePreview
                    pdfUrl={TLH_TEXTBOOK_PDF_URL}
                    pageNumber={activeSlide.pdfPage}
                    alt={activeSlide.title}
                    fallbackImageUrl={scene.coverImage}
                    className="h-full w-full"
                    overlay={
                      activeSlide.pdfPage === 6 ? <Page6HotspotOverlay /> : undefined
                    }
                  />
                ) : activeSlide.imageUrl ? (
                  <SafeImage
                    src={activeSlide.imageUrl}
                    alt={activeSlide.title}
                    className="aspect-[4/3] w-full object-contain"
                  />
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center bg-[#F7FBFF] p-6">
                    <span className="text-7xl">{activeSlide.emoji || '📘'}</span>
                  </div>
                )}
              </div>

              {/* Prev / Next Image Navigation */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={safeGalleryIdx <= 0}
                  onClick={() => setGalleryIdx(Math.max(0, safeGalleryIdx - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev</span>
                </button>
                <span className="text-[11px] font-extrabold text-[#5B6B85] tabular-nums">
                  {safeGalleryIdx + 1} / {scene.bigBookSlides.length}
                </span>
                <button
                  type="button"
                  disabled={safeGalleryIdx >= scene.bigBookSlides.length - 1}
                  onClick={() =>
                    setGalleryIdx(Math.min(scene.bigBookSlides.length - 1, safeGalleryIdx + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] disabled:opacity-40 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Horizontally Scrollable Slide Picker */}
              {scene.bigBookSlides.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {scene.bigBookSlides.map((sl, i) => (
                    <button
                      key={sl.id}
                      type="button"
                      onClick={() => setGalleryIdx(i)}
                      className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                        i === safeGalleryIdx
                          ? 'bg-[#0B3C7D] text-white'
                          : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#1B5FB0]'
                      }`}
                    >
                      {sl.isOriginalPdf ? `p.${sl.pdfPage}` : sl.word || `Card ${i + 1}`}
                    </button>
                  ))}
                </div>
              )}

              {/* Matching Slide Caption & Prompt */}
              <div className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-white p-3">
                <p className="text-xs font-extrabold text-[#0B3C7D]">{activeSlide.title}</p>
                <TlhInteractiveReader
                  text={activeSlide.sentence}
                  size="sm"
                  newWords={scene.keyWords}
                />
                {activeSlide.question && (
                  <p className="text-xs font-bold text-[#1B5FB0]">
                    Ask: {activeSlide.question}
                  </p>
                )}
                <TeacherEnglishScriptCard
                  label="Teacher Script (Simple English)"
                  text={getSlideExplainEnglishScript(activeSlide, guide)}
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
            {/* Compact Stage Goal Strip + Simple English Script */}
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

            {/* Step 1 -> Step 2 -> Step 3 Selector Strip */}
            <div className="flex flex-wrap items-center gap-2">
              {stepCards.map((sc, i) => {
                const isActive = i === safeSub;
                const isPast = i < safeSub || Boolean(completedStages[modeKey]);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setCurSubStep(i)}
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

            {/* Focused Active Step Card (+ Sticky Right-Side Big Book Panel in Explain Stage) */}
            {showExplainBigBook ? (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
                <div className="min-w-0 lg:col-span-7">{stepSectionNode}</div>
                <div className="min-w-0 lg:col-span-5">{explainBigBookAside}</div>
              </div>
            ) : (
              stepSectionNode
            )}
          </div>
        );
      })()}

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
            if (activeEIndex < FIVE_E_STAGES.length - 1) setActiveE(FIVE_E_STAGES[activeEIndex + 1].id);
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

      {/* Dedicated Full-Focus Teacher Script Overlay */}
      {scriptModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071A38]/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Teacher Conversation Script"
        >
          <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#0B3C7D] px-5 py-3.5 text-white">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#FFC93C]" />
                <div>
                  <h3 className="sh-display text-base font-extrabold">
                    Teacher Script — Session {scene.sceneNumber} · {activeEMeta.label}
                  </h3>
                  <p className="text-[11px] font-bold text-sky-100">
                    Large readable script for live classroom teaching
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScriptModalOpen(false)}
                className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-extrabold hover:bg-white/25 cursor-pointer"
              >
                <X className="h-4 w-4" /> Hide Teacher Script
              </button>
            </div>
            <div className="flex-1 overflow-auto p-5">
              <TlhDialoguePanel
                bundle={conversation}
                showChildResponses={showChildResponses}
                showExplanations={showExplanations}
                largeScriptMode
              />
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Storybook Big Book Modal */}
      <TlhBigBookModal
        open={bigBookOpen}
        scenes={TWO_LITTLE_HANDS_11_SCENES}
        initialSceneIndex={sceneIdx}
        initialSlideIndex={galleryIdx}
        onStartAiTeacher={() => openAiForStage(activeE)}
        onClose={() => setBigBookOpen(false)}
      />

      {/* AI Teacher Audio Teaching Mode Player */}
      <TlhAiTeacherPlayer
        open={aiPlayerOpen}
        scene={scene}
        steps={completeAiSteps}
        initialStepIdx={aiInitialStepIdx}
        autoPlayOnOpen={false}
        onClose={() => setAiPlayerOpen(false)}
      />

      {/* Fullscreen Key Teaching Points & Live E1–E5 Activities Presenter */}
      {renderFullscreenTeachPointsModal()}
    </div>
  );
}
