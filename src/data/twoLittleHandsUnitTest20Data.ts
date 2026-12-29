import imgTwoLittleHands from '../assets/images/c1_eng_two_little_hands_1797344655900.jpg';
import imgBodyPartsDiagram from '../assets/images/c1_eng_body_parts_diagram_1797425736247.jpg';
import imgSenseOrgans from '../assets/images/c1_eng_sense_organs_1797429750813.jpg';
import imgWashingHands from '../assets/images/c1_eng_washing_hands_1797425736971.jpg';
import imgAlphabetAf from '../assets/images/c1_eng_alphabet_af_1797425735366.jpg';
import imgFunPictures from '../assets/images/c1_eng_fun_pictures_1797426821277.jpg';
import imgRatHatCat from '../assets/images/eng_rat_hat_cat_1797772618807.jpg';

export type UT20Difficulty = 'easy' | 'average' | 'difficult';

export type UT20QuestionType =
  | 'mcq'
  | 'picture_mcq'
  | 'true_false'
  | 'fill_blank'
  | 'complete_word'
  | 'odd_one_out'
  | 'match_two'
  | 'two_blanks'
  | 'two_words'
  | 'order_steps'
  | 'short_sentence'
  | 'correct_mistake';

export interface UT20MatchPair {
  left: string;
  right: string;
}

export interface UT20Question {
  id: string;
  questionNumber: number;
  questionText: string;
  questionType: UT20QuestionType;
  marks: 1 | 2;
  difficulty: UT20Difficulty;
  correctAnswer: string;
  acceptedAnswers: string[];
  markingScheme: string;
  lessonTopic: string;
  sceneId: string;
  textbookPage: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  options?: string[];
  matchPairs?: UT20MatchPair[];
  matchChoices?: string[];
  orderSteps?: string[];
  correctOrder?: string[];
  blankLabels?: [string, string];
  keywords?: string[];
}

export interface UT20Paper {
  mode: UT20Difficulty;
  label: string;
  badgeText: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalMarks: 20;
  oneMarkCount: number;
  twoMarkCount: number;
  questions: UT20Question[];
}

export const UT20_LESSON_META = {
  classLabel: 'Class 1',
  subject: 'English',
  textbook: 'Mridang',
  unit: 'My Family and Me',
  chapter: 'Two Little Hands',
  examination: 'Unit Test',
  maxMarks: 20,
  durationMinutes: 40,
} as const;

export const UT20_EXPECTED_DISTRIBUTION: Record<
  UT20Difficulty,
  { oneMark: number; twoMark: number; total: number }
> = {
  easy: { oneMark: 12, twoMark: 4, total: 20 },
  average: { oneMark: 8, twoMark: 6, total: 20 },
  difficult: { oneMark: 4, twoMark: 8, total: 20 },
};

// =============================================================================
// A. EASY MODE – 20 MARKS (12 × 1 Mark + 4 × 2 Marks = 20 Marks)
// =============================================================================
const EASY_QUESTIONS: UT20Question[] = [
  // Part I: 1-Mark Questions (12 × 1 = 12)
  {
    id: 'tlh-ut20-e-01',
    questionNumber: 1,
    questionText: 'Look at the picture. What are the two children doing with their hands?',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'Clapping',
    acceptedAnswers: ['clapping', 'clap'],
    markingScheme: '1 mark for choosing the correct action.',
    lessonTopic: 'Two Little Hands',
    sceneId: 'tlh-s1',
    textbookPage: '1',
    imageUrl: imgTwoLittleHands,
    imageAlt: 'Two happy children clapping their hands in a garden',
    imageCaption: 'Children clapping their hands',
    options: ['Clapping', 'Sleeping', 'Eating', 'Reading'],
  },
  {
    id: 'tlh-ut20-e-02',
    questionNumber: 2,
    questionText: 'Fill in the blank: Two little legs go ______, tap, tap.',
    questionType: 'fill_blank',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'tap',
    acceptedAnswers: ['tap', 'Tap'],
    markingScheme: '1 mark for writing "tap".',
    lessonTopic: 'Two Little Hands',
    sceneId: 'tlh-s1',
    textbookPage: '1',
  },
  {
    id: 'tlh-ut20-e-03',
    questionNumber: 3,
    questionText: 'Look at the picture of the girl. She is waving her ______.',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'hand',
    acceptedAnswers: ['hand', 'hands'],
    markingScheme: '1 mark for identifying the body part shown.',
    lessonTopic: 'Parts of the Body',
    sceneId: 'tlh-s2',
    textbookPage: '3',
    imageUrl: imgBodyPartsDiagram,
    imageAlt: 'Happy schoolgirl waving one hand',
    imageCaption: 'Look at the girl waving',
    options: ['hand', 'knee', 'nose', 'foot'],
  },
  {
    id: 'tlh-ut20-e-04',
    questionNumber: 4,
    questionText: 'Choose the correct word: "______ is my nose."',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'This',
    acceptedAnswers: ['this'],
    markingScheme: '1 mark for choosing "This".',
    lessonTopic: 'Let Us Speak',
    sceneId: 'tlh-s3',
    textbookPage: '4',
    options: ['This', 'These', 'Those', 'They'],
  },
  {
    id: 'tlh-ut20-e-05',
    questionNumber: 5,
    questionText: 'Which body part helps us see flowers and books?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'Eyes',
    acceptedAnswers: ['eyes', 'eye'],
    markingScheme: '1 mark for choosing "Eyes".',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    options: ['Eyes', 'Ears', 'Nose', 'Legs'],
  },
  {
    id: 'tlh-ut20-e-06',
    questionNumber: 6,
    questionText: 'Look at the picture. The child is washing hands with ______ and water.',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'soap',
    acceptedAnswers: ['soap'],
    markingScheme: '1 mark for choosing "soap".',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    imageUrl: imgWashingHands,
    imageAlt: 'Child washing hands with soap bubbles at a sink',
    imageCaption: 'Washing hands at the sink',
    options: ['soap', 'sand', 'paint', 'milk'],
  },
  {
    id: 'tlh-ut20-e-07',
    questionNumber: 7,
    questionText: 'True or False: My ears help me hear sounds.',
    questionType: 'true_false',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'True',
    acceptedAnswers: ['true'],
    markingScheme: '1 mark for answering "True".',
    lessonTopic: 'Match the Parts of the Body',
    sceneId: 'tlh-s4',
    textbookPage: '6',
    options: ['True', 'False'],
  },
  {
    id: 'tlh-ut20-e-08',
    questionNumber: 8,
    questionText: 'Complete the body part word: N _ S E',
    questionType: 'complete_word',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'O',
    acceptedAnswers: ['o', 'nose'],
    markingScheme: '1 mark for writing "O" or "NOSE".',
    lessonTopic: 'Parts of the Body',
    sceneId: 'tlh-s2',
    textbookPage: '3',
  },
  {
    id: 'tlh-ut20-e-09',
    questionNumber: 9,
    questionText: 'Look at the picture cards. Which word starts with the letter "F"?',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'Frog',
    acceptedAnswers: ['frog'],
    markingScheme: '1 mark for choosing "Frog".',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '11',
    imageUrl: imgAlphabetAf,
    imageAlt: 'Alphabet picture cards showing Apple, Ball, Cat, Dog, Eggs, and Frog',
    imageCaption: 'Alphabet cards A to F',
    options: ['Frog', 'Apple', 'Ball', 'Dog'],
  },
  {
    id: 'tlh-ut20-e-10',
    questionNumber: 10,
    questionText: 'In the Phonics Song, "b" is for ______.',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'bag',
    acceptedAnswers: ['bag', 'ball'],
    markingScheme: '1 mark for choosing "bag".',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '11',
    options: ['bag', 'egg', 'fish', 'ant'],
  },
  {
    id: 'tlh-ut20-e-11',
    questionNumber: 11,
    questionText: 'Which letter comes right after "B" in the Alphabet Song?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'C',
    acceptedAnswers: ['c'],
    markingScheme: '1 mark for choosing "C".',
    lessonTopic: 'Alphabet Song and Writing',
    sceneId: 'tlh-s8',
    textbookPage: '10',
    options: ['C', 'A', 'D', 'E'],
  },
  {
    id: 'tlh-ut20-e-12',
    questionNumber: 12,
    questionText: 'True or False: We should trace our hand outline in the centre of the box.',
    questionType: 'true_false',
    marks: 1,
    difficulty: 'easy',
    correctAnswer: 'True',
    acceptedAnswers: ['true'],
    markingScheme: '1 mark for answering "True".',
    lessonTopic: 'My Hand',
    sceneId: 'tlh-s6',
    textbookPage: '8',
    options: ['True', 'False'],
  },

  // Part II: 2-Mark Questions (4 × 2 = 8)
  {
    id: 'tlh-ut20-e-13',
    questionNumber: 13,
    questionText: 'Match the following body parts with their actions.',
    questionType: 'match_two',
    marks: 2,
    difficulty: 'easy',
    correctAnswer: 'Eyes → See | Ears → Hear',
    acceptedAnswers: ['eyes see ears hear'],
    markingScheme: '1 mark for Eyes → See; 1 mark for Ears → Hear (1 + 1 = 2 marks).',
    lessonTopic: 'Match the Parts of the Body',
    sceneId: 'tlh-s4',
    textbookPage: '6',
    matchPairs: [
      { left: 'Eyes', right: 'See' },
      { left: 'Ears', right: 'Hear' },
    ],
    matchChoices: ['Hear', 'See'],
  },
  {
    id: 'tlh-ut20-e-14',
    questionNumber: 14,
    questionText: 'Write any two body parts named in the poem "Two Little Hands".',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'easy',
    correctAnswer: 'hands, legs (also accept: eyes, ears, nose, mouth, head)',
    acceptedAnswers: ['hands', 'hand', 'legs', 'leg', 'eyes', 'eye', 'ears', 'ear', 'nose', 'mouth', 'head'],
    markingScheme: '1 mark for each correct body part named in the poem (1 + 1 = 2 marks).',
    lessonTopic: 'Two Little Hands',
    sceneId: 'tlh-s1',
    textbookPage: '1–2',
    blankLabels: ['Body part 1', 'Body part 2'],
    keywords: ['hand', 'hands', 'leg', 'legs', 'eye', 'eyes', 'ear', 'ears', 'nose', 'mouth', 'head'],
  },
  {
    id: 'tlh-ut20-e-15',
    questionNumber: 15,
    questionText: 'Look at the picture. Name two things the child uses to wash and dry hands.',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'easy',
    correctAnswer: 'soap, water (also accept: towel)',
    acceptedAnswers: ['soap', 'water', 'towel'],
    markingScheme: '1 mark for each correct item seen in the picture (1 + 1 = 2 marks).',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    imageUrl: imgWashingHands,
    imageAlt: 'Child washing hands with soap, running water, and a yellow towel nearby',
    imageCaption: 'Find two items used for clean hands',
    blankLabels: ['Item 1', 'Item 2'],
    keywords: ['soap', 'water', 'towel'],
  },
  {
    id: 'tlh-ut20-e-16',
    questionNumber: 16,
    questionText: 'Match the following letters with their picture cards.',
    questionType: 'match_two',
    marks: 2,
    difficulty: 'easy',
    correctAnswer: 'A → Apple | C → Cat',
    acceptedAnswers: ['a apple c cat'],
    markingScheme: '1 mark for A → Apple; 1 mark for C → Cat (1 + 1 = 2 marks).',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '11',
    imageUrl: imgAlphabetAf,
    imageAlt: 'Alphabet cards showing Apple, Ball, Cat, Dog, Eggs, Frog',
    imageCaption: 'Match the letters with their pictures',
    matchPairs: [
      { left: 'A', right: 'Apple' },
      { left: 'C', right: 'Cat' },
    ],
    matchChoices: ['Cat', 'Apple'],
  },
];

// =============================================================================
// B. AVERAGE MODE – 20 MARKS (8 × 1 Mark + 6 × 2 Marks = 20 Marks)
// =============================================================================
const AVERAGE_QUESTIONS: UT20Question[] = [
  // Part I: 1-Mark Questions (8 × 1 = 8)
  {
    id: 'tlh-ut20-a-01',
    questionNumber: 1,
    questionText: 'Look at the garden picture. Which sense organ helps the girl smell the flower?',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'Nose',
    acceptedAnswers: ['nose'],
    markingScheme: '1 mark for choosing "Nose".',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    imageUrl: imgSenseOrgans,
    imageAlt: 'Children in a garden seeing butterflies, hearing a bird, smelling a flower, tasting mango, and touching a rose',
    imageCaption: 'Observe the girl smelling a flower',
    options: ['Nose', 'Eyes', 'Ears', 'Feet'],
  },
  {
    id: 'tlh-ut20-a-02',
    questionNumber: 2,
    questionText: 'Choose the correct word: "______ are my shoulders."',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'These',
    acceptedAnswers: ['these'],
    markingScheme: '1 mark for choosing "These".',
    lessonTopic: 'Let Us Speak',
    sceneId: 'tlh-s3',
    textbookPage: '5',
    options: ['These', 'This', 'That', 'One'],
  },
  {
    id: 'tlh-ut20-a-03',
    questionNumber: 3,
    questionText: 'Complete the sentence: My ______ is inside my mouth.',
    questionType: 'fill_blank',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'tongue',
    acceptedAnswers: ['tongue'],
    markingScheme: '1 mark for writing "tongue".',
    lessonTopic: 'Parts of the Body',
    sceneId: 'tlh-s2',
    textbookPage: '3',
  },
  {
    id: 'tlh-ut20-a-04',
    questionNumber: 4,
    questionText: 'Find the odd one out (different beginning sound): ant, apple, ball, axe',
    questionType: 'odd_one_out',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'ball',
    acceptedAnswers: ['ball'],
    markingScheme: '1 mark for choosing "ball".',
    lessonTopic: 'Odd One Out',
    sceneId: 'tlh-s11',
    textbookPage: '14',
    options: ['ant', 'apple', 'ball', 'axe'],
  },
  {
    id: 'tlh-ut20-a-05',
    questionNumber: 5,
    questionText: 'Look at the picture. Which animal is sitting inside the red hat?',
    questionType: 'picture_mcq',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'Rat',
    acceptedAnswers: ['rat', 'mouse'],
    markingScheme: '1 mark for choosing "Rat".',
    lessonTopic: 'Letter Sounds',
    sceneId: 'tlh-s10',
    textbookPage: '13',
    imageUrl: imgRatHatCat,
    imageAlt: 'A cat looking at a rat sitting inside a red spotted hat',
    imageCaption: 'Look carefully inside the hat',
    options: ['Rat', 'Dog', 'Frog', 'Hen'],
  },
  {
    id: 'tlh-ut20-a-06',
    questionNumber: 6,
    questionText: 'Which picture word in the Phonics Song begins with the letter "m"?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'mango',
    acceptedAnswers: ['mango'],
    markingScheme: '1 mark for choosing "mango".',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '11',
    options: ['mango', 'lion', 'van', 'zebra'],
  },
  {
    id: 'tlh-ut20-a-07',
    questionNumber: 7,
    questionText: 'True or False: It is good to eat food without washing our hands after playing.',
    questionType: 'true_false',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'False',
    acceptedAnswers: ['false'],
    markingScheme: '1 mark for answering "False".',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    options: ['True', 'False'],
  },
  {
    id: 'tlh-ut20-a-08',
    questionNumber: 8,
    questionText: 'In the Alphabet Song, how do we feel when we know the A B C?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'average',
    correctAnswer: 'Happy',
    acceptedAnswers: ['happy'],
    markingScheme: '1 mark for choosing "Happy".',
    lessonTopic: 'Alphabet Song and Writing',
    sceneId: 'tlh-s8',
    textbookPage: '10',
    options: ['Happy', 'Sleepy', 'Angry', 'Afraid'],
  },

  // Part II: 2-Mark Questions (6 × 2 = 12)
  {
    id: 'tlh-ut20-a-09',
    questionNumber: 9,
    questionText: 'Match the following body parts with their uses.',
    questionType: 'match_two',
    marks: 2,
    difficulty: 'average',
    correctAnswer: 'Nose → Smell | Hands → Clap',
    acceptedAnswers: ['nose smell hands clap'],
    markingScheme: '1 mark for Nose → Smell; 1 mark for Hands → Clap (1 + 1 = 2 marks).',
    lessonTopic: 'Match the Parts of the Body',
    sceneId: 'tlh-s4',
    textbookPage: '6',
    matchPairs: [
      { left: 'Nose', right: 'Smell' },
      { left: 'Hands', right: 'Clap' },
    ],
    matchChoices: ['Clap', 'Smell'],
  },
  {
    id: 'tlh-ut20-a-10',
    questionNumber: 10,
    questionText: 'Arrange the handwashing steps in the correct order.',
    questionType: 'order_steps',
    marks: 2,
    difficulty: 'average',
    correctAnswer: '1. Open the tap → 2. Rub soap → 3. Wash between fingers → 4. Rinse hands with water',
    acceptedAnswers: ['open tap rub soap wash between fingers rinse hands'],
    markingScheme: '1 mark for placing the first two steps in order; 1 mark for placing the last two steps in order (1 + 1 = 2 marks).',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    imageUrl: imgWashingHands,
    imageAlt: 'Child washing hands with soap and water',
    imageCaption: 'Put these handwashing steps in order',
    orderSteps: [
      'Rub soap',
      'Open the tap',
      'Rinse hands with water',
      'Wash between fingers',
    ],
    correctOrder: [
      'Open the tap',
      'Rub soap',
      'Wash between fingers',
      'Rinse hands with water',
    ],
  },
  {
    id: 'tlh-ut20-a-11',
    questionNumber: 11,
    questionText: 'Look at the basket picture. Write the names of any two fruits or vegetables you see.',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'average',
    correctAnswer: 'apple, banana, mango, carrot, tomato, peas, brinjal',
    acceptedAnswers: ['apple', 'banana', 'mango', 'carrot', 'tomato', 'peas', 'brinjal', 'eggplant'],
    markingScheme: '1 mark for each correct food item visible in the basket (1 + 1 = 2 marks).',
    lessonTopic: 'Letter Sounds',
    sceneId: 'tlh-s10',
    textbookPage: '13',
    imageUrl: imgFunPictures,
    imageAlt: 'Basket filled with mangoes, apples, bananas, carrots, tomatoes, peas, and brinjal',
    imageCaption: 'Name any two items from the basket',
    blankLabels: ['Item 1', 'Item 2'],
    keywords: ['apple', 'banana', 'mango', 'mangoes', 'apples', 'bananas', 'carrot', 'carrots', 'tomato', 'tomatoes', 'peas', 'brinjal'],
  },
  {
    id: 'tlh-ut20-a-12',
    questionNumber: 12,
    questionText: 'Complete the two sentences about body parts.',
    questionType: 'two_blanks',
    marks: 2,
    difficulty: 'average',
    correctAnswer: 'legs | mouth',
    acceptedAnswers: ['legs mouth', 'feet mouth'],
    markingScheme: '1 mark for "legs" (or "feet"); 1 mark for "mouth" (1 + 1 = 2 marks).',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    blankLabels: ['I walk with my ____.', 'I eat with my ____.'],
    keywords: ['leg', 'legs', 'foot', 'feet', 'mouth'],
  },
  {
    id: 'tlh-ut20-a-13',
    questionNumber: 13,
    questionText: 'Write two words from the lesson that begin with the letter "c".',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'average',
    correctAnswer: 'cat, clap (also accept: cheek, cup, cap)',
    acceptedAnswers: ['cat', 'clap', 'cheek', 'cup', 'cap', 'circle', 'colour'],
    markingScheme: '1 mark for each correct word starting with "c" (1 + 1 = 2 marks).',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '11',
    blankLabels: ['Word 1 (starts with c)', 'Word 2 (starts with c)'],
    keywords: ['cat', 'clap', 'cheek', 'cup', 'cap', 'circle', 'colour', 'color'],
  },
  {
    id: 'tlh-ut20-a-14',
    questionNumber: 14,
    questionText: 'Answer in one short sentence: When should we wash our hands? (Give two times.)',
    questionType: 'short_sentence',
    marks: 2,
    difficulty: 'average',
    correctAnswer: 'We should wash our hands before eating and after playing (also accept: after eating / after using the toilet).',
    acceptedAnswers: ['before eating and after playing', 'before eating after eating', 'after playing after toilet'],
    markingScheme: '1 mark for first correct time (e.g., before eating); 1 mark for second correct time (e.g., after playing / toilet) (1 + 1 = 2 marks).',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    keywords: ['before', 'after', 'eat', 'eating', 'play', 'playing', 'toilet'],
  },
];

// =============================================================================
// C. DIFFICULT MODE – 20 MARKS (4 × 1 Mark + 8 × 2 Marks = 20 Marks)
// =============================================================================
const DIFFICULT_QUESTIONS: UT20Question[] = [
  // Part I: 1-Mark Questions (4 × 1 = 4)
  {
    id: 'tlh-ut20-d-01',
    questionNumber: 1,
    questionText: 'If you close your eyes, which body part tells you a sweet flower is near?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'difficult',
    correctAnswer: 'Nose',
    acceptedAnswers: ['nose'],
    markingScheme: '1 mark for choosing "Nose".',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    options: ['Nose', 'Ears', 'Knees', 'Elbows'],
  },
  {
    id: 'tlh-ut20-d-02',
    questionNumber: 2,
    questionText: 'Find the odd one out (different beginning sound): sun, soap, see, hat',
    questionType: 'odd_one_out',
    marks: 1,
    difficulty: 'difficult',
    correctAnswer: 'hat',
    acceptedAnswers: ['hat'],
    markingScheme: '1 mark for choosing "hat" (begins with /h/, not /s/).',
    lessonTopic: 'Odd One Out',
    sceneId: 'tlh-s11',
    textbookPage: '14',
    options: ['sun', 'soap', 'see', 'hat'],
  },
  {
    id: 'tlh-ut20-d-03',
    questionNumber: 3,
    questionText: 'Which part of your body is between your hand and your shoulder?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'difficult',
    correctAnswer: 'Arm',
    acceptedAnswers: ['arm'],
    markingScheme: '1 mark for choosing "Arm".',
    lessonTopic: 'Parts of the Body',
    sceneId: 'tlh-s2',
    textbookPage: '3',
    options: ['Arm', 'Foot', 'Tongue', 'Ear'],
  },
  {
    id: 'tlh-ut20-d-04',
    questionNumber: 4,
    questionText: 'In the Phonics Song, which word begins with the last letter "z"?',
    questionType: 'mcq',
    marks: 1,
    difficulty: 'difficult',
    correctAnswer: 'zebra',
    acceptedAnswers: ['zebra'],
    markingScheme: '1 mark for choosing "zebra".',
    lessonTopic: 'Alphabet Phonics',
    sceneId: 'tlh-s9',
    textbookPage: '12',
    options: ['zebra', 'well', 'umbrella', 'van'],
  },

  // Part II: 2-Mark Questions (8 × 2 = 16)
  {
    id: 'tlh-ut20-d-05',
    questionNumber: 5,
    questionText: 'Observe the garden picture carefully. Write two things the children are using their senses to enjoy.',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'butterflies (seeing), bird song (hearing), flower (smelling), mango (tasting), rose (touching)',
    acceptedAnswers: ['butterfly', 'butterflies', 'bird', 'flower', 'mango', 'rose'],
    markingScheme: '1 mark for each correct detail observed from the picture (1 + 1 = 2 marks).',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    imageUrl: imgSenseOrgans,
    imageAlt: 'Five children in a garden using eyes, ears, nose, mouth, and hands',
    imageCaption: 'Find any two things the children see, hear, smell, taste, or touch',
    blankLabels: ['Detail 1', 'Detail 2'],
    keywords: ['butterfl', 'bird', 'song', 'sing', 'flower', 'marigold', 'mango', 'rose', 'smell', 'hear', 'see', 'taste', 'touch'],
  },
  {
    id: 'tlh-ut20-d-06',
    questionNumber: 6,
    questionText: 'Write two actions that you do using your hands.',
    questionType: 'two_words',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'clap, draw (also accept: write, wash, eat, hold, wave)',
    acceptedAnswers: ['clap', 'draw', 'write', 'wash', 'eat', 'hold', 'wave', 'paint', 'colour'],
    markingScheme: '1 mark for each correct action done using hands (1 + 1 = 2 marks).',
    lessonTopic: 'Two Little Hands',
    sceneId: 'tlh-s1',
    textbookPage: '1–8',
    imageUrl: imgTwoLittleHands,
    imageAlt: 'Two children clapping hands happily',
    imageCaption: 'Think of two actions done with hands',
    blankLabels: ['Action 1', 'Action 2'],
    keywords: ['clap', 'draw', 'write', 'wash', 'eat', 'hold', 'wave', 'paint', 'touch', 'pick', 'colour'],
  },
  {
    id: 'tlh-ut20-d-07',
    questionNumber: 7,
    questionText: 'Complete both related sentences using the right action words.',
    questionType: 'two_blanks',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'see | hear',
    acceptedAnswers: ['see hear', 'look listen'],
    markingScheme: '1 mark for "see" (or "look"); 1 mark for "hear" (or "listen") (1 + 1 = 2 marks).',
    lessonTopic: 'Match the Parts of the Body',
    sceneId: 'tlh-s4',
    textbookPage: '6',
    blankLabels: ['With my eyes, I ____.', 'With my ears, I ____.'],
    keywords: ['see', 'look', 'hear', 'listen'],
  },
  {
    id: 'tlh-ut20-d-08',
    questionNumber: 8,
    questionText: 'Arrange all four handwashing steps in the correct order.',
    questionType: 'order_steps',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: '1. Open the tap → 2. Rub soap → 3. Wash between fingers → 4. Rinse hands again',
    acceptedAnswers: ['open tap rub soap wash between fingers rinse hands again'],
    markingScheme: '1 mark for correct start sequence (tap → soap); 1 mark for correct end sequence (between fingers → rinse) (1 + 1 = 2 marks).',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    orderSteps: [
      'Wash between fingers',
      'Rinse hands again',
      'Open the tap',
      'Rub soap',
    ],
    correctOrder: [
      'Open the tap',
      'Rub soap',
      'Wash between fingers',
      'Rinse hands again',
    ],
  },
  {
    id: 'tlh-ut20-d-09',
    questionNumber: 9,
    questionText: 'Match the following body parts with the correct sentence starter (one vs more than one).',
    questionType: 'match_two',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'one nose → This is my | two ears → These are my',
    acceptedAnswers: ['one nose this is my two ears these are my'],
    markingScheme: '1 mark for one nose → This is my; 1 mark for two ears → These are my (1 + 1 = 2 marks).',
    lessonTopic: 'Let Us Speak',
    sceneId: 'tlh-s3',
    textbookPage: '4–5',
    matchPairs: [
      { left: 'one nose', right: 'This is my' },
      { left: 'two ears', right: 'These are my' },
    ],
    matchChoices: ['These are my', 'This is my'],
  },
  {
    id: 'tlh-ut20-d-10',
    questionNumber: 10,
    questionText: 'Find and correct the mistake: "I smell a flower with my ears." Write the wrong word and the correct word.',
    questionType: 'correct_mistake',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'Wrong: ears | Correct: nose',
    acceptedAnswers: ['ears nose'],
    markingScheme: '1 mark for spotting "ears" as the wrong word; 1 mark for correcting it to "nose" (1 + 1 = 2 marks).',
    lessonTopic: 'Let Us Read',
    sceneId: 'tlh-s5',
    textbookPage: '7',
    blankLabels: ['Wrong word', 'Correct word'],
    keywords: ['ear', 'ears', 'nose'],
  },
  {
    id: 'tlh-ut20-d-11',
    questionNumber: 11,
    questionText: 'Everyday situation: Rohan’s hands are muddy after playing. What two things should he do before eating lunch?',
    questionType: 'short_sentence',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'He should wash his hands with soap and water (and dry them with a clean towel).',
    acceptedAnswers: ['wash hands with soap and water', 'use soap and rinse hands'],
    markingScheme: '1 mark for mentioning washing hands / using water; 1 mark for mentioning soap / rubbing between fingers (1 + 1 = 2 marks).',
    lessonTopic: 'Washing Hands',
    sceneId: 'tlh-s7',
    textbookPage: '9',
    imageUrl: imgWashingHands,
    imageAlt: 'Child washing dirty hands carefully with soap and water',
    imageCaption: 'What should Rohan do before lunch?',
    keywords: ['wash', 'soap', 'water', 'finger', 'rinse', 'clean', 'towel'],
  },
  {
    id: 'tlh-ut20-d-12',
    questionNumber: 12,
    questionText: 'Look at the picture. Write one short sentence naming both animals you see.',
    questionType: 'short_sentence',
    marks: 2,
    difficulty: 'difficult',
    correctAnswer: 'I see a cat and a rat (The rat is in the hat).',
    acceptedAnswers: ['cat and rat', 'a cat is looking at a rat in a hat'],
    markingScheme: '1 mark for naming the cat; 1 mark for naming the rat (1 + 1 = 2 marks).',
    lessonTopic: 'Letter Sounds',
    sceneId: 'tlh-s10',
    textbookPage: '13',
    imageUrl: imgRatHatCat,
    imageAlt: 'A cat and a rat in a red hat',
    imageCaption: 'Look closely at both animals',
    keywords: ['cat', 'rat', 'mouse'],
  },
];

export const TWO_LITTLE_HANDS_UT20_PAPERS: Record<UT20Difficulty, UT20Paper> = {
  easy: {
    mode: 'easy',
    label: 'Easy Mode',
    badgeText: 'EASY · 20 MARKS',
    title: 'Unit Test – Easy Mode (20 Marks)',
    description: '12 × 1 Mark + 4 × 2 Marks = 20 Marks · Recognition, recall & simple textbook words.',
    durationMinutes: 40,
    totalMarks: 20,
    oneMarkCount: 12,
    twoMarkCount: 4,
    questions: EASY_QUESTIONS,
  },
  average: {
    mode: 'average',
    label: 'Average Mode',
    badgeText: 'AVERAGE · 20 MARKS',
    title: 'Unit Test – Average Mode (20 Marks)',
    description: '8 × 1 Mark + 6 × 2 Marks = 20 Marks · Understanding, application & short responses.',
    durationMinutes: 40,
    totalMarks: 20,
    oneMarkCount: 8,
    twoMarkCount: 6,
    questions: AVERAGE_QUESTIONS,
  },
  difficult: {
    mode: 'difficult',
    label: 'Difficult Mode',
    badgeText: 'DIFFICULT · 20 MARKS',
    title: 'Unit Test – Difficult Mode (20 Marks)',
    description: '4 × 1 Mark + 8 × 2 Marks = 20 Marks · Observation, reasoning & everyday application.',
    durationMinutes: 40,
    totalMarks: 20,
    oneMarkCount: 4,
    twoMarkCount: 8,
    questions: DIFFICULT_QUESTIONS,
  },
};

export function validateUnitTest20Paper(paper: UT20Paper): {
  valid: boolean;
  totalMarks: number;
  oneMarkCount: number;
  twoMarkCount: number;
  errors: string[];
} {
  const errors: string[] = [];
  const expected = UT20_EXPECTED_DISTRIBUTION[paper.mode];
  const ids = new Set<string>();
  const texts = new Set<string>();
  let oneMarkCount = 0;
  let twoMarkCount = 0;
  let totalMarks = 0;

  for (const q of paper.questions) {
    if (q.marks !== 1 && q.marks !== 2) {
      errors.push(`Question ${q.questionNumber} has invalid marks (${q.marks}). Only 1 or 2 allowed.`);
    }
    if (q.marks === 1) oneMarkCount += 1;
    if (q.marks === 2) twoMarkCount += 1;
    totalMarks += q.marks;

    if (ids.has(q.id)) errors.push(`Duplicate question ID: ${q.id}`);
    ids.add(q.id);

    const normText = q.questionText.trim().toLowerCase();
    if (texts.has(normText)) errors.push(`Duplicate question text at Q${q.questionNumber}`);
    texts.add(normText);
  }

  if (totalMarks !== 20) errors.push(`Total marks must be 20, got ${totalMarks}`);
  if (oneMarkCount !== expected.oneMark) {
    errors.push(`Expected ${expected.oneMark} 1-mark questions, got ${oneMarkCount}`);
  }
  if (twoMarkCount !== expected.twoMark) {
    errors.push(`Expected ${expected.twoMark} 2-mark questions, got ${twoMarkCount}`);
  }

  return { valid: errors.length === 0, totalMarks, oneMarkCount, twoMarkCount, errors };
}
