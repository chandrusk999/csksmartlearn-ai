import imgGrandpaFarm from '../assets/images/c1_eng_grandpa_farm_1797344658844.jpg';
import imgFarmPond from '../assets/images/eng_farm_animals_pond_1797561422787.jpg';
import imgPictureNature from '../assets/images/eng_picture_time_nature_1797561420969.jpg';
import imgPictureTime from '../assets/images/c1_eng_picture_time_1797426819167.jpg';

export const FARM_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr105_71b95273.pdf';

export const FARM_IMAGES = {
  grandpaFarm: imgGrandpaFarm,
  farmPond: imgFarmPond,
  natureBirds: imgPictureNature,
  jungleAnimals: imgPictureTime,
} as const;

export type FarmActivityKind =
  | 'farm_sound_song'
  | 'farm_colour_name'
  | 'jaggu_animals_reader'
  | 'birds_colour_words'
  | 'wild_final_pairtalk'
  | 'spot_elephants_prepositions';

export interface FarmTeachingStep {
  id: string;
  stepNumber: number;
  label: string;
  teacherInstructionKn: string;
  explainScriptEn: string;
  englishContent: string;
  action: string;
  expectedResponse: string;
  audioText: string;
  emoji?: string;
}

export interface FarmBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn: string;
  pdfPage?: number;
  imageUrl?: string;
  emoji?: string;
  isOriginalPdf: boolean;
}

export interface FarmCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface FarmWarmUp {
  type: string;
  title: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickAnswer?: string;
}

export interface FarmSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  pdfPages: number[];
  contentMode: 'poem' | 'story' | 'lesson';
  activityKind: FarmActivityKind;
  durationMinutes: number;
  coverImageUrl: string;
  keyWords: string[];
  importantSentences: string[];
  warmUp: FarmWarmUp;
  teachingSteps: FarmTeachingStep[];
  bigBookSlides: FarmBigBookSlide[];
  checkQuestions: FarmCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

export const FARM_SCENES: FarmSceneData[] = [
  // =========================================================================
  // SESSION 1 — A Farm (Let us sing, p. 75, PDF p. 1)
  // =========================================================================
  {
    id: 'farm-s1',
    sceneNumber: 1,
    title: 'A Farm — Song & Animal Sounds',
    titleKn: 'ಒಂದು ತೋಟ — ಹಾಡು ಮತ್ತು ಪ್ರಾಣಿಗಳ ಧ್ವನಿ',
    pagesLabel: 'p. 75',
    pdfPages: [1],
    contentMode: 'poem',
    activityKind: 'farm_sound_song',
    durationMinutes: 40,
    coverImageUrl: imgGrandpaFarm,
    keyWords: ['farm', 'grandpa', 'cow', 'hen', 'moo-moo', 'cluck-cluck', 'cat', 'horse', 'dog'],
    importantSentences: [
      'My dear grandpa had a farm, E-I-E-I-O.',
      'And on that farm, he had a cow.',
      'With a moo-moo here and a moo-moo there.',
      'And on that farm, he had a hen.',
      'With a cluck-cluck here and a cluck-cluck there.',
    ],
    warmUp: {
      type: 'sound_echo',
      title: 'Grandpa’s Morning Sound Echo!',
      prompt: 'Close your eyes and pretend we just woke up on Grandpa’s sunny farm! Echo two gentle animal sounds softly with me.',
      promptKn: 'ಕಣ್ಣು ಮುಚ್ಚಿ ತಾತನ ಸುಂದರ ತೋಟಕ್ಕೆ ಹೋದೆವು ಎಂದು ಊಹಿಸಿಕೊಳ್ಳಿ! ನನ್ನ ಜೊತೆ ಎರಡು ಪ್ರಾಣಿಗಳ ಧ್ವನಿಯನ್ನು ಮೆತ್ತಗೆ ಅನುಕರಿಸಿ.',
      actionCue: 'Cup hands near ears, listen, and softly echo moo-moo and cluck-cluck!',
      quickQuestion: 'Which farm animal says moo-moo?',
      quickAnswer: 'A cow!',
    },
    teachingSteps: [
      {
        id: 'farm-s1-t1',
        stepNumber: 1,
        label: 'Stanza 1: Grandpa’s Cow',
        teacherInstructionKn: 'ಪುಟ 75ರ ಮೊದಲ ಚರಣದ ಎಲ್ಲಾ ಸಾಲುಗಳನ್ನು ತಾಳಬದ್ಧವಾಗಿ ಓದಿ ಹಾಡಿ. "moo-moo" ಎನ್ನುವಾಗ ಮಕ್ಕಳಿಂದ ನಗುತ್ತಾ ಅಭಿನಯ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Look at Grandpa’s green farm! Sing every textbook line slowly with me: "My dear grandpa had a farm, E-I-E-I-O. And on that farm, he had a cow. With a moo-moo here, and a moo-moo there!"',
        englishContent: 'My dear grandpa had a farm.\nE-I-E-I-O.\nAnd on that farm, he had a cow.\nE-I-E-I-O.\nWith a moo-moo here,\nAnd a moo-moo there.\nHere a moo, there a moo,\nEverywhere a moo-moo.\nMy dear grandpa had a farm.\nE-I-E-I-O.',
        action: 'Swing arms happily like a sunny farm and make a gentle cow moo!',
        expectedResponse: 'Moo-moo here, moo-moo there!',
        audioText: 'My dear grandpa had a farm, E-I-E-I-O. And on that farm, he had a cow, E-I-E-I-O. With a moo-moo here, and a moo-moo there. Here a moo, there a moo, everywhere a moo-moo. My dear grandpa had a farm, E-I-E-I-O.',
        emoji: '🐄',
      },
      {
        id: 'farm-s1-t2',
        stepNumber: 2,
        label: 'Stanza 2: Grandpa’s Hen',
        teacherInstructionKn: 'ಈಗ ಕೋಳಿಯ ಚರಣದ ಎಲ್ಲಾ ಸಾಲುಗಳನ್ನು ಪೂರ್ಣವಾಗಿ ಓದಿ ಹಾಡಿ. ರೆಕ್ಕೆಗಳಂತೆ ಕೈ ಬೀಸುತ್ತಾ "cluck-cluck" ಎಂದು ಹೇಳಿ.',
        explainScriptEn: 'Next on Grandpa’s farm, he had a hen! Sing every textbook line with wing flaps: "With a cluck-cluck here, and a cluck-cluck there. Here a cluck, there a cluck, everywhere a cluck-cluck!"',
        englishContent: 'My dear grandpa had a farm.\nE-I-E-I-O.\nAnd on that farm, he had a hen.\nE-I-E-I-O.\nWith a cluck-cluck here,\nAnd a cluck-cluck there.\nHere a cluck, there a cluck,\nEverywhere a cluck-cluck.\nMy dear grandpa had a farm.\nE-I-E-I-O.',
        action: 'Tuck thumbs under shoulders and flap wings with cluck-cluck!',
        expectedResponse: 'Cluck-cluck here, cluck-cluck there!',
        audioText: 'My dear grandpa had a farm, E-I-E-I-O. And on that farm, he had a hen, E-I-E-I-O. With a cluck-cluck here, and a cluck-cluck there. Here a cluck, there a cluck, everywhere a cluck-cluck. My dear grandpa had a farm, E-I-E-I-O.',
        emoji: '🐔',
      },
      {
        id: 'farm-s1-t3',
        stepNumber: 3,
        label: 'New Stanzas with Your Language Sounds',
        teacherInstructionKn: 'ಬೆಕ್ಕು (miaon-miaon / ಮ್ಯಾವ್-ಮ್ಯಾವ್), ನಾಯಿ (bow-wow / ಭೌ-ಭೌ), ಕುದುರೆ (neigh-neigh) ಸೇರಿಸಿ ಹಾಡನ್ನು ಮುಂದುವರೆಸಿ.',
        explainScriptEn: 'Now replace the animal with its sound and continue the rhyme! Say: "And on that farm, he had a cat. With a miaon-miaon here, and a miaon-miaon there!"',
        englishContent: 'And on that farm, he had a cat.\nWith a miaon-miaon here, and a miaon-miaon there.\nAlso try: dog – bow-wow · horse – neigh-neigh · goat – baa-baa',
        action: 'Pick a new animal card and sing one fresh verse together!',
        expectedResponse: 'With a miaon-miaon here and a miaon-miaon there!',
        audioText: 'And on that farm he had a cat, with a miaon-miaon here and a miaon-miaon there!',
        emoji: '🐱',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s1-bb1',
        title: 'A Farm — Stanza 1 (Cow)',
        word: 'cow · moo-moo',
        sentence: 'My dear grandpa had a farm, E-I-E-I-O. And on that farm, he had a cow — everywhere a moo-moo!',
        question: 'Who had a farm? What sound does the cow make?',
        teacherNoteKn: 'ತಾತ, ಪುಟ್ಟ ಹುಡುಗಿ, ಹಸು ಮತ್ತು ಹಸಿರು ತೋಟವನ್ನು ತೋರಿಸಿ ಪ್ರಶ್ನೆ ಕೇಳಿ.',
        teacherScriptEn: 'Point to Grandpa and the cow on page 75. Let the class sing moo-moo gently together.',
        pdfPage: 1,
        imageUrl: imgGrandpaFarm,
        emoji: '🐄',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s1-bb2',
        title: 'A Farm — Stanza 2 (Hen)',
        word: 'hen · cluck-cluck',
        sentence: 'And on that farm, he had a hen, E-I-E-I-O. With a cluck-cluck here and a cluck-cluck there!',
        question: 'Which other animals can you spot in the picture?',
        teacherNoteKn: 'ಚಿತ್ರದಲ್ಲಿ ಕಾಣುವ ಕೋಳಿ, ಕುದುರೆ ಮತ್ತು ನಾಯಿಯನ್ನು ಗುರುತಿಸಲು ಸಹಾಯ ಮಾಡಿ.',
        teacherScriptEn: 'Ask children to point to the hens, horse, and dog on Grandpa’s farm.',
        pdfPage: 1,
        imageUrl: imgFarmPond,
        emoji: '🐔',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s1-bb3',
        title: 'Make Your Own Verse!',
        word: 'cat · miaon-miaon',
        sentence: 'Replace the animals with their sounds and continue the rhyme. Example: cat – miaon-miaon!',
        question: 'What sound does a cat make in your language?',
        teacherNoteKn: 'ಮಕ್ಕಳ ಮಾತೃಭಾಷೆಯಲ್ಲೇ ಪ್ರಾಣಿಗಳ ಧ್ವನಿಯನ್ನು ಹೇಳಿ ಹೊಸ ಚರಣ ರಚಿಸಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Invite two children to pick an animal and lead the class in a brand-new verse.',
        pdfPage: 1,
        imageUrl: imgGrandpaFarm,
        emoji: '🎶',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s1-q1',
        format: 'mcq',
        prompt: 'Who had a farm in the song?',
        promptKn: 'ಹಾಡಿನಲ್ಲಿ ಯಾರಿಗೆ ತೋಟವಿತ್ತು?',
        options: ['Grandpa', 'Teacher', 'Driver', 'Doctor'],
        correctAnswer: 'Grandpa',
        teacherExplanation: 'The song begins: "My dear grandpa had a farm."',
      },
      {
        id: 'farm-s1-q2',
        format: 'mcq',
        prompt: 'What sound does the cow make in the song?',
        promptKn: 'ಹಸು ಯಾವ ಶಬ್ದ ಮಾಡುತ್ತದೆ?',
        options: ['moo-moo', 'cluck-cluck', 'miaon-miaon', 'bow-wow'],
        correctAnswer: 'moo-moo',
        teacherExplanation: 'A cow says "moo-moo".',
      },
      {
        id: 'farm-s1-q3',
        format: 'mcq',
        prompt: 'Which sound does the hen make?',
        promptKn: 'ಕೋಳಿ ಯಾವ ಶಬ್ದ ಮಾಡುತ್ತದೆ?',
        options: ['cluck-cluck', 'moo-moo', 'quack-quack', 'roar'],
        correctAnswer: 'cluck-cluck',
        teacherExplanation: 'A hen says "cluck-cluck".',
      },
      {
        id: 'farm-s1-q4',
        format: 'true_false',
        prompt: 'The cat example in the book says "miaon-miaon".',
        promptKn: 'ಪುಸ್ತಕದ ಬೆಕ್ಕಿನ ಉದಾಹರಣೆ "miaon-miaon" ಎಂದಿದೆ.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Page 75 gives the example: cat – miaon-miaon.',
      },
    ],
    revisionSummary: 'We sang "A Farm" (E-I-E-I-O) with cow (moo-moo), hen (cluck-cluck), and our own animal sounds!',
    revisionSummaryKn: 'ನಾವು "A Farm" ಹಾಡನ್ನು ಹಸು (moo-moo), ಕೋಳಿ (cluck-cluck) ಮತ್ತು ಇತರ ಪ್ರಾಣಿಗಳ ಧ್ವನಿಯೊಂದಿಗೆ ಹಾಡಿದೆವು!',
  },

  // =========================================================================
  // SESSION 2 — Colour the Farm & Name Animals (Let us do, p. 76, PDF p. 2)
  // =========================================================================
  {
    id: 'farm-s2',
    sceneNumber: 2,
    title: 'Colour the Farm & Name Animals',
    titleKn: 'ತೋಟಕ್ಕೆ ಬಣ್ಣ ಹಚ್ಚಿ ಮತ್ತು ಪ್ರಾಣಿಗಳ ಹೆಸರು ಹೇಳಿ',
    pagesLabel: 'p. 76',
    pdfPages: [2],
    contentMode: 'lesson',
    activityKind: 'farm_colour_name',
    durationMinutes: 40,
    coverImageUrl: imgFarmPond,
    keyWords: ['Cat', 'Cow', 'Goat', 'Pig', 'Hen', 'Cock', 'Sparrow'],
    importantSentences: [
      'Colour the farm and name the animals in the farm.',
      'Use this help box: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow.',
      'I can see a cow, a goat, a cat, a pig, a hen, a cock, and a sparrow on the farm!',
    ],
    warmUp: {
      type: 'spot_and_point',
      title: 'Farm Help-Box Treasure Hunt!',
      prompt: 'Today we become farm painters and animal spotters! Let us read all 7 Help Box words aloud while pointing to the air like a paintbrush.',
      promptKn: 'ಇಂದು ನಾವು ತೋಟದ ಚಿತ್ರಕಾರರಾಗೋಣ! ಹೆಲ್ಪ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿರುವ 7 ಹೆಸರುಗಳನ್ನು ಬಣ್ಣದ ಕುಂಚ ಹಿಡಿದಂತೆ ಗಾಳಿಯಲ್ಲಿ ತೋರಿಸುತ್ತಾ ಓದೋಣ.',
      actionCue: 'Wave your magic paintbrush hand once for every word: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow!',
      quickQuestion: 'How many words are inside the Help Box on page 76?',
      quickAnswer: 'Seven (7) words!',
    },
    teachingSteps: [
      {
        id: 'farm-s2-t1',
        stepNumber: 1,
        label: 'Read the Help Box Together',
        teacherInstructionKn: 'ಪುಟ 76 ರ ಹೆಲ್ಪ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿರುವ 7 ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ಮಕ್ಕಳಿಂದ ಪುನರಾವರ್ತಿಸಿ.',
        explainScriptEn: 'Read the textbook line on page 76: "Colour the farm and name the animals in the farm. Use this help box: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow."',
        englishContent: 'Colour the farm and name the animals in the farm.\nUse this help box: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow.',
        action: 'Tap each word card and imitate one tiny animal pose!',
        expectedResponse: 'Cat, Cow, Goat, Pig, Hen, Cock, Sparrow!',
        audioText: 'Colour the farm and name the animals in the farm. Use this help box: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow.',
        emoji: '📋',
      },
      {
        id: 'farm-s2-t2',
        stepNumber: 2,
        label: 'Spot Every Animal on the Farm',
        teacherInstructionKn: 'ತೋಟದ ಚಿತ್ರದಲ್ಲಿರುವ ಗೋವು, ಮೇಕೆಗಳು, ಬೆಕ್ಕು, ಹಂದಿ, ಕೋಳಿ, ಹುಂಜ, ಗುಬ್ಬಚ್ಚಿಗಳು ಮತ್ತು ಬಾತುಕೋಳಿಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        explainScriptEn: 'Look closely and say full sentences: "I can see a cow, a goat, a cat, a pig, a hen, a cock, and a sparrow on the farm!"',
        englishContent: 'I can see a cow, a goat, a cat, a pig, a hen, a cock, and a sparrow on the farm!',
        action: 'Invite students to come up and touch each animal on the picture.',
        expectedResponse: 'This is a goat! This is a cock! This is a sparrow!',
        audioText: 'I can see a cow, a goat, a cat, a pig, a hen, a cock, and a sparrow on the farm!',
        emoji: '🔎',
      },
      {
        id: 'farm-s2-t3',
        stepNumber: 3,
        label: 'Colour Neatly with Brush Sizes',
        teacherInstructionKn: 'ತೆಳುವಾದ (Thin), ಮಧ್ಯಮ (Medium) ಮತ್ತು ದಪ್ಪ (Thick) ಬ್ರಷ್‌ಗಳನ್ನು ಹಾಗೂ ಎರೇಸರ್ ಬಳಸಿ ತೋಟಕ್ಕೆ ಸುಂದರವಾಗಿ ಬಣ್ಣ ತುಂಬಲು ಹೇಳಿ.',
        explainScriptEn: 'Use a Thick brush for the sky and grass, Medium brush for the cow and roof, Thin brush for small sparrows, and Eraser if you go outside the lines!',
        englishContent: 'Colour the farm neatly and label the 7 animals from the Help Box.',
        action: 'Guide children to colour calmly inside our digital farm canvas or notebook.',
        expectedResponse: 'I coloured my farm green, brown, red, and blue!',
        audioText: 'Colour the farm neatly using thin, medium, and thick brushes.',
        emoji: '🎨',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s2-bb1',
        title: 'Let us do — Farm Colouring Sheet (p. 76)',
        word: 'Cat · Cow · Goat · Pig',
        sentence: 'Colour the farm and name the animals in the farm. Use this help box: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow.',
        question: 'Can you spot the farmer holding hay? What stands beside him?',
        teacherNoteKn: 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕದ ಚಿತ್ರದಲ್ಲಿ ರೈತ, ಹಸು, ಮೇಕೆ, ಬೆಕ್ಕು, ಹಂದಿ, ಕೋಳಿ, ಹುಂಜ ಮತ್ತು ಗುಬ್ಬಚ್ಚಿಗಳನ್ನು ಗುರುತಿಸಿ.',
        teacherScriptEn: 'Display PDF page 2 clearly. Ask children to locate all 7 Help Box words one by one.',
        pdfPage: 2,
        imageUrl: imgFarmPond,
        emoji: '🎨',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s2-bb2',
        title: 'Birds on Grandpa’s Farm',
        word: 'Hen · Cock · Sparrow',
        sentence: 'A cock crows in the morning! A hen walks with her little chicks. Small sparrows perch near the pig.',
        question: 'Which bird in the help box is the smallest?',
        teacherNoteKn: 'ಹುಂಜ, ಕೋಳಿ ಮತ್ತು ಚಿಕ್ಕ ಗುಬ್ಬಚ್ಚಿಗಳ ನಡುವಿನ ವ್ಯತ್ಯಾಸವನ್ನು ತೋರಿಸಿ.',
        teacherScriptEn: 'Help children pronounce "Cock", "Hen", and "Sparrow" clearly.',
        pdfPage: 2,
        imageUrl: imgFarmPond,
        emoji: '🐓',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s2-q1',
        format: 'mcq',
        prompt: 'Which animal is NOT in the page 76 Help Box?',
        promptKn: 'ಪುಟ 76 ರ ಹೆಲ್ಪ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಯಾವ ಪ್ರಾಣಿ ಇಲ್ಲ?',
        options: ['Lion', 'Goat', 'Sparrow', 'Pig'],
        correctAnswer: 'Lion',
        teacherExplanation: 'The Help Box lists: Cat, Cow, Goat, Pig, Hen, Cock, Sparrow. Lion lives in the jungle!',
      },
      {
        id: 'farm-s2-q2',
        format: 'mcq',
        prompt: 'Which of these is a small bird from the farm help box?',
        promptKn: 'ಹೆಲ್ಪ್ ಬಾಕ್ಸ್‌ನಲ್ಲಿರುವ ಪುಟ್ಟ ಪಕ್ಷಿ ಯಾವುದು?',
        options: ['Sparrow', 'Cow', 'Goat', 'Cat'],
        correctAnswer: 'Sparrow',
        teacherExplanation: 'A sparrow is a small bird.',
      },
      {
        id: 'farm-s2-q3',
        format: 'fill_blank',
        prompt: 'Complete the farm bird word: C _ c k',
        promptKn: 'ಪಕ್ಷಿಯ ಹೆಸರು ಪೂರ್ಣಗೊಳಿಸಿ: C _ c k',
        options: ['o', 'a', 'e', 'i'],
        correctAnswer: 'o',
        teacherExplanation: 'C-o-c-k spells Cock!',
      },
      {
        id: 'farm-s2-q4',
        format: 'true_false',
        prompt: 'A hen, a cock, and a sparrow are all birds.',
        promptKn: 'ಕೋಳಿ, ಹುಂಜ ಮತ್ತು ಗುಬ್ಬಚ್ಚಿ ಇವೆಲ್ಲವೂ ಪಕ್ಷಿಗಳು.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! All three have feathers and beaks — they are birds.',
      },
    ],
    revisionSummary: 'We read all 7 Help Box farm names (Cat, Cow, Goat, Pig, Hen, Cock, Sparrow) and coloured the farm neatly!',
    revisionSummaryKn: 'ನಾವು 7 ತೋಟದ ಹೆಸರುಗಳನ್ನು ಓದಿ ತೋಟದ ಚಿತ್ರಕ್ಕೆ ಸುಂದರವಾಗಿ ಬಣ್ಣ ತುಂಬಿದೆವು!',
  },

  // =========================================================================
  // SESSION 3 — Animals Near Jaggu's House (pp. 77–79, PDF pp. 3–5)
  // =========================================================================
  {
    id: 'farm-s3',
    sceneNumber: 3,
    title: 'Animals Near Jaggu’s House',
    titleKn: 'ಜಗ್ಗುವಿನ ಮನೆಯ ಹತ್ತಿರದ ಪ್ರಾಣಿಗಳು',
    pagesLabel: 'pp. 77–79',
    pdfPages: [3, 4, 5],
    contentMode: 'story',
    activityKind: 'jaggu_animals_reader',
    durationMinutes: 40,
    coverImageUrl: imgGrandpaFarm,
    keyWords: ['Jaggu', 'Nagpur', 'dog', 'gate', 'cats', 'verandah', 'cow', 'grass', 'rat', 'monkeys', 'field', 'snakes'],
    importantSentences: [
      'My name is Jaggu. I live in Nagpur.',
      'This is a dog. It lives near the gate.',
      'These are cats. They jump up and down in the verandah of my house.',
      'This is a cow. It eats grass.',
      'This is a rat. The rat is very small. The cat chases the rat.',
      'These are monkeys. They swing and jump in the trees.',
      'There is a field beside my house. There are a few snakes in it. You have to walk carefully in the field.',
    ],
    warmUp: {
      type: 'neighbourhood_talk',
      title: 'Who Lives Near Your House?',
      prompt: 'Wave hello like Jaggu from Nagpur! Name one friendly animal or bird you see near your house or street gate.',
      promptKn: 'ನಾಗ್ಪುರದ ಜಗ್ಗುವಿನಂತೆ ಕೈ ಬೀಸಿ ನಮಸ್ತೆ ಹೇಳಿ! ನಿಮ್ಮ ಮನೆಯ ಹತ್ತಿರ ಕಾಣುವ ಒಂದು ಪ್ರಾಣಿಯ ಹೆಸರನ್ನು ಹೇಳಿ.',
      actionCue: 'Wave hello and tap your shoulder once if you have seen a dog, cat, or cow near home!',
      quickQuestion: 'Who tells us this story?',
      quickAnswer: 'Jaggu, who lives in Nagpur!',
    },
    teachingSteps: [
      {
        id: 'farm-s3-t1',
        stepNumber: 1,
        label: 'Meet Jaggu & the Dog (p. 77)',
        teacherInstructionKn: 'ಪುಟ 77ರ ಎಲ್ಲಾ ಸಾಲುಗಳನ್ನು ಪೂರ್ಣವಾಗಿ ಓದಿ. "This is a dog" ಎಂದು ಒಂದೇ ನಾಯಿಗೆ ಬಳಸುವ ರೀತಿಯನ್ನು ತಿಳಿಸಿ.',
        explainScriptEn: 'Read page 77 verbatim with me! "My name is Jaggu. I live in Nagpur. Come with me. I will tell you about the animals that live near my house. This is a dog. It lives near the gate."',
        englishContent: 'My name is Jaggu. I live in Nagpur.\nCome with me. I will tell you about the animals that live near my house.\nThis is a dog. It lives near the gate.',
        action: 'Hold up 1 finger for "This is a dog".',
        expectedResponse: 'This is a dog. It lives near the gate.',
        audioText: 'My name is Jaggu. I live in Nagpur. Come with me. I will tell you about the animals that live near my house. This is a dog. It lives near the gate.',
        emoji: '🐶',
      },
      {
        id: 'farm-s3-t2',
        stepNumber: 2,
        label: 'Cats in the Verandah & Cow Eating Grass (p. 78)',
        teacherInstructionKn: 'ಪುಟ 78ರ ಎಲ್ಲಾ ಸಾಲುಗಳನ್ನು ಪೂರ್ಣವಾಗಿ ಓದಿ: ಎರಡು ಬೆಕ್ಕುಗಳು ಜಗಲಿಯಲ್ಲಿ (verandah) ನೆಗೆಯುತ್ತವೆ ಮತ್ತು ಹಸು ಹುಲ್ಲು ತಿನ್ನುತ್ತದೆ.',
        explainScriptEn: 'Read page 78 verbatim with me! "These are cats. They jump up and down in the verandah of my house. This is a cow. It eats grass." Remember: "These are" for many, "This is" for one!',
        englishContent: 'These are cats. They jump up and down in the verandah of my house.\nThis is a cow. It eats grass.',
        action: 'Hold up 2 fingers for "These are cats", and 1 finger for "This is a cow".',
        expectedResponse: 'These are cats! This is a cow!',
        audioText: 'These are cats. They jump up and down in the verandah of my house. This is a cow. It eats grass.',
        emoji: '🐱',
      },
      {
        id: 'farm-s3-t3',
        stepNumber: 3,
        label: 'Rat, Monkeys & Careful Steps in the Field (p. 79)',
        teacherInstructionKn: 'ಪುಟ 79ರ ಎಲ್ಲಾ ಸಾಲುಗಳನ್ನು ಪೂರ್ಣವಾಗಿ ಓದಿ: ಇಲಿ ಚಿಕ್ಕದು, ಬೆಕ್ಕು ಅಟ್ಟಿಸುತ್ತದೆ, ಕೋತಿಗಳು ಮರದಲ್ಲಿ ಜಿಗಿಯುತ್ತವೆ ಮತ್ತು ಗದ್ದೆಯಲ್ಲಿ ಎಚ್ಚರಿಕೆಯಿಂದ ನಡೆಯಬೇಕು.',
        explainScriptEn: 'Read page 79 verbatim with me! "This is a rat. The rat is very small. The cat chases the rat. These are monkeys. They swing and jump in the trees. There is a field beside my house. There are a few snakes in it. You have to walk carefully in the field."',
        englishContent: 'This is a rat. The rat is very small. The cat chases the rat.\nThese are monkeys. They swing and jump in the trees.\nThere is a field beside my house. There are a few snakes in it. You have to walk carefully in the field.',
        action: 'Tiptoe carefully in place to act out walking safely near a field!',
        expectedResponse: 'You have to walk carefully in the field!',
        audioText: 'This is a rat. The rat is very small. The cat chases the rat. These are monkeys. They swing and jump in the trees. There is a field beside my house. There are a few snakes in it. You have to walk carefully in the field.',
        emoji: '🐍',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s3-bb1',
        title: 'Jaggu’s House & Dog (p. 77)',
        word: 'Jaggu · Nagpur · dog · gate',
        sentence: 'My name is Jaggu. I live in Nagpur. This is a dog. It lives near the gate.',
        question: 'Where does the dog live?',
        teacherNoteKn: 'ಮನೆ, ಗೇಟ್ ಮತ್ತು ನಾಯಿಯನ್ನು ತೋರಿಸಿ "near the gate" ಪದವನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        teacherScriptEn: 'Read p. 77 slowly. Emphasize "This is a dog" (one dog).',
        pdfPage: 3,
        imageUrl: imgGrandpaFarm,
        emoji: '🐶',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s3-bb2',
        title: 'Cats in the Verandah & Cow (p. 78)',
        word: 'cats · verandah · cow · grass',
        sentence: 'These are cats. They jump up and down in the verandah of my house. This is a cow. It eats grass.',
        question: 'What is the cow eating? Where are the cats jumping?',
        teacherNoteKn: 'ಒಂದಕ್ಕೆ "This is" ಮತ್ತು ಹೆಚ್ಚಿನವುಗಳಿಗೆ "These are" ವ್ಯತ್ಯಾಸವನ್ನು ತಿಳಿಸಿ.',
        teacherScriptEn: 'Point out the cot in the verandah and the cow under the shed.',
        pdfPage: 4,
        imageUrl: imgFarmPond,
        emoji: '🐄',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s3-bb3',
        title: 'Rat, Monkeys & Snakes in the Field (p. 79)',
        word: 'rat · monkeys · field · snakes',
        sentence: 'This is a rat. The cat chases the rat. These are monkeys. They swing and jump in the trees. There are a few snakes in the field.',
        question: 'Why should we walk carefully in the field?',
        teacherNoteKn: 'ಹೊಲದಲ್ಲಿ ನಡೆಯುವಾಗ ಜಾಗರೂಕರಾಗಿರುವ ಸುರಕ್ಷತಾ ಪಾಠವನ್ನು ಸರಳವಾಗಿ ತಿಳಿಸಿ.',
        teacherScriptEn: 'Read p. 79 clearly and explain "verandah" and "field" using local examples.',
        pdfPage: 5,
        imageUrl: imgPictureTime,
        emoji: '🐒',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s3-q1',
        format: 'mcq',
        prompt: 'Where does Jaggu live?',
        promptKn: 'ಜಗ್ಗು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತಾನೆ?',
        options: ['Nagpur', 'Mysuru', 'Delhi', 'Goa'],
        correctAnswer: 'Nagpur',
        teacherExplanation: 'Jaggu says: "My name is Jaggu. I live in Nagpur."',
      },
      {
        id: 'farm-s3-q2',
        format: 'mcq',
        prompt: 'Where do the cats jump up and down?',
        promptKn: 'ಬೆಕ್ಕುಗಳು ಎಲ್ಲಿ ಮೇಲೆ-ಕೆಳಗೆ ಜಿಗಿಯುತ್ತವೆ?',
        options: ['In the verandah', 'In the pond', 'In the tree', 'On the roof'],
        correctAnswer: 'In the verandah',
        teacherExplanation: 'The cats jump up and down in the verandah of Jaggu’s house.',
      },
      {
        id: 'farm-s3-q3',
        format: 'mcq',
        prompt: 'Who chases the very small rat?',
        promptKn: 'ಪುಟ್ಟ ಇಲಿಯನ್ನು ಯಾರು ಅಟ್ಟಿಸಿಕೊಂಡು ಹೋಗುತ್ತಾರೆ?',
        options: ['The cat', 'The cow', 'The dog', 'The peacock'],
        correctAnswer: 'The cat',
        teacherExplanation: 'The story says: "The cat chases the rat."',
      },
      {
        id: 'farm-s3-q4',
        format: 'mcq',
        prompt: 'Choose the right start: _____ are monkeys.',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆರಿಸಿ: _____ are monkeys.',
        options: ['These', 'This', 'It', 'A'],
        correctAnswer: 'These',
        teacherExplanation: 'For more than one monkey, we say "These are monkeys."',
      },
    ],
    revisionSummary: 'Jaggu lives in Nagpur! We learned "This is" (one) vs "These are" (many) with dog, cats, cow, rat, monkeys, and snakes.',
    revisionSummaryKn: 'ನಾವು ಜಗ್ಗುವಿನ ಮನೆಯ ಹತ್ತಿರದ ಪ್ರಾಣಿಗಳು ಮತ್ತು "This is / These are" ಬಳಕೆಯನ್ನು ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 4 — Birds & New Words (p. 80, PDF p. 6)
  // =========================================================================
  {
    id: 'farm-s4',
    sceneNumber: 4,
    title: 'Birds Near Jaggu’s House & New Words',
    titleKn: 'ಜಗ್ಗುವಿನ ಮನೆಯ ಹತ್ತಿರದ ಪಕ್ಷಿಗಳು ಮತ್ತು ಹೊಸ ಪದಗಳು',
    pagesLabel: 'p. 80',
    pdfPages: [6],
    contentMode: 'lesson',
    activityKind: 'birds_colour_words',
    durationMinutes: 40,
    coverImageUrl: imgPictureNature,
    keyWords: ['verandah', 'cow', 'rat', 'sparrow', 'crow', 'pigeon', 'snake', 'fields', 'peacock', 'beak'],
    importantSentences: [
      'This is a crow. It is black in colour.',
      'This is a pigeon. It is grey in colour.',
      'This is a sparrow. It is a small bird.',
      'This is a parrot. It is green and has a red beak.',
      'This is a peacock. It has many colours.',
      'I love animals and birds.',
    ],
    warmUp: {
      type: 'colour_flutter',
      title: 'Flutter Your Bird Wings!',
      prompt: 'Look around our room for black, grey, and green! When I name a bird colour, gently flutter your fingers like tiny wings!',
      promptKn: 'ನಮ್ಮ ತರಗತಿಯಲ್ಲಿ ಕಪ್ಪು, ಬೂದು ಮತ್ತು ಹಸಿರು ಬಣ್ಣಗಳನ್ನು ಹುಡುಕಿ! ನಾನು ಪಕ್ಷಿಯ ಬಣ್ಣ ಹೇಳಿದಾಗ ಬೆರಳುಗಳನ್ನು ರೆಕ್ಕೆಗಳಂತೆ ಬೀಸಿ.',
      actionCue: 'Flutter fingers high for a flying bird and tap your nose softly for a red parrot beak!',
      quickQuestion: 'Which bird has a green body and a red beak?',
      quickAnswer: 'A parrot!',
    },
    teachingSteps: [
      {
        id: 'farm-s4-t1',
        stepNumber: 1,
        label: 'Meet 5 Birds & Their Colours',
        teacherInstructionKn: 'ಕಾಗೆ (ಕಪ್ಪು), ಪಾರಿವಾಳ (ಬೂದು), ಗುಬ್ಬಚ್ಚಿ (ಚಿಕ್ಕ ಪಕ್ಷಿ), ಗಿಳಿ (ಹಸಿರು, ಕೆಂಪು ಕೊಕ್ಕು) ಮತ್ತು ನವಿಲು (ಅನೇಕ ಬಣ್ಣಗಳು) ಇವುಗಳನ್ನು ಚಿತ್ರದೊಂದಿಗೆ ಪರಿಚಯಿಸಿ.',
        explainScriptEn: 'Read every sentence on page 80 clearly! "This is a crow. It is black in colour. This is a pigeon. It is grey in colour. This is a sparrow. It is a small bird. This is a parrot. It is green and has a red beak. This is a peacock. It has many colours. I love animals and birds."',
        englishContent: 'This is a crow. It is black in colour.\nThis is a pigeon. It is grey in colour.\nThis is a sparrow. It is a small bird.\nThis is a parrot. It is green and has a red beak.\nThis is a peacock. It has many colours.\nI love animals and birds.',
        action: 'Point to each bird on the page as the class reads its colour aloud!',
        expectedResponse: 'Parrot is green and has a red beak!',
        audioText: 'This is a crow. It is black in colour. This is a pigeon. It is grey in colour. This is a sparrow. It is a small bird. This is a parrot. It is green and has a red beak. This is a peacock. It has many colours. I love animals and birds.',
        emoji: '🦜',
      },
      {
        id: 'farm-s4-t2',
        stepNumber: 2,
        label: 'Practice All 10 New Words',
        teacherInstructionKn: 'ಪುಟ 80 ರ ಕೆಳಗಿನ 10 ಹೊಸ ಪದಗಳನ್ನು ಎರಡೆರಡು ಬಾರಿ ಓದಿ ಅರ್ಥವನ್ನು ಕನ್ನಡದಲ್ಲಿ ಹೇಳಿ.',
        explainScriptEn: 'Let us read our 10 shiny New Words! verandah, cow, rat, sparrow, crow, pigeon, snake, fields, peacock, beak.',
        englishContent: 'verandah | cow | rat | sparrow | crow | pigeon | snake | fields | peacock | beak',
        action: 'Clap once for each new word as we read them across the row!',
        expectedResponse: 'Clear pronunciation of all 10 New Words!',
        audioText: 'verandah, cow, rat, sparrow, crow, pigeon, snake, fields, peacock, beak.',
        emoji: '✨',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s4-bb1',
        title: 'Five Birds Near Jaggu’s House (p. 80)',
        word: 'crow · pigeon · sparrow · parrot · peacock',
        sentence: 'Crow is black. Pigeon is grey. Sparrow is small. Parrot is green and has a red beak. Peacock has many colours!',
        question: 'Which bird has many colours?',
        teacherNoteKn: 'ನವಿಲಿನ ಬಣ್ಣಬಣ್ಣದ ಗರಿಗಳು ಮತ್ತು ಗಿಳಿಯ ಕೆಂಪು ಕೊಕ್ಕನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.',
        teacherScriptEn: 'Point clearly to each bird in the PDF page 6 illustration.',
        pdfPage: 6,
        imageUrl: imgPictureNature,
        emoji: '🦚',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s4-bb2',
        title: 'Ten New Words — Chapter 3 (p. 80)',
        word: 'verandah · fields · beak',
        sentence: 'verandah | cow | rat | sparrow | crow | pigeon | snake | fields | peacock | beak',
        question: 'Can you point to your nose and imagine a parrot’s red beak?',
        teacherNoteKn: 'ಹೊಸ ಪದಗಳ ಕಾರ್ಡ್‌ಗಳನ್ನು ತೋರಿಸಿ ಉಚ್ಚಾರಣೆ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        teacherScriptEn: 'Read each word twice with the class — teacher first, children echo!',
        pdfPage: 6,
        imageUrl: imgPictureNature,
        emoji: '📚',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s4-q1',
        format: 'mcq',
        prompt: 'What is the colour of a crow?',
        promptKn: 'ಕಾಗೆಯ ಬಣ್ಣ ಯಾವುದು?',
        options: ['Black', 'Green', 'Red', 'Blue'],
        correctAnswer: 'Black',
        teacherExplanation: 'A crow is black in colour.',
      },
      {
        id: 'farm-s4-q2',
        format: 'mcq',
        prompt: 'What colour is the pigeon in the lesson?',
        promptKn: 'ಪಾಠದಲ್ಲಿ ಪಾರಿವಾಳದ ಬಣ್ಣ ಯಾವುದು?',
        options: ['Grey', 'Yellow', 'Green', 'Pink'],
        correctAnswer: 'Grey',
        teacherExplanation: 'The book says: "This is a pigeon. It is grey in colour."',
      },
      {
        id: 'farm-s4-q3',
        format: 'mcq',
        prompt: 'Which bird is green and has a red beak?',
        promptKn: 'ಹಸಿರು ಬಣ್ಣ ಮತ್ತು ಕೆಂಪು ಕೊಕ್ಕು ಇರುವ ಪಕ್ಷಿ ಯಾವುದು?',
        options: ['Parrot', 'Crow', 'Pigeon', 'Sparrow'],
        correctAnswer: 'Parrot',
        teacherExplanation: 'A parrot is green and has a red beak.',
      },
      {
        id: 'farm-s4-q4',
        format: 'mcq',
        prompt: 'Which bird has many colours?',
        promptKn: 'ಯಾವ ಪಕ್ಷಿಗೆ ಅನೇಕ ಬಣ್ಣಗಳಿವೆ?',
        options: ['Peacock', 'Crow', 'Rat', 'Cat'],
        correctAnswer: 'Peacock',
        teacherExplanation: 'A peacock has many bright colours!',
      },
    ],
    revisionSummary: 'We met 5 birds (crow, pigeon, sparrow, parrot, peacock), their colours, and all 10 New Words!',
    revisionSummaryKn: 'ನಾವು 5 ಪಕ್ಷಿಗಳ ಬಣ್ಣಗಳು ಮತ್ತು 10 ಹೊಸ ಪದಗಳನ್ನು ಕಲಿತೆವು!',
  },

  // =========================================================================
  // SESSION 5 — Wild Animals, Final Sounds & Pair Talk (pp. 81–82, PDF pp. 7–8)
  // =========================================================================
  {
    id: 'farm-s5',
    sceneNumber: 5,
    title: 'Wild Animals, Final Sounds & Pair Talk',
    titleKn: 'ಕಾಡು ಪ್ರಾಣಿಗಳು, ಕೊನೆಯ ಶಬ್ದಗಳು ಮತ್ತು ಜೋಡಿ ಸಂಭಾಷಣೆ',
    pagesLabel: 'pp. 81–82',
    pdfPages: [7, 8],
    contentMode: 'lesson',
    activityKind: 'wild_final_pairtalk',
    durationMinutes: 40,
    coverImageUrl: imgPictureTime,
    keyWords: ['Tiger', 'Lion', 'Elephant', 'rat', 'cap', 'jam', 'pen', 'bell', 'parrot', 'crow', 'peacock'],
    importantSentences: [
      'Some animals live in the jungle: Tiger, Lion, Elephant.',
      'The last sound of "rat" is /t/.',
      'cap (/p/), jam (/m/), pen (/n/), bell (/l/).',
      'What is the colour of a parrot? A parrot is green.',
      'What is the colour of a crow? A crow is black.',
      'What is the colour of a peacock? Oh! It has many colours.',
    ],
    warmUp: {
      type: 'last_sound_snap',
      title: 'Pop the Last Sound!',
      prompt: 'Cup one ear like a detective! When I say "rat", listen to the very end sound — /t/! Let us tap once on every ending sound!',
      promptKn: 'ಪತ್ತೇದಾರರಂತೆ ಒಂದು ಕಿವಿ ಬಳಿ ಕೈ ಇಟ್ಟು ಕೇಳಿ! "rat" ಎಂದಾಗ ಕೊನೆಯ ಶಬ್ದ /t/! ಪ್ರತಿಯೊಂದು ಕೊನೆಯ ಶಬ್ದಕ್ಕೆ ಒಮ್ಮೆ ತಟ್ಟಿ!',
      actionCue: 'Stretch the ending sound softly: ra-T, ca-P, ja-M, pe-N, be-LL!',
      quickQuestion: 'What is the last sound you hear in "rat"?',
      quickAnswer: '/t/ (letter t)!',
    },
    teachingSteps: [
      {
        id: 'farm-s5-t1',
        stepNumber: 1,
        label: 'Domestic vs Wild Animals (p. 81 A)',
        teacherInstructionKn: 'ಮನೆ/ತೋಟದಲ್ಲಿ ಸಾಕುವ ಪ್ರಾಣಿಗಳು (Domestic: cow, dog, cat, goat) ಮತ್ತು ಕಾಡಿನಲ್ಲಿ ವಾಸಿಸುವ ಪ್ರಾಣಿಗಳು (Wild: tiger, lion, elephant) ಇವುಗಳ ವ್ಯತ್ಯಾಸ ತಿಳಿಸಿ.',
        explainScriptEn: 'Read page 81 section A: "Some animals live in the jungle: Tiger, Lion, Elephant." Cows, dogs, cats, and goats live near our homes or on farms!',
        englishContent: 'Some animals live in the jungle: Tiger, Lion, Elephant.\nSome animals live near our homes or on farms: Cow, Dog, Cat, Goat.',
        action: 'Do a big quiet lion roar gesture for wild animals and a gentle pat for domestic animals!',
        expectedResponse: 'Tiger, Lion, and Elephant live in the jungle!',
        audioText: 'Some animals live in the jungle: Tiger, Lion, and Elephant. They are wild animals.',
        emoji: '🦁',
      },
      {
        id: 'farm-s5-t2',
        stepNumber: 2,
        label: 'Final Sounds Practice (p. 81 B)',
        teacherInstructionKn: 'rat (t), cap (p), jam (m), pen (n), bell (l) ಪದಗಳ ಕೊನೆಯ ಶಬ್ದವನ್ನು ಒತ್ತಿ ಹೇಳಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Read the textbook line: "The last sound of \'rat\' is /t/." Now listen to the last sound of each word: cap (/p/), jam (/m/), pen (/n/), bell (/l/)!',
        englishContent: 'The last sound of "rat" is /t/.\ncap (/p/) · jam (/m/) · pen (/n/) · bell (/l/).',
        action: 'Say the word softly, then clap and say the LAST letter loudly!',
        expectedResponse: 't, p, m, n, l!',
        audioText: 'The last sound of rat is t. Cap ends with p. Jam ends with m. Pen ends with n. Bell ends with l.',
        emoji: '🔊',
      },
      {
        id: 'farm-s5-t3',
        stepNumber: 3,
        label: 'Talking in Pairs (p. 82 C)',
        teacherInstructionKn: 'ಇಬ್ಬಿಬ್ಬರು ಮಕ್ಕಳು ಜೋಡಿಯಾಗಿ ಗಿಳಿ, ಕಾಗೆ, ಇಲಿ ಮತ್ತು ನವಿಲಿನ ಬಣ್ಣದ ಬಗ್ಗೆ ಪ್ರಶ್ನೆ-ಉತ್ತರ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Read the exact pair dialogue from page 82! Turn to your partner and practice all four questions and answers about parrot, crow, rat, and peacock.',
        englishContent: 'What is the colour of a parrot? — A parrot is green.\nWhat is the colour of a crow? — A crow is black.\nWhat is the colour of a rat? — A rat is grey.\nWhat is the colour of a peacock? — Oh! It has many colours.',
        action: 'Practice in pairs and invite 2 confident pairs to share in front of the class!',
        expectedResponse: 'A crow is black! A rat is grey! Oh, a peacock has many colours!',
        audioText: 'What is the colour of a parrot? A parrot is green. What is the colour of a crow? A crow is black. What is the colour of a rat? A rat is grey. What is the colour of a peacock? Oh! It has many colours.',
        emoji: '💬',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s5-bb1',
        title: 'Jungle Animals & Final Sounds (p. 81)',
        word: 'Tiger · Lion · Elephant',
        sentence: 'Tiger, Lion, and Elephant live in the jungle! Final sounds: rat (t), cap (p), jam (m), pen (n), bell (l).',
        question: 'What is the last sound in "cap" and "bell"?',
        teacherNoteKn: 'ಸಾಕು ಪ್ರಾಣಿ ಮತ್ತು ಕಾಡು ಪ್ರಾಣಿಗಳ ವ್ಯತ್ಯಾಸದ ಜೊತೆಗೆ ಕೊನೆಯ ಶಬ್ದಗಳನ್ನು ಹೇಳಿಸಿ.',
        teacherScriptEn: 'Show PDF page 7 clearly. Guide children through section A and section B.',
        pdfPage: 7,
        imageUrl: imgPictureTime,
        emoji: '🐘',
        isOriginalPdf: true,
      },
      {
        id: 'farm-s5-bb2',
        title: 'Talking in Pairs — Bird & Animal Colours (p. 82)',
        word: 'parrot · crow · rat · peacock',
        sentence: 'Child 1: What is the colour of a parrot? Child 2: A parrot is green. Child 2 (peacock): Oh! It has many colours.',
        question: 'What is the colour of a rat?',
        teacherNoteKn: 'ಎಲ್ಲಾ ಮಕ್ಕಳೂ ಜೋಡಿಯಾಗಿ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡುವ ಆತ್ಮವಿಶ್ವಾಸ ಬೆಳೆಸಿಕೊಳ್ಳುವಂತೆ ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Model both Child 1 and Child 2 lines happily before pair practice.',
        pdfPage: 8,
        imageUrl: imgPictureNature,
        emoji: '💬',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s5-q1',
        format: 'mcq',
        prompt: 'Which animal lives in the jungle?',
        promptKn: 'ಕಾಡಿನಲ್ಲಿ ವಾಸಿಸುವ ಪ್ರಾಣಿ ಯಾವುದು?',
        options: ['Tiger', 'Cow', 'Goat', 'Hen'],
        correctAnswer: 'Tiger',
        teacherExplanation: 'Tiger, Lion, and Elephant are wild animals that live in the jungle.',
      },
      {
        id: 'farm-s5-q2',
        format: 'mcq',
        prompt: 'What is the last sound of the word "cap"?',
        promptKn: '"cap" ಪದದ ಕೊನೆಯ ಶಬ್ದ ಯಾವುದು?',
        options: ['p', 'c', 'a', 't'],
        correctAnswer: 'p',
        teacherExplanation: 'Say "cap" slowly — the final sound is /p/!',
      },
      {
        id: 'farm-s5-q3',
        format: 'mcq',
        prompt: 'What is the last sound of the word "bell"?',
        promptKn: '"bell" ಪದದ ಕೊನೆಯ ಶಬ್ದ ಯಾವುದು?',
        options: ['l', 'b', 'e', 'n'],
        correctAnswer: 'l',
        teacherExplanation: 'Say "bell" slowly — the final sound is /l/!',
      },
      {
        id: 'farm-s5-q4',
        format: 'mcq',
        prompt: 'What is the last sound of the word "jam"?',
        promptKn: '"jam" ಪದದ ಕೊನೆಯ ಶಬ್ದ ಯಾವುದು?',
        options: ['m', 'j', 'n', 'p'],
        correctAnswer: 'm',
        teacherExplanation: 'Say "jam" slowly — the final sound is /m/!',
      },
    ],
    revisionSummary: 'We separated wild vs domestic animals, found final sounds (t, p, m, n, l), and practiced pair dialogues about colours!',
    revisionSummaryKn: 'ನಾವು ಕಾಡು ಮತ್ತು ಸಾಕು ಪ್ರಾಣಿಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ, ಕೊನೆಯ ಶಬ್ದಗಳು ಮತ್ತು ಜೋಡಿ ಸಂಭಾಷಣೆ ಅಭ್ಯಾಸ ಮಾಡಿದೆವು!',
  },

  // =========================================================================
  // SESSION 6 — Fun Time: Spot the Elephants & Prepositions (p. 83, PDF p. 9)
  // =========================================================================
  {
    id: 'farm-s6',
    sceneNumber: 6,
    title: 'Fun Time — Spot the Elephants!',
    titleKn: 'ಮೋಜಿನ ಸಮಯ — ಆನೆಗಳನ್ನು ಹುಡುಕಿ!',
    pagesLabel: 'p. 83',
    pdfPages: [9],
    contentMode: 'lesson',
    activityKind: 'spot_elephants_prepositions',
    durationMinutes: 40,
    coverImageUrl: imgPictureTime,
    keyWords: ['elephant', 'in', 'on', 'behind', 'window', 'bag', 'pillow', 'bedsheet', 'pot', 'picture'],
    importantSentences: [
      'Can you see the elephants? Where can you see them?',
      'There is an elephant IN the picture on the wall.',
      'There is an elephant ON the cloth bag.',
      'There is a real elephant BEHIND the open window!',
      'There are elephants ON the blue pillows and ON the yellow bedsheet.',
      'The flower pot ON the table looks like an elephant!',
    ],
    warmUp: {
      type: 'position_hands',
      title: 'IN, ON, BEHIND Hand Magic!',
      prompt: 'Let us act out 3 magic position words before hunting for hidden elephants: IN, ON, and BEHIND!',
      promptKn: 'ಅಡಗಿರುವ ಆನೆಗಳನ್ನು ಹುಡುಕುವ ಮುನ್ನ 3 ಸ್ಥಾನ ಸೂಚಿಸುವ ಪದಗಳನ್ನು ಕೈಗಳಿಂದ ಅಭಿನಯಿಸೋಣ: IN, ON, ಮತ್ತು BEHIND!',
      actionCue: 'Hold one fist IN your palm, tap one hand ON your head, and hide one hand BEHIND your back!',
      quickQuestion: 'Where do we hide our hands for "behind"?',
      quickAnswer: 'Behind our back!',
    },
    teachingSteps: [
      {
        id: 'farm-s6-t1',
        stepNumber: 1,
        label: 'Spot All Hidden Elephants (p. 83)',
        teacherInstructionKn: 'ಪುಟ 83 ರ ಕೋಣೆಯ ಚಿತ್ರದಲ್ಲಿ ಅಡಗಿರುವ ಎಲ್ಲಾ ಆನೆಗಳನ್ನು ಮಕ್ಕಳೊಂದಿಗೆ ಒಂದೊಂದಾಗಿ ಹುಡುಕಿ — ಗೋಡೆಯ ಚಿತ್ರ, ಚೀಲ, ಕಿಟಕಿಯ ಹಿಂದೆ, ದಿಂಬುಗಳು, ಬೆಡ್‌ಶೀಟ್, ಹೂಕುಂಡ!',
        explainScriptEn: 'Read the textbook questions on page 83: "Can you see the elephants? Where can you see them?" Look carefully and spot every hidden elephant using full sentences!',
        englishContent: 'Can you see the elephants? Where can you see them?\nThere is an elephant in the picture on the wall.\nThere is an elephant on the cloth bag.\nThere is a real elephant behind the open window.',
        action: 'Invite students to tap every hidden elephant spot on screen!',
        expectedResponse: 'Behind the window! On the bedsheet! On the pillow!',
        audioText: 'Can you see the elephants? Where can you see them? There is an elephant in the picture on the wall. There is an elephant on the cloth bag. There is a real elephant behind the open window.',
        emoji: '🔍',
      },
      {
        id: 'farm-s6-t2',
        stepNumber: 2,
        label: 'Speak Full Sentences with in, on, behind',
        teacherInstructionKn: '"in", "on", "behind" ಪದಗಳನ್ನು ಬಳಸಿ ಮಕ್ಕಳಿಂದ ಚಿಕ್ಕ ವಾಕ್ಯಗಳನ್ನು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Now read the rest of the full sentences aloud with "in", "on", and "behind"!',
        englishContent: 'There are elephants on the blue pillows.\nThere are elephants on the yellow bedsheet.\nThe flower pot on the table looks like an elephant.',
        action: 'Show a pencil IN a box, ON a book, and BEHIND your back for real-world practice!',
        expectedResponse: 'The elephant is behind the window!',
        audioText: 'The elephant is in the frame. Elephants are on the pillows. The big elephant is behind the window.',
        emoji: '🗣️',
      },
    ],
    bigBookSlides: [
      {
        id: 'farm-s6-bb1',
        title: 'Fun Time — Where Are the Elephants? (p. 83)',
        word: 'in · on · behind',
        sentence: 'Can you see the elephants? Where can you see them? Use "in", "on", and "behind"!',
        question: 'Where is the big real elephant looking inside the room?',
        teacherNoteKn: 'ಚಿತ್ರದಲ್ಲಿನ ಕಂಪ್ಯೂಟರ್, ಗಡಿಯಾರ, ಟ್ರೋಫಿ ಮುಂತಾದ ಇತರ ವಸ್ತುಗಳ ಬಗ್ಗೆಯೂ ಮಾತನಾಡಿ ಇಂಗ್ಲಿಷ್ ಸಂಭಾಷಣೆ ಬೆಳೆಸಿ.',
        teacherScriptEn: 'Zoom into PDF page 9 and guide children to speak using in, on, and behind.',
        pdfPage: 9,
        imageUrl: imgPictureTime,
        emoji: '🐘',
        isOriginalPdf: true,
      },
    ],
    checkQuestions: [
      {
        id: 'farm-s6-q1',
        format: 'mcq',
        prompt: 'Where is the big real elephant in the Fun Time picture?',
        promptKn: 'ಮೋಜಿನ ಸಮಯದ ಚಿತ್ರದಲ್ಲಿ ದೊಡ್ಡ ನಿಜವಾದ ಆನೆ ಎಲ್ಲಿದೆ?',
        options: ['Behind the window', 'Under the stool', 'In the cup', 'Inside the computer'],
        correctAnswer: 'Behind the window',
        teacherExplanation: 'The real elephant is peeking from behind the open window!',
      },
      {
        id: 'farm-s6-q2',
        format: 'mcq',
        prompt: 'Choose the right word: Elephants are printed _____ the blue pillows.',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆರಿಸಿ: ನೀಲಿ ದಿಂಬುಗಳ _____ ಆನೆಗಳ ಚಿತ್ರಗಳಿವೆ.',
        options: ['on', 'under', 'behind', 'far'],
        correctAnswer: 'on',
        teacherExplanation: 'We say "on the pillows" when pictures are printed on top of them.',
      },
      {
        id: 'farm-s6-q3',
        format: 'mcq',
        prompt: 'Choose the right word: The orange elephant is _____ the wall picture.',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆರಿಸಿ: ಕಿತ್ತಳೆ ಆನೆಯು ಗೋಡೆಯ ಚಿತ್ರದ _____ ಇದೆ.',
        options: ['in', 'behind', 'beside', 'under'],
        correctAnswer: 'in',
        teacherExplanation: 'The orange elephant is inside ("in") the framed picture on the wall.',
      },
      {
        id: 'farm-s6-q4',
        format: 'true_false',
        prompt: 'The red flower pot on the bedside table looks like an elephant.',
        promptKn: 'ಮೇಜಿನ ಮೇಲಿರುವ ಕೆಂಪು ಹೂಕುಂಡವು ಆನೆಯ ಆಕಾರದಲ್ಲಿದೆ.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Look closely at the bedside table on page 83 — the red pot is shaped like an elephant!',
      },
    ],
    revisionSummary: 'We spotted every hidden elephant on page 83 and mastered "in", "on", and "behind"!',
    revisionSummaryKn: 'ನಾವು ಪುಟ 83 ರ ಎಲ್ಲಾ ಆನೆಗಳನ್ನು ಹುಡುಕಿ "in", "on", "behind" ಪದಗಳನ್ನು ಕಲಿತೆವು!',
  },
];
