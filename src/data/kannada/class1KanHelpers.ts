import imgVandane from '../../assets/images/c1_kan_vandane_school_1797438846251.jpg';
import imgSahakaara from '../../assets/images/c1_kan_sahakaara_village_1797438847166.jpg';
import imgSahakaaraBirds from '../../assets/images/kan_sahakaara_birds_1797771689470.jpg';
import imgOotadaAata from '../../assets/images/c1_kan_ootada_aata_1797438848185.jpg';
import imgKothiAlilu from '../../assets/images/c1_kan_kothi_alilu_1797438847844.jpg';
import imgChandira from '../../assets/images/c1_kan_chandira_night_1797438846037.jpg';
import imgMolaSigadi from '../../assets/images/c1_kan_mola_sigadi_1797438845445.jpg';
import imgHudotaGarden from '../../assets/images/c1_kan_hudota_garden_1797492134820.jpg';
import imgSigadiChain from '../../assets/images/c1_kan_sigadi_chain_1797492135289.jpg';
import imgVivekanandaSchool from '../../assets/images/c1_kan_vivekananda_school_1797492135722.jpg';
import imgSummerVillage from '../../assets/images/c1_kan_summer_village_1797492139078.jpg';
import imgVandaneHeroes from '../../assets/images/kan_vandane_heroes_1797560629256.jpg';
import imgShankarappaHome from '../../assets/images/kan_shankarappa_home_1797560629955.jpg';
import imgMoladaMariRabbit from '../../assets/images/kan_molada_mari_rabbit_1797560630782.jpg';
import imgKothiAliluTickle from '../../assets/images/kan_kothi_alilu_tickle_1797561424558.jpg';
import imgHudotaWatering from '../../assets/images/kan_hudota_watering_garden_1797561425580.jpg';
import imgAbbasFruitShop from '../../assets/images/kan_abbas_fruit_shop_1797561423695.jpg';
import imgKanHandwashing from '../../assets/images/kan_handwashing_scene_1797771689226.jpg';
import imgKanRekhabhyasa from '../../assets/images/kan_rekhabhyasa_writing_1797771689768.jpg';
import imgKanNamaste from '../../assets/images/kan_namaste_respect_1797771689595.jpg';

import type {
  InteractiveGameConfig,
  LbaQuestionItem,
  LessonLearningPackage,
  LessonScene,
  SceneQuestion,
  TextbookExerciseItem,
  UnitTestConfig,
  UnitTestQuestion,
  VocabularyItem,
  GrammarTopic,
} from '../../types/step4';
import { shuffleMcqOptions } from '../../utils/optionShuffle';

// STRICT: Every single image here is authentic Karnataka/Kannada artwork — zero English c1_eng_* imports!
export const KAN_IMAGES = {
  vandane: imgVandane,
  vandaneHeroes: imgVandaneHeroes,
  sahakaara: imgSahakaara,
  ootadaAata: imgOotadaAata,
  kothiAlilu: imgKothiAlilu,
  kothiAliluTickle: imgKothiAliluTickle,
  chandira: imgChandira,
  molaSigadi: imgMolaSigadi,
  moladaMariRabbit: imgMoladaMariRabbit,
  shankarappaHome: imgShankarappaHome,
  washingHands: imgKanHandwashing,
  fruitMarket: imgAbbasFruitShop,
  abbasFruitShop: imgAbbasFruitShop,
  grandpaFarm: imgSummerVillage,
  sparrowFamily: imgSahakaaraBirds,
  politeNamaste: imgKanNamaste,
  butterfliesMonkeys: imgHudotaGarden,
  hudotaGarden: imgHudotaGarden,
  hudotaWatering: imgHudotaWatering,
  sigadiChain: imgSigadiChain,
  vivekanandaSchool: imgVivekanandaSchool,
  summerVillage: imgSummerVillage,
  foodWeEat: imgOotadaAata,
  fourSeasons: imgSummerVillage,
  greetings: imgKanRekhabhyasa,
  playgroundHopscotch: imgKanRekhabhyasa,
  anandiPainting: imgKanRekhabhyasa,
  funWithPictures: imgAbbasFruitShop,
};

export interface CuratedKannadaBlueprint {
  key: string;
  matchKeywords: string[];
  unitNumber: number;
  lessonOrder: number;
  titleEn: string;
  titleKn: string;
  lessonFormat: LessonLearningPackage['lessonFormat'];
  coverImageUrl: string;
  sourcePages: number[];
  scenes: LessonScene[];
  vocabulary: VocabularyItem[];
  grammarTopics: GrammarTopic[];
  textbookExercises: TextbookExerciseItem[];
  interactiveGames: InteractiveGameConfig[];
  lbaItems: LbaQuestionItem[];
  unitTest: UnitTestConfig;
}

export const KANNADA_LANGUAGE_PEDAGOGY = {
  pedagogyType: 'language' as const,
  teachingApproachTitle: 'ಚಿತ್ರ-ಕಥೆ ಮತ್ತು ಆಟದ ಮೂಲಕ ಸವಿ ಕನ್ನಡ ಕಲಿಕೆ',
  teachingApproachDescription:
    'ಹಂತ-ಹಂತದ ಚಿತ್ರ ಸಹಿತ ಪದ್ಯ-ಗದ್ಯ ಕಲಿಕೆ, ಕೇಳಿ ಕಲಿಯುವ ಹೊಸ ಪದಗಳು, ಸರಳ ವ್ಯಾಕರಣ, ರೇಖಾಭ್ಯಾಸ-ಮೌಖಿಕ ಅಭ್ಯಾಸ, ಎಲ್.ಬಿ.ಎ ಆಟಗಳು ಮತ್ತು 30 ಅಂಕಗಳ ಘಟಕ ಪರೀಕ್ಷೆ.',
  enabledStrategies: [
    'ಹಂತ-ಹಂತದ ಚಿತ್ರ ಸಹಿತ ಪಾಠ ಓದುವಿಕೆ',
    'ಧ್ವನಿ ಸಹಿತ ಪದ-ಅಕ್ಷರ ಕಲಿಕೆ',
    'ಆಟದ ಮೂಲಕ ಅಕ್ಷರ ಮತ್ತು ಪದ ಅಭ್ಯಾಸ',
    'ಎಲ್.ಬಿ.ಎ (LBA) ಆಟದ ಅಭ್ಯಾಸ ಹಂತಗಳು',
  ],
  includeGrammarSection: true,
  supportLanguage: 'kn' as const,
};

export const KANNADA_DEFAULT_STAGE_CONFIG = {
  scenesRequired: true,
  vocabularyRequired: true,
  grammarRequired: true,
  exercisesRequired: true,
  gamesRequired: true,
  lbaRequired: true,
  masteryThresholdPercent: 60,
};

export function knMcq(
  id: string,
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'multiple_choice',
    prompt,
    promptKn: prompt,
    instructions: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ.',
    sourcePage,
    options: shuffleMcqOptions(options, correctAnswer, id),
    correctAnswer,
    explanation,
    explanationKn: explanation,
    conceptTag,
  };
}

export function knTf(
  id: string,
  prompt: string,
  correct: 'ಸರಿ' | 'ತಪ್ಪು',
  explanation: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'true_false',
    prompt,
    promptKn: prompt,
    instructions: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಆರಿಸಿ.',
    sourcePage,
    options: ['ಸರಿ', 'ತಪ್ಪು'],
    correctAnswer: correct,
    explanation,
    explanationKn: explanation,
    conceptTag,
  };
}

export function knFill(
  id: string,
  prompt: string,
  correctAnswer: string,
  acceptedAnswers: string[],
  explanation: string,
  conceptTag: string,
  sourcePage: number
): SceneQuestion {
  return {
    id,
    format: 'fill_in_blanks',
    prompt,
    promptKn: prompt,
    instructions: 'ಬಿಟ್ಟ ಸ್ಥಳವನ್ನು ಸರಿಯಾದ ಪದದಿಂದ ತುಂಬಿರಿ.',
    sourcePage,
    correctAnswer,
    acceptedAnswers,
    explanation,
    explanationKn: explanation,
    conceptTag,
  };
}

export function knScene(
  id: string,
  sceneNumber: number,
  titleKn: string,
  sceneKind: LessonScene['sceneKind'],
  sourcePage: number,
  introductionKn: string,
  originalSourceText: string,
  stepByStepExplanation: string[],
  simpleExplanation: string,
  examplesFromTextbook: string[],
  keyTerms: string[],
  imageUrl: string,
  imageCaption: string,
  activityTitle: string,
  activityKind: LessonScene['interactiveActivity']['activityKind'],
  prompts: string[],
  expectedTakeaway: string,
  questions: SceneQuestion[]
): LessonScene {
  return {
    id,
    sceneNumber,
    title: titleKn,
    titleKn,
    sceneKind,
    sourcePage,
    introduction: introductionKn,
    introductionKn,
    originalSourceText,
    stepByStepExplanation,
    simpleExplanation,
    kannadaSupport: stepByStepExplanation.join(' '),
    examplesFromTextbook,
    keyTerms,
    image: {
      publicUrl: imageUrl,
      caption: imageCaption,
      label: 'AI_GENERATED_ADAPTATION',
    },
    interactiveActivity: {
      title: activityTitle,
      instructions: activityTitle,
      instructionsKn: activityTitle,
      activityKind,
      prompts,
      expectedTakeaway,
    },
    questions,
  };
}

export function knVocab(
  id: string,
  word: string,
  meaning: string,
  exampleFromSource: string,
  sourcePage: number,
  prompt: string,
  options: string[],
  correctAnswer: string,
  explanation: string
): VocabularyItem {
  return {
    id,
    word,
    meaning,
    simpleExplanation: meaning,
    kannadaMeaning: meaning,
    exampleFromSource,
    sourcePage,
    practiceQuestion: {
      prompt,
      options: shuffleMcqOptions(options, correctAnswer, `${id}-vocab`) || options,
      correctAnswer,
      explanation,
    },
  };
}

export function knLbaMcq(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  options: string[],
  answer: string,
  explanation: string,
  page: number,
  visualKey?: string,
  imageUrl?: string
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: imageUrl ? 'picture_question' : 'multiple_choice',
    visualKey,
    imageUrl,
    options: shuffleMcqOptions(options, answer, id),
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: answer,
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaTf(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  answer: 'ಸರಿ' | 'ತಪ್ಪು',
  explanation: string,
  page: number
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'true_false',
    options: ['ಸರಿ', 'ತಪ್ಪು'],
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: answer,
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaFill(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  answer: string,
  wordBank: string[],
  explanation: string,
  page: number
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'fill_in_blanks',
    wordBank,
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: answer,
    acceptedAnswers: [answer],
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaWord(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  targetWord: string,
  explanation: string,
  page: number,
  visualKey?: string
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'jumbled_words',
    targetWord,
    visualKey,
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: targetWord,
    acceptedAnswers: [targetWord],
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaMatch(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  matchPairs: Array<{ left: string; right: string; visualKey?: string }>,
  explanation: string,
  page: number
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'matching',
    matchPairs,
    verificationLevel: 'LEVEL_2_TEXTBOOK_VERIFIED',
    verifiedAnswer: matchPairs.map((p) => `${p.left}=${p.right}`).join(', '),
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaSpeak(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  oralPrompts: string[],
  expected: string,
  explanation: string,
  page: number
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'speaking',
    oralPrompts,
    verificationLevel: 'LEVEL_5_SUBJECTIVE_REVIEW',
    verifiedAnswer: expected,
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function knLbaDraw(
  id: string,
  num: string,
  sectionTitle: string,
  question: string,
  guideTemplate: 'hands' | 'face' | 'greeting_card' | 'rainbow' | 'apple' | 'free',
  explanation: string,
  page: number
): LbaQuestionItem {
  return {
    id,
    sourceLbaDocumentId: 'curated-c1-kan-lba',
    sourcePage: page,
    sectionTitle,
    originalQuestionNumber: num,
    originalQuestionText: question,
    interactionType: 'drawing',
    guideTemplate,
    verificationLevel: 'LEVEL_5_SUBJECTIVE_REVIEW',
    explanation,
    explanationKn: explanation,
    needsTeacherReview: false,
    teacherApproved: true,
  };
}

export function buildKannada30MarkTest(
  titleKn: string,
  mcqs: Array<{ prompt: string; options: string[]; correct: string; page: number }>,
  fills: Array<{ prompt: string; correct: string; accepted?: string[]; page: number }>,
  tfs: Array<{ prompt: string; correct: 'ಸರಿ' | 'ತಪ್ಪು'; page: number }>,
  shorts: Array<{ prompt: string; hint: string; page: number }>
): UnitTestConfig {
  const questions: UnitTestQuestion[] = [];
  let qNum = 1;

  mcqs.slice(0, 5).forEach((m, idx) => {
    const qId = `kut-mcq-${idx + 1}`;
    questions.push({
      id: qId,
      sectionTitle: 'ವಿಭಾಗ ಅ: ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ',
      questionNumber: qNum++,
      marks: 2,
      questionType: 'multiple_choice',
      prompt: m.prompt,
      promptKn: m.prompt,
      options: shuffleMcqOptions(m.options, m.correct, `${titleKn}-${qId}-${m.prompt}`),
      correctAnswer: m.correct,
      isSubjective: false,
      sourcePage: m.page,
    });
  });

  fills.slice(0, 4).forEach((f, idx) => {
    questions.push({
      id: `kut-fill-${idx + 1}`,
      sectionTitle: 'ವಿಭಾಗ ಆ: ಬಿಟ್ಟ ಸ್ಥಳವನ್ನು ಸೂಕ್ತ ಪದದಿಂದ ತುಂಬಿರಿ',
      questionNumber: qNum++,
      marks: 2,
      questionType: 'fill_in_blanks',
      prompt: f.prompt,
      promptKn: f.prompt,
      correctAnswer: f.correct,
      acceptedAnswers: f.accepted || [f.correct],
      isSubjective: false,
      sourcePage: f.page,
    });
  });

  tfs.slice(0, 3).forEach((tf, idx) => {
    questions.push({
      id: `kut-tf-${idx + 1}`,
      sectionTitle: 'ವಿಭಾಗ ಇ: ಸರಿ ಅಥವಾ ತಪ್ಪು ಗುರುತಿಸಿ',
      questionNumber: qNum++,
      marks: 2,
      questionType: 'true_false',
      prompt: tf.prompt,
      promptKn: tf.prompt,
      options: ['ಸರಿ', 'ತಪ್ಪು'],
      correctAnswer: tf.correct,
      isSubjective: false,
      sourcePage: tf.page,
    });
  });

  shorts.slice(0, 2).forEach((s, idx) => {
    questions.push({
      id: `kut-short-${idx + 1}`,
      sectionTitle: 'ವಿಭಾಗ ಈ: ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿ',
      questionNumber: qNum++,
      marks: 3,
      questionType: 'short_answer',
      prompt: s.prompt,
      promptKn: s.prompt,
      rubricHint: s.hint,
      isSubjective: true,
      sourcePage: s.page,
    });
  });

  return {
    title: `${titleKn} — ಘಟಕ ಪರೀಕ್ಷೆ`,
    titleKn: `${titleKn} — ಘಟಕ ಪರೀಕ್ಷೆ`,
    totalMarks: 30,
    passingMarks: 12,
    instructions:
      'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಗಮನವಿಟ್ಟು ಉತ್ತರಿಸಿ. ಉತ್ತರಿಸುವ ಮೊದಲು ಪ್ರತಿ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ ಅಥವಾ ಎರಡು ಬಾರಿ ಓದಿ.',
    instructionsKn:
      'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಗಮನವಿಟ್ಟು ಉತ್ತರಿಸಿ. ಉತ್ತರಿಸುವ ಮೊದಲು ಪ್ರತಿ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ ಅಥವಾ ಎರಡು ಬಾರಿ ಓದಿ.',
    sections: [
      { title: 'ವಿಭಾಗ ಅ: ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ', marks: 10 },
      { title: 'ವಿಭಾಗ ಆ: ಬಿಟ್ಟ ಸ್ಥಳವನ್ನು ಸೂಕ್ತ ಪದದಿಂದ ತುಂಬಿರಿ', marks: 8 },
      { title: 'ವಿಭಾಗ ಇ: ಸರಿ ಅಥವಾ ತಪ್ಪು ಗುರುತಿಸಿ', marks: 6 },
      { title: 'ವಿಭಾಗ ಈ: ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿ', marks: 6 },
    ],
    questions,
    teacherApproved: true,
  };
}
