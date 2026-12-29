import type { Timestamp } from 'firebase/firestore';
import type { LanguageMode, PublishStatus } from './models';

// =============================================================================
// STEP 4: UNIVERSAL AI CURRICULUM, PEDAGOGY, GAMES, LBA, PROGRESS & UNIT TEST
// =============================================================================

export type CurriculumAnalysisStatus =
  | 'NOT_STARTED'
  | 'ANALYSING'
  | 'EXTRACTING_STRUCTURE'
  | 'IDENTIFYING_LESSONS'
  | 'GENERATING_CONTENT'
  | 'GENERATING_ACTIVITIES'
  | 'NEEDS_REVIEW'
  | 'APPROVED'
  | 'PUBLISHED'
  | 'FAILED';

export type SubjectPedagogyType =
  | 'language'
  | 'mathematics'
  | 'science_evs'
  | 'social_science'
  | 'other';

export type LessonFormatType =
  | 'poem'
  | 'prose_story'
  | 'informational'
  | 'mathematics'
  | 'science_evs'
  | 'social_science'
  | 'other';

export type ContentOriginLabel =
  | 'ORIGINAL_TEXTBOOK_CONTENT'
  | 'AI_GENERATED_EXPLANATION'
  | 'TEACHER_ADDED_CONTENT';

export type ImageAdaptationLabel =
  | 'ORIGINAL_TEXTBOOK_IMAGE'
  | 'AI_GENERATED_ADAPTATION'
  | 'NEEDS_TEACHER_REVIEW';

export type SceneQuestionFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_blanks'
  | 'match_following'
  | 'drag_and_drop'
  | 'picture_identification'
  | 'arrange_order'
  | 'select_correct'
  | 'short_answer'
  | 'numerical_problem'
  | 'find_error'
  | 'identify_concept'
  | 'label_diagram'
  | 'read_and_respond'
  | 'listen_and_answer'
  | 'word_concept_matching';

export type InteractiveGameType =
  | 'matching_challenge'
  | 'drag_drop_classify'
  | 'picture_detective'
  | 'word_hunt'
  | 'fill_missing_word'
  | 'memory_cards'
  | 'jumbled_words'
  | 'sequence_challenge'
  | 'quiz_challenge'
  | 'number_puzzle'
  | 'timeline_map_challenge';

export type LbaInteractionType =
  | 'multiple_choice'
  | 'true_false'
  | 'fill_in_blanks'
  | 'matching'
  | 'jumbled_words'
  | 'missing_letters'
  | 'picture_question'
  | 'sequencing'
  | 'one_word'
  | 'reading_comprehension'
  | 'writing'
  | 'speaking'
  | 'drawing';

export type LbaAnswerVerificationLevel =
  | 'LEVEL_1_SOURCE_KEY'
  | 'LEVEL_2_TEXTBOOK_VERIFIED'
  | 'LEVEL_3_AI_PROPOSED'
  | 'LEVEL_4_ACCEPTED_ANSWERS'
  | 'LEVEL_5_SUBJECTIVE_REVIEW'
  | 'NEEDS_TEACHER_REVIEW';

export interface PageRangeSelection {
  startPage: number;
  endPage: number;
}

export interface IdentifiedLessonPlan {
  tempId: string;
  lessonSequence: number;
  title: string;
  titleEn: string;
  titleKn?: string;
  formatType: LessonFormatType;
  startPage: number;
  endPage: number;
  summary: string;
  linkedLessonId?: string;
  contentPackageId?: string;
  unreadablePages?: number[];
  needsTeacherReview?: boolean;
  sourceDocumentId?: string;
  sourcePartLabel?: string;
  localStartPage?: number;
  localEndPage?: number;
}

export interface IdentifiedUnitPlan {
  tempId: string;
  unitNumber: number;
  title: string;
  titleEn: string;
  titleKn?: string;
  startPage: number;
  endPage: number;
  summary: string;
  linkedUnitId?: string;
  lessons: IdentifiedLessonPlan[];
}

export interface SubjectPedagogyProfile {
  pedagogyType: SubjectPedagogyType;
  teachingApproachTitle: string;
  teachingApproachDescription: string;
  enabledStrategies: string[];
  includeGrammarSection: boolean;
  supportLanguage: 'kn' | 'en' | 'none';
  teacherOverridden?: boolean;
}

export interface CurriculumAnalysisRecord {
  id: string;
  classId: string;
  subjectId: string;
  academicYearId?: string;
  textbookId: string;
  sourceDocumentId: string;
  sourceLbaDocumentId?: string;
  textbookPageRange?: PageRangeSelection;
  lbaPageRange?: PageRangeSelection;
  medium?: 'English' | 'Kannada' | 'Bilingual';
  status: CurriculumAnalysisStatus;
  pedagogyProfile: SubjectPedagogyProfile;
  identifiedUnits: IdentifiedUnitPlan[];
  unreadablePages: number[];
  lbaExtractedCount: number;
  generatedLessonPackageIds: string[];
  summaryMessage?: string;
  lastError?: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// =============================================================================
// LESSON LEARNING CONTENT PACKAGE (SCENES, QUESTIONS, VOCAB, GRAMMAR, EXERCISES, GAMES, LBA, UNIT TEST)
// =============================================================================

export interface MatchPair {
  left: string;
  right: string;
  visualKey?: string;
}

export interface DragDropItem {
  item: string;
  category: string;
  visualKey?: string;
}

export interface SceneQuestion {
  id: string;
  format: SceneQuestionFormat;
  prompt: string;
  promptKn?: string;
  instructions: string;
  sourcePage: number;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  matchPairs?: MatchPair[];
  dragDropItems?: DragDropItem[];
  dragDropCategories?: string[];
  sequenceItems?: string[]; // in correct order
  imageUrl?: string;
  imageLabel?: ImageAdaptationLabel;
  explanation: string;
  explanationKn?: string;
  conceptTag: string;
  isSubjective?: boolean;
}

export interface SceneImageAttachment {
  imageId?: string;
  sourceDocumentId?: string;
  pdfUrl?: string;
  pdfPageNumber?: number;
  printedPageNumber?: string;
  storagePath?: string;
  publicUrl?: string;
  visualSceneKey?: string;
  caption?: string;
  label: ImageAdaptationLabel;
}

export interface ScenePreparatoryActivity {
  title: string;
  titleKn?: string;
  instructions: string;
  instructionsKn?: string;
  prompts: string[];
  promptsKn?: string[];
}

export interface SceneMiniActivity {
  title: string;
  instructions: string;
  instructionsKn?: string;
  activityKind: 'highlight_observe' | 'step_check' | 'quick_sort' | 'read_aloud' | 'formula_try';
  prompts: string[];
  expectedTakeaway: string;
}

export interface SpokenConversationPrompt {
  id: string;
  questionEn: string;
  questionKn?: string;
  starterEn?: string;
  sampleAnswerEn: string;
  sampleAnswerKn?: string;
  teacherTipEn?: string;
  teacherTipKn?: string;
  actionCueEn?: string;
}

export interface SceneWordCard {
  word: string;
  meaningEn?: string;
  meaningKn?: string;
  sentenceEn?: string;
}

export interface LessonScene {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn?: string;
  sceneKind: 'warmup' | 'stanza' | 'story_event' | 'concept' | 'worked_example' | 'process' | 'map_timeline' | 'reading';
  sourcePage: number;
  preparatoryActivity?: ScenePreparatoryActivity;
  introduction: string;
  introductionKn?: string;
  originalSourceText: string; // Strictly labeled ORIGINAL TEXTBOOK CONTENT
  stepByStepExplanation: string[]; // Strictly labeled AI-GENERATED EXPLANATION
  simpleExplanation: string;
  kannadaSupport?: string;
  teacherAddedNote?: string; // Strictly labeled TEACHER-ADDED CONTENT
  examplesFromTextbook: string[];
  keyTerms: string[];
  image?: SceneImageAttachment;
  images?: SceneImageAttachment[];
  interactiveActivity: SceneMiniActivity;
  conversationHeading?: string;
  conversationHeadingKn?: string;
  conversationPrompts?: SpokenConversationPrompt[];
  singAlongLines?: Array<{ lineEn: string; actionCueEn?: string; actionCueKn?: string }>;
  sightWordsList?: SceneWordCard[];
  newWordsList?: SceneWordCard[];
  questions: SceneQuestion[]; // Minimum 5 DIFFERENT formats per scene
  needsTeacherReview?: boolean;
  reviewReason?: string;
}

export interface VocabularyItem {
  id: string;
  word: string;
  meaning: string;
  simpleExplanation: string;
  kannadaMeaning?: string;
  pronunciation?: string;
  exampleFromSource?: string;
  sourcePage: number;
  imageUrl?: string;
  practiceQuestion: {
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  };
}

export interface GrammarTopic {
  id: string;
  topicName: string;
  topicNameKn?: string;
  simpleExplanation: string;
  kannadaSupport?: string;
  sourceExamples: string[];
  sourcePage: number;
  practiceQuestions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

export interface TextbookExerciseItem {
  id: string;
  exerciseNumber: string;
  sectionTitle: string;
  originalInstructions: string;
  originalQuestion: string;
  interactionType:
    | 'multiple_choice'
    | 'fill_in_blanks'
    | 'matching'
    | 'drag_and_drop'
    | 'sequencing'
    | 'picture_identification'
    | 'text_entry'
    | 'open_response'
    | 'speaking'
    | 'drawing';
  options?: string[];
  wordBank?: string[];
  matchPairs?: MatchPair[];
  sequenceItems?: string[];
  imageUrl?: string;
  visualKey?: string;
  guideTemplate?: 'hands' | 'face' | 'greeting_card' | 'rainbow' | 'apple' | 'free';
  oralPrompts?: string[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  explanation?: string;
  explanationKn?: string;
  sourcePage: number;
  needsTeacherReview: boolean;
  teacherApproved?: boolean;
}

export interface InteractiveGameConfig {
  id: string;
  title: string;
  titleKn?: string;
  gameType: InteractiveGameType;
  category: string;
  sectionLabel?: string;
  imageUrl?: string;
  instructions: string;
  instructionsKn?: string;
  sourcePages: number[];
  // Game payload data (at least one populated depending on gameType)
  pairs?: MatchPair[]; // matching_challenge, memory_cards
  categories?: string[]; // drag_drop_classify
  classifyItems?: DragDropItem[]; // drag_drop_classify
  wordItems?: Array<{
    word: string;
    clue: string;
    clueKn?: string;
    missingPattern?: string;
    imageUrl?: string;
    visualKey?: string;
  }>; // jumbled_words, missing_letters, fill_missing_word, word_hunt, picture_detective
  sequenceSteps?: Array<{ label: string; detail?: string }>; // sequence_challenge, timeline_map_challenge
  quizQuestions?: Array<{
    prompt: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    imageUrl?: string;
    visualKey?: string;
  }>; // quiz_challenge, number_puzzle, picture_detective
}

export interface LbaQuestionItem {
  id: string;
  sourceLbaDocumentId: string;
  sourcePage: number;
  sectionTitle?: string;
  originalQuestionNumber: string;
  originalQuestionText: string;
  instructions?: string;
  passage?: string;
  interactionType: LbaInteractionType;
  options?: string[];
  wordBank?: string[];
  matchPairs?: MatchPair[];
  sequenceItems?: string[];
  targetWord?: string; // for jumbled_words / missing_letters
  imageUrl?: string;
  visualKey?: string;
  guideTemplate?: 'hands' | 'face' | 'greeting_card' | 'rainbow' | 'apple' | 'free';
  oralPrompts?: string[];
  imageLabel?: ImageAdaptationLabel;
  // STRICT: NO difficulty codes, NO printed marks, NO LO codes, NO competency codes!
  verificationLevel: LbaAnswerVerificationLevel;
  verifiedAnswer?: string;
  acceptedAnswers?: string[];
  explanation: string;
  explanationKn?: string;
  needsTeacherReview: boolean;
  teacherApproved: boolean;
  teacherReviewNote?: string;
}

export interface UnitTestQuestion {
  id: string;
  sectionTitle: string;
  questionNumber: number;
  marks: number; // Sum across all questions MUST strictly equal 30
  questionType: 'multiple_choice' | 'true_false' | 'fill_in_blanks' | 'matching' | 'short_answer' | 'numerical' | 'writing_application';
  prompt: string;
  promptKn?: string;
  options?: string[];
  matchPairs?: MatchPair[];
  imageUrl?: string;
  correctAnswer?: string;
  acceptedAnswers?: string[];
  rubricHint?: string;
  isSubjective: boolean;
  sourcePage: number;
}

export interface UnitTestConfig {
  title: string;
  titleKn?: string;
  totalMarks: 30;
  passingMarks: number;
  instructions: string;
  instructionsKn?: string;
  sections: Array<{
    title: string;
    marks: number;
  }>;
  questions: UnitTestQuestion[];
  teacherApproved: boolean;
}

export interface StageConfig {
  scenesRequired: boolean;
  vocabularyRequired: boolean;
  grammarRequired: boolean;
  exercisesRequired: boolean;
  gamesRequired: boolean;
  lbaRequired: boolean;
  masteryThresholdPercent: number; // default 80
}

export interface TeacherCorrectionEntry {
  id: string;
  timestamp: string;
  actorUid: string;
  actorName: string;
  section: string;
  summary: string;
}

export interface PoetIntroductionInfo {
  poetName: string;
  poetNameKn?: string;
  portraitUrl?: string;
  lifePeriod?: string;
  lifePeriodKn?: string;
  lifeIntroduction?: string;
  lifeIntroductionKn?: string;
  childhoodAndEducation?: string;
  childhoodAndEducationKn?: string;
  literaryContribution?: string;
  literaryContributionKn?: string;
  importantWorks?: string[];
  importantWorksKn?: string[];
  achievementsAndFacts?: string[];
  achievementsAndFactsKn?: string[];
  connectionWithPoem: string;
  connectionWithPoemKn?: string;
  availabilityNote?: string;
  availabilityNoteKn?: string;
  sourceAttribution: string;
}

export type QuestionBankMarks = 0 | 1 | 2 | 3 | 4;
export type QuestionBankOrigin = 'original_textbook' | 'additional_practice';

export interface QuestionBankQuestion {
  id: string;
  lessonId: string;
  unitId: string;
  classId: string;
  subjectId: string;
  lessonTitleEn: string;
  lessonTitleKn?: string;
  marks: QuestionBankMarks;
  origin: QuestionBankOrigin;
  categoryLabel: string;
  categoryLabelKn?: string;
  prompt: string;
  promptKn?: string;
  instructions?: string;
  instructionsKn?: string;
  sourcePage?: number;
  imageUrl?: string;
  visualKey?: string;
  options?: string[];
  expectedAnswer?: string;
  expectedAnswerKn?: string;
  acceptedAnswers?: string[];
  guidanceTip?: string;
  guidanceTipKn?: string;
  isOral?: boolean;
  teacherTip?: string;
  teacherTipKn?: string;
}

export interface QuestionBankAttempt {
  questionId: string;
  marks: QuestionBankMarks;
  origin: QuestionBankOrigin;
  studentAnswer: string;
  status: 'draft' | 'submitted_correct' | 'submitted_needs_revision' | 'submitted_self_review';
  attemptsCount: number;
  needsRevision: boolean;
  updatedAt: string;
  submittedAt?: string;
  previousAnswers?: string[];
  firstAttemptCorrect?: boolean | null;
}

export interface StudentVoicePreferences {
  language: 'kn' | 'en';
  gender: 'female' | 'male';
  speed: 'slow' | 'normal';
  volume: number;
  selectedVoiceId?: string;
  updatedAt: string;
}

export interface WritingPracticeItemProgress {
  itemId: string;
  tab: 'alphabet' | 'word' | 'sentence';
  typedValue?: string;
  traced?: boolean;
  completed: boolean;
  attempts: number;
  updatedAt: string;
}

export interface WritingPracticeProgress {
  lastTab: 'alphabet' | 'word' | 'sentence';
  lastSubMode?: string;
  items: Record<string, WritingPracticeItemProgress>;
  completedCount: number;
  updatedAt: string;
}

export interface LessonLearningPackage {
  id: string; // stable: pkg-{lessonId}
  analysisId?: string;
  classId: string;
  subjectId: string;
  academicYearId?: string;
  textbookId: string;
  unitId: string;
  lessonId: string;
  sourceDocumentId: string;
  sourceLbaDocumentId?: string;
  sourcePages: number[];
  titleEn: string;
  titleKn?: string;
  poetInfo?: PoetIntroductionInfo;
  pedagogyProfile: SubjectPedagogyProfile;
  lessonFormat: LessonFormatType;
  languageMode: LanguageMode;
  stageConfig: StageConfig;
  scenes: LessonScene[];
  vocabulary: VocabularyItem[];
  grammarTopics: GrammarTopic[];
  textbookExercises: TextbookExerciseItem[];
  interactiveGames: InteractiveGameConfig[];
  lbaItems: LbaQuestionItem[];
  unitTest: UnitTestConfig;
  reviewStatus: 'pending_review' | 'needs_revision' | 'approved';
  approvalStatus: 'draft' | 'approved';
  publicationStatus: PublishStatus;
  unreadablePages?: number[];
  teacherCorrections?: TeacherCorrectionEntry[];
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// =============================================================================
// PERMANENT STUDENT IDENTITY, PROGRESS, GAMES, LBA & UNIT TEST RECORDS
// =============================================================================

export type StudentProfileStatus = 'active' | 'graduated' | 'inactive' | 'left_with_tc';

export type StudentAdmissionStatus = 'continuous' | 'left_with_tc';

export interface StudentPromotionEntry {
  eventType?: 'promoted' | 'graduated' | 'left_with_tc' | 'readmitted';
  fromClassId: string;
  fromClassName: string;
  toClassId: string; // 'graduated' when finishing Class 8, 'left_with_tc' when leaving school
  toClassName: string;
  fromAcademicYearId?: string;
  toAcademicYearId?: string;
  tcNumber?: string;
  tcDate?: string;
  tcReason?: string;
  promotedAt: string;
  promotedBy: string;
  promotedByName?: string;
}

export interface StudentIdentityProfile {
  id: string; // secret-prefixed deterministic resumeKeyId: stu-xxxx-xxxx-xxxx
  resumeCode: string; // display code: SL-XXXX-XXXX-XXXX
  resumeKeyId: string; // matches document id
  userId?: string;
  displayName: string;
  classId: string;
  className?: string;
  rollNumber: string;
  section: string;
  whatsappNumber?: string;
  academicYearId?: string;
  schoolId?: string;
  schoolName?: string;
  schoolAddress?: string;
  status?: StudentProfileStatus;
  admissionStatus?: StudentAdmissionStatus;
  tcNumber?: string;
  tcDate?: string;
  tcReason?: string;
  leftAt?: string;
  disabledClassIds?: string[];
  promotionHistory?: StudentPromotionEntry[];
  preferredLanguage: LanguageMode;
  enrolledLessonIds: string[]; // bounded <= 100 for safe getDoc lookup without list
  rosterVerified: boolean;
  voicePreferences?: StudentVoicePreferences;
  writingPracticeProgress?: WritingPracticeProgress;
  firstLoginAt?: string;
  lastActiveAt?: string;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type LearningStageId =
  | 'scenes'
  | 'self_read'
  | 'poet_intro'
  | 'vocabulary'
  | 'classroom_pack'
  | 'grammar'
  | 'exercises'
  | 'games'
  | 'question_bank'
  | 'lba'
  | 'unit_test';

export interface SelfReadCheckResult {
  answered: number;
  correct: number;
  total: number;
  updatedAt: string;
}

export interface SceneAttemptSummary {
  sceneId: string;
  sceneNumber: number;
  answeredCount: number;
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  passed: boolean;
  missedConcepts: string[];
  answers: Record<string, string>;
  attempts: number;
  completedAt?: string;
  firstAttemptScorePercent?: number;
  firstAttemptCorrectCount?: number;
  firstAttemptResults?: Record<string, boolean>;
  vocabFirstAttempts?: Record<string, boolean>;
  grammarFirstAttempts?: Record<string, boolean>;
}

export interface LbaQuestionAttempt {
  questionId: string;
  originalQuestionNumber: string;
  studentAnswer: string;
  isCorrect: boolean | null; // null when pending teacher review
  status: 'correct' | 'incorrect' | 'pending_teacher_review' | 'reviewed';
  attempts: number;
  firstAttemptCorrect?: boolean | null;
  teacherFeedback?: string;
  teacherScore?: number;
  updatedAt: string;
}

export interface GamePlaySummary {
  gameId: string;
  gameTitle: string;
  gameCategory: string;
  attempts: number;
  firstAttemptScorePercent?: number;
  bestScorePercent: number;
  completed: boolean;
  timeSpentSeconds: number;
  lastPlayedAt: string;
}

export interface StudentLearningProgressRecord {
  id: string; // `${studentProfileId}__${lessonId}`
  studentProfileId: string;
  studentName: string;
  rollNumber: string;
  section: string;
  classId: string;
  subjectId: string;
  textbookId: string;
  unitId: string;
  lessonId: string;
  lessonTitle: string;
  academicYearId?: string;
  currentStage: LearningStageId;
  currentSceneIndex: number;
  currentLbaIndex: number;
  completedSceneIds: string[];
  sceneAttempts: Record<string, SceneAttemptSummary>;
  poetIntroCompleted?: boolean;
  selfReadCompletedSegmentIds?: string[];
  selfReadLastSegmentId?: string;
  selfReadLastSentenceIdx?: number;
  selfReadCheckResults?: Record<string, SelfReadCheckResult>;
  selfReadCompleted?: boolean;
  selfReadCompletedAt?: string;
  vocabularyCompletedIds: string[];
  vocabularyCompleted: boolean;
  grammarCompletedIds: string[];
  grammarCompleted: boolean;
  exerciseAnswers: Record<
    string,
    {
      answer: string;
      status: 'correct' | 'incorrect' | 'pending_review';
      attempts?: number;
      firstAttemptCorrect?: boolean;
      firstAttemptAnswer?: string;
      updatedAt: string;
    }
  >;
  exercisesCompleted: boolean;
  gamePlays: Record<string, GamePlaySummary>;
  gamesCompleted: boolean;
  questionBankAttempts?: Record<string, QuestionBankAttempt>;
  questionBankCompleted?: boolean;
  lbaAttempts: Record<string, LbaQuestionAttempt>;
  lbaCompleted: boolean;
  unitTestUnlocked: boolean;
  unitTestSubmitted: boolean;
  unitTestAttemptId?: string;
  overallPercent: number;
  lastCompletedActivity: string;
  lastActiveAt: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UnitTestResponseItem {
  questionId: string;
  sectionTitle: string;
  questionNumber: number;
  maxMarks: number;
  isSubjective: boolean;
  studentAnswer: string;
  awardedMarks: number | null; // null until teacher evaluates subjective
  evaluationStatus: 'auto_scored' | 'pending_teacher_review' | 'teacher_evaluated';
  teacherComment?: string;
}

export interface StudentUnitTestAttemptRecord {
  id: string; // `${studentProfileId}__${lessonId}__attempt-${n}`
  studentProfileId: string;
  studentName: string;
  rollNumber: string;
  section: string;
  classId: string;
  subjectId: string;
  textbookId: string;
  unitId: string;
  lessonId: string;
  lessonTitle: string;
  academicYearId?: string;
  attemptNumber: number;
  totalMarks: 30;
  objectiveMarksAwarded: number;
  subjectiveMarksAwarded: number;
  finalMarks: number | null; // Strictly null while any subjective response is pending review
  sectionMarks: Record<string, { awarded: number; max: number }>;
  responses: UnitTestResponseItem[];
  evaluationStatus: 'auto_evaluated' | 'pending_teacher_review' | 'evaluated';
  pendingTeacherReviewCount: number;
  retakeAllowed: boolean;
  teacherRemarks?: string;
  evaluatedBy?: string;
  submittedAt: string;
  evaluatedAt?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
