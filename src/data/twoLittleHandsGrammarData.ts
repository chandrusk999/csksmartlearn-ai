import imgTwoLittleHands from '../assets/images/c1_eng_two_little_hands_1797344655900.jpg';
import imgBodyPartsDiagram from '../assets/images/c1_eng_body_parts_diagram_1797425736247.jpg';
import imgHopJumpRhyme from '../assets/images/c1_eng_hop_jump_rhyme_1797425736392.jpg';
import imgSenseOrgans from '../assets/images/c1_eng_sense_organs_1797429750813.jpg';

export type GrammarQuestionType = 'mcq' | 'fill_blank' | 'word_order';

export interface GrammarWordCard {
  word: string;
  meaningKn: string;
  emoji: string;
}

export interface GrammarPairRow {
  one: string;
  oneKn: string;
  many: string;
  manyKn: string;
  emoji: string;
  oneEmoji?: string;
  manyEmoji?: string;
  oneCount?: number;
  manyCount?: number;
  oneDistance?: 'near' | 'far';
  manyDistance?: 'near' | 'far';
}

export interface GrammarExampleLine {
  en: string;
  kn: string;
  highlightWords: string[];
}

export interface GrammarUnderstandItem {
  highlight: string;
  kn: string;
  en: string;
}

export interface GrammarPracticeQuestion {
  id: string;
  type: GrammarQuestionType;
  promptEn: string;
  promptKn: string;
  emoji?: string;
  emojiCount?: number;
  distance?: 'near' | 'far';
  sentenceWithBlank?: string;
  options?: string[];
  wordsToOrder?: string[];
  correctAnswer: string;
  explanationKn: string;
  explanationEn: string;
}

export interface GrammarGalaxyTopic {
  id: string;
  order: number;
  titleEn: string;
  titleKn: string;
  learnEn: string;
  learnKn: string;
  imageUrl?: string;
  imageCaptionEn?: string;
  imageCaptionKn?: string;
  wordCards?: GrammarWordCard[];
  pairTable?: GrammarPairRow[];
  pairTableHeaders?: [string, string];
  examples: GrammarExampleLine[];
  understandPoints: GrammarUnderstandItem[];
  practice: GrammarPracticeQuestion[];
}

export const TWO_LITTLE_HANDS_GRAMMAR_TOPICS: GrammarGalaxyTopic[] = [
  // 1. NAMING WORDS
  {
    id: 'gg-naming-words',
    order: 1,
    titleEn: 'Naming Words',
    titleKn: 'ಹೆಸರು ಸೂಚಿಸುವ ಪದಗಳು (Naming Words)',
    learnEn:
      'Words that name a person, a thing, or a part of our body are called Naming Words.',
    learnKn:
      'ವ್ಯಕ್ತಿ, ವಸ್ತು ಅಥವಾ ದೇಹದ ಭಾಗಗಳಿಗೆ ಇರುವ ಹೆಸರುಗಳನ್ನು Naming Words ಎಂದು ಕರೆಯುತ್ತೇವೆ.',
    imageUrl: imgBodyPartsDiagram,
    imageCaptionEn: 'Parts of the Body from Two Little Hands',
    imageCaptionKn: 'ಪಾಠದಲ್ಲಿರುವ ದೇಹದ ಭಾಗಗಳ ಹೆಸರುಗಳು',
    wordCards: [
      { word: 'hand', meaningKn: 'ಕೈ', emoji: '✋' },
      { word: 'leg', meaningKn: 'ಕಾಲು', emoji: '🦵' },
      { word: 'head', meaningKn: 'ತಲೆ', emoji: '🙂' },
      { word: 'eye', meaningKn: 'ಕಣ್ಣು', emoji: '👁️' },
      { word: 'ear', meaningKn: 'ಕಿವಿ', emoji: '👂' },
      { word: 'nose', meaningKn: 'ಮೂಗು', emoji: '👃' },
      { word: 'mouth', meaningKn: 'ಬಾಯಿ', emoji: '👄' },
      { word: 'cheek', meaningKn: 'ಕೆನ್ನೆ', emoji: '😊' },
      { word: 'tongue', meaningKn: 'ನಾಲಿಗೆ', emoji: '👅' },
      { word: 'arm', meaningKn: 'ತೋಳು', emoji: '💪' },
      { word: 'foot', meaningKn: 'ಪಾದ', emoji: '🦶' },
    ],
    examples: [
      { en: 'hand, leg, head, eye, ear', kn: 'ಕೈ, ಕಾಲು, ತಲೆ, ಕಣ್ಣು, ಕಿವಿ', highlightWords: ['hand', 'leg', 'head', 'eye', 'ear'] },
      { en: 'nose, mouth, cheek, tongue, arm, foot', kn: 'ಮೂಗು, ಬಾಯಿ, ಕೆನ್ನೆ, ನಾಲಿಗೆ, ತೋಳು, ಪಾದ', highlightWords: ['nose', 'mouth', 'cheek', 'tongue', 'arm', 'foot'] },
    ],
    understandPoints: [
      { highlight: 'hand, leg, foot', kn: 'ಇವು ನಮ್ಮ ದೇಹದ ಭಾಗಗಳ ಹೆಸರುಗಳು. ಆದ್ದರಿಂದ ಇವು Naming Words.', en: 'These name parts of our body, so they are Naming Words.' },
      { highlight: 'eye, ear, nose, mouth', kn: 'ನೋಡಲು, ಕೇಳಲು, ವಾಸನೆ ನೋಡಲು ಮತ್ತು ತಿನ್ನಲು ಬಳಸುವ ದೇಹದ ಭಾಗಗಳ ಹೆಸರುಗಳು.', en: 'These are names of body parts we use every day.' },
    ],
    practice: [
      {
        id: 'nw-q1',
        type: 'mcq',
        emoji: '👃',
        promptEn: 'Look at the picture. Choose the correct Naming Word.',
        promptKn: 'ಚಿತ್ರ ನೋಡಿ ಸರಿಯಾದ ಹೆಸರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['nose', 'ear', 'hand', 'leg'],
        correctAnswer: 'nose',
        explanationKn: '👃 ಇದು ಮೂಗು. ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಇದನ್ನು nose ಎನ್ನುತ್ತೇವೆ.',
        explanationEn: 'This picture shows a nose.',
      },
      {
        id: 'nw-q2',
        type: 'mcq',
        emoji: '✋',
        promptEn: 'Choose the correct word for this picture.',
        promptKn: 'ಕೊಟ್ಟಿರುವ ಚಿತ್ರಕ್ಕೆ ಸರಿಯಾದ ಪದವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['foot', 'hand', 'cheek', 'head'],
        correctAnswer: 'hand',
        explanationKn: '✋ ಇದು ಕೈ. ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಇದನ್ನು hand ಎನ್ನುತ್ತೇವೆ.',
        explanationEn: 'This picture shows a hand.',
      },
      {
        id: 'nw-q3',
        type: 'mcq',
        emoji: '👂',
        promptEn: 'Look at the picture and pick the right Naming Word.',
        promptKn: 'ಚಿತ್ರ ನೋಡಿ ಸರಿಯಾದ ದೇಹದ ಭಾಗದ ಹೆಸರನ್ನು ಆರಿಸಿ.',
        options: ['mouth', 'tongue', 'ear', 'arm'],
        correctAnswer: 'ear',
        explanationKn: '👂 ಇದು ಕಿವಿ. ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಇದನ್ನು ear ಎನ್ನುತ್ತೇವೆ.',
        explanationEn: 'This picture shows an ear.',
      },
      {
        id: 'nw-q4',
        type: 'mcq',
        promptEn: 'Which one is a body part Naming Word from the lesson?',
        promptKn: 'ಪಾಠದಲ್ಲಿರುವ ದೇಹದ ಭಾಗದ ಹೆಸರನ್ನು (Naming Word) ಗುರುತಿಸಿ.',
        options: ['clap', 'cheek', 'tap', 'walk'],
        correctAnswer: 'cheek',
        explanationKn: 'cheek ಎಂದರೆ ಕೆನ್ನೆ — ಇದು ದೇಹದ ಭಾಗದ ಹೆಸರು. clap, tap, walk ಕ್ರಿಯೆಗಳು.',
        explanationEn: 'Cheek is a body part name. Clap, tap, and walk are actions.',
      },
      {
        id: 'nw-q5',
        type: 'mcq',
        emoji: '👅',
        promptEn: 'Choose the correct Naming Word for this body part.',
        promptKn: 'ಈ ಚಿತ್ರದಲ್ಲಿರುವ ದೇಹದ ಭಾಗದ ಹೆಸರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['tongue', 'eye', 'leg', 'nose'],
        correctAnswer: 'tongue',
        explanationKn: '👅 ಇದು ನಾಲಿಗೆ. ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ tongue ಎಂದು ಹೇಳುತ್ತೇವೆ.',
        explanationEn: 'This picture shows a tongue.',
      },
    ],
  },

  // 2. ACTION WORDS
  {
    id: 'gg-action-words',
    order: 2,
    titleEn: 'Action Words',
    titleKn: 'ಕ್ರಿಯಾಪದಗಳು (Action Words)',
    learnEn:
      'Words that tell us what we do (an action) are called Action Words.',
    learnKn:
      'ನಾವು ಮಾಡುವ ಕೆಲಸ ಅಥವಾ ಕ್ರಿಯೆಯನ್ನು ತಿಳಿಸುವ ಪದಗಳನ್ನು Action Words ಎಂದು ಕರೆಯುತ್ತೇವೆ.',
    imageUrl: imgHopJumpRhyme,
    imageCaptionEn: 'Actions we do with our body parts',
    imageCaptionKn: 'ನಮ್ಮ ದೇಹದ ಭಾಗಗಳಿಂದ ನಾವು ಮಾಡುವ ಕ್ರಿಯೆಗಳು',
    wordCards: [
      { word: 'clap', meaningKn: 'ಚಪ್ಪಾಳೆ ತಟ್ಟು', emoji: '👏' },
      { word: 'tap', meaningKn: 'ತಟ್ಟು / ಟ್ಯಾಪ್ ಮಾಡು', emoji: '🦶' },
      { word: 'look', meaningKn: 'ನೋಡು', emoji: '👀' },
      { word: 'walk', meaningKn: 'ನಡೆ', emoji: '🚶' },
      { word: 'hear', meaningKn: 'ಕೇಳು', emoji: '👂' },
      { word: 'smell', meaningKn: 'ವಾಸನೆ ನೋಡು', emoji: '👃' },
      { word: 'breathe', meaningKn: 'ಉಸಿರಾಡು', emoji: '🌬️' },
      { word: 'eat', meaningKn: 'ತಿನ್ನು', emoji: '🍽️' },
      { word: 'talk', meaningKn: 'ಮಾತನಾಡು', emoji: '🗣️' },
      { word: 'move', meaningKn: 'ಅಲ್ಲಾಡಿಸು', emoji: '🙋' },
      { word: 'see', meaningKn: 'ನೋಡು', emoji: '👁️' },
    ],
    examples: [
      { en: 'I clap with my hands.', kn: 'ನಾನು ನನ್ನ ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', highlightWords: ['clap'] },
      { en: 'I tap with my feet.', kn: 'ನಾನು ನನ್ನ ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇನೆ.', highlightWords: ['tap'] },
      { en: 'I look with my eyes.', kn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', highlightWords: ['look'] },
      { en: 'I walk with my legs.', kn: 'ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', highlightWords: ['walk'] },
    ],
    understandPoints: [
      { highlight: 'clap, tap, walk', kn: 'ಇವು ನಾವು ಕೈ ಮತ್ತು ಕಾಲುಗಳಿಂದ ಮಾಡುವ ಕೆಲಸಗಳು.', en: 'These are actions we do with our hands and legs.' },
      { highlight: 'look, hear, smell, eat', kn: 'ನಮ್ಮ ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು ಮತ್ತು ಬಾಯಿಯಿಂದ ಮಾಡುವ ಕ್ರಿಯೆಗಳು.', en: 'These tell what our sense organs do.' },
    ],
    practice: [
      {
        id: 'aw-q1',
        type: 'mcq',
        promptEn: 'Find the Action Word in this sentence: "I clap with my hands."',
        promptKn: '"I clap with my hands." ವಾಕ್ಯದಲ್ಲಿ Action Word ಗುರುತಿಸಿ.',
        options: ['I', 'clap', 'my', 'hands'],
        correctAnswer: 'clap',
        explanationKn: 'clap ಎಂದರೆ ಚಪ್ಪಾಳೆ ತಟ್ಟು. ಇದು ಒಂದು ಕೆಲಸ (Action Word).',
        explanationEn: 'Clap tells us the action we do.',
      },
      {
        id: 'aw-q2',
        type: 'fill_blank',
        promptEn: 'Choose the right Action Word to complete the sentence.',
        promptKn: 'ಕೊಟ್ಟಿರುವ ವಾಕ್ಯಕ್ಕೆ ಸರಿಯಾದ Action Word ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: 'I ____ with my eyes.',
        options: ['look', 'eat', 'walk', 'clap'],
        correctAnswer: 'look',
        explanationKn: 'ನಾವು ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇವೆ (look).',
        explanationEn: 'We look with our eyes.',
      },
      {
        id: 'aw-q3',
        type: 'fill_blank',
        promptEn: 'Pick the correct Action Word.',
        promptKn: 'ಸರಿಯಾದ ಕ್ರಿಯಾಪದವನ್ನು (Action Word) ಆರಿಸಿ.',
        sentenceWithBlank: 'I ____ with my legs.',
        options: ['smell', 'walk', 'eat', 'hear'],
        correctAnswer: 'walk',
        explanationKn: 'ನಾವು ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇವೆ (walk).',
        explanationEn: 'We walk with our legs.',
      },
      {
        id: 'aw-q4',
        type: 'mcq',
        promptEn: 'Find the Action Word in: "I tap with my feet."',
        promptKn: '"I tap with my feet." ವಾಕ್ಯದಲ್ಲಿರುವ Action Word ಯಾವುದು?',
        options: ['with', 'feet', 'tap', 'my'],
        correctAnswer: 'tap',
        explanationKn: 'tap ಎಂದರೆ ಪಾದ ತಟ್ಟುವುದು — ಇದು Action Word.',
        explanationEn: 'Tap is the action word in this sentence.',
      },
      {
        id: 'aw-q5',
        type: 'mcq',
        promptEn: 'Which word tells an action we do with our nose?',
        promptKn: 'ನಮ್ಮ ಮೂಗಿನಿಂದ ಮಾಡುವ ಕ್ರಿಯಾಪದ (Action Word) ಯಾವುದು?',
        options: ['nose', 'smell', 'eyes', 'head'],
        correctAnswer: 'smell',
        explanationKn: 'smell ಎಂದರೆ ವಾಸನೆ ನೋಡುವುದು. ಇದು Action Word.',
        explanationEn: 'We smell with our nose.',
      },
    ],
  },

  // 3. ONE AND MANY
  {
    id: 'gg-one-and-many',
    order: 3,
    titleEn: 'One and Many',
    titleKn: 'ಒಂದು ಮತ್ತು ಹಲವು (One and Many)',
    learnEn:
      'We say One when there is a single thing or body part. We say Many when there is more than one.',
    learnKn:
      'ಒಂದು ವಸ್ತು ಅಥವಾ ದೇಹದ ಭಾಗವನ್ನು One ಎಂದು, ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದಾಗ Many ಎಂದು ಹೇಳುತ್ತೇವೆ.',
    imageUrl: imgTwoLittleHands,
    imageCaptionEn: 'One hand — Two hands',
    imageCaptionKn: 'ಒಂದು (One) ಮತ್ತು ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು (Many)',
    pairTable: [
      { one: 'hand', oneKn: 'ಒಂದು ಕೈ', many: 'hands', manyKn: 'ಕೈಗಳು', emoji: '✋' },
      { one: 'leg', oneKn: 'ಒಂದು ಕಾಲು', many: 'legs', manyKn: 'ಕಾಲುಗಳು', emoji: '🦵' },
      { one: 'eye', oneKn: 'ಒಂದು ಕಣ್ಣು', many: 'eyes', manyKn: 'ಕಣ್ಣುಗಳು', emoji: '👁️' },
      { one: 'ear', oneKn: 'ಒಂದು ಕಿವಿ', many: 'ears', manyKn: 'ಕಿವಿಗಳು', emoji: '👂' },
      { one: 'shoulder', oneKn: 'ಒಂದು ಭುಜ', many: 'shoulders', manyKn: 'ಭುಜಗಳು', emoji: '🤷' },
      { one: 'knee', oneKn: 'ಒಂದು ಮಂಡಿ', many: 'knees', manyKn: 'ಮಂಡಿಗಳು', emoji: '🦵' },
      { one: 'toe', oneKn: 'ಒಂದು ಕಾಲಿನ ಬೆರಳು', many: 'toes', manyKn: 'ಕಾಲಿನ ಬೆರಳುಗಳು', emoji: '🦶' },
    ],
    examples: [
      { en: 'One hand → Two hands', kn: 'ಒಂದು ಕೈ → ಎರಡು ಕೈಗಳು', highlightWords: ['hand', 'hands'] },
      { en: 'One eye → Two eyes', kn: 'ಒಂದು ಕಣ್ಣು → ಎರಡು ಕಣ್ಣುಗಳು', highlightWords: ['eye', 'eyes'] },
      { en: 'One ear → Two ears', kn: 'ಒಂದು ಕಿವಿ → ಎರಡು ಕಿವಿಗಳು', highlightWords: ['ear', 'ears'] },
    ],
    understandPoints: [
      { highlight: 's', kn: 'ಪದದ ಕೊನೆಗೆ "s" ಸೇರಿಸಿದರೆ ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು (Many) ಆಗುತ್ತದೆ. ಉದಾ: hand → hands.', en: 'Adding "s" at the end makes it Many (e.g., hand → hands).' },
      { highlight: 'One vs Many', kn: 'ಒಂದು ಇದ್ದರೆ s ಇಲ್ಲ (leg). ಎರಡು ಅಥವಾ ಹೆಚ್ಚು ಇದ್ದರೆ s ಇದೆ (legs).', en: 'One has no "s" (leg). More than one has "s" (legs).' },
    ],
    practice: [
      {
        id: 'om-q1',
        type: 'mcq',
        emoji: '✋✋',
        promptEn: 'Choose the Many word for "hand".',
        promptKn: '"hand" ಪದಕ್ಕೆ ಹೊಂದುವ Many ಪದ ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['hand', 'hands', 'hande', 'hanes'],
        correctAnswer: 'hands',
        explanationKn: 'hand + s = hands (ಕೈಗಳು).',
        explanationEn: 'One hand, many hands.',
      },
      {
        id: 'om-q2',
        type: 'mcq',
        emoji: '👂👂',
        promptEn: 'Look at the two ears. Is this One or Many?',
        promptKn: 'ಚಿತ್ರದಲ್ಲಿ ಎರಡು ಕಿವಿಗಳಿವೆ. ಇದು One ಅಥವಾ Many?',
        options: ['One', 'Many'],
        correctAnswer: 'Many',
        explanationKn: 'ಎರಡು ಕಿವಿಗಳು ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು, ಆದ್ದರಿಂದ Many.',
        explanationEn: 'Two ears means more than one, so it is Many.',
      },
      {
        id: 'om-q3',
        type: 'fill_blank',
        promptEn: 'Fill in the blank with the right word.',
        promptKn: 'ಸರಿಯಾದ ಪದವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಖಾಲಿ ಜಾಗ ತುಂಬಿಸಿ.',
        sentenceWithBlank: 'Two little ____.',
        options: ['eye', 'eyes'],
        correctAnswer: 'eyes',
        explanationKn: 'Two ಎಂದರೆ ಎರಡು (Many), ಆದ್ದರಿಂದ eyes ಬರೆಯಬೇಕು.',
        explanationEn: 'Two is more than one, so we say eyes.',
      },
      {
        id: 'om-q4',
        type: 'mcq',
        promptEn: 'Choose the Many word for "shoulder".',
        promptKn: '"shoulder" ಪದಕ್ಕೆ ಹೊಂದುವ Many ಪದ ಯಾವುದು?',
        options: ['shoulder', 'shoulders'],
        correctAnswer: 'shoulders',
        explanationKn: 'shoulder + s = shoulders (ಭುಜಗಳು).',
        explanationEn: 'One shoulder, many shoulders.',
      },
      {
        id: 'om-q5',
        type: 'fill_blank',
        promptEn: 'Complete the sentence with the correct word.',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆರಿಸಿ ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'Two little ____ go tap, tap, tap.',
        options: ['leg', 'legs'],
        correctAnswer: 'legs',
        explanationKn: 'Two little legs (ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು).',
        explanationEn: 'Two means Many, so we choose legs.',
      },
    ],
  },

  // 4. THIS AND THESE
  {
    id: 'gg-this-and-these',
    order: 4,
    titleEn: 'This and These',
    titleKn: 'ಇದು ಮತ್ತು ಇವು (This and These)',
    learnEn:
      'We use "This" to ask or talk about one thing or body part. We use "These" for more than one.',
    learnKn:
      'ಒಂದು ವಸ್ತು ಅಥವಾ ದೇಹದ ಭಾಗದ ಬಗ್ಗೆ ಕೇಳುವಾಗ This ಬಳಸುತ್ತೇವೆ. ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದಾಗ These ಬಳಸುತ್ತೇವೆ.',
    imageUrl: imgBodyPartsDiagram,
    imageCaptionEn: 'This is my nose. These are my hands.',
    imageCaptionKn: 'ಒಂದಕ್ಕೆ This · ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚಿಗೆ These',
    examples: [
      { en: 'What is this?', kn: 'ಇದು ಏನು?', highlightWords: ['this'] },
      { en: 'This is my nose.', kn: 'ಇದು ನನ್ನ ಮೂಗು.', highlightWords: ['This'] },
      { en: 'What are these?', kn: 'ಇವು ಏನು?', highlightWords: ['these'] },
      { en: 'These are my shoulders.', kn: 'ಇವು ನನ್ನ ಭುಜಗಳು.', highlightWords: ['These'] },
      { en: 'These are my ears.', kn: 'ಇವು ನನ್ನ ಕಿವಿಗಳು.', highlightWords: ['These'] },
      { en: 'These are my hands.', kn: 'ಇವು ನನ್ನ ಕೈಗಳು.', highlightWords: ['These'] },
      { en: 'These are my legs.', kn: 'ಇವು ನನ್ನ ಕಾಲುಗಳು.', highlightWords: ['These'] },
    ],
    understandPoints: [
      { highlight: 'This', kn: 'ಒಂದೇ ಒಂದು ಭಾಗಕ್ಕೆ (nose) "This" ಬಳಸುತ್ತೇವೆ.', en: 'Use "This" for one body part like nose.' },
      { highlight: 'These', kn: 'ಎರಡು ಅಥವಾ ಹೆಚ್ಚು ಭಾಗಗಳಿಗೆ (hands, legs, ears, shoulders) "These" ಬಳಸುತ್ತೇವೆ.', en: 'Use "These" for two or more body parts.' },
    ],
    practice: [
      {
        id: 'tt-q1',
        type: 'fill_blank',
        emoji: '👃',
        promptEn: 'There is one nose. Choose "This" or "These".',
        promptKn: 'ಒಂದು ಮೂಗು ಇದೆ. This ಅಥವಾ These ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: '____ is my nose.',
        options: ['This', 'These'],
        correctAnswer: 'This',
        explanationKn: 'ಮೂಗು ಒಂದೇ ಇದೆ. ಆದ್ದರಿಂದ "This is my nose."',
        explanationEn: 'One nose uses This.',
      },
      {
        id: 'tt-q2',
        type: 'fill_blank',
        emoji: '✋✋',
        promptEn: 'There are two hands. Complete the sentence.',
        promptKn: 'ಎರಡು ಕೈಗಳಿವೆ. ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: '____ are my hands.',
        options: ['This', 'These'],
        correctAnswer: 'These',
        explanationKn: 'ಕೈಗಳು ಎರಡು ಇವೆ (Many). ಆದ್ದರಿಂದ "These are my hands."',
        explanationEn: 'Two hands use These.',
      },
      {
        id: 'tt-q3',
        type: 'mcq',
        emoji: '👂👂',
        promptEn: 'Pick the sentence that matches two ears.',
        promptKn: 'ಎರಡು ಕಿವಿಗಳ ಚಿತ್ರಕ್ಕೆ ಹೊಂದುವ ಸರಿಯಾದ ವಾಕ್ಯ ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['This is my ears.', 'These are my ears.'],
        correctAnswer: 'These are my ears.',
        explanationKn: 'ears ಎಂದರೆ ಎರಡು ಕಿವಿಗಳು. ಆದ್ದರಿಂದ "These are my ears." ಸರಿ.',
        explanationEn: 'For more than one ear, we say "These are my ears."',
      },
      {
        id: 'tt-q4',
        type: 'fill_blank',
        emoji: '🤷',
        promptEn: 'Choose the right word to complete the textbook line.',
        promptKn: 'ಪಠ್ಯಪುಸ್ತಕದ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಸರಿಯಾದ ಪದ ಆರಿಸಿ.',
        sentenceWithBlank: '____ are my shoulders.',
        options: ['This', 'These'],
        correctAnswer: 'These',
        explanationKn: 'shoulders (ಭುಜಗಳು) ಎರಡು ಇವೆ. ಆದ್ದರಿಂದ These.',
        explanationEn: 'Shoulders is Many, so we use These.',
      },
      {
        id: 'tt-q5',
        type: 'fill_blank',
        emoji: '🦵🦵',
        promptEn: 'Choose "This" or "These".',
        promptKn: 'This ಅಥವಾ These ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: '____ are my legs.',
        options: ['This', 'These'],
        correctAnswer: 'These',
        explanationKn: 'legs ಎಂದರೆ ಕಾಲುಗಳು (ಹೆಚ್ಚು). ಆದ್ದರಿಂದ These.',
        explanationEn: 'Two legs use These.',
      },
    ],
  },

  // 5. IS AND ARE
  {
    id: 'gg-is-and-are',
    order: 5,
    titleEn: 'Is and Are',
    titleKn: 'is ಮತ್ತು are ಬಳಕೆ',
    learnEn:
      'In our lesson, we use "is" when talking about one thing. We use "are" when talking about more than one.',
    learnKn:
      'ಪಾಠದಲ್ಲಿ ಒಂದರ ಬಗ್ಗೆ ಹೇಳುವಾಗ is ಬರುತ್ತದೆ. ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ಇದ್ದಾಗ are ಬರುತ್ತದೆ.',
    imageUrl: imgTwoLittleHands,
    imageCaptionEn: 'This is (one) · These are (many)',
    imageCaptionKn: 'ಒಂದಕ್ಕೆ is · ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚಿಗೆ are',
    examples: [
      { en: 'This is my nose.', kn: 'ಇದು ನನ್ನ ಮೂಗು.', highlightWords: ['is'] },
      { en: 'This is my mouth.', kn: 'ಇದು ನನ್ನ ಬಾಯಿ.', highlightWords: ['is'] },
      { en: 'These are my hands.', kn: 'ಇವು ನನ್ನ ಕೈಗಳು.', highlightWords: ['are'] },
      { en: 'These are my legs.', kn: 'ಇವು ನನ್ನ ಕಾಲುಗಳು.', highlightWords: ['are'] },
    ],
    understandPoints: [
      { highlight: 'is', kn: 'This ಜೊತೆ ಮತ್ತು ಒಂದು ದೇಹದ ಭಾಗ (nose, mouth) ಇದ್ದಾಗ "is" ಬಳಸಿ.', en: 'Use "is" with "This" for one part (nose, mouth).' },
      { highlight: 'are', kn: 'These ಜೊತೆ ಮತ್ತು ಹೆಚ್ಚು ದೇಹದ ಭಾಗಗಳು (hands, legs) ಇದ್ದಾಗ "are" ಬಳಸಿ.', en: 'Use "are" with "These" for more than one part (hands, legs).' },
    ],
    practice: [
      {
        id: 'ia-q1',
        type: 'fill_blank',
        emoji: '👃',
        promptEn: 'Choose "is" or "are".',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: 'This ___ my nose.',
        options: ['is', 'are'],
        correctAnswer: 'is',
        explanationKn: 'This ಮತ್ತು ಒಂದು ಮೂಗು (nose) ಇರುವುದರಿಂದ "is" ಬರುತ್ತದೆ.',
        explanationEn: 'One nose uses "is".',
      },
      {
        id: 'ia-q2',
        type: 'fill_blank',
        emoji: '✋✋',
        promptEn: 'Choose "is" or "are".',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: 'These ___ my hands.',
        options: ['is', 'are'],
        correctAnswer: 'are',
        explanationKn: 'These ಮತ್ತು ಎರಡು ಕೈಗಳು (hands) ಇರುವುದರಿಂದ "are" ಬರುತ್ತದೆ.',
        explanationEn: 'More than one hand uses "are".',
      },
      {
        id: 'ia-q3',
        type: 'fill_blank',
        emoji: '👄',
        promptEn: 'Choose "is" or "are".',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: 'This ___ my mouth.',
        options: ['is', 'are'],
        correctAnswer: 'is',
        explanationKn: 'ಬಾಯಿ ಒಂದೇ (mouth). ಆದ್ದರಿಂದ "This is my mouth."',
        explanationEn: 'One mouth uses "is".',
      },
      {
        id: 'ia-q4',
        type: 'fill_blank',
        emoji: '🦵🦵',
        promptEn: 'Choose "is" or "are".',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: 'These ___ my legs.',
        options: ['is', 'are'],
        correctAnswer: 'are',
        explanationKn: 'ಕಾಲುಗಳು ಎರಡು (legs). ಆದ್ದರಿಂದ "These are my legs."',
        explanationEn: 'Two legs use "are".',
      },
    ],
  },

  // 6. I AND MY
  {
    id: 'gg-i-and-my',
    order: 6,
    titleEn: 'I and My',
    titleKn: 'ನಾನು ಮತ್ತು ನನ್ನ (I and My)',
    learnEn:
      'We use "I" to talk about ourselves. We use "My" to talk about our body part or something that belongs to us.',
    learnKn:
      'ನಮ್ಮ ಬಗ್ಗೆ ಹೇಳುವಾಗ I ಬಳಸುತ್ತೇವೆ. ನಮ್ಮ ದೇಹದ ಭಾಗ ಅಥವಾ ನಮಗೆ ಸೇರಿದ ವಸ್ತುವಿನ ಬಗ್ಗೆ ಹೇಳುವಾಗ My ಬಳಸುತ್ತೇವೆ.',
    imageUrl: imgHopJumpRhyme,
    imageCaptionEn: 'I clap with my hands.',
    imageCaptionKn: 'I = ನಾನು · my = ನನ್ನ',
    examples: [
      { en: 'I clap with my hands.', kn: 'ನಾನು ನನ್ನ ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', highlightWords: ['I', 'my'] },
      { en: 'I tap with my feet.', kn: 'ನಾನು ನನ್ನ ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇನೆ.', highlightWords: ['I', 'my'] },
      { en: 'I look with my eyes.', kn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', highlightWords: ['I', 'my'] },
      { en: 'I walk with my legs.', kn: 'ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', highlightWords: ['I', 'my'] },
      { en: 'My hand.', kn: 'ನನ್ನ ಕೈ.', highlightWords: ['My'] },
    ],
    understandPoints: [
      { highlight: 'I', kn: 'ವಾಕ್ಯದ ಆರಂಭದಲ್ಲಿ ಕೆಲಸ ಮಾಡುವವರು "ನಾನು" ಎಂದು ಹೇಳಲು I ಬಳಸುತ್ತೇವೆ.', en: 'Use "I" when telling what you do.' },
      { highlight: 'my', kn: 'ನನ್ನ ಕೈ, ನನ್ನ ಕಣ್ಣು, ನನ್ನ ಕಾಲು ಎಂದು ಹೇಳಲು my ಬಳಸುತ್ತೇವೆ.', en: 'Use "my" before a body part that belongs to you.' },
    ],
    practice: [
      {
        id: 'im-q1',
        type: 'fill_blank',
        promptEn: 'Choose "I" or "My" to start the sentence.',
        promptKn: 'I ಅಥವಾ My ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: '___ clap with my hands.',
        options: ['I', 'My'],
        correctAnswer: 'I',
        explanationKn: 'ನಾನು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ — ಆದ್ದರಿಂದ ಆರಂಭದಲ್ಲಿ "I" ಬರುತ್ತದೆ.',
        explanationEn: 'We say "I" before an action like clap.',
      },
      {
        id: 'im-q2',
        type: 'fill_blank',
        promptEn: 'Choose "I" or "my" to complete the sentence.',
        promptKn: 'ಪಠ್ಯಪುಸ್ತಕದ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'I walk with ___ legs.',
        options: ['I', 'my'],
        correctAnswer: 'my',
        explanationKn: 'ನನ್ನ ಕಾಲುಗಳು (my legs). ಆದ್ದರಿಂದ "my" ಸರಿ.',
        explanationEn: 'We use "my" before legs.',
      },
      {
        id: 'im-q3',
        type: 'fill_blank',
        emoji: '✋',
        promptEn: 'Choose "I" or "My".',
        promptKn: 'I ಅಥವಾ My ಆಯ್ಕೆ ಮಾಡಿ.',
        sentenceWithBlank: '___ hand.',
        options: ['I', 'My'],
        correctAnswer: 'My',
        explanationKn: 'ನನ್ನ ಕೈ ಎಂದು ಹೇಳಲು "My hand." ಬಳಸುತ್ತೇವೆ.',
        explanationEn: 'We say "My hand." for a body part belonging to us.',
      },
      {
        id: 'im-q4',
        type: 'mcq',
        promptEn: 'Choose the correct textbook sentence.',
        promptKn: 'ಸರಿಯಾದ ಪದವಿರುವ ವಾಕ್ಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['My look with I eyes.', 'I look with my eyes.'],
        correctAnswer: 'I look with my eyes.',
        explanationKn: 'ನಾನು (I) ನನ್ನ (my) ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.',
        explanationEn: '"I look with my eyes." is the right order.',
      },
    ],
  },

  // 7. WITH
  {
    id: 'gg-with',
    order: 7,
    titleEn: 'With',
    titleKn: 'With (ಜೊತೆ / ಇಂದ)',
    learnEn:
      'In this lesson, "with" joins an action and the body part we use to do it.',
    learnKn:
      'ಪಾಠದಲ್ಲಿ With ಪದವನ್ನು ಒಂದು ಕ್ರಿಯೆ ಮತ್ತು ಅದನ್ನು ಮಾಡಲು ಬಳಸುವ ದೇಹದ ಭಾಗವನ್ನು ಸಂಪರ್ಕಿಸಲು ಬಳಸಲಾಗಿದೆ.',
    imageUrl: imgSenseOrgans,
    imageCaptionEn: 'Action + with + my body part',
    imageCaptionKn: 'ಕ್ರಿಯೆ + with + ದೇಹದ ಭಾಗ',
    examples: [
      { en: 'I clap with my hands.', kn: 'ನಾನು ನನ್ನ ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', highlightWords: ['with'] },
      { en: 'I tap with my feet.', kn: 'ನಾನು ನನ್ನ ಪಾದಗಳಿಂದ ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇನೆ.', highlightWords: ['with'] },
      { en: 'I look with my eyes.', kn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', highlightWords: ['with'] },
      { en: 'I walk with my legs.', kn: 'ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', highlightWords: ['with'] },
    ],
    understandPoints: [
      { highlight: 'with', kn: 'clap (ಕ್ರಿಯೆ) ಮತ್ತು my hands (ದೇಹದ ಭಾಗ) ನಡುವೆ with ಬರುತ್ತದೆ.', en: '"with" connects clap and my hands.' },
      { highlight: 'Action + with + Part', kn: 'ಉದಾ: I walk with my legs (ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ).', en: 'Pattern: I + action + with + my body part.' },
    ],
    practice: [
      {
        id: 'w-q1',
        type: 'fill_blank',
        promptEn: 'Fill in the missing word in the sentence.',
        promptKn: 'ವಾಕ್ಯದಲ್ಲಿ ಖಾಲಿ ಇರುವ ಪದವನ್ನು ತುಂಬಿ.',
        sentenceWithBlank: 'I clap ____ my hands.',
        options: ['with', 'is', 'are'],
        correctAnswer: 'with',
        explanationKn: 'ಕ್ರಿಯೆ ಮತ್ತು ಕೈಗಳನ್ನು ಜೋಡಿಸಲು "with" ಬಳಸುತ್ತೇವೆ.',
        explanationEn: 'We say "I clap with my hands."',
      },
      {
        id: 'w-q2',
        type: 'fill_blank',
        promptEn: 'Match the action with the right body part.',
        promptKn: 'ಸರಿಯಾದ ಕ್ರಿಯೆ ಮತ್ತು ದೇಹದ ಭಾಗ ಜೋಡಿಸಿ.',
        sentenceWithBlank: 'I tap with my ____.',
        options: ['feet', 'nose', 'eyes'],
        correctAnswer: 'feet',
        explanationKn: 'ನಾವು ಪಾದಗಳಿಂದ (feet) ಟ್ಯಾಪ್ ಮಾಡುತ್ತೇವೆ.',
        explanationEn: 'We tap with our feet.',
      },
      {
        id: 'w-q3',
        type: 'fill_blank',
        promptEn: 'Complete the textbook sentence.',
        promptKn: 'ಪಠ್ಯಪುಸ್ತಕದ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'I look with my ____.',
        options: ['ears', 'eyes', 'legs'],
        correctAnswer: 'eyes',
        explanationKn: 'ನಾವು ಕಣ್ಣುಗಳಿಂದ (eyes) ನೋಡುತ್ತೇವೆ.',
        explanationEn: 'We look with our eyes.',
      },
      {
        id: 'w-q4',
        type: 'fill_blank',
        promptEn: 'Complete the sentence.',
        promptKn: 'ಖಾಲಿ ಜಾಗಕ್ಕೆ ಸರಿಯಾದ ಪದ ಆರಿಸಿ.',
        sentenceWithBlank: 'I walk ____ my legs.',
        options: ['with', 'my', 'this'],
        correctAnswer: 'with',
        explanationKn: 'I walk with my legs. (ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.)',
        explanationEn: '"with" joins walk and my legs.',
      },
    ],
  },

  // 8. DESCRIBING WORDS
  {
    id: 'gg-describing-words',
    order: 8,
    titleEn: 'Describing Words',
    titleKn: 'ವರ್ಣನಾ ಪದಗಳು (Describing Words)',
    learnEn:
      'Words that tell us more about a person, thing, or body part are called Describing Words.',
    learnKn:
      'ಒಂದು ವಸ್ತು ಅಥವಾ ವ್ಯಕ್ತಿಯ ಗುಣಲಕ್ಷಣವನ್ನು ವಿವರಿಸುವ ಪದಗಳನ್ನು Describing Words ಎಂದು ಕರೆಯುತ್ತೇವೆ.',
    imageUrl: imgTwoLittleHands,
    imageCaptionEn: 'Two little hands · Eyes are open wide',
    imageCaptionKn: 'ಪುಟ್ಟ (little) · ತೆರೆದ (open) · ಅಗಲವಾಗಿ (wide)',
    wordCards: [
      { word: 'little', meaningKn: 'ಪುಟ್ಟ / ಚಿಕ್ಕದು', emoji: '🤏' },
      { word: 'open', meaningKn: 'ತೆರೆದಿರುವ', emoji: '👁️' },
      { word: 'wide', meaningKn: 'ಅಗಲವಾಗಿ', emoji: '👀' },
    ],
    examples: [
      { en: 'Two little hands.', kn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು.', highlightWords: ['little'] },
      { en: 'Two little legs.', kn: 'ಎರಡು ಪುಟ್ಟ ಕಾಲುಗಳು.', highlightWords: ['little'] },
      { en: 'Two little eyes.', kn: 'ಎರಡು ಪುಟ್ಟ ಕಣ್ಣುಗಳು.', highlightWords: ['little'] },
      { en: 'Eyes are open wide.', kn: 'ಕಣ್ಣುಗಳು ಅಗಲವಾಗಿ ತೆರೆದಿವೆ.', highlightWords: ['open', 'wide'] },
    ],
    understandPoints: [
      { highlight: 'little', kn: 'ಕೈ, ಕಾಲು, ಕಣ್ಣು ಹೇಗಿವೆ? ಪುಟ್ಟದಾಗಿವೆ (little).', en: '"little" describes the hands, legs, and eyes.' },
      { highlight: 'open wide', kn: 'ಕಣ್ಣುಗಳು ಹೇಗೆ ತೆರೆದಿವೆ? ಅಗಲವಾಗಿ ತೆರೆದಿವೆ (open wide).', en: '"open" and "wide" describe how the eyes look.' },
    ],
    practice: [
      {
        id: 'dw-q1',
        type: 'mcq',
        promptEn: 'Find the Describing Word in: "Two little hands."',
        promptKn: '"Two little hands." ವಾಕ್ಯದಲ್ಲಿರುವ Describing Word ಗುರುತಿಸಿ.',
        options: ['hands', 'little'],
        correctAnswer: 'little',
        explanationKn: 'little ಎಂದರೆ ಪುಟ್ಟ. ಇದು ಕೈಗಳ ಬಗ್ಗೆ ವಿವರಿಸುತ್ತದೆ.',
        explanationEn: 'Little describes the hands.',
      },
      {
        id: 'dw-q2',
        type: 'fill_blank',
        promptEn: 'Choose the right Describing Word to complete the line.',
        promptKn: 'ಸರಿಯಾದ ಪದ ಆಯ್ಕೆ ಮಾಡಿ ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'Two ____ eyes.',
        options: ['little', 'clap', 'tap'],
        correctAnswer: 'little',
        explanationKn: 'Two little eyes (ಎರಡು ಪುಟ್ಟ ಕಣ್ಣುಗಳು).',
        explanationEn: '"little" describes the eyes.',
      },
      {
        id: 'dw-q3',
        type: 'fill_blank',
        promptEn: 'Complete the textbook line.',
        promptKn: 'ಪಠ್ಯಪುಸ್ತಕದ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'Eyes are open ____.',
        options: ['wide', 'walk', 'eat'],
        correctAnswer: 'wide',
        explanationKn: 'Eyes are open wide (ಕಣ್ಣುಗಳು ಅಗಲವಾಗಿ ತೆರೆದಿವೆ).',
        explanationEn: 'Wide tells how open the eyes are.',
      },
      {
        id: 'dw-q4',
        type: 'mcq',
        promptEn: 'Find the Describing Word in: "Two little legs."',
        promptKn: '"Two little legs." ವಾಕ್ಯದಲ್ಲಿ Describing Word ಯಾವುದು?',
        options: ['legs', 'little'],
        correctAnswer: 'little',
        explanationKn: 'little ಎಂದರೆ ಪುಟ್ಟ — ಇದು ಕಾಲುಗಳನ್ನು ವಿವರಿಸುತ್ತದೆ.',
        explanationEn: 'Little describes the legs.',
      },
    ],
  },

  // 9. SENTENCE FORMATION
  {
    id: 'gg-sentence-formation',
    order: 9,
    titleEn: 'Sentence Formation',
    titleKn: 'ವಾಕ್ಯ ರಚನೆ (Sentence Formation)',
    learnEn:
      'When we put words in the right order, we get a clear, meaningful sentence.',
    learnKn:
      'ಪದಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿದಾಗ ಅರ್ಥಪೂರ್ಣ ವಾಕ್ಯ ಸಿಗುತ್ತದೆ.',
    imageUrl: imgSenseOrgans,
    imageCaptionEn: 'Put the words in the right order',
    imageCaptionKn: 'ಪದಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿ ವಾಕ್ಯ ಮಾಡಿ',
    examples: [
      { en: 'I clap with my hands.', kn: 'ನಾನು ನನ್ನ ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತೇನೆ.', highlightWords: ['I', 'clap', 'with', 'my', 'hands.'] },
      { en: 'I walk with my legs.', kn: 'ನಾನು ನನ್ನ ಕಾಲುಗಳಿಂದ ನಡೆಯುತ್ತೇನೆ.', highlightWords: ['I', 'walk', 'with', 'my', 'legs.'] },
      { en: 'This is my nose.', kn: 'ಇದು ನನ್ನ ಮೂಗು.', highlightWords: ['This', 'is', 'my', 'nose.'] },
      { en: 'These are my hands.', kn: 'ಇವು ನನ್ನ ಕೈಗಳು.', highlightWords: ['These', 'are', 'my', 'hands.'] },
    ],
    understandPoints: [
      { highlight: 'I + Action + with + my + Part', kn: 'ಮೊದಲು I, ನಂತರ ಕ್ರಿಯೆ, ನಂತರ with my, ಕೊನೆಗೆ ದೇಹದ ಭಾಗ.', en: 'Start with I, then the action, then "with my", and the body part.' },
      { highlight: 'This is / These are', kn: 'ಒಂದು ಭಾಗಕ್ಕೆ "This is my...". ಹೆಚ್ಚು ಭಾಗಗಳಿಗೆ "These are my...".', en: 'Use "This is my..." for one, and "These are my..." for many.' },
    ],
    practice: [
      {
        id: 'sf-q1',
        type: 'word_order',
        promptEn: 'Tap the words in the right order to make a sentence.',
        promptKn: 'ಕೊಟ್ಟಿರುವ ಪದಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿ.',
        wordsToOrder: ['my', 'This', 'nose.', 'is'],
        correctAnswer: 'This is my nose.',
        explanationKn: 'ಸರಿಯಾದ ಕ್ರಮ: This is my nose. (ಇದು ನನ್ನ ಮೂಗು.)',
        explanationEn: 'The right order is: This is my nose.',
      },
      {
        id: 'sf-q2',
        type: 'word_order',
        promptEn: 'Arrange the words to make a sentence from the lesson.',
        promptKn: 'ಪದಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿ ವಾಕ್ಯ ರಚಿಸಿ.',
        wordsToOrder: ['hands.', 'with', 'I', 'my', 'clap'],
        correctAnswer: 'I clap with my hands.',
        explanationKn: 'ಸರಿಯಾದ ಕ್ರಮ: I clap with my hands.',
        explanationEn: 'The right order is: I clap with my hands.',
      },
      {
        id: 'sf-q3',
        type: 'mcq',
        promptEn: 'Choose the correct sentence.',
        promptKn: 'ಸರಿಯಾದ ವಾಕ್ಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        options: ['Legs my walk I with.', 'I walk with my legs.'],
        correctAnswer: 'I walk with my legs.',
        explanationKn: '"I walk with my legs." ಸರಿಯಾದ ಅರ್ಥಪೂರ್ಣ ವಾಕ್ಯ.',
        explanationEn: '"I walk with my legs." is in the right order.',
      },
      {
        id: 'sf-q4',
        type: 'fill_blank',
        promptEn: 'Complete the unfinished sentence.',
        promptKn: 'ಅಪೂರ್ಣ ವಾಕ್ಯವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        sentenceWithBlank: 'These are my ____.',
        options: ['hands.', 'nose.', 'mouth.'],
        correctAnswer: 'hands.',
        explanationKn: 'These are (ಹೆಚ್ಚು) ಜೊತೆ hands ಬರುತ್ತದೆ.',
        explanationEn: '"These are" goes with many — hands.',
      },
    ],
  },
];

export const TWO_LITTLE_HANDS_GRAMMAR_IDS = TWO_LITTLE_HANDS_GRAMMAR_TOPICS.map((t) => t.id);
