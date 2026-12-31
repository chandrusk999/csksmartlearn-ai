import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import imgFwpSightMarigolds from '../../assets/images/fwp_s7_single_marigolds.jpg';
import imgFwpSightOranges from '../../assets/images/fwp_s7_single_oranges.jpg';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Feather,
  FileText,
  Gamepad2,
  GraduationCap,
  KeyRound,
  Layers,
  Lightbulb,
  Lock,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import {
  ConfettiBurst,
  ExplorerProgressRing,
  ExplorerTileBadge,
  KannadaSupportBox,
  type ExplorerTileTone,
} from '../../components/student/ExplorerPrimitives';
import { Class1WritingPracticePanel } from '../../components/student/Class1WritingPracticePanel';
import { StudentClassLockNotice } from '../../components/student/StudentClassLockNotice';
import { InteractiveGamePlayer } from '../../components/student/InteractiveGamePlayer';
import { InteractivePictureReader } from '../../components/student/InteractivePictureReader';
import { getStudentClassAccessStatus } from '../../utils/studentAccess';
import { LbaPracticePanel } from '../../components/student/LbaPracticePanel';
import { Class1LbaWorkbookModule } from '../../components/student/lba/Class1LbaWorkbookModule';
import { getClass1LbaWorkbook } from '../../data/lba';
import { PictureBadge } from '../../components/student/PictureVisuals';
import { ClassroomPackPanel } from '../../components/student/ClassroomPackPanel';
import { PictureTimeSpeakCard } from '../../components/student/PictureTimeSpeakCard';
import { PoetIntroductionPanel } from '../../components/student/PoetIntroductionPanel';
import { QuestionBankPanel } from '../../components/student/QuestionBankPanel';
import { TwoLittleHandsQuestionBank } from '../../components/student/TwoLittleHandsQuestionBank';
import { FullPoemPlayerCard } from '../../components/student/FullPoemPlayerCard';
import { DrawingPadActivity } from '../../components/student/DrawingPadActivity';
import { OralAnswerRecorder } from '../../components/student/OralAnswerRecorder';
import { QuestionListenButton } from '../../components/student/QuestionListenButton';
import { ScenePictureSeriesPanel } from '../../components/student/ScenePictureSeriesPanel';
import { SceneStorybookFallback } from '../../components/student/SceneStorybookFallback';
import { UnitTestPanel } from '../../components/student/UnitTestPanel';
import { VoiceReaderBar } from '../../components/student/VoiceReaderBar';
import { VoiceTypingButton } from '../../components/student/VoiceTypingButton';
import { TwoLittleHandsClassroomModule } from '../../components/student/tlh/TwoLittleHandsClassroomModule';
import { GreetingsClassroomModule } from '../../components/student/greetings/GreetingsClassroomModule';
import { PictureTimeClassroomModule } from '../../components/student/pictureTime/PictureTimeClassroomModule';
import { CapSellerClassroomModule } from '../../components/student/capSeller/CapSellerClassroomModule';
import { AFarmClassroomModule } from '../../components/student/aFarm/AFarmClassroomModule';
import { FunWithPicturesClassroomModule } from '../../components/student/funWithPictures/FunWithPicturesClassroomModule';
import { FoodWeEatClassroomModule } from '../../components/student/foodWeEat/FoodWeEatClassroomModule';
import { FourSeasonsClassroomModule } from '../../components/student/fourSeasons/FourSeasonsClassroomModule';
import { AnandisRainbowClassroomModule } from '../../components/student/anandisRainbow/AnandisRainbowClassroomModule';
import { Universal5EClassroomModule } from '../../components/student/Universal5EClassroomModule';
import { buildUniversalQuestionBankData } from '../../utils/universalLesson5EBuilder';
import { TLH_SESSIONS } from '../../data/twoLittleHandsQuestionBankData';
import {
  GREETINGS_BASE_QUESTIONS,
  GRT_LESSON_META,
  GRT_SESSIONS,
} from '../../data/greetingsQuestionBankData';
import {
  PICTURE_TIME_BASE_QUESTIONS,
  PT_LESSON_META,
  PT_SESSIONS,
} from '../../data/pictureTimeQuestionBankData';
import {
  CAP_LESSON_META,
  CAP_SELLER_BASE_QUESTIONS,
  CAP_SESSIONS,
} from '../../data/capSellerQuestionBankData';
import {
  A_FARM_BASE_QUESTIONS,
  FARM_LESSON_META,
  FARM_SESSIONS,
} from '../../data/aFarmQuestionBankData';
import {
  FUN_WITH_PICTURES_BASE_QUESTIONS,
  FWP_LESSON_META,
  FWP_SESSIONS,
} from '../../data/funWithPicturesQuestionBankData';
import {
  FOOD_WE_EAT_BASE_QUESTIONS,
  FWE_LESSON_META,
  FWE_SESSIONS,
} from '../../data/foodWeEatQuestionBankData';
import {
  FOUR_SEASONS_BASE_QUESTIONS,
  TFS_LESSON_META,
  TFS_SESSIONS,
} from '../../data/fourSeasonsQuestionBankData';
import {
  ANANDIS_RAINBOW_BASE_QUESTIONS,
  AR_LESSON_META,
  AR_SESSIONS,
} from '../../data/anandisRainbowQuestionBankData';
import { VocabularyZoneModule } from '../../components/student/vocab/VocabularyZoneModule';
import { TWO_LITTLE_HANDS_VOCAB_CHAPTER } from '../../data/twoLittleHandsVocabData';
import { GrammarGalaxyModule } from '../../components/student/grammar/GrammarGalaxyModule';
import { TWO_LITTLE_HANDS_GRAMMAR_IDS } from '../../data/twoLittleHandsGrammarData';
import {
  A_FARM_GRAMMAR_TOPICS,
  ANANDIS_RAINBOW_GRAMMAR_TOPICS,
  CAP_SELLER_GRAMMAR_TOPICS,
  FOOD_WE_EAT_GRAMMAR_TOPICS,
  FOUR_SEASONS_GRAMMAR_TOPICS,
  FUN_WITH_PICTURES_GRAMMAR_TOPICS,
  GREETINGS_GRAMMAR_TOPICS,
  PICTURE_TIME_GRAMMAR_TOPICS,
} from '../../data/class1LessonGrammarData';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import {
  buildCuratedClass1EnglishPackage,
  isClass1EnglishContext,
  isGenericCuratedTitle,
} from '../../data/class1EnglishCurated';
import {
  buildCuratedClass1KannadaPackage,
  isClass1KannadaContext,
} from '../../data/class1KannadaCurated';
import { resolveLessonPoems } from '../../data/lessonPoems';
import { speakStrictIndianText } from '../../services/voiceService';
import { resolveLessonWritingConfig } from '../../data/lessonWritingPracticeMap';
import {
  filterPictureReadingScenesForActiveScene,
  getPictureReadingScenesForLesson,
} from '../../data/pictureReadingScenes';
import { resolveLessonPoetInfo } from '../../data/poetIntroductions';
import { getLessonById, getTextbookById } from '../../services/database';
import {
  createInitialLessonProgress,
  getLessonLearningPackage,
  getStudentLessonProgress,
  listLessonLearningPackages,
  recomputeProgressCompletion,
  saveStudentLessonProgress,
} from '../../services/step4Database';
import {
  getStudentHomeworkSubmission,
  listTeacherActivities,
  submitHomeworkSubmission,
} from '../../services/teacherActivityDatabase';
import type {
  GamePlaySummary,
  LbaQuestionAttempt,
  LearningStageId,
  LessonLearningPackage,
  LessonScene,
  QuestionBankAttempt,
  SceneAttemptSummary,
  SceneQuestion,
  StudentLearningProgressRecord,
} from '../../types/step4';
import {
  getActivityTypeMeta,
  type HomeworkSubmissionRecord,
  type TeacherActivityRecord,
} from '../../types/teacherActivity';
import {
  isKannadaPackage,
  isKannadaSubject,
  isMostlyKannadaText,
  isSameDisplayText,
  KN_SUBJECT_UI,
  toKannadaOnlyText,
} from '../../utils/kannadaSubject';
import { shufflePackageOptions, shuffleStringList } from '../../utils/optionShuffle';
import {
  isStrictLessonVocabImage,
  mergeUploadedTextbookImagesIntoPackage,
  sanitizeStudentLanguagePackage,
  type ServerExtractedImageMeta,
} from '../../utils/studentTextbookMedia';
import {
  computeFirstAttemptScoreSummary,
  getGrammarFirstAttempts,
  getOfficialGameScorePercent,
  getOfficialSceneScorePercent,
  getVocabFirstAttempts,
  STAGE_FIRST_ATTEMPTS_KEY,
} from '../../utils/firstAttemptScoring';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

type ActiveLessonTab = LearningStageId | 'extra_activities';

const STAGE_TONE_CYCLE: ExplorerTileTone[] = ['sky', 'yellow', 'green', 'blue'];

function normalizeAns(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
}

function evaluateSceneQuestion(q: SceneQuestion, rawAns: string): boolean {
  if (q.isSubjective) return rawAns.trim().length >= 3;
  const norm = normalizeAns(rawAns);
  if (!norm) return false;
  const accepted = [q.correctAnswer, ...(q.acceptedAnswers || [])]
    .map(normalizeAns)
    .filter(Boolean);
  return accepted.includes(norm);
}

const SYNTH_PAGE_TITLE_RE =
  /·\s*(Opening & Picture Walk|Practice & Lesson Recap|Read Aloud & Explain|Guided Activity & Speaking|Read, Trace & Check)$/i;
const NON_SOURCE_SCENE_TITLE_RE =
  /\b(let us write|let us do|let us speak|talk in pairs|match body parts|alphabet song|phonics|odd one out|sight words|new words|exercise questions?|textbook exercise|grammar|tracing|trace and write|colour the|cat mask|answers to riddles|sense sentences)\b/i;

function filterMainProseOrPoemScenes(scenes: LessonScene[]): LessonScene[] {
  const kept = scenes.filter((sc) => {
    const id = (sc.id || '').toLowerCase();
    const title = (sc.title || '').trim();
    // Always keep the titular Picture Time opening page
    if (id === 'pt-scene-picture-time') return true;
    // Skip synthesized exercise / filler pages generated for teacher 5E page-by-page mode
    if (SYNTH_PAGE_TITLE_RE.test(title)) return false;
    // Skip Two Little Hands exercise / speaking / writing / phonics pages (p.4–p.14)
    if (/^tlh-page-(?:[4-9]|1\d+)$/.test(id)) return false;
    // Skip explicit words/exercise scenes from Picture Time
    if (id === 'pt-scene-words' || id === 'pt-scene-exercises') return false;
    // Skip any exercise, grammar, writing, tracing, phonics, mask, or riddle pages
    if (NON_SOURCE_SCENE_TITLE_RE.test(title)) return false;
    // Prefer poem stanzas, stories, readings, and main songs
    return true;
  });
  return kept.length > 0 ? kept : scenes.slice(0, Math.min(2, scenes.length));
}

function inferUnitTitle(pkg: LessonLearningPackage | null): string {
  if (!pkg) return 'My Family and Me';
  const haystack = `${pkg.sourceDocumentId || ''} ${pkg.unitId || ''} ${pkg.titleEn || ''}`.toLowerCase();
  if (/picture-time|cap-seller|a-farm|life-around|unit-2/.test(haystack)) {
    return 'Life Around Us';
  }
  if (/fun-with-pictures|food-we-eat|unit-3/.test(haystack)) {
    return 'Food';
  }
  if (/four-seasons|anandi|rainbow|unit-4/.test(haystack)) {
    return 'Seasons';
  }
  if (/two-little-hands|greetings|family|unit-1/.test(haystack)) {
    return 'My Family and Me';
  }
  const cleanUnit = (pkg.unitId || '').replace(/[-_]+/g, ' ').trim();
  if (cleanUnit) {
    return cleanUnit.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return 'Unit Lesson';
}

export function StudentLessonPage() {
  const {
    classSlug = 'class-1',
    subjectSlug = '',
    unitSegment = '',
    unitSlug = '',
    lessonId = '',
  } = useParams<{
    classSlug: string;
    subjectSlug: string;
    unitSegment: string;
    unitSlug: string;
    lessonId: string;
  }>();
  const [searchParams] = useSearchParams();
  const requestedPreview = searchParams.get('preview') === '1';
  const requestedStage = searchParams.get('stage');

  const { language } = useLanguage();
  const { isAuthorizedTeacher, isSuperAdmin, isStaffTeacher, profile } = useAuth();
  const { student, setEntryModalOpen, refreshStudentProfile } = useStudentIdentity();
  const previewMode = requestedPreview && isAuthorizedTeacher;
  const canInspectAllStages = isSuperAdmin || (isAuthorizedTeacher && !isStaffTeacher);
  const unlockAllTabs = previewMode || isSuperAdmin || isAuthorizedTeacher;

  const [pkg, setPkg] = useState<LessonLearningPackage | null>(null);
  const [extraTeacherPkg, setExtraTeacherPkg] = useState<LessonLearningPackage | null>(null);
  const [extraTeacherActivities, setExtraTeacherActivities] = useState<TeacherActivityRecord[]>([]);
  const [loadingPkg, setLoadingPkg] = useState(true);

  const isKannada = isKannadaPackage(pkg, subjectSlug);
  const isClass1English = isClass1EnglishContext(classSlug, subjectSlug);
  const isClass1Kannada = isClass1KannadaContext(classSlug, subjectSlug);
  const isTwoLittleHandsLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-two-little-hands' ||
        /two\s+little\s+hands/i.test(pkg?.titleEn || '')
    );
  const isGreetingsLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-greetings' ||
        /^greetings$/i.test((pkg?.titleEn || '').trim())
    );
  const isPictureTimeLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-picture-time' ||
        /picture\s*time/i.test((pkg?.titleEn || '').trim())
    );
  const isCapSellerLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-cap-seller' ||
        pkg?.sourceDocumentId === 'curated-c1-eng-cap-seller-and-the-monkeys' ||
        /cap[\s-]*seller/i.test((pkg?.titleEn || '').trim())
    );
  const isAFarmLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-a-farm' ||
        /\ba\s+farm\b/i.test((pkg?.titleEn || '').trim())
    );
  const isFunWithPicturesLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-fun-with-pictures' ||
        /fun\s+with\s+pictures/i.test((pkg?.titleEn || '').trim())
    );
  const isFoodWeEatLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-the-food-we-eat' ||
        /food\s+we\s+eat/i.test((pkg?.titleEn || '').trim())
    );
  const isFourSeasonsLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-the-four-seasons' ||
        /four\s+seasons/i.test((pkg?.titleEn || '').trim())
    );
  const isAnandisRainbowLesson =
    isClass1English &&
    Boolean(
      pkg?.sourceDocumentId === 'curated-c1-eng-anandis-rainbow' ||
        /anandi'?s?\s+rainbow/i.test((pkg?.titleEn || '').trim())
    );
  const hasDedicated5E =
    isTwoLittleHandsLesson ||
    isGreetingsLesson ||
    isPictureTimeLesson ||
    isCapSellerLesson ||
    isAFarmLesson ||
    isFunWithPicturesLesson ||
    isFoodWeEatLesson ||
    isFourSeasonsLesson ||
    isAnandisRainbowLesson;
  const activeGrammarTopics = isGreetingsLesson
    ? GREETINGS_GRAMMAR_TOPICS
    : isPictureTimeLesson
      ? PICTURE_TIME_GRAMMAR_TOPICS
      : isCapSellerLesson
        ? CAP_SELLER_GRAMMAR_TOPICS
        : isAFarmLesson
          ? A_FARM_GRAMMAR_TOPICS
          : isFunWithPicturesLesson
            ? FUN_WITH_PICTURES_GRAMMAR_TOPICS
            : isFoodWeEatLesson
              ? FOOD_WE_EAT_GRAMMAR_TOPICS
              : isFourSeasonsLesson
                ? FOUR_SEASONS_GRAMMAR_TOPICS
                : isAnandisRainbowLesson
                  ? ANANDIS_RAINBOW_GRAMMAR_TOPICS
                  : undefined;
  const activeLbaWorkbook = isClass1English
    ? getClass1LbaWorkbook(pkg?.sourceDocumentId, pkg?.titleEn)
    : null;
  const hasDedicatedGrammarGalaxy = isTwoLittleHandsLesson || Boolean(activeGrammarTopics);
  const isUniversal5EEnabled = Boolean(
    pkg && !isKannada && !hasDedicated5E && pkg.scenes.length > 0
  );
  const hasAny5EGuide = hasDedicated5E || isUniversal5EEnabled;
  const active5ESessionCount = isTwoLittleHandsLesson
    ? TLH_SESSIONS.length
    : isGreetingsLesson
      ? GRT_SESSIONS.length
      : isPictureTimeLesson
        ? PT_SESSIONS.length
        : isCapSellerLesson
          ? CAP_SESSIONS.length
          : isAFarmLesson
            ? FARM_SESSIONS.length
            : isFunWithPicturesLesson
              ? FWP_SESSIONS.length
              : isFoodWeEatLesson
                ? FWE_SESSIONS.length
                : isFourSeasonsLesson
                  ? TFS_SESSIONS.length
                  : isAnandisRainbowLesson
                    ? AR_SESSIONS.length
                    : pkg?.scenes.length || 0;
  const inferredUnitTitle = useMemo(() => inferUnitTitle(pkg), [pkg]);
  const universalQbData = useMemo(
    () =>
      isUniversal5EEnabled && pkg
        ? buildUniversalQuestionBankData(pkg, inferredUnitTitle)
        : null,
    [isUniversal5EEnabled, pkg, inferredUnitTitle]
  );
  const isAssignedSubjectTeacher =
    isSuperAdmin ||
    (isAuthorizedTeacher &&
      isClassAllowedForTeacher(profile, classSlug || pkg?.classId) &&
      isSubjectAllowedForTeacher(
        profile,
        subjectSlug || pkg?.subjectId,
        classSlug || pkg?.classId
      ));
  const canUseTeacherClassroom = isAssignedSubjectTeacher;
  const learnReadDisabledForStudent = hasAny5EGuide && !canUseTeacherClassroom;
  const hide5EGuideForUnassignedTeacher =
    hasAny5EGuide && isAuthorizedTeacher && !isSuperAdmin && !isAssignedSubjectTeacher;
  const showKannada = !isKannada && language !== 'en';
  const [progress, setProgress] = useState<Omit<
    StudentLearningProgressRecord,
    'createdAt' | 'updatedAt'
  > | null>(null);
  const [activeStage, setActiveStage] = useState<ActiveLessonTab>('scenes');
  const stageContentRef = useRef<HTMLDivElement | null>(null);
  const [tlhFocusMode, setTlhFocusMode] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [savingNotice, setSavingNotice] = useState('');
  const [celebrating, setCelebrating] = useState(false);

  // Local interactive play state for Teacher Hub Homework tab
  const [extraGameId, setExtraGameId] = useState<string | null>(null);
  const [extraGamePlays, setExtraGamePlays] = useState<Record<string, GamePlaySummary>>({});
  const [extraLbaAttempts, setExtraLbaAttempts] = useState<Record<string, LbaQuestionAttempt>>({});
  const [hwAnswers, setHwAnswers] = useState<Record<string, string>>({});
  const [hwChecked, setHwChecked] = useState<Record<string, boolean>>({});
  const [hwCompletedIds, setHwCompletedIds] = useState<Record<string, boolean>>({});
  const [hwStudentNotes, setHwStudentNotes] = useState<Record<string, string>>({});
  const [hwSubmissions, setHwSubmissions] = useState<Record<string, HomeworkSubmissionRecord>>({});
  const [hwSubmittingId, setHwSubmittingId] = useState<string | null>(null);
  const [hwSubmitError, setHwSubmitError] = useState<Record<string, string>>({});

  // Scene question answers draft
  const [sceneAnswersDraft, setSceneAnswersDraft] = useState<Record<string, string>>({});
  const [sceneMatchDraft, setSceneMatchDraft] = useState<Record<string, Record<string, string>>>({});
  const [sceneDragDraft, setSceneDragDraft] = useState<Record<string, Record<string, string>>>({});
  const [sceneFeedback, setSceneFeedback] = useState<{
    scorePercent: number;
    firstAttemptScorePercent: number;
    attempts: number;
    passed: boolean;
    missedConcepts: string[];
    threshold: number;
  } | null>(null);
  const [sceneQuestionFeedback, setSceneQuestionFeedback] = useState<
    Record<string, { isRight: boolean; submittedAnswer: string }>
  >({});

  // Vocabulary, Grammar, Exercise & Game filter drafts
  const [vocabPicked, setVocabPicked] = useState<Record<string, string>>({});
  const [grammarPicked, setGrammarPicked] = useState<Record<string, string>>({});
  const [exerciseDraft, setExerciseDraft] = useState<Record<string, string>>({});
  const [exerciseMatchDraft, setExerciseMatchDraft] = useState<Record<string, Record<string, string>>>({});
  const [exerciseMatchLeft, setExerciseMatchLeft] = useState<Record<string, string | null>>({});
  const [exerciseSeqDraft, setExerciseSeqDraft] = useState<Record<string, string[]>>({});
  const [exerciseHintOpen, setExerciseHintOpen] = useState<Record<string, boolean>>({});
  const [gameSectionFilter, setGameSectionFilter] = useState<string>('ALL');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [speakingWordId, setSpeakingWordId] = useState<string | null>(null);
  const [warmUpChecked, setWarmUpChecked] = useState<Record<string, boolean>>({});
  const [activeBigBookStep, setActiveBigBookStep] = useState<number | null>(null);

  const poetInfo = useMemo(() => (pkg ? resolveLessonPoetInfo(pkg) : null), [pkg]);
  const lessonPoems = useMemo(() => (pkg ? resolveLessonPoems(pkg) : []), [pkg]);
  const lessonWritingConfig = useMemo(
    () => (pkg ? resolveLessonWritingConfig(pkg) : null),
    [pkg]
  );
  const firstAttemptSummary = useMemo(
    () => computeFirstAttemptScoreSummary(progress),
    [progress]
  );

  const speakWordChip = useCallback(
    (id: string, word: string, meaning: string) => {
      setSpeakingWordId(id);
      const clearSpeaking = () => setSpeakingWordId((cur) => (cur === id ? null : cur));
      void speakStrictIndianText({
        text: `${word}. ${meaning}`,
        language: isKannada ? 'kn' : 'en',
        speed: 'slow',
        onEnd: clearSpeaking,
        onError: clearSpeaking,
      });
    },
    [isKannada]
  );

  const triggerCelebration = () => {
    setCelebrating(true);
    window.setTimeout(() => setCelebrating(false), 2600);
  };

  // Load lesson package, merge teacher-uploaded textbook images, and shuffle MCQ options
  useEffect(() => {
    let alive = true;
    setLoadingPkg(true);
    setExtraGameId(null);
    setExtraGamePlays({});
    setExtraLbaAttempts({});
    setHwAnswers({});
    setHwChecked({});
    setHwCompletedIds({});

    const matchUnitNum = /^unit-(\d+)$/i.exec(unitSegment);
    const parsedUnitNumber = matchUnitNum ? Number(matchUnitNum[1]) : undefined;

    void (async () => {
      try {
        const [directTeacherPkg, lessonMeta, allPublishedPkgs, allPublishedActs] =
          await Promise.all([
            getLessonLearningPackage(lessonId).catch(() => null),
            getLessonById(lessonId).catch(() => null),
            listLessonLearningPackages(!canInspectAllStages).catch(() => [] as LessonLearningPackage[]),
            listTeacherActivities(!canInspectAllStages).catch(() => [] as TeacherActivityRecord[]),
          ]);
        if (!alive) return;

        const normMatchTitle = (v?: string) =>
          (v || '')
            .toLowerCase()
            .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
            .trim();
        const lessonTitleKeys = Array.from(
          new Set(
            [
              lessonMeta?.titleEn,
              lessonMeta?.title,
              lessonMeta?.titleKn,
              directTeacherPkg?.titleEn,
              directTeacherPkg?.titleKn,
              lessonId.replace(/[-_]+/g, ' '),
            ]
              .map(normMatchTitle)
              .filter(Boolean)
          )
        );
        const matchesThisClass = (cid?: string) =>
          Boolean(
            cid &&
              (cid === classSlug ||
                (lessonMeta?.classId && cid === lessonMeta.classId) ||
                cid.toLowerCase() === classSlug.toLowerCase())
          );
        const matchesThisSubject = (sid?: string) =>
          Boolean(
            sid &&
              (sid === subjectSlug ||
                (lessonMeta?.subjectId && sid === lessonMeta.subjectId) ||
                sid.toLowerCase() === subjectSlug.toLowerCase())
          );

        const teacherPkg =
          directTeacherPkg &&
          (directTeacherPkg.publicationStatus === 'published' || previewMode || canInspectAllStages)
            ? directTeacherPkg
            : allPublishedPkgs.find(
                (p) =>
                  p.lessonId === lessonId ||
                  (matchesThisClass(p.classId) &&
                    matchesThisSubject(p.subjectId) &&
                    (lessonTitleKeys.includes(normMatchTitle(p.titleEn)) ||
                      lessonTitleKeys.includes(normMatchTitle(p.titleKn))))
              ) ?? directTeacherPkg;

        const matchedHwActs = allPublishedActs.filter(
          (a) =>
            a.lessonId === lessonId ||
            (matchesThisClass(a.classId) &&
              matchesThisSubject(a.subjectId) &&
              lessonTitleKeys.includes(normMatchTitle(a.lessonTitleEn)))
        );
        matchedHwActs.sort((a, b) => a.sessionNumber - b.sessionNumber);
        setExtraTeacherActivities(matchedHwActs);

        const tbId = lessonMeta?.textbookId || teacherPkg?.textbookId || '';
        let sourceDocumentId =
          teacherPkg?.sourceDocumentId && !teacherPkg.sourceDocumentId.startsWith('curated-')
            ? teacherPkg.sourceDocumentId
            : undefined;
        if (!sourceDocumentId && tbId) {
          const tbMeta = await getTextbookById(tbId).catch(() => null);
          if (!alive) return;
          if (tbMeta?.sourceDocumentId && !tbMeta.sourceDocumentId.startsWith('curated-')) {
            sourceDocumentId = tbMeta.sourceDocumentId;
          }
        }

        let serverExtractedImages: ServerExtractedImageMeta[] = [];
        if (sourceDocumentId) {
          const params = new URLSearchParams();
          const sp =
            lessonMeta?.startPage ||
            (teacherPkg?.sourcePages?.length ? Math.min(...teacherPkg.sourcePages) : undefined);
          const ep =
            lessonMeta?.endPage ||
            (teacherPkg?.sourcePages?.length ? Math.max(...teacherPkg.sourcePages) : undefined);
          if (sp && sp > 0) params.set('startPage', String(sp));
          if (ep && ep > 0) params.set('endPage', String(ep));
          const qs = params.toString();
          try {
            const resp = await fetch(
              `/api/public/extracted-images/${encodeURIComponent(sourceDocumentId)}${qs ? `?${qs}` : ''}`
            );
            if (resp.ok) {
              const json = (await resp.json()) as { images?: ServerExtractedImageMeta[] };
              if (Array.isArray(json.images)) {
                serverExtractedImages = json.images;
              }
            }
            // If page-filtered query returned nothing, check if this document is a single-chapter PDF
            // (<= 25 extracted images) whose PDF page numbers start at 1 while metadata held book pages.
            if (serverExtractedImages.length === 0 && qs) {
              const unfilteredResp = await fetch(
                `/api/public/extracted-images/${encodeURIComponent(sourceDocumentId)}`
              );
              if (unfilteredResp.ok) {
                const unfilteredJson = (await unfilteredResp.json()) as {
                  images?: ServerExtractedImageMeta[];
                };
                const allDocImages = Array.isArray(unfilteredJson.images)
                  ? unfilteredJson.images
                  : [];
                const maxPage = allDocImages.reduce(
                  (m, img) => Math.max(m, img.pageNumber || 0),
                  0
                );
                if (allDocImages.length > 0 && (allDocImages.length <= 25 || maxPage <= 18)) {
                  serverExtractedImages = allDocImages;
                }
              }
            }
          } catch {
            // Gracefully ignore when offline or document images not on local server
          }
        }
        if (!alive) return;

        const enrichPkg = (
          base: LessonLearningPackage,
          pairedTeacherPkg?: LessonLearningPackage | null
        ): LessonLearningPackage => {
          const merged = mergeUploadedTextbookImagesIntoPackage(base, {
            teacherPkg: pairedTeacherPkg,
            lessonOriginalImages: lessonMeta?.originalImages,
            serverExtractedImages,
            sourceDocumentId,
          });
          // Ensure lesson-wise LBA items extracted from uploaded LBA PDFs are merged directly
          // into the lesson's interactive LBA Practice, Question Bank, and Worksheets.
          let withLba = merged;
          if (
            pairedTeacherPkg &&
            pairedTeacherPkg.lbaItems?.length &&
            (pairedTeacherPkg.publicationStatus === 'published' || canInspectAllStages)
          ) {
            const existingIds = new Set(merged.lbaItems.map((it) => it.id));
            const existingTexts = new Set(
              merged.lbaItems.map((it) => (it.originalQuestionText || '').trim().toLowerCase())
            );
            const extraLba = pairedTeacherPkg.lbaItems.filter((it) => {
              const txt = (it.originalQuestionText || '').trim().toLowerCase();
              if (!txt) return false;
              if (existingIds.has(it.id) || existingTexts.has(txt)) return false;
              existingIds.add(it.id);
              existingTexts.add(txt);
              return true;
            });
            if (extraLba.length > 0) {
              withLba = {
                ...merged,
                lbaItems: [...merged.lbaItems, ...extraLba],
              };
            }
          }
          return shufflePackageOptions(sanitizeStudentLanguagePackage(withLba));
        };

        if ((isClass1English || isClass1Kannada) && !previewMode) {
          const fallbackTitle =
            lessonMeta?.titleKn ||
            lessonMeta?.titleEn ||
            lessonMeta?.title ||
            teacherPkg?.titleKn ||
            teacherPkg?.titleEn ||
            lessonId.replace(/[-_]+/g, ' ');
          const strictCuratedOnly =
            Boolean(teacherPkg) || !isGenericCuratedTitle(fallbackTitle);
          const curated = isClass1Kannada
            ? buildCuratedClass1KannadaPackage({
                lesson: {
                  id: lessonMeta?.id || lessonId,
                  classId: lessonMeta?.classId || classSlug,
                  subjectId: lessonMeta?.subjectId || subjectSlug,
                  textbookId: lessonMeta?.textbookId || teacherPkg?.textbookId || 'class-1-kannada',
                  unitId: lessonMeta?.unitId || teacherPkg?.unitId || unitSlug || 'unit-1',
                  title: lessonMeta?.title || fallbackTitle,
                  titleEn: lessonMeta?.titleEn || fallbackTitle,
                  titleKn: lessonMeta?.titleKn || teacherPkg?.titleKn || fallbackTitle,
                  lessonSequence: lessonMeta?.lessonSequence || 1,
                  startPage: lessonMeta?.startPage,
                  endPage: lessonMeta?.endPage,
                },
                unitNumber: parsedUnitNumber,
                strictKeywordOnly: strictCuratedOnly,
              })
            : buildCuratedClass1EnglishPackage({
                lesson: {
                  id: lessonMeta?.id || lessonId,
                  classId: lessonMeta?.classId || classSlug,
                  subjectId: lessonMeta?.subjectId || subjectSlug,
                  textbookId: lessonMeta?.textbookId || teacherPkg?.textbookId || 'class-1-english',
                  unitId: lessonMeta?.unitId || teacherPkg?.unitId || unitSlug || 'unit-1',
                  title: lessonMeta?.title || fallbackTitle,
                  titleEn: lessonMeta?.titleEn || fallbackTitle,
                  titleKn: lessonMeta?.titleKn || teacherPkg?.titleKn,
                  lessonSequence: lessonMeta?.lessonSequence || 1,
                  startPage: lessonMeta?.startPage,
                  endPage: lessonMeta?.endPage,
                },
                unitNumber: parsedUnitNumber,
                strictKeywordOnly: strictCuratedOnly,
              });
          if (curated) {
            setPkg(enrichPkg(curated, teacherPkg));
            setExtraTeacherPkg(
              teacherPkg &&
                (teacherPkg.publicationStatus === 'published' || previewMode || canInspectAllStages)
                ? enrichPkg(teacherPkg, null)
                : null
            );
            return;
          }
          setExtraTeacherPkg(null);
          if (
            teacherPkg &&
            (teacherPkg.publicationStatus === 'published' || previewMode || canInspectAllStages)
          ) {
            setPkg(enrichPkg(teacherPkg, null));
          } else {
            setPkg(null);
          }
          return;
        }

        if (
          teacherPkg &&
          (teacherPkg.publicationStatus === 'published' || previewMode || canInspectAllStages)
        ) {
          const enriched = enrichPkg(teacherPkg, null);
          setPkg(enriched);
          setExtraTeacherPkg(
            teacherPkg.publicationStatus === 'published' || previewMode || canInspectAllStages
              ? enriched
              : null
          );
        } else {
          setExtraTeacherPkg(null);
          setPkg(null);
        }
      } finally {
        if (alive) setLoadingPkg(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [
    lessonId,
    previewMode,
    canInspectAllStages,
    isClass1English,
    isClass1Kannada,
    classSlug,
    subjectSlug,
    unitSegment,
    unitSlug,
  ]);

  // Load student's existing submitted homework records so "Submitted ✓" persists across refreshes
  useEffect(() => {
    let alive = true;
    if (!student?.id || extraTeacherActivities.length === 0) {
      return;
    }
    void (async () => {
      const entries = await Promise.all(
        extraTeacherActivities.map(async (act) => {
          const existing = await getStudentHomeworkSubmission(student.id, act.id).catch(() => null);
          return existing ? ([act.id, existing] as const) : null;
        })
      );
      if (!alive) return;
      const subs: Record<string, HomeworkSubmissionRecord> = {};
      const nextAns: Record<string, string> = {};
      const nextDone: Record<string, boolean> = {};
      const nextNotes: Record<string, string> = {};
      for (const e of entries) {
        if (!e) continue;
        const [actId, rec] = e;
        subs[actId] = rec;
        for (const [itemId, val] of Object.entries(rec.answers || {})) {
          nextAns[`${actId}:${itemId}`] = val;
        }
        for (const itemId of rec.completedItemIds || []) {
          nextDone[`${actId}:${itemId}`] = true;
        }
        if (rec.studentNote) nextNotes[actId] = rec.studentNote;
      }
      setHwSubmissions((prev) => ({ ...prev, ...subs }));
      setHwAnswers((prev) => ({ ...nextAns, ...prev }));
      setHwCompletedIds((prev) => ({ ...nextDone, ...prev }));
      setHwStudentNotes((prev) => ({ ...nextNotes, ...prev }));
    })();
    return () => {
      alive = false;
    };
  }, [student?.id, extraTeacherActivities]);

  // Load or initialize student progress & resume at exact saved checkpoint
  useEffect(() => {
    if (!pkg) return;

    const wantExtraTab =
      requestedStage === 'extra' &&
      (isClass1English ||
        isClass1Kannada ||
        Boolean(extraTeacherPkg) ||
        extraTeacherActivities.length > 0);
    const requestedValidStage: ActiveLessonTab | null = wantExtraTab
      ? 'extra_activities'
      : requestedStage === 'classroom_pack'
        ? 'classroom_pack'
        : requestedStage === 'question_bank'
          ? 'question_bank'
          : requestedStage === 'self_read' && isClass1English
            ? 'self_read'
            : requestedStage === 'poet_intro' && Boolean(poetInfo)
              ? 'poet_intro'
              : null;

    if (previewMode || (!student && canInspectAllStages)) {
      const dummy = createInitialLessonProgress(
        {
          id: 'preview-teacher',
          resumeCode: 'PREVIEW',
          resumeKeyId: 'preview-teacher-session',
          displayName: 'Teacher Preview',
          classId: pkg.classId,
          rollNumber: '—',
          section: '—',
          preferredLanguage: 'kn-en',
          enrolledLessonIds: [],
          rosterVerified: true,
          createdBy: 'teacher',
        },
        pkg
      );
      setProgress({ ...dummy, unitTestUnlocked: true });
      setActiveStage(
        requestedValidStage ||
          (requestedStage === 'lba' && pkg.lbaItems.length > 0
            ? 'lba'
            : requestedStage === 'unit_test'
              ? 'unit_test'
              : learnReadDisabledForStudent
                ? isClass1English
                  ? 'self_read'
                  : pkg.vocabulary.length > 0
                    ? 'vocabulary'
                    : 'classroom_pack'
                : 'scenes')
      );
      setActiveSceneIndex(0);
      return;
    }

    if (!student) {
      setProgress(null);
      return;
    }

    let alive = true;
    void getStudentLessonProgress(student.resumeKeyId, pkg.lessonId).then((existing) => {
      if (!alive) return;
      if (existing) {
        const recomputed = recomputeProgressCompletion(existing, pkg);
        setProgress(recomputed);
        if (requestedValidStage) {
          setActiveStage(requestedValidStage);
        } else if (requestedStage === 'unit_test' && recomputed.unitTestUnlocked) {
          setActiveStage('unit_test');
        } else if (
          requestedStage === 'lba' &&
          pkg.lbaItems.length > 0 &&
          (learnReadDisabledForStudent ||
            pkg.scenes.length === 0 ||
            pkg.scenes.every((s) => recomputed.completedSceneIds.includes(s.id))) &&
          recomputed.vocabularyCompleted &&
          recomputed.grammarCompleted &&
          recomputed.exercisesCompleted &&
          recomputed.gamesCompleted
        ) {
          setActiveStage('lba');
        } else {
          // Always open on the first available tab (5E Teaching Guide for teachers,
          // Self Learn & Read for Class 1 English students, Vocabulary Zone otherwise).
          setActiveStage(
            learnReadDisabledForStudent
              ? isClass1English
                ? 'self_read'
                : 'vocabulary'
              : 'scenes'
          );
        }
        setActiveSceneIndex(
          Math.max(0, Math.min(pkg.scenes.length - 1, recomputed.currentSceneIndex || 0))
        );
      } else {
        const initial = recomputeProgressCompletion(
          createInitialLessonProgress(student, pkg),
          pkg
        );
        setProgress(initial);
        setActiveStage(
          requestedValidStage ||
            (learnReadDisabledForStudent
              ? isClass1English
                ? 'self_read'
                : 'vocabulary'
              : 'scenes')
        );
        setActiveSceneIndex(0);
        void saveStudentLessonProgress(student, initial).then(() => {
          void refreshStudentProfile();
        });
      }
    });

    return () => {
      alive = false;
    };
  }, [pkg, poetInfo, student?.resumeKeyId, previewMode, canInspectAllStages, requestedStage, isClass1English, isClass1Kannada, extraTeacherPkg, learnReadDisabledForStudent]);

  useEffect(() => {
    if (learnReadDisabledForStudent && activeStage === 'scenes') {
      setActiveStage(
        isClass1English
          ? 'self_read'
          : pkg?.vocabulary.length
            ? 'vocabulary'
            : poetInfo
              ? 'poet_intro'
              : 'classroom_pack'
      );
    }
  }, [learnReadDisabledForStudent, activeStage, pkg, poetInfo, isClass1English]);

  const persistProgress = useCallback(
    async (
      nextRaw: Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'>,
      notice?: string
    ) => {
      if (!pkg) return;
      const recomputed = recomputeProgressCompletion(nextRaw, pkg);
      setProgress(recomputed);
      if (previewMode || !student) return;
      await saveStudentLessonProgress(student, recomputed);
      if (notice) {
        setSavingNotice(notice);
        window.setTimeout(() => setSavingNotice(''), 2500);
      }
    },
    [pkg, previewMode, student]
  );

  // Dynamically construct visible sequential stages:
  // 1. 5E Teaching -> 2. Vocabulary Zone -> 3. Interactive Activities -> 4. Interactive Games
  // -> 5. Grammar Galaxy -> 6. Worksheets -> 7. Question Bank -> 8. LBA Practice -> 9. Final Unit Test
  // (+ 10. Extra Activities tile right after Final Unit Test)
  const stages = useMemo(() => {
    if (!pkg) return [];
    const list: Array<{
      id: LearningStageId;
      label: string;
      subtitle: string;
      icon: React.ReactNode;
    }> = [];
    if (!hide5EGuideForUnassignedTeacher) {
      list.push({
        id: 'scenes',
        label: isKannada
          ? KN_SUBJECT_UI.stageScenes
          : hasAny5EGuide
            ? '5E Teaching Guide'
            : 'Learn & Read',
        subtitle: learnReadDisabledForStudent
          ? 'Teacher Only · Assigned Subject'
          : hasAny5EGuide
            ? `${active5ESessionCount} Sessions · ${active5ESessionCount} Periods`
            : isKannada
              ? KN_SUBJECT_UI.scenesCount(pkg.scenes.length)
              : `${pkg.scenes.length} interactive scenes`,
        icon: <BookOpen className="h-4 w-4" />,
      });
    }
    if (isClass1English) {
      list.push({
        id: 'self_read',
        label: 'Self Learn & Read',
        subtitle: 'Main poem / prose · self-check',
        icon: <BookOpen className="h-4 w-4" />,
      });
    }
    if (poetInfo) {
      list.push({
        id: 'poet_intro',
        label: isKannada ? 'ಕವಿಗಳ ಪರಿಚಯ' : 'Poet Intro · ಕವಿಗಳ ಪರಿಚಯ',
        subtitle: isKannada
          ? poetInfo.poetNameKn || poetInfo.poetName
          : poetInfo.poetName,
        icon: <Feather className="h-4 w-4" />,
      });
    }
    if (pkg.vocabulary.length > 0) {
      list.push({
        id: 'vocabulary',
        label: isKannada ? KN_SUBJECT_UI.stageVocabulary : 'Vocabulary Zone',
        subtitle: isKannada
          ? `${pkg.vocabulary.length} ಪದಗಳು`
          : `${pkg.vocabulary.length} key words`,
        icon: <Sparkles className="h-4 w-4" />,
      });
    }
    if (pkg.textbookExercises.length > 0 || Boolean(lessonWritingConfig)) {
      list.push({
        id: 'exercises',
        label: isKannada ? 'ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆಗಳು' : 'Interactive Activities',
        subtitle: isKannada
          ? `${pkg.textbookExercises.length} ಅಭ್ಯಾಸಗಳು${lessonWritingConfig ? ' · ಬರವಣಿಗೆ ಅಭ್ಯಾಸ' : ''}`
          : `${pkg.textbookExercises.length} activities${lessonWritingConfig ? ' · Writing Practice' : ''}`,
        icon: <FileText className="h-4 w-4" />,
      });
    }
    if (pkg.interactiveGames.length > 0) {
      list.push({
        id: 'games',
        label: isKannada ? KN_SUBJECT_UI.stageGames : 'Interactive Games',
        subtitle: isKannada
          ? KN_SUBJECT_UI.gamesCount(pkg.interactiveGames.length)
          : `${pkg.interactiveGames.length} learning games`,
        icon: <Gamepad2 className="h-4 w-4" />,
      });
    }
    if (
      (pkg.pedagogyProfile.pedagogyType === 'language' && pkg.grammarTopics.length > 0) ||
      hasDedicatedGrammarGalaxy
    ) {
      const grammarCount = isTwoLittleHandsLesson
        ? TWO_LITTLE_HANDS_GRAMMAR_IDS.length
        : activeGrammarTopics
          ? activeGrammarTopics.length
          : pkg.grammarTopics.length;
      list.push({
        id: 'grammar',
        label: isKannada ? KN_SUBJECT_UI.stageGrammar : 'Grammar Galaxy',
        subtitle: isKannada
          ? `${grammarCount} ವ್ಯಾಕರಣ ವಿಷಯ`
          : `${grammarCount} interactive topics`,
        icon: <Layers className="h-4 w-4" />,
      });
    }
    list.push({
      id: 'classroom_pack',
      label: isKannada ? 'ಕಾರ್ಯಪತ್ರಗಳು (Worksheets)' : 'Worksheets',
      subtitle: isKannada
        ? 'ಪಠ್ಯ ಆಧಾರಿತ ಪರೀಕ್ಷೆ & ಕಾರ್ಯಪತ್ರಗಳು'
        : 'Test textbook learning · Print & PDF',
      icon: <Printer className="h-4 w-4" />,
    });
    list.push({
      id: 'question_bank',
      label: isKannada ? 'ಪ್ರಶ್ನೆ ಕೋಶ' : 'Question Bank',
      subtitle: hasAny5EGuide
        ? 'Oral, 1 & 2 Marks · Solve & Print'
        : isKannada
          ? '1, 2, 3 & 4 ಅಂಕದ ಪ್ರಶ್ನೆಗಳು'
          : '1–4 Mark Textbook & Practice Qs',
      icon: <BookOpen className="h-4 w-4" />,
    });
    if (pkg.lbaItems.length > 0 || activeLbaWorkbook) {
      list.push({
        id: 'lba',
        label: isKannada ? KN_SUBJECT_UI.stageLba : 'LBA Practice',
        subtitle: isKannada
          ? KN_SUBJECT_UI.lbaCount(pkg.lbaItems.length)
          : activeLbaWorkbook
            ? `Part A & B · ${activeLbaWorkbook.blueprint.total} Official Qs`
            : `${pkg.lbaItems.length} guided questions`,
        icon: <ClipboardCheck className="h-4 w-4" />,
      });
    }
    list.push({
      id: 'unit_test',
      label: isKannada ? KN_SUBJECT_UI.stageUnitTest : 'Final Unit Test',
      subtitle: isKannada ? '30 ಅಂಕಗಳು · ಪರೀಕ್ಷೆ' : '30 Marks · Timed Exam',
      icon: <Award className="h-4 w-4" />,
    });
    return list;
  }, [pkg, poetInfo, lessonWritingConfig, isKannada, isClass1English, isTwoLittleHandsLesson, isGreetingsLesson, isPictureTimeLesson, isCapSellerLesson, isAFarmLesson, isFunWithPicturesLesson, isFoodWeEatLesson, isFourSeasonsLesson, isAnandisRainbowLesson, hasDedicatedGrammarGalaxy, activeGrammarTopics, activeLbaWorkbook, hasAny5EGuide, active5ESessionCount, learnReadDisabledForStudent, hide5EGuideForUnassignedTeacher]);

  const isStageCompleted = (stageId: LearningStageId): boolean => {
    if (!pkg || !progress) return false;
    switch (stageId) {
      case 'scenes':
        return (
          pkg.scenes.length === 0 ||
          pkg.scenes.every((s) => progress.completedSceneIds.includes(s.id))
        );
      case 'self_read':
        return Boolean(progress.selfReadCompleted);
      case 'poet_intro':
        return Boolean(progress.poetIntroCompleted);
      case 'vocabulary':
        return progress.vocabularyCompleted;
      case 'classroom_pack':
        return true;
      case 'grammar':
        return progress.grammarCompleted;
      case 'exercises':
        return progress.exercisesCompleted;
      case 'games':
        return progress.gamesCompleted;
      case 'question_bank':
        return Boolean(progress.questionBankCompleted);
      case 'lba':
        return progress.lbaCompleted;
      case 'unit_test':
        return progress.unitTestSubmitted;
    }
  };

  const isStageUnlocked = (stageId: LearningStageId): boolean => {
    if (stageId === 'scenes' && learnReadDisabledForStudent) return false;
    if (unlockAllTabs) return true;
    if (!progress) return false;
    if (
      stageId === 'self_read' ||
      stageId === 'poet_intro' ||
      stageId === 'classroom_pack' ||
      stageId === 'question_bank'
    ) {
      return true;
    }
    if (stageId === 'unit_test') return progress.unitTestUnlocked;
    const idx = stages.findIndex((s) => s.id === stageId);
    if (idx <= 0) return true;
    for (let i = 0; i < idx; i++) {
      // Optional companion tabs & teacher-only Learn & Read never block downstream student progression
      if (
        stages[i].id === 'self_read' ||
        stages[i].id === 'poet_intro' ||
        stages[i].id === 'classroom_pack' ||
        stages[i].id === 'question_bank' ||
        (stages[i].id === 'scenes' && learnReadDisabledForStudent)
      ) {
        continue;
      }
      if (!isStageCompleted(stages[i].id)) return false;
    }
    return true;
  };

  const getNextStageAfter = (stageId: LearningStageId): LearningStageId => {
    const idx = stages.findIndex((s) => s.id === stageId);
    if (idx >= 0 && idx + 1 < stages.length) {
      return stages[idx + 1].id;
    }
    return stageId;
  };

  const getNextStageButtonLabel = (fromStage: LearningStageId): string => {
    const nextId = getNextStageAfter(fromStage);
    const labelMap: Record<LearningStageId, { kn: string; en: string }> = {
      scenes: {
        kn: 'ಓದಿ ಮತ್ತು ಕಲಿಯಿರಿ ಹಂತಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ',
        en: hasAny5EGuide ? 'Continue to 5E Teaching Guide' : 'Continue to Learn & Read',
      },
      self_read: {
        kn: 'ಸ್ವಯಂ ಕಲಿಕೆ ಮತ್ತು ಓದು ಹಂತಕ್ಕೆ ಹೋಗಿ',
        en: 'Continue to Self Learn & Read',
      },
      poet_intro: { kn: 'ಕವಿಗಳ ಪರಿಚಯಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Poet Introduction' },
      vocabulary: { kn: 'ಹೊಸ ಪದಗಳ ವಲಯಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Vocabulary Zone' },
      classroom_pack: {
        kn: 'ಕಾರ್ಯಪತ್ರಗಳು (Worksheets) ಹಂತಕ್ಕೆ ಹೋಗಿ',
        en: 'Open Worksheets (Test & Print)',
      },
      grammar: { kn: 'ವ್ಯಾಕರಣ ವಲಯಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Grammar Galaxy' },
      exercises: { kn: 'ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆಗಳಿಗೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Interactive Activities' },
      games: { kn: 'ಕಲಿಕಾ ಆಟಗಳಿಗೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Interactive Games' },
      question_bank: { kn: 'ಪ್ರಶ್ನೆ ಕೋಶಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Question Bank' },
      lba: { kn: 'ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to LBA Practice' },
      unit_test: { kn: 'ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆಗೆ ಮುಂದುವರಿಯಿರಿ', en: 'Continue to Final Unit Test' },
    };
    const entry = labelMap[nextId];
    return isKannada ? entry.kn : entry.en;
  };

  const scrollToStageContent = useCallback(() => {
    window.setTimeout(() => {
      if (stageContentRef.current) {
        stageContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  const selectStageAndScroll = useCallback(
    (targetStage: ActiveLessonTab) => {
      setActiveStage(targetStage);
      scrollToStageContent();
    },
    [scrollToStageContent]
  );

  const goToStage = (targetStage: LearningStageId) => {
    selectStageAndScroll(targetStage);
  };

  const handleContinueFrom5E = () => {
    const nextStage = getNextStageAfter('scenes');
    if (student && pkg && progress) {
      const allIds = pkg.scenes.map((s) => s.id);
      const next = recomputeProgressCompletion(
        {
          ...progress,
          completedSceneIds: Array.from(new Set([...progress.completedSceneIds, ...allIds])),
          currentStage: nextStage,
        },
        pkg
      );
      setProgress(next);
      void saveStudentLessonProgress(student, next).then(() => void refreshStudentProfile());
    }
    selectStageAndScroll(nextStage);
  };

  const scrollToCardElement = (domId: string) => {
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // In Class 1 English Self Learn & Read, show ONLY the main source prose/poem scenes
  // (exercises, grammar, writing, phonics, and extra activity pages live in the next tabs).
  const displayedScenes: LessonScene[] = useMemo(() => {
    if (!pkg) return [];
    if (activeStage === 'self_read' && isClass1English) {
      return filterMainProseOrPoemScenes(pkg.scenes);
    }
    return pkg.scenes;
  }, [pkg, activeStage, isClass1English]);

  const safeActiveSceneIndex =
    displayedScenes.length > 0
      ? Math.max(0, Math.min(displayedScenes.length - 1, activeSceneIndex))
      : 0;

  useEffect(() => {
    if (activeSceneIndex !== safeActiveSceneIndex) {
      setActiveSceneIndex(safeActiveSceneIndex);
    }
  }, [activeSceneIndex, safeActiveSceneIndex]);

  const currentScene: LessonScene | undefined = displayedScenes[safeActiveSceneIndex];

  // Interactive Picture Reading & Teacher Explanation scenes matched to this lesson
  const pictureReadingScenes = useMemo(() => {
    if (!pkg) return [];
    return getPictureReadingScenesForLesson({
      lessonId: pkg.lessonId,
      titleEn: pkg.titleEn,
      titleKn: pkg.titleKn,
      subjectId: pkg.subjectId,
    });
  }, [pkg]);

  const activePictureReadingScenes = useMemo(
    () => filterPictureReadingScenesForActiveScene(pictureReadingScenes, currentScene),
    [pictureReadingScenes, currentScene]
  );

  useEffect(() => {
    setActiveBigBookStep(null);
  }, [currentScene?.id]);

  const mapStepToBigBookIndex = (scene: LessonScene | undefined, stepIdx: number): number => {
    if (!scene) return 0;
    const galleryLen = scene.images?.length || (scene.image ? 1 : 0);
    if (galleryLen <= 1) return 0;
    if (scene.id === 'grt-scene-1') {
      // Step 1 ("Namaste") -> Pic 1; Steps 2–5 ("Good morning/afternoon/evening/night") -> Pic 2
      return stepIdx === 0 ? 0 : 1;
    }
    if (scene.id === 'grt-scene-3') {
      // Step 1 ("Hop, jump, stamp, skip") -> Pic 1; Steps 2–3 -> Pic 2
      return stepIdx === 0 ? 0 : 1;
    }
    if (scene.id === 'grt-scene-family') {
      // Page 37 (Nest & Eggs) -> Pic 1; Page 38 (Family visit & Flying) -> Pic 2
      return stepIdx <= 1 ? 0 : 1;
    }
    return Math.min(stepIdx, galleryLen - 1);
  };

  // Match difficult vocabulary words that appear in the current scene's source text.
  // In Self Learn & Read, match only against the page's original text and skip words
  // already introduced on earlier pages so children always focus on NEW words per page.
  const sceneDifficultWords = useMemo(() => {
    if (!pkg || !currentScene || pkg.vocabulary.length === 0) return [];
    const isSelfReadView = activeStage === 'self_read';
    const earlierHaystack = isSelfReadView
      ? displayedScenes
          .slice(0, safeActiveSceneIndex)
          .map((s) => `${s.title} ${s.originalSourceText}`.toLowerCase())
          .join(' ')
      : '';
    const haystack = isSelfReadView
      ? `${currentScene.title} ${currentScene.originalSourceText}`.toLowerCase()
      : `${currentScene.originalSourceText} ${currentScene.simpleExplanation}`.toLowerCase();
    const matched = pkg.vocabulary.filter((v) => {
      const w = (v.word || '').trim().toLowerCase();
      if (w.length < 2 || !haystack.includes(w)) return false;
      if (isSelfReadView && earlierHaystack.includes(w)) return false;
      return true;
    });
    return matched.slice(0, 8);
  }, [pkg, currentScene, activeStage, displayedScenes, safeActiveSceneIndex]);

  useEffect(() => {
    if (!currentScene || !progress) return;
    const prev = progress.sceneAttempts[currentScene.id];
    setSceneAnswersDraft(prev?.answers || {});
    setSceneMatchDraft({});
    setSceneDragDraft({});
    if (prev) {
      const restoredFeedback: Record<string, { isRight: boolean; submittedAnswer: string }> = {};
      for (const q of currentScene.questions) {
        const savedAns = prev.answers?.[q.id] || '';
        if (savedAns) {
          let isRight = false;
          if (q.format === 'match_following' && q.matchPairs?.length) {
            const parts = Object.fromEntries(
              savedAns.split(';').map((s) => {
                const idx = s.indexOf('=');
                return idx >= 0 ? [s.slice(0, idx).trim(), s.slice(idx + 1).trim()] : ['', ''];
              })
            );
            isRight = q.matchPairs.every(
              (p) => normalizeAns(parts[p.left] || '') === normalizeAns(p.right)
            );
          } else if (q.format === 'drag_and_drop' && q.dragDropItems?.length) {
            const parts = Object.fromEntries(
              savedAns.split(';').map((s) => {
                const idx = s.indexOf(':');
                return idx >= 0 ? [s.slice(0, idx).trim(), s.slice(idx + 1).trim()] : ['', ''];
              })
            );
            isRight = q.dragDropItems.every(
              (d) => normalizeAns(parts[d.item] || '') === normalizeAns(d.category)
            );
          } else {
            isRight = evaluateSceneQuestion(q, savedAns);
          }
          restoredFeedback[q.id] = { isRight, submittedAnswer: savedAns };
        }
      }
      setSceneQuestionFeedback(restoredFeedback);
    } else {
      setSceneQuestionFeedback({});
    }
    setSceneFeedback(
      prev
        ? {
            scorePercent: prev.scorePercent,
            firstAttemptScorePercent: getOfficialSceneScorePercent(prev),
            attempts: prev.attempts || 1,
            passed: prev.passed,
            missedConcepts: prev.missedConcepts,
            threshold: pkg?.stageConfig.masteryThresholdPercent || 80,
          }
        : null
    );
  }, [currentScene?.id]);

  // Evaluate Scene Mastery Check
  const handleCheckSceneQuestions = async () => {
    if (!pkg || !progress || !currentScene) return;
    const threshold = pkg.stageConfig.masteryThresholdPercent || 80;
    const total = currentScene.questions.length;
    let correct = 0;
    const missedConcepts: string[] = [];
    const serializedAnswers: Record<string, string> = {};
    const nextQuestionResults: Record<string, boolean> = {};
    const nextQuestionFeedback: Record<string, { isRight: boolean; submittedAnswer: string }> = {};

    for (const q of currentScene.questions) {
      let rawAns = sceneAnswersDraft[q.id] || '';
      let isRight = false;

      if (q.format === 'match_following' && q.matchPairs?.length) {
        const picked = sceneMatchDraft[q.id] || {};
        rawAns = q.matchPairs.map((p) => `${p.left}=${picked[p.left] || ''}`).join('; ');
        isRight = q.matchPairs.every(
          (p) => normalizeAns(picked[p.left] || '') === normalizeAns(p.right)
        );
      } else if (q.format === 'drag_and_drop' && q.dragDropItems?.length) {
        const picked = sceneDragDraft[q.id] || {};
        rawAns = q.dragDropItems.map((d) => `${d.item}:${picked[d.item] || ''}`).join('; ');
        isRight = q.dragDropItems.every(
          (d) => normalizeAns(picked[d.item] || '') === normalizeAns(d.category)
        );
      } else {
        isRight = evaluateSceneQuestion(q, rawAns);
      }

      serializedAnswers[q.id] = rawAns;
      nextQuestionResults[q.id] = isRight;
      nextQuestionFeedback[q.id] = { isRight, submittedAnswer: rawAns };
      if (isRight) {
        correct++;
      } else if (q.conceptTag && !missedConcepts.includes(q.conceptTag)) {
        missedConcepts.push(q.conceptTag);
      }
    }

    const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 100;
    const passed = scorePercent >= threshold;
    const prevSummary = progress.sceneAttempts[currentScene.id];
    const prevAttempts = prevSummary?.attempts || 0;
    const lockedFirstScore =
      typeof prevSummary?.firstAttemptScorePercent === 'number'
        ? prevSummary.firstAttemptScorePercent
        : prevSummary && prevAttempts > 0
          ? prevSummary.scorePercent
          : scorePercent;
    const lockedFirstCorrect =
      typeof prevSummary?.firstAttemptCorrectCount === 'number'
        ? prevSummary.firstAttemptCorrectCount
        : prevSummary && prevAttempts > 0
          ? prevSummary.correctCount
          : correct;
    const lockedFirstResults =
      prevSummary?.firstAttemptResults && Object.keys(prevSummary.firstAttemptResults).length > 0
        ? prevSummary.firstAttemptResults
        : nextQuestionResults;

    setSceneQuestionFeedback(nextQuestionFeedback);
    setSceneFeedback({
      scorePercent,
      firstAttemptScorePercent: lockedFirstScore,
      attempts: prevAttempts + 1,
      passed,
      missedConcepts,
      threshold,
    });
    if (passed) triggerCelebration();

    const summary: SceneAttemptSummary = {
      sceneId: currentScene.id,
      sceneNumber: currentScene.sceneNumber,
      answeredCount: Object.values(serializedAnswers).filter(Boolean).length,
      correctCount: correct,
      totalQuestions: total,
      scorePercent,
      passed,
      missedConcepts,
      answers: serializedAnswers,
      attempts: prevAttempts + 1,
      completedAt: passed ? new Date().toISOString() : undefined,
      firstAttemptScorePercent: lockedFirstScore,
      firstAttemptCorrectCount: lockedFirstCorrect,
      firstAttemptResults: lockedFirstResults,
    };

    const nextCompletedScenes = passed
      ? Array.from(new Set([...progress.completedSceneIds, currentScene.id]))
      : progress.completedSceneIds;

    const allScenesDone = displayedScenes.every((s) => nextCompletedScenes.includes(s.id));
    const nextSceneIdx =
      passed && safeActiveSceneIndex + 1 < displayedScenes.length
        ? safeActiveSceneIndex + 1
        : safeActiveSceneIndex;
    const currentSceneStageKey: LearningStageId =
      activeStage === 'self_read' ? 'self_read' : 'scenes';
    const nextStage: LearningStageId =
      passed && allScenesDone ? getNextStageAfter(currentSceneStageKey) : currentSceneStageKey;

    const selfReadPatch =
      activeStage === 'self_read' && isClass1English
        ? {
            selfReadCompletedSegmentIds: nextCompletedScenes.slice(0, 80),
            selfReadLastSegmentId: currentScene.id,
            selfReadLastSentenceIdx: 0,
            selfReadCheckResults: {
              ...(progress.selfReadCheckResults || {}),
              [currentScene.id]: {
                answered: Object.values(serializedAnswers).filter(Boolean).length,
                correct,
                total,
                updatedAt: new Date().toISOString(),
              },
            },
            selfReadCompleted: allScenesDone,
            ...(allScenesDone ? { selfReadCompletedAt: new Date().toISOString() } : {}),
          }
        : {};

    await persistProgress(
      {
        ...progress,
        completedSceneIds: nextCompletedScenes,
        sceneAttempts: {
          ...progress.sceneAttempts,
          [currentScene.id]: summary,
        },
        ...selfReadPatch,
        currentSceneIndex: nextSceneIdx,
        currentStage: nextStage,
        lastCompletedActivity: passed
          ? `Mastered Scene ${currentScene.sceneNumber} (1st Try: ${lockedFirstScore}%)`
          : `Practiced Scene ${currentScene.sceneNumber} (1st Try: ${lockedFirstScore}% - retry needed)`,
      },
      passed
        ? isKannada
          ? 'ದೃಶ್ಯದ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ!'
          : 'Scene progress saved!'
        : isKannada
          ? 'ಮೊದಲ ಪ್ರಯತ್ನದ ಅಂಕ ಉಳಿಸಲಾಗಿದೆ — ಸುಳಿವು ನೋಡಿ ಮರುಪ್ರಯತ್ನಿಸಿ!'
          : '1st-attempt marks saved — check hints above and retry!'
    );
  };

  // Vocabulary check
  const handleCheckVocabulary = async (vocabId: string, correctAnswer: string, picked: string) => {
    if (!progress) return;
    setVocabPicked((prev) => ({ ...prev, [vocabId]: picked }));
    const isRight = normalizeAns(picked) === normalizeAns(correctAnswer);
    const existingMeta = progress.sceneAttempts[STAGE_FIRST_ATTEMPTS_KEY];
    const prevVocabFirst = getVocabFirstAttempts(progress);
    const hasRecordedFirst = Object.prototype.hasOwnProperty.call(prevVocabFirst, vocabId);
    const nextVocabFirst = hasRecordedFirst
      ? prevVocabFirst
      : { ...prevVocabFirst, [vocabId]: isRight };

    const nextSceneAttempts = hasRecordedFirst
      ? progress.sceneAttempts
      : {
          ...progress.sceneAttempts,
          [STAGE_FIRST_ATTEMPTS_KEY]: existingMeta
            ? {
                ...existingMeta,
                vocabFirstAttempts: nextVocabFirst,
              }
            : {
                sceneId: STAGE_FIRST_ATTEMPTS_KEY,
                sceneNumber: 0,
                answeredCount: 0,
                correctCount: 0,
                totalQuestions: 0,
                scorePercent: 0,
                passed: true,
                missedConcepts: [],
                answers: {},
                attempts: 1,
                vocabFirstAttempts: nextVocabFirst,
              },
        };

    if (isRight) {
      const nextIds = Array.from(new Set([...progress.vocabularyCompletedIds, vocabId]));
      const allDone = pkg ? pkg.vocabulary.every((v) => nextIds.includes(v.id)) : true;
      if (allDone) triggerCelebration();
      await persistProgress(
        {
          ...progress,
          sceneAttempts: nextSceneAttempts,
          vocabularyCompletedIds: nextIds,
          vocabularyCompleted: allDone,
          currentStage: allDone ? getNextStageAfter('vocabulary') : 'vocabulary',
          lastCompletedActivity: 'Completed Vocabulary Check',
        },
        isKannada ? 'ಪದದ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ!' : 'Word progress saved!'
      );
    } else if (!hasRecordedFirst) {
      await persistProgress({
        ...progress,
        sceneAttempts: nextSceneAttempts,
      });
    }
  };

  // Grammar check
  const handleCheckGrammar = async (
    topicId: string,
    qId: string,
    correctAnswer: string,
    picked: string
  ) => {
    if (!progress || !pkg) return;
    const nextPicked = { ...grammarPicked, [qId]: picked };
    setGrammarPicked(nextPicked);
    const isRight = normalizeAns(picked) === normalizeAns(correctAnswer);
    const existingMeta = progress.sceneAttempts[STAGE_FIRST_ATTEMPTS_KEY];
    const prevGrammarFirst = getGrammarFirstAttempts(progress);
    const hasRecordedFirst = Object.prototype.hasOwnProperty.call(prevGrammarFirst, qId);
    const nextGrammarFirst = hasRecordedFirst
      ? prevGrammarFirst
      : { ...prevGrammarFirst, [qId]: isRight };

    const nextSceneAttempts = hasRecordedFirst
      ? progress.sceneAttempts
      : {
          ...progress.sceneAttempts,
          [STAGE_FIRST_ATTEMPTS_KEY]: existingMeta
            ? {
                ...existingMeta,
                grammarFirstAttempts: nextGrammarFirst,
              }
            : {
                sceneId: STAGE_FIRST_ATTEMPTS_KEY,
                sceneNumber: 0,
                answeredCount: 0,
                correctCount: 0,
                totalQuestions: 0,
                scorePercent: 0,
                passed: true,
                missedConcepts: [],
                answers: {},
                attempts: 1,
                grammarFirstAttempts: nextGrammarFirst,
              },
        };

    const topic = pkg.grammarTopics.find((t) => t.id === topicId);
    if (!topic) return;
    const topicSolved = topic.practiceQuestions.every(
      (q) => normalizeAns(nextPicked[q.id] || '') === normalizeAns(q.correctAnswer)
    );
    if (topicSolved) {
      const nextIds = Array.from(new Set([...progress.grammarCompletedIds, topicId]));
      const allDone = pkg.grammarTopics.every((t) => nextIds.includes(t.id));
      if (allDone) triggerCelebration();
      await persistProgress(
        {
          ...progress,
          sceneAttempts: nextSceneAttempts,
          grammarCompletedIds: nextIds,
          grammarCompleted: allDone,
          currentStage: allDone ? getNextStageAfter('grammar') : 'grammar',
          lastCompletedActivity: `Completed Grammar: ${topic.topicName}`,
        },
        isKannada ? 'ವ್ಯಾಕರಣ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ!' : 'Grammar progress saved!'
      );
    } else if (!hasRecordedFirst) {
      await persistProgress({
        ...progress,
        sceneAttempts: nextSceneAttempts,
      });
    }
  };

  // Textbook exercise submit
  const handleSaveExercise = async (exId: string, answer: string) => {
    if (!progress || !pkg || !answer.trim()) return;
    const ex = pkg.textbookExercises.find((item) => item.id === exId);
    if (!ex) return;
    const isOpen =
      ex.interactionType === 'open_response' ||
      ex.interactionType === 'drawing' ||
      ex.interactionType === 'speaking' ||
      (!ex.correctAnswer && !(ex.acceptedAnswers?.length));
    let status: 'correct' | 'incorrect' | 'pending_review' = 'pending_review';
    if (ex.interactionType === 'matching' && ex.matchPairs?.length) {
      const pairsMap = exerciseMatchDraft[exId] || {};
      const allMatched = ex.matchPairs.every(
        (p) => normalizeAns(pairsMap[p.left] || '') === normalizeAns(p.right)
      );
      status = allMatched ? 'correct' : 'incorrect';
    } else if (ex.interactionType === 'sequencing' && ex.sequenceItems?.length) {
      const pickedSeq = exerciseSeqDraft[exId] || [];
      const expectedSeq = ex.sequenceItems.map(normalizeAns);
      const matchesSeq =
        pickedSeq.length === expectedSeq.length &&
        pickedSeq.every((item, i) => normalizeAns(item) === expectedSeq[i]);
      status = matchesSeq ? 'correct' : 'incorrect';
    } else if (!isOpen) {
      const accepted = [ex.correctAnswer || '', ...(ex.acceptedAnswers || [])]
        .map(normalizeAns)
        .filter(Boolean);
      status = accepted.includes(normalizeAns(answer)) ? 'correct' : 'incorrect';
    }
    if (status === 'correct') triggerCelebration();
    const prevAns = progress.exerciseAnswers[exId];
    const lockedFirstCorrect =
      typeof prevAns?.firstAttemptCorrect === 'boolean'
        ? prevAns.firstAttemptCorrect
        : prevAns && (prevAns.status === 'correct' || prevAns.status === 'incorrect')
          ? prevAns.status === 'correct'
          : !isOpen
            ? status === 'correct'
            : undefined;
    const nextAnswers = {
      ...progress.exerciseAnswers,
      [exId]: {
        answer: answer.trim(),
        status,
        attempts: (prevAns?.attempts || 0) + 1,
        ...(typeof lockedFirstCorrect === 'boolean'
          ? { firstAttemptCorrect: lockedFirstCorrect }
          : {}),
        firstAttemptAnswer: prevAns?.firstAttemptAnswer || answer.trim(),
        updatedAt: new Date().toISOString(),
      },
    };
    const allDone = pkg.textbookExercises.every((item) => {
      const a = nextAnswers[item.id];
      return a && (a.status === 'correct' || a.status === 'pending_review');
    });
    await persistProgress(
      {
        ...progress,
        exerciseAnswers: nextAnswers,
        exercisesCompleted: allDone,
        currentStage: allDone ? getNextStageAfter('exercises') : 'exercises',
        lastCompletedActivity: `Completed Exercise ${ex.exerciseNumber}`,
      },
      isKannada ? 'ಅಭ್ಯಾಸ ಉಳಿಸಲಾಗಿದೆ!' : 'Exercise saved!'
    );
  };

  const handleResetExercise = async (exId: string) => {
    if (!progress || !pkg) return;
    setExerciseDraft((prev) => ({ ...prev, [exId]: '' }));
    setExerciseMatchDraft((prev) => {
      const copy = { ...prev };
      delete copy[exId];
      return copy;
    });
    setExerciseSeqDraft((prev) => {
      const copy = { ...prev };
      delete copy[exId];
      return copy;
    });
    const prevAns = progress.exerciseAnswers[exId];
    const nextAnswers = { ...progress.exerciseAnswers };
    if (prevAns && typeof prevAns.firstAttemptCorrect === 'boolean') {
      nextAnswers[exId] = {
        ...prevAns,
        answer: '',
        status: 'incorrect',
        updatedAt: new Date().toISOString(),
      };
    } else if (prevAns && (prevAns.status === 'correct' || prevAns.status === 'incorrect')) {
      nextAnswers[exId] = {
        ...prevAns,
        answer: '',
        status: 'incorrect',
        firstAttemptCorrect: prevAns.status === 'correct',
        firstAttemptAnswer: prevAns.firstAttemptAnswer || prevAns.answer,
        attempts: prevAns.attempts || 1,
        updatedAt: new Date().toISOString(),
      };
    } else {
      delete nextAnswers[exId];
    }
    const allDone = pkg.textbookExercises.every((item) => {
      const a = nextAnswers[item.id];
      return a && (a.status === 'correct' || a.status === 'pending_review');
    });
    await persistProgress({
      ...progress,
      exerciseAnswers: nextAnswers,
      exercisesCompleted: allDone,
    });
  };

  // Poet Introduction completed callback
  const handleMarkPoetCompleted = async () => {
    if (!progress) return;
    triggerCelebration();
    await persistProgress(
      {
        ...progress,
        poetIntroCompleted: true,
        lastCompletedActivity: 'Read Poet Introduction',
      },
      isKannada ? 'ಕವಿ ಪರಿಚಯ ಪೂರ್ಣಗೊಂಡಿದೆ!' : 'Poet Introduction saved!'
    );
  };

  // Question Bank attempt callback
  const handleQuestionBankAttempt = async (attempt: QuestionBankAttempt) => {
    if (!progress) return;
    const nextQb = {
      ...(progress.questionBankAttempts || {}),
      [attempt.questionId]: attempt,
    };
    const qbDone = Object.values(nextQb).some((a) => a.status !== 'draft');
    if (attempt.status === 'submitted_correct') triggerCelebration();
    await persistProgress(
      {
        ...progress,
        questionBankAttempts: nextQb,
        questionBankCompleted: qbDone,
        lastCompletedActivity: `Question Bank (${attempt.marks}-Mark Question)`,
      },
      isKannada ? 'ಪ್ರಶ್ನೆ ಕೋಶದ ಉತ್ತರ ಉಳಿಸಲಾಗಿದೆ!' : 'Question Bank answer saved!'
    );
  };

  // Interactive Game completion callback
  const handleGameComplete = async (result: {
    gameId: string;
    gameTitle: string;
    gameCategory: string;
    scorePercent: number;
    timeSpentSeconds: number;
    completed: boolean;
  }) => {
    if (!progress || !pkg) return;
    if (result.scorePercent >= 80) triggerCelebration();
    const prev = progress.gamePlays[result.gameId];
    const lockedFirstScore =
      typeof prev?.firstAttemptScorePercent === 'number'
        ? prev.firstAttemptScorePercent
        : prev?.completed
          ? prev.bestScorePercent
          : result.scorePercent;
    const nextPlays = {
      ...progress.gamePlays,
      [result.gameId]: {
        gameId: result.gameId,
        gameTitle: result.gameTitle,
        gameCategory: result.gameCategory,
        attempts: (prev?.attempts || 0) + 1,
        firstAttemptScorePercent: lockedFirstScore,
        bestScorePercent: Math.max(prev?.bestScorePercent || 0, result.scorePercent),
        completed: true,
        timeSpentSeconds: (prev?.timeSpentSeconds || 0) + result.timeSpentSeconds,
        lastPlayedAt: new Date().toISOString(),
      },
    };
    const allDone = pkg.interactiveGames.every((g) => nextPlays[g.id]?.completed);
    await persistProgress(
      {
        ...progress,
        gamePlays: nextPlays,
        gamesCompleted: allDone,
        currentStage: allDone ? getNextStageAfter('games') : 'games',
        lastCompletedActivity: `Completed Game: ${result.gameTitle} (1st Try: ${lockedFirstScore}%)`,
      },
      isKannada ? 'ಆಟದ ಅಂಕ ಉಳಿಸಲಾಗಿದೆ!' : 'Game score saved!'
    );
  };

  // LBA attempt callback
  const handleLbaAttempt = async (attempt: LbaQuestionAttempt, nextIndex: number) => {
    if (!progress || !pkg) return;
    const nextLba = {
      ...progress.lbaAttempts,
      [attempt.questionId]: attempt,
    };
    const allDone = pkg.lbaItems.every((it) => {
      const a = nextLba[it.id];
      return (
        a &&
        (a.status === 'correct' ||
          a.status === 'pending_teacher_review' ||
          a.status === 'reviewed')
      );
    });
    if (allDone) triggerCelebration();
    await persistProgress(
      {
        ...progress,
        lbaAttempts: nextLba,
        currentLbaIndex: nextIndex,
        lbaCompleted: allDone,
        currentStage: allDone ? 'unit_test' : 'lba',
        lastCompletedActivity: `LBA Q${attempt.originalQuestionNumber}`,
      },
      isKannada ? 'ಎಲ್.ಬಿ.ಎ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ!' : 'LBA progress saved!'
    );
  };

  // Unit Test submitted callback
  const handleUnitTestSubmitted = async (attemptId: string) => {
    if (!progress) return;
    await persistProgress(
      {
        ...progress,
        unitTestSubmitted: true,
        unitTestAttemptId: attemptId,
        currentStage: 'unit_test',
        lastCompletedActivity: 'Submitted Final 30-Mark Unit Test',
      },
      isKannada ? 'ಘಟಕ ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಲಾಗಿದೆ!' : 'Unit Test submitted!'
    );
  };

  const backToUnitPath = `/learn/${classSlug}/${subjectSlug}/${unitSegment}/${unitSlug}`;
  const showExtraTab =
    isClass1English ||
    isClass1Kannada ||
    Boolean(extraTeacherPkg) ||
    extraTeacherActivities.length > 0;
  const classAccessStatus =
    previewMode || isAuthorizedTeacher
      ? 'active'
      : getStudentClassAccessStatus(student, classSlug);

  if (classAccessStatus !== 'active') {
    return (
      <div className="space-y-6 py-4">
        <StudentClassLockNotice status={classAccessStatus} targetClassName={classSlug} />
      </div>
    );
  }

  if (loadingPkg) {
    return (
      <div className={`space-y-4 ${isKannada ? 'kannada-subject-only' : ''}`}>
        <div className="sh-card h-36 animate-pulse" />
        <div className="sh-card h-96 animate-pulse" />
      </div>
    );
  }

  const handleSubmitHomeworkActivity = async (act: TeacherActivityRecord) => {
    if (!student?.id) {
      setEntryModalOpen(true);
      setHwSubmitError((prev) => ({
        ...prev,
        [act.id]: isKannada
          ? 'ಮೊದಲು ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿ ಕೋಡ್ ನಮೂದಿಸಿ, ನಂತರ ಹೋಮ್‌ವರ್ಕ್ ಸಲ್ಲಿಸಿ.'
          : 'Please enter your Student Code first to submit homework.',
      }));
      return;
    }

    const answersMap: Record<string, string> = {};
    const completedIds: string[] = [];
    let gradableCount = 0;
    let correctCount = 0;

    for (const item of act.items) {
      const key = `${act.id}:${item.id}`;
      const val = (hwAnswers[key] || '').trim();
      if (val) answersMap[item.id] = val;
      if (hwCompletedIds[key] || val) completedIds.push(item.id);
      if (item.correctAnswer && (item.itemType === 'mcq' || item.itemType === 'true_false' || item.itemType === 'fill_blank')) {
        gradableCount += 1;
        if (val && val.toLowerCase() === item.correctAnswer.trim().toLowerCase()) {
          correctCount += 1;
        }
      }
    }

    const scorePercent =
      gradableCount > 0
        ? Math.round((correctCount / gradableCount) * 100)
        : act.items.length > 0
          ? Math.round((completedIds.length / act.items.length) * 100)
          : 100;

    setHwSubmittingId(act.id);
    setHwSubmitError((prev) => ({ ...prev, [act.id]: '' }));
    try {
      const saved = await submitHomeworkSubmission({
        schoolId: student.schoolId || act.schoolId,
        activityId: act.id,
        classId: student.classId || act.classId,
        subjectId: act.subjectId,
        lessonId: act.lessonId,
        assignedDate: act.assignedDate || new Date().toISOString().slice(0, 10),
        studentProfileId: student.id,
        studentName: student.displayName || 'Student',
        rollNumber: student.rollNumber,
        section: student.section,
        answers: answersMap,
        completedItemIds: completedIds,
        studentNote: (hwStudentNotes[act.id] || '').trim() || undefined,
        correctCount,
        gradableCount,
        scorePercent,
        status: 'submitted',
        submittedAt: new Date().toISOString(),
      });
      setHwSubmissions((prev) => ({ ...prev, [act.id]: saved }));
      triggerCelebration();
      setSavingNotice(
        isKannada
          ? 'ಹೋಮ್‌ವರ್ಕ್ ಯಶಸ್ವಿಯಾಗಿ ಶಿಕ್ಷಕರಿಗೆ ಸಲ್ಲಿಸಲಾಗಿದೆ!'
          : 'Homework submitted to your teacher!'
      );
      window.setTimeout(() => setSavingNotice(''), 3500);
    } catch (err) {
      setHwSubmitError((prev) => ({
        ...prev,
        [act.id]:
          err instanceof Error
            ? err.message
            : isKannada
              ? 'ಹೋಮ್‌ವರ್ಕ್ ಸಲ್ಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
              : 'Unable to submit homework right now.',
      }));
    } finally {
      setHwSubmittingId(null);
    }
  };

  const renderTeacherHomeworkSection = () => (
    <div className="space-y-4">
      {extraTeacherActivities.map((act) => {
        const typeMeta = getActivityTypeMeta(act.activityType);
        const doneCount = act.items.filter(
          (it) =>
            hwCompletedIds[`${act.id}:${it.id}`] ||
            hwChecked[`${act.id}:${it.id}`] ||
            Boolean((hwAnswers[`${act.id}:${it.id}`] || '').trim())
        ).length;
        const existingSub = hwSubmissions[act.id];
        const isSubmitting = hwSubmittingId === act.id;
        const subErr = hwSubmitError[act.id];

        return (
          <section
            key={act.id}
            className="sh-card space-y-4 border-2 border-[#C7DCFA] bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6EFF9] pb-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  {act.assignedDate ? `${act.assignedDate} · ` : ''}
                  {isKannada
                    ? `ಅವಧಿ ${act.sessionNumber} · ${typeMeta.labelKn} · ${act.fiveEStage.toUpperCase()}`
                    : `Period ${act.sessionNumber} · ${typeMeta.labelEn} · ${act.fiveEStage.toUpperCase()}`}
                </p>
                <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                  {isKannada ? act.titleKn || act.title : act.title}
                </h3>
                {!isKannada && showKannada && act.titleKn && (
                  <p className="student-kn text-sm font-semibold text-[#5B6B85]">
                    {act.titleKn}
                  </p>
                )}
                <p className="text-xs font-semibold text-[#5B6B85]">
                  {act.unitTitle ? `${act.unitTitle} · ` : ''}
                  {act.lessonTitleEn}
                  {act.sessionTitle ? ` · ${act.sessionTitle}` : ''} · ~{act.estimatedMinutes} min
                  {act.dueDate ? ` · Due: ${act.dueDate}` : ''}
                  {act.createdByName ? ` · By ${act.createdByName}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {existingSub && (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#E8F8EE] px-3 py-1.5 text-xs font-extrabold text-[#166534]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {isKannada ? 'ಸಲ್ಲಿಸಲಾಗಿದೆ' : 'Submitted'}
                      {existingSub.gradableCount > 0 ? ` · ${existingSub.scorePercent}%` : ''}
                    </span>
                  </span>
                )}
                <span className="rounded-xl bg-[#EAF4FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
                  {doneCount}/{act.items.length} {isKannada ? 'ಪೂರ್ಣ' : 'Done'}
                </span>
              </div>
            </div>

            {(act.instructions || act.instructionsKn || act.teacherNote) && (
              <div className="space-y-1.5 rounded-xl bg-[#F4F9FF] p-3.5 text-sm">
                {(act.instructions || act.instructionsKn) && (
                  <p className="font-semibold text-[#1D2B45]">
                    {isKannada ? act.instructionsKn || act.instructions : act.instructions}
                  </p>
                )}
                {!isKannada && showKannada && act.instructionsKn && (
                  <p className="student-kn text-xs text-[#5B6B85]">{act.instructionsKn}</p>
                )}
                {act.teacherNote && (
                  <p className="text-xs font-bold text-[#1B5FB0]">
                    {isKannada ? 'ಶಿಕ್ಷಕರ ಸೂಚನೆ:' : 'Teacher Note:'} {act.teacherNote}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-3">
              {act.items.map((item, iIdx) => {
                const key = `${act.id}:${item.id}`;
                const picked = hwAnswers[key] || '';
                const isChecked = Boolean(hwChecked[key]);
                const isMarkedDone = Boolean(hwCompletedIds[key]);
                const hasOptions =
                  (item.itemType === 'mcq' || item.itemType === 'true_false') &&
                  Array.isArray(item.options) &&
                  item.options.length > 0;
                const isCorrect =
                  isChecked &&
                  Boolean(item.correctAnswer) &&
                  picked.trim().toLowerCase() === item.correctAnswer!.trim().toLowerCase();

                return (
                  <div
                    key={item.id}
                    className={`space-y-2.5 rounded-2xl border p-4 transition ${
                      isMarkedDone || isCorrect
                        ? 'border-[#A7DFB7] bg-[#F2FBF5]'
                        : 'border-[#D9E6F5] bg-[#FCFDFE]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 flex-1 min-w-[200px]">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B6B85]">
                          {iIdx + 1}. {item.itemType.replace(/_/g, ' ')}
                        </p>
                        <p className="text-sm font-bold text-[#0B3C7D]">
                          {isKannada ? item.promptKn || item.prompt : item.prompt}
                        </p>
                        {!isKannada && showKannada && item.promptKn && (
                          <p className="student-kn text-xs text-[#5B6B85]">{item.promptKn}</p>
                        )}
                      </div>
                      {!hasOptions && (
                        <button
                          type="button"
                          onClick={() =>
                            setHwCompletedIds((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                            isMarkedDone
                              ? 'bg-[#2E9E4A] text-white'
                              : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EAF4FF]'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {isMarkedDone
                              ? isKannada
                                ? 'ಮುಗಿಯಿತು'
                                : 'Completed'
                              : isKannada
                                ? 'ಮಾಡಿದ್ದೇನೆ'
                                : 'Mark Done'}
                          </span>
                        </button>
                      )}
                    </div>

                    {hasOptions && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {item.options!.map((opt) => {
                            const selected = picked === opt;
                            const isAnsOpt =
                              isChecked &&
                              item.correctAnswer &&
                              opt.trim().toLowerCase() === item.correctAnswer.trim().toLowerCase();
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  setHwAnswers((prev) => ({ ...prev, [key]: opt }));
                                  setHwChecked((prev) => ({ ...prev, [key]: false }));
                                }}
                                className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                                  isAnsOpt
                                    ? 'border-[#2E9E4A] bg-[#E8F8EE] text-[#14532D]'
                                    : isChecked && selected && !isCorrect
                                      ? 'border-red-400 bg-red-50 text-red-900'
                                      : selected
                                        ? 'border-[#0B3C7D] bg-[#EAF4FF] text-[#0B3C7D]'
                                        : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={!picked}
                            onClick={() => {
                              setHwChecked((prev) => ({ ...prev, [key]: true }));
                              if (
                                item.correctAnswer &&
                                picked.trim().toLowerCase() === item.correctAnswer.trim().toLowerCase()
                              ) {
                                triggerCelebration();
                              }
                            }}
                            className="rounded-xl bg-[#FFC93C] px-3.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] disabled:opacity-50 cursor-pointer"
                          >
                            {isKannada ? 'ಉತ್ತರ ಪರಿಶೀಲಿಸಿ' : 'Check Answer'}
                          </button>
                          {isChecked && (
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-extrabold ${
                                isCorrect ? 'text-[#2E9E4A]' : 'text-red-700'
                              }`}
                            >
                              {isCorrect ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>{isKannada ? 'ಸರಿ!' : 'Correct!'}</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3.5 w-3.5" />
                                  <span>
                                    {item.correctAnswer
                                      ? isKannada
                                        ? `ಸರಿಯಾದ ಉತ್ತರ: ${item.correctAnswer}`
                                        : `Answer: ${item.correctAnswer}`
                                      : isKannada
                                        ? 'ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ'
                                        : 'Try again'}
                                  </span>
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {!hasOptions &&
                      (item.itemType === 'fill_blank' ||
                        item.itemType === 'short_answer' ||
                        item.itemType === 'oral' ||
                        item.itemType === 'task' ||
                        item.itemType === 'matching') && (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={picked}
                          onChange={(e) => {
                            setHwAnswers((prev) => ({ ...prev, [key]: e.target.value }));
                            setHwChecked((prev) => ({ ...prev, [key]: false }));
                          }}
                          placeholder={
                            isKannada
                              ? 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...'
                              : 'Write your answer here...'
                          }
                          className="flex-1 min-w-[200px] rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-semibold text-[#1D2B45]"
                        />
                        {item.itemType === 'fill_blank' && item.correctAnswer && (
                          <button
                            type="button"
                            onClick={() => setHwChecked((prev) => ({ ...prev, [key]: true }))}
                            className="rounded-xl bg-[#FFC93C] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
                          >
                            {isKannada ? 'ಪರಿಶೀಲಿಸಿ' : 'Check'}
                          </button>
                        )}
                        {isChecked && item.itemType === 'fill_blank' && item.correctAnswer && (
                          <span
                            className={`text-xs font-extrabold ${
                              isCorrect ? 'text-[#2E9E4A]' : 'text-[#1B5FB0]'
                            }`}
                          >
                            {isCorrect
                              ? isKannada
                                ? 'ಸರಿ!'
                                : 'Correct!'
                              : `${isKannada ? 'ಉತ್ತರ:' : 'Answer:'} ${item.correctAnswer}`}
                          </span>
                        )}
                      </div>
                    )}

                    {item.itemType === 'flashcard' && item.correctAnswer && (
                      <div className="rounded-xl bg-[#FFF8E1] px-3 py-2 text-xs font-bold text-[#8A5A00]">
                        {isKannada ? 'ಅರ್ಥ / ವಿವರ:' : 'Meaning / Answer:'} {item.correctAnswer}
                      </div>
                    )}

                    {item.hint && (
                      <p className="text-xs font-semibold text-[#5B6B85]">
                        <Lightbulb className="mr-1 inline h-3.5 w-3.5 text-[#D97706]" />
                        {isKannada ? 'ಸುಳಿವು:' : 'Hint:'} {item.hint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* STUDENT NOTE & REAL HOMEWORK SUBMISSION BAR */}
            <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
              <label className="block text-xs font-extrabold text-[#0B3C7D]">
                {isKannada
                  ? 'ನಿಮ್ಮ ಟಿಪ್ಪಣಿ / ಪೂರ್ಣಗೊಳಿಸಿದ ವಿವರ (ಐಚ್ಛಿಕ)'
                  : 'Student Note / Summary for Teacher (Optional)'}
              </label>
              <textarea
                rows={2}
                value={hwStudentNotes[act.id] || ''}
                onChange={(e) =>
                  setHwStudentNotes((prev) => ({ ...prev, [act.id]: e.target.value }))
                }
                placeholder={
                  isKannada
                    ? 'ನೋಟ್‌ಬುಕ್‌ನಲ್ಲಿ ಬರೆದಿದ್ದೇನೆ / ಚಿತ್ರ ಬಿಡಿಸಿದ್ದೇನೆ / ಶಿಕ್ಷಕರಿಗೆ ಸಂದೇಶ...'
                    : 'e.g., Completed in notebook, practiced reading aloud with parents...'
                }
                className="w-full rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-semibold text-[#1D2B45]"
              />

              {subErr && (
                <p className="text-xs font-bold text-red-700">{subErr}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-[#5B6B85]">
                  {existingSub ? (
                    <span className="text-[#166534] font-bold">
                      {isKannada
                        ? `ಸಲ್ಲಿಸಿದ ಸಮಯ: ${new Date(existingSub.submittedAt).toLocaleString()}`
                        : `Submitted on ${new Date(existingSub.submittedAt).toLocaleString()}`}
                      {existingSub.gradableCount > 0
                        ? ` · Score: ${existingSub.correctCount}/${existingSub.gradableCount} (${existingSub.scorePercent}%)`
                        : ''}
                    </span>
                  ) : student ? (
                    <span>
                      {isKannada
                        ? `ವಿದ್ಯಾರ್ಥಿ: ${student.displayName}`
                        : `Submitting as ${student.displayName}${student.rollNumber ? ` (Roll ${student.rollNumber})` : ''}`}
                    </span>
                  ) : (
                    <span>
                      {isKannada
                        ? 'ಸಲ್ಲಿಸಲು ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿ ಕೋಡ್ ಅಗತ್ಯವಿದೆ.'
                        : 'Enter your Student Code to submit directly to your teacher.'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSubmitHomeworkActivity(act)}
                  className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>
                    {isSubmitting
                      ? isKannada
                        ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...'
                        : 'Submitting...'
                      : existingSub
                        ? isKannada
                          ? 'ನವೀಕರಿಸಿ ಮತ್ತೆ ಸಲ್ಲಿಸಿ'
                          : 'Update & Resubmit Homework'
                        : isKannada
                          ? 'ಹೋಮ್‌ವರ್ಕ್ ಸಲ್ಲಿಸಿ'
                          : 'Submit Homework'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );

  if (!pkg && extraTeacherActivities.length > 0) {
    return (
      <div className={`space-y-5 ${isKannada ? 'kannada-subject-only' : ''}`}>
        <div className="sh-card flex flex-wrap items-center justify-between gap-4 bg-[#F8FBFF] p-5 sm:p-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {isKannada
                ? 'ಶಿಕ್ಷಕರು ನೀಡಿದ ಹೋಮ್‌ವರ್ಕ್ · 5E ಅವಧಿವಾರು'
                : 'Teacher Assigned · 5E Period-wise Homework'}
            </p>
            <h1 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
              {isKannada
                ? extraTeacherActivities[0].lessonTitleKn || extraTeacherActivities[0].lessonTitleEn
                : extraTeacherActivities[0].lessonTitleEn}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {isKannada
                ? 'ಶಿಕ್ಷಕರು ಹಂಚಿಕೊಂಡ ಹೋಮ್‌ವರ್ಕ್ ಮತ್ತು ಅಭ್ಯಾಸ ಚಟುವಟಿಕೆಗಳು ಇಲ್ಲಿವೆ.'
                : 'Homework and extra learning activities shared by your teacher for this lesson.'}
            </p>
          </div>
          <Link
            to={backToUnitPath}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#093268]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{isKannada ? KN_SUBJECT_UI.backToUnit : 'Back to Unit Lessons'}</span>
          </Link>
        </div>
        {renderTeacherHomeworkSection()}
      </div>
    );
  }

  if (!pkg) {
    return (
      <div
        className={`sh-card space-y-3 p-10 text-center ${
          isKannada ? 'kannada-subject-only' : ''
        }`}
      >
        <BookOpen className="mx-auto h-10 w-10 text-[#0B3C7D]" />
        <h1 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKannada
            ? KN_SUBJECT_UI.lessonNotReadyTitle
            : 'Interactive Lesson Not Published Yet'}
        </h1>
        <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
          {isKannada
            ? KN_SUBJECT_UI.lessonNotReadyDesc
            : 'Your teacher is preparing the interactive scenes, activities, games, LBA practice, and 30-mark Unit Test for this lesson. Please check back soon.'}
        </p>
        <Link
          to={backToUnitPath}
          className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
        >
          <ArrowLeft className="h-4 w-4" />
          {isKannada ? KN_SUBJECT_UI.backToUnit : 'Back to Unit Lessons'}
        </Link>
      </div>
    );
  }

  const lessonDisplayTitle = isKannada
    ? toKannadaOnlyText(pkg.titleKn, pkg.titleEn, KN_SUBJECT_UI.subjectTitle)
    : pkg.titleEn;

  // Gate for Student Entry before learning starts (Super Admin can sample-test freely)
  if (!student && !unlockAllTabs) {
    return (
      <div
        className={`sh-card mx-auto max-w-xl p-8 text-center ${
          isKannada ? 'kannada-subject-only' : ''
        }`}
      >
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FFC93C] text-[#0B3C7D]">
          <GraduationCap className="h-8 w-8" />
        </span>
        <h1 className="sh-display mt-4 text-3xl font-extrabold text-[#0B3C7D]">
          {lessonDisplayTitle}
        </h1>
        {!isKannada && showKannada && pkg.titleKn && !isSameDisplayText(lessonDisplayTitle, pkg.titleKn) && (
          <p className="student-kn mt-1 text-lg text-[#5B6B85]">{pkg.titleKn}</p>
        )}
        <p className="mt-3 text-sm font-semibold text-[#5B6B85]">
          {isKannada
            ? 'ನಿಮ್ಮ ದೃಶ್ಯಗಳು, ಪದಗಳು, ಆಟಗಳು, ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ ಮತ್ತು 30 ಅಂಕಗಳ ಘಟಕ ಪರೀಕ್ಷೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಯಲು ನಿಮ್ಮ ವಿದ್ಯಾರ್ಥಿ ವಿವರ ಅಥವಾ ಕೋಡ್ ನಮೂದಿಸಿ.'
            : 'Enter your Student Details or Personal Resume Code so your scenes, vocabulary, games, LBA practice, and 30-mark Unit Test save automatically on any device.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setEntryModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#093268]"
          >
            <KeyRound className="h-4 w-4 text-[#FFC93C]" />
            {isKannada ? 'ವಿದ್ಯಾರ್ಥಿ ವಿವರ ನಮೂದಿಸಿ' : 'Enter Student Profile / Resume Code'}
          </button>
          <Link
            to={backToUnitPath}
            className="inline-flex items-center gap-2 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-5 py-3 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
          >
            <ArrowLeft className="h-4 w-4" />
            {isKannada ? KN_SUBJECT_UI.backToUnit : 'Back'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${isKannada ? 'kannada-subject-only' : ''}`}>
      <ConfettiBurst active={celebrating} />

      {(previewMode || (!student && canInspectAllStages)) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#1B5FB0] bg-[#EEF4FF] px-4 py-3 text-xs font-extrabold text-[#0B3C7D]">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#1B5FB0] shrink-0" />
            <span>
              {isSuperAdmin
                ? 'TEACHER PREVIEW MODE — All stages are unlocked for inspection. No student records will be saved.'
                : 'SCHOOL ADMIN INSPECTION MODE — View every lesson stage freely & assign classes/subjects to your school staff.'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/teacher/staff"
              className="rounded-xl border border-[#0B3C7D] bg-white px-3.5 py-1.5 text-[#0B3C7D] hover:bg-sky-50 whitespace-nowrap"
            >
              Assign to Staff →
            </Link>
            <Link
              to={isSuperAdmin ? '/teacher/ai-curriculum-studio' : '/teacher/dashboard'}
              className="rounded-xl bg-[#0B3C7D] px-3.5 py-1.5 text-white hover:bg-[#093268] whitespace-nowrap"
            >
              {isSuperAdmin ? 'Return to AI Curriculum Studio' : 'Teacher Studio'}
            </Link>
          </div>
        </div>
      )}

      {!(activeStage === 'scenes' && hasAny5EGuide && !learnReadDisabledForStudent && tlhFocusMode) && (
        <>
          {/* EXPLORER LESSON HERO WITH CIRCULAR PROGRESS RING */}
          <section className="sh-hero flex flex-wrap items-center justify-between gap-6 p-6 sm:p-7">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-sky-100">
            <Link
              to={backToUnitPath}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-white/25"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {isKannada ? KN_SUBJECT_UI.backToUnit : 'Back to Unit'}
            </Link>
            <span className="text-[#FFC93C] uppercase tracking-wider">
              {isKannada
                ? KN_SUBJECT_UI.hubTitle
                : pkg.pedagogyProfile.teachingApproachTitle}
            </span>
            {savingNotice && (
              <span className="text-[#7BD389]">
                · ✓ {savingNotice}
              </span>
            )}
          </div>

          <h1 className="sh-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
            {lessonDisplayTitle}
          </h1>
          {!isKannada && showKannada && pkg.titleKn && !isSameDisplayText(lessonDisplayTitle, pkg.titleKn) && (
            <p className="student-kn text-lg text-[#FFC93C]">{pkg.titleKn}</p>
          )}
          {student && !previewMode && (
            <p className="text-xs font-bold text-sky-100">
              {student.displayName} · {student.className || student.classId} ·{' '}
              {isKannada ? 'ಕೋಡ್: ' : 'Code: '}
              <span className="font-mono text-white">{student.resumeCode}</span>
            </p>
          )}
        </div>

        {progress && (
          <div className="flex flex-wrap items-center gap-4">
            {firstAttemptSummary.hasAttempts && (
              <div
                className="rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs"
                title={
                  isKannada
                    ? 'ಮರುಪ್ರಯತ್ನ ಕಲಿಕೆಗಾಗಿ ಮಾತ್ರ — ಒಟ್ಟು ಶೇಕಡಾವಾರಿನಲ್ಲಿ ಮೊದಲ ಪ್ರಯತ್ನದ ಅಂಕವನ್ನು ಮಾತ್ರ ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.'
                    : 'Only your 1st attempt counts in your Total Marks %. Retries are for practice.'
                }
              >
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
                  {isKannada ? 'ಒಟ್ಟು ಅಂಕ (ಮೊದಲ ಪ್ರಯತ್ನ)' : 'Total Marks (1st Try)'}
                </p>
                <p className="sh-display text-2xl font-extrabold text-white tabular-nums">
                  {firstAttemptSummary.firstAttemptPercent}%
                </p>
                <p className="text-[11px] font-bold text-sky-100 tabular-nums">
                  {firstAttemptSummary.earnedMarks} / {firstAttemptSummary.totalMarks}
                </p>
              </div>
            )}
            <ExplorerProgressRing
              percent={progress.overallPercent}
              label={isKannada ? 'ಪಾಠದ ಪ್ರಗತಿ' : 'Lesson progress'}
              size="sm"
            />
          </div>
        )}
      </section>

      {/* GUIDED LEARNING PATH LAUNCHER */}
      <section aria-label="Lesson learning stages" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="sh-display text-sm font-extrabold uppercase tracking-wider text-[#0B3C7D]">
            {isKannada ? KN_SUBJECT_UI.guidedPath : 'Your Guided Learning Path'}
          </p>
          <p className="text-xs font-bold text-[#5B6B85]">
            {isKannada
              ? KN_SUBJECT_UI.stepsCompleted(
                  stages.filter((s) => isStageCompleted(s.id)).length,
                  stages.length
                )
              : `${stages.filter((s) => isStageCompleted(s.id)).length} of ${stages.length} steps completed`}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {stages.map((st, idx) => {
            const unlocked = isStageUnlocked(st.id);
            const completed = isStageCompleted(st.id);
            const active = activeStage === st.id;

            return (
              <button
                key={st.id}
                type="button"
                disabled={!unlocked}
                onClick={() => selectStageAndScroll(st.id)}
                className={`flex min-h-[64px] items-center gap-3 rounded-[16px] border-2 p-3 text-left transition ${
                  active
                    ? 'border-[#0B3C7D] bg-white shadow-md ring-2 ring-[#FFC93C]'
                    : unlocked
                      ? 'border-[#D9E6F5] bg-white hover:-translate-y-0.5 hover:border-[#0B3C7D]'
                      : 'cursor-not-allowed border-[#E6EFF9] bg-white/60 opacity-60'
                }`}
              >
                <ExplorerTileBadge
                  label={idx + 1}
                  tone={STAGE_TONE_CYCLE[idx % STAGE_TONE_CYCLE.length]}
                  completed={completed}
                  locked={!unlocked}
                />
                <div className="min-w-0 flex-1">
                  <p className="sh-display truncate text-base font-extrabold text-[#0B3C7D]">
                    {st.label}
                  </p>
                  <p className="truncate text-xs font-bold text-[#5B6B85]">{st.subtitle}</p>
                </div>
              </button>
            );
          })}

          {/* Homework Tab (Teacher-assigned 5E Homework, Projects & Assignments) */}
          {showExtraTab && (
            <button
              type="button"
              onClick={() => selectStageAndScroll('extra_activities')}
              className={`flex min-h-[64px] items-center gap-3 rounded-[16px] border-2 p-3 text-left transition cursor-pointer ${
                activeStage === 'extra_activities'
                  ? 'border-[#0B3C7D] bg-[#FFF8E1] shadow-md ring-2 ring-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-[#F8FBFF] hover:-translate-y-0.5 hover:border-[#0B3C7D]'
              }`}
            >
              <ExplorerTileBadge
                label={stages.length + 1}
                tone="yellow"
                completed={
                  extraTeacherActivities.length > 0 &&
                  extraTeacherActivities.every((a) => Boolean(hwSubmissions[a.id]))
                }
                locked={false}
              />
              <div className="min-w-0 flex-1">
                <p className="sh-display truncate text-base font-extrabold text-[#0B3C7D]">
                  {isKannada ? KN_SUBJECT_UI.stageExtra : 'Homework'}
                </p>
                <p className="truncate text-xs font-bold text-[#5B6B85]">
                  {extraTeacherActivities.length > 0
                    ? isKannada
                      ? `${extraTeacherActivities.length} ಹೋಮ್‌ವರ್ಕ್ · ಸಲ್ಲಿಸಿ`
                      : `${extraTeacherActivities.length} Assigned · Solve & Submit`
                    : extraTeacherPkg
                      ? isKannada
                        ? `${extraTeacherPkg.interactiveGames.length} ಆಟಗಳು · ${extraTeacherPkg.lbaItems.length} ಎಲ್.ಬಿ.ಎ`
                        : `${extraTeacherPkg.interactiveGames.length} Games · ${extraTeacherPkg.lbaItems.length} LBA`
                      : isKannada
                        ? 'ಶಿಕ್ಷಕರು ನೀಡಿದ ಹೋಮ್‌ವರ್ಕ್'
                        : 'Teacher Assigned Homework'}
                </p>
              </div>
            </button>
          )}
        </div>
      </section>
        </>
      )}

      <div ref={stageContentRef} className="scroll-mt-20 -mb-2" />

      {/* STAGE 1: SCENE-BY-SCENE EXPLORER READER (AND CLASS 1 ENGLISH SELF LEARN & READ — SAME MODEL AS CLASS 1 KANNADA, NO BIG BOOK) */}
      {(activeStage === 'scenes' || (activeStage === 'self_read' && isClass1English)) && currentScene && progress && (
        hasAny5EGuide && activeStage !== 'self_read' ? (
          learnReadDisabledForStudent ? (
            <section className="sh-card space-y-3 border-2 border-[#D9E6F5] bg-[#F8FBFF] p-8 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#EEF5FF] text-[#0B3C7D]">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                5E Teaching Guide — Assigned Teacher Only
              </h3>
              <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
                This tab is locked for students and is available only to the teacher assigned to
                this class and subject. Start learning in Vocabulary Zone, Worksheets, Grammar
                Galaxy, and Games!
              </p>
              <button
                type="button"
                onClick={() =>
                  setActiveStage(
                    pkg.vocabulary.length > 0 ? 'vocabulary' : 'classroom_pack'
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {pkg.vocabulary.length > 0
                    ? 'Go to Vocabulary Zone'
                    : 'Go to Worksheets'}
                </span>
              </button>
            </section>
          ) : isAFarmLesson ? (
            <AFarmClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isFunWithPicturesLesson ? (
            <FunWithPicturesClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isFoodWeEatLesson ? (
            <FoodWeEatClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isFourSeasonsLesson ? (
            <FourSeasonsClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isAnandisRainbowLesson ? (
            <AnandisRainbowClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isCapSellerLesson ? (
            <CapSellerClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isPictureTimeLesson ? (
            <PictureTimeClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isGreetingsLesson ? (
            <GreetingsClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : isTwoLittleHandsLesson ? (
            <TwoLittleHandsClassroomModule
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          ) : (
            <Universal5EClassroomModule
              pkg={pkg}
              chapterLabel={`${(classSlug || 'Class 1').replace(/[-_]+/g, ' ').toUpperCase()} · ${(subjectSlug || 'ENGLISH').replace(/[-_]+/g, ' ').toUpperCase()} · ${inferredUnitTitle.toUpperCase()}`}
              enableBigBookTracing={isClass1English}
              onTeachingFocusChange={setTlhFocusMode}
              onContinueToVocabulary={handleContinueFrom5E}
              finishButtonLabel={getNextStageButtonLabel('scenes')}
            />
          )
        ) : (
        <div className="space-y-5">
          {lessonPoems.length > 0 && activeStage !== 'self_read' && (
            <FullPoemPlayerCard
              poems={lessonPoems}
              isKannada={isKannada}
              showKannadaSupport={showKannada}
              defaultExpanded
            />
          )}

          {/* Page-by-Page Scene Step Navigator */}
          <div className="sh-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              {displayedScenes.map((sc, idx) => {
                const done = progress.completedSceneIds.includes(sc.id);
                const unlocked =
                  unlockAllTabs ||
                  idx === 0 ||
                  progress.completedSceneIds.includes(displayedScenes[idx - 1].id);
                const isCur = idx === safeActiveSceneIndex;
                const displayNum = activeStage === 'self_read' ? idx + 1 : sc.sceneNumber;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => setActiveSceneIndex(idx)}
                    aria-label={`Scene ${displayNum} Page ${sc.sourcePage}`}
                    className={`sh-display flex min-w-[52px] flex-col items-center justify-center rounded-2xl border-2 px-2.5 py-1.5 leading-tight transition ${
                      isCur
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-4 ring-[#FFC93C]'
                        : done
                          ? 'border-[#7BD389] bg-[#7BD389] text-[#0B3C7D]'
                          : unlocked
                            ? 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                            : 'cursor-not-allowed border-[#E6EFF9] bg-[#F4F9FF] text-[#9EB1C9]'
                    }`}
                  >
                    <span className="text-sm font-extrabold">
                      {!unlocked ? <Lock className="h-3.5 w-3.5" /> : displayNum}
                    </span>
                    <span
                      className={`text-[10px] font-bold tabular-nums ${
                        isCur ? 'text-[#FFC93C]' : 'opacity-80'
                      }`}
                    >
                      {isKannada ? `ಪು.${sc.sourcePage}` : `p.${sc.sourcePage}`}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-right text-xs font-extrabold text-[#5B6B85] tabular-nums">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeActiveSceneIndex <= 0}
                  onClick={() => setActiveSceneIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{isKannada ? 'ಹಿಂದಿನ ಪುಟ' : 'Prev'}</span>
                </button>
                <button
                  type="button"
                  disabled={
                    safeActiveSceneIndex >= displayedScenes.length - 1 ||
                    (!unlockAllTabs &&
                      !progress.completedSceneIds.includes(currentScene.id))
                  }
                  onClick={() =>
                    setActiveSceneIndex((i) => Math.min(displayedScenes.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[#0B3C7D] bg-[#0B3C7D] px-2.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] disabled:opacity-40 cursor-pointer"
                >
                  <span>{isKannada ? 'ಮುಂದಿನ ಪುಟ' : 'Next'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div>
                <p>
                  {isKannada
                    ? `ಪುಟ ${currentScene.sceneNumber} / ${displayedScenes.length} · ಪಠ್ಯಪುಸ್ತಕ ಪು.${currentScene.sourcePage}`
                    : `Scene ${activeStage === 'self_read' ? safeActiveSceneIndex + 1 : currentScene.sceneNumber} of ${displayedScenes.length} · Page ${currentScene.sourcePage}`}
                </p>
                {activeStage !== 'self_read' && pkg.sourcePages.length > 0 && (
                  <p className="text-[11px] font-bold text-[#1B5FB0]">
                    {isKannada
                      ? `ಪಾಠದ ಎಲ್ಲಾ ಪುಟಗಳು: ${Math.min(...pkg.sourcePages)}–${Math.max(...pkg.sourcePages)}`
                      : `Textbook Pages ${Math.min(...pkg.sourcePages)}–${Math.max(...pkg.sourcePages)}`}
                  </p>
                )}
                {activeStage === 'self_read' && displayedScenes.length > 0 && (
                  <p className="text-[11px] font-bold text-[#1B5FB0]">
                    Main {pkg.lessonFormat === 'poem' ? 'Poem' : 'Story / Lesson'} Only
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Two-Zone Scene Story Explainer (Full-width clean reader inside Self Learn & Read) */}
          <div
            className={
              activeStage === 'self_read'
                ? 'space-y-5'
                : 'grid grid-cols-1 items-start gap-6 lg:grid-cols-12'
            }
          >
            {/* LEFT COLUMN: Story Text, Teacher Listen Bar, Simple Meaning & Support */}
            <div className={activeStage === 'self_read' ? 'space-y-5' : 'space-y-5 lg:col-span-7'}>
              <div className="sh-card space-y-5 bg-gradient-to-b from-white to-[#F7FBFF] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  <span>
                    {isKannada
                      ? `ದೃಶ್ಯ ${currentScene.sceneNumber} / ${displayedScenes.length} · ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${currentScene.sourcePage}`
                      : `Scene ${activeStage === 'self_read' ? safeActiveSceneIndex + 1 : currentScene.sceneNumber} of ${displayedScenes.length} · Textbook Page ${currentScene.sourcePage}`}
                  </span>
                  <span className="text-[#5B6B85] normal-case tracking-normal">
                    {progress.completedSceneIds.includes(currentScene.id)
                      ? isKannada
                        ? '★ ದೃಶ್ಯ ಪೂರ್ಣಗೊಂಡಿದೆ'
                        : '★ Scene Mastered'
                      : isKannada
                        ? 'ಓದಿ, ಕೇಳಿ ಮತ್ತು ಕೆಳಗೆ ಉತ್ತರಿಸಿ'
                        : 'Read, listen & check below'}
                  </span>
                </div>

                <div>
                  <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl">
                    {isKannada
                      ? toKannadaOnlyText(
                          currentScene.titleKn,
                          currentScene.title,
                          `ದೃಶ್ಯ ${currentScene.sceneNumber}`
                        )
                      : currentScene.title}
                  </h2>
                  {!isKannada &&
                    showKannada &&
                    currentScene.titleKn &&
                    !isSameDisplayText(currentScene.title, currentScene.titleKn) && (
                      <p className="student-kn mt-1 text-lg text-[#5B6B85]">{currentScene.titleKn}</p>
                    )}
                </div>

                {/* Preparatory / Warm-Up Activity at the Start of Scene 1 for Language Lessons (omitted in self-learning) */}
                {activeStage !== 'self_read' &&
                  currentScene.sceneNumber === 1 &&
                  (currentScene.preparatoryActivity ||
                    pkg.pedagogyProfile.pedagogyType === 'language') && (() => {
                    const prep = currentScene.preparatoryActivity;
                    const prepTitle = isKannada
                      ? prep?.titleKn || prep?.title || 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ'
                      : prep?.title || 'Warm-Up & Preparatory Activity';
                    const prepInstructions = isKannada
                      ? prep?.instructionsKn ||
                        prep?.instructions ||
                        'ಪಾಠವನ್ನು ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಬಲಭಾಗದ ಚಿತ್ರವನ್ನು ನೋಡಿ ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಮೌಖಿಕವಾಗಿ ಉತ್ತರಿಸಿ!'
                      : prep?.instructions ||
                        'Before we read the lesson, look at the scene picture on the right and try these quick warm-up steps!';
                    const prepPrompts = isKannada
                      ? prep?.promptsKn?.length
                        ? prep.promptsKn
                        : prep?.prompts || currentScene.interactiveActivity?.prompts || []
                      : prep?.prompts || currentScene.interactiveActivity?.prompts || [];
                    return (
                      <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFFBEB] p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-[#FFC93C] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                              {isKannada ? 'ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ' : 'Warm-Up · Start Here'}
                            </span>
                            <h3 className="sh-display text-base font-extrabold text-[#0B3C7D] sm:text-lg">
                              {prepTitle}
                            </h3>
                          </div>
                          <QuestionListenButton
                            text={`${prepTitle}. ${prepInstructions} ${prepPrompts.join('. ')}`}
                            textKn={
                              prep?.titleKn
                                ? `${prep.titleKn}. ${prep.instructionsKn || prepInstructions} ${(prep.promptsKn || prepPrompts).join('. ')}`
                                : undefined
                            }
                            preferKannada={isKannada}
                            compact
                            label={isKannada ? 'ಕೇಳಿ' : 'Listen'}
                          />
                        </div>
                        <p className="mt-2 text-sm font-bold leading-relaxed text-[#1D2B45]">
                          {prepInstructions}
                        </p>
                        {prepPrompts.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {prepPrompts.map((pr, pIdx) => {
                              const checkKey = `${pkg.id}-${currentScene.id}-${pIdx}`;
                              const done = Boolean(warmUpChecked[checkKey]);
                              return (
                                <button
                                  key={checkKey}
                                  type="button"
                                  onClick={() =>
                                    setWarmUpChecked((prev) => ({
                                      ...prev,
                                      [checkKey]: !prev[checkKey],
                                    }))
                                  }
                                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-extrabold transition ${
                                    done
                                      ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                                      : 'border-[#F59E0B]/40 bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                                  }`}
                                >
                                  <span
                                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                                      done
                                        ? 'bg-[#16A34A] text-white'
                                        : 'bg-[#FEF3C7] text-[#B45309]'
                                    }`}
                                  >
                                    {done ? '✓' : pIdx + 1}
                                  </span>
                                  <span>{pr}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                {/* Original Textbook Content */}
                <div className="rounded-2xl border border-[#D9E6F5] bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {activeStage === 'self_read'
                        ? `Page ${currentScene.sourcePage} · Learn & Read Line by Line`
                        : isKannada
                          ? `ಪಠ್ಯಪುಸ್ತಕದ ಪಾಠ · ಪುಟ ${currentScene.sourcePage}`
                          : `Original Textbook Story · Page ${currentScene.sourcePage}`}
                    </p>
                    <QuestionListenButton
                      text={currentScene.originalSourceText}
                      textKn={currentScene.kannadaSupport}
                      preferKannada={isKannada}
                      compact
                      label={isKannada ? 'ಕೇಳಿ' : 'Listen All'}
                    />
                  </div>
                  {activeStage === 'self_read' ? (
                    <div className="mt-3 space-y-2">
                      {currentScene.originalSourceText
                        .split(/\n+/)
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((line, lIdx) => (
                          <div
                            key={`${currentScene.id}-line-${lIdx}`}
                            className="flex items-start gap-3 rounded-xl border border-[#E6EFF9] bg-[#F8FBFF] px-3.5 py-2.5 transition hover:border-[#B9D5F7]"
                          >
                            <span className="sh-display mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EEF5FF] text-xs font-extrabold text-[#0B3C7D]">
                              {lIdx + 1}
                            </span>
                            <p className="min-w-0 flex-1 text-lg font-semibold leading-relaxed text-[#1D2B45]">
                              {line}
                            </p>
                            <QuestionListenButton
                              text={line}
                              preferKannada={isKannada}
                              compact
                              label="Hear"
                            />
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="mt-2.5 whitespace-pre-line text-lg font-semibold leading-relaxed text-[#1D2B45]">
                      {currentScene.originalSourceText}
                    </p>
                  )}
                </div>

                <VoiceReaderBar
                  textEn={
                    activeStage === 'self_read'
                      ? `${currentScene.title}. ${currentScene.originalSourceText}`
                      : `${currentScene.title}. ${currentScene.introduction} ${currentScene.originalSourceText} ${currentScene.simpleExplanation}`
                  }
                  textKn={currentScene.kannadaSupport || currentScene.introductionKn || currentScene.originalSourceText || ''}
                  label={
                    activeStage === 'self_read'
                      ? 'Listen to This Page'
                      : isKannada
                        ? 'ಈ ದೃಶ್ಯವನ್ನು ಕೇಳಿ'
                        : 'Listen to this Scene'
                  }
                  isKannada={isKannada}
                />
              </div>

              {/* Simple Explanation — Step-by-Step Meaning (omitted in Class 1 English Self Learn & Read) */}
              {activeStage !== 'self_read' && (
              <div className="sh-explain space-y-3 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#14532D]">
                    {isKannada
                      ? 'ಸರಳ ಕನ್ನಡದಲ್ಲಿ · ಹಂತ-ಹಂತದ ವಿವರಣೆ'
                      : 'In Simple English · Step-by-Step Meaning'}
                  </p>
                  <QuestionListenButton
                    text={`${currentScene.simpleExplanation}. ${currentScene.stepByStepExplanation.join(' ')}`}
                    textKn={currentScene.kannadaSupport}
                    preferKannada={isKannada}
                    compact
                  />
                </div>
                <p className="text-lg font-bold leading-relaxed text-[#0B3C7D]">
                  {currentScene.simpleExplanation}
                </p>
                {currentScene.stepByStepExplanation.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {currentScene.stepByStepExplanation.map((step, i) => {
                      const hasMultiBigBook = (currentScene.images?.length || 0) > 1;
                      const mappedSlide = mapStepToBigBookIndex(currentScene, i);
                      const isActiveStep = hasMultiBigBook && activeBigBookStep === mappedSlide;
                      const displayStep = step;
                      return (
                        <div
                          key={i}
                          onClick={
                            hasMultiBigBook ? () => setActiveBigBookStep(mappedSlide) : undefined
                          }
                          className={`flex items-start gap-3 rounded-xl border p-3 transition ${
                            hasMultiBigBook ? 'cursor-pointer' : ''
                          } ${
                            isActiveStep
                              ? 'border-[#0B3C7D] bg-[#EBF4FF]'
                              : 'border-[#E6EFF9] bg-[#F4F9FF] hover:border-[#B9D5F7]'
                          }`}
                        >
                          <span className="sh-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-sm font-extrabold text-[#0B3C7D]">
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold leading-relaxed text-[#1D2B45]">
                              {displayStep}
                            </p>
                          </div>
                          <QuestionListenButton
                            text={displayStep}
                            preferKannada={isKannada}
                            compact
                            label={isKannada ? 'ಕೇಳಿ' : 'Hear'}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              )}

              {/* Warm Yellow Kannada Support Box (always shown as scene meaning in Self Learn & Read) */}
              <KannadaSupportBox
                text={currentScene.kannadaSupport}
                showKannada={
                  !isKannada &&
                  (activeStage === 'self_read' || showKannada) &&
                  (activeStage === 'self_read'
                    ? Boolean(currentScene.kannadaSupport?.trim())
                    : !isSameDisplayText(currentScene.simpleExplanation, currentScene.kannadaSupport))
                }
                label={
                  activeStage === 'self_read'
                    ? 'Scene Meaning in Kannada · ಕನ್ನಡ ಅರ್ಥ'
                    : 'ಕನ್ನಡ ವಿವರಣೆ · Kannada Support'
                }
              />

              {/* Teacher-Added Note (omitted in self-learning) */}
              {activeStage !== 'self_read' && currentScene.teacherAddedNote && (
                <div className="sh-card border-2 border-[#FFC93C] bg-[#FFFDF5] p-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                    {isKannada ? 'ಶಿಕ್ಷಕರ ವಿಶೇಷ ಟಿಪ್ಪಣಿ' : 'Teacher’s Special Note'}
                  </p>
                  <p className="mt-1.5 text-base font-bold text-[#1D2B45]">
                    {currentScene.teacherAddedNote}
                  </p>
                </div>
              )}

              {/* Quick Hands-On Activity (omitted in self-learning) */}
              {activeStage !== 'self_read' && currentScene.interactiveActivity && (
                <div className="sh-card border border-[#B9D5F7] bg-[#F7FBFF] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {isKannada ? 'ಮೋಜಿನ ಚಟುವಟಿಕೆ ಮಾಡಿ ನೋಡಿ' : 'Try This Fun Activity'} ·{' '}
                      {currentScene.interactiveActivity.title}
                    </p>
                    <QuestionListenButton
                      text={
                        isSameDisplayText(
                          currentScene.interactiveActivity.title,
                          currentScene.interactiveActivity.instructions
                        )
                          ? currentScene.interactiveActivity.title
                          : `${currentScene.interactiveActivity.title}. ${currentScene.interactiveActivity.instructions}`
                      }
                      preferKannada={isKannada}
                      compact
                    />
                  </div>
                  {currentScene.interactiveActivity.instructions &&
                    !isSameDisplayText(
                      currentScene.interactiveActivity.title,
                      currentScene.interactiveActivity.instructions
                    ) && (
                      <p className="mt-1.5 text-base font-bold text-[#1D2B45]">
                        {currentScene.interactiveActivity.instructions}
                      </p>
                    )}
                  {currentScene.interactiveActivity.prompts?.length > 0 && (
                    <ul className="mt-2.5 space-y-1.5">
                      {currentScene.interactiveActivity.prompts.map((pr, idx) => (
                        <li key={idx} className="text-sm font-semibold text-[#0B3C7D]">
                          ★ {pr}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Picture Guide for Current Scene Only (hidden in Self Learn & Read) */}
            {activeStage !== 'self_read' && (
              <div className="lg:sticky lg:top-4 lg:col-span-5">
                <ScenePictureSeriesPanel
                  key={currentScene.id}
                  scene={currentScene}
                  totalScenes={pkg.scenes.length}
                  isKannada={isKannada}
                  pedagogyType={pkg.pedagogyProfile.pedagogyType}
                  keywords={sceneDifficultWords.map((w) => w.word)}
                  activeStepIndex={activeBigBookStep}
                  onSelectStep={setActiveBigBookStep}
                />
              </div>
            )}
          </div>

          {/* Interactive Picture Reading (no teacher prompt inside Self Learn & Read) */}
          {activePictureReadingScenes.length > 0 && (
            <InteractivePictureReader
              key={`${pkg.lessonId}-${currentScene?.id || activeSceneIndex}`}
              scenes={activePictureReadingScenes}
              isKannada={isKannada}
              showKannadaSupport={activeStage === 'self_read' ? true : showKannada}
              selfLearnMode={activeStage === 'self_read'}
            />
          )}

          {/* Teacher-Led Spoken English Conversation, Sing-Along Rhyme & Sight/New Words (omitted in self-learning) */}
          {activeStage !== 'self_read' && (
            <PictureTimeSpeakCard
              key={`speak-${currentScene?.id || activeSceneIndex}`}
              heading={currentScene.conversationHeading}
              headingKn={currentScene.conversationHeadingKn}
              prompts={currentScene.conversationPrompts}
              singAlongLines={currentScene.singAlongLines}
              sightWords={currentScene.sightWordsList}
              newWords={currentScene.newWordsList}
              isKannada={isKannada}
              showKannadaSupport={isKannada || showKannada}
            />
          )}

          <div className="space-y-5">
            {/* Tap-to-Hear Difficult Words matched to this Scene */}
            {sceneDifficultWords.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
                  <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                    {activeStage === 'self_read'
                      ? 'New Words on This Page'
                      : isKannada
                        ? 'ಪದವನ್ನು ಒತ್ತಿ ಕೇಳಿ ಮತ್ತು ಕಲಿಯಿರಿ'
                        : 'Tap a Word to Hear & Learn'}
                  </h3>
                  <span className="text-xs font-bold text-[#5B6B85]">
                    {activeStage === 'self_read'
                      ? `${sceneDifficultWords.length} new word${sceneDifficultWords.length === 1 ? '' : 's'} to learn here`
                      : isKannada
                        ? `ಈ ದೃಶ್ಯದ ${sceneDifficultWords.length} ಮುಖ್ಯ ಪದಗಳು`
                        : `${sceneDifficultWords.length} key words in this scene`}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {sceneDifficultWords.map((w) => {
                    const isSpeaking = speakingWordId === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => speakWordChip(w.id, w.word, w.meaning)}
                        className={`sh-word-chip min-h-[76px] p-3.5 text-left transition hover:-translate-y-0.5 ${
                          isSpeaking ? 'ring-2 ring-[#0B3C7D] bg-[#FFF8E1]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="sh-display text-base font-extrabold text-[#0B3C7D]">
                            {w.word}
                            {!isKannada && w.kannadaMeaning ? (
                              <span className="student-kn ml-1.5 text-sm font-bold text-[#8A5A00]">
                                ({w.kannadaMeaning.replace(/\s*\(([^)]+)\)/g, ' / $1').trim()})
                              </span>
                            ) : null}
                          </p>
                          <span
                            className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                              isSpeaking
                                ? 'bg-[#0B3C7D] text-[#FFC93C]'
                                : 'bg-[#EEF4FF] text-[#1B5FB0]'
                            }`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-[#1D2B45]">
                          {isKannada && isMostlyKannadaText(w.kannadaMeaning) && !isMostlyKannadaText(w.meaning)
                            ? w.kannadaMeaning
                            : w.meaning}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Scene Check Questions Block */}
            <section className="sh-card space-y-5 p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    {activeStage === 'self_read'
                      ? `Page ${currentScene.sourcePage} · Self-Check`
                      : isKannada
                        ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${currentScene.sourcePage} · ತಿಳುವಳಿಕೆ ಪರೀಕ್ಷೆ`
                        : `Page ${currentScene.sourcePage} · Classroom Check-In`}
                  </p>
                  <h3 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                    {isKannada
                      ? `ನಿಮ್ಮ ತಿಳುವಳಿಕೆ ಪರೀಕ್ಷಿಸಿ (${currentScene.questions.length} ಪ್ರಶ್ನೆಗಳು)`
                      : `Check Your Understanding (${currentScene.questions.length} Questions)`}
                  </h3>
                  <p className="text-sm font-semibold text-[#5B6B85]">
                    {isKannada
                      ? `ಮುಂದಿನ ದೃಶ್ಯ ತೆರೆಯಲು ಕನಿಷ್ಠ ${pkg.stageConfig.masteryThresholdPercent || 80}% ಅಂಕ ಪಡೆಯಿರಿ.`
                      : `Score at least ${pkg.stageConfig.masteryThresholdPercent || 80}% to unlock the next scene.`}
                  </p>
                </div>
                <span className="sh-display rounded-xl bg-[#F4F9FF] px-3.5 py-1.5 text-sm font-extrabold text-[#0B3C7D] tabular-nums">
                  {
                    currentScene.questions.filter((q) => {
                      if (q.format === 'match_following') {
                        return Object.keys(sceneMatchDraft[q.id] || {}).length > 0;
                      }
                      if (q.format === 'drag_and_drop') {
                        return Object.keys(sceneDragDraft[q.id] || {}).length > 0;
                      }
                      return Boolean((sceneAnswersDraft[q.id] || '').trim());
                    }).length
                  }{' '}
                  / {currentScene.questions.length}{' '}
                  {isKannada ? 'ಉತ್ತರಿಸಲಾಗಿದೆ' : 'answered'}
                </span>
              </div>

              <div className="space-y-4">
                {currentScene.questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="space-y-3 border-t border-dashed border-[#D9E6F5] pt-4 first:border-t-0 first:pt-0"
                  >
                    <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                      <span className="sh-display grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-base font-extrabold text-[#0B3C7D]">
                        {qIdx + 1}
                      </span>
                      <QuestionListenButton
                        text={`${q.prompt}${q.instructions ? ` ${q.instructions}` : ''}`}
                        textKn={q.promptKn}
                        preferKannada={isKannada}
                        compact
                      />
                      <div className="min-w-0 flex-1">
                        {(() => {
                          const primaryPrompt =
                            isKannada && isMostlyKannadaText(q.promptKn) && !isMostlyKannadaText(q.prompt)
                              ? q.promptKn!
                              : q.prompt;
                          return (
                            <>
                              <p className="text-lg font-extrabold text-[#1D2B45]">{primaryPrompt}</p>
                              {!isKannada &&
                                showKannada &&
                                q.promptKn &&
                                !isSameDisplayText(primaryPrompt, q.promptKn) && (
                                  <p className="student-kn mt-0.5 text-sm text-[#8A5A00]">
                                    {q.promptKn}
                                  </p>
                                )}
                              {q.instructions && !isSameDisplayText(primaryPrompt, q.instructions) && (
                                <p className="mt-0.5 text-xs font-bold text-[#5B6B85]">
                                  {q.instructions}
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {q.format === 'match_following' && q.matchPairs?.length ? (
                      <div className="space-y-2 pl-11">
                        {q.matchPairs.map((pair) => (
                          <div
                            key={pair.left}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-3"
                          >
                            <span className="text-sm font-bold text-[#1D2B45]">{pair.left}</span>
                            <select
                              value={sceneMatchDraft[q.id]?.[pair.left] || ''}
                              onChange={(e) =>
                                setSceneMatchDraft((prev) => ({
                                  ...prev,
                                  [q.id]: { ...(prev[q.id] || {}), [pair.left]: e.target.value },
                                }))
                              }
                              className="rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-1.5 text-sm font-bold text-[#1D2B45]"
                            >
                              <option value="">{isKannada ? 'ಜೋಡಿ ಆರಿಸಿ...' : 'Select match...'}</option>
                              {shuffleStringList(
                                q.matchPairs!.map((opt) => opt.right),
                                `scene-match-${q.id}`
                              ).map((rightVal) => (
                                <option key={rightVal} value={rightVal}>
                                  {rightVal}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    ) : q.format === 'drag_and_drop' &&
                      q.dragDropItems?.length &&
                      q.dragDropCategories?.length ? (
                      <div className="space-y-2 pl-11">
                        {q.dragDropItems.map((item) => (
                          <div
                            key={item.item}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-3"
                          >
                            <span className="text-sm font-bold text-[#1D2B45]">{item.item}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {q.dragDropCategories!.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() =>
                                    setSceneDragDraft((prev) => ({
                                      ...prev,
                                      [q.id]: { ...(prev[q.id] || {}), [item.item]: cat },
                                    }))
                                  }
                                  className={`rounded-xl border-2 px-3 py-1 text-xs font-extrabold transition ${
                                    sceneDragDraft[q.id]?.[item.item] === cat
                                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : q.options && q.options.length > 0 ? (
                      <div className="grid grid-cols-1 gap-2.5 pl-0 sm:grid-cols-2 sm:pl-11">
                        {q.options.map((opt) => {
                          const picked = sceneAnswersDraft[q.id] === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setSceneAnswersDraft((prev) => ({ ...prev, [q.id]: opt }))
                              }
                              className={`rounded-[14px] border-2 px-4 py-3 text-left text-base font-bold transition ${
                                picked
                                  ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D]'
                                  : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-2 pl-0 sm:pl-11">
                        <input
                          type="text"
                          value={sceneAnswersDraft[q.id] || ''}
                          onChange={(e) =>
                            setSceneAnswersDraft((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder={isKannada ? 'ನಿಮ್ಮ ಉತ್ತರ ಬರೆಯಿರಿ...' : 'Type your answer...'}
                          className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-3 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                        />
                        <VoiceTypingButton
                          currentValue={sceneAnswersDraft[q.id] || ''}
                          onChange={(nextVal) =>
                            setSceneAnswersDraft((prev) => ({ ...prev, [q.id]: nextVal }))
                          }
                          defaultLang={isKannada ? 'kn-IN' : 'en-IN'}
                          isKannada={isKannada}
                          compact
                        />
                      </div>
                    )}

                    {sceneQuestionFeedback[q.id] && (
                      <div
                        className={`ml-0 sm:ml-11 rounded-2xl border-2 p-3 text-xs font-bold ${
                          sceneQuestionFeedback[q.id].isRight
                            ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                            : 'border-[#FDBA74] bg-[#FFF8E1] text-[#7A2410]'
                        }`}
                      >
                        {sceneQuestionFeedback[q.id].isRight ? (
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 font-extrabold text-[#14532D]">
                              <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
                              <span>{isKannada ? 'ಸರಿಯಾದ ಉತ್ತರ!' : 'Correct!'}</span>
                            </p>
                            {q.explanation && (
                              <p className="text-[#1D2B45]">{q.explanation}</p>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <p className="flex items-center gap-1.5 font-extrabold text-[#B45309]">
                              <XCircle className="h-4 w-4 text-[#E4572E]" />
                              <span>
                                {isKannada
                                  ? 'ತಪ್ಪು ಉತ್ತರ — ಕೆಳಗಿನ ಸುಳಿವು ಮತ್ತು ಸರಿಯಾದ ಉತ್ತರ ನೋಡಿ ಸರಿಪಡಿಸಿ:'
                                  : 'Not quite — check the hint & correct answer below:'}
                              </span>
                            </p>
                            {q.explanation && (
                              <p className="flex items-start gap-1.5 text-[#1D2B45]">
                                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                                <span>
                                  <span className="font-extrabold">
                                    {isKannada ? 'ಸುಳಿವು: ' : 'Hint: '}
                                  </span>
                                  {q.explanation}
                                </span>
                              </p>
                            )}
                            {(() => {
                              const rightAnsText =
                                q.format === 'match_following' && q.matchPairs?.length
                                  ? q.matchPairs.map((p) => `${p.left} → ${p.right}`).join(' | ')
                                  : q.format === 'drag_and_drop' && q.dragDropItems?.length
                                    ? q.dragDropItems.map((d) => `${d.item} → ${d.category}`).join(' | ')
                                    : q.correctAnswer;
                              return rightAnsText ? (
                                <p className="rounded-xl bg-white/90 px-2.5 py-1.5 font-extrabold text-[#14532D]">
                                  {isKannada ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                                  {rightAnsText}
                                </p>
                              ) : null;
                            })()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {sceneFeedback && (
                <div
                  className={`rounded-2xl p-4 font-bold ${
                    sceneFeedback.passed
                      ? 'bg-[#E3F6E7] text-[#14532D]'
                      : 'bg-[#FDE4DC] text-[#7A2410]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-base font-extrabold">
                    <div className="flex items-center gap-2">
                      {sceneFeedback.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-[#2E9E4A]" />
                      ) : (
                        <XCircle className="h-5 w-5 text-[#E4572E]" />
                      )}
                      <span>
                        {isKannada
                          ? `ಈಗಿನ ಪರಿಶೀಲನೆ: ${sceneFeedback.scorePercent}% (ಅಗತ್ಯ: ${sceneFeedback.threshold}%)`
                          : `Current Check: ${sceneFeedback.scorePercent}% (Required: ${sceneFeedback.threshold}%)`}
                      </span>
                    </div>
                    <span className="rounded-xl bg-white/80 px-3 py-1 text-xs font-extrabold text-[#0B3C7D]">
                      {isKannada
                        ? `ಒಟ್ಟು ಅಂಕಕ್ಕೆ ಮೊದಲ ಪ್ರಯತ್ನ: ${sceneFeedback.firstAttemptScorePercent}%`
                        : `Official 1st-Attempt Marks: ${sceneFeedback.firstAttemptScorePercent}%`}
                    </span>
                  </div>
                  {sceneFeedback.passed ? (
                    <p className="mt-1 text-sm">
                      {sceneFeedback.attempts > 1 &&
                      sceneFeedback.firstAttemptScorePercent !== sceneFeedback.scorePercent
                        ? isKannada
                          ? `ಭೇಷ್! ಮರುಪ್ರಯತ್ನದಿಂದ ದೃಶ್ಯ ಪೂರ್ಣಗೊಂಡಿದೆ. ಒಟ್ಟು ಶೇಕಡಾವಾರಿನಲ್ಲಿ ನಿಮ್ಮ ಮೊದಲ ಪ್ರಯತ್ನದ ಅಂಕ (${sceneFeedback.firstAttemptScorePercent}%) ಪರಿಗಣಿಸಲಾಗಿದೆ.`
                          : `Well done! Practice retry unlocked the next step. Your 1st-attempt marks (${sceneFeedback.firstAttemptScorePercent}%) are kept in your total percentage.`
                        : isKannada
                          ? 'ಭೇಷ್! ಈ ದೃಶ್ಯವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿ ಮುಂದಿನ ಹಂತವನ್ನು ತೆರೆದಿದ್ದೀರಿ.'
                          : 'Well done! You mastered this scene and unlocked the next step.'}
                    </p>
                  ) : (
                    <div className="mt-1 space-y-1 text-sm">
                      <p>
                        {isKannada
                          ? `ನಿಮ್ಮ ಮೊದಲ ಪ್ರಯತ್ನದ ಅಂಕ (${sceneFeedback.firstAttemptScorePercent}%) ದಾಖಲಾಗಿದೆ. ಮೇಲಿನ ಸುಳಿವು ಮತ್ತು ಸರಿಯಾದ ಉತ್ತರ ನೋಡಿ, ಸರಿ ಉತ್ತರ ಹಾಕಿ ಮರುಪರಿಶೀಲಿಸಿ!`
                          : `Your 1st-attempt score (${sceneFeedback.firstAttemptScorePercent}%) is recorded. Review the hints & answers above, update your answers, and check again to unlock the next scene!`}
                      </p>
                      {sceneFeedback.missedConcepts.length > 0 && (
                        <p className="font-extrabold">
                          {isKannada ? 'ಪುನರವಲೋಕಿಸಬೇಕಾದ ವಿಷಯಗಳು: ' : 'Concepts to review: '}
                          {sceneFeedback.missedConcepts.join(', ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Step Nav Row (Canva .step-nav) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={activeSceneIndex === 0}
                  onClick={() => setActiveSceneIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-45"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isKannada ? 'ಹಿಂದಿನ ದೃಶ್ಯ' : 'Previous Scene'}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCheckSceneQuestions()}
                    className="rounded-[14px] bg-[#0B3C7D] px-6 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#093268]"
                  >
                    {isKannada ? 'ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : 'Check Answers'}
                  </button>

                  {(sceneFeedback?.passed ||
                    unlockAllTabs ||
                    progress.completedSceneIds.includes(currentScene.id)) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (safeActiveSceneIndex + 1 < displayedScenes.length) {
                          setActiveSceneIndex(safeActiveSceneIndex + 1);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        } else {
                          setActiveStage(
                            getNextStageAfter(activeStage === 'self_read' ? 'self_read' : 'scenes')
                          );
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#ffd562]"
                    >
                      <span>
                        {safeActiveSceneIndex + 1 < displayedScenes.length
                          ? isKannada
                            ? `ಮುಂದಿನದು: ದೃಶ್ಯ ${safeActiveSceneIndex + 2}`
                            : `Next: Scene ${safeActiveSceneIndex + 2}`
                          : getNextStageButtonLabel(
                              activeStage === 'self_read' ? 'self_read' : 'scenes'
                            )}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
        )
      )}

      {/* POET INTRODUCTION STAGE (LANGUAGE POEMS WITH IDENTIFIED POET ONLY) */}
      {activeStage === 'poet_intro' && poetInfo && progress && (
        <div className="space-y-4">
          <PoetIntroductionPanel
            poet={poetInfo}
            poemTitleEn={pkg.titleEn}
            poemTitleKn={pkg.titleKn}
            isKannada={isKannada}
            completed={Boolean(progress.poetIntroCompleted)}
            onMarkCompleted={handleMarkPoetCompleted}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => goToStage(getNextStageAfter('poet_intro'))}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
            >
              <span>{getNextStageButtonLabel('poet_intro')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: VOCABULARY ZONE — Full-Lesson Sight Words, New Words, Meanings & Simple Sentences (No Embedded Quizzes) */}
      {activeStage === 'vocabulary' && progress && (() => {
        const handleCompleteVocabulary = async () => {
          const allIds = pkg.vocabulary.map((v) => v.id);
          await persistProgress(
            {
              ...progress,
              vocabularyCompletedIds: Array.from(new Set([...progress.vocabularyCompletedIds, ...allIds])),
              vocabularyCompleted: true,
              currentStage: getNextStageAfter('vocabulary'),
              lastCompletedActivity: 'Reviewed Vocabulary Zone',
            },
            isKannada ? 'ಪದಗಳ ವಲಯ ಪೂರ್ಣಗೊಂಡಿದೆ!' : 'Vocabulary Zone complete!'
          );
          goToStage(getNextStageAfter('vocabulary'));
        };

        if (isTwoLittleHandsLesson) {
          return (
            <VocabularyZoneModule
              chapter={TWO_LITTLE_HANDS_VOCAB_CHAPTER}
              defaultTeacherMode={canUseTeacherClassroom}
              nextStageLabel={getNextStageButtonLabel('vocabulary')}
              onContinueNextStage={() => void handleCompleteVocabulary()}
            />
          );
        }
        const sightWordMap = new Map<
          string,
          { word: string; meaningEn?: string; meaningKn?: string; sentenceEn?: string }
        >();
        const newWordExtraMap = new Map<
          string,
          { word: string; meaningEn?: string; meaningKn?: string; sentenceEn?: string }
        >();
        for (const sc of pkg.scenes) {
          for (const sw of sc.sightWordsList || []) {
            const key = sw.word.trim().toLowerCase();
            if (key && !sightWordMap.has(key)) sightWordMap.set(key, sw);
          }
          for (const nw of sc.newWordsList || []) {
            const key = nw.word.trim().toLowerCase();
            if (key && !newWordExtraMap.has(key)) newWordExtraMap.set(key, nw);
          }
        }
        const sightWordsAll = Array.from(sightWordMap.values());
        const existingVocabKeys = new Set(pkg.vocabulary.map((v) => v.word.trim().toLowerCase()));
        const extraNewWords = Array.from(newWordExtraMap.values()).filter(
          (w) => !existingVocabKeys.has(w.word.trim().toLowerCase())
        );

        const buildSimpleSentence = (word: string, existing?: string, meaning?: string) => {
          const cleaned = (existing || '').trim();
          if (cleaned && cleaned.length >= 6) return cleaned;
          if (isKannada) {
            return `ನಾನು "${word}" ಪದವನ್ನು ಸರಿಯಾಗಿ ಓದುತ್ತೇನೆ ಮತ್ತು ಬಳಸುತ್ತೇನೆ.`;
          }
          if (meaning && /action|do|move/i.test(meaning)) {
            return `I can ${word.toLowerCase()} every day in class.`;
          }
          return `Look at the word "${word}". I can read and use "${word.toLowerCase()}" in a sentence!`;
        };

        const totalWordCount = sightWordsAll.length + pkg.vocabulary.length + extraNewWords.length;

        return (
          <div className="space-y-5">
            <div className="sh-card flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
              <div>
                <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                  {isKannada ? 'ಹೊಸ ಪದಗಳ ವಲಯ' : 'Vocabulary Zone'}
                </span>
                <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                  {isKannada
                    ? 'ಪಾಠದ ಎಲ್ಲಾ ದೃಷ್ಟಿ ಪದಗಳು, ಹೊಸ ಪದಗಳು, ಅರ್ಥ ಮತ್ತು ಸರಳ ವಾಕ್ಯಗಳು'
                    : 'Sight Words, New Words, Meanings & Simple Sentences'}
                </h2>
                <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
                  {isKannada
                    ? 'ಪ್ರತಿ ಪದವನ್ನು ಓದಿ, ಅರ್ಥ ತಿಳಿದು, ಸರಳ ವಾಕ್ಯವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ ಅಭ್ಯಾಸ ಮಾಡಿ.'
                    : 'Read each word aloud, understand its meaning, and practice saying the simple sentence with your teacher.'}
                </p>
              </div>
              <span className="sh-display rounded-xl bg-[#E3F6E7] px-3.5 py-1.5 text-base font-extrabold text-[#14532D] tabular-nums">
                {totalWordCount} {isKannada ? 'ಪದಗಳು' : 'Words'}
              </span>
            </div>

            {/* SIGHT WORDS SECTION */}
            {sightWordsAll.length > 0 && (
              <section className="sh-card space-y-3 border-2 border-[#F5CFE0] bg-[#FFF8FB] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B0286B]">
                      {isKannada ? 'ದೃಷ್ಟಿ ಪದಗಳು · Sight Words' : 'Sight Words · Read at a Glance'}
                    </p>
                    <h3 className="sh-display text-xl font-extrabold text-[#B0286B]">
                      {isKannada
                        ? 'ತಕ್ಷಣ ಓದಬೇಕಾದ ಪದಗಳು ಮತ್ತು ಸರಳ ವಾಕ್ಯಗಳು'
                        : 'Common Sight Words & Simple Sentences'}
                    </h3>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#B0286B] border border-[#F5CFE0]">
                    {sightWordsAll.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {sightWordsAll.map((sw, i) => {
                    const simpleSentence = buildSimpleSentence(sw.word, sw.sentenceEn, sw.meaningEn);
                    return (
                      <div
                        key={`sw-${sw.word}`}
                        className="rounded-2xl border border-[#F5CFE0] bg-white p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#FCE7F3] text-xs font-black text-[#B0286B]">
                              {i + 1}
                            </span>
                            <div>
                              <h4 className="sh-display text-2xl font-black text-[#B0286B]">
                                {sw.word}
                                {!isKannada && sw.meaningKn && (
                                  <span className="student-kn ml-2 text-lg font-bold text-[#8A5A00]">
                                    ({sw.meaningKn})
                                  </span>
                                )}
                              </h4>
                              <p className="text-sm font-bold text-[#1D2B45]">
                                {isKannada ? sw.meaningKn || sw.meaningEn : sw.meaningEn || sw.meaningKn}
                              </p>
                            </div>
                          </div>
                          <VoiceReaderBar
                            textEn={`${sw.word}. ${sw.meaningEn || ''}. ${simpleSentence}`}
                            textKn={`${sw.word}. ${sw.meaningKn || ''}`}
                            label={isKannada ? 'ಕೇಳಿ' : 'Hear Word'}
                            isKannada={isKannada}
                            compact
                          />
                        </div>
                        <div className="rounded-xl bg-[#FFF0F6] px-4 py-2.5 text-sm font-bold text-[#7A184A]">
                          <span className="uppercase text-[11px] font-extrabold tracking-wide mr-1.5 opacity-80">
                            {isKannada ? 'ಸರಳ ವಾಕ್ಯ:' : 'Simple Sentence:'}
                          </span>
                          “{simpleSentence}”
                        </div>
                        {sw.word.trim().toLowerCase() === 'these' && (
                          <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-[#86EFAC] bg-[#F0FDF4] p-3">
                            <span className="text-2xl" aria-hidden="true">👉</span>
                            <img
                              src={imgFwpSightMarigolds}
                              alt="Many marigolds near you"
                              className="h-20 w-20 shrink-0 rounded-xl border border-[#86EFAC] bg-white object-contain"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#15803D]">
                                {isKannada ? 'ಹತ್ತಿರ · ಅನೇಕ → THESE' : 'Near · Many → THESE'}
                              </p>
                              <p className="text-xs font-bold text-[#0B3C7D]">
                                {isKannada
                                  ? 'ಹತ್ತಿರದಲ್ಲಿ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವಸ್ತುಗಳು ಇದ್ದಾಗ "these" ಬಳಸುತ್ತೇವೆ.'
                                  : 'We use "these" for MORE than one thing near us.'}
                              </p>
                            </div>
                          </div>
                        )}
                        {sw.word.trim().toLowerCase() === 'those' && (
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-2xl shrink-0" aria-hidden="true">👉</span>
                              <span className="text-xs font-black tracking-widest text-[#92400E] shrink-0">····→</span>
                              <div className="min-w-0">
                                <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#92400E]">
                                  {isKannada ? 'ದೂರ · ಅನೇಕ → THOSE' : 'Far · Many → THOSE'}
                                </p>
                                <p className="text-xs font-bold text-[#0B3C7D]">
                                  {isKannada
                                    ? 'ದೂರದಲ್ಲಿ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವಸ್ತುಗಳು ಇದ್ದಾಗ "those" ಬಳಸುತ್ತೇವೆ.'
                                    : 'We use "those" for MORE than one thing far away.'}
                                </p>
                              </div>
                            </div>
                            <img
                              src={imgFwpSightOranges}
                              alt="Many oranges far away"
                              className="h-14 w-14 shrink-0 rounded-xl border border-[#FCD34D] bg-white object-contain opacity-90"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* NEW WORDS SECTION — One Below Another */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                  {isKannada
                    ? 'ಹೊಸ ಪದಗಳು, ಅರ್ಥ ಮತ್ತು ಸರಳ ವಾಕ್ಯಗಳು'
                    : 'New Words, Meanings & Simple Sentences'}
                </h3>
                <span className="text-xs font-extrabold text-[#5B6B85]">
                  {pkg.vocabulary.length + extraNewWords.length} {isKannada ? 'ಹೊಸ ಪದಗಳು' : 'new words'}
                </span>
              </div>

              {pkg.vocabulary.map((item, idx) => {
                const simpleSentence = buildSimpleSentence(
                  item.word,
                  item.exampleFromSource,
                  item.meaning
                );
                const hasRealVocabImg = Boolean(
                  item.imageUrl && isStrictLessonVocabImage(item.imageUrl, pkg)
                );
                return (
                  <div
                    key={item.id}
                    id={`vocab-card-${item.id}`}
                    className="sh-card space-y-3 border border-[#D9E6F5] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <ExplorerTileBadge
                          label={idx + 1}
                          tone="sky"
                          completed={progress.vocabularyCompleted}
                        />
                        {!hasRealVocabImg && (
                          <PictureBadge
                            textHint={`${item.word} ${item.kannadaMeaning || ''} ${item.meaning || ''}`}
                            size="lg"
                          />
                        )}
                        <div>
                          <h4 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                            {item.word}
                            {!isKannada && item.kannadaMeaning ? (
                              <span className="student-kn ml-2 text-lg font-bold text-[#8A5A00]">
                                ({item.kannadaMeaning.replace(/\s*\(([^)]+)\)/g, ' / $1').trim()})
                              </span>
                            ) : null}
                          </h4>
                          {item.pronunciation && (
                            <p className="text-xs font-bold text-[#5B6B85]">
                              {isKannada ? 'ಉಚ್ಚಾರಣೆ: ' : 'Pronunciation: '}
                              {item.pronunciation}
                            </p>
                          )}
                        </div>
                      </div>
                      <VoiceReaderBar
                        textEn={`${item.word}. ${item.meaning}. ${simpleSentence}`}
                        textKn={`${item.word}. ${item.kannadaMeaning || item.meaning}`}
                        label={isKannada ? 'ಪದ ಮತ್ತು ವಾಕ್ಯ ಕೇಳಿ' : 'Hear Word & Sentence'}
                        isKannada={isKannada}
                        compact
                      />
                    </div>

                    {hasRealVocabImg && item.imageUrl && (
                      <div className="flex justify-center rounded-2xl border border-[#D9E6F5] bg-[#FAFCFF] p-3">
                        <SafeImage
                          src={item.imageUrl}
                          alt={item.word}
                          className="mx-auto max-h-48 w-full max-w-[240px] rounded-xl object-contain"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <p className="text-base font-bold text-[#1D2B45]">
                        <span className="mr-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                          {isKannada ? 'ಅರ್ಥ:' : 'Meaning:'}
                        </span>
                        {isKannada && isMostlyKannadaText(item.kannadaMeaning) && !isMostlyKannadaText(item.meaning)
                          ? item.kannadaMeaning
                          : item.meaning}
                      </p>
                      <KannadaSupportBox
                        text={item.kannadaMeaning}
                        showKannada={
                          !isKannada &&
                          showKannada &&
                          !isSameDisplayText(item.meaning, item.kannadaMeaning)
                        }
                        label="ಕನ್ನಡ ಅರ್ಥ"
                      />
                    </div>

                    <div className="rounded-xl border border-[#B9D5F7] bg-[#F4F9FF] px-4 py-3 text-sm sm:text-base font-bold text-[#0B3C7D]">
                      <span className="mr-1.5 text-xs font-extrabold uppercase tracking-wider text-[#14532D]">
                        {isKannada ? 'ಸರಳ ವಾಕ್ಯ:' : 'Simple Sentence:'}
                      </span>
                      “{simpleSentence}”
                    </div>
                  </div>
                );
              })}

              {extraNewWords.map((nw, extraIdx) => {
                const simpleSentence = buildSimpleSentence(nw.word, nw.sentenceEn, nw.meaningEn);
                return (
                  <div
                    key={`nw-extra-${nw.word}`}
                    className="sh-card space-y-3 border border-[#D9E6F5] bg-white p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <ExplorerTileBadge
                          label={pkg.vocabulary.length + extraIdx + 1}
                          tone="green"
                          completed={progress.vocabularyCompleted}
                        />
                        <div>
                          <h4 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                            {nw.word}
                            {!isKannada && nw.meaningKn ? (
                              <span className="student-kn ml-2 text-lg font-bold text-[#8A5A00]">
                                ({nw.meaningKn})
                              </span>
                            ) : null}
                          </h4>
                        </div>
                      </div>
                      <VoiceReaderBar
                        textEn={`${nw.word}. ${nw.meaningEn || ''}. ${simpleSentence}`}
                        textKn={`${nw.word}. ${nw.meaningKn || ''}`}
                        label={isKannada ? 'ಪದ ಮತ್ತು ವಾಕ್ಯ ಕೇಳಿ' : 'Hear Word & Sentence'}
                        isKannada={isKannada}
                        compact
                      />
                    </div>

                    <p className="text-base font-bold text-[#1D2B45]">
                      <span className="mr-1.5 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        {isKannada ? 'ಅರ್ಥ:' : 'Meaning:'}
                      </span>
                      {isKannada ? nw.meaningKn || nw.meaningEn : nw.meaningEn || nw.meaningKn}
                    </p>

                    <div className="rounded-xl border border-[#B9D5F7] bg-[#F4F9FF] px-4 py-3 text-sm sm:text-base font-bold text-[#0B3C7D]">
                      <span className="mr-1.5 text-xs font-extrabold uppercase tracking-wider text-[#14532D]">
                        {isKannada ? 'ಸರಳ ವಾಕ್ಯ:' : 'Simple Sentence:'}
                      </span>
                      “{simpleSentence}”
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Clean Continue Bar (No Quiz Blocker!) */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#B9D5F7] bg-[#F4F9FF] p-4">
              <p className="text-sm font-bold text-[#0B3C7D]">
                {isKannada
                  ? 'ಎಲ್ಲಾ ದೃಷ್ಟಿ ಪದಗಳು, ಹೊಸ ಪದಗಳು, ಅರ್ಥ ಮತ್ತು ಸರಳ ವಾಕ್ಯಗಳನ್ನು ಓದಿದ ನಂತರ ಮುಂದುವರಿಯಿರಿ.'
                  : 'Once you have read all sight words, new words, meanings, and sentences aloud, continue to the next step!'}
              </p>
              <button
                type="button"
                onClick={() => void handleCompleteVocabulary()}
                className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] cursor-pointer"
              >
                <span>{getNextStageButtonLabel('vocabulary')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* CLASSROOM PACK: 5 PRINTABLE & INTERACTIVE WORKSHEETS, DICTIONARY, SHEET & PROJECT */}
      {activeStage === 'classroom_pack' && progress && (() => {
        const nextId = getNextStageAfter('classroom_pack');
        return (
          <ClassroomPackPanel
            pkg={pkg}
            isKannada={isKannada}
            defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
            defaultStudentName={student?.displayName || ''}
            nextStageLabel={getNextStageButtonLabel('classroom_pack')}
            nextStageUnlocked={isStageUnlocked(nextId) || unlockAllTabs}
            onContinueNextStage={() => goToStage(nextId)}
          />
        );
      })()}

      {/* STAGE 3: GRAMMAR GALAXY (LANGUAGE SUBJECTS) */}
      {activeStage === 'grammar' &&
        pkg.pedagogyProfile.pedagogyType === 'language' &&
        progress &&
        hasDedicatedGrammarGalaxy && (
          <GrammarGalaxyModule
            studentKey={`${student?.id || pkg.lessonId}_${pkg.sourceDocumentId || pkg.lessonId}`}
            completedIds={progress.grammarCompletedIds || []}
            isKannada={isKannada}
            showKannada={showKannada}
            unlockAllTabs={unlockAllTabs}
            topics={activeGrammarTopics}
            lessonTitle={pkg.titleEn}
            nextStageLabel={getNextStageButtonLabel('grammar')}
            onSaveTopicCompleted={async (_topicId, topicName, allDone, nextIds) => {
              if (allDone) triggerCelebration();
              await persistProgress(
                {
                  ...progress,
                  grammarCompletedIds: nextIds,
                  grammarCompleted: allDone,
                  currentStage: allDone ? getNextStageAfter('grammar') : 'grammar',
                  lastCompletedActivity: `Completed Grammar: ${topicName}`,
                },
                isKannada ? 'ವ್ಯಾಕರಣ ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ!' : 'Grammar progress saved!'
              );
            }}
            onContinueNextStage={() => goToStage(getNextStageAfter('grammar'))}
          />
        )}

      {activeStage === 'grammar' &&
        pkg.pedagogyProfile.pedagogyType === 'language' &&
        progress &&
        !hasDedicatedGrammarGalaxy && (
          <div className="space-y-4">
            <div className="sh-card flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
              <div>
                <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                  {isKannada ? 'ವ್ಯಾಕರಣ ವಲಯ' : 'Grammar Galaxy'}
                </span>
                <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                  {isKannada ? 'ಹಂತ-ಹಂತದ ವ್ಯಾಕರಣ ಅಭ್ಯಾಸ' : 'Step-by-Step Grammar Levels'}
                </h2>
              </div>
              <span className="sh-display rounded-xl bg-[#E3F6E7] px-3.5 py-1.5 text-base font-extrabold text-[#14532D]">
                {progress.grammarCompletedIds.length} / {pkg.grammarTopics.length}{' '}
                {isKannada ? 'ಹಂತಗಳು ಪೂರ್ಣ' : 'Levels Done'}
              </span>
            </div>

            {pkg.grammarTopics.map((topic, idx) => {
              const done = progress.grammarCompletedIds.includes(topic.id);
              return (
                <div key={topic.id} id={`grammar-card-${topic.id}`} className="sh-card space-y-4 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <ExplorerTileBadge
                        label={idx + 1}
                        tone="blue"
                        completed={done}
                      />
                      <div>
                        <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                          {isKannada
                            ? toKannadaOnlyText(topic.topicNameKn, topic.topicName, topic.topicName)
                            : topic.topicName}
                        </h3>
                        {!isKannada &&
                          showKannada &&
                          topic.topicNameKn &&
                          !isSameDisplayText(topic.topicName, topic.topicNameKn) && (
                            <p className="student-kn text-base text-[#5B6B85]">
                              {topic.topicNameKn}
                            </p>
                          )}
                      </div>
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
                        <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
                        {isKannada ? 'ಪೂರ್ಣಗೊಂಡಿದೆ' : 'Completed'}
                      </span>
                    )}
                  </div>

                  <div className="sh-explain p-4">
                    <p className="text-base font-bold text-[#0B3C7D]">
                      {isKannada && isMostlyKannadaText(topic.kannadaSupport) && !isMostlyKannadaText(topic.simpleExplanation)
                        ? topic.kannadaSupport
                        : topic.simpleExplanation}
                    </p>
                  </div>

                  <KannadaSupportBox
                    text={topic.kannadaSupport}
                    showKannada={
                      !isKannada &&
                      showKannada &&
                      !isSameDisplayText(topic.simpleExplanation, topic.kannadaSupport)
                    }
                    label="ಕನ್ನಡ ವ್ಯಾಕರಣ ವಿವರಣೆ"
                  />

                  <div className="space-y-3">
                    {topic.practiceQuestions.map((q, qIdx) => {
                      const picked = grammarPicked[q.id] || '';
                      return (
                        <div
                          key={q.id}
                          className="space-y-2.5 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4"
                        >
                          <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                            <span className="sh-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-sm font-extrabold text-[#0B3C7D]">
                              {qIdx + 1}
                            </span>
                            <QuestionListenButton
                              text={q.prompt}
                              preferKannada={isKannada}
                              compact
                            />
                            <p className="text-base font-extrabold text-[#1D2B45]">{q.prompt}</p>
                          </div>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {q.options.map((opt) => {
                              const isRight =
                                normalizeAns(opt) === normalizeAns(q.correctAnswer);
                              const isSel = picked === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    void handleCheckGrammar(topic.id, q.id, q.correctAnswer, opt)
                                  }
                                  className={`rounded-[14px] border-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                                    isSel && isRight
                                      ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                                      : isSel && !isRight
                                        ? 'border-[#E4572E] bg-[#FDE4DC] text-[#7A2410]'
                                        : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {picked &&
                            normalizeAns(picked) !== normalizeAns(q.correctAnswer) && (
                              <div className="space-y-1.5 rounded-xl border border-[#FDBA74] bg-[#FFF8E1] p-3 text-xs font-bold text-[#7A2410]">
                                <p className="font-extrabold text-[#B45309]">
                                  {isKannada
                                    ? 'ತಪ್ಪು ಉತ್ತರ — ಮೊದಲ ಪ್ರಯತ್ನದ ಅಂಕವನ್ನು ಮಾತ್ರ ಲೆಕ್ಕಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಲಾಗುತ್ತದೆ. ಮುಂದುವರಿಯಲು ಸರಿಯಾದ ಉತ್ತರ ಆರಿಸಿ:'
                                    : 'Not quite — 1st attempt counts toward total %. Pick the right choice below to continue:'}
                                </p>
                                {q.explanation && (
                                  <p className="text-[#1D2B45]">
                                    <span className="font-extrabold">
                                      {isKannada ? 'ಸುಳಿವು: ' : 'Hint: '}
                                    </span>
                                    {q.explanation}
                                  </p>
                                )}
                                <p className="rounded-lg bg-white px-2.5 py-1 font-extrabold text-[#14532D]">
                                  {isKannada ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                                  {q.correctAnswer}
                                </p>
                              </div>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {(() => {
              const firstIncompleteGrammar = pkg.grammarTopics.find(
                (t) => !progress.grammarCompletedIds.includes(t.id)
              );
              const canContinueGrammar = progress.grammarCompleted || unlockAllTabs;
              return (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
                  <div className="text-xs font-bold text-[#5B6B85]">
                    {canContinueGrammar ? (
                      <span className="text-[#14532D]">
                        {isKannada
                          ? 'ವ್ಯಾಕರಣ ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ! ಮುಂದಿನ ಹಂತಕ್ಕೆ ಸಾಗೋಣ.'
                          : 'Grammar levels complete! Ready for the next stage.'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
                        {isKannada
                          ? `ಇನ್ನೂ ${pkg.grammarTopics.length - progress.grammarCompletedIds.length} ವ್ಯಾಕರಣ ಹಂತ(ಗಳು) ಬಾಕಿ ಇದೆ.`
                          : `${pkg.grammarTopics.length - progress.grammarCompletedIds.length} grammar level(s) remaining to unlock the next stage.`}
                      </span>
                    )}
                  </div>
                  {canContinueGrammar ? (
                    <button
                      type="button"
                      onClick={() => goToStage(getNextStageAfter('grammar'))}
                      className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                    >
                      <span>{getNextStageButtonLabel('grammar')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : firstIncompleteGrammar ? (
                    <button
                      type="button"
                      onClick={() => scrollToCardElement(`grammar-card-${firstIncompleteGrammar.id}`)}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-[#4FC3F7] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF6FF]"
                    >
                      <span>
                        {isKannada
                          ? 'ಬಾಕಿ ಇರುವ ವ್ಯಾಕರಣಕ್ಕೆ ಹೋಗಿ'
                          : 'Jump to Remaining Grammar Level'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              );
            })()}
          </div>
        )}

      {/* STAGE 4: PLAYFUL TEXTBOOK ACTIVITIES & EXERCISES */}
      {activeStage === 'exercises' && progress && (
        <div className="space-y-4">
          <div className="sh-card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                <Sparkles className="h-3.5 w-3.5" />
                {isKannada ? 'ಪಠ್ಯಪುಸ್ತಕ ಚಟುವಟಿಕೆಗಳ ಆಟ' : 'Textbook Activity Playground'}
              </span>
              <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                {isKannada
                  ? 'ಪಠ್ಯಪುಸ್ತಕದ ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳನ್ನು ಆಡಿ ಕಲಿಯಿರಿ'
                  : 'Explore & Play Textbook Activities'}
              </h2>
              <p className="text-xs font-bold text-[#5B6B85]">
                {isKannada
                  ? 'ಪಾಠದ ಪ್ರತಿಯೊಂದು ಚಟುವಟಿಕೆಯನ್ನೂ ಸುಲಭವಾಗಿ ಆಡಿ ನಕ್ಷತ್ರ ಗಳಿಸಿ!'
                  : 'Every activity from your textbook lesson — tap clues anytime and collect stars!'}
              </p>
            </div>
            <span className="sh-display inline-flex items-center gap-1.5 rounded-xl bg-[#E3F6E7] px-3.5 py-1.5 text-base font-extrabold text-[#14532D]">
              <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
              {
                pkg.textbookExercises.filter((item) => {
                  const a = progress.exerciseAnswers[item.id];
                  return a && (a.status === 'correct' || a.status === 'pending_review');
                }).length
              }{' '}
              / {pkg.textbookExercises.length} {isKannada ? 'ನಕ್ಷತ್ರಗಳು' : 'Stars'}
            </span>
          </div>

          {pkg.textbookExercises.map((ex, idx) => {
            const saved = progress.exerciseAnswers[ex.id];
            const draft = exerciseDraft[ex.id] ?? saved?.answer ?? '';
            const hintOpen = Boolean(exerciseHintOpen[ex.id]) || saved?.status === 'incorrect';
            const parsedSavedMatchMap = (() => {
              if (!saved?.answer || ex.interactionType !== 'matching') return {};
              const out: Record<string, string> = {};
              saved.answer.split('|').forEach((seg) => {
                const parts = seg.split('->');
                if (parts.length === 2) {
                  const k = parts[0].trim();
                  const v = parts[1].trim();
                  if (k && v) out[k] = v;
                }
              });
              return out;
            })();
            const matchMap = exerciseMatchDraft[ex.id] || parsedSavedMatchMap;
            const activeLeft = exerciseMatchLeft[ex.id] || null;
            return (
              <div
                key={ex.id}
                id={`exercise-card-${ex.id}`}
                className="sh-card space-y-3.5 border border-[#D9E6F5] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="sh-display grid h-8 w-8 place-items-center rounded-full bg-[#4FC3F7] text-sm font-extrabold text-[#0B3C7D]">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {ex.sectionTitle} ·{' '}
                      {isKannada
                        ? `ಚಟುವಟಿಕೆ ${ex.exerciseNumber} (ಪುಟ ${ex.sourcePage})`
                        : `Activity ${ex.exerciseNumber} (Page ${ex.sourcePage})`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(ex.explanation || ex.explanationKn) && (
                      <button
                        type="button"
                        onClick={() =>
                          setExerciseHintOpen((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-[#FFC93C] bg-[#FFF8E1] px-2.5 py-1 text-xs font-extrabold text-[#8A5A00]"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {isKannada
                          ? hintOpen
                            ? 'ಸುಳಿವು ಮುಚ್ಚಿ'
                            : 'ಸುಳಿವು'
                          : hintOpen
                            ? 'Hide Clue'
                            : 'Clue'}
                      </button>
                    )}
                    {saved && (
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                            saved.status === 'correct'
                              ? 'bg-[#E3F6E7] text-[#14532D]'
                              : saved.status === 'pending_review'
                                ? 'bg-[#EEF4FF] text-[#0B3C7D]'
                                : 'bg-[#FFF3D1] text-[#8A5A00]'
                          }`}
                        >
                          {saved.status === 'correct'
                            ? isKannada
                              ? 'ನಕ್ಷತ್ರ ಗಳಿಸಲಾಗಿದೆ ⭐'
                              : 'Star Earned ⭐'
                            : saved.status === 'pending_review'
                              ? isKannada
                                ? 'ಉಳಿಸಲಾಗಿದೆ ⭐'
                                : 'Saved ⭐'
                              : isKannada
                                ? 'ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ 🌟'
                                : 'Almost There — Try Again 🌟'}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleResetExercise(ex.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D]"
                          title={isKannada ? 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ' : 'Retry exercise'}
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>{isKannada ? 'ಮರುಪ್ರಯತ್ನಿಸಿ' : 'Retry'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {(ex.imageUrl || ex.visualKey) && (
                  <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-[#D9E6F5] bg-white p-3">
                    {ex.visualKey && <PictureBadge visualKey={ex.visualKey} size="lg" />}
                    {ex.imageUrl && (
                      <SafeImage
                        src={ex.imageUrl}
                        alt={ex.sectionTitle}
                        className="max-h-56 rounded-xl object-contain"
                      />
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                  <QuestionListenButton
                    text={`${ex.originalInstructions ? ex.originalInstructions + '. ' : ''}${ex.originalQuestion}`}
                    textKn={ex.explanationKn}
                    preferKannada={isKannada}
                    compact
                  />
                  <div className="min-w-0 flex-1">
                    {ex.originalInstructions &&
                      !isSameDisplayText(ex.originalQuestion, ex.originalInstructions) && (
                        <p className="text-xs font-bold text-[#5B6B85]">{ex.originalInstructions}</p>
                      )}
                    <p className="text-lg font-extrabold text-[#0B3C7D]">{ex.originalQuestion}</p>
                  </div>
                </div>

                {hintOpen && (() => {
                  const hasHintText = Boolean(ex.explanation || ex.explanationKn);
                  const correctText =
                    ex.interactionType === 'matching' && ex.matchPairs?.length
                      ? ex.matchPairs.map((p) => `${p.left} → ${p.right}`).join(' | ')
                      : ex.interactionType === 'sequencing' && ex.sequenceItems?.length
                        ? ex.sequenceItems.join(' → ')
                        : ex.correctAnswer || '';
                  if (!hasHintText && !(saved?.status === 'incorrect' && correctText)) {
                    return null;
                  }
                  const primaryHint =
                    isKannada && ex.explanationKn && (!ex.explanation || !isMostlyKannadaText(ex.explanation))
                      ? ex.explanationKn
                      : ex.explanation || ex.explanationKn || '';
                  return (
                    <div className="space-y-1.5 rounded-2xl border-2 border-[#FFC93C] bg-[#FFF8E1] p-3.5 text-sm font-bold text-[#1D2B45]">
                      {primaryHint && (
                        <p>
                          <span className="font-extrabold text-[#8A5A00]">
                            {isKannada ? 'ಸುಳಿವು: ' : 'Hint: '}
                          </span>
                          {primaryHint}
                        </p>
                      )}
                      {!isKannada &&
                        showKannada &&
                        ex.explanationKn &&
                        !isSameDisplayText(primaryHint, ex.explanationKn) && (
                          <p className="student-kn text-xs text-[#8A5A00]">
                            {ex.explanationKn}
                          </p>
                        )}
                      {saved?.status === 'incorrect' && correctText && (
                        <p className="rounded-xl bg-white/90 px-3 py-1.5 text-xs font-extrabold text-[#14532D]">
                          {isKannada ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                          {correctText}
                        </p>
                      )}
                      {saved?.firstAttemptCorrect === false && (
                        <p className="text-[11px] font-extrabold text-[#B45309]">
                          {isKannada
                            ? 'ಮೊದಲ ಪ್ರಯತ್ನ ತಪ್ಪಾಗಿದ್ದರಿಂದ ಒಟ್ಟು ಅಂಕದಲ್ಲಿ 0 ಅಂಕ ದಾಖಲಾಗಿದೆ — ಕಲಿಯಲು ಮತ್ತು ನಕ್ಷತ್ರ ಪಡೆಯಲು ಮರುಪ್ರಯತ್ನಿಸಿ.'
                            : '1st attempt was incorrect (0 marks in total %). Retry with the hint & answer to earn the completion star.'}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {ex.interactionType === 'drawing' ? (
                  <DrawingPadActivity
                    storageKey={`ex_${pkg.lessonId}_${ex.id}`}
                    prompt={ex.originalQuestion}
                    guideTemplate={ex.guideTemplate || 'free'}
                    initialValue={saved?.answer}
                    isKannada={isKannada}
                    onSave={(summary) => handleSaveExercise(ex.id, summary)}
                  />
                ) : ex.interactionType === 'speaking' ? (
                  <OralAnswerRecorder
                    prompt={ex.originalQuestion}
                    modelPhrase={ex.correctAnswer}
                    oralPrompts={ex.oralPrompts}
                    value={draft}
                    isKannada={isKannada}
                    onChange={(val) =>
                      setExerciseDraft((prev) => ({ ...prev, [ex.id]: val }))
                    }
                    onSave={(val) => handleSaveExercise(ex.id, val)}
                  />
                ) : ex.interactionType === 'matching' && ex.matchPairs && ex.matchPairs.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-xs font-extrabold text-[#1B5FB0]">
                      {isKannada
                        ? 'ಎಡಭಾಗದ ಪದ ಒತ್ತಿ, ನಂತರ ಬಲಭಾಗದ ಜೋಡಿ ಒತ್ತಿ!'
                        : 'Tap an item on the left, then tap its partner on the right!'}
                    </p>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        {ex.matchPairs.map((pair) => {
                          const pickedRight = matchMap[pair.left];
                          const isAct = activeLeft === pair.left;
                          const isPairVerifiedRight =
                            Boolean(pickedRight) &&
                            normalizeAns(pickedRight) === normalizeAns(pair.right);
                          const showPairCheck = saved?.status === 'incorrect';
                          return (
                            <button
                              key={pair.left}
                              type="button"
                              onClick={() =>
                                setExerciseMatchLeft((prev) => ({ ...prev, [ex.id]: pair.left }))
                              }
                              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left text-sm font-bold transition ${
                                isAct
                                  ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                                  : showPairCheck && !isPairVerifiedRight
                                    ? 'border-[#E4572E] bg-[#FDE4DC]/60 text-[#7A2410]'
                                    : pickedRight
                                      ? 'border-[#7BD389] bg-[#E3F6E7]/60 text-[#14532D]'
                                      : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                              }`}
                            >
                              <PictureBadge visualKey={pair.visualKey} textHint={pair.left} size="sm" />
                              <div className="min-w-0 flex-1">
                                <span>{pair.left}</span>
                                {pickedRight && (
                                  <span
                                    className={`block text-xs font-extrabold ${
                                      showPairCheck && !isPairVerifiedRight
                                        ? 'text-[#B91C1C]'
                                        : 'text-[#2E9E4A]'
                                    }`}
                                  >
                                    → {pickedRight}{' '}
                                    {showPairCheck
                                      ? isPairVerifiedRight
                                        ? '✓'
                                        : isKannada
                                          ? '(ಬದಲಾಯಿಸಿ)'
                                          : '(fix match)'
                                      : ''}
                                  </span>
                                )}
                                {showPairCheck && !pickedRight && (
                                  <span className="block text-xs font-extrabold text-[#B91C1C]">
                                    {isKannada ? 'ಜೋಡಿ ಆರಿಸಿ' : 'Select a match'}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2">
                        {shuffleStringList(
                          ex.matchPairs.map((opt) => opt.right),
                          `ex-match-${ex.id}`
                        ).map((rightVal) => (
                          <button
                            key={rightVal}
                            type="button"
                            disabled={!activeLeft}
                            onClick={() => {
                              if (!activeLeft) return;
                              setExerciseMatchDraft((prev) => ({
                                ...prev,
                                [ex.id]: { ...matchMap, [activeLeft]: rightVal },
                              }));
                              setExerciseMatchLeft((prev) => ({ ...prev, [ex.id]: null }));
                            }}
                            className="w-full rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-4 py-2.5 text-left text-sm font-bold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-60"
                          >
                            {rightVal}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#5B6B85]">
                        {isKannada
                          ? `ಜೋಡಿಸಿದ್ದು: ${ex.matchPairs.filter((p) => Boolean(matchMap[p.left])).length} / ${ex.matchPairs.length}`
                          : `Matched: ${ex.matchPairs.filter((p) => Boolean(matchMap[p.left])).length} / ${ex.matchPairs.length}`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleSaveExercise(
                            ex.id,
                            ex.matchPairs!.map((p) => `${p.left} -> ${matchMap[p.left] || ''}`).join(' | ')
                          )
                        }
                        className="rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                      >
                        {isKannada ? 'ಜೋಡಿ ಪರಿಶೀಲಿಸಿ ⭐' : 'Check Matches ⭐'}
                      </button>
                    </div>
                  </div>
                ) : ex.interactionType === 'sequencing' &&
                  ex.sequenceItems &&
                  ex.sequenceItems.length > 0 ? (() => {
                    const pickedSeq = exerciseSeqDraft[ex.id] || [];
                    const remainingItems = ex.sequenceItems.filter((it) => !pickedSeq.includes(it));
                    return (
                      <div className="space-y-3">
                        <p className="text-xs font-extrabold text-[#1B5FB0]">
                          {isKannada
                            ? 'ಪದಗಳು/ಹಂತಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಲು ಒಂದೊಂದಾಗಿ ಒತ್ತಿ:'
                            : 'Tap the tiles in the correct order to arrange them:'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {remainingItems.map((it) => (
                            <button
                              key={it}
                              type="button"
                              onClick={() =>
                                setExerciseSeqDraft((prev) => ({
                                  ...prev,
                                  [ex.id]: [...(prev[ex.id] || []), it],
                                }))
                              }
                              className="rounded-xl border-2 border-[#4FC3F7] bg-white px-3.5 py-2 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFF8E1]"
                            >
                              {it}
                            </button>
                          ))}
                        </div>
                        <div className="min-h-[48px] rounded-2xl border-2 border-dashed border-[#B9D5F7] bg-[#F4F9FF] p-3">
                          {pickedSeq.length === 0 ? (
                            <span className="text-xs font-bold text-[#64748B]">
                              {isKannada ? 'ಜೋಡಿಸಿದ ಕ್ರಮ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ...' : 'Your arranged sequence will appear here...'}
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {pickedSeq.map((it, sIdx) => (
                                <button
                                  key={`${it}-${sIdx}`}
                                  type="button"
                                  onClick={() =>
                                    setExerciseSeqDraft((prev) => ({
                                      ...prev,
                                      [ex.id]: (prev[ex.id] || []).filter((_, i) => i !== sIdx),
                                    }))
                                  }
                                  className="rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-sm font-extrabold text-white"
                                >
                                  {sIdx + 1}. {it} ✕
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExerciseSeqDraft((prev) => ({ ...prev, [ex.id]: [] }))
                            }
                            className="rounded-xl border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#5B6B85]"
                          >
                            {isKannada ? 'ತೆರವುಗೊಳಿಸಿ' : 'Clear Order'}
                          </button>
                          <button
                            type="button"
                            disabled={pickedSeq.length === 0}
                            onClick={() =>
                              void handleSaveExercise(ex.id, pickedSeq.join(' -> '))
                            }
                            className="rounded-[14px] bg-[#0B3C7D] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-50"
                          >
                            {isKannada ? 'ಕ್ರಮ ಪರಿಶೀಲಿಸಿ ⭐' : 'Check Order ⭐'}
                          </button>
                        </div>
                      </div>
                    );
                  })() : ex.options && ex.options.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {ex.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setExerciseDraft((prev) => ({ ...prev, [ex.id]: opt }));
                          void handleSaveExercise(ex.id, opt);
                        }}
                        className={`flex items-center gap-3 rounded-[14px] border-2 px-4 py-3 text-left text-sm font-bold transition ${
                          draft === opt
                            ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D] ring-2 ring-[#FFC93C]'
                            : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:-translate-y-0.5 hover:border-[#0B3C7D]'
                        }`}
                      >
                        {ex.interactionType === 'picture_identification' && (
                          <PictureBadge textHint={opt} size="sm" />
                        )}
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {ex.wordBank && ex.wordBank.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                        <span className="text-xs font-extrabold text-[#1B5FB0]">
                          {isKannada ? 'ಪದ ಒತ್ತಿ:' : 'Tap a Word:'}
                        </span>
                        {ex.wordBank.map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() =>
                              setExerciseDraft((prev) => ({ ...prev, [ex.id]: w }))
                            }
                            className="rounded-xl border-2 border-[#4FC3F7] bg-white px-3 py-1 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFF8E1]"
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="space-y-2">
                      {ex.interactionType === 'open_response' ? (
                        <textarea
                          rows={3}
                          value={draft}
                          onChange={(e) =>
                            setExerciseDraft((prev) => ({ ...prev, [ex.id]: e.target.value }))
                          }
                          placeholder={
                            isKannada
                              ? 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬಳಸಿ...'
                              : 'Write your complete answer here or use voice typing below...'
                          }
                          className="w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-2.5 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                        />
                      ) : (
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setExerciseDraft((prev) => ({ ...prev, [ex.id]: e.target.value }))
                          }
                          placeholder={
                            isKannada
                              ? 'ಮೇಲಿನ ಪದ ಒತ್ತಿ, ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬಳಸಿ...'
                              : 'Tap a word above, type, or use voice typing...'
                          }
                          className="w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-2.5 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                        />
                      )}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <VoiceTypingButton
                          currentValue={draft}
                          onChange={(nextVal) =>
                            setExerciseDraft((prev) => ({ ...prev, [ex.id]: nextVal }))
                          }
                          defaultLang={isKannada ? 'kn-IN' : 'en-IN'}
                          isKannada={isKannada}
                          compact
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveExercise(ex.id, draft)}
                          className="rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                        >
                          {isKannada ? 'ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಕ್ಷತ್ರ ಪಡೆಯಿರಿ' : 'Check & Collect Star'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {lessonWritingConfig && (
            <div className="pt-2">
              <Class1WritingPracticePanel
                lessonConfig={lessonWritingConfig}
                isKannada={isKannada}
                embeddedInLesson
              />
            </div>
          )}

          {(() => {
            const isExStarEarned = (itemId: string) => {
              const a = progress.exerciseAnswers[itemId];
              return Boolean(a && (a.status === 'correct' || a.status === 'pending_review'));
            };
            const earnedStars = pkg.textbookExercises.filter((item) => isExStarEarned(item.id)).length;
            const totalEx = pkg.textbookExercises.length;
            const firstRemainingExIndex = pkg.textbookExercises.findIndex(
              (item) => !isExStarEarned(item.id)
            );
            const firstRemainingEx =
              firstRemainingExIndex >= 0 ? pkg.textbookExercises[firstRemainingExIndex] : null;
            const canContinueExercises = progress.exercisesCompleted || unlockAllTabs;

            return (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
                <div className="text-xs font-bold text-[#5B6B85]">
                  {canContinueExercises ? (
                    <span className="text-[#14532D]">
                      {isKannada
                        ? `ಭೇಷ್! ಎಲ್ಲಾ ${totalEx} ಅಭ್ಯಾಸ ಚಟುವಟಿಕೆಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಈಗ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ!`
                        : `Great job! All ${totalEx} textbook activities complete — ready for the next stage.`}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
                      {isKannada
                        ? `ಪ್ರಗತಿ: ${earnedStars} / ${totalEx} ನಕ್ಷತ್ರಗಳು — ಮುಂದುವರಿಯಲು ಚಟುವಟಿಕೆ #${firstRemainingExIndex + 1} ಪೂರ್ಣಗೊಳಿಸಿ.`
                        : `Progress: ${earnedStars} / ${totalEx} stars — finish Activity #${firstRemainingExIndex + 1} to unlock the next stage.`}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!canContinueExercises && firstRemainingEx && (
                    <button
                      type="button"
                      onClick={() => scrollToCardElement(`exercise-card-${firstRemainingEx.id}`)}
                      className="inline-flex items-center gap-2 rounded-xl border-2 border-[#4FC3F7] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF6FF]"
                    >
                      <span>
                        {isKannada
                          ? `ಬಾಕಿ ಇರುವ ಚಟುವಟಿಕೆ #${firstRemainingExIndex + 1} ಕ್ಕೆ ಹೋಗಿ`
                          : `Jump to Activity #${firstRemainingExIndex + 1}`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {canContinueExercises && (
                    <button
                      type="button"
                      onClick={() => goToStage(getNextStageAfter('exercises'))}
                      className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                    >
                      <span>{getNextStageButtonLabel('exercises')}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* STAGE 5: SECTION-WISE INTERACTIVE GAMES ARCADE */}
      {activeStage === 'games' && progress && (() => {
        const gameSections = Array.from(
          new Set(
            pkg.interactiveGames
              .map((g) => g.sectionLabel || 'Lesson Play')
              .filter(Boolean)
          )
        );
        const filteredGames =
          gameSectionFilter === 'ALL'
            ? pkg.interactiveGames
            : pkg.interactiveGames.filter(
                (g) => (g.sectionLabel || 'Lesson Play') === gameSectionFilter
              );
        const selectedGame =
          filteredGames.find((g) => g.id === activeGameId) || filteredGames[0] || null;
        const selectedIdx = selectedGame
          ? filteredGames.findIndex((g) => g.id === selectedGame.id)
          : -1;
        const nextGame =
          selectedIdx >= 0 && selectedIdx + 1 < filteredGames.length
            ? filteredGames[selectedIdx + 1]
            : null;

        return (
          <div className="space-y-5">
            <div className="sh-card space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    {isKannada
                      ? 'ಕಲಿಕಾ ಆಟಗಳ ವಲಯ · ಎಲ್ಲಾ ವಿಭಾಗಗಳು'
                      : 'Interactive Games Arcade · Every Section'}
                  </p>
                  <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                    {isKannada
                      ? 'ಪಾಠದ ಪ್ರತಿಯೊಂದು ಭಾಗವನ್ನು ಆಟದ ಮೂಲಕ ಕಲಿಯಿರಿ!'
                      : 'Play & Learn Every Part of the Lesson!'}
                  </h2>
                </div>
                <span className="sh-display inline-flex items-center gap-1.5 rounded-xl bg-[#E3F6E7] px-3.5 py-1.5 text-base font-extrabold text-[#14532D] tabular-nums">
                  <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
                  {pkg.interactiveGames.filter((g) => progress.gamePlays[g.id]?.completed).length} /{' '}
                  {pkg.interactiveGames.length} {isKannada ? 'ಆಡಿದ ಆಟಗಳು' : 'Played'}
                </span>
              </div>

              {gameSections.length > 1 && (
                <div className="flex flex-wrap gap-1.5 border-t border-[#E6EFF9] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setGameSectionFilter('ALL');
                      setActiveGameId(null);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                      gameSectionFilter === 'ALL'
                        ? 'bg-[#0B3C7D] text-white'
                        : 'bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E6EFF9]'
                    }`}
                  >
                    {isKannada ? 'ಎಲ್ಲಾ ಆಟಗಳು' : 'All Games'} ({pkg.interactiveGames.length})
                  </button>
                  {gameSections.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => {
                        setGameSectionFilter(sec);
                        setActiveGameId(null);
                      }}
                      className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                        gameSectionFilter === sec
                          ? 'bg-[#0B3C7D] text-white'
                          : 'bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E6EFF9]'
                      }`}
                    >
                      {sec}
                    </button>
                  ))}
                </div>
              )}

              {/* Visual Game Arcade Picker Grid */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGames.map((g, gIdx) => {
                  const play = progress.gamePlays[g.id];
                  const isSelected = selectedGame?.id === g.id;
                  const officialPct = play ? getOfficialGameScorePercent(play) : 0;
                  const stars = play?.completed
                    ? officialPct >= 90
                      ? 3
                      : officialPct >= 65
                        ? 2
                        : 1
                    : 0;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActiveGameId(g.id)}
                      className={`flex min-h-[76px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                        isSelected
                          ? 'border-[#0B3C7D] bg-[#EEF6FF] ring-2 ring-[#FFC93C]'
                          : play?.completed
                            ? 'border-[#7BD389] bg-[#F5FDF7] hover:border-[#0B3C7D]'
                            : 'border-[#D9E6F5] bg-white hover:-translate-y-0.5 hover:border-[#0B3C7D]'
                      }`}
                    >
                      <span
                        className={`sh-display grid h-10 w-10 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${
                          play?.completed
                            ? 'bg-[#7BD389] text-[#0B3C7D]'
                            : isSelected
                              ? 'bg-[#0B3C7D] text-[#FFC93C]'
                              : 'bg-[#FFC93C] text-[#0B3C7D]'
                        }`}
                      >
                        {play?.completed ? '★' : gIdx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                          {g.sectionLabel || (g.gameType || 'Game').replace(/_/g, ' ')}
                        </p>
                        <p className="sh-display truncate text-sm font-extrabold text-[#0B3C7D]">
                          {isKannada ? toKannadaOnlyText(g.titleKn, g.title, g.title) : g.title}
                        </p>
                        <p className="mt-0.5 text-xs font-bold text-[#5B6B85]">
                          {play?.completed
                            ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} · ${
                                isKannada ? '1ನೇ ಪ್ರಯತ್ನ' : '1st Try'
                              } ${officialPct}%${
                                play.bestScorePercent > officialPct
                                  ? ` (${isKannada ? 'ಅಭ್ಯಾಸ' : 'Best'} ${play.bestScorePercent}%)`
                                  : ''
                              }`
                            : isKannada
                              ? 'ಆಡಲು ಒತ್ತಿ'
                              : 'Tap to play'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedGame && (() => {
              const firstUnplayedGame = pkg.interactiveGames.find(
                (g) => !progress.gamePlays[g.id]?.completed && g.id !== selectedGame.id
              );
              const handlePlayNextGame = nextGame
                ? () => setActiveGameId(nextGame.id)
                : firstUnplayedGame
                  ? () => {
                      setGameSectionFilter('ALL');
                      setActiveGameId(firstUnplayedGame.id);
                    }
                  : undefined;
              const canContinueGames = progress.gamesCompleted || unlockAllTabs;
              return (
                <>
                  <InteractiveGamePlayer
                    key={selectedGame.id}
                    game={selectedGame}
                    existingPlay={progress.gamePlays[selectedGame.id]}
                    isKannada={isKannada}
                    onComplete={(res) => void handleGameComplete(res)}
                    onNextGame={handlePlayNextGame}
                    onContinueNextStage={
                      canContinueGames
                        ? () => goToStage(getNextStageAfter('games'))
                        : undefined
                    }
                    nextStageLabel={getNextStageButtonLabel('games')}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
                    <div className="text-xs font-bold text-[#5B6B85]">
                      {canContinueGames ? (
                        <span className="text-[#14532D]">
                          {isKannada
                            ? `ಭೇಷ್! ಎಲ್ಲಾ ${pkg.interactiveGames.length} ಆಟಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ. ಈಗ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ!`
                            : `Awesome! All ${pkg.interactiveGames.length} games completed — ready to continue.`}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 shrink-0 text-[#8A5A00]" />
                          {isKannada
                            ? `ಆಡಿದ ಆಟಗಳು: ${pkg.interactiveGames.filter((g) => progress.gamePlays[g.id]?.completed).length} / ${pkg.interactiveGames.length} — ಮುಂದುವರಿಯಲು ಉಳಿದ ಆಟವನ್ನು ಆಡಿ.`
                            : `${pkg.interactiveGames.filter((g) => !progress.gamePlays[g.id]?.completed).length} game(s) remaining to unlock the next stage.`}
                        </span>
                      )}
                    </div>

                    {canContinueGames ? (
                      <button
                        type="button"
                        onClick={() => goToStage(getNextStageAfter('games'))}
                        className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-6 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                      >
                        <span>{getNextStageButtonLabel('games')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : firstUnplayedGame ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGameSectionFilter('ALL');
                          setActiveGameId(firstUnplayedGame.id);
                          window.scrollTo({ top: 180, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#4FC3F7] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF6FF]"
                      >
                        <span>
                          {isKannada
                            ? `ಉಳಿದ ಆಟಕ್ಕೆ ಹೋಗಿ: ${toKannadaOnlyText(firstUnplayedGame.titleKn, firstUnplayedGame.title, firstUnplayedGame.title)}`
                            : `Play Next Unfinished Game: ${firstUnplayedGame.title}`}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </>
              );
            })()}
          </div>
        );
      })()}

      {/* 1. QUESTION BANK (ALWAYS BEFORE LBA PRACTICE INSIDE LEARNING PATH) */}
      {activeStage === 'question_bank' && progress && (() => {
        if (isTwoLittleHandsLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
            />
          );
        }
        if (isCapSellerLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={CAP_LESSON_META}
              sessions={CAP_SESSIONS}
              baseQuestions={CAP_SELLER_BASE_QUESTIONS}
              chapterTitle="The Cap-seller and the Monkeys"
            />
          );
        }
        if (isPictureTimeLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={PT_LESSON_META}
              sessions={PT_SESSIONS}
              baseQuestions={PICTURE_TIME_BASE_QUESTIONS}
              chapterTitle="Picture Time"
            />
          );
        }
        if (isAFarmLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={FARM_LESSON_META}
              sessions={FARM_SESSIONS}
              baseQuestions={A_FARM_BASE_QUESTIONS}
              chapterTitle="A Farm"
            />
          );
        }
        if (isFunWithPicturesLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={FWP_LESSON_META}
              sessions={FWP_SESSIONS}
              baseQuestions={FUN_WITH_PICTURES_BASE_QUESTIONS}
              chapterTitle="Fun with Pictures"
            />
          );
        }
        if (isFoodWeEatLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={FWE_LESSON_META}
              sessions={FWE_SESSIONS}
              baseQuestions={FOOD_WE_EAT_BASE_QUESTIONS}
              chapterTitle="The Food we Eat"
            />
          );
        }
        if (isFourSeasonsLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={TFS_LESSON_META}
              sessions={TFS_SESSIONS}
              baseQuestions={FOUR_SEASONS_BASE_QUESTIONS}
              chapterTitle="The Four Seasons"
            />
          );
        }
        if (isAnandisRainbowLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={AR_LESSON_META}
              sessions={AR_SESSIONS}
              baseQuestions={ANANDIS_RAINBOW_BASE_QUESTIONS}
              chapterTitle="Anandi’s Rainbow"
            />
          );
        }
        if (isGreetingsLesson) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={GRT_LESSON_META}
              sessions={GRT_SESSIONS}
              baseQuestions={GREETINGS_BASE_QUESTIONS}
              chapterTitle="Greetings"
            />
          );
        }
        if (isUniversal5EEnabled && universalQbData) {
          return (
            <TwoLittleHandsQuestionBank
              lessonId={pkg.lessonId}
              defaultSchoolName={student?.schoolName || profile?.schoolName || ''}
              lessonMeta={universalQbData.lessonMeta}
              sessions={universalQbData.sessions}
              baseQuestions={universalQbData.baseQuestions}
              chapterTitle={pkg.titleEn}
            />
          );
        }
        const qbNextStage = getNextStageAfter('question_bank');
        const qbNextUnlocked = isStageUnlocked(qbNextStage) || unlockAllTabs;
        return (
          <QuestionBankPanel
            pkg={pkg}
            attempts={progress.questionBankAttempts || {}}
            onSaveAttempt={(attempt) => handleQuestionBankAttempt(attempt)}
            isKannada={isKannada}
            showKannadaSupport={showKannada}
            lbaUnlocked={pkg.lbaItems.length > 0 && (isStageUnlocked('lba') || unlockAllTabs)}
            onContinueToLba={
              pkg.lbaItems.length > 0 ? () => goToStage('lba') : undefined
            }
            nextStageUnlocked={qbNextUnlocked}
            nextStageLabel={getNextStageButtonLabel('question_bank')}
            onContinueNextStage={() => goToStage(qbNextStage)}
          />
        );
      })()}

      {/* 2. SEPARATE LBA PRACTICE */}
      {activeStage === 'lba' && progress && (
        activeLbaWorkbook ? (
          <Class1LbaWorkbookModule
            workbook={activeLbaWorkbook}
            studentId={student?.id || profile?.uid}
            onContinueToUnitTest={() => goToStage('unit_test')}
          />
        ) : (
          <LbaPracticePanel
            items={pkg.lbaItems}
            attempts={progress.lbaAttempts}
            initialIndex={progress.currentLbaIndex || 0}
            isKannada={isKannada}
            onSaveAttempt={handleLbaAttempt}
            unitTestUnlocked={isStageUnlocked('unit_test') || unlockAllTabs}
            onContinueToUnitTest={() => goToStage('unit_test')}
          />
        )
      )}

      {/* STAGE 7: FINAL 30-MARK UNIT TEST */}
      {activeStage === 'unit_test' && progress && (
        <UnitTestPanel
          pkg={pkg}
          student={student}
          progress={progress}
          previewMode={unlockAllTabs}
          isKannada={isKannada}
          isTwoLittleHandsLesson={isTwoLittleHandsLesson}
          isGreetingsLesson={isGreetingsLesson}
          isPictureTimeLesson={isPictureTimeLesson}
          isCapSellerLesson={isCapSellerLesson}
          isAFarmLesson={isAFarmLesson}
          isFunWithPicturesLesson={isFunWithPicturesLesson}
          isFoodWeEatLesson={isFoodWeEatLesson}
          isFourSeasonsLesson={isFourSeasonsLesson}
          isAnandisRainbowLesson={isAnandisRainbowLesson}
          useUniversalUnit20={isUniversal5EEnabled}
          unitTitle={inferredUnitTitle}
          schoolName={student?.schoolName || profile?.schoolName || ''}
          onSubmitted={handleUnitTestSubmitted}
        />
      )}

      {/* HOMEWORK TAB: TEACHER-ASSIGNED 5E PERIOD HOMEWORK & BONUS PRACTICE */}
      {activeStage === 'extra_activities' && (
        <div className="space-y-5">
          <div className="sh-card flex flex-wrap items-center justify-between gap-4 bg-[#F8FBFF] p-5 sm:p-6">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                {isKannada ? 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ · ದೈನಂದಿನ ಹೋಮ್‌ವರ್ಕ್' : 'Teacher Studio · Daily Homework'}
              </p>
              <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]">
                {isKannada ? KN_SUBJECT_UI.extraActivitiesHeading : 'Homework (Today’s Assigned Work)'}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
                {isKannada
                  ? 'ನಿಮ್ಮ ಶಿಕ್ಷಕರು 5E ಅವಧಿಗೆ ತಕ್ಕಂತೆ ನೀಡಿದ ಹೋಮ್‌ವರ್ಕ್ ಅನ್ನು ಇಲ್ಲಿ ಉತ್ತರಿಸಿ Submit ಮಾಡಿ.'
                  : 'Solve the homework, project, or assignment shared by your teacher for this lesson and submit your answers.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setActiveStage(learnReadDisabledForStudent ? 'vocabulary' : 'scenes')
              }
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#093268]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{isKannada ? 'ಮುಖ್ಯ ಪಾಠಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to Main Lesson'}</span>
            </button>
          </div>

          {/* TEACHER-SHARED HOMEWORK & 5E PERIOD ACTIVITIES */}
          {extraTeacherActivities.length > 0 && renderTeacherHomeworkSection()}

          {!extraTeacherPkg && extraTeacherActivities.length === 0 ? (
            <div className="sh-card space-y-2.5 p-9 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF8E1] text-[#0B3C7D]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                {isKannada
                  ? 'ಇನ್ನೂ ಯಾವುದೇ ಹೋಮ್‌ವರ್ಕ್ ಪ್ರಕಟವಾಗಿಲ್ಲ'
                  : 'No Homework Published Yet'}
              </h3>
              <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
                {isKannada
                  ? 'ನಿಮ್ಮ ಶಿಕ್ಷಕರು AI ಸ್ಟುಡಿಯೋದಿಂದ ಹೋಮ್‌ವರ್ಕ್ ಪ್ರಕಟಿಸಿದಾಗ ಅದು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.'
                  : 'When your teacher publishes homework, a project, or an assignment for this lesson, it will appear right here to solve and submit.'}
              </p>
            </div>
          ) : extraTeacherPkg ? (
            <div className="space-y-6">
              {/* Teacher AI Bonus Games */}
              {extraTeacherPkg.interactiveGames.length > 0 && (() => {
                const selectedExtraGame =
                  extraTeacherPkg.interactiveGames.find((g) => g.id === extraGameId) ||
                  extraTeacherPkg.interactiveGames[0];
                const extraIdx = extraTeacherPkg.interactiveGames.findIndex(
                  (g) => g.id === selectedExtraGame.id
                );
                const nextExtraGame =
                  extraIdx >= 0 && extraIdx + 1 < extraTeacherPkg.interactiveGames.length
                    ? extraTeacherPkg.interactiveGames[extraIdx + 1]
                    : null;

                return (
                  <div className="space-y-4">
                    <div className="sh-card space-y-3 p-4 sm:p-5">
                      <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                        {isKannada
                          ? `ಶಿಕ್ಷಕರ AI ಹೆಚ್ಚುವರಿ ಆಟಗಳು (${extraTeacherPkg.interactiveGames.length})`
                          : `Teacher AI Bonus Games (${extraTeacherPkg.interactiveGames.length})`}
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {extraTeacherPkg.interactiveGames.map((g, gIdx) => {
                          const play = extraGamePlays[g.id];
                          const isSel = selectedExtraGame.id === g.id;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => setExtraGameId(g.id)}
                              className={`flex min-h-[68px] items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${
                                isSel
                                  ? 'border-[#0B3C7D] bg-[#EEF6FF] ring-2 ring-[#FFC93C]'
                                  : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
                              }`}
                            >
                              <span className="sh-display grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-sm font-extrabold text-[#0B3C7D]">
                                {play?.completed ? '★' : gIdx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="sh-display truncate text-sm font-extrabold text-[#0B3C7D]">
                                  {isKannada
                                    ? toKannadaOnlyText(g.titleKn, g.title, g.title)
                                    : g.title}
                                </p>
                                <p className="truncate text-xs font-bold text-[#5B6B85]">
                                  {play?.completed
                                    ? `${isKannada ? '1ನೇ ಪ್ರಯತ್ನ' : '1st Try'} ${getOfficialGameScorePercent(play)}%`
                                    : isKannada
                                      ? 'ಹೆಚ್ಚುವರಿ ಆಟ ಆಡಲು ಒತ್ತಿ'
                                      : 'Tap to play bonus game'}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <InteractiveGamePlayer
                      key={`extra-game-${selectedExtraGame.id}`}
                      game={selectedExtraGame}
                      existingPlay={extraGamePlays[selectedExtraGame.id]}
                      isKannada={isKannada}
                      onComplete={(res) => {
                        if (res.scorePercent >= 80) triggerCelebration();
                        setExtraGamePlays((prev) => {
                          const old = prev[res.gameId];
                          const lockedFirst =
                            typeof old?.firstAttemptScorePercent === 'number'
                              ? old.firstAttemptScorePercent
                              : old?.completed
                                ? old.bestScorePercent
                                : res.scorePercent;
                          return {
                            ...prev,
                            [res.gameId]: {
                              gameId: res.gameId,
                              gameTitle: res.gameTitle,
                              gameCategory: res.gameCategory,
                              attempts: (old?.attempts || 0) + 1,
                              firstAttemptScorePercent: lockedFirst,
                              bestScorePercent: Math.max(
                                old?.bestScorePercent || 0,
                                res.scorePercent
                              ),
                              completed: true,
                              timeSpentSeconds:
                                (old?.timeSpentSeconds || 0) + res.timeSpentSeconds,
                              lastPlayedAt: new Date().toISOString(),
                            },
                          };
                        });
                      }}
                      onNextGame={
                        nextExtraGame ? () => setExtraGameId(nextExtraGame.id) : undefined
                      }
                    />
                  </div>
                );
              })()}

              {/* Teacher AI Bonus LBA Practice */}
              {extraTeacherPkg.lbaItems.length > 0 && (
                <div className="space-y-3">
                  <h3 className="sh-display px-1 text-xl font-extrabold text-[#0B3C7D]">
                    {isKannada
                      ? `ಶಿಕ್ಷಕರ AI ಹೆಚ್ಚುವರಿ ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ (${extraTeacherPkg.lbaItems.length})`
                      : `Teacher AI Extra LBA Practice (${extraTeacherPkg.lbaItems.length})`}
                  </h3>
                  <LbaPracticePanel
                    items={extraTeacherPkg.lbaItems}
                    attempts={extraLbaAttempts}
                    initialIndex={0}
                    isKannada={isKannada}
                    onSaveAttempt={async (attempt) => {
                      setExtraLbaAttempts((prev) => ({
                        ...prev,
                        [attempt.questionId]: attempt,
                      }));
                    }}
                  />
                </div>
              )}

              {/* Teacher AI Bonus Notes / Scenes */}
              {extraTeacherPkg.scenes.length > 0 && (
                <div className="sh-card space-y-4 p-5 sm:p-6">
                  <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                    {isKannada
                      ? `ಶಿಕ್ಷಕರ AI ಅಧ್ಯಯನ ಟಿಪ್ಪಣಿಗಳು (${extraTeacherPkg.scenes.length})`
                      : `Teacher AI Study Notes (${extraTeacherPkg.scenes.length})`}
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {extraTeacherPkg.scenes.map((sc) => (
                      <div
                        key={`extra-sc-${sc.id}`}
                        className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4"
                      >
                        <p className="text-xs font-extrabold text-[#1B5FB0]">
                          {isKannada
                            ? `ಟಿಪ್ಪಣಿ ${sc.sceneNumber} · ಪುಟ ${sc.sourcePage}`
                            : `Note ${sc.sceneNumber} · Page ${sc.sourcePage}`}
                        </p>
                        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                          {isKannada
                            ? toKannadaOnlyText(sc.titleKn, sc.title, `ಟಿಪ್ಪಣಿ ${sc.sceneNumber}`)
                            : sc.title}
                        </h4>
                        {sc.simpleExplanation && (
                          <p className="text-sm font-semibold text-[#1D2B45]">
                            {sc.simpleExplanation}
                          </p>
                        )}
                        {!isKannada &&
                          showKannada &&
                          sc.kannadaSupport &&
                          !isSameDisplayText(sc.simpleExplanation, sc.kannadaSupport) && (
                            <p className="student-kn text-sm text-[#5B6B85]">{sc.kannadaSupport}</p>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
