import { CAP_SELLER_IMAGES } from './universalBigBookImageMap';
import imgPictureTimeNature from '../assets/images/eng_picture_time_nature_1797561420969.jpg';
import imgFarmAnimals from '../assets/images/eng_farm_animals_pond_1797561422787.jpg';
import imgCapS5AaLlWords from '../assets/images/cap_s5_aa_ll_words_1798359471588.jpg';

export const CAP_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr104_3a03cde4.pdf';

export type CapActivityKind =
  | 'cap_story_part1'
  | 'cap_story_part2'
  | 'cap_sounds_circle'
  | 'cap_sequence_1_4'
  | 'cap_colour_az'
  | 'cap_butterflies_clap'
  | 'cap_p_match_syllables'
  | 'cap_cat_rat_story_maze'
  | 'cap_at_actions_mask'
  | 'cap_homes_explore';

export interface CapTeachingStep {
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
  slideId?: string;
}

export interface CapBigBookCollageItem {
  imageUrl: string;
  caption: string;
  emoji?: string;
}

export interface CapBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn: string;
  pdfPage?: number;
  imageUrl?: string;
  collageImages?: CapBigBookCollageItem[];
  emoji?: string;
  isOriginalPdf: boolean;
}

export interface CapCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'fill_blank' | 'yes_no';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  hint?: string;
}

export interface CapWarmUp {
  type: string;
  title: string;
  titleKn: string;
  duration: string;
  prompt: string;
  promptKn: string;
  actionCue: string;
  quickQuestion?: string;
  quickOptions?: string[];
  quickAnswer?: string;
}

export interface CapSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  pdfPages: number[];
  coverImage: string;
  accentColor: string;
  contentMode: 'poem' | 'lesson' | 'story';
  warmUp: CapWarmUp;
  objectives: string[];
  keyWords: string[];
  sightWords?: string[];
  importantSentences: string[];
  teachingSteps: CapTeachingStep[];
  bigBookSlides: CapBigBookSlide[];
  listenItems: Array<{ label: string; text: string; note?: string }>;
  checkQuestions: CapCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
  activityKind: CapActivityKind;
}

// ── Shared verified data from PDF aemr104_3a03cde4.pdf (pp. 54–74) ──────────
export const CAP_FIRST_SOUND_ROWS = [
  { id: 1, sound: '/k/ (c)', words: ['cap', 'cat', 'coat'] },
  { id: 2, sound: '/m/ (m)', words: ['monkey', 'mango', 'mouse'] },
  { id: 3, sound: '/b/ (b)', words: ['basket', 'bat', 'ball'] },
] as const;

export const CAP_SAME_SOUND_ROWS = [
  {
    id: 'row-c',
    prompt: 'Circle words starting with /k/ (c) like "car"',
    targetLetter: 'c',
    words: ['car', 'tap', 'can', 'rat', 'cat', 'hat', 'cow'],
    answers: ['car', 'can', 'cat', 'cow'],
  },
  {
    id: 'row-m',
    prompt: 'Circle words starting with /m/ (m) like "mat"',
    targetLetter: 'm',
    words: ['mat', 'man', 'pan', 'mango', 'banana', 'mug', 'rug'],
    answers: ['mat', 'man', 'mango', 'mug'],
  },
] as const;

export const CAP_SEQUENCE_CARDS = [
  {
    id: 'seq-3',
    order: 3,
    caption: 'The cap-seller woke up and threw his cap into the basket.',
    image: CAP_SELLER_IMAGES.throwingCap,
  },
  {
    id: 'seq-2',
    order: 2,
    caption: 'Monkeys came down and took away all the caps while he slept.',
    image: CAP_SELLER_IMAGES.monkeysStealing,
  },
  {
    id: 'seq-1',
    order: 1,
    caption: 'The cap-seller carried a basket full of caps on his head.',
    image: CAP_SELLER_IMAGES.carryingBasket,
  },
  {
    id: 'seq-4',
    order: 4,
    caption: 'The monkeys copied him and threw the caps back. He was happy!',
    image: CAP_SELLER_IMAGES.happyWalking,
  },
] as const;

export const CAP_AZ_WORDS = [
  { letter: 'Aa', word: 'Ant', emoji: '🐜' },
  { letter: 'Bb', word: 'Bee', emoji: '🐝' },
  { letter: 'Cc', word: 'Cat', emoji: '🐱' },
  { letter: 'Dd', word: 'Dog', emoji: '🐶' },
  { letter: 'Ee', word: 'Elephant', emoji: '🐘' },
  { letter: 'Ff', word: 'Fish', emoji: '🐟' },
  { letter: 'Gg', word: 'Goat', emoji: '🐐' },
  { letter: 'Hh', word: 'Hen', emoji: '🐔' },
  { letter: 'Ii', word: 'Inkpot', emoji: '🫙' },
  { letter: 'Jj', word: 'Jug', emoji: '🏺' },
  { letter: 'Kk', word: 'Kite', emoji: '🪁' },
  { letter: 'Ll', word: 'Lion', emoji: '🦁' },
  { letter: 'Mm', word: 'Monkey', emoji: '🐒' },
  { letter: 'Nn', word: 'Nest', emoji: '🪺' },
  { letter: 'Oo', word: 'Owl', emoji: '🦉' },
  { letter: 'Pp', word: 'Parrot', emoji: '🦜' },
  { letter: 'Qq', word: 'Quill', emoji: '🪶' },
  { letter: 'Rr', word: 'Rat', emoji: '🐀' },
  { letter: 'Ss', word: 'Snake', emoji: '🐍' },
  { letter: 'Tt', word: 'Tiger', emoji: '🐅' },
  { letter: 'Uu', word: 'Uniform', emoji: '👕' },
  { letter: 'Vv', word: 'Van', emoji: '🚐' },
  { letter: 'Ww', word: 'Whale', emoji: '🐋' },
  { letter: 'Xx', word: 'X-ray', emoji: '🩻' },
  { letter: 'Yy', word: 'Yak', emoji: '🐂' },
  { letter: 'Zz', word: 'Zebra', emoji: '🦓' },
] as const;

export const CAP_P_WORDS_GRID = [
  'put', 'mat', 'sat',
  'cap', 'top', 'cat',
  'pat', 'fan', 'apple',
  'pink', 'tan', 'tap',
] as const;

export const CAP_MATCH_LETTER_ROWS = [
  { row: 1, letters: ['T', 'F', 'p', 'F', 'r'], match: 'F' },
  { row: 2, letters: ['b', 'C', 'd', 'b', 'q'], match: 'b' },
  { row: 3, letters: ['o', 'q', 'n', 'o', 'r'], match: 'o' },
  { row: 4, letters: ['W', 'x', 'M', 'W', 'V'], match: 'W' },
] as const;

export const CAP_INITIAL_MATCH_PAIRS = [
  { left: 'hop', right: 'hide', sound: '/h/' },
  { left: 'sand', right: 'socks', sound: '/s/' },
  { left: 'jump', right: 'jet', sound: '/j/' },
  { left: 'run', right: 'rat', sound: '/r/' },
  { left: 'dance', right: 'dog', sound: '/d/' },
] as const;

export const CAP_TWO_SYLLABLE_WORDS = [
  { word: 'monkey', part1: 'mon', part2: 'key', kn: 'ಕೋತಿ' },
  { word: 'seller', part1: 'sell', part2: 'er', kn: 'ಮಾರಾಟಗಾರ' },
  { word: 'basket', part1: 'bas', part2: 'ket', kn: 'ಬುಟ್ಟಿ' },
  { word: 'donkey', part1: 'don', part2: 'key', kn: 'ಕತ್ತೆ' },
] as const;

export const CAP_AT_FAMILY = [
  { letter: 'B', word: 'Bat', emoji: '🏏' },
  { letter: 'C', word: 'Cat', emoji: '🐱' },
  { letter: 'M', word: 'Mat', emoji: '🧶' },
  { letter: 'F', word: 'Fat', emoji: '😀' },
  { letter: 'R', word: 'Rat', emoji: '🐀' },
  { letter: 'H', word: 'Hat', emoji: '🎩' },
] as const;

export const CAP_ACTION_WORDS_P71 = [
  { word: 'catch', cmd: 'Catch the ball.', emoji: '🤲', kn: 'ಹಿಡಿ' },
  { word: 'throw', cmd: 'Throw the ball.', emoji: '🤾', kn: 'ಎಸೆ' },
  { word: 'hide', cmd: 'Hide under a table.', emoji: '🙈', kn: 'ಅಡಗಿಕೋ' },
  { word: 'open', cmd: 'Open your pencil box or bag.', emoji: '📂', kn: 'ತೆರೆ' },
  { word: 'close', cmd: 'Close your pencil box or bag.', emoji: '📁', kn: 'ಮುಚ್ಚು' },
  { word: 'say', cmd: 'Say hurray!!', emoji: '🎉', kn: 'ಹೇಳು' },
] as const;

export const CAP_ANIMAL_HOMES_P74 = [
  { id: 'lion', animal: 'Lion', home: 'Cave / Den', homeEmoji: '🪨', animalEmoji: '🦁', kn: 'ಸಿಂಹ → ಗುಹೆ' },
  { id: 'rabbit', animal: 'Rabbit', home: 'Burrow', homeEmoji: '🕳️', animalEmoji: '🐰', kn: 'ಮೊಲ → ಬಿಲ' },
  { id: 'ant', animal: 'Ant', home: 'Anthill', homeEmoji: '⛰️', animalEmoji: '🐜', kn: 'ಇರುವೆ → ಹುತ್ತ' },
  { id: 'bee', animal: 'Bee', home: 'Beehive', homeEmoji: '🍯', animalEmoji: '🐝', kn: 'ಜೇನುನೊಣ → ಜೇನುಗೂಡು' },
  { id: 'spider', animal: 'Spider', home: 'Web', homeEmoji: '🕸️', animalEmoji: '🕷️', kn: 'ಜೇಡ → ಬಲೆ' },
] as const;

export const CAP_SELLER_SCENES: CapSceneData[] = [
  // ── SESSION 1: Page 54 (PDF p. 1) — Story Part 1 ──
  {
    id: 'cap-s1',
    sceneNumber: 1,
    title: 'The Cap-seller & the Monkeys (Part 1)',
    titleKn: 'ಟೋಪಿ ಮಾರುವವನು ಮತ್ತು ಕೋತಿಗಳು (ಭಾಗ 1)',
    pagesLabel: 'Page 54 (PDF p. 1)',
    pdfPages: [1],
    coverImage: CAP_SELLER_IMAGES.carryingBasket,
    accentColor: '#0B3C7D',
    contentMode: 'story',
    warmUp: {
      type: 'balance_basket',
      title: 'Balance the Invisible Cap Basket!',
      titleKn: 'ತಲೆಯ ಮೇಲೆ ಟೋಪಿ ಬುಟ್ಟಿ ಸಮತೋಲನ!',
      duration: '3 min',
      prompt: 'Walk gently in place pretending you are balancing a big basket of colourful caps on your head!',
      promptKn: 'ನಿಮ್ಮ ತಲೆಯ ಮೇಲೆ ಬಣ್ಣಬಣ್ಣದ ಟೋಪಿಗಳ ಬುಟ್ಟಿ ಇಟ್ಟುಕೊಂಡು ನಿಧಾನವಾಗಿ ನಡೆಯುವಂತೆ ಅಭಿನಯಿಸಿ!',
      actionCue: 'Hold basket high! Walk slowly! Now yawn and rest under a shady tree!',
    },
    objectives: [
      'Listen to and enjoy Part 1 of the story "The Cap-seller and the Monkeys".',
      'Understand who a cap-seller is and what he carried in his basket.',
      'Recall what the monkeys on the tree did while he slept.',
    ],
    keyWords: ['cap-seller', 'caps', 'basket', 'head', 'tree', 'slept', 'monkeys'],
    importantSentences: [
      'Once there was a man who sold caps.',
      'He carried many caps in a basket on his head. He was a cap-seller.',
      'One day, he slept under a tree.',
      'There were monkeys on the tree. They came down and took away all the caps.',
    ],
    teachingSteps: [
      {
        id: 'cap-s1-t1',
        stepNumber: 1,
        label: 'Meet the Cap-seller',
        teacherInstructionKn: 'ಬಣ್ಣಬಣ್ಣದ ಟೋಪಿಗಳ ಬುಟ್ಟಿಯನ್ನು ತಲೆಯ ಮೇಲೆ ಹೊತ್ತಿರುವ ಟೋಪಿ ಮಾರುವವನ ಚಿತ್ರ ತೋರಿಸಿ.',
        explainScriptEn: 'Once there was a man who sold caps. He carried many colourful caps in a basket on his head. He was a cap-seller!',
        englishContent: 'Once there was a man who sold caps. He carried many caps in a basket on his head. He was a cap-seller.',
        action: 'Balance both hands lightly on your head like carrying a basket.',
        expectedResponse: 'He was a cap-seller!',
        audioText: 'Once there was a man who sold caps. He carried many caps in a basket on his head. He was a cap-seller.',
        emoji: '🧢',
        slideId: 'cap-s1-bb2',
      },
      {
        id: 'cap-s1-t2',
        stepNumber: 2,
        label: 'Rest Under the Tree',
        teacherInstructionKn: 'ಟೋಪಿ ಮಾರುವವನು ದಣಿದು ಮರದ ತಂಪಾದ ನೆರಳಿನಲ್ಲಿ ನಿದ್ರೆ ಮಾಡಿದ ದೃಶ್ಯವನ್ನು ತೋರಿಸಿ.',
        explainScriptEn: 'He felt tired from walking in the warm sun. One day, he sat down and slept peacefully under a big shady tree.',
        englishContent: 'One day, he slept under a tree.',
        action: 'Fold hands under cheek and close eyes softly.',
        expectedResponse: 'He slept under a tree.',
        audioText: 'One day, he slept under a tree.',
        emoji: '🌳',
        slideId: 'cap-s1-bb3',
      },
      {
        id: 'cap-s1-t3',
        stepNumber: 3,
        label: 'Monkeys Take the Caps!',
        teacherInstructionKn: 'ಮರದ ಮೇಲಿದ್ದ ಕೋತಿಗಳು ಕೆಳಗೆ ಇಳಿದು ಎಲ್ಲಾ ಟೋಪಿಗಳನ್ನು ತೆಗೆದುಕೊಂಡು ಹೋದವು ಎಂದು ಅಭಿನಯದೊಂದಿಗೆ ಓದಿ.',
        explainScriptEn: 'Uh-oh! There were playful monkeys on the tree. They climbed down quietly and took away ALL the caps from his basket!',
        englishContent: 'There were monkeys on the tree. They came down from the tree. They took away all the caps.',
        action: 'Tiptoe fingers downward and scoop up imaginary caps!',
        expectedResponse: 'They took away all the caps!',
        audioText: 'There were monkeys on the tree. They came down from the tree. They took away all the caps.',
        emoji: '🐒',
        slideId: 'cap-s1-bb-collage',
      },
    ],
    bigBookSlides: [
      {
        id: 'cap-s1-bb1',
        title: 'The Cap-seller and the Monkeys (Page 54)',
        word: 'Page 54',
        sentence: 'Once there was a man who sold caps. He was a cap-seller.',
        question: 'What did the cap-seller carry in his basket?',
        teacherNoteKn: 'ಮೂಲ NCERT ಪುಟ 54 ತೋರಿಸಿ ಮಕ್ಕಳಿಗೆ ಚಿತ್ರದಲ್ಲಿರುವ ಟೋಪಿಗಳ ಬಣ್ಣಗಳನ್ನು ಹೇಳಲು ಕೇಳಿ.',
        teacherScriptEn: 'Look at page 54! What colourful caps can you spot in the basket on his head?',
        pdfPage: 1,
        isOriginalPdf: true,
      },
      {
        id: 'cap-s1-bb2',
        title: 'A Man Who Sold Caps',
        word: 'Carrying',
        sentence: 'He carried many caps in a basket on his head.',
        question: 'Where did he keep his basket of caps?',
        teacherNoteKn: 'ತಲೆಯ ಮೇಲೆ ಬುಟ್ಟಿ ಇಟ್ಟಿರುವುದನ್ನು ತೋರಿಸಿ "on his head" ಹೇಳಿಸಿ.',
        teacherScriptEn: 'He carried his basket on his head! Say together: on his head.',
        imageUrl: CAP_SELLER_IMAGES.carryingBasket,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s1-bb3',
        title: 'Sleeping Under the Tree',
        word: 'Sleeping',
        sentence: 'One day, he slept under a tree.',
        question: 'Where did the cap-seller sleep?',
        teacherNoteKn: 'ಮರದ ನೆರಳಿನಲ್ಲಿ ವಿಶ್ರಾಂತಿ ಪಡೆಯುತ್ತಿರುವ ದೃಶ್ಯ ತೋರಿಸಿ.',
        teacherScriptEn: 'It was warm, so he slept under a big cool tree!',
        imageUrl: CAP_SELLER_IMAGES.sleepingTree,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s1-bb4',
        title: 'Monkeys Took the Caps!',
        word: 'Stealing',
        sentence: 'They came down from the tree. They took away all the caps.',
        question: 'Who took away all the caps?',
        teacherNoteKn: 'ಮರದ ಮೇಲಿಂದ ಇಳಿದ ಕೋತಿಗಳು ಟೋಪಿ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ ಚಿತ್ರ ತೋರಿಸಿ.',
        teacherScriptEn: 'Look! Naughty monkeys came down and took all his caps while he slept!',
        imageUrl: CAP_SELLER_IMAGES.monkeysStealing,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s1-bb-collage',
        title: 'Part 1 Story Collage (3 Scenes)',
        word: 'Story Collage',
        sentence: 'Carrying caps → Sleeping under a tree → Monkeys took the caps!',
        question: 'Point to each scene and tell the story in order!',
        teacherNoteKn: 'ಮೂರು ದೃಶ್ಯಗಳನ್ನು ಒಟ್ಟಿಗೆ ತೋರಿಸಿ ಮಕ್ಕಳಿಂದ ಕಥೆಯನ್ನು ಕ್ರಮವಾಗಿ ಹೇಳಿಸಿ.',
        teacherScriptEn: 'Look at all three story scenes together: 1. He carried caps. 2. He slept under a tree. 3. Monkeys took away all his caps!',
        collageImages: [
          { imageUrl: CAP_SELLER_IMAGES.carryingBasket, caption: 'He carried caps in a basket.', emoji: '🧢' },
          { imageUrl: CAP_SELLER_IMAGES.sleepingTree, caption: 'He slept under a tree.', emoji: '🌳' },
          { imageUrl: CAP_SELLER_IMAGES.monkeysStealing, caption: 'Monkeys took all the caps!', emoji: '🐒' },
        ],
        isOriginalPdf: false,
      },
    ],
    listenItems: [
      { label: 'Line 1', text: 'Once there was a man who sold caps.' },
      { label: 'Line 2', text: 'He carried many caps in a basket on his head.' },
      { label: 'Line 3', text: 'They came down from the tree and took away all the caps.' },
    ],
    checkQuestions: [
      {
        id: 'cap-s1-q1',
        format: 'mcq',
        prompt: 'What did the man in the story sell (page 54)?',
        options: ['Caps', 'Toys', 'Mangoes'],
        correctAnswer: 'Caps',
        teacherExplanation: 'He was called a cap-seller because he sold caps.',
      },
      {
        id: 'cap-s1-q2',
        format: 'mcq',
        prompt: 'Where did the cap-seller carry his basket of caps?',
        options: ['On his head', 'On his back', 'In his pocket'],
        correctAnswer: 'On his head',
        teacherExplanation: 'The story says: "He carried many caps in a basket on his head."',
      },
      {
        id: 'cap-s1-q3',
        format: 'mcq',
        prompt: 'Where did the cap-seller sleep one day?',
        options: ['Under a tree', 'Inside a bus', 'By a pond'],
        correctAnswer: 'Under a tree',
        teacherExplanation: 'He slept under a shady tree.',
      },
      {
        id: 'cap-s1-q4',
        format: 'mcq',
        prompt: 'Who came down from the tree and took away all the caps?',
        options: ['Monkeys', 'Birds', 'Cows'],
        correctAnswer: 'Monkeys',
        teacherExplanation: 'Monkeys sitting on the tree climbed down and took the caps.',
      },
      {
        id: 'cap-s1-q5',
        format: 'true_false',
        prompt: 'The monkeys took away all the caps while the cap-seller was sleeping.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes, he was fast asleep under the tree.',
      },
    ],
    revisionSummary: 'A cap-seller carried caps in a basket on his head. While he slept under a tree, monkeys came down and took all his caps.',
    revisionSummaryKn: 'ಟೋಪಿ ಮಾರುವವನು ತಲೆಯ ಮೇಲೆ ಟೋಪಿಗಳ ಬುಟ್ಟಿಯನ್ನು ಹೊತ್ತಿದ್ದನು. ಅವನು ಮರದ ಕೆಳಗೆ ಮಲಗಿದ್ದಾಗ ಕೋತಿಗಳು ಎಲ್ಲಾ ಟೋಪಿಗಳನ್ನು ತೆಗೆದುಕೊಂಡು ಹೋದವು.',
    activityKind: 'cap_story_part1',
  },

  // ── SESSION 2: Pages 55–56 (PDF pp. 2–3) — Story Part 2 & Clever Idea ──
  {
    id: 'cap-s2',
    sceneNumber: 2,
    title: "The Cap-seller's Clever Idea (Part 2)",
    titleKn: 'ಟೋಪಿ ಮಾರುವವನ ಜಾಣ ಉಪಾಯ (ಭಾಗ 2)',
    pagesLabel: 'Pages 55–56 (PDF pp. 2–3)',
    pdfPages: [2, 3],
    coverImage: CAP_SELLER_IMAGES.throwingCap,
    accentColor: '#B45309',
    contentMode: 'story',
    warmUp: {
      type: 'copy_me',
      title: 'Monkey See, Monkey Do Mirror!',
      titleKn: 'ಕೋತಿಯಂತೆ ಅನುಕರಿಸುವ ಕನ್ನಡಿ ಆಟ!',
      duration: '3 min',
      prompt: 'Watch me! Shake your fists! Scratch your head! Whatever I do, copy me with a giggle!',
      promptKn: 'ನನ್ನನ್ನು ನೋಡಿ! ಮುಷ್ಟಿ ಅಲ್ಲಾಡಿಸಿ! ತಲೆ ಕೆರೆದುಕೊಳ್ಳಿ! ನಾನು ಮಾಡಿದಂತೆಯೇ ನಗುತ್ತಾ ಮಾಡಿ!',
      actionCue: 'Shake fists → Scratch head → Wave both hands → Smile wide!',
    },
    objectives: [
      'Enjoy Part 2 of the story and predict: "What do you think the cap-seller would do now?"',
      'Notice how monkeys copied his actions (shaking fists, scratching head, throwing cap).',
      'Understand why the cap-seller got all his caps back and went away happily.',
    ],
    keyWords: ['empty', 'woke up', 'above', 'wearing', 'fists', 'scratched', 'idea', 'threw', 'happily'],
    importantSentences: [
      'The cap-seller woke up. He saw the basket was empty!',
      'The monkeys were wearing his caps.',
      'The cap-seller shook his fists and scratched his head. The monkeys did the same.',
      'He threw his cap into the empty basket. The monkeys also did the same.',
      'The cap-seller got all his caps back and went away happily.',
    ],
    teachingSteps: [
      {
        id: 'cap-s2-t1',
        stepNumber: 1,
        label: 'Empty Basket Surprise!',
        teacherInstructionKn: 'ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿರುವುದನ್ನು ನೋಡಿ ಮೇಲಕ್ಕೆ ನೋಡಿದಾಗ ಕೋತಿಗಳು ಟೋಪಿ ಧರಿಸಿದ್ದವು ಎಂದು ಅಭಿನಯಿಸಿ.',
        explainScriptEn: 'Read the exact textbook lines: "The cap-seller woke up. He saw the basket was empty! He looked around and above. The monkeys were wearing his caps."',
        englishContent: 'The cap-seller woke up. He saw the basket was empty!\nHe looked around and above. The monkeys were wearing his caps.',
        action: 'Open palms wide for "empty", then look way up above.',
        expectedResponse: 'The monkeys were wearing his caps!',
        audioText: 'The cap-seller woke up. He saw the basket was empty! He looked around and above. The monkeys were wearing his caps.',
        emoji: '😮',
        slideId: 'cap-s2-bb-surprise',
      },
      {
        id: 'cap-s2-t2',
        stepNumber: 2,
        label: 'Think & Guess!',
        teacherInstructionKn: 'ಪುಟ 55ರ ನೀಲಿ ಪೆಟ್ಟಿಗೆಯ ಪ್ರಶ್ನೆ ಕೇಳಿ ಮಕ್ಕಳಿಗೆ ಯೋಚಿಸಿ ಊಹಿಸಲು ಸಮಯ ನೀಡಿ.',
        explainScriptEn: 'Pause and think like the story teacher! What do you think the cap-seller would do now? Listen to children’s fun ideas!',
        englishContent: 'What do you think the cap-seller would do now?',
        action: 'Tap temple gently while thinking together.',
        expectedResponse: 'He will think of a clever idea!',
        audioText: 'What do you think the cap-seller would do now?',
        emoji: '🤔',
        slideId: 'cap-s2-bb1',
      },
      {
        id: 'cap-s2-t3',
        stepNumber: 3,
        label: 'Shook Fists & Scratched Head',
        teacherInstructionKn: 'ಮುಷ್ಟಿ ಅಲ್ಲಾಡಿಸುವುದು ಮತ್ತು ತಲೆ ಕೆರೆದುಕೊಳ್ಳುವ ಅಭಿನಯವನ್ನು ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಿಗೆ ಮಾಡಿ.',
        explainScriptEn: 'He shook his fists — the monkeys shook theirs too! He scratched his head — the monkeys scratched their heads too! Copy-cats!',
        englishContent: 'The cap-seller shook his fists at the monkeys. They also did the same. He scratched his head. The monkeys did the same.',
        action: 'Shake fists gently, then scratch head.',
        expectedResponse: 'The monkeys did the same!',
        audioText: 'The cap-seller shook his fists at the monkeys. They also did the same. The cap-seller scratched his head. The monkeys did the same.',
        emoji: '✊',
        slideId: 'cap-s2-bb4',
      },
      {
        id: 'cap-s2-t4',
        stepNumber: 4,
        label: 'Clever Idea & Happy Ending!',
        teacherInstructionKn: 'ತನ್ನ ಟೋಪಿಯನ್ನು ಖಾಲಿ ಬುಟ್ಟಿಗೆ ಎಸೆದಾಗ ಕೋತಿಗಳೂ ಹಾಗೇ ಮಾಡಿದವು ಮತ್ತು ಅವನು ಖುಷಿಯಿಂದ ಹೊರಟನು ಎಂದು ಹೇಳಿ.',
        explainScriptEn: 'Read the exact ending lines: "The cap-seller had an idea! He took off his cap and threw it into the empty basket. The monkeys also did the same. The cap-seller got all his caps back and went away happily."',
        englishContent: 'The cap-seller had an idea!\nHe took off his cap and threw it into the empty basket.\nThe monkeys also did the same.\nThe cap-seller got all his caps back and went away happily.',
        action: 'Pretend to toss a cap into a basket, then walk away smiling!',
        expectedResponse: 'He went away happily!',
        audioText: 'The cap-seller had an idea! He took off his cap and threw it into the empty basket. The monkeys also did the same. The cap-seller got all his caps back and went away happily.',
        emoji: '😄',
        slideId: 'cap-s2-bb-ending',
      },
    ],
    bigBookSlides: [
      {
        id: 'cap-s2-bb1',
        title: 'Empty Basket & Copycat Monkeys (Page 55)',
        word: 'Page 55',
        sentence: 'The basket was empty! The monkeys were wearing his caps.',
        question: 'What do you think the cap-seller would do now?',
        teacherNoteKn: 'ಪುಟ 55ರ ಪ್ರಶ್ನೆಯನ್ನು ಮಕ್ಕಳಿಗೆ ಯೋಚಿಸಲು ಮತ್ತು ಊಹಿಸಲು ಬಳಸಿ.',
        teacherScriptEn: 'Pause right here! What do you think the cap-seller will do next?',
        pdfPage: 2,
        isOriginalPdf: true,
      },
      {
        id: 'cap-s2-bb2',
        title: 'The Basket Was Empty!',
        word: 'Empty',
        sentence: 'He saw the basket was empty!',
        question: 'Was there any cap inside the basket?',
        teacherNoteKn: 'ಖಾಲಿ ಬುಟ್ಟಿ ನೋಡಿ ಆಶ್ಚರ್ಯಪಡುತ್ತಿರುವ ಚಿತ್ರ ತೋರಿಸಿ.',
        teacherScriptEn: 'Look at his face! Zero caps left inside the basket!',
        imageUrl: CAP_SELLER_IMAGES.emptyBasket,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb3',
        title: 'Monkeys Wearing Caps',
        word: 'Wearing',
        sentence: 'He looked above. The monkeys were wearing his caps.',
        question: 'Where were the caps?',
        teacherNoteKn: 'ಕೋತಿಗಳ ತಲೆ ಮೇಲಿರುವ ಟೋಪಿಗಳನ್ನು ಎಣಿಸಿ.',
        teacherScriptEn: 'Haha! Every monkey is wearing a colourful cap on its head!',
        imageUrl: CAP_SELLER_IMAGES.monkeysWearing,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb4',
        title: 'Scratching His Head',
        word: 'Copying',
        sentence: 'The cap-seller scratched his head. The monkeys did the same.',
        question: 'Why did the monkeys copy him?',
        teacherNoteKn: 'ಕೋತಿಗಳು ಅನುಕರಣೆ ಮಾಡುವ ಸ್ವಭಾವ ಹೊಂದಿವೆ ಎಂದು ಸರಳವಾಗಿ ವಿವರಿಸಿ.',
        teacherScriptEn: 'He scratched his head, and the monkeys copied him right away!',
        imageUrl: CAP_SELLER_IMAGES.scratchingHead,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb5',
        title: 'Throwing His Cap!',
        word: 'Idea!',
        sentence: 'He took off his cap and threw it into the empty basket.',
        question: 'What was his clever idea?',
        teacherNoteKn: 'ಅವನು ತನ್ನ ಟೋಪಿಯನ್ನು ಬುಟ್ಟಿಗೆ ಎಸೆದ ಉಪಾಯವನ್ನು ಹೇಳಿ.',
        teacherScriptEn: 'What a smart idea! He threw his own cap into the empty basket!',
        imageUrl: CAP_SELLER_IMAGES.throwingCap,
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb-surprise',
        title: 'Surprise Collage: Empty Basket & Monkeys',
        word: 'Surprise',
        sentence: 'He saw the basket was empty! The monkeys were wearing his caps.',
        question: 'Where did all the caps go?',
        teacherNoteKn: 'ಎರಡು ಚಿತ್ರಗಳನ್ನು ಒಟ್ಟಿಗೆ ತೋರಿಸಿ: ಬುಟ್ಟಿ ಖಾಲಿ → ಕೋತಿಗಳ ತಲೆಯಲ್ಲಿ ಟೋಪಿಗಳು!',
        teacherScriptEn: '1. Look! His basket is empty! 2. Look up! The monkeys are wearing his caps!',
        collageImages: [
          { imageUrl: CAP_SELLER_IMAGES.emptyBasket, caption: 'He saw the basket was empty!', emoji: '🧺' },
          { imageUrl: CAP_SELLER_IMAGES.monkeysWearing, caption: 'Monkeys wore his caps!', emoji: '🐒' },
        ],
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb-ending',
        title: 'Clever Idea & Happy Ending Collage',
        word: 'Ending',
        sentence: 'He threw his cap into the basket. He got all his caps back and went away happily.',
        question: 'Why did the monkeys throw their caps down?',
        teacherNoteKn: 'ಎರಡು ಚಿತ್ರಗಳನ್ನು ಒಟ್ಟಿಗೆ ತೋರಿಸಿ: ಟೋಪಿ ಎಸೆದ ಉಪಾಯ → ಖುಷಿಯಿಂದ ಮನೆಗೆ!',
        teacherScriptEn: '1. He threw his cap into the basket. 2. He got all his caps back and went away happily!',
        collageImages: [
          { imageUrl: CAP_SELLER_IMAGES.throwingCap, caption: 'He threw his cap in the basket.', emoji: '🎯' },
          { imageUrl: CAP_SELLER_IMAGES.happyWalking, caption: 'He went away happily!', emoji: '😄' },
        ],
        isOriginalPdf: false,
      },
      {
        id: 'cap-s2-bb6',
        title: 'All Caps Back! (Page 56)',
        word: 'Page 56',
        sentence: 'The monkeys also did the same. The cap-seller got all his caps back and went away happily.',
        question: 'How did the cap-seller feel at the end?',
        teacherNoteKn: 'ಮೂಲ NCERT ಪುಟ 56 ತೋರಿಸಿ ಮಕ್ಕಳಿಗೆ ಕಥೆಯನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಮರುಕಳಿಸಿ.',
        teacherScriptEn: 'Hurrah! All the monkeys threw their caps back into the basket, and the cap-seller walked away happily!',
        pdfPage: 3,
        isOriginalPdf: true,
      },
    ],
    listenItems: [
      { label: 'Surprise', text: 'He saw the basket was empty!' },
      { label: 'Copying', text: 'The cap-seller scratched his head. The monkeys did the same.' },
      { label: 'Ending', text: 'The cap-seller got all his caps back and went away happily.' },
    ],
    checkQuestions: [
      {
        id: 'cap-s2-q1',
        format: 'mcq',
        prompt: 'What did the cap-seller see inside his basket when he woke up?',
        options: ['The basket was empty', 'It had mangoes', 'A frog was inside'],
        correctAnswer: 'The basket was empty',
        teacherExplanation: 'All the caps were gone because the monkeys took them.',
      },
      {
        id: 'cap-s2-q2',
        format: 'mcq',
        prompt: 'What were the monkeys on the tree doing with the caps?',
        options: ['Wearing them on their heads', 'Hiding them under a rock', 'Washing them'],
        correctAnswer: 'Wearing them on their heads',
        teacherExplanation: 'He looked above and saw the monkeys wearing his caps.',
      },
      {
        id: 'cap-s2-q3',
        format: 'mcq',
        prompt: 'What clever idea did the cap-seller have to get his caps back?',
        options: ['He threw his cap into the basket', 'He went back to sleep', 'He climbed a wall'],
        correctAnswer: 'He threw his cap into the basket',
        teacherExplanation: 'He knew the monkeys would copy him and throw their caps too!',
      },
      {
        id: 'cap-s2-q4',
        format: 'mcq',
        prompt: 'How did the cap-seller feel at the end of the story (page 56)?',
        options: ['Happy', 'Sad', 'Angry'],
        correctAnswer: 'Happy',
        teacherExplanation: 'He got all his caps back and went away happily.',
      },
      {
        id: 'cap-s2-q5',
        format: 'true_false',
        prompt: 'When the cap-seller scratched his head, the monkeys copied him.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! The monkeys did the exact same actions.',
      },
    ],
    revisionSummary: 'When the basket was empty, the cap-seller saw monkeys wearing his caps. Because they copied him, he threw his own cap into the basket and got all his caps back happily!',
    revisionSummaryKn: 'ಬುಟ್ಟಿ ಖಾಲಿಯಾಗಿದ್ದಾಗ ಟೋಪಿ ಮಾರುವವನು ತನ್ನ ಟೋಪಿಯನ್ನು ಬುಟ್ಟಿಗೆ ಎಸೆದನು. ಕೋತಿಗಳೂ ಹಾಗೇ ಮಾಡಿದ್ದರಿಂದ ಎಲ್ಲಾ ಟೋಪಿಗಳು ಮರಳಿ ಸಿಕ್ಕವು.',
    activityKind: 'cap_story_part2',
  },

  // ── SESSION 3: Page 57 (PDF p. 4) — Let Us Speak & First Sounds (c, m, b) ──
  {
    id: 'cap-s3',
    sceneNumber: 3,
    title: 'Talk About Caps & c / m / b Sounds',
    titleKn: 'ಟೋಪಿ ಬಗ್ಗೆ ಮಾತು & c / m / b ಶಬ್ದಗಳು',
    pagesLabel: 'Page 57 (PDF p. 4)',
    pdfPages: [4],
    coverImage: CAP_SELLER_IMAGES.fists,
    accentColor: '#7C3AED',
    contentMode: 'lesson',
    warmUp: {
      type: 'sound_pop',
      title: 'Sound-Pop: /k/ · /m/ · /b/!',
      titleKn: 'ಶಬ್ದದ ಆಟ: /k/ · /m/ · /b/!',
      duration: '3 min',
      prompt: 'Tap your cheek for /k/ (cap), rub tummy for /m/ (mango), and bounce gently for /b/ (ball)!',
      promptKn: '/k/ (cap) ಗೆ ಕೆನ್ನೆ ಮುಟ್ಟಿ, /m/ (mango) ಗೆ ಹೊಟ್ಟೆ ತಟ್ಟಿ, /b/ (ball) ಗೆ ಮೆತ್ತಗೆ ಜಿಗಿಯಿರಿ!',
      actionCue: 'c-c-cap! m-m-monkey! b-b-basket!',
    },
    objectives: [
      'Talk about their own cap and its colour in a simple English sentence.',
      'Explain why the monkeys threw the caps into the basket.',
      'Identify the starting sounds /k/ (c), /m/ (m), and /b/ (b) and circle matching words.',
    ],
    keyWords: ['cap', 'cat', 'coat', 'monkey', 'mango', 'mouse', 'basket', 'bat', 'ball'],
    importantSentences: [
      'Do you have a cap? What is its colour?',
      'Why did the monkeys throw the caps in the basket?',
      'cap, cat, coat (/k/) · monkey, mango, mouse (/m/) · basket, bat, ball (/b/)',
    ],
    teachingSteps: [
      {
        id: 'cap-s3-t1',
        stepNumber: 1,
        label: 'Speak About Your Cap',
        teacherInstructionKn: 'ಮಕ್ಕಳಿಗೆ ಅವರ ಟೋಪಿ ಮತ್ತು ಅದರ ಬಣ್ಣದ ಬಗ್ಗೆ ಹೇಳಲು ಹಾಗೂ ಕೋತಿಗಳು ಟೋಪಿ ಏಕೆ ಎಸೆದವು ಎಂದು ಉತ್ತರಿಸಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        explainScriptEn: 'Answer together! Do you have a cap? Say: "Yes, I have a blue cap!" Why did the monkeys throw the caps in the basket? "Because they copied the cap-seller!"',
        englishContent: 'Do you have a cap? What is its colour?\nWhy did the monkeys throw the caps in the basket?',
        action: 'Point to your favourite colour in the classroom.',
        expectedResponse: 'They copied the cap-seller!',
        audioText: 'Do you have a cap? What is its colour? Why do you think the monkeys threw the caps in the basket?',
        emoji: '🧢',
      },
      {
        id: 'cap-s3-t2',
        stepNumber: 2,
        label: 'First Sounds: /k/, /m/, /b/',
        teacherInstructionKn: 'ಪುಟ 57ರ ಮೂರು ಸಾಲುಗಳ ಮೊದಲ ಶಬ್ದಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಒತ್ತಿ ಹೇಳಿಸಿ.',
        explainScriptEn: 'Read the textbook activity: "Identify the first sound in each row." cap, cat, coat start with /k/! monkey, mango, mouse start with /m/! basket, bat, ball start with /b/!',
        englishContent: 'Identify the first sound in each row:\n1. cap · cat · coat (/k/)\n2. monkey · mango · mouse (/m/)\n3. basket · bat · ball (/b/)',
        action: 'Repeat each starting sound three times with a smile.',
        expectedResponse: '/k/, /m/, /b/!',
        audioText: 'Row 1: cap, cat, coat. Row 2: monkey, mango, mouse. Row 3: basket, bat, ball.',
        emoji: '🔤',
      },
      {
        id: 'cap-s3-t3',
        stepNumber: 3,
        label: 'Circle Same Starting Sound',
        teacherInstructionKn: 'ಪುಟ 57ರ "Let us write" ನಲ್ಲಿ ಒಂದೇ ಮೊದಲ ಶಬ್ದದ ಪದಗಳಿಗೆ ವೃತ್ತ ಹಾಕಿಸಿ.',
        explainScriptEn: 'Read the textbook rows carefully and circle the words with the same starting sound: Row 1 has car, can, cat, cow (/k/). Row 2 has mat, man, mango, mug (/m/)!',
        englishContent: 'Circle the words with the same starting sound:\nRow 1 (car, tap, can, rat, cat, hat, cow) → car, can, cat, cow\nRow 2 (mat, man, pan, mango, banana, mug, rug) → mat, man, mango, mug',
        action: 'Draw a circle in the air each time you hear /k/ or /m/.',
        expectedResponse: 'car, can, cat, cow & mat, man, mango, mug!',
        audioText: 'Circle car, can, cat, cow. Circle mat, man, mango, mug.',
        emoji: '⭕',
      },
    ],
    bigBookSlides: [
      {
        id: 'cap-s3-bb1',
        title: 'Let Us Speak & Let Us Write (Page 57)',
        word: 'Page 57',
        sentence: 'Identify the first sound in each row and circle words with the same starting sound.',
        question: 'Which words start like "car"? Which words start like "mat"?',
        teacherNoteKn: 'ಮೂಲ NCERT ಪುಟ 57ರ ಎಲ್ಲಾ ಚಟುವಟಿಕೆಗಳನ್ನು ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಾಗಿ ಮಾಡಿ.',
        teacherScriptEn: 'Let us listen carefully to the first sound of each word on page 57!',
        pdfPage: 4,
        isOriginalPdf: true,
      },
    ],
    listenItems: [
      { label: 'Row 1 (/k/)', text: 'cap, cat, coat.' },
      { label: 'Row 2 (/m/)', text: 'monkey, mango, mouse.' },
      { label: 'Row 3 (/b/)', text: 'basket, bat, ball.' },
    ],
    checkQuestions: [
      {
        id: 'cap-s3-q1',
        format: 'mcq',
        prompt: 'What is the first sound of "monkey, mango, mouse" (page 57)?',
        options: ['/m/', '/k/', '/b/'],
        correctAnswer: '/m/',
        teacherExplanation: 'All three words start with the letter m (/m/).',
      },
      {
        id: 'cap-s3-q2',
        format: 'mcq',
        prompt: 'What is the first sound of "basket, bat, ball"?',
        options: ['/b/', '/m/', '/k/'],
        correctAnswer: '/b/',
        teacherExplanation: 'All three words start with the letter b (/b/).',
      },
      {
        id: 'cap-s3-q3',
        format: 'mcq',
        prompt: 'From Row 1 (car, tap, can, rat, cat, hat, cow), which word starts like "car"?',
        options: ['cow', 'tap', 'rat'],
        correctAnswer: 'cow',
        teacherExplanation: 'car, can, cat, cow all begin with the /k/ sound.',
      },
      {
        id: 'cap-s3-q4',
        format: 'mcq',
        prompt: 'From Row 2 (mat, man, pan, mango, banana, mug, rug), which word starts like "mat"?',
        options: ['mug', 'pan', 'banana'],
        correctAnswer: 'mug',
        teacherExplanation: 'mat, man, mango, mug all begin with the /m/ sound.',
      },
      {
        id: 'cap-s3-q5',
        format: 'true_false',
        prompt: 'The monkeys threw the caps into the basket because they copied the cap-seller.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        teacherExplanation: 'Yes! Monkeys copy actions they see.',
      },
    ],
    revisionSummary: 'We practised starting sounds /k/ (cap, cat, coat), /m/ (monkey, mango, mouse), and /b/ (basket, bat, ball), and circled matching words on page 57.',
    revisionSummaryKn: 'ನಾವು ಪುಟ 57ರಲ್ಲಿ /k/, /m/, /b/ ಆರಂಭಿಕ ಶಬ್ದಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿದೆವು ಮತ್ತು ಒಂದೇ ಶಬ್ದದ ಪದಗಳಿಗೆ ವೃತ್ತ ಹಾಕಿದೆವು.',
    activityKind: 'cap_sounds_circle',
  },

  // ── SESSION 4: Page 58 (PDF p. 5) — Story Sequencing (1–4) ──
  {
    id: 'cap-s4',
    sceneNumber: 4,
    title: 'Story Picture Order (1 to 4)',
    titleKn: 'ಕಥೆಯ ಚಿತ್ರಗಳ ಕ್ರಮ (1 ರಿಂದ 4)',
    pagesLabel: 'Page 58 (PDF p. 5)',
    pdfPages: [5],
    coverImage: CAP_SELLER_IMAGES.happyWalking,
    accentColor: '#047857',
    contentMode: 'lesson',
    warmUp: {
      type: 'order_fingers',
      title: '1–2–3–4 Story Finger Steps!',
      titleKn: '1–2–3–4 ಕಥೆಯ ಬೆರಳ ಹಂತಗಳು!',
      duration: '3 min',
      prompt: 'Hold up 1, 2, 3, 4 fingers as we say First, Next, Then, Finally!',
      promptKn: 'ಮೊದಲು (1), ನಂತರ (2), ಆಮೇಲೆ (3), ಕೊನೆಗೆ (4) ಎಂದು ಬೆರಳು ತೋರಿಸಿ ಹೇಳಿ!',
      actionCue: '1: First! 2: Next! 3: Then! 4: Finally!',
    },
    objectives: [
      'Number the four Cap-seller story pictures (1–4) in the correct sequence.',
      'Retell the story briefly in their own simple English words.',
    ],
    keyWords: ['first', 'next', 'then', 'finally', 'order', 'story'],
    importantSentences: [
      '1. The cap-seller carried caps in a basket on his head.',
      '2. Monkeys took away all his caps while he slept.',
      '3. He threw his own cap into the empty basket.',
      '4. The monkeys threw the caps back and he went away happily.',
    ],
    teachingSteps: [
      {
        id: 'cap-s4-t1',
        stepNumber: 1,
        label: 'Picture 1 & 2 (Beginning)',
        teacherInstructionKn: 'ಬುಟ್ಟಿ ಹೊತ್ತ ಚಿತ್ರವನ್ನು 1 ಮತ್ತು ಕೋತಿಗಳು ಟೋಪಿ ತೆಗೆದುಕೊಳ್ಳುವ ಚಿತ್ರವನ್ನು 2 ಎಂದು ಗುರುತಿಸಿ.',
        explainScriptEn: 'Read sentences 1 and 2 in story order: "1. The cap-seller carried many caps in a basket on his head. 2. Monkeys came down and took away all his caps while he slept."',
        englishContent: '1. The cap-seller carried many caps in a basket on his head.\n2. Monkeys came down and took away all his caps while he slept.',
        action: 'Hold up 1 finger, then 2 fingers.',
        expectedResponse: '1 carrying, 2 monkeys took caps!',
        audioText: 'First, the cap-seller carried many caps in a basket on his head. Next, the monkeys came down and took away all his caps while he slept.',
        emoji: '1️⃣',
      },
      {
        id: 'cap-s4-t2',
        stepNumber: 2,
        label: 'Picture 3 & 4 (Idea & End)',
        teacherInstructionKn: 'ಟೋಪಿ ಎಸೆಯುವ ಉಪಾಯವನ್ನು 3 ಮತ್ತು ಸಂತೋಷದ ಅಂತ್ಯವನ್ನು 4 ಎಂದು ಗುರುತಿಸಿ ಮಕ್ಕಳಿಗೆ ಕಥೆ ಹೇಳಿಸಿ.',
        explainScriptEn: 'Read sentences 3 and 4 in story order: "3. He took off his cap and threw it into the empty basket. 4. The monkeys threw the caps back and he went away happily."',
        englishContent: '3. He took off his cap and threw it into the empty basket.\n4. The monkeys threw the caps back and he went away happily.',
        action: 'Hold up 3 fingers, then 4 fingers!',
        expectedResponse: '3 threw cap, 4 happy ending!',
        audioText: 'Then, he threw his cap into the basket. Finally, he got all his caps back happily.',
        emoji: '4️⃣',
      },
    ],
    bigBookSlides: [
      {
        id: 'cap-s4-bb1',
        title: 'Write Numbers 1–4 (Page 58)',
        word: 'Page 58',
        sentence: 'Write the numbers (1–4) next to the pictures according to the story.',
        question: 'Which picture comes first? Which comes last?',
        teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಸ್ವಂತ ಸರಳ ಇಂಗ್ಲಿಷ್ ಪದಗಳಲ್ಲಿ ಕಥೆ ಹೇಳಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
        teacherScriptEn: 'Look carefully at the 4 pictures on page 58. Let us put them in story order: 1, 2, 3, 4!',
        pdfPage: 5,
        isOriginalPdf: true,
      },
    ],
    listenItems: [
      { label: 'Order 1–4', text: 'First carried caps, next monkeys stole caps, then threw his cap, finally got all caps back!' },
    ],
    checkQuestions: [
      {
        id: 'cap-s4-q1',
        format: 'mcq',
        prompt: 'Which event happens FIRST (Number 1) in "The Cap-seller and the Monkeys"?',
        options: ['The cap-seller carries caps in a basket', 'He gets all his caps back', 'He throws his cap'],
        correctAnswer: 'The cap-seller carries caps in a basket',
        teacherExplanation: 'The story begins with the cap-seller carrying caps on his head.',
      },
      {
        id: 'cap-s4-q2',
        format: 'mcq',
        prompt: 'Which event happens LAST (Number 4) in the story?',
        options: ['He gets all his caps back happily', 'He sleeps under a tree', 'Monkeys steal the caps'],
        correctAnswer: 'He gets all his caps back happily',
        teacherExplanation: 'The happy ending is when every cap lands back in his basket.',
      },
      {
        id: 'cap-s4-q3',
        format: 'mcq',
        prompt: 'What happened right BEFORE the monkeys threw their caps back?',
        options: ['The cap-seller threw his cap into the basket', 'He went to sleep', 'He bought a cat'],
        correctAnswer: 'The cap-seller threw his cap into the basket',
        teacherExplanation: 'They copied him throwing his cap into the basket.',
      },
      {
        id: 'cap-s4-q4',
        format: 'true_false',
        prompt: 'In story order, the cap-seller gets all his caps back BEFORE he sleeps under the tree.',
        options: ['True', 'False'],
        correctAnswer: 'False',
        teacherExplanation: 'No! He slept first, lost the caps, then got them back at the end.',
      },
      {
        id: 'cap-s4-q5',
        format: 'mcq',
        prompt: 'Which number goes under the picture where monkeys are stealing the caps while he sleeps?',
        options: ['2', '4', '1'],
        correctAnswer: '2',
        teacherExplanation: 'Monkeys taking the caps is the second event in the sequence.',
      },
    ],
    revisionSummary: 'We arranged the 4 story pictures on page 58 in order (1–4) and practised retelling the story in our own words.',
    revisionSummaryKn: 'ನಾವು ಪುಟ 58ರ 4 ಚಿತ್ರಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ (1–4) ಜೋಡಿಸಿ ಕಥೆಯನ್ನು ಮರುಕಳಿಸಿದೆವು.',
    activityKind: 'cap_sequence_1_4',
  },

  // ── SESSION 5: Pages 59–62 (PDF pp. 6–9) — Colour & Write + A–Z Strip ──
  {
    id: 'cap-s5',
    sceneNumber: 5,
    title: 'Colour, Write & Aa–Zz Alphabet',
    titleKn: 'ಬಣ್ಣ ತುಂಬಿ, ಬರೆಯಿರಿ & Aa–Zz ಅಕ್ಷರಮಾಲೆ',
    pagesLabel: 'Pages 59–62 (PDF pp. 6–9)',
    pdfPages: [6, 7, 8, 9],
    coverImage: imgCapS5AaLlWords,
    accentColor: '#0E7490',
    contentMode: 'lesson',
    warmUp: {
      type: 'alphabet_march',
      title: 'A–Z Marching Clap Song!',
      titleKn: 'A–Z ನಡಿಗೆ ಮತ್ತು ಚಪ್ಪಾಳೆ ಹಾಡು!',
      duration: '3 min',
      prompt: 'March gently in place while singing A to Z clearly from Ant all the way to Zebra!',
      promptKn: 'A (Ant) ನಿಂದ Z (Zebra) ವರೆಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಹಾಡುತ್ತಾ ನಿಧಾನವಾಗಿ ಹೆಜ್ಜೆ ಹಾಕಿ!',
      actionCue: 'A-Ant! B-Bee! C-Cat! ... Y-Yak! Z-Zebra!',
    },
    objectives: [
      'Colour and copy the 4 story words neatly: a tree, a monkey, a cap, a basket.',
      'Read and write the full Aa–Zz picture alphabet (Ant to Zebra).',
      'Write their own name neatly inside the page 62 name board.',
    ],
    keyWords: ['a tree', 'a monkey', 'a cap', 'a basket', 'Aa–Zz', 'my name'],
    importantSentences: [
      'a tree · a monkey · a cap · a basket',
      'Aa Ant · Bb Bee · Cc Cat · ... · Yy Yak · Zz Zebra',
      'Now write your name here!',
    ],
    teachingSteps: [
      {
        id: 'cap-s5-t1',
        stepNumber: 1,
        label: 'Colour & Write Story Words',
        teacherInstructionKn: 'ಪುಟ 59ರ ಚಿತ್ರಗಳಿಗೆ ಬಣ್ಣ ತುಂಬಿ, ಸಣ್ಣ (thin) ಅಥವಾ ಮಧ್ಯಮ (medium) ಬ್ರಷ್ ಮತ್ತು ಎರೇಸರ್ ಬಳಸಿ a tree, a monkey, a cap, a basket ಬರೆಯಲು ಹೇಳಿ.',
        explainScriptEn: 'Look at page 59! Pick a picture to colour neatly using our thin or medium brush, and read aloud: a tree, a monkey, a cap, a basket.',
        englishContent: 'a tree · a monkey · a cap · a basket',
        action: 'Trace each word gently with your pointer finger.',
        expectedResponse: 'a tree, a monkey, a cap, a basket!',
        audioText: 'Colour and write: a tree, a monkey, a cap, a basket.',
        emoji: '🖌️',
      },
      {
        id: 'cap-s5-t2',
        stepNumber: 2,
        label: 'Aa–Ll Picture Words',
        teacherInstructionKn: 'ಪುಟ 59–60ರಲ್ಲಿ Ant ನಿಂದ Lion ವರೆಗಿನ ಚಿತ್ರಗಳೊಂದಿಗೆ ಅಕ್ಷರಗಳನ್ನು ಓದಿಸಿ.',
        explainScriptEn: 'Read the first half together: Ant, Bee, Cat, Dog, Elephant, Fish, Goat, Hen, Inkpot, Jug, Kite, Lion!',
        englishContent: 'Aa Ant · Bb Bee · Cc Cat · Dd Dog · Ee Elephant · Ff Fish · Gg Goat · Hh Hen · Ii Inkpot · Jj Jug · Kk Kite · Ll Lion',
        action: 'Clap once as you read each letter word!',
        expectedResponse: 'Aa Ant through Ll Lion!',
        audioText: 'A for Ant, B for Bee, C for Cat, D for Dog, E for Elephant, F for Fish, G for Goat, H for Hen, I for Inkpot, J for Jug, K for Kite, L for Lion.',
        emoji: '🐜',
      },
      {
        id: 'cap-s5-t3',
        stepNumber: 3,
        label: 'Mm–Zz & Write Your Name',
        teacherInstructionKn: 'ಪುಟ 61–62ರಲ್ಲಿ Monkey ನಿಂದ Zebra ವರೆಗೆ ಓದಿಸಿ, ಕೊನೆಯಲ್ಲಿ "Now write your name here" ಬೋರ್ಡ್‌ನಲ್ಲಿ ಮಕ್ಕಳ ಹೆಸರು ಬರೆಯಲು ಹೇಳಿ.',
        explainScriptEn: 'Now read EVERY letter from Mm to Zz clearly: Monkey, Nest, Owl, Parrot, Quill, Rat, Snake, Tiger, Uniform, Van, Whale, X-ray, Yak, Zebra! Then write your own name neatly on page 62.',
        englishContent: 'Mm Monkey · Nn Nest · Oo Owl · Pp Parrot · Qq Quill · Rr Rat · Ss Snake · Tt Tiger · Uu Uniform · Vv Van · Ww Whale · Xx X-ray · Yy Yak · Zz Zebra\nNow write your name here.',
        action: 'Spell the first letter of your name in the air!',
        expectedResponse: 'My name starts with ___!',
        audioText: 'M for Monkey, N for Nest, O for Owl, P for Parrot, Q for Quill, R for Rat, S for Snake, T for Tiger, U for Uniform, V for Van, W for Whale, X for X-ray, Y for Yak, Z for Zebra. Now write your name here.',
        emoji: '🦓',
      },
    ],
    bigBookSlides: [
      { id: 'cap-s5-bb1', title: 'Colour & Write (Page 59)', word: 'Page 59', sentence: 'Colour and write: a tree, a monkey, a cap, a basket. Aa Ant, Bb Bee, Cc Cat.', question: 'What colours will you choose for the cap and tree?', teacherNoteKn: 'ಪುಟ 59ರಲ್ಲಿರುವ 4 ಚಿತ್ರಗಳನ್ನು ಮತ್ತು Aa–Cc ಬರಹ ತೋರಿಸಿ.', teacherScriptEn: 'Let us colour a tree, a monkey, a cap, and a basket!', pdfPage: 6, isOriginalPdf: true },
      { id: 'cap-s5-bb2', title: 'Dd–Ll Alphabet Strip (Page 60)', word: 'Page 60', sentence: 'Dog, Elephant, Fish, Goat, Hen, Inkpot, Jug, Kite, Lion.', question: 'Which animal starts with E?', teacherNoteKn: 'ಪುಟ 60ರ ಎಲ್ಲಾ 9 ಚಿತ್ರಗಳನ್ನು ಬೆರಳಿಟ್ಟು ಓದಿಸಿ.', teacherScriptEn: 'Read Dd Dog through Ll Lion clearly!', pdfPage: 7, isOriginalPdf: true },
      { id: 'cap-s5-bb3', title: 'Mm–Uu Alphabet Strip (Page 61)', word: 'Page 61', sentence: 'Monkey, Nest, Owl, Parrot, Quill, Rat, Snake, Tiger, Uniform.', question: 'Which bird starts with O?', teacherNoteKn: 'ಪುಟ 61ರ ಎಲ್ಲಾ 9 ಚಿತ್ರಗಳನ್ನು ಓದಿಸಿ.', teacherScriptEn: 'Read Mm Monkey through Uu Uniform!', pdfPage: 8, isOriginalPdf: true },
      { id: 'cap-s5-bb4', title: 'Vv–Zz & Your Name (Page 62)', word: 'Page 62', sentence: 'Van, Whale, X-ray, Yak, Zebra. Now write your name here!', question: 'What is the first letter of your name?', teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಹೆಸರನ್ನು ದೊಡ್ಡ ಹಾಗೂ ಸಣ್ಣ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯಲಿ.', teacherScriptEn: 'Finish V to Z and write your proud name in the box!', pdfPage: 9, isOriginalPdf: true },
    ],
    listenItems: [
      { label: 'Story Words', text: 'a tree, a monkey, a cap, a basket.' },
      { label: 'A–Z Strip', text: 'Ant, Bee, Cat, Dog, Elephant, Fish, Goat, Hen, Inkpot, Jug, Kite, Lion, Monkey, Nest, Owl, Parrot, Quill, Rat, Snake, Tiger, Uniform, Van, Whale, X-ray, Yak, Zebra.' },
    ],
    checkQuestions: [
      { id: 'cap-s5-q1', format: 'mcq', prompt: 'In the Aa–Zz strip (page 60), which word is shown for "Ii"?', options: ['Inkpot', 'Igloo', 'Ice'], correctAnswer: 'Inkpot', teacherExplanation: 'Page 60 shows Ii — Inkpot.' },
      { id: 'cap-s5-q2', format: 'mcq', prompt: 'In the Aa–Zz strip (page 61), which word is shown for "Qq"?', options: ['Quill', 'Queen', 'Quilt'], correctAnswer: 'Quill', teacherExplanation: 'Page 61 shows Qq — Quill.' },
      { id: 'cap-s5-q3', format: 'mcq', prompt: 'In the Aa–Zz strip (page 62), which word is shown for "Ww"?', options: ['Whale', 'Water', 'Watch'], correctAnswer: 'Whale', teacherExplanation: 'Page 62 shows Ww — Whale.' },
      { id: 'cap-s5-q4', format: 'mcq', prompt: 'Which word is shown for "Uu" on page 61?', options: ['Uniform', 'Umbrella', 'Up'], correctAnswer: 'Uniform', teacherExplanation: 'Page 61 shows Uu — Uniform.' },
      { id: 'cap-s5-q5', format: 'true_false', prompt: 'On page 62, children write their own name at the bottom of the page.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! "Now write your name here".' },
    ],
    revisionSummary: 'We coloured and wrote story words, read the full Aa–Zz picture alphabet (Ant to Zebra), and wrote our own name.',
    revisionSummaryKn: 'ನಾವು ಕಥೆಯ ಪದಗಳಿಗೆ ಬಣ್ಣ ತುಂಬಿದೆವು, Aa–Zz ಚಿತ್ರ ಅಕ್ಷರಮಾಲೆ ಓದಿದೆವು ಮತ್ತು ನಮ್ಮ ಹೆಸರು ಬರೆದೆವು.',
    activityKind: 'cap_colour_az',
  },

  // ── SESSION 6: Pages 63–65 (PDF pp. 10–12) — Butterflies, Tree Talk & Say and Clap ──
  {
    id: 'cap-s6',
    sceneNumber: 6,
    title: 'Butterflies Poem & Say and Clap',
    titleKn: 'ಚಿಟ್ಟೆಗಳು ಪದ್ಯ & ಹೇಳಿ-ಚಪ್ಪಾಳೆ ತಟ್ಟಿ',
    pagesLabel: 'Pages 63–65 (PDF pp. 10–12)',
    pdfPages: [10, 11, 12],
    coverImage: CAP_SELLER_IMAGES.butterflies,
    accentColor: '#DB2777',
    contentMode: 'poem',
    warmUp: {
      type: 'butterfly_wings',
      title: 'Flutter Up, Down, In & Out!',
      titleKn: 'ಮೇಲೆ, ಕೆಳಗೆ, ಒಳಗೆ, ಹೊರಗೆ ಹಾರಿ!',
      duration: '3 min',
      prompt: 'Flap your gentle butterfly wings: Up! Down! Step In! Step Out!',
      promptKn: 'ಚಿಟ್ಟೆಯಂತೆ ರೆಕ್ಕೆ ಬಡಿಯಿರಿ: ಮೇಲೆ! ಕೆಳಗೆ! ಒಳಗೆ! ಹೊರಗೆ!',
      actionCue: 'Up, up, up! Down, down, down! In, in, in! Out, out, out!',
    },
    objectives: [
      'Sing "Butterflies" joyfully with up, down, in, and out actions.',
      'Answer "What do you see on the tree / on the ground / in the sky?" (page 64).',
      'Clap for every word while reciting "Butterflies" and "Roly poly" (page 65).',
    ],
    keyWords: ['butterflies', 'up', 'down', 'in', 'out', 'tree', 'ground', 'sky', 'roly poly'],
    importantSentences: [
      'Butterflies, butterflies, Up, up, up. Down, down, down.',
      'Butterflies, butterflies, In, in, in. Out, out, out.',
      'I see a monkey / bird / kite on the tree. I see a cow / squirrel on the ground. I see an aeroplane / birds in the sky.',
    ],
    teachingSteps: [
      {
        id: 'cap-s6-t1',
        stepNumber: 1,
        label: 'Sing "Butterflies" (Page 63)',
        teacherInstructionKn: 'ಪುಟ 63ರ ಹಾಡನ್ನು ಮೇಲೆ, ಕೆಳಗೆ, ಒಳಗೆ, ಹೊರಗೆ ಅಭಿನಯಗಳೊಂದಿಗೆ ಹಾಡಿಸಿ.',
        explainScriptEn: 'Stretch high for Up, up, up! Crouch low for Down, down, down! Step together for In, in, in! Step back for Out, out, out!',
        englishContent: 'Butterflies, butterflies, Up, up, up.\nButterflies, butterflies, Down, down, down.\nButterflies, butterflies, In, in, in.\nButterflies, butterflies, Out, out, out.',
        action: 'Flap hands up, down, in, out!',
        expectedResponse: 'Up, up, up! Down, down, down!',
        audioText: 'Butterflies, butterflies, Up, up, up. Butterflies, butterflies, Down, down, down. Butterflies, butterflies, In, in, in. Butterflies, butterflies, Out, out, out.',
        emoji: '🦋',
      },
      {
        id: 'cap-s6-t2',
        stepNumber: 2,
        label: 'Look Up, Look Down (Page 64)',
        teacherInstructionKn: 'ಪುಟ 64ರ ಚಿತ್ರ ತೋರಿಸಿ "on the tree", "on the ground", "in the sky" ವಾಕ್ಯಗಳನ್ನು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Read all three textbook questions and answers on page 64: What do you see on the tree? I see a monkey on the tree. What do you see on the ground? I see a squirrel on the ground. What do you see in the sky? I see an aeroplane in the sky.',
        englishContent: 'What do you see on the tree? — I see a monkey on the tree.\nWhat do you see on the ground? — I see a squirrel on the ground.\nWhat do you see in the sky? — I see an aeroplane in the sky.',
        action: 'Point up (tree), down (ground), and high (sky)!',
        expectedResponse: 'Clear short sentences using on/in!',
        audioText: 'Look up! I see a monkey on the tree. Look down! I see a cow on the ground. Look up! I see an aeroplane in the sky.',
        emoji: '🌳',
      },
      {
        id: 'cap-s6-t3',
        stepNumber: 3,
        label: 'Say and Clap Every Word (Page 65)',
        teacherInstructionKn: 'ಪುಟ 65ರಂತೆ ಪ್ರತಿ ಪದಕ್ಕೆ ಒಂದು ಚಪ್ಪಾಳೆ ತಟ್ಟಿ: Butterflies (clap) butterflies (clap) up (clap) up (clap) up (clap).',
        explainScriptEn: 'Clap once for EVERY word! Count with me: "Butterflies, butterflies, up, up, up" has 5 claps! Then try "Roly poly, up, up, up!"',
        englishContent: 'Butterflies (clap) butterflies (clap) · Up (clap) up (clap) up (clap)\nRoly (clap) poly (clap) · Up (clap) up (clap) up (clap)',
        action: 'Clap steadily for each single word!',
        expectedResponse: '5 claps for line 1!',
        audioText: 'Butterflies, butterflies, up, up, up. Butterflies, butterflies, down, down, down. Roly poly, up, up, up. Roly poly, down, down, down.',
        emoji: '👏',
      },
    ],
    bigBookSlides: [
      { id: 'cap-s6-bb1', title: 'Butterflies Song (Page 63)', word: 'Page 63', sentence: 'Butterflies, butterflies, up, up, up / down / in / out.', question: 'What other animal could replace "butterflies"?', teacherNoteKn: 'ಮಕ್ಕಳು birds, frogs, rabbits ಎಂದು ಬದಲಿಸಿ ಹಾಡಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.', teacherScriptEn: 'Sing with big arm waves! Try singing with "Sparrows" or "Bees" too!', pdfPage: 10, isOriginalPdf: true },
      { id: 'cap-s6-bb2', title: 'Butterflies in the Garden', word: 'Up & Down', sentence: 'Butterflies fly up, down, in, and out!', question: 'What is the opposite of "up"? What is the opposite of "in"?', teacherNoteKn: 'up–down ಮತ್ತು in–out ವಿರುದ್ಧ ಪದಗಳನ್ನು ತೋರಿಸಿ.', teacherScriptEn: 'Say together: up and down! In and out!', imageUrl: CAP_SELLER_IMAGES.butterflies, isOriginalPdf: false },
      { id: 'cap-s6-bb3', title: 'Tree, Ground & Sky (Page 64)', word: 'Page 64', sentence: 'On the tree, on the ground, and in the sky!', question: 'What do you see in the sky?', teacherNoteKn: 'ಮೂಲ ಪುಟ 64ರಲ್ಲಿ ವಿಮಾನ, ಹಕ್ಕಿಗಳು, ಮಂಗ, ಅಳಿಲು, ಹಸು ತೋರಿಸಿ.', teacherScriptEn: 'Point to the aeroplane in the sky and the cow on the ground!', pdfPage: 11, isOriginalPdf: true },
      { id: 'cap-s6-bb4', title: 'Say and Clap (Page 65)', word: 'Page 65', sentence: 'Clap once for every word in both poems!', question: 'How many claps for "Butterflies, butterflies, up, up, up"?', teacherNoteKn: '5 ಚಪ್ಪಾಳೆಗಳನ್ನು ತಾಳದೊಂದಿಗೆ ಎಣಿಸಿ.', teacherScriptEn: 'Count the claps on your hands: 1, 2, 3, 4, 5!', pdfPage: 12, isOriginalPdf: true },
    ],
    listenItems: [
      { label: 'Butterflies', text: 'Butterflies, butterflies, up, up, up. Down, down, down. In, in, in. Out, out, out.' },
      { label: 'Roly Poly', text: 'Roly poly up, up, up. Roly poly down, down, down.' },
    ],
    checkQuestions: [
      { id: 'cap-s6-q1', format: 'mcq', prompt: 'What is the opposite of "up" in the poem "Butterflies"?', options: ['down', 'out', 'in'], correctAnswer: 'down', teacherExplanation: 'Up and down are opposites.' },
      { id: 'cap-s6-q2', format: 'mcq', prompt: 'What is the opposite of "in"?', options: ['out', 'up', 'down'], correctAnswer: 'out', teacherExplanation: 'In and out are opposites.' },
      { id: 'cap-s6-q3', format: 'mcq', prompt: 'On page 64, which one do you see flying high IN the sky?', options: ['An aeroplane', 'A cow', 'A squirrel'], correctAnswer: 'An aeroplane', teacherExplanation: 'An aeroplane and birds fly in the sky.' },
      { id: 'cap-s6-q4', format: 'mcq', prompt: 'How many claps are there for "Butterflies, butterflies, up, up, up" (page 65)?', options: ['5 claps', '2 claps', '8 claps'], correctAnswer: '5 claps', teacherExplanation: 'One clap for each of the 5 words!' },
      { id: 'cap-s6-q5', format: 'true_false', prompt: 'On page 64, there is a squirrel on the ground near the tree.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! A little squirrel sits at the base of the tree.' },
    ],
    revisionSummary: 'We sang "Butterflies", spoke sentences about the tree, ground, and sky (page 64), and clapped for every word (page 65).',
    revisionSummaryKn: 'ನಾವು "Butterflies" ಹಾಡಿದೆವು, ಮರ-ನೆಲ-ಆಕಾಶದ ಬಗ್ಗೆ ಮಾತನಾಡಿದೆವು ಮತ್ತು ಪ್ರತಿ ಪದಕ್ಕೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದೆವು.',
    activityKind: 'cap_butterflies_clap',
  },

  // ── SESSION 7: Pages 66–67 (PDF pp. 13–14) — Letter 'p', Matching Letters & Syllables ──
  {
    id: 'cap-s7',
    sceneNumber: 7,
    title: "Find 'p', Matching Letters & Syllables",
    titleKn: "'p' ಪದಗಳು, ಅಕ್ಷರ ಹೊಂದಾಣಿಕೆ & ಉಚ್ಚಾರಣಾ ತುಂಡುಗಳು",
    pagesLabel: 'Pages 66–67 (PDF pp. 13–14)',
    pdfPages: [13, 14],
    coverImage: CAP_SELLER_IMAGES.monkeysWearing,
    accentColor: '#6D28D9',
    contentMode: 'lesson',
    warmUp: {
      type: 'two_clap_words',
      title: 'Two-Clap Word Beat: mon-key!',
      titleKn: 'ಎರಡು ಚಪ್ಪಾಳೆ ಪದಗಳು: mon-key!',
      duration: '3 min',
      prompt: 'Clap twice for each word: mon-key! sell-er! bas-ket! don-key!',
      promptKn: 'ಪ್ರತಿ ಪದಕ್ಕೂ ಎರಡು ಬಾರಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ: mon-key! sell-er! bas-ket! don-key!',
      actionCue: 'mon (clap) key (clap)! bas (clap) ket (clap)!',
    },
    objectives: [
      'Spot and encircle all 7 words containing "p" on page 66: put, cap, top, pat, apple, pink, tap.',
      'Find matching letters in each row: F, b, o, W.',
      'Match words with the same starting sound (hop–hide, sand–socks, jump–jet, run–rat, dance–dog) and clap 2-syllable words.',
    ],
    keyWords: ['put', 'cap', 'top', 'pat', 'apple', 'pink', 'tap', 'monkey', 'seller', 'basket', 'donkey'],
    importantSentences: [
      'Words with "p": put, cap, top, pat, apple, pink, tap.',
      'Two-syllable words: mon-key · sell-er · bas-ket · don-key.',
    ],
    teachingSteps: [
      {
        id: 'cap-s7-t1',
        stepNumber: 1,
        label: "Encircle Words with 'p'",
        teacherInstructionKn: 'ಪುಟ 66ರಲ್ಲಿರುವ ಬಟ್ಟೆಯ ಚಿತ್ರದಲ್ಲಿ "p" ಇರುವ 7 ಪದಗಳನ್ನು ಹುಡುಕಿಸಿ.',
        explainScriptEn: 'Be letter detectives! Find every word that hides the letter "p" — at the start, middle, or end: put, cap, top, pat, apple, pink, tap!',
        englishContent: 'put · cap · top · pat · apple · pink · tap',
        action: 'Pop finger up whenever you spot "p"!',
        expectedResponse: '7 words with "p"!',
        audioText: 'Encircle the words with p: put, cap, top, pat, apple, pink, tap.',
        emoji: '🔎',
      },
      {
        id: 'cap-s7-t2',
        stepNumber: 2,
        label: 'Matching Letters & Sounds',
        teacherInstructionKn: 'ಪುಟ 66ರ ಕೆಳಗಿನ 4 ಸಾಲುಗಳಲ್ಲಿ ಒಂದೇ ಅಕ್ಷರ (F, b, o, W) ಮತ್ತು ಪುಟ 67ರಲ್ಲಿ ಒಂದೇ ಆರಂಭಿಕ ಶಬ್ದ ಹೊಂದಿಸಿ.',
        explainScriptEn: 'Spot matching pairs: F–F, b–b, o–o, W–W! Then match initial sounds: hop–hide, sand–socks, jump–jet, run–rat, dance–dog!',
        englishContent: 'hop–hide · sand–socks · jump–jet · run–rat · dance–dog',
        action: 'Clap once when two words start with the same sound!',
        expectedResponse: 'All 5 sound pairs matched!',
        audioText: 'hop and hide, sand and socks, jump and jet, run and rat, dance and dog.',
        emoji: '🔗',
      },
      {
        id: 'cap-s7-t3',
        stepNumber: 3,
        label: 'Clap Two Syllables (Page 67)',
        teacherInstructionKn: 'ಪುಟ 67ರ ಟಿಪ್ಪಣಿಯಂತೆ mon+key, sell+er, bas+ket, don+key ಪದಗಳಿಗೆ 2 ಚಪ್ಪಾಳೆ ತಟ್ಟಿಸಿ.',
        explainScriptEn: 'Some words have two beats (syllables)! Clap twice: mon-key! sell-er! bas-ket! don-key!',
        englishContent: 'mon + key  |  sell + er  |  bas + ket  |  don + key',
        action: 'Clap 2 steady beats per word!',
        expectedResponse: '2 claps for every word!',
        audioText: 'Clap for each syllable: mon-key, sell-er, bas-ket, don-key.',
        emoji: '👏',
      },
    ],
    bigBookSlides: [
      { id: 'cap-s7-bb1', title: "Words with 'p' & Matching Letters (Page 66)", word: 'Page 66', sentence: 'Encircle words with "p" and matching letters in each row.', question: 'Does "apple" have the letter "p"?', teacherNoteKn: 'ಮಧ್ಯದಲ್ಲೂ "p" ಇರುತ್ತದೆ (apple) ಎಂದು ತೋರಿಸಿ.', teacherScriptEn: 'Check start, middle, and end of every word for "p"!', pdfPage: 13, isOriginalPdf: true },
      { id: 'cap-s7-bb2', title: 'Initial Sounds & Two Syllables (Page 67)', word: 'Page 67', sentence: 'Match same starting sounds and clap for 2-syllable words.', question: 'How many claps for "bas-ket"?', teacherNoteKn: 'bas + ket = 2 ಚಪ್ಪಾಳೆಗಳು.', teacherScriptEn: 'Clap along: bas-ket! mon-key! sell-er! don-key!', pdfPage: 14, isOriginalPdf: true },
    ],
    listenItems: [
      { label: 'p words', text: 'put, cap, top, pat, apple, pink, tap.' },
      { label: '2 syllables', text: 'mon-key, sell-er, bas-ket, don-key.' },
    ],
    checkQuestions: [
      { id: 'cap-s7-q1', format: 'mcq', prompt: 'Which of these words has the letter "p" inside it (page 66)?', options: ['apple', 'cat', 'fan'], correctAnswer: 'apple', teacherExplanation: 'a-p-p-l-e has two p letters!' },
      { id: 'cap-s7-q2', format: 'mcq', prompt: 'In Row 2 (b, C, d, b, q), which letter appears twice?', options: ['b', 'd', 'q'], correctAnswer: 'b', teacherExplanation: 'Be careful of mirror letters: "b" appears twice.' },
      { id: 'cap-s7-q3', format: 'mcq', prompt: 'Which word starts with the same sound as "hop" (page 67)?', options: ['hide', 'dog', 'rat'], correctAnswer: 'hide', teacherExplanation: 'Both hop and hide begin with /h/.' },
      { id: 'cap-s7-q4', format: 'mcq', prompt: 'Which word starts with the same sound as "jump"?', options: ['jet', 'socks', 'dog'], correctAnswer: 'jet', teacherExplanation: 'Both jump and jet begin with /j/.' },
      { id: 'cap-s7-q5', format: 'mcq', prompt: 'How many syllable claps does "monkey" (mon-key) have?', options: ['2 claps', '1 clap', '4 claps'], correctAnswer: '2 claps', teacherExplanation: 'mon + key = 2 syllables!' },
    ],
    revisionSummary: 'We found 7 words with "p", matched duplicate letters (F, b, o, W), matched starting sounds, and clapped 2-syllable words.',
    revisionSummaryKn: 'ನಾವು "p" ಇರುವ 7 ಪದಗಳನ್ನು ಹುಡುಕಿದೆವು, ಒಂದೇ ಅಕ್ಷರ ಮತ್ತು ಆರಂಭಿಕ ಶಬ್ದಗಳನ್ನು ಹೊಂದಿಸಿದೆವು ಮತ್ತು 2-ತುಂಡು ಪದಗಳಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದೆವು.',
    activityKind: 'cap_p_match_syllables',
  },

  // ── SESSION 8: Pages 68–70 (PDF pp. 15–17) — Catch Me If You Can + Maze ──
  {
    id: 'cap-s8',
    sceneNumber: 8,
    title: 'Catch Me If You Can & Mouse Maze',
    titleKn: 'Catch Me If You Can ಕಥೆ & ಇಲಿಯ ಹಾದಿ',
    pagesLabel: 'Pages 68–70 (PDF pp. 15–17)',
    pdfPages: [15, 16, 17],
    coverImage: CAP_SELLER_IMAGES.ratHatCat,
    accentColor: '#EA580C',
    contentMode: 'story',
    warmUp: {
      type: 'cat_rat_freeze',
      title: 'Quick Mouse Tiptoe!',
      titleKn: 'ಚುರುಕಾದ ಇಲಿ ನಡಿಗೆ!',
      duration: '3 min',
      prompt: 'Tiptoe quietly like a little rat, then stretch lazily like a fat cat on a mat!',
      promptKn: 'ಪುಟ್ಟ ಇಲಿಯಂತೆ ಮೆಲ್ಲಗೆ ನಡಿರಿ, ನಂತರ ಚಾಪೆಯ ಮೇಲೆ ದಪ್ಪ ಬೆಕ್ಕಿನಂತೆ ಮೈ ಮುರಿಯಿರಿ!',
      actionCue: 'Tiptoe squeak! Stretch meow! Freeze!',
    },
    objectives: [
      'Read and enjoy the short story "Catch me if you can" (pp. 68–70).',
      'Spot "-at" words inside the story: fat, cat, sat, mat, rat, hat.',
      'Help Mr. Mouse find his way safely home in the page 70 maze.',
    ],
    keyWords: ['fat', 'cat', 'sat', 'mat', 'rat', 'hat', 'box', 'lid'],
    importantSentences: [
      'A fat cat sat on a mat. "I can catch you, little rat", said the cat.',
      'A little rat saw her, and hid in a hat. "No, no, you can’t", said the rat.',
      'The cat ran to catch the rat. The rat ran and hid in a box.',
      'The lid of the box did not open. "Ha, ha! You can’t catch me, big cat!", said the rat.',
    ],
    teachingSteps: [
      { id: 'cap-s8-t1', stepNumber: 1, label: 'Fat Cat & Little Rat (Page 68)', teacherInstructionKn: 'ಬೆಕ್ಕು ಚಾಪೆಯ ಮೇಲೆ ಕುಳಿತದ್ದು ಮತ್ತು ಇಲಿ ಟೋಪಿಯೊಳಗೆ ಅಡಗಿಕೊಂಡದ್ದನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಓದಿ.', explainScriptEn: 'Read the exact lines on page 68: "A fat cat sat on a mat. \'I can catch you, little rat\', said the cat. A little rat saw her, and hid in a hat."', englishContent: 'A fat cat sat on a mat.\n"I can catch you, little rat", said the cat.\nA little rat saw her, and hid in a hat.', action: 'Sit like a fat cat, then crouch tiny inside a hat!', expectedResponse: 'The rat hid in a hat!', audioText: 'A fat cat sat on a mat. I can catch you, little rat, said the cat. A little rat saw her, and hid in a hat.', emoji: '🐱' },
      { id: 'cap-s8-t2', stepNumber: 2, label: 'The Chase to the Box (Page 69)', teacherInstructionKn: 'ಇಲಿ ಓಡಿ ಪೆಟ್ಟಿಗೆಯ ಒಳಗೆ ಅಡಗಿದ ದೃಶ್ಯ ಓದಿಸಿ.', explainScriptEn: '"No, no, you can’t!" said the rat. The cat ran fast — and the rat zoomed straight into a wooden box!', englishContent: '"No, no, you can’t", said the rat. The cat ran to catch the rat. The rat ran and hid in a box.', action: 'Move fingers fast like running!', expectedResponse: 'The rat hid in a box!', audioText: 'No, no, you cannot, said the rat. The cat ran to catch the rat. The rat ran and hid in a box.', emoji: '📦' },
      { id: 'cap-s8-t3', stepNumber: 3, label: 'Safe Inside! (Page 70)', teacherInstructionKn: 'ಪೆಟ್ಟಿಗೆಯ ಮುಚ್ಚಳ ತೆರೆಯಲಿಲ್ಲ, ಇಲಿ ನಗುತ್ತಾ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಯಿತು ಎಂದು ಹೇಳಿ.', explainScriptEn: 'Try as she might, the lid of the box did not open! "Ha, ha! You can’t catch me, big cat!" laughed the rat.', englishContent: 'The lid of the box did not open. "Ha, ha! You can’t catch me, big cat!", said the rat.', action: 'Push palms softly pretending to push a stuck lid.', expectedResponse: 'The lid did not open!', audioText: 'The lid of the box did not open. Ha, ha! You cannot catch me, big cat! said the rat.', emoji: '🐭' },
    ],
    bigBookSlides: [
      { id: 'cap-s8-bb1', title: 'Catch Me If You Can (Page 68)', word: 'Page 68', sentence: 'A fat cat sat on a mat. A little rat hid in a hat.', question: 'Where did the fat cat sit?', teacherNoteKn: 'ಪುಟ 68ರಲ್ಲಿರುವ cat, mat, rat, hat ಪದಗಳನ್ನು ತೋರಿಸಿ.', teacherScriptEn: 'Listen to the "-at" rhyming words: fat, cat, sat, mat, rat, hat!', pdfPage: 15, isOriginalPdf: true },
      { id: 'cap-s8-bb2', title: 'Cat, Rat & Hat!', word: '-at Story', sentence: 'A fat cat sat on a mat. A little rat hid in a hat.', question: 'Where did the rat hide first?', teacherNoteKn: 'ಟೋಪಿಯಲ್ಲಿ ಅಡಗಿರುವ ಇಲಿಯನ್ನು ತೋರಿಸಿ.', teacherScriptEn: 'Look! The clever rat is hiding right in a hat!', imageUrl: CAP_SELLER_IMAGES.ratHatCat, isOriginalPdf: false },
      { id: 'cap-s8-bb3', title: 'The Chase & The Box (Page 69)', word: 'Page 69', sentence: 'The rat ran and hid in a box.', question: 'Where did the rat hide next?', teacherNoteKn: 'ಬೆಕ್ಕಿನಿಂದ ತಪ್ಪಿಸಿಕೊಳ್ಳಲು ಇಲಿ ಪೆಟ್ಟಿಗೆಗೆ ಓಡಿತು.', teacherScriptEn: 'Zoom! The rat hid safely inside the locked green box!', pdfPage: 16, isOriginalPdf: true },
      { id: 'cap-s8-bb4', title: 'Locked Lid & Mouse Maze (Page 70)', word: 'Page 70', sentence: 'The lid did not open! Help the mouse reach its home.', question: 'Why could the cat not catch the rat?', teacherNoteKn: 'ಮೂಲ ಪುಟ 70ರ ಜಟಿಲ ದಾರಿಯನ್ನು (maze) ಬೆರಳಿನಿಂದ ತೋರಿಸಿ.', teacherScriptEn: 'Trace carefully with your finger to help Mr. Mouse reach home!', pdfPage: 17, isOriginalPdf: true },
    ],
    listenItems: [
      { label: 'Story Start', text: 'A fat cat sat on a mat. A little rat saw her, and hid in a hat.' },
      { label: 'Story End', text: 'The lid of the box did not open. Ha, ha! You cannot catch me, big cat!' },
    ],
    checkQuestions: [
      { id: 'cap-s8-q1', format: 'mcq', prompt: 'In "Catch me if you can" (page 68), where did the fat cat sit?', options: ['On a mat', 'In a tree', 'In a pond'], correctAnswer: 'On a mat', teacherExplanation: 'The first line says: "A fat cat sat on a mat."' },
      { id: 'cap-s8-q2', format: 'mcq', prompt: 'Where did the little rat hide FIRST (page 68)?', options: ['In a hat', 'In a basket', 'On a tree'], correctAnswer: 'In a hat', teacherExplanation: 'A little rat saw her and hid in a hat.' },
      { id: 'cap-s8-q3', format: 'mcq', prompt: 'Where did the rat hide AFTER the cat chased him (page 69)?', options: ['In a box', 'In a pond', 'Under a cap'], correctAnswer: 'In a box', teacherExplanation: 'The rat ran and hid in a box.' },
      { id: 'cap-s8-q4', format: 'mcq', prompt: 'Why could the big cat NOT catch the rat at the end (page 70)?', options: ['The lid of the box did not open', 'The cat fell asleep', 'The rat flew away'], correctAnswer: 'The lid of the box did not open', teacherExplanation: 'The locked box lid stayed shut!' },
      { id: 'cap-s8-q5', format: 'true_false', prompt: 'The words "fat, cat, sat, mat, rat, hat" all end with "-at".', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! They are all "-at" family words.' },
    ],
    revisionSummary: 'We read "Catch me if you can" (pp. 68–70) and helped Mr. Mouse find his way home safely!',
    revisionSummaryKn: 'ನಾವು "Catch me if you can" ಕಥೆಯನ್ನು ಓದಿದೆವು ಮತ್ತು ಇಲಿಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಮನೆಗೆ ತಲುಪಿಸಲು ಸಹಾಯ ಮಾಡಿದೆವು.',
    activityKind: 'cap_cat_rat_story_maze',
  },

  // ── SESSION 9: Pages 71–72 (PDF pp. 18–19) — -at Words, Actions & Mask ──
  {
    id: 'cap-s9',
    sceneNumber: 9,
    title: "'-at' Words, Actions & Cat/Rat Mask",
    titleKn: "'-at' ಪದಗಳು, ಕ್ರಿಯಾಪದಗಳು & ಮುಖವಾಡ",
    pagesLabel: 'Pages 71–72 (PDF pp. 18–19)',
    pdfPages: [18, 19],
    coverImage: CAP_SELLER_IMAGES.ratHatCat,
    accentColor: '#9333EA',
    contentMode: 'lesson',
    warmUp: {
      type: 'simon_actions',
      title: 'Listen & Act: Hurray Game!',
      titleKn: 'ಕೇಳಿ ಅಭಿನಯಿಸಿ: ಹುರ್ರೇ ಆಟ!',
      duration: '3 min',
      prompt: 'Catch! Throw! Hide! Open your book! Close your book! Say HURRAY!!',
      promptKn: 'ಹಿಡಿ! ಎಸೆ! ಅಡಗಿಕೋ! ಪುಸ್ತಕ ತೆರೆ! ಪುಸ್ತಕ ಮುಚ್ಚು! ಹುರ್ರೇ ಎಂದು ಹೇಳಿ!',
      actionCue: 'Catch → Throw → Hide → Open → Close → HURRAY!!',
    },
    objectives: [
      'Hear the common ending "-at" in cat, bat, fat, sat, mat, hat.',
      'Build 6 "-at" words using B, C, M, F, R, H + at (Bat, Cat, Mat, Fat, Rat, Hat).',
      'Perform the 6 action commands on page 71 and explain the 4 steps to make a cat/rat mask (page 72).',
    ],
    keyWords: ['bat', 'cat', 'mat', 'fat', 'rat', 'hat', 'catch', 'throw', 'hide', 'open', 'close', 'say'],
    importantSentences: [
      'B+at = Bat · C+at = Cat · M+at = Mat · F+at = Fat · R+at = Rat · H+at = Hat',
      'Catch, throw, hide, open, say, close — Say hurray!!',
      'Cut out mask → Make holes → Tie strings → Ready to wear and enact!',
    ],
    teachingSteps: [
      { id: 'cap-s9-t1', stepNumber: 1, label: 'Build "-at" Words (Page 71)', teacherInstructionKn: 'B, C, M, F, R, H ಅಕ್ಷರಗಳಿಗೆ "at" ಸೇರಿಸಿ 6 ಪದಗಳನ್ನು ಓದಿಸಿ.', explainScriptEn: 'Every word ends with "-at"! Put B, C, M, F, R, H in front: Bat, Cat, Mat, Fat, Rat, Hat!', englishContent: 'B + at = Bat · C + at = Cat · M + at = Mat · F + at = Fat · R + at = Rat · H + at = Hat', action: 'Clap at the "-at" ending of every word!', expectedResponse: 'Bat, Cat, Mat, Fat, Rat, Hat!', audioText: 'Bat, Cat, Mat, Fat, Rat, Hat.', emoji: '🎩' },
      { id: 'cap-s9-t2', stepNumber: 2, label: 'Listen & Do Actions (pp. 71–72)', teacherInstructionKn: 'catch, throw, hide, open, close, say ಕ್ರಿಯಾಪದಗಳನ್ನು ತರಗತಿಯಲ್ಲಿ ಮಾಡಿ ತೋರಿಸಿ.', explainScriptEn: 'Listen closely and act: Catch the ball! Throw the ball! Hide under a table! Open your bag! Close your bag! Say HURRAY!', englishContent: 'catch · throw · hide · open · say · close', action: 'Do all 6 actions happily together!', expectedResponse: 'Hurray!!', audioText: 'Catch the ball. Throw the ball. Hide under a table. Open your pencil box. Close your pencil box. Say hurray!', emoji: '🎉' },
      { id: 'cap-s9-t3', stepNumber: 3, label: 'Cat & Rat Mask Craft (Page 72)', teacherInstructionKn: 'ಪುಟ 72ರ 4 ಹಂತಗಳನ್ನು ವಿವರಿಸಿ ಮಕ್ಕಳು ಕಥೆ ಅಭಿನಯಿಸಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.', explainScriptEn: 'Read the exact 4 textbook steps on page 72: Step 1: Cut out the mask with the help of your teacher. Step 2: Make holes on the sides. Step 3: Tie strings in these holes. Step 4: Your mask is ready to use!', englishContent: '1. Cut out the mask with the help of your teacher.\n2. Make holes on the sides.\n3. Tie strings in these holes.\n4. Your mask is ready to use!', action: 'Pretend to put on a smiling cat or rat mask!', expectedResponse: 'Meow! Squeak! Ready to act!', audioText: 'Cut out the mask with the help of your teacher. Make holes on the sides. Tie strings in these holes. Your mask is ready to use!', emoji: '🎭' },
    ],
    bigBookSlides: [
      { id: 'cap-s9-bb1', title: "'-at' Words & Actions (Page 71)", word: 'Page 71', sentence: 'Build Bat, Cat, Mat, Fat, Rat, Hat and act out the commands!', question: 'What is common in cat, bat, fat, sat, mat, hat?', teacherNoteKn: 'ಎಲ್ಲಾ ಪದಗಳೂ "-at" ನಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ.', teacherScriptEn: 'All six words end with "-at"! Great listening!', pdfPage: 18, isOriginalPdf: true },
      { id: 'cap-s9-bb2', title: 'Action Words & Mask Steps (Page 72)', word: 'Page 72', sentence: 'Learn 6 action words and follow 4 steps to make a mask.', question: 'What do we tie inside the side holes of the mask?', teacherNoteKn: 'ಮಕ್ಕಳು ಶಿಕ್ಷಕರ ಸಹಾಯದಿಂದ ಮಾತ್ರ ಕತ್ತರಿ ಬಳಸಲಿ.', teacherScriptEn: 'Tie soft strings in the holes, put on your mask, and act out the story!', pdfPage: 19, isOriginalPdf: true },
    ],
    listenItems: [
      { label: '-at Family', text: 'cat, bat, fat, sat, mat, hat.' },
      { label: 'Actions', text: 'catch, throw, hide, open, say, close.' },
    ],
    checkQuestions: [
      { id: 'cap-s9-q1', format: 'mcq', prompt: 'What is common in ALL these words: cat, bat, fat, sat, mat, hat (page 71)?', options: ['They all end with "-at"', 'They all start with "c"', 'They are animals'], correctAnswer: 'They all end with "-at"', teacherExplanation: 'Every word belongs to the "-at" word family.' },
      { id: 'cap-s9-q2', format: 'mcq', prompt: 'Add "M" before "at" (page 71). Which word do you get?', options: ['Mat', 'Rat', 'Bat'], correctAnswer: 'Mat', teacherExplanation: 'M + at = Mat.' },
      { id: 'cap-s9-q3', format: 'mcq', prompt: 'Which action word is the opposite of "open" (page 72)?', options: ['close', 'catch', 'say'], correctAnswer: 'close', teacherExplanation: 'Open and close are opposite actions.' },
      { id: 'cap-s9-q4', format: 'mcq', prompt: 'In making the cat mask (page 72), what do we tie in the side holes?', options: ['Strings', 'Caps', 'Leaves'], correctAnswer: 'Strings', teacherExplanation: 'Step 3: "Tie strings in these holes."' },
      { id: 'cap-s9-q5', format: 'true_false', prompt: 'Children should ask their teacher for help when cutting out the mask.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Step 1 says "with the help of your teacher" for safety.' },
    ],
    revisionSummary: 'We built 6 "-at" words, practised 6 action commands (catch, throw, hide, open, close, say), and learned the 4 steps to make a cat/rat mask.',
    revisionSummaryKn: 'ನಾವು 6 "-at" ಪದಗಳನ್ನು ರಚಿಸಿದೆವು, 6 ಕ್ರಿಯಾಪದಗಳನ್ನು ಅಭಿನಯಿಸಿದೆವು ಮತ್ತು ಮುಖವಾಡ ಮಾಡುವ 4 ಹಂತಗಳನ್ನು ಕಲಿತೆವು.',
    activityKind: 'cap_at_actions_mask',
  },

  // ── SESSION 10: Pages 73–74 (PDF pp. 20–21) — Explore Nature & Animal Homes ──
  {
    id: 'cap-s10',
    sceneNumber: 10,
    title: 'Explore Nature & Animal Homes',
    titleKn: 'ಪ್ರಕೃತಿ ಚಿತ್ರ & ಪ್ರಾಣಿಗಳ ಮನೆಗಳು',
    pagesLabel: 'Pages 73–74 (PDF pp. 20–21)',
    pdfPages: [20, 21],
    coverImage: imgPictureTimeNature,
    accentColor: '#15803D',
    contentMode: 'lesson',
    warmUp: {
      type: 'home_call',
      title: 'Where Do I Live? Quick Call!',
      titleKn: 'ನಾನು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತೇನೆ? ಆಟ!',
      duration: '3 min',
      prompt: 'When I name an animal, say where it lives! Lion → Cave! Bee → Hive! Spider → Web!',
      promptKn: 'ನಾನು ಪ್ರಾಣಿಯ ಹೆಸರು ಹೇಳಿದಾಗ ಅದು ಎಲ್ಲಿ ವಾಸಿಸುತ್ತದೆ ಎಂದು ಹೇಳಿ!',
      actionCue: 'Lion (cave)! Rabbit (burrow)! Ant (anthill)! Bee (hive)! Spider (web)!',
    },
    objectives: [
      'Draw insects, flowers, birds, animals, or trees seen around home (page 73).',
      'Match all 5 animals on page 74 with their homes: Lion–cave, Rabbit–burrow, Ant–anthill, Bee–beehive, Spider–web.',
      'Share an animal story heard from family members and celebrate finishing Chapter 2.',
    ],
    keyWords: ['cave', 'burrow', 'anthill', 'beehive', 'web', 'lion', 'rabbit', 'ant', 'bee', 'spider'],
    importantSentences: [
      'A lion lives in a cave (den). A rabbit lives in a burrow.',
      'An ant lives in an anthill. A bee lives in a beehive. A spider lives in a web.',
      'Ask someone in your family to tell you an animal story and share it in class!',
    ],
    teachingSteps: [
      { id: 'cap-s10-t1', stepNumber: 1, label: 'Draw Nature Around You (Page 73)', teacherInstructionKn: 'ಮನೆ ಸುತ್ತ ನೋಡುವ ಹೂವು, ಕೀಟ, ಹಕ್ಕಿ, ಪ್ರಾಣಿ ಅಥವಾ ಮರವನ್ನು ತೆಳುವಾದ/ಮಧ್ಯಮ ಬ್ರಷ್ ಬಳಸಿ ಚಿತ್ರಿಸಲು ಹೇಳಿ.', explainScriptEn: 'Read the exact textbook instruction on page 73: "Look at the insects, flowers, birds, animals and trees around your home. Draw some of these and tell your friends about them."', englishContent: 'Look at the insects, flowers, birds, animals and trees around your home.\nDraw some of these and tell your friends about them.', action: 'Show your picture to a friend and name it in English!', expectedResponse: 'This is a red flower / green tree!', audioText: 'Look at the insects, flowers, birds, animals and trees around your home. Draw some of these and tell your friends about them.', emoji: '🌼' },
      { id: 'cap-s10-t2', stepNumber: 2, label: 'Match Animals to Homes (Page 74)', teacherInstructionKn: 'ಪುಟ 74ರಲ್ಲಿರುವ 5 ಪ್ರಾಣಿಗಳನ್ನು ಅವುಗಳ ಮನೆಗಳಿಗೆ ಗೆರೆ ಎಳೆದು ಹೊಂದಿಸಿ.', explainScriptEn: 'Help these animals find their homes! Read each full sentence: A lion lives in a cave. A rabbit lives in a burrow. An ant lives in an anthill. A bee lives in a beehive. A spider lives in a web.', englishContent: 'Help these animals find their homes!\nA lion lives in a cave. A rabbit lives in a burrow.\nAn ant lives in an anthill. A bee lives in a beehive. A spider lives in a web.', action: 'Trace the curved path gently on screen!', expectedResponse: 'All 5 homes matched!', audioText: 'A lion lives in a cave. A rabbit lives in a burrow. An ant lives in an anthill. A bee lives in a beehive. A spider lives in a web.', emoji: '🏡' },
      { id: 'cap-s10-t3', stepNumber: 3, label: 'Family Story & Chapter 2 Cheer', teacherInstructionKn: 'ಕುಟುಂಬದವರು ಹೇಳಿದ ಪ್ರಾಣಿಗಳ ಕಥೆಯನ್ನು ತರಗತಿಯಲ್ಲಿ ಹಂಚಿಕೊಂಡು ಅಧ್ಯಾಯ 2 ಮುಕ್ತಾಯವನ್ನು ಚಪ್ಪಾಳೆಯೊಂದಿಗೆ ಸಂಭ್ರಮಿಸಿ.', explainScriptEn: 'Ask your family for an animal story and share it with friends! Hurrah — we finished Chapter 2: The Cap-seller and the Monkeys!', englishContent: 'Hurrah! We completed Chapter 2!', action: 'Give a big happy 5-clap cheer!', expectedResponse: 'Hurray!!', audioText: 'Well done, children! You completed Chapter 2, The Cap-seller and the Monkeys!', emoji: '🏆' },
    ],
    bigBookSlides: [
      { id: 'cap-s10-bb1', title: 'Let Us Explore (Page 73)', word: 'Page 73', sentence: 'Draw insects, flowers, birds, animals, and trees around your home.', question: 'What will you draw today?', teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ಪ್ರಕೃತಿಯನ್ನು ಗಮನಿಸಿ ಚಿತ್ರಿಸಲಿ.', teacherScriptEn: 'Use our drawing box below with thin or medium brush and eraser to sketch nature!', pdfPage: 20, isOriginalPdf: true },
      { id: 'cap-s10-bb2', title: 'Animal Homes (Page 74)', word: 'Page 74', sentence: 'Help these animals find their homes!', question: 'Where does a bee live? Where does a spider live?', teacherNoteKn: 'ಪ್ರತಿ ಪ್ರಾಣಿಯ ಮನೆಗೆ ಹೋಗುವ ದಾರಿಯನ್ನು ಬೆರಳಿನಿಂದ ಅನುಸರಿಸಿ.', teacherScriptEn: 'Follow the winding paths gently to match Lion, Rabbit, Ant, Bee, and Spider!', pdfPage: 21, isOriginalPdf: true },
      { id: 'cap-s10-bb3', title: 'Life Around Us — Recap!', word: 'Finale', sentence: 'Animals, birds, insects, and trees make our world wonderful!', question: 'Which story in Chapter 2 did you like best?', teacherNoteKn: 'Cap-seller, Butterflies, Catch Me If You Can ನಲ್ಲಿ ಇಷ್ಟವಾದ್ದನ್ನು ಕೇಳಿ.', teacherScriptEn: 'What was your favourite part of Chapter 2?', imageUrl: imgFarmAnimals, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Animal Homes', text: 'Lion lives in a cave. Rabbit lives in a burrow. Ant lives in an anthill. Bee lives in a beehive. Spider lives in a web.' },
    ],
    checkQuestions: [
      { id: 'cap-s10-q1', format: 'mcq', prompt: 'From page 74, where does a bee live?', options: ['Beehive', 'Burrow', 'Web'], correctAnswer: 'Beehive', teacherExplanation: 'Bees build and live in a beehive.' },
      { id: 'cap-s10-q2', format: 'mcq', prompt: 'Where does a spider live?', options: ['Web', 'Anthill', 'Cave'], correctAnswer: 'Web', teacherExplanation: 'Spiders spin webs to live in.' },
      { id: 'cap-s10-q3', format: 'mcq', prompt: 'Where does an ant live?', options: ['Anthill', 'Beehive', 'Nest'], correctAnswer: 'Anthill', teacherExplanation: 'Ants live inside an anthill.' },
      { id: 'cap-s10-q4', format: 'mcq', prompt: 'Where does a rabbit live?', options: ['Burrow', 'Web', 'Tree'], correctAnswer: 'Burrow', teacherExplanation: 'Rabbits live in underground burrows.' },
      { id: 'cap-s10-q5', format: 'mcq', prompt: 'Where does a lion live (page 74)?', options: ['Cave (Den)', 'Beehive', 'Web'], correctAnswer: 'Cave (Den)', teacherExplanation: 'Lions rest and live in a cave/den.' },
    ],
    revisionSummary: 'We sketched nature around home (page 73), matched 5 animals to their homes (page 74), and completed Chapter 2: The Cap-seller and the Monkeys!',
    revisionSummaryKn: 'ನಾವು ಪ್ರಕೃತಿಯ ಚಿತ್ರ ಬಿಡಿಸಿದೆವು, 5 ಪ್ರಾಣಿಗಳನ್ನು ಅವುಗಳ ಮನೆಗಳಿಗೆ ಹೊಂದಿಸಿದೆವು ಮತ್ತು ಅಧ್ಯಾಯ 2ನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದೆವು!',
    activityKind: 'cap_homes_explore',
  },
];
