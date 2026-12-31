export type QBQuestionCategory = 'oral' | 'one_mark' | 'two_marks';

export type QBQuestionType =
  | 'oral_action'
  | 'oral_response'
  | 'oral_recitation'
  | 'oral_discussion'
  | 'mcq'
  | 'fill_blank'
  | 'match'
  | 'identify'
  | 'true_false'
  | 'choose_word'
  | 'complete_word'
  | 'letter_sound'
  | 'one_word'
  | 'two_words'
  | 'identify_two'
  | 'match_two'
  | 'two_blanks'
  | 'order_steps'
  | 'two_examples'
  | 'short_sentence';

export interface QBMatchPair {
  left: string;
  right: string;
}

export interface Class1QBQuestion {
  id: string;
  classNumber: number;
  subject: string;
  textbook: string;
  unit: string;
  chapter: string;
  sceneId: string;
  sessionNumber: number;
  sessionTitle: string;
  category: QBQuestionCategory;
  questionType: QBQuestionType;
  questionText: string;
  options?: string[];
  imageUrl?: string;
  imageCaption?: string;
  matchHeaders?: [string, string];
  matchPairs?: QBMatchPair[];
  correctAnswer: string;
  markingScheme?: string;
  teacherGuidance?: string;
  marks: 0 | 1 | 2;
  textbookPage: string;
  isCustom?: boolean;
  isModified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TLHSessionMeta {
  sceneId: string;
  sessionNumber: number;
  title: string;
  pages: string;
}

/**
 * Class-wise maximum marks rule per question:
 * Classes 1–3: max 2 marks per question
 * Classes 4–5: max 3 marks per question
 * Classes 6–7: max 4 marks per question
 */
export function getMaxMarksPerQuestionForGrade(gradeNumber: number): 2 | 3 | 4 {
  if (gradeNumber <= 3) return 2;
  if (gradeNumber <= 5) return 3;
  return 4;
}

export const TLH_LESSON_META = {
  classNumber: 1,
  classLabel: 'Class 1',
  subject: 'English',
  textbook: 'Mridang',
  unit: 'My Family and Me',
  chapter: '1 – Two Little Hands',
  totalPages: '1–14',
} as const;

export const TLH_SESSIONS: TLHSessionMeta[] = [
  { sceneId: 'tlh-s1', sessionNumber: 1, title: 'Two Little Hands', pages: '1–2' },
  { sceneId: 'tlh-s2', sessionNumber: 2, title: 'Parts of the Body', pages: '3' },
  { sceneId: 'tlh-s3', sessionNumber: 3, title: 'Let Us Speak', pages: '4–5' },
  { sceneId: 'tlh-s4', sessionNumber: 4, title: 'Match the Parts of the Body', pages: '6' },
  { sceneId: 'tlh-s5', sessionNumber: 5, title: 'Let Us Read', pages: '7' },
  { sceneId: 'tlh-s6', sessionNumber: 6, title: 'My Hand', pages: '8' },
  { sceneId: 'tlh-s7', sessionNumber: 7, title: 'Washing Hands', pages: '9' },
  { sceneId: 'tlh-s8', sessionNumber: 8, title: 'Alphabet Song and Writing', pages: '10' },
  { sceneId: 'tlh-s9', sessionNumber: 9, title: 'Alphabet Phonics', pages: '11–12' },
  { sceneId: 'tlh-s10', sessionNumber: 10, title: 'Letter Sounds', pages: '13' },
  { sceneId: 'tlh-s11', sessionNumber: 11, title: 'Odd One Out', pages: '14' },
];

export const QB_TYPE_LABELS: Record<QBQuestionType, string> = {
  oral_action: 'Action / Show & Tell',
  oral_response: 'Oral Q&A',
  oral_recitation: 'Sing / Recite',
  oral_discussion: 'Pair / Class Talk',
  mcq: 'Multiple Choice (MCQ)',
  fill_blank: 'Fill in the Blank',
  match: 'Match',
  identify: 'Identify Body Part / Object',
  true_false: 'True or False',
  choose_word: 'Choose the Correct Word',
  complete_word: 'Complete the Word',
  letter_sound: 'Letter & Sound',
  one_word: 'One Word Answer',
  two_words: 'Write Two Words',
  identify_two: 'Identify Two Items',
  match_two: 'Match Two Pairs',
  two_blanks: 'Complete Two Blanks',
  order_steps: 'Order the Steps',
  two_examples: 'Give Two Examples',
  short_sentence: 'Simple Short Sentence',
};

export const QB_ORAL_TYPES: QBQuestionType[] = [
  'oral_action',
  'oral_response',
  'oral_recitation',
  'oral_discussion',
];

export const QB_ONE_MARK_TYPES: QBQuestionType[] = [
  'mcq',
  'fill_blank',
  'match',
  'identify',
  'true_false',
  'choose_word',
  'complete_word',
  'letter_sound',
  'one_word',
];

export const QB_TWO_MARK_TYPES: QBQuestionType[] = [
  'two_words',
  'identify_two',
  'match_two',
  'two_blanks',
  'order_steps',
  'two_examples',
  'short_sentence',
];

function baseMeta(sessionNumber: number) {
  const s = TLH_SESSIONS[sessionNumber - 1] || TLH_SESSIONS[0];
  return {
    classNumber: TLH_LESSON_META.classNumber,
    subject: TLH_LESSON_META.subject,
    textbook: TLH_LESSON_META.textbook,
    unit: TLH_LESSON_META.unit,
    chapter: TLH_LESSON_META.chapter,
    sceneId: s.sceneId,
    sessionNumber: s.sessionNumber,
    sessionTitle: s.title,
  };
}

export const TWO_LITTLE_HANDS_BASE_QUESTIONS: Class1QBQuestion[] = [
  // =========================================================================
  // A. ORAL QUESTIONS (36 questions across ALL 11 sessions, marks: 0)
  // =========================================================================
  // Session 1: Two Little Hands (pp. 1–2)
  {
    id: 'tlh-qb-o-01',
    ...baseMeta(1),
    category: 'oral',
    questionType: 'oral_recitation',
    questionText: 'Sing the poem "Two Little Hands" with actions for clap, tap, eyes open wide, and head side to side.',
    correctAnswer: 'Child sings the poem with matching hand, leg, eye, and head actions.',
    teacherGuidance: 'Model one stanza first, then invite the class to sing and do the actions together.',
    marks: 0,
    textbookPage: '1–2',
  },
  {
    id: 'tlh-qb-o-02',
    ...baseMeta(1),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'What do your two little ears help you do in the poem?',
    correctAnswer: 'My ears help me hear any sound.',
    teacherGuidance: 'Cup your hand behind your ear as a gentle prompt if a child pauses.',
    marks: 0,
    textbookPage: '1',
  },
  {
    id: 'tlh-qb-o-03',
    ...baseMeta(1),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Point to your nose and mouth and say what each one does.',
    correctAnswer: 'My nose helps me smell and breathe. My mouth likes to eat (and talk).',
    teacherGuidance: 'Accept simple phrases like "smell" and "eat" warmly; praise clear pointing.',
    marks: 0,
    textbookPage: '1–2',
  },
  {
    id: 'tlh-qb-o-04',
    ...baseMeta(1),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Whose little body is it in the last line of the poem?',
    correctAnswer: 'It belongs to me! ("I have a little body that belongs to me.")',
    teacherGuidance: 'Encourage children to smile and gently touch their chest as they say "belongs to me".',
    marks: 0,
    textbookPage: '2',
  },

  // Session 2: Parts of the Body (p. 3)
  {
    id: 'tlh-qb-o-05',
    ...baseMeta(2),
    category: 'oral',
    questionType: 'oral_recitation',
    questionText: 'Sing "Head, shoulders, knees and toes" and touch each body part as you sing.',
    correctAnswer: 'Child sings the rhyme while touching head, shoulders, knees, toes, eyes, ears, mouth, and nose.',
    teacherGuidance: 'Start slowly so every child keeps up, then repeat a little faster for joy.',
    marks: 0,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-o-06',
    ...baseMeta(2),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Touch your shoulders and your knees when your teacher calls them out.',
    correctAnswer: 'Child correctly touches both shoulders and knees.',
    teacherGuidance: 'Call out in playful order (e.g., "Knees! Shoulders! Toes! Head!").',
    marks: 0,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-o-07',
    ...baseMeta(2),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Which parts of the face are named in the "Head, shoulders, knees and toes" song?',
    correctAnswer: 'Eyes, ears, mouth, and nose.',
    teacherGuidance: 'Point to your own face one by one to help children recall all four.',
    marks: 0,
    textbookPage: '3',
  },

  // Session 3: Let Us Speak (pp. 4–5)
  {
    id: 'tlh-qb-o-08',
    ...baseMeta(3),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Say aloud what you do with your hands, feet, eyes, and legs.',
    correctAnswer: 'I clap with my hands. I tap with my feet. I look with my eyes. I walk with my legs.',
    teacherGuidance: 'Let children act out each sentence as they speak it.',
    marks: 0,
    textbookPage: '4',
  },
  {
    id: 'tlh-qb-o-09',
    ...baseMeta(3),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'In pairs, point to your nose and ask your partner, "What is this?" Let your partner reply.',
    correctAnswer: 'Partner answers: "This is my nose." (Accept "This is your nose.")',
    teacherGuidance: 'Demonstrate with one student using the pair dialogue: "What is this? This is my nose."',
    marks: 0,
    textbookPage: '5',
  },
  {
    id: 'tlh-qb-o-10',
    ...baseMeta(3),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'Point to both of your ears and ask, "What are these?" Say the full answer.',
    correctAnswer: 'These are my ears.',
    teacherGuidance: 'Help children notice we say "this is" for one part and "these are" for two.',
    marks: 0,
    textbookPage: '5',
  },
  {
    id: 'tlh-qb-o-11',
    ...baseMeta(3),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Show your partner your shoulders and say the sentence "These are my ______."',
    correctAnswer: 'These are my shoulders.',
    teacherGuidance: 'Repeat with hands and legs for extra speaking confidence.',
    marks: 0,
    textbookPage: '5',
  },

  // Session 4: Match the Parts of the Body (p. 6)
  {
    id: 'tlh-qb-o-12',
    ...baseMeta(4),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Point to your cheek, tongue, and arm one by one and say their names aloud.',
    correctAnswer: 'Child correctly points to cheek, tongue, and arm.',
    teacherGuidance: 'Smile and wiggle your cheek gently so children quickly locate it.',
    marks: 0,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-o-13',
    ...baseMeta(4),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Where is your tongue? What do we have between our hand and shoulder?',
    correctAnswer: 'My tongue is inside my mouth. My arm is between my hand and shoulder.',
    teacherGuidance: 'Accept single words: "mouth" and "arm".',
    marks: 0,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-o-14',
    ...baseMeta(4),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Show the difference between your foot and your leg.',
    correctAnswer: 'Child points to the bottom part as foot and the whole part below the knee/hip as leg.',
    teacherGuidance: 'Invite children to stand safely beside their desks to point clearly.',
    marks: 0,
    textbookPage: '6',
  },

  // Session 5: Let Us Read (p. 7)
  {
    id: 'tlh-qb-o-15',
    ...baseMeta(5),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Which part of your body helps you feel hot, cold, or soft things?',
    correctAnswer: 'My skin helps me feel.',
    teacherGuidance: 'Let children gently touch their smooth desk or sleeve to experience feeling with skin.',
    marks: 0,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-o-16',
    ...baseMeta(5),
    category: 'oral',
    questionType: 'oral_recitation',
    questionText: 'Read aloud the five sense sentences: "I see with my eyes", "I hear with my ears", "I smell with my nose", "I eat with my mouth", and "I feel with my skin."',
    correctAnswer: 'Child reads/repeats all five sentences clearly.',
    teacherGuidance: 'Use finger-tracking on the board while reading each line together.',
    marks: 0,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-o-17',
    ...baseMeta(5),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'If you close your eyes, which body part tells you a sweet flower is near?',
    correctAnswer: 'My nose (I smell with my nose).',
    teacherGuidance: 'Praise children who connect smell with the nose.',
    marks: 0,
    textbookPage: '7',
  },

  // Session 6: My Hand (p. 8)
  {
    id: 'tlh-qb-o-18',
    ...baseMeta(6),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Where should you place your palm to draw the outline of your hand?',
    correctAnswer: 'In the centre of the box.',
    teacherGuidance: 'Show a blank box on the board and place your palm in the middle.',
    marks: 0,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-o-19',
    ...baseMeta(6),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'Tell your class one thing you used to decorate your hand drawing.',
    correctAnswer: 'Colours, coloured paper bits, or bindis.',
    teacherGuidance: 'Hold up a few drawings so children can appreciate everyone’s creativity.',
    marks: 0,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-o-20',
    ...baseMeta(6),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'Compare your hand drawing with your friend’s drawing. Are they the same size or different?',
    correctAnswer: 'Child says whether their hand outline is bigger, smaller, or almost the same as their friend’s.',
    teacherGuidance: 'Celebrate every child’s hand as unique and wonderful.',
    marks: 0,
    textbookPage: '8',
  },

  // Session 7: Washing Hands (p. 9)
  {
    id: 'tlh-qb-o-21',
    ...baseMeta(7),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Act out the 4 steps of washing your hands carefully.',
    correctAnswer: '1. Open tap / pour water. 2. Rub soap. 3. Wash between fingers. 4. Rinse hands again.',
    teacherGuidance: 'Narrate each step slowly while children mime rubbing palms and fingers.',
    marks: 0,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-o-22',
    ...baseMeta(7),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Why should we wash between our fingers when we use soap?',
    correctAnswer: 'To clean away all dirt and germs between the fingers.',
    teacherGuidance: 'Keep the explanation simple and joyful; connect it to staying healthy.',
    marks: 0,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-o-23',
    ...baseMeta(7),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'When should we wash our hands every day?',
    correctAnswer: 'Before eating, after eating, after playing, and after using the toilet.',
    teacherGuidance: 'Accept any two sensible everyday answers.',
    marks: 0,
    textbookPage: '9',
  },

  // Session 8: Alphabet Song and Writing (p. 10)
  {
    id: 'tlh-qb-o-24',
    ...baseMeta(8),
    category: 'oral',
    questionType: 'oral_recitation',
    questionText: 'Sing the Alphabet Song together from A to Z, including the line "X Y Z, Sugar on bread".',
    correctAnswer: 'Child recites/sings A to Z and the happy ABC refrain.',
    teacherGuidance: 'Clap a steady beat to keep the song lively and clear.',
    marks: 0,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-o-25',
    ...baseMeta(8),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'How will we feel when we know the A B C in the song?',
    correctAnswer: 'Happy! ("Happy, happy we shall be, when we know the A B C.")',
    teacherGuidance: 'Invite children to show a big happy smile while answering.',
    marks: 0,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-o-26',
    ...baseMeta(8),
    category: 'oral',
    questionType: 'oral_action',
    questionText: 'Trace the big letter "A" and small letter "a" in the air with your finger.',
    correctAnswer: 'Child traces uppercase A and lowercase a smoothly in the air.',
    teacherGuidance: 'Repeat quickly for Bb, Cc, Dd, Ee, Ff.',
    marks: 0,
    textbookPage: '10',
  },

  // Session 9: Alphabet Phonics (pp. 11–12)
  {
    id: 'tlh-qb-o-27',
    ...baseMeta(9),
    category: 'oral',
    questionType: 'oral_recitation',
    questionText: 'Say aloud the picture word for letters a, b, c, d, e, and f from the Phonics Song.',
    correctAnswer: 'a–ant, b–bag, c–cat, d–dog, e–egg, f–fish.',
    teacherGuidance: 'Show flashcards or pictures for ant, bag, cat, dog, egg, and fish as children chant.',
    marks: 0,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-o-28',
    ...baseMeta(9),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'What is "m" for and what is "l" for in the Phonics Song?',
    correctAnswer: 'm is for mango. l is for lion.',
    teacherGuidance: 'Invite a fun lion roar after saying "l is for lion"!',
    marks: 0,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-o-29',
    ...baseMeta(9),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Name the Phonics Song words for "u", "v", "w", and "z".',
    correctAnswer: 'u–umbrella, v–van, w–well, z–zebra.',
    teacherGuidance: 'Show pictures of umbrella, van, well, and zebra as visual clues for children who need support.',
    marks: 0,
    textbookPage: '12',
  },
  {
    id: 'tlh-qb-o-30',
    ...baseMeta(9),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'In the Phonics Song, which bird starts with "p" and which animal starts with "g"?',
    correctAnswer: 'p is for parrot. g is for goat.',
    teacherGuidance: 'Accept single words: "parrot" and "goat".',
    marks: 0,
    textbookPage: '11–12',
  },

  // Session 10: Letter Sounds (p. 13)
  {
    id: 'tlh-qb-o-31',
    ...baseMeta(10),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Say aloud three words that start with the /a/ sound (axe, ant, arm).',
    correctAnswer: 'axe, ant, arm.',
    teacherGuidance: 'Emphasize the starting /a/ sound softly before each word.',
    marks: 0,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-o-32',
    ...baseMeta(10),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Say the starting /d/ sound and read aloud these three words: den, door, dog.',
    correctAnswer: '/d/ — den, door, dog.',
    teacherGuidance: 'Tap the desk softly as everyone repeats /d/, /d/, den, door, dog.',
    marks: 0,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-o-33',
    ...baseMeta(10),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Which "e" word from the Letter Sounds list (egg, ear, elephant) names a very big animal?',
    correctAnswer: 'elephant.',
    teacherGuidance: 'Let children swing their arm like an elephant’s trunk!',
    marks: 0,
    textbookPage: '13',
  },

  // Session 11: Odd One Out (p. 14)
  {
    id: 'tlh-qb-o-34',
    ...baseMeta(11),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Say the three words: bag, cap, balloon. Which one does not start with the same sound?',
    correctAnswer: 'cap (bag and balloon start with /b/; cap starts with /k/).',
    teacherGuidance: 'Say each word slowly so children hear the first sound clearly.',
    marks: 0,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-o-35',
    ...baseMeta(11),
    category: 'oral',
    questionType: 'oral_response',
    questionText: 'Look at apple, ant, clock. Tell your teacher which one is the odd one out and why.',
    correctAnswer: 'clock (apple and ant start with "a"; clock starts with "c").',
    teacherGuidance: 'Praise children who name the starting letters a and c.',
    marks: 0,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-o-36',
    ...baseMeta(11),
    category: 'oral',
    questionType: 'oral_discussion',
    questionText: 'Look at egg, dog, drum. Which word is different from the other two?',
    correctAnswer: 'egg (dog and drum start with "d"; egg starts with "e").',
    teacherGuidance: 'Have the whole class clap once when they hear the odd word "egg".',
    marks: 0,
    textbookPage: '14',
  },

  // =========================================================================
  // B. 1 MARK QUESTIONS (46 questions across ALL 11 sessions, marks: 1)
  // =========================================================================
  // Session 1: Two Little Hands (pp. 1–2)
  {
    id: 'tlh-qb-1-01',
    ...baseMeta(1),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'In the poem "Two Little Hands", what do the hands go?',
    options: ['clap, clap, clap', 'tap, tap, tap', 'hop, hop, hop', 'run, run, run'],
    correctAnswer: 'clap, clap, clap',
    marks: 1,
    textbookPage: '1',
  },
  {
    id: 'tlh-qb-1-02',
    ...baseMeta(1),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'Two little legs go ________, ________, ________.',
    correctAnswer: 'tap, tap, tap',
    marks: 1,
    textbookPage: '1',
  },
  {
    id: 'tlh-qb-1-03',
    ...baseMeta(1),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: In the poem, we have two little eyes that open wide.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    marks: 1,
    textbookPage: '1',
  },
  {
    id: 'tlh-qb-1-04',
    ...baseMeta(1),
    category: 'one_mark',
    questionType: 'choose_word',
    questionText: 'Choose the correct word: Two little ears to ________ any sound.',
    options: ['hear', 'smell', 'eat'],
    correctAnswer: 'hear',
    marks: 1,
    textbookPage: '1',
  },
  {
    id: 'tlh-qb-1-05',
    ...baseMeta(1),
    category: 'one_mark',
    questionType: 'one_word',
    questionText: 'Complete the line: "One little head goes side to ________."',
    correctAnswer: 'side',
    marks: 1,
    textbookPage: '1',
  },

  // Session 2: Parts of the Body (p. 3)
  {
    id: 'tlh-qb-1-06',
    ...baseMeta(2),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'Head, shoulders, knees and ________.',
    correctAnswer: 'toes',
    marks: 1,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-1-07',
    ...baseMeta(2),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which body part comes right after "Head" in the song "Head, shoulders, knees and toes"?',
    options: ['shoulders', 'toes', 'knees', 'mouth'],
    correctAnswer: 'shoulders',
    marks: 1,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-1-08',
    ...baseMeta(2),
    category: 'one_mark',
    questionType: 'complete_word',
    questionText: 'Complete the body part word: K N _ _ S',
    correctAnswer: 'KNEES',
    marks: 1,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-1-09',
    ...baseMeta(2),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: The song "Head, shoulders, knees and toes" mentions "mouth and nose".',
    options: ['True', 'False'],
    correctAnswer: 'True',
    marks: 1,
    textbookPage: '3',
  },

  // Session 3: Let Us Speak (pp. 4–5)
  {
    id: 'tlh-qb-1-10',
    ...baseMeta(3),
    category: 'one_mark',
    questionType: 'choose_word',
    questionText: 'Choose the correct word: I tap with my ________.',
    options: ['feet', 'eyes', 'ears'],
    correctAnswer: 'feet',
    marks: 1,
    textbookPage: '4',
  },
  {
    id: 'tlh-qb-1-11',
    ...baseMeta(3),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'I walk with my ________.',
    options: ['legs', 'nose', 'mouth', 'ears'],
    correctAnswer: 'legs',
    marks: 1,
    textbookPage: '4',
  },
  {
    id: 'tlh-qb-1-12',
    ...baseMeta(3),
    category: 'one_mark',
    questionType: 'choose_word',
    questionText: 'Choose the correct sentence when pointing to your nose (one part).',
    options: ['This is my nose.', 'These are my nose.'],
    correctAnswer: 'This is my nose.',
    marks: 1,
    textbookPage: '5',
  },
  {
    id: 'tlh-qb-1-13',
    ...baseMeta(3),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: '________ are my ears.',
    correctAnswer: 'These',
    marks: 1,
    textbookPage: '5',
  },

  // Session 4: Match the Parts of the Body (p. 6)
  {
    id: 'tlh-qb-1-14',
    ...baseMeta(4),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Which body part is found inside our mouth?',
    options: ['Tongue', 'Arm', 'Knee', 'Foot'],
    correctAnswer: 'Tongue',
    marks: 1,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-1-15',
    ...baseMeta(4),
    category: 'one_mark',
    questionType: 'complete_word',
    questionText: 'Complete the body part name: C H _ _ K',
    correctAnswer: 'CHEEK',
    marks: 1,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-1-16',
    ...baseMeta(4),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which part of the body is at the bottom of your leg?',
    options: ['Foot', 'Ear', 'Cheek', 'Arm'],
    correctAnswer: 'Foot',
    marks: 1,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-1-17',
    ...baseMeta(4),
    category: 'one_mark',
    questionType: 'match',
    questionText: 'Match the word to its clue: Arm → ________',
    options: ['connects shoulder to hand', 'helps us see', 'inside our mouth'],
    correctAnswer: 'connects shoulder to hand',
    marks: 1,
    textbookPage: '6',
  },

  // Session 5: Let Us Read (p. 7)
  {
    id: 'tlh-qb-1-18',
    ...baseMeta(5),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'I see with my ________.',
    correctAnswer: 'eyes',
    marks: 1,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-1-19',
    ...baseMeta(5),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'I feel with my ________.',
    options: ['skin', 'ears', 'nose', 'mouth'],
    correctAnswer: 'skin',
    marks: 1,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-1-20',
    ...baseMeta(5),
    category: 'one_mark',
    questionType: 'match',
    questionText: 'Match the body part to its action: Mouth → ________',
    options: ['I eat with my mouth.', 'I hear with my mouth.', 'I smell with my mouth.'],
    correctAnswer: 'I eat with my mouth.',
    marks: 1,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-1-21',
    ...baseMeta(5),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: I hear with my nose.',
    options: ['True', 'False'],
    correctAnswer: 'False',
    marks: 1,
    textbookPage: '7',
  },

  // Session 6: My Hand (p. 8)
  {
    id: 'tlh-qb-1-22',
    ...baseMeta(6),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'In "My Hand", place your ________ in the centre of the box.',
    correctAnswer: 'palm',
    marks: 1,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-1-23',
    ...baseMeta(6),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'After drawing your hand outline, what do you do next?',
    options: ['Decorate it', 'Tear the page', 'Hide the book', 'Erase it'],
    correctAnswer: 'Decorate it',
    marks: 1,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-1-24',
    ...baseMeta(6),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: We can use colours, coloured paper bits, or bindis to decorate our hand drawing.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    marks: 1,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-1-25',
    ...baseMeta(6),
    category: 'one_mark',
    questionType: 'one_word',
    questionText: 'In the "My Hand" activity, who do we compare our hand drawing with?',
    correctAnswer: 'friend',
    marks: 1,
    textbookPage: '8',
  },

  // Session 7: Washing Hands (p. 9)
  {
    id: 'tlh-qb-1-26',
    ...baseMeta(7),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'What is the FIRST step in washing your hands properly?',
    options: [
      'Open the tap or pour water on your hands',
      'Wash between the fingers',
      'Rub soap on your hands',
      'Rinse your hands again',
    ],
    correctAnswer: 'Open the tap or pour water on your hands',
    marks: 1,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-1-27',
    ...baseMeta(7),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'Step 2: Rub ________ on your hands.',
    correctAnswer: 'soap',
    marks: 1,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-1-28',
    ...baseMeta(7),
    category: 'one_mark',
    questionType: 'choose_word',
    questionText: 'Choose the correct word: Wash between the ________.',
    options: ['fingers', 'ears', 'toes'],
    correctAnswer: 'fingers',
    marks: 1,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-1-29',
    ...baseMeta(7),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: The last step of washing hands is to rinse your hands again.',
    options: ['True', 'False'],
    correctAnswer: 'True',
    marks: 1,
    textbookPage: '9',
  },

  // Session 8: Alphabet Song and Writing (p. 10)
  {
    id: 'tlh-qb-1-30',
    ...baseMeta(8),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'X Y Z, ________ on bread.',
    correctAnswer: 'Sugar',
    marks: 1,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-1-31',
    ...baseMeta(8),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which small letter matches the big letter "D"?',
    options: ['d', 'b', 'p', 'q'],
    correctAnswer: 'd',
    marks: 1,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-1-32',
    ...baseMeta(8),
    category: 'one_mark',
    questionType: 'complete_word',
    questionText: 'Write the missing letter pair: Aa, Bb, Cc, ____, Ee, Ff',
    correctAnswer: 'Dd',
    marks: 1,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-1-33',
    ...baseMeta(8),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which letter comes right after "E"?',
    options: ['F', 'D', 'G', 'C'],
    correctAnswer: 'F',
    marks: 1,
    textbookPage: '10',
  },

  // Session 9: Alphabet Phonics (pp. 11–12)
  {
    id: 'tlh-qb-1-34',
    ...baseMeta(9),
    category: 'one_mark',
    questionType: 'letter_sound',
    questionText: 'In the Phonics Song, "c" is for ________.',
    options: ['cat', 'cap', 'cow', 'cup'],
    correctAnswer: 'cat',
    marks: 1,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-1-35',
    ...baseMeta(9),
    category: 'one_mark',
    questionType: 'letter_sound',
    questionText: 'In the Phonics Song, "f" is for ________.',
    options: ['fish', 'fan', 'frog', 'fox'],
    correctAnswer: 'fish',
    marks: 1,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-1-36',
    ...baseMeta(9),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which word matches the letter "i" in the Phonics Song?',
    options: ['ice-cube', 'ink', 'igloo', 'iron'],
    correctAnswer: 'ice-cube',
    marks: 1,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-1-37',
    ...baseMeta(9),
    category: 'one_mark',
    questionType: 'fill_blank',
    questionText: 'In the Phonics Song, "q" is for ________.',
    correctAnswer: 'quilt',
    marks: 1,
    textbookPage: '12',
  },
  {
    id: 'tlh-qb-1-38',
    ...baseMeta(9),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Which word starts with the letter "y" in the Phonics Song?',
    options: ['yarn', 'well', 'van', 'rat'],
    correctAnswer: 'yarn',
    marks: 1,
    textbookPage: '12',
  },

  // Session 10: Letter Sounds (p. 13)
  {
    id: 'tlh-qb-1-39',
    ...baseMeta(10),
    category: 'one_mark',
    questionType: 'letter_sound',
    questionText: 'Which letter do "axe", "ant", and "arm" begin with?',
    options: ['a', 'b', 'c', 'e'],
    correctAnswer: 'a',
    marks: 1,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-1-40',
    ...baseMeta(10),
    category: 'one_mark',
    questionType: 'mcq',
    questionText: 'Which of these words starts with the "b" sound?',
    options: ['bee', 'cap', 'den', 'ear'],
    correctAnswer: 'bee',
    marks: 1,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-1-41',
    ...baseMeta(10),
    category: 'one_mark',
    questionType: 'complete_word',
    questionText: 'Complete the "c" word for a wooden wagon: _ A R T',
    correctAnswer: 'CART',
    marks: 1,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-1-42',
    ...baseMeta(10),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Which of these body-part words begins with the letter "e"?',
    options: ['ear', 'dog', 'boy', 'cap'],
    correctAnswer: 'ear',
    marks: 1,
    textbookPage: '13',
  },

  // Session 11: Odd One Out (p. 14)
  {
    id: 'tlh-qb-1-43',
    ...baseMeta(11),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Find the odd one out: bag, cap, balloon',
    options: ['cap', 'bag', 'balloon'],
    correctAnswer: 'cap',
    marks: 1,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-1-44',
    ...baseMeta(11),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Find the odd one out: apple, ant, clock',
    options: ['clock', 'apple', 'ant'],
    correctAnswer: 'clock',
    marks: 1,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-1-45',
    ...baseMeta(11),
    category: 'one_mark',
    questionType: 'identify',
    questionText: 'Find the odd one out: egg, dog, drum',
    options: ['egg', 'dog', 'drum'],
    correctAnswer: 'egg',
    marks: 1,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-1-46',
    ...baseMeta(11),
    category: 'one_mark',
    questionType: 'true_false',
    questionText: 'True or False: Both "bag" and "balloon" start with the letter "b".',
    options: ['True', 'False'],
    correctAnswer: 'True',
    marks: 1,
    textbookPage: '14',
  },

  // =========================================================================
  // C. 2 MARKS QUESTIONS (26 questions across ALL 11 sessions, marks: 2)
  // Every 2-mark question includes an explicit 1 + 1 marking scheme.
  // =========================================================================
  // Session 1: Two Little Hands (pp. 1–2)
  {
    id: 'tlh-qb-2-01',
    ...baseMeta(1),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write the two sight words taught in the poem "Two Little Hands" (hint: a number word and a 2-letter word).',
    correctAnswer: 'one, to',
    markingScheme: '1 mark for "one" + 1 mark for "to".',
    marks: 2,
    textbookPage: '2',
  },
  {
    id: 'tlh-qb-2-02',
    ...baseMeta(1),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Fill in the two blanks: "Hands to ________, legs to ________."',
    correctAnswer: 'clap, walk',
    markingScheme: '1 mark for "clap" + 1 mark for "walk".',
    marks: 2,
    textbookPage: '2',
  },
  {
    id: 'tlh-qb-2-03',
    ...baseMeta(1),
    category: 'two_marks',
    questionType: 'match_two',
    questionText: 'Match the two pairs from the poem:\n1. Nose        a) to talk\n2. Mouth       b) to smell',
    correctAnswer: '1 – b (Nose – to smell), 2 – a (Mouth – to talk)',
    markingScheme: '1 mark for matching Nose → to smell + 1 mark for matching Mouth → to talk.',
    marks: 2,
    textbookPage: '2',
  },

  // Session 2: Parts of the Body (p. 3)
  {
    id: 'tlh-qb-2-04',
    ...baseMeta(2),
    category: 'two_marks',
    questionType: 'identify_two',
    questionText: 'Name any two parts of the body you touch in the song "Head, shoulders, knees and toes".',
    correctAnswer: 'Any two from: head, shoulders, knees, toes, eyes, ears, mouth, nose.',
    markingScheme: '1 mark for first correct body part + 1 mark for second correct body part.',
    marks: 2,
    textbookPage: '3',
  },
  {
    id: 'tlh-qb-2-05',
    ...baseMeta(2),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Complete the song line: "And ________ and ________, and mouth and nose."',
    correctAnswer: 'eyes, ears',
    markingScheme: '1 mark for "eyes" + 1 mark for "ears".',
    marks: 2,
    textbookPage: '3',
  },

  // Session 3: Let Us Speak (pp. 4–5)
  {
    id: 'tlh-qb-2-06',
    ...baseMeta(3),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Fill in the blanks with "This is" or "These are":\n1. ________ my mouth.\n2. ________ my hands.',
    correctAnswer: '1. This is   2. These are',
    markingScheme: '1 mark for "This is" + 1 mark for "These are".',
    marks: 2,
    textbookPage: '5',
  },
  {
    id: 'tlh-qb-2-07',
    ...baseMeta(3),
    category: 'two_marks',
    questionType: 'short_sentence',
    questionText: 'Write two short action sentences starting with "I clap..." and "I look...".',
    correctAnswer: 'I clap with my hands. I look with my eyes.',
    markingScheme: '1 mark for "I clap with my hands." + 1 mark for "I look with my eyes."',
    marks: 2,
    textbookPage: '4',
  },

  // Session 4: Match the Parts of the Body (p. 6)
  {
    id: 'tlh-qb-2-08',
    ...baseMeta(4),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write the names of any two parts found on your face.',
    correctAnswer: 'Any two from: Eye, Ear, Nose, Cheek, Mouth, Tongue.',
    markingScheme: '1 mark for first correct face part + 1 mark for second correct face part.',
    marks: 2,
    textbookPage: '6',
  },
  {
    id: 'tlh-qb-2-09',
    ...baseMeta(4),
    category: 'two_marks',
    questionType: 'match_two',
    questionText: 'Match the two body part pairs:\n1. Hand        a) below the leg\n2. Foot        b) at the end of the arm',
    correctAnswer: '1 – b (Hand – at the end of the arm), 2 – a (Foot – below the leg)',
    markingScheme: '1 mark for Hand → end of arm + 1 mark for Foot → below leg.',
    marks: 2,
    textbookPage: '6',
  },

  // Session 5: Let Us Read (p. 7)
  {
    id: 'tlh-qb-2-10',
    ...baseMeta(5),
    category: 'two_marks',
    questionType: 'match_two',
    questionText: 'Match each sense part with its action:\n1. Ears        a) smell\n2. Nose        b) hear',
    correctAnswer: '1 – b (Ears – hear), 2 – a (Nose – smell)',
    markingScheme: '1 mark for Ears → hear + 1 mark for Nose → smell.',
    marks: 2,
    textbookPage: '7',
  },
  {
    id: 'tlh-qb-2-11',
    ...baseMeta(5),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Complete these two sentences:\n1. I eat with my ________.\n2. I feel with my ________.',
    correctAnswer: '1. mouth   2. skin',
    markingScheme: '1 mark for "mouth" + 1 mark for "skin".',
    marks: 2,
    textbookPage: '7',
  },

  // Session 6: My Hand (p. 8)
  {
    id: 'tlh-qb-2-12',
    ...baseMeta(6),
    category: 'two_marks',
    questionType: 'two_examples',
    questionText: 'Name any two things you can use to decorate your hand outline drawing.',
    correctAnswer: 'Any two from: colours, coloured paper bits, bindis.',
    markingScheme: '1 mark for first item + 1 mark for second item.',
    marks: 2,
    textbookPage: '8',
  },
  {
    id: 'tlh-qb-2-13',
    ...baseMeta(6),
    category: 'two_marks',
    questionType: 'order_steps',
    questionText: 'Put these two drawing steps in the right order:\n(a) Draw the outline of your hand.\n(b) Place your palm in the centre of the box.',
    correctAnswer: '1. (b) Place your palm in the centre of the box.   2. (a) Draw the outline of your hand.',
    markingScheme: '1 mark for Step 1 correct + 1 mark for Step 2 correct.',
    marks: 2,
    textbookPage: '8',
  },

  // Session 7: Washing Hands (p. 9)
  {
    id: 'tlh-qb-2-14',
    ...baseMeta(7),
    category: 'two_marks',
    questionType: 'order_steps',
    questionText: 'Number the first two steps of washing hands (1 and 2):\n[  ] Rub soap on your hands.\n[  ] Open the tap or pour water on your hands.',
    correctAnswer: '1. Open the tap or pour water on your hands.   2. Rub soap on your hands.',
    markingScheme: '1 mark for marking "Open the tap..." as 1 + 1 mark for marking "Rub soap..." as 2.',
    marks: 2,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-2-15',
    ...baseMeta(7),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write two things we need to wash our hands cleanly.',
    correctAnswer: 'water, soap',
    markingScheme: '1 mark for "water" + 1 mark for "soap".',
    marks: 2,
    textbookPage: '9',
  },
  {
    id: 'tlh-qb-2-16',
    ...baseMeta(7),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Fill in the two blanks:\n1. Wash between the ________.\n2. ________ your hands again.',
    correctAnswer: '1. fingers   2. Rinse',
    markingScheme: '1 mark for "fingers" + 1 mark for "Rinse".',
    marks: 2,
    textbookPage: '9',
  },

  // Session 8: Alphabet Song and Writing (p. 10)
  {
    id: 'tlh-qb-2-17',
    ...baseMeta(8),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write the small letters for "B" and "E".',
    correctAnswer: 'b, e',
    markingScheme: '1 mark for "b" + 1 mark for "e".',
    marks: 2,
    textbookPage: '10',
  },
  {
    id: 'tlh-qb-2-18',
    ...baseMeta(8),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'Complete the missing letters in the Alphabet Song:\n1. X Y Z, ________ on bread.\n2. We will learn the ________ B C.',
    correctAnswer: '1. Sugar   2. A',
    markingScheme: '1 mark for "Sugar" + 1 mark for "A".',
    marks: 2,
    textbookPage: '10',
  },

  // Session 9: Alphabet Phonics (pp. 11–12)
  {
    id: 'tlh-qb-2-19',
    ...baseMeta(9),
    category: 'two_marks',
    questionType: 'match_two',
    questionText: 'Match the two letters with their Phonics Song words:\n1. h        a) mango\n2. m        b) hut',
    correctAnswer: '1 – b (h – hut), 2 – a (m – mango)',
    markingScheme: '1 mark for h → hut + 1 mark for m → mango.',
    marks: 2,
    textbookPage: '11',
  },
  {
    id: 'tlh-qb-2-20',
    ...baseMeta(9),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write the Phonics Song picture word for "l" and "s".',
    correctAnswer: 'l – lion, s – sun',
    markingScheme: '1 mark for "lion" + 1 mark for "sun".',
    marks: 2,
    textbookPage: '11–12',
  },
  {
    id: 'tlh-qb-2-21',
    ...baseMeta(9),
    category: 'two_marks',
    questionType: 'two_words',
    questionText: 'Write the Phonics Song picture word for "p" and "z".',
    correctAnswer: 'p – parrot, z – zebra',
    markingScheme: '1 mark for "parrot" + 1 mark for "zebra".',
    marks: 2,
    textbookPage: '12',
  },

  // Session 10: Letter Sounds (p. 13)
  {
    id: 'tlh-qb-2-22',
    ...baseMeta(10),
    category: 'two_marks',
    questionType: 'two_examples',
    questionText: 'Write any two words starting with the letter "a" (such as a tool, an insect, or a body part).',
    correctAnswer: 'Any two from: axe, ant, arm.',
    markingScheme: '1 mark for first correct "a" word + 1 mark for second correct "a" word.',
    marks: 2,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-2-23',
    ...baseMeta(10),
    category: 'two_marks',
    questionType: 'two_examples',
    questionText: 'Write any two words starting with the letter "d" (such as a pet, a home, or part of a room).',
    correctAnswer: 'Any two from: den, door, dog.',
    markingScheme: '1 mark for first correct "d" word + 1 mark for second correct "d" word.',
    marks: 2,
    textbookPage: '13',
  },
  {
    id: 'tlh-qb-2-24',
    ...baseMeta(10),
    category: 'two_marks',
    questionType: 'identify_two',
    questionText: 'Write one word starting with "b" and one word starting with "e".',
    correctAnswer: 'b: bag / bee / boy;   e: egg / ear / elephant.',
    markingScheme: '1 mark for a correct "b" word + 1 mark for a correct "e" word.',
    marks: 2,
    textbookPage: '13',
  },

  // Session 11: Odd One Out (p. 14)
  {
    id: 'tlh-qb-2-25',
    ...baseMeta(11),
    category: 'two_marks',
    questionType: 'identify_two',
    questionText: 'Circle/write the odd one out from each row:\n1. bag, cap, balloon\n2. apple, ant, clock',
    correctAnswer: '1. cap   2. clock',
    markingScheme: '1 mark for "cap" + 1 mark for "clock".',
    marks: 2,
    textbookPage: '14',
  },
  {
    id: 'tlh-qb-2-26',
    ...baseMeta(11),
    category: 'two_marks',
    questionType: 'two_blanks',
    questionText: 'In row 3 (egg, dog, drum), complete both blanks:\n1. The odd one out is ________.\n2. The other two words start with the letter ________.',
    correctAnswer: '1. egg   2. d',
    markingScheme: '1 mark for "egg" + 1 mark for "d".',
    marks: 2,
    textbookPage: '14',
  },
];

/**
 * Helper to find valid (oneMarkCount, twoMarkCount) combinations that sum
 * exactly to targetMarks, respecting available question pool counts.
 */
export function suggestValidPaperCombinations(
  targetMarks: number,
  maxOneMark: number,
  maxTwoMark: number,
  currentOne: number,
  currentTwo: number
): Array<{ oneMark: number; twoMark: number }> {
  const results: Array<{ oneMark: number; twoMark: number; dist: number }> = [];
  if (targetMarks <= 0) return [];

  for (let two = 0; two <= maxTwoMark; two += 1) {
    const rem = targetMarks - two * 2;
    if (rem < 0) break;
    if (rem <= maxOneMark) {
      const dist = Math.abs(two - currentTwo) + Math.abs(rem - currentOne);
      results.push({ oneMark: rem, twoMark: two, dist });
    }
  }

  return results
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 3)
    .map(({ oneMark, twoMark }) => ({ oneMark, twoMark }));
}

/**
 * Generates a gentle, non-spoiling hint for any Class 1 Question Bank item.
 */
export function buildQuestionHint(q: Class1QBQuestion): string {
  const ans = (q.correctAnswer || '').trim();
  if (q.category === 'oral') {
    if (q.teacherGuidance?.trim()) return q.teacherGuidance.trim();
    return `Think about the "${q.sessionTitle}" song or activity, then say your answer slowly out loud!`;
  }
  if (q.questionType === 'true_false') {
    return 'Read every word carefully and think about what we learned in the poem or activity.';
  }
  if (q.questionType === 'match' || q.questionType === 'match_two') {
    return 'Read each word on the left first and connect it with the action or clue that fits best.';
  }
  if (q.questionType === 'order_steps') {
    return 'Think about what you MUST do first before the next step can happen.';
  }
  if (q.questionType === 'identify' && q.questionText.toLowerCase().includes('odd one out')) {
    return 'Say the FIRST sound of each word slowly. Two words share the same starting letter — pick the different one!';
  }
  if (q.questionType === 'complete_word' && ans) {
    return `Count the blank spaces carefully and sound out the word letter by letter (${ans.replace(/\s+/g, '').length} letters total).`;
  }
  if ((q.questionType === 'fill_blank' || q.questionType === 'one_word') && ans) {
    const first = ans.charAt(0);
    const words = ans.split(/\s+/).filter(Boolean).length;
    return words > 1
      ? `Starts with "${first}" (${words} words). Say the sentence out loud to hear what fits!`
      : `Starts with the letter "${first}" (${ans.length} letters). Say the sentence out loud!`;
  }
  if (q.options && q.options.length > 0) {
    return `Read all choices aloud and cross out the ones that do not belong to "${q.sessionTitle}".`;
  }
  if (q.category === 'two_marks') {
    if (q.markingScheme) {
      return `Remember to give 2 parts (1 + 1 marks): think carefully about "${q.sessionTitle}".`;
    }
    return `Write 2 simple words or parts related to "${q.sessionTitle}" to earn both stars!`;
  }
  return `Think about "${q.sessionTitle}" and say the answer aloud in your mind before typing.`;
}

