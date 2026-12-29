import imgTwoLittleHands from '../assets/images/c1_eng_two_little_hands_1797344655900.jpg';
import imgSenseOrgans from '../assets/images/c1_eng_sense_organs_1797429750813.jpg';
import imgBodyPartsDiagram from '../assets/images/c1_eng_body_parts_diagram_1797425736247.jpg';
import imgHopJumpRhyme from '../assets/images/c1_eng_hop_jump_rhyme_1797425736392.jpg';
import imgGreetingsMorning from '../assets/images/c1_eng_greetings_morning_1797344658434.jpg';
import imgAnandiPainting from '../assets/images/c1_eng_anandi_painting_1797492132246.jpg';
import imgWashingHands from '../assets/images/c1_eng_washing_hands_1797425736971.jpg';
import imgAlphabetAf from '../assets/images/c1_eng_alphabet_af_1797425735366.jpg';
import imgCapS5AaLlWords from '../assets/images/cap_s5_aa_ll_words_1798359471588.jpg';
import imgCapS5MmZzWords from '../assets/images/cap_s5_mm_zz_words_1798359471787.jpg';
import imgTlhS10SoundsAe from '../assets/images/tlh_s10_sounds_ae_1798359472414.jpg';
import imgPictureTime from '../assets/images/c1_eng_picture_time_1797426819167.jpg';
import imgTlhLegs from '../assets/images/tlh_bb_legs_1798022453929.jpg';
import imgTlhEyes from '../assets/images/tlh_bb_eyes_1798022463560.jpg';
import imgTlhHead from '../assets/images/tlh_bb_head_1798022455666.jpg';
import imgTlhEars from '../assets/images/tlh_bb_ears_1798022455381.jpg';
import imgTlhNose from '../assets/images/tlh_bb_nose_1798022455726.jpg';
import imgTlhMouth from '../assets/images/tlh_bb_mouth_1798022461557.jpg';
import imgTlhClapWalk from '../assets/images/tlh_bb_clap_walk_1798023319005.jpg';
import imgTlhSmellTalk from '../assets/images/tlh_bb_smell_talk_1798023319460.jpg';
import imgTlhHeadSee from '../assets/images/tlh_bb_head_see_1798023320586.jpg';
import imgTlhBelongsMe from '../assets/images/tlh_bb_belongs_me_1798023321363.jpg';
import imgTlhS2Shoulders from '../assets/images/tlh_s2_shoulders_knees_toes_1798024165194.jpg';
import imgTlhS3ThisThese from '../assets/images/tlh_s3_this_is_these_are_1798024165703.jpg';
import imgTlhS5SkinFeel from '../assets/images/tlh_s5_skin_feel_1798024165631.jpg';
import imgTlhS6HandOutline from '../assets/images/tlh_s6_hand_outline_1798024165926.jpg';
import imgTlhS7WashBubbles from '../assets/images/tlh_s7_wash_bubbles_1798024166527.jpg';
import imgTlhS11OddOne from '../assets/images/tlh_s11_odd_one_sounds_1798024165939.jpg';

export const TLH_TEXTBOOK_PDF_URL = '/assets/aistudio/aemr101__2__e980949c.pdf';

export interface TlhTeachingStep {
  id: string;
  stepNumber: number;
  label: string;
  teacherInstructionKn: string;
  explainScriptEn?: string;
  englishContent: string;
  action: string;
  expectedResponse: string;
  audioText: string;
  isSupplementary?: boolean;
  emoji?: string;
}

export interface TlhBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn?: string;
  pdfPage?: number;
  imageUrl?: string;
  emoji?: string;
  isOriginalPdf: boolean;
}

export type TlhCheckFormat =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'yes_no'
  | 'oral_action'
  | 'odd_one'
  | 'match_pairs';

export interface TlhCheckQuestion {
  id: string;
  format: TlhCheckFormat;
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  teacherExplanation: string;
  teacherNoteKn?: string;
  hint?: string;
  emoji?: string;
  imageUrl?: string;
  imageAlt?: string;
  wordBank?: string[];
  matchPairs?: Array<{ left: string; right: string }>;
}

export interface TlhWarmUp {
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

export interface TlhSceneData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  pdfPages: number[];
  coverImage: string;
  accentColor: string;
  warmUp: TlhWarmUp;
  objectives: string[];
  keyWords: string[];
  sightWords?: string[];
  importantSentences: string[];
  teachingSteps: TlhTeachingStep[];
  bigBookSlides: TlhBigBookSlide[];
  listenItems: Array<{ label: string; text: string; note?: string }>;
  checkQuestions: TlhCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
  activityKind:
    | 'song_actions'
    | 'body_explorer'
    | 'pair_speak'
    | 'match_11_parts'
    | 'sense_read_along'
    | 'hand_canvas'
    | 'wash_sequence'
    | 'alphabet_af'
    | 'phonics_az'
    | 'letter_sounds_ae'
    | 'odd_one_out';
}

export const BODY_PART_MATCH_ITEMS = [
  { word: 'Head', clue: 'On top of your body', emoji: '🙂', kn: 'ತಲೆ' },
  { word: 'Nose', clue: 'Helps you smell flowers', emoji: '👃', kn: 'ಮೂಗು' },
  { word: 'Eye', clue: 'Helps you see clearly', emoji: '👁️', kn: 'ಕಣ್ಣು' },
  { word: 'Ear', clue: 'Helps you hear sounds', emoji: '👂', kn: 'ಕಿವಿ' },
  { word: 'Cheek', clue: 'Soft side of your face', emoji: '😊', kn: 'ಕೆನ್ನೆ' },
  { word: 'Hand', clue: 'Helps you clap and write', emoji: '✋', kn: 'ಕೈ' },
  { word: 'Tongue', clue: 'Helps you taste food', emoji: '👅', kn: 'ನಾಲಿಗೆ' },
  { word: 'Arm', clue: 'Between shoulder and hand', emoji: '💪', kn: 'ತೋಳು' },
  { word: 'Mouth', clue: 'Helps you eat and talk', emoji: '👄', kn: 'ಬಾಯಿ' },
  { word: 'Foot', clue: 'At the bottom of your leg', emoji: '🦶', kn: 'ಪಾದ' },
  { word: 'Leg', clue: 'Helps you walk and run', emoji: '🦵', kn: 'ಕಾಲು' },
];

export interface BodyPartPage6Hotspot {
  word: string;
  kn: string;
  emoji: string;
  clue: string;
  side: 'left' | 'right';
  /** Percentage center X on Page 6 PDF canvas */
  cx: number;
  /** Percentage center Y on Page 6 PDF canvas */
  cy: number;
}

/** Exact coordinates matching the 11 circular picture icons on Mridang Page 6 PDF */
export const BODY_PART_PAGE6_HOTSPOTS: BodyPartPage6Hotspot[] = [
  // Left column (top to bottom)
  { word: 'Hand', kn: 'ಕೈ', emoji: '✋', clue: 'Helps you clap and write', side: 'left', cx: 19, cy: 21.3 },
  { word: 'Eye', kn: 'ಕಣ್ಣು', emoji: '👁️', clue: 'Helps you see clearly', side: 'left', cx: 19, cy: 31.3 },
  { word: 'Arm', kn: 'ತೋಳು', emoji: '💪', clue: 'Between shoulder and hand', side: 'left', cx: 19, cy: 41.3 },
  { word: 'Head', kn: 'ತಲೆ', emoji: '🙂', clue: 'On top of your body', side: 'left', cx: 19, cy: 51.3 },
  { word: 'Leg', kn: 'ಕಾಲು', emoji: '🦵', clue: 'Helps you walk and run', side: 'left', cx: 19, cy: 61.3 },
  { word: 'Tongue', kn: 'ನಾಲಿಗೆ', emoji: '👅', clue: 'Helps you taste food', side: 'left', cx: 19, cy: 71.3 },
  // Right column (top to bottom)
  { word: 'Ear', kn: 'ಕಿವಿ', emoji: '👂', clue: 'Helps you hear sounds', side: 'right', cx: 81, cy: 21.5 },
  { word: 'Nose', kn: 'ಮೂಗು', emoji: '👃', clue: 'Helps you smell flowers', side: 'right', cx: 81, cy: 33.8 },
  { word: 'Foot', kn: 'ಪಾದ', emoji: '🦶', clue: 'At the bottom of your leg', side: 'right', cx: 81, cy: 46.2 },
  { word: 'Cheek', kn: 'ಕೆನ್ನೆ', emoji: '😊', clue: 'Soft side of your face', side: 'right', cx: 81, cy: 58.6 },
  { word: 'Mouth', kn: 'ಬಾಯಿ', emoji: '👄', clue: 'Helps you eat and talk', side: 'right', cx: 81, cy: 70.6 },
];

export const SENSE_ORGAN_CARDS = [
  { word: 'Eyes', sentence: 'I see with my eyes.', action: 'Blink your eyes gently!', kn: 'ನಾನು ನನ್ನ ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇನೆ.', emoji: '👀', color: '#E0F2FE' },
  { word: 'Ears', sentence: 'I hear with my ears.', action: 'Cup your hands behind your ears.', kn: 'ನಾನು ನನ್ನ ಕಿವಿಗಳಿಂದ ಕೇಳುತ್ತೇನೆ.', emoji: '👂', color: '#FEF3C7' },
  { word: 'Nose', sentence: 'I smell with my nose.', action: 'Take a deep breath in!', kn: 'ನಾನು ನನ್ನ ಮೂಗಿನಿಂದ ವಾಸನೆ ನೋಡುತ್ತೇನೆ.', emoji: '👃', color: '#DCFCE7' },
  { word: 'Mouth', sentence: 'I eat with my mouth.', action: 'Pretend to eat an apple.', kn: 'ನಾನು ನನ್ನ ಬಾಯಿಯಿಂದ ತಿನ್ನುತ್ತೇನೆ.', emoji: '👄', color: '#FCE7F3' },
  { word: 'Skin', sentence: 'I feel with my skin.', action: 'Gently touch your arm.', kn: 'ನಾನು ನನ್ನ ಚರ್ಮದಿಂದ ಸ್ಪರ್ಶ ಅನುಭವಿಸುತ್ತೇನೆ.', emoji: '🤲', color: '#EDE9FE' },
];

export const WASHING_HANDS_STEPS = [
  { id: 'wash-1', correctOrder: 1, text: 'Open the tap or pour water on your hands.', kn: 'ನಲ್ಲಿ ತೆರೆಯಿರಿ ಅಥವಾ ಕೈಗಳ ಮೇಲೆ ನೀರು ಹಾಕಿ.', emoji: '🚰' },
  { id: 'wash-2', correctOrder: 2, text: 'Rub soap on your hands.', kn: 'ನಿಮ್ಮ ಕೈಗಳಿಗೆ ಸಾಬೂನು ಹಚ್ಚಿ ಉಜ್ಜಿ.', emoji: '🧼' },
  { id: 'wash-3', correctOrder: 3, text: 'Wash between the fingers.', kn: 'ಬೆರಳುಗಳ ನಡುವೆ ಚೆನ್ನಾಗಿ ತೊಳೆಯಿರಿ.', emoji: '🫧' },
  { id: 'wash-4', correctOrder: 4, text: 'Rinse your hands again.', kn: 'ಮತ್ತೊಮ್ಮೆ ನೀರಿನಿಂದ ಕೈಗಳನ್ನು ತೊಳೆಯಿರಿ.', emoji: '✨' },
];

export const ALPHABET_PHONICS_AZ = [
  { letter: 'A', lower: 'a', word: 'ant', sound: 'a... a... ant', emoji: '🐜' },
  { letter: 'B', lower: 'b', word: 'bag', sound: 'b... b... bag', emoji: '🎒' },
  { letter: 'C', lower: 'c', word: 'cat', sound: 'c... c... cat', emoji: '🐱' },
  { letter: 'D', lower: 'd', word: 'dog', sound: 'd... d... dog', emoji: '🐶' },
  { letter: 'E', lower: 'e', word: 'egg', sound: 'e... e... egg', emoji: '🥚' },
  { letter: 'F', lower: 'f', word: 'fish', sound: 'f... f... fish', emoji: '🐟' },
  { letter: 'G', lower: 'g', word: 'goat', sound: 'g... g... goat', emoji: '🐐' },
  { letter: 'H', lower: 'h', word: 'hut', sound: 'h... h... hut', emoji: '🏠' },
  { letter: 'I', lower: 'i', word: 'ice-cube', sound: 'i... i... ice-cube', emoji: '🧊' },
  { letter: 'J', lower: 'j', word: 'jug', sound: 'j... j... jug', emoji: '🏺' },
  { letter: 'K', lower: 'k', word: 'kite', sound: 'k... k... kite', emoji: '🪁' },
  { letter: 'L', lower: 'l', word: 'lion', sound: 'l... l... lion', emoji: '🦁' },
  { letter: 'M', lower: 'm', word: 'mango', sound: 'm... m... mango', emoji: '🥭' },
  { letter: 'N', lower: 'n', word: 'nose', sound: 'n... n... nose', emoji: '👃' },
  { letter: 'O', lower: 'o', word: 'orange', sound: 'o... o... orange', emoji: '🍊' },
  { letter: 'P', lower: 'p', word: 'parrot', sound: 'p... p... parrot', emoji: '🦜' },
  { letter: 'Q', lower: 'q', word: 'quilt', sound: 'q... q... quilt', emoji: '🛏️' },
  { letter: 'R', lower: 'r', word: 'rat', sound: 'r... r... rat', emoji: '🐀' },
  { letter: 'S', lower: 's', word: 'sun', sound: 's... s... sun', emoji: '☀️' },
  { letter: 'T', lower: 't', word: 'table', sound: 't... t... table', emoji: '🪑' },
  { letter: 'U', lower: 'u', word: 'umbrella', sound: 'u... u... umbrella', emoji: '☂️' },
  { letter: 'V', lower: 'v', word: 'van', sound: 'v... v... van', emoji: '🚐' },
  { letter: 'W', lower: 'w', word: 'well', sound: 'w... w... well', emoji: '🪣' },
  { letter: 'X', lower: 'x', word: 'x-ray', sound: 'x... x... x-ray', emoji: '🩻' },
  { letter: 'Y', lower: 'y', word: 'yarn', sound: 'y... y... yarn', emoji: '🧶' },
  { letter: 'Z', lower: 'z', word: 'zebra', sound: 'z... z... zebra', emoji: '🦓' },
];

export const LETTER_SOUNDS_AE = [
  { letter: 'a', words: [{ word: 'axe', emoji: '🪓' }, { word: 'ant', emoji: '🐜' }, { word: 'arm', emoji: '💪' }] },
  { letter: 'b', words: [{ word: 'bag', emoji: '🎒' }, { word: 'bee', emoji: '🐝' }, { word: 'boy', emoji: '👦' }] },
  { letter: 'c', words: [{ word: 'cart', emoji: '🛒' }, { word: 'cap', emoji: '🧢' }, { word: 'cat', emoji: '🐱' }] },
  { letter: 'd', words: [{ word: 'den', emoji: '🕳️' }, { word: 'door', emoji: '🚪' }, { word: 'dog', emoji: '🐶' }] },
  { letter: 'e', words: [{ word: 'egg', emoji: '🥚' }, { word: 'ear', emoji: '👂' }, { word: 'elephant', emoji: '🐘' }] },
];

export const ODD_ONE_OUT_ROWS = [
  {
    id: 'odd-row-1',
    number: 1,
    items: [
      { word: 'bag', initial: 'b', emoji: '🎒' },
      { word: 'cap', initial: 'c', emoji: '🧢' },
      { word: 'balloon', initial: 'b', emoji: '🎈' },
    ],
    oddWord: 'cap',
    explanation: '"bag" and "balloon" start with the /b/ sound. "cap" starts with the /c/ sound!',
    explanationKn: '"bag" ಮತ್ತು "balloon" ಪದಗಳು "b" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತವೆ. "cap" ಪದವು "c" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತದೆ!',
  },
  {
    id: 'odd-row-2',
    number: 2,
    items: [
      { word: 'apple', initial: 'a', emoji: '🍎' },
      { word: 'ant', initial: 'a', emoji: '🐜' },
      { word: 'clock', initial: 'c', emoji: '🕰️' },
    ],
    oddWord: 'clock',
    explanation: '"apple" and "ant" start with the /a/ sound. "clock" starts with the /c/ sound!',
    explanationKn: '"apple" ಮತ್ತು "ant" ಪದಗಳು "a" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತವೆ. "clock" ಪದವು "c" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತದೆ!',
  },
  {
    id: 'odd-row-3',
    number: 3,
    items: [
      { word: 'egg', initial: 'e', emoji: '🥚' },
      { word: 'dog', initial: 'd', emoji: '🐶' },
      { word: 'drum', initial: 'd', emoji: '🥁' },
    ],
    oddWord: 'egg',
    explanation: '"dog" and "drum" start with the /d/ sound. "egg" starts with the /e/ sound!',
    explanationKn: '"dog" ಮತ್ತು "drum" ಪದಗಳು "d" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತವೆ. "egg" ಪದವು "e" ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತದೆ!',
  },
];

export const TWO_LITTLE_HANDS_11_SCENES: TlhSceneData[] = [
  // SCENE 1
  {
    id: 'tlh-s1',
    sceneNumber: 1,
    title: 'Two Little Hands',
    titleKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು (Let us sing)',
    pagesLabel: 'Pages 1–2',
    pdfPages: [1, 2],
    coverImage: imgTwoLittleHands,
    accentColor: '#0B3C7D',
    activityKind: 'song_actions',
    warmUp: {
      type: 'Action & Movement',
      title: 'Clap Your Hands!',
      titleKn: 'ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಆನಂದಿಸಿ!',
      duration: '2–3 mins',
      prompt: 'Stand up with a big smile! Clap your hands 3 times, tap your legs 3 times, and blink your eyes wide!',
      promptKn: 'ನಗುಮೊಗದಿಂದ ನಿಂತುಕೊಳ್ಳಿ! 3 ಬಾರಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ, 3 ಬಾರಿ ಕಾಲು ತಟ್ಟಿ ಮತ್ತು ಕಣ್ಣುಗಳನ್ನು ದೊಡ್ಡದಾಗಿ ತೆರೆಯಿರಿ!',
      actionCue: '👏 Clap, clap, clap! · 🦵 Tap, tap, tap!',
      quickQuestion: 'Which body part do we use to clap?',
      quickOptions: ['Hands', 'Nose', 'Ears'],
      quickAnswer: 'Hands',
    },
    objectives: [
      'Recite the poem "Two Little Hands" with rhythm and actions.',
      'Identify basic body parts: hand, leg, head, eye, ear, nose, mouth.',
      'Listen and repeat simple English sentences clearly.',
      'Recognise sight words: "one" and "to".',
    ],
    keyWords: ['hand', 'leg', 'head', 'eye', 'ear', 'nose', 'mouth'],
    sightWords: ['one', 'to'],
    importantSentences: [
      'Two little hands go clap, clap, clap.',
      'Two little legs go tap, tap, tap.',
      'Two little eyes are open wide.',
      'One little head goes side to side.',
      'Two little eyes to look around.',
      'Two little ears to hear any sound.',
      'One little nose to smell and breathe.',
      'One little mouth that likes to eat.',
      'Hands to clap, legs to walk.',
      'Nose to smell, mouth to talk.',
      'Head to move, eyes to see.',
      'I have a little body that belongs to me.',
    ],
    teachingSteps: [
      {
        id: 's1-step1',
        stepNumber: 1,
        label: 'Show the Picture',
        teacherInstructionKn: 'ಪುಟ 1 ರ ಚಿತ್ರವನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ, ಮಕ್ಕಳು ಏನು ಮಾಡುತ್ತಿದ್ದಾರೆ ಎಂದು ಕೇಳಿ.',
        explainScriptEn: 'Children, look at the picture on Page 1. See the two happy children. They are smiling and clapping their hands. Can you smile and clap like them?',
        englishContent: 'Look at the children! They are happy. They are clapping and tapping.',
        action: 'Point to the two smiling children on Page 1.',
        expectedResponse: 'They are clapping!',
        audioText: 'Look at the children! They are happy. They are clapping and tapping.',
        emoji: '🖼️',
      },
      {
        id: 's1-step2',
        stepNumber: 2,
        label: 'Hands & Legs',
        teacherInstructionKn: 'ಮಕ್ಕಳೇ, ನಿಮ್ಮ ಎರಡು ಕೈಗಳನ್ನು ತೋರಿಸಿ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ. ನಂತರ ಕಾಲುಗಳನ್ನು ತೋರಿಸಿ ತಟ್ಟಿ.',
        explainScriptEn: 'Show me your two little hands! One, two. We clap with our hands — clap, clap, clap! Now look at your two little legs. We tap with our legs — tap, tap, tap! Say it with me!',
        englishContent: 'Two little hands go clap, clap, clap. Two little legs go tap, tap, tap.',
        action: 'Clap hands 3 times, then tap legs 3 times.',
        expectedResponse: 'Two little hands go clap, clap, clap!',
        audioText: 'Two little hands go clap, clap, clap. Two little legs go tap, tap, tap.',
        emoji: '👏',
      },
      {
        id: 's1-step3',
        stepNumber: 3,
        label: 'Eyes & Head',
        teacherInstructionKn: 'ನಿಮ್ಮ ಎರಡು ಕಣ್ಣುಗಳನ್ನು ದೊಡ್ಡದಾಗಿ ತೆರೆಯಿರಿ ಮತ್ತು ತಲೆಯನ್ನು ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡಿಸಿ.',
        explainScriptEn: 'Look at your two little eyes. Open your eyes wide, like a happy owl! Now touch your one head. Move your head slowly side to side — left, right, left, right!',
        englishContent: 'Two little eyes are open wide. One little head goes side to side.',
        action: 'Open eyes wide and gently shake head left and right.',
        expectedResponse: 'One little head goes side to side.',
        audioText: 'Two little eyes are open wide. One little head goes side to side.',
        emoji: '👀',
      },
      {
        id: 's1-step4',
        stepNumber: 4,
        label: 'Look & Hear',
        teacherInstructionKn: 'ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇವೆ ಮತ್ತು ಕಿವಿಗಳಿಂದ ಶಬ್ದ ಕೇಳುತ್ತೇವೆ ಎಂದು ಅಭಿನಯಿಸಿ ತೋರಿಸಿ.',
        explainScriptEn: 'Our two eyes help us look around the classroom. What can you see? Our two ears help us hear sounds, like birds and music! Cup your hands behind your ears and listen.',
        englishContent: 'Two little eyes to look around. Two little ears to hear any sound.',
        action: 'Look left-right, then cup hands behind ears.',
        expectedResponse: 'Two little ears to hear any sound.',
        audioText: 'Two little eyes to look around. Two little ears to hear any sound.',
        emoji: '👂',
      },
      {
        id: 's1-step5',
        stepNumber: 5,
        label: 'Nose & Mouth',
        teacherInstructionKn: 'ಮೂಗಿನಿಂದ ವಾಸನೆ ಮತ್ತು ಉಸಿರಾಟ, ಬಾಯಿಯಿಂದ ಊಟ ಮಾಡುವುದನ್ನು ತೋರಿಸಿ.',
        explainScriptEn: 'Touch your one little nose. Take a soft breath in — breathe in, breathe out! Our nose helps us smell sweet flowers too. Now touch your mouth. We eat yummy food and talk with our mouth!',
        englishContent: 'One little nose to smell and breathe. One little mouth that likes to eat.',
        action: 'Breathe in gently through the nose; pretend to eat.',
        expectedResponse: 'One little nose to smell and breathe.',
        audioText: 'One little nose to smell and breathe. One little mouth that likes to eat.',
        emoji: '👃',
      },
      {
        id: 's1-step6',
        stepNumber: 6,
        label: 'Hands & Legs Action',
        teacherInstructionKn: 'ಕೈಗಳಿಂದ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ, ಕಾಲುಗಳಿಂದ ನಡೆಯುವ ಅಭಿನಯ ಮಾಡಿ ಈ ಸಾಲನ್ನು ಹೇಳಿಸಿ.',
        explainScriptEn: 'Now look at the final stanza! What do we do with our hands? Clap! And what do we do with our legs? Walk! Say it together: "Hands to clap, legs to walk!"',
        englishContent: 'Hands to clap, legs to walk.',
        action: 'Clap your hands twice, then march softly in place.',
        expectedResponse: 'Hands to clap, legs to walk!',
        audioText: 'Hands to clap, legs to walk.',
        emoji: '🚶',
      },
      {
        id: 's1-step7',
        stepNumber: 7,
        label: 'Nose & Mouth Action',
        teacherInstructionKn: 'ಮೂಗಿನಿಂದ ವಾಸನೆ ನೋಡಿ, ಬಾಯಿಯಿಂದ ಮಾತನಾಡುವ ಅಭಿನಯ ಮಾಡಿ ಹೇಳಿಸಿ.',
        explainScriptEn: 'Next line! Our nose helps us smell nice flowers, and our mouth helps us talk and say hello! Point to your nose and mouth and say: "Nose to smell, mouth to talk!"',
        englishContent: 'Nose to smell, mouth to talk.',
        action: 'Pretend to smell a flower, then wave and smile while talking.',
        expectedResponse: 'Nose to smell, mouth to talk!',
        audioText: 'Nose to smell, mouth to talk.',
        emoji: '🌹',
      },
      {
        id: 's1-step8',
        stepNumber: 8,
        label: 'Head & Eyes Action',
        teacherInstructionKn: 'ತಲೆಯನ್ನು ಅಲ್ಲಾಡಿಸಿ, ಕಣ್ಣುಗಳಿಂದ ಸುತ್ತಮುತ್ತ ನೋಡುವ ಅಭಿನಯ ಮಾಡಿಸಿ.',
        explainScriptEn: 'Good job! Now gently move your head and open your eyes wide to see everything around you. Say with me: "Head to move, eyes to see!"',
        englishContent: 'Head to move, eyes to see.',
        action: 'Tilt head softly left-right and make gentle binocular eyes.',
        expectedResponse: 'Head to move, eyes to see!',
        audioText: 'Head to move, eyes to see.',
        emoji: '🦋',
      },
      {
        id: 's1-step9',
        stepNumber: 9,
        label: 'Belongs to Me!',
        teacherInstructionKn: 'ಎರಡು ಕೈಗಳಿಂದ ತಮ್ಮನ್ನೇ ತಾವೇ ಮೃದುವಾಗಿ ತಬ್ಬಿಕೊಂಡು ಕೊನೆಯ ಸಾಲನ್ನು ಸಂತೋಷದಿಂದ ಹಾಡಿಸಿ.',
        explainScriptEn: 'This is the sweetest line of the poem! Wrap both arms around yourself in a happy hug and say proudly: "I have a little body that belongs to me!"',
        englishContent: 'I have a little body that belongs to me.',
        action: 'Give yourself a warm, proud self-hug with a big smile!',
        expectedResponse: 'I have a little body that belongs to me!',
        audioText: 'I have a little body that belongs to me.',
        emoji: '🤗',
      },
      {
        id: 's1-step10',
        stepNumber: 10,
        label: 'New & Sight Words',
        teacherInstructionKn: 'ಹೊಸ ಪದಗಳು ಮತ್ತು ದೃಷ್ಟಿ ಪದಗಳನ್ನು ಬೋರ್ಡ್ ಮೇಲೆ ಬರೆದು ಜೋರಾಗಿ ಓದಿಸಿ.',
        explainScriptEn: 'Great job, children! Let us read our new words slowly and touch each part: hand, leg, head, eye, ear, nose, mouth. Also remember two special words: "one" and "to".',
        englishContent: 'New words: hand, leg, head, eye, ear, nose, mouth. Sight words: one, to.',
        action: 'Say each word slowly and point to your own body part.',
        expectedResponse: 'hand, leg, head, eye, ear, nose, mouth — one, to!',
        audioText: 'hand, leg, head, eye, ear, nose, mouth. Sight words: one, to.',
        emoji: '📖',
      },
    ],
    bigBookSlides: [
      { id: 's1-bb-p1', title: 'Textbook Page 1 — Let us sing', sentence: 'Two little hands go clap, clap, clap. Two little legs go tap, tap, tap.', question: 'What are the two girls doing?', teacherNoteKn: 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 1 ಅನ್ನು ದೊಡ್ಡದಾಗಿ ತೋರಿಸಿ.', teacherScriptEn: 'Children, look at Page 1. See the smiling children playing together. Let us clap our hands and tap our legs like them!', pdfPage: 1, isOriginalPdf: true },
      { id: 's1-bb-p2', title: 'Textbook Page 2 — Eyes, Ears, Nose & Mouth', sentence: 'I have a little body that belongs to me.', question: 'Can you spot the sight words "one" and "to"?', teacherNoteKn: 'ಪುಟ 2 ರಲ್ಲಿರುವ New Words ಮತ್ತು Sight Words ತೋರಿಸಿ.', teacherScriptEn: 'Look at Page 2. Point to the eyes, ears, nose, and mouth. Can you find the words "one" and "to" on this page?', pdfPage: 2, isOriginalPdf: true },
      { id: 's1-bb-hands', title: 'Two Little Hands', word: 'Hands', sentence: 'Two little hands go clap, clap, clap.', question: 'How many hands do you have?', teacherNoteKn: 'ಮಕ್ಕಳ ಎರಡು ಕೈಗಳನ್ನು ಎತ್ತಲು ಹೇಳಿ.', teacherScriptEn: 'Look at the picture. Hold up your two little hands! One, two. We clap and write with our hands.', imageUrl: imgTwoLittleHands, emoji: '🙌', isOriginalPdf: false },
      { id: 's1-bb-legs', title: 'Two Little Legs', word: 'Legs', sentence: 'Two little legs go tap, tap, tap.', question: 'What do we do with our legs?', teacherNoteKn: 'ನಡೆಯಲು ಮತ್ತು ತಟ್ಟಲು ಕಾಲುಗಳು ಸಹಾಯ ಮಾಡುತ್ತವೆ.', teacherScriptEn: 'Look at the boy tapping his two little legs! We walk, run, and tap with our legs. Tap gently: tap, tap, tap!', imageUrl: imgTlhLegs, emoji: '🦵', isOriginalPdf: false },
      { id: 's1-bb-eyes', title: 'Two Little Eyes', word: 'Eyes', sentence: 'Two little eyes are open wide.', question: 'What helps us look around?', teacherNoteKn: 'ಕಣ್ಣುಗಳಿಂದ ನೋಡುತ್ತೇವೆ ಎಂದು ಹೇಳಿ.', teacherScriptEn: 'Look at the smiling girl and her bright eyes! Open your eyes wide. Our two little eyes help us see and look around.', imageUrl: imgTlhEyes, emoji: '👀', isOriginalPdf: false },
      { id: 's1-bb-head', title: 'One Little Head', word: 'Head', sentence: 'One little head goes side to side.', question: 'How many heads do you have?', teacherNoteKn: 'ತಲೆಯನ್ನು ನಿಧಾನವಾಗಿ ಅತ್ತಿಂದಿತ್ತ ಅಲ್ಲಾಡಿಸಿ.', teacherScriptEn: 'Look at the boy turning his head! We have one little head. Move your head softly from side to side.', imageUrl: imgTlhHead, emoji: '🙂', isOriginalPdf: false },
      { id: 's1-bb-ears', title: 'Two Little Ears', word: 'Ears', sentence: 'Two little ears to hear any sound.', question: 'Which part hears music?', teacherNoteKn: 'ಕಿವಿಗಳಿಂದ ಶಬ್ದ ಕೇಳುತ್ತೇವೆ.', teacherScriptEn: 'Look! The girl is listening to a singing bird. Put your hands behind your two little ears. Our ears help us hear sounds!', imageUrl: imgTlhEars, emoji: '👂', isOriginalPdf: false },
      { id: 's1-bb-nose', title: 'One Little Nose', word: 'Nose', sentence: 'One little nose to smell and breathe.', question: 'What helps us smell a flower?', teacherNoteKn: 'ಮೂಗಿನಿಂದ ವಾಸನೆ ನೋಡುತ್ತೇವೆ ಮತ್ತು ಉಸಿರಾಡುತ್ತೇವೆ.', teacherScriptEn: 'Look at the boy smelling a red rose! We have one little nose. Breathe in gently — our nose helps us smell and breathe.', imageUrl: imgTlhNose, emoji: '👃', isOriginalPdf: false },
      { id: 's1-bb-mouth', title: 'One Little Mouth', word: 'Mouth', sentence: 'One little mouth that likes to eat.', question: 'What do we use to eat and talk?', teacherNoteKn: 'ಬಾಯಿಯಿಂದ ತಿನ್ನುತ್ತೇವೆ ಮತ್ತು ಮಾತನಾಡುತ್ತೇವೆ.', teacherScriptEn: 'Look at the happy girl eating an apple! Touch your one little mouth. We use our mouth to eat food, smile, and talk.', imageUrl: imgTlhMouth, emoji: '👄', isOriginalPdf: false },
      { id: 's1-bb-clap-walk', title: 'Hands to Clap, Legs to Walk', word: 'Clap & Walk', sentence: 'Hands to clap, legs to walk.', question: 'Can you clap your hands and walk softly?', teacherNoteKn: 'ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ನಡೆಯುವ ಅಭಿನಯ ಮಾಡಿಸಿ.', teacherScriptEn: 'Look at the happy children walking and clapping together! Our hands help us clap and our legs help us walk. Stand up and try it!', imageUrl: imgTlhClapWalk, emoji: '🚶', isOriginalPdf: false },
      { id: 's1-bb-smell-talk', title: 'Nose to Smell, Mouth to Talk', word: 'Smell & Talk', sentence: 'Nose to smell, mouth to talk.', question: 'Which part helps you talk to your friend?', teacherNoteKn: 'ಹೂವಿನ ವಾಸನೆ ನೋಡುವ ಮತ್ತು ಮಾತನಾಡುವ ಅಭಿನಯ ಮಾಡಿಸಿ.', teacherScriptEn: 'Look! The boy smells a sweet rose with his nose, and the girl talks happily with her mouth! Say: "Nose to smell, mouth to talk!"', imageUrl: imgTlhSmellTalk, emoji: '🌹', isOriginalPdf: false },
      { id: 's1-bb-head-see', title: 'Head to Move, Eyes to See', word: 'Move & See', sentence: 'Head to move, eyes to see.', question: 'What do we use to see the butterfly?', teacherNoteKn: 'ತಲೆಯನ್ನು ನಿಧಾನವಾಗಿ ಅಲ್ಲಾಡಿಸಿ ಚಿಟ್ಟೆಯನ್ನು ನೋಡುವ ಅಭಿನಯ ಮಾಡಿಸಿ.', teacherScriptEn: 'Look at the child moving her head to watch the colourful butterfly! Our head moves, and our eyes help us see the world.', imageUrl: imgTlhHeadSee, emoji: '🦋', isOriginalPdf: false },
      { id: 's1-bb-belongs-me', title: 'My Little Body Belongs to Me', word: 'My Body', sentence: 'I have a little body that belongs to me.', question: 'Who does your body belong to?', teacherNoteKn: 'ಮಕ್ಕಳು ತಮ್ಮನ್ನು ತಾವೇ ತಬ್ಬಿಕೊಂಡು "belongs to me" ಎಂದು ಹೆಮ್ಮೆಯಿಂದ ಹೇಳಲಿ.', teacherScriptEn: 'Look at the smiling child giving herself a big warm hug! Wrap your arms around yourself and say proudly: "I have a little body that belongs to me!"', imageUrl: imgTlhBelongsMe, emoji: '🤗', isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Stanza 1', text: 'Two little hands go clap, clap, clap. Two little legs go tap, tap, tap.' },
      { label: 'Stanza 2', text: 'Two little eyes are open wide. One little head goes side to side.' },
      { label: 'Stanza 3', text: 'Two little eyes to look around. Two little ears to hear any sound.' },
      { label: 'Stanza 4', text: 'One little nose to smell and breathe. One little mouth that likes to eat.' },
      { label: 'Stanza 5', text: 'Hands to clap, legs to walk. Nose to smell, mouth to talk. Head to move, eyes to see. I have a little body that belongs to me.' },
      { label: 'Sight Words', text: 'one, to' },
      { label: 'New Words', text: 'hand, leg, head, eye, ear, nose, mouth' },
    ],
    checkQuestions: [
      { id: 's1-q1', format: 'mcq', prompt: 'Look at the picture. How many little hands do you have?', promptKn: 'ಚಿತ್ರವನ್ನು ನೋಡಿ. ನಿಮಗೆ ಎಷ್ಟು ಪುಟ್ಟ ಕೈಗಳಿವೆ?', imageUrl: imgTwoLittleHands, imageAlt: 'Two little hands', options: ['One', 'Two', 'Three'], correctAnswer: 'Two', teacherExplanation: 'We have two little hands!' },
      { id: 's1-q2', format: 'mcq', prompt: 'Look at the picture. Which body part helps us see the world?', promptKn: 'ಚಿತ್ರವನ್ನು ನೋಡಿ. ಪ್ರಪಂಚವನ್ನು ನೋಡಲು ಯಾವ ಅಂಗ ಸಹಾಯ ಮಾಡುತ್ತದೆ?', imageUrl: imgTlhEyes, imageAlt: 'Two little eyes', options: ['Eyes', 'Nose', 'Ears'], correctAnswer: 'Eyes', teacherExplanation: 'Two little eyes help us see and look around.' },
      { id: 's1-q3', format: 'fill_blank', prompt: 'Complete the rhyme line: "Two little hands go ______, clap, clap."', promptKn: 'ಪದ್ಯದ ಸಾಲನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ: "Two little hands go ______, clap, clap."', wordBank: ['clap', 'tap', 'smell'], correctAnswer: 'clap', hint: 'Starts with c-l...', teacherExplanation: 'Two little hands go clap, clap, clap!' },
      { id: 's1-q4', format: 'true_false', prompt: 'True or False: We hear sounds and music with our ears.', promptKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು: ನಾವು ನಮ್ಮ ಕಿವಿಗಳಿಂದ ಶಬ್ದ ಮತ್ತು ಸಂಗೀತವನ್ನು ಕೇಳುತ್ತೇವೆ.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Two little ears help us hear any sound.' },
      { id: 's1-q5', format: 'match_pairs', prompt: 'Match each body part with what it does:', promptKn: 'ಪ್ರತಿ ದೇಹದ ಭಾಗವನ್ನು ಅದರ ಕೆಲಸದೊಂದಿಗೆ ಹೊಂದಿಸಿ:', matchPairs: [{ left: 'Hands', right: 'Clap' }, { left: 'Legs', right: 'Walk' }, { left: 'Eyes', right: 'See' }, { left: 'Ears', right: 'Hear' }], correctAnswer: 'Done', teacherExplanation: 'Hands clap, legs walk, eyes see, and ears hear!' },
      { id: 's1-q6', format: 'oral_action', prompt: 'Stand up and act out: "One little nose to smell and breathe!"', promptKn: 'ನಿಂತು ಮೂಗಿನಿಂದ ವಾಸನೆ ತೆಗೆದುಕೊಳ್ಳುವ ಅಭಿನಯ ಮಾಡಿ.', correctAnswer: 'Done', teacherExplanation: 'Teacher observes if the child points to the nose and breathes in gently.' },
    ],
    revisionSummary: 'We sang "Two Little Hands" and learned 7 body words (hand, leg, head, eye, ear, nose, mouth) and 2 sight words (one, to).',
    revisionSummaryKn: 'ನಾವು "Two Little Hands" ಹಾಡನ್ನು ಹಾಡಿ 7 ದೇಹದ ಭಾಗಗಳು ಮತ್ತು 2 ದೃಷ್ಟಿ ಪದಗಳನ್ನು (one, to) ಕಲಿತೆವು.',
  },

  // SCENE 2
  {
    id: 'tlh-s2',
    sceneNumber: 2,
    title: 'Parts of the Body',
    titleKn: 'ದೇಹದ ಭಾಗಗಳು (ಹಾಡು)',
    pagesLabel: 'Page 3',
    pdfPages: [3],
    coverImage: imgBodyPartsDiagram,
    accentColor: '#1B5FB0',
    activityKind: 'body_explorer',
    warmUp: {
      type: 'Identify the Body Part',
      title: 'Simon Says Touch!',
      titleKn: 'ಹೇಳಿದ ಭಾಗವನ್ನು ಮುಟ್ಟಿ!',
      duration: '2 mins',
      prompt: 'When the teacher says a body part, quickly touch it with both hands! Ready? Head! Eyes! Nose! Knees!',
      promptKn: 'ಶಿಕ್ಷಕರು ಹೇಳುವ ದೇಹದ ಭಾಗವನ್ನು ಬೇಗನೆ ಮುಟ್ಟಿ ತೋರಿಸಿ! ತಲೆ! ಕಣ್ಣು! ಮೂಗು! ಮಂಡಿ!',
      actionCue: '👆 Touch head → eyes → nose → knees!',
      quickQuestion: 'Are your toes on your head or on your feet?',
      quickOptions: ['Feet', 'Head', 'Ears'],
      quickAnswer: 'Feet',
    },
    objectives: [
      'Sing "Head, shoulders, knees and toes" with matching actions.',
      'Point to head, shoulders, knees, toes, eyes, ears, mouth, and nose.',
      'Follow simple classroom action instructions.',
    ],
    keyWords: ['Head', 'Nose', 'Eye', 'Ear', 'Cheek', 'Hand', 'Tongue', 'Arm', 'Mouth', 'Foot', 'Leg', 'shoulders', 'knees', 'toes'],
    importantSentences: [
      'Head, shoulders, knees and toes.',
      'And eyes and ears.',
      'And mouth and nose.',
    ],
    teachingSteps: [
      { id: 's2-step1', stepNumber: 1, label: 'Show Body Chart', teacherInstructionKn: 'ಪುಟ 3 ರಲ್ಲಿರುವ ವೃತ್ತಾಕಾರದ ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರವನ್ನು ತೋರಿಸಿ.', explainScriptEn: 'Children, look at the happy children on Page 3! Each child is touching a different part of their body. Can you copy them?', englishContent: 'Look at the children in the circle. Each child touches a body part.', action: 'Point to each child on Page 3.', expectedResponse: 'Head, shoulders, knees, toes!', audioText: 'Look at the children in the circle. Each child touches a body part.', emoji: '🧍' },
      { id: 's2-step2', stepNumber: 2, label: 'Top to Bottom', teacherInstructionKn: 'ಮೇಲಿನಿಂದ ಕೆಳಗೆ: ತಲೆ, ಭುಜ, ಮಂಡಿ, ಕಾಲ್ಬೆರಳು ಎಂದು ತೋರಿಸಿ.', explainScriptEn: 'Stand up nicely! Let us go from top to bottom. Touch your head, then your shoulders, bend to your knees, and touch your toes!', englishContent: 'Head, shoulders, knees and toes. Head, shoulders, knees and toes.', action: 'Touch head → shoulders → knees → toes slowly.', expectedResponse: 'Head, shoulders, knees and toes.', audioText: 'Head, shoulders, knees and toes. Head, shoulders, knees and toes.', emoji: '🙌' },
      { id: 's2-step3', stepNumber: 3, label: 'Face Parts', teacherInstructionKn: 'ಮುಖದ ನಾಲ್ಕು ಭಾಗಗಳನ್ನು ಮುಟ್ಟಿ ಹೇಳಿ: ಕಣ್ಣು, ಕಿವಿ, ಬಾಯಿ, ಮೂಗು.', explainScriptEn: 'Now gently touch your face! Point to your eyes, your ears, your smiling mouth, and your little nose. Say it with me!', englishContent: 'And eyes and ears. And mouth and nose.', action: 'Touch eyes, ears, mouth, and nose gently.', expectedResponse: 'And eyes and ears. And mouth and nose.', audioText: 'And eyes and ears. And mouth and nose.', emoji: '😊' },
      { id: 's2-step4', stepNumber: 4, label: 'Sing Faster!', teacherInstructionKn: 'ಮೊದಲು ನಿಧಾನವಾಗಿ, ನಂತರ ಸ್ವಲ್ಪ ವೇಗವಾಗಿ ಹಾಡನ್ನು ಪುನರಾವರ್ತಿಸಿ.', explainScriptEn: 'You know all the body parts! Now let us sing the whole song slowly once... and then a little bit faster! Ready? Go!', englishContent: 'Head, shoulders, knees and toes! Eyes, ears, mouth and nose!', action: 'Repeat the full song slow, then fast!', expectedResponse: 'Children sing and touch accurately.', audioText: 'Head, shoulders, knees and toes! And eyes and ears, and mouth and nose! Head, shoulders, knees and toes!', emoji: '🎶' },
    ],
    bigBookSlides: [
      { id: 's2-bb-p3', title: 'Textbook Page 3 — Parts of the Body', sentence: 'Head, shoulders, knees and toes.', question: 'Which body part is at the top?', teacherNoteKn: 'ಪುಟ 3 ರಲ್ಲಿರುವ 8 ಮಕ್ಕಳ ಅಭಿನಯಗಳನ್ನು ತೋರಿಸಿ.', teacherScriptEn: 'Children, look at Page 3. See how the children touch their head, shoulders, knees, and toes. Which part is at the very top?', pdfPage: 3, isOriginalPdf: true },
      { id: 's2-bb-skt', title: 'Shoulders, Knees and Toes', word: 'Shoulders · Knees · Toes', sentence: 'Head, shoulders, knees and toes.', question: 'Can you bend and touch your knees and toes?', teacherNoteKn: 'ಮೂವರು ಮಕ್ಕಳ ಅಭಿನಯ ತೋರಿಸಿ ಮಕ್ಕಳಿಂದ ಮಾಡಿಸಿ.', teacherScriptEn: 'Look at the three smiling friends! One touches her shoulders, one touches his knees, and one touches her toes. Let us do it too!', imageUrl: imgTlhS2Shoulders, isOriginalPdf: false },
      { id: 's2-bb-eyes', title: 'And Eyes and Ears', word: 'Eyes & Ears', sentence: 'And eyes and ears.', question: 'Show me your eyes and ears!', teacherNoteKn: 'ಕಣ್ಣು ಮತ್ತು ಕಿವಿಗಳನ್ನು ಮೃದುವಾಗಿ ಮುಟ್ಟಿ ಹೇಳಿಸಿ.', teacherScriptEn: 'Look at the bright smiling face. Gently point to your two eyes and your two ears. Say together: "And eyes and ears!"', imageUrl: imgTlhEyes, isOriginalPdf: false },
      { id: 's2-bb-nose', title: 'And Mouth and Nose', word: 'Mouth & Nose', sentence: 'And mouth and nose.', question: 'Touch your nose, then smile with your mouth!', teacherNoteKn: 'ಮೂಗು ಮತ್ತು ಬಾಯಿ ಮುಟ್ಟಿ ಹಾಡಿ.', teacherScriptEn: 'Now point to your little nose and your happy mouth! Breathe softly and smile wide. Say: "And mouth and nose!"', imageUrl: imgTlhNose, isOriginalPdf: false },
      { id: 's2-bb-diag', title: 'Body Parts Big Book', word: 'Body Parts', sentence: 'Head, shoulders, knees, toes, eyes, ears, mouth and nose.', question: 'Can you touch your shoulders?', teacherNoteKn: 'ದೊಡ್ಡ ಚಿತ್ರದಲ್ಲಿ ಮಕ್ಕಳಿಗೆ ಭಾಗಗಳನ್ನು ಗುರುತಿಸಲು ಹೇಳಿ.', teacherScriptEn: 'Let us look at the whole body chart together! Point to every part as we name it slowly from head down to toes.', imageUrl: imgBodyPartsDiagram, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Full Song', text: 'Head, shoulders, knees and toes. Head, shoulders, knees and toes. And eyes and ears. And mouth and nose. Head, shoulders, knees and toes.' },
      { label: 'Key Words', text: 'head, shoulders, knees, toes, eyes, ears, mouth, nose' },
    ],
    checkQuestions: [
      { id: 's2-q1', format: 'mcq', prompt: 'In the song, what comes right after "Head, shoulders, ..."?', options: ['knees and toes', 'nose and ears', 'hands and eyes'], correctAnswer: 'knees and toes', teacherExplanation: 'Head, shoulders, knees and toes!' },
      { id: 's2-q2', format: 'true_false', prompt: 'True or False: Our shoulders are on top of our head.', options: ['True', 'False'], correctAnswer: 'False', teacherExplanation: 'Shoulders are below our head and neck, next to our arms.' },
      { id: 's2-q3', format: 'yes_no', prompt: 'Do we have two knees — one on each leg?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! We have two knees, one on each leg.' },
      { id: 's2-q4', format: 'mcq', prompt: 'Look at the picture. Which body parts are at the very bottom of our feet?', imageUrl: imgTlhS2Shoulders, imageAlt: 'Head, shoulders, knees, and toes', options: ['Toes', 'Ears', 'Shoulders'], correctAnswer: 'Toes', teacherExplanation: 'Our toes are at the end of our feet!' },
      { id: 's2-q5', format: 'oral_action', prompt: 'Touch your eyes, ears, mouth, and nose while saying their names aloud!', correctAnswer: 'Done', teacherExplanation: 'Praise every child who touches all four face parts correctly.' },
    ],
    revisionSummary: 'We sang "Head, shoulders, knees and toes" and touched 8 parts of our body!',
    revisionSummaryKn: 'ನಾವು "Head, shoulders, knees and toes" ಹಾಡನ್ನು ಹಾಡಿ 8 ದೇಹದ ಭಾಗಗಳನ್ನು ಗುರುತಿಸಿದೆವು!',
  },

  // SCENE 3
  {
    id: 'tlh-s3',
    sceneNumber: 3,
    title: 'Let Us Speak',
    titleKn: 'ಮಾತನಾಡೋಣ ಬನ್ನಿ (ಜೋಡಿ ಸಂಭಾಷಣೆ)',
    pagesLabel: 'Pages 4–5',
    pdfPages: [4, 5],
    coverImage: imgGreetingsMorning,
    accentColor: '#0E7490',
    activityKind: 'pair_speak',
    warmUp: {
      type: 'Listen and Repeat',
      title: 'Echo Game!',
      titleKn: 'ನಾನು ಹೇಳಿದಂತೆ ಹೇಳಿ!',
      duration: '2 mins',
      prompt: 'Be my echo! When the teacher says a sentence with an action, repeat the exact sentence together!',
      promptKn: 'ಶಿಕ್ಷಕರು ಅಭಿನಯದೊಂದಿಗೆ ಹೇಳುವ ವಾಕ್ಯವನ್ನು ಎಲ್ಲರೂ ಒಟ್ಟಾಗಿ ಪುನರಾವರ್ತಿಸಿ!',
      actionCue: 'Teacher: "I clap!" → Class: "I clap!"',
    },
    objectives: [
      'Say simple action sentences using "I ... with my ...".',
      'Ask and answer "What is this?" (one) vs "What are these?" (more than one).',
      'Speak politely in pairs like Nitin and Neha.',
    ],
    keyWords: ['this', 'these', 'is', 'are', 'feet', 'hands', 'legs', 'eyes', 'ears', 'shoulders'],
    importantSentences: [
      'I clap with my hands.',
      'I tap with my feet.',
      'I look with my eyes.',
      'I walk with my legs.',
      'What is this? This is my nose.',
      'What are these? These are my shoulders.',
    ],
    teachingSteps: [
      { id: 's3-step1', stepNumber: 1, label: 'Repeat After Teacher', teacherInstructionKn: 'ಪುಟ 4 ರ ಚಿತ್ರ ತೋರಿಸಿ ಪ್ರತಿ ವಾಕ್ಯವನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಹೇಳಿಸಿ.', explainScriptEn: 'Children, be my echo! Listen to each sentence, do the action with me, and say it clearly: clap with hands, tap with feet, look with eyes, walk with legs!', englishContent: 'I clap with my hands. I tap with my feet. I look with my eyes. I walk with my legs.', action: 'Clap, tap feet, look around, walk in place.', expectedResponse: 'I clap with my hands... (all 4 lines)', audioText: 'I clap with my hands. I tap with my feet. I look with my eyes. I walk with my legs.', emoji: '🗣️' },
      { id: 's3-step2', stepNumber: 2, label: 'One (This is)', teacherInstructionKn: 'ಒಂದೇ ಅಂಗ ಇದ್ದಾಗ "What is this? — This is my..." ಎಂದು ಹೇಳುವುದು ಕಲಿಸಿ.', explainScriptEn: 'Look! How many noses do you have? Only ONE! For ONE thing, we say "This is". Ask with me: "What is this?" Answer: "This is my nose!"', englishContent: 'What is this? This is my nose. This is my mouth.', action: 'Point to ONE nose and ONE mouth.', expectedResponse: 'This is my nose.', audioText: 'What is this? This is my nose. What is this? This is my mouth.', emoji: '☝️' },
      { id: 's3-step3', stepNumber: 3, label: 'Many (These are)', teacherInstructionKn: 'ಎರಡು ಅಂಗಗಳಿದ್ದಾಗ "What are these? — These are my..." ಎಂದು ಹೇಳಿಸಿ.', explainScriptEn: 'Now hold up TWO hands! When there is more than one, we say "These are". Ask: "What are these?" Answer: "These are my hands! These are my shoulders!"', englishContent: 'What are these? These are my shoulders. These are my ears. These are my hands. These are my legs.', action: 'Hold up both hands / point to both ears, shoulders, legs.', expectedResponse: 'These are my hands.', audioText: 'What are these? These are my shoulders. These are my ears. These are my hands. These are my legs.', emoji: '✌️' },
      { id: 's3-step4', stepNumber: 4, label: 'Pair Role Play', teacherInstructionKn: 'ಮಕ್ಕಳನ್ನು ಜೋಡಿಯಾಗಿ ಕೂರಿಸಿ ನಿತಿನ್ ಮತ್ತು ನೇಹಾ ರೀತಿ ಪ್ರಶ್ನೋತ್ತರ ಆಡಿಸಿ.', explainScriptEn: 'Now turn and smile at your friend! Take turns asking "What is this?" for one part, and "What are these?" for two parts. Listen and help each other!', englishContent: 'Nitin: What is this? Neha: This is my nose. Neha: What are these? Nitin: These are my ears.', action: 'Invite two children forward to demonstrate!', expectedResponse: 'Pairs take turns asking and answering.', audioText: 'Nitin: What is this? Neha: This is my nose. Neha: What are these? Nitin: These are my ears.', emoji: '🤝' },
    ],
    bigBookSlides: [
      { id: 's3-bb-p4', title: 'Textbook Page 4 — Repeat after the teacher', sentence: 'I clap with my hands. I tap with my feet.', question: 'What do we do with our eyes?', teacherNoteKn: 'ತರಗತಿಯಲ್ಲಿ ಎಲ್ಲಾ ಮಕ್ಕಳಿಂದ ಅಭಿನಯದೊಂದಿಗೆ ಹೇಳಿಸಿ.', teacherScriptEn: 'Look at Page 4! Repeat each action sentence after me while clapping, tapping, looking, and walking in place.', pdfPage: 4, isOriginalPdf: true },
      { id: 's3-bb-p5', title: 'Textbook Page 5 — Talk in pairs', sentence: 'What is this? This is my nose. What are these? These are my shoulders.', question: 'Do we say "This is" or "These are" for two ears?', teacherNoteKn: 'ನಿತಿನ್ ಮತ್ತು ನೇಹಾ ಸಂಭಾಷಣೆ ತೋರಿಸಿ.', teacherScriptEn: 'See Nitin and Neha talking on Page 5! One nose uses "This is". Two shoulders or two ears use "These are"!', pdfPage: 5, isOriginalPdf: true },
      { id: 's3-bb-pair', title: 'One vs Two — This Is / These Are', word: 'This / These', sentence: 'This is my nose. These are my shoulders.', question: 'Hold up two hands and tell me: "This is" or "These are"?', teacherNoteKn: 'ಒಂದು ಮತ್ತು ಎರಡರ ವ್ಯತ್ಯಾಸವನ್ನು ಮಕ್ಕಳಿಗೆ ಸ್ಪಷ್ಟವಾಗಿ ತೋರಿಸಿ.', teacherScriptEn: 'Look at the two friends! The boy points to ONE nose — "This is my nose." The girl points to TWO shoulders — "These are my shoulders!"', imageUrl: imgTlhS3ThisThese, isOriginalPdf: false },
      { id: 's3-bb-clap', title: 'Hands to Clap, Legs to Walk', word: 'Actions', sentence: 'I clap with my hands and walk with my legs.', question: 'Show me: I walk with my legs!', teacherNoteKn: 'ಚಿತ್ರ ನೋಡಿ ವಾಕ್ಯ ರಚನೆ ಅಭ್ಯಾಸ ಮಾಡಿ.', teacherScriptEn: 'See the children clapping and walking happily! Say the full English sentence: "I clap with my hands. I walk with my legs."', imageUrl: imgTlhClapWalk, isOriginalPdf: false },
      { id: 's3-bb-hop', title: 'Action Speaking Big Book', word: 'Speak & Act', sentence: 'I clap, I tap, I look, and I walk!', question: 'Show me: I tap with my feet!', teacherNoteKn: 'ಚಿತ್ರ ನೋಡಿ ವಾಕ್ಯ ರಚನೆ ಅಭ್ಯಾಸ ಮಾಡಿ.', teacherScriptEn: 'Let us speak and act together! Every time we say an action sentence, move your body with a big smile.', imageUrl: imgHopJumpRhyme, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Part A — Actions', text: 'I clap with my hands. I tap with my feet. I look with my eyes. I walk with my legs.' },
      { label: 'Singular (One)', text: 'What is this? This is my nose. This is my mouth.' },
      { label: 'Plural (Two)', text: 'What are these? These are my shoulders. These are my ears. These are my hands. These are my legs.' },
    ],
    checkQuestions: [
      { id: 's3-q1', format: 'mcq', prompt: 'Look at the picture. Complete the sentence: "This is my ______."', imageUrl: imgTlhNose, imageAlt: 'Boy smelling a rose with his nose', options: ['nose', 'shoulders', 'feet'], correctAnswer: 'nose', teacherExplanation: 'The picture shows a boy smelling a rose with his one nose: "This is my nose."' },
      { id: 's3-q2', format: 'mcq', prompt: 'Choose the right sentence for ONE nose:', options: ['This is my nose.', 'These are my nose.'], correctAnswer: 'This is my nose.', teacherExplanation: 'Use "This is" for ONE thing (singular).' },
      { id: 's3-q3', format: 'mcq', prompt: 'Look at the picture. Choose the right sentence for TWO hands:', imageUrl: imgTwoLittleHands, imageAlt: 'Two little hands', options: ['These are my hands.', 'This is my hands.'], correctAnswer: 'These are my hands.', teacherExplanation: 'Use "These are" for TWO or more things (plural).' },
      { id: 's3-q4', format: 'fill_blank', prompt: 'Complete the action line: "I tap with my ______."', wordBank: ['feet', 'nose', 'ears'], correctAnswer: 'feet', hint: 'We tap them on the floor!', teacherExplanation: 'I tap with my feet!' },
      { id: 's3-q5', format: 'true_false', prompt: 'True or False: We say "These are" when talking about TWO ears.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Two ears = more than one, so we say "These are my ears."' },
      { id: 's3-q6', format: 'oral_action', prompt: 'Turn to your partner and ask: "What are these?" while showing your ears!', correctAnswer: 'Done', teacherExplanation: 'Expected partner reply: "These are my ears."' },
    ],
    revisionSummary: 'We practiced action sentences and learned when to say "This is" (one) and "These are" (more than one).',
    revisionSummaryKn: 'ನಾವು ಸರಳ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯಗಳು ಮತ್ತು "This is" / "These are" ಬಳಕೆಯನ್ನು ಕಲಿತೆವು.',
  },

  // SCENE 4
  {
    id: 'tlh-s4',
    sceneNumber: 4,
    title: 'Match the Parts of the Body',
    titleKn: 'ದೇಹದ ಭಾಗಗಳನ್ನು ಹೊಂದಿಸಿ',
    pagesLabel: 'Page 6',
    pdfPages: [6],
    coverImage: imgBodyPartsDiagram,
    accentColor: '#7C3AED',
    activityKind: 'match_11_parts',
    warmUp: {
      type: 'Quick Memory Game',
      title: 'Point Fast!',
      titleKn: 'ವೇಗವಾಗಿ ತೋರಿಸಿ!',
      duration: '2 mins',
      prompt: 'Try pointing to your cheek, tongue, arm, and foot! Which one is soft? Which one helps you taste?',
      promptKn: 'ನಿಮ್ಮ ಕೆನ್ನೆ, ನಾಲಿಗೆ, ತೋಳು ಮತ್ತು ಪಾದವನ್ನು ತೋರಿಸಿ!',
      actionCue: '😊 Cheek · 👅 Tongue · 💪 Arm · 🦶 Foot',
    },
    objectives: [
      'Read and recognise 11 body part words.',
      'Match each written word to its correct picture/meaning.',
      'Say each body part aloud while pointing to it.',
    ],
    keyWords: ['Head', 'Nose', 'Eye', 'Ear', 'Cheek', 'Hand', 'Tongue', 'Arm', 'Mouth', 'Foot', 'Leg'],
    importantSentences: [
      'This is my cheek.',
      'This is my tongue.',
      'This is my arm.',
      'This is my foot.',
    ],
    teachingSteps: [
      { id: 's4-step1', stepNumber: 1, label: 'Show All 11 Words', teacherInstructionKn: 'ಪುಟ 6 ರಲ್ಲಿರುವ 11 ದೇಹದ ಭಾಗಗಳ ಪದಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಓದಿಸಿ.', explainScriptEn: 'Look at Page 6! There are 11 body part words here. Let us read each word slowly together and point to that part on our own body!', englishContent: 'Head, Nose, Eye, Ear, Cheek, Hand, Tongue, Arm, Mouth, Foot, Leg.', action: 'Point to each picture and word on Page 6.', expectedResponse: 'Children repeat all 11 words aloud.', audioText: 'Head, Nose, Eye, Ear, Cheek, Hand, Tongue, Arm, Mouth, Foot, Leg.', emoji: '📋' },
      { id: 's4-step2', stepNumber: 2, label: 'New Face Parts', teacherInstructionKn: 'ಹೊಸದಾಗಿ ಬಂದಿರುವ Cheek (ಕೆನ್ನೆ) ಮತ್ತು Tongue (ನಾಲಿಗೆ) ತೋರಿಸಿ.', explainScriptEn: 'Today we meet two new face words! Touch your soft cheeks on both sides of your face — "Cheek". Now show the tip of your tongue that tastes sweet fruit — "Tongue"!', englishContent: 'Touch your soft cheek. Show the tip of your tongue.', action: 'Gently tap cheek; point to tongue.', expectedResponse: 'Cheek! Tongue!', audioText: 'Touch your soft cheek. Show the tip of your tongue.', emoji: '👅' },
      { id: 's4-step3', stepNumber: 3, label: 'Arm vs Hand · Leg vs Foot', teacherInstructionKn: 'ತೋಳು ಮತ್ತು ಕೈ, ಕಾಲು ಮತ್ತು ಪಾದದ ವ್ಯತ್ಯಾಸವನ್ನು ಮಕ್ಕಳಿಗೆ ತೋರಿಸಿ.', explainScriptEn: 'Notice two helpful pairs! Slide your fingers from your shoulder down your arm to your hand. Now point down your leg to your foot at the bottom!', englishContent: 'Arm connects to hand. Leg connects to foot.', action: 'Trace down your arm to your hand, and leg to foot.', expectedResponse: 'Children trace arm–hand and leg–foot.', audioText: 'Arm connects to hand. Leg connects to foot.', emoji: '💪' },
      { id: 's4-step4', stepNumber: 4, label: 'Match Activity', teacherInstructionKn: 'ಈಗ ಕೆಳಗಿನ Interactive Matching ಚಟುವಟಿಕೆಯನ್ನು ಮಕ್ಕಳೊಂದಿಗೆ ಮಾಡಿ.', explainScriptEn: 'Now it is matching time! Look at the word carefully, say it aloud, and find the picture that matches it!', englishContent: 'Tap a word, then tap the matching picture clue!', action: 'Guide children to finish all 11 matches.', expectedResponse: 'All 11 body parts matched correctly!', audioText: 'Tap a word, then tap the matching picture clue!', emoji: '🧩' },
    ],
    bigBookSlides: [
      { id: 's4-bb-p6', title: 'Textbook Page 6 — Match Parts of the Body', sentence: 'Head, Nose, Eye, Ear, Cheek, Hand, Tongue, Arm, Mouth, Foot, Leg.', question: 'Which picture shows the tongue?', teacherNoteKn: 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 6 ರಲ್ಲಿನ ಚಿತ್ರಗಳನ್ನು ದೊಡ್ಡದಾಗಿ ತೋರಿಸಿ.', teacherScriptEn: 'Look closely at Page 6! Tap each circle to hear the body part name, then trace a line to its matching word.', pdfPage: 6, isOriginalPdf: true },
      { id: 's4-bb-parts', title: 'Body Parts Reference Chart', word: '11 Words', sentence: 'Read each word and point to the right part of your body.', question: 'Where is your arm?', teacherNoteKn: 'ಮಕ್ಕಳು ಪದ ಓದಿ ದೇಹದ ಭಾಗ ತೋರಿಸಲಿ.', teacherScriptEn: 'Let us review all 11 words together. Read a word aloud and quickly touch that part on your own body!', imageUrl: imgBodyPartsDiagram, isOriginalPdf: false },
      { id: 's4-bb-legs', title: 'Leg and Foot', word: 'Leg & Foot', sentence: 'Leg connects to foot at the bottom.', question: 'Where is your foot?', teacherNoteKn: 'ಕಾಲು ಮತ್ತು ಪಾದದ ವ್ಯತ್ಯಾಸ ತೋರಿಸಿ.', teacherScriptEn: 'Look at the boy sitting on the mat! His two legs stretch out, and his feet wear sandals at the bottom.', imageUrl: imgTlhLegs, isOriginalPdf: false },
      { id: 's4-bb-mouth', title: 'Mouth and Tongue', word: 'Mouth & Tongue', sentence: 'This is my mouth. My tongue is inside my mouth.', question: 'What helps you taste a sweet apple?', teacherNoteKn: 'ಬಾಯಿ ಮತ್ತು ನಾಲಿಗೆಯ ಪರಿಚಯ ಮಾಡಿ.', teacherScriptEn: 'See the girl eating a yummy red apple! Our mouth holds our teeth and our tongue, which helps us taste sweet and sour food.', imageUrl: imgTlhMouth, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'All 11 Words', text: 'Head, Nose, Eye, Ear, Cheek, Hand, Tongue, Arm, Mouth, Foot, Leg.' },
      { label: 'Tricky Pairs', text: 'Arm and Hand. Leg and Foot. Cheek and Tongue.' },
    ],
    checkQuestions: [
      { id: 's4-q1', format: 'match_pairs', prompt: 'Match each body part with its correct clue:', promptKn: 'ಪ್ರತಿ ದೇಹದ ಭಾಗವನ್ನು ಸರಿಯಾದ ಸುಳಿವಿನೊಂದಿಗೆ ಹೊಂದಿಸಿ:', matchPairs: [{ left: 'Tongue', right: 'Tastes sweet mango' }, { left: 'Foot', right: 'Bottom of your leg' }, { left: 'Cheek', right: 'Soft side of your face' }, { left: 'Arm', right: 'Connects shoulder to hand' }], correctAnswer: 'Done', teacherExplanation: 'Great matching! All 4 body parts match their exact clues.' },
      { id: 's4-q2', format: 'mcq', prompt: 'Look at the picture. Which body part is shown inside our mouth to taste food?', imageUrl: imgTlhMouth, imageAlt: 'Mouth eating a red apple', options: ['Tongue', 'Ear', 'Arm'], correctAnswer: 'Tongue', teacherExplanation: 'Our tongue is inside our mouth and helps us taste sweet mango and apples!' },
      { id: 's4-q3', format: 'mcq', prompt: 'Look at the picture. Which body part connects at the bottom of your leg?', imageUrl: imgTlhLegs, imageAlt: 'Legs and feet', options: ['Foot', 'Head', 'Cheek'], correctAnswer: 'Foot', teacherExplanation: 'Our leg connects to our foot at the bottom.' },
      { id: 's4-q4', format: 'true_false', prompt: 'True or False: Your cheek is a soft part on your face.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! You have two soft cheeks on the sides of your face.' },
      { id: 's4-q5', format: 'yes_no', prompt: 'Does your arm connect your shoulder to your hand?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! Arm connects shoulder to hand.' },
    ],
    revisionSummary: 'We read and matched all 11 textbook body part words: Head, Nose, Eye, Ear, Cheek, Hand, Tongue, Arm, Mouth, Foot, and Leg.',
    revisionSummaryKn: 'ನಾವು 11 ದೇಹದ ಭಾಗಗಳ ಪದಗಳನ್ನು ಓದಿ, ಸರಿಯಾದ ಚಿತ್ರಗಳಿಗೆ ಹೊಂದಿಸಿದೆವು.',
  },

  // SCENE 5
  {
    id: 'tlh-s5',
    sceneNumber: 5,
    title: 'Let Us Read',
    titleKn: 'ಓದೋಣ ಬನ್ನಿ (ಐದು ಜ್ಞಾನೇಂದ್ರಿಯಗಳು)',
    pagesLabel: 'Page 7',
    pdfPages: [7],
    coverImage: imgSenseOrgans,
    accentColor: '#047857',
    activityKind: 'sense_read_along',
    warmUp: {
      type: 'Riddle Time',
      title: 'Guess the Sense!',
      titleKn: 'ಒಗಟು ಬಿಡಿಸಿ!',
      duration: '2 mins',
      prompt: 'Close your eyes! When I clap behind you, which body part helps you know I clapped?',
      promptKn: 'ಕಣ್ಣು ಮುಚ್ಚಿಕೊಳ್ಳಿ! ಹಿಂದೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿದಾಗ ಅದು ನಿಮಗೆ ಹೇಗೆ ಗೊತ್ತಾಯಿತು?',
      actionCue: '👂 Listen carefully with closed eyes!',
      quickQuestion: 'I smell hot food! Which part did I use?',
      quickOptions: ['Nose', 'Eyes', 'Skin'],
      quickAnswer: 'Nose',
    },
    objectives: [
      'Read 5 simple English sentences clearly.',
      'Link each sense organ (eyes, ears, nose, mouth, skin) with its job.',
      'Track each word while listening and reading aloud.',
    ],
    keyWords: ['Eyes', 'Ears', 'Nose', 'Mouth', 'Skin', 'see', 'hear', 'smell', 'eat', 'feel'],
    importantSentences: [
      'I see with my eyes.',
      'I hear with my ears.',
      'I smell with my nose.',
      'I eat with my mouth.',
      'I feel with my skin.',
    ],
    teachingSteps: [
      { id: 's5-step1', stepNumber: 1, label: 'Eyes — See', teacherInstructionKn: 'ಕಣ್ಣಿನ ಚಿತ್ರ ತೋರಿಸಿ ವಾಕ್ಯವನ್ನು ನಿಧಾನವಾಗಿ ಓದಿಸಿ.', explainScriptEn: 'Look at our first sense word: Eyes! Make gentle circles around your eyes and look around the room. Read slowly with me: "I see with my eyes."', englishContent: 'Eyes — I see with my eyes.', action: 'Make binocular circles around your eyes.', expectedResponse: 'I see with my eyes.', audioText: 'Eyes. I see with my eyes.', emoji: '👀' },
      { id: 's5-step2', stepNumber: 2, label: 'Ears — Hear', teacherInstructionKn: 'ಕಿವಿಯ ಚಿತ್ರ ತೋರಿಸಿ "hear" ಶಬ್ದದ ಅರ್ಥ ಹೇಳಿ.', explainScriptEn: 'Second sense word: Ears! Shh, listen quietly! Can you hear a bird or a bell? Our ears help us hear sounds. Say: "I hear with my ears."', englishContent: 'Ears — I hear with my ears.', action: 'Cup both hands near your ears.', expectedResponse: 'I hear with my ears.', audioText: 'Ears. I hear with my ears.', emoji: '👂' },
      { id: 's5-step3', stepNumber: 3, label: 'Nose — Smell', teacherInstructionKn: 'ಮೂಗಿನ ಚಿತ್ರ ತೋರಿಸಿ ಹೂವಿನ ವಾಸನೆ ನೋಡುವಂತೆ ಅಭಿನಯಿಸಿ.', explainScriptEn: 'Third sense word: Nose! Imagine holding a sweet red rose near your nose. Breathe in gently! Say together: "I smell with my nose."', englishContent: 'Nose — I smell with my nose.', action: 'Pretend to smell a jasmine flower.', expectedResponse: 'I smell with my nose.', audioText: 'Nose. I smell with my nose.', emoji: '👃' },
      { id: 's5-step4', stepNumber: 4, label: 'Mouth — Eat', teacherInstructionKn: 'ಬಾಯಿಯ ಚಿತ್ರ ತೋರಿಸಿ ಊಟ ಮಾಡುವ ಅಭಿನಯ ಮಾಡಿ.', explainScriptEn: 'Fourth sense word: Mouth! Pretend to take a crunchy bite of a fresh apple. Yummy! Say with me: "I eat with my mouth."', englishContent: 'Mouth — I eat with my mouth.', action: 'Pretend to bite a crunchy fruit.', expectedResponse: 'I eat with my mouth.', audioText: 'Mouth. I eat with my mouth.', emoji: '👄' },
      { id: 's5-step5', stepNumber: 5, label: 'Skin — Feel', teacherInstructionKn: 'ಚರ್ಮದ ಮೂಲಕ ಮೃದು, ಬಿಸಿ, ತಣ್ಣನೆ ಅನುಭವ ಆಗುತ್ತದೆ ಎಂದು ತಿಳಿಸಿ.', explainScriptEn: 'Fifth sense word: Skin! Gently rub your arm. Is a cotton ball soft? Is ice cold? Our skin helps us feel! Say: "I feel with my skin."', englishContent: 'Skin — I feel with my skin.', action: 'Gently stroke your forearm.', expectedResponse: 'I feel with my skin.', audioText: 'Skin. I feel with my skin.', emoji: '🤲' },
    ],
    bigBookSlides: [
      { id: 's5-bb-p7', title: 'Textbook Page 7 — Let us read', sentence: 'Look at the pictures. Read the word, then read the sentence.', question: 'What do we do with our skin?', teacherNoteKn: 'ಪುಟ 7 ರಲ್ಲಿನ 5 ಸಾಲುಗಳನ್ನು ಒಂದೊಂದಾಗಿ ಬೆರಳಿಟ್ಟು ಓದಿಸಿ.', teacherScriptEn: 'Open your eyes wide and look at Page 7! We have five short sentences to read together. Point to each word as we read!', pdfPage: 7, isOriginalPdf: true },
      { id: 's5-bb-eyes', title: 'Eyes — I see with my eyes.', word: 'Eyes', sentence: 'I see with my eyes.', question: 'Tell me one pretty thing you see in our classroom!', teacherNoteKn: 'ಕಣ್ಣಿನ ಚಿತ್ರ ತೋರಿಸಿ ಓದಿಸಿ.', teacherScriptEn: 'Look at the girl with bright happy eyes! We see flowers, books, and our friends with our eyes. Say: "I see with my eyes."', imageUrl: imgTlhEyes, isOriginalPdf: false },
      { id: 's5-bb-ears', title: 'Ears — I hear with my ears.', word: 'Ears', sentence: 'I hear with my ears.', question: 'What sound is the girl listening to?', teacherNoteKn: 'ಕಿವಿಯ ಚಿತ್ರ ತೋರಿಸಿ "hear" ಅಭ್ಯಾಸ ಮಾಡಿ.', teacherScriptEn: 'Look! The girl is cupping her hands behind her ears to hear the sweet bird song. Say together: "I hear with my ears."', imageUrl: imgTlhEars, isOriginalPdf: false },
      { id: 's5-bb-nose', title: 'Nose — I smell with my nose.', word: 'Nose', sentence: 'I smell with my nose.', question: 'Do flowers smell sweet?', teacherNoteKn: 'ಮೂಗಿನ ಚಿತ್ರ ತೋರಿಸಿ ಓದಿಸಿ.', teacherScriptEn: 'Look at the smiling boy smelling a red rose! Breathe in gently with me. Say: "I smell with my nose."', imageUrl: imgTlhNose, isOriginalPdf: false },
      { id: 's5-bb-mouth', title: 'Mouth — I eat with my mouth.', word: 'Mouth', sentence: 'I eat with my mouth.', question: 'What is your favourite healthy fruit to eat?', teacherNoteKn: 'ಬಾಯಿಯ ಚಿತ್ರ ತೋರಿಸಿ ಓದಿಸಿ.', teacherScriptEn: 'See the happy girl biting a juicy red apple! We eat healthy food with our mouth. Say: "I eat with my mouth."', imageUrl: imgTlhMouth, isOriginalPdf: false },
      { id: 's5-bb-skin', title: 'Skin — I feel with my skin.', word: 'Skin', sentence: 'I feel with my skin.', question: 'Does soft cotton feel gentle on your skin?', teacherNoteKn: 'ಚರ್ಮದ ಸ್ಪರ್ಶ ಅನುಭವವನ್ನು ತಿಳಿಸಿ.', teacherScriptEn: 'Look at the child feeling a soft white cotton ball and a smooth leaf on her arm! Our skin helps us feel soft, hard, hot, and cold. Say: "I feel with my skin."', imageUrl: imgTlhS5SkinFeel, isOriginalPdf: false },
      { id: 's5-bb-senses', title: 'Five Sense Organs Big Book', word: '5 Senses', sentence: 'I see, hear, smell, eat, and feel!', question: 'Which organ helps us feel cold water?', teacherNoteKn: 'ಬಣ್ಣದ ಚಿತ್ರ ತೋರಿಸಿ ಪ್ರತಿ ವಾಕ್ಯವನ್ನು ಪುನರಾವರ್ತಿಸಿ.', teacherScriptEn: 'Let us say all five sentences together! See with eyes, hear with ears, smell with nose, eat with mouth, and feel with skin!', imageUrl: imgSenseOrgans, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Eyes', text: 'I see with my eyes.' },
      { label: 'Ears', text: 'I hear with my ears.' },
      { label: 'Nose', text: 'I smell with my nose.' },
      { label: 'Mouth', text: 'I eat with my mouth.' },
      { label: 'Skin', text: 'I feel with my skin.' },
    ],
    checkQuestions: [
      { id: 's5-q1', format: 'match_pairs', prompt: 'Match each sense organ with its job:', promptKn: 'ಪ್ರತಿ ಜ್ಞಾನೇಂದ್ರಿಯವನ್ನು ಅದರ ಕೆಲಸದೊಂದಿಗೆ ಹೊಂದಿಸಿ:', matchPairs: [{ left: 'Eyes', right: 'See' }, { left: 'Ears', right: 'Hear' }, { left: 'Nose', right: 'Smell' }, { left: 'Mouth', right: 'Eat' }, { left: 'Skin', right: 'Feel' }], correctAnswer: 'Done', teacherExplanation: 'Eyes see, ears hear, nose smells, mouth eats, and skin feels!' },
      { id: 's5-q2', format: 'fill_blank', prompt: 'Look at the picture and complete: "I feel soft cotton with my ______."', imageUrl: imgTlhS5SkinFeel, imageAlt: 'Child feeling soft cotton on her skin', wordBank: ['skin', 'ears', 'nose'], correctAnswer: 'skin', hint: 'Starts with s-k...', teacherExplanation: 'I feel with my skin!' },
      { id: 's5-q3', format: 'mcq', prompt: 'Look at the picture. I ______ a sweet flower with my nose.', imageUrl: imgTlhNose, imageAlt: 'Boy smelling a red rose', options: ['smell', 'see', 'hear'], correctAnswer: 'smell', teacherExplanation: 'We smell flowers and food with our nose.' },
      { id: 's5-q4', format: 'true_false', prompt: 'True or False: I hear a bird song with my mouth.', options: ['True', 'False'], correctAnswer: 'False', teacherExplanation: 'We hear sounds with our ears, not our mouth!' },
      { id: 's5-q5', format: 'yes_no', prompt: 'Can we see a colourful rainbow with our eyes?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! I see with my eyes.' },
    ],
    revisionSummary: 'We read all 5 textbook sentences: see (eyes), hear (ears), smell (nose), eat (mouth), and feel (skin).',
    revisionSummaryKn: 'ನಾವು 5 ಜ್ಞಾನೇಂದ್ರಿಯಗಳ ವಾಕ್ಯಗಳನ್ನು ಓದುವುದನ್ನು ಕಲಿತೆವು.',
  },

  // SCENE 6
  {
    id: 'tlh-s6',
    sceneNumber: 6,
    title: 'My Hand',
    titleKn: 'ನನ್ನ ಕೈ (ಚಿತ್ರ ಮತ್ತು ಅಲಂಕಾರ ಚಟುವಟಿಕೆ)',
    pagesLabel: 'Page 8',
    pdfPages: [8],
    coverImage: imgAnandiPainting,
    accentColor: '#DB2777',
    activityKind: 'hand_canvas',
    warmUp: {
      type: 'Find & Compare',
      title: 'Count Your Fingers!',
      titleKn: 'ನಿಮ್ಮ ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿ!',
      duration: '2 mins',
      prompt: 'Hold up ONE hand and wiggle all 5 fingers! Now compare your hand size with your friend next to you!',
      promptKn: 'ಒಂದು ಕೈಯನ್ನು ಎತ್ತಿ 5 ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿ! ಪಕ್ಕದ ಗೆಳೆಯನ ಕೈಯೊಂದಿಗೆ ಹೋಲಿಸಿ ನೋಡಿ!',
      actionCue: '✋ 1 - 2 - 3 - 4 - 5 fingers!',
    },
    objectives: [
      'Follow simple step-by-step craft instructions.',
      'Trace and decorate a hand outline creatively.',
      'Compare hand size with a friend using polite words.',
    ],
    keyWords: ['palm', 'box', 'outline', 'colours', 'bindis', 'compare', 'drawing'],
    importantSentences: [
      'Place one palm in the centre of the box given below.',
      'With your other hand, draw an outline.',
      'Decorate the hand with colours, coloured paper bits, bindis or anything else.',
      'Now compare your drawing with your friend’s drawing.',
    ],
    teachingSteps: [
      { id: 's6-step1', stepNumber: 1, label: 'Place Your Palm', teacherInstructionKn: 'ಪುಟ 8 ರ ಚೌಕದ ಮಧ್ಯದಲ್ಲಿ ಒಂದು ಹಸ್ತವನ್ನು ಇಡಲು ಹೇಳಿ.', explainScriptEn: 'Children, open your hand flat like a star! Place your palm right in the middle of the white box and keep your fingers nicely spread apart.', englishContent: 'Place one palm in the centre of the box given below.', action: 'Demonstrate placing your flat palm on the paper/board.', expectedResponse: 'Children place one palm inside the box.', audioText: 'Place one palm in the centre of the box given below.', emoji: '✋' },
      { id: 's6-step2', stepNumber: 2, label: 'Draw Outline', teacherInstructionKn: 'ಇನ್ನೊಂದು ಕೈಯಿಂದ ಪೆನ್ಸಿಲ್ ಹಿಡಿದು ಬೆರಳುಗಳ ಸುತ್ತ ಗೆರೆ ಎಳೆಯಿರಿ.', explainScriptEn: 'Keep your flat hand still! With your other hand, hold a pencil or crayon and trace slowly around every single finger — thumb, pointer, middle, ring, and little finger!', englishContent: 'With your other hand, draw an outline.', action: 'Slowly trace around all five fingers.', expectedResponse: 'Hand outline is drawn clearly.', audioText: 'With your other hand, draw an outline.', emoji: '✏️' },
      { id: 's6-step3', stepNumber: 3, label: 'Decorate!', teacherInstructionKn: 'ಬಣ್ಣಗಳು, ಬಣ್ಣದ ಕಾಗದದ ತುಂಡುಗಳು ಅಥವಾ ಬಿಂದಿಗಳಿಂದ ಅಲಂಕರಿಸಿ.', explainScriptEn: 'Now comes the fun art part! Make your hand drawing look bright and pretty using colours, small coloured paper bits, or shiny bindis!', englishContent: 'Decorate the hand with colours, coloured paper bits, bindis or anything else.', action: 'Use the digital canvas below to colour and place bindis!', expectedResponse: 'Colourful decorated hand drawing.', audioText: 'Decorate the hand with colours, coloured paper bits, bindis or anything else.', emoji: '🎨' },
      { id: 's6-step4', stepNumber: 4, label: 'Compare Drawings', teacherInstructionKn: 'ನಿಮ್ಮ ಚಿತ್ರವನ್ನು ನಿಮ್ಮ ಗೆಳೆಯನ ಚಿತ್ರದೊಂದಿಗೆ ಹೋಲಿಸಿ ನೋಡಿ.', explainScriptEn: 'Hold up your lovely artwork and show your friend! Look kindly at each other’s drawings — whose hand is bigger, whose is smaller, and which colours did you pick?', englishContent: 'Now compare your drawing with your friend’s drawing.', action: 'Ask: "Whose hand is bigger? Whose is smaller?"', expectedResponse: 'Children compare respectfully and joyfully.', audioText: 'Now compare your drawing with your friend’s drawing.', emoji: '🤝' },
    ],
    bigBookSlides: [
      { id: 's6-bb-p8', title: 'Textbook Page 8 — My Hand', sentence: 'Place one palm in the centre of the box and draw an outline.', question: 'What can we use to decorate the hand?', teacherNoteKn: 'ಮಕ್ಕಳಿಗೆ ತಮ್ಮ ಪುಸ್ತಕದಲ್ಲೂ ಅಥವಾ ಕೆಳಗಿನ ಕ್ಯಾನ್ವಾಸ್‌ನಲ್ಲೂ ಚಿತ್ರ ಬಿಡಿಸಲು ಹೇಳಿ.', teacherScriptEn: 'Look at Page 8! Today we are going to trace our very own hand inside the box and make it bright and colourful.', pdfPage: 8, isOriginalPdf: true },
      { id: 's6-bb-trace', title: 'Trace Your Hand Outline', word: 'Trace', sentence: 'Keep one palm flat and draw around your fingers slowly.', question: 'How many fingers are you tracing?', teacherNoteKn: 'ಹಸ್ತವನ್ನು ಚಪ್ಪಟೆಯಾಗಿ ಇಟ್ಟು ನಿಧಾನವಾಗಿ ಗೆರೆ ಎಳೆಯುವುದು ತೋರಿಸಿ.', teacherScriptEn: 'See how nicely the child holds one palm flat on the white sheet and traces around all five fingers with a blue crayon! Look at the coloured paper bits and shiny bindis ready to decorate.', imageUrl: imgTlhS6HandOutline, isOriginalPdf: false },
      { id: 's6-bb-art', title: 'Colourful Art Big Book', word: 'Decorate', sentence: 'Decorate your hand with colours and bindis!', question: 'Which colour is your favourite?', teacherNoteKn: 'ಬಣ್ಣಗಳ ಹೆಸರುಗಳನ್ನು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳಿಸಿ.', teacherScriptEn: 'Have fun decorating your drawing! Name your favourite colours aloud in English — red, blue, yellow, green, or pink!', imageUrl: imgAnandiPainting, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Step 1', text: 'Place one palm in the centre of the box given below.' },
      { label: 'Step 2', text: 'With your other hand, draw an outline.' },
      { label: 'Step 3', text: 'Decorate the hand with colours, coloured paper bits, bindis or anything else.' },
      { label: 'Step 4', text: 'Now compare your drawing with your friend’s drawing.' },
    ],
    checkQuestions: [
      { id: 's6-q1', format: 'mcq', prompt: 'Look at the picture. How many fingers are on one hand (including the thumb)?', imageUrl: imgTlhS6HandOutline, imageAlt: 'Hand outline tracing', options: ['4', '5', '6'], correctAnswer: '5', teacherExplanation: 'We have 5 fingers on each hand!' },
      { id: 's6-q2', format: 'yes_no', prompt: 'Can we decorate our hand drawing with colours and bindis?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! Colours, coloured paper bits, and bindis make it lovely.' },
      { id: 's6-q3', format: 'mcq', prompt: 'What should we do FIRST when tracing our hand?', options: ['Place our hand flat on the paper', 'Cut the paper', 'Close the book'], correctAnswer: 'Place our hand flat on the paper', teacherExplanation: 'First place one hand flat, then trace around it neatly.' },
      { id: 's6-q4', format: 'true_false', prompt: 'True or False: After decorating, we can compare our hand drawing with a friend’s.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Comparing drawings with friends is Step 4.' },
      { id: 's6-q5', format: 'oral_action', prompt: 'Show your decorated hand drawing to a friend and name one colour you used!', correctAnswer: 'Done', teacherExplanation: 'Great speaking and sharing practice.' },
    ],
    revisionSummary: 'We followed 4 creative steps to trace, decorate, and compare our hand drawing!',
    revisionSummaryKn: 'ನಾವು 4 ಹಂತಗಳಲ್ಲಿ ನಮ್ಮ ಕೈಯ ಚಿತ್ರ ಬಿಡಿಸಿ, ಅಲಂಕರಿಸಿ ಗೆಳೆಯರೊಂದಿಗೆ ಹೋಲಿಸಿದೆವು!',
  },

  // SCENE 7
  {
    id: 'tlh-s7',
    sceneNumber: 7,
    title: 'Washing Hands',
    titleKn: 'ಕೈ ತೊಳೆಯುವುದು (4 ಹಂತಗಳು)',
    pagesLabel: 'Page 9',
    pdfPages: [9],
    coverImage: imgWashingHands,
    accentColor: '#0284C7',
    activityKind: 'wash_sequence',
    warmUp: {
      type: 'Action & Movement',
      title: 'Pretend to Wash!',
      titleKn: 'ಕೈ ತೊಳೆಯುವ ಅಭಿನಯ ಮಾಡಿ!',
      duration: '2 mins',
      prompt: 'When should we wash our hands? Before eating! After playing! Let us rub imaginary soap on our palms!',
      promptKn: 'ನಾವು ಯಾವಾಗ ಕೈ ತೊಳೆಯಬೇಕು? ಊಟಕ್ಕೆ ಮೊದಲು! ಆಟದ ನಂತರ! ಬನ್ನಿ ಸಾಬೂನು ಹಚ್ಚುವ ಅಭಿನಯ ಮಾಡೋಣ!',
      actionCue: '🚰 Open tap → 🧼 Soap → 🫧 Fingers → ✨ Rinse!',
    },
    objectives: [
      'List all 4 healthy steps of washing hands in exact order.',
      'Listen and act out each handwashing instruction.',
      'Understand why clean hands keep us healthy.',
    ],
    keyWords: ['tap', 'water', 'soap', 'rub', 'fingers', 'rinse', 'clean'],
    importantSentences: [
      '1. Open the tap or pour water on your hands.',
      '2. Rub soap on your hands.',
      '3. Wash between the fingers.',
      '4. Rinse your hands again.',
    ],
    teachingSteps: [
      { id: 's7-step1', stepNumber: 1, label: 'Step 1: Water', teacherInstructionKn: 'ಮೊದಲ ಚಿತ್ರ ತೋರಿಸಿ ನೀರು ಹಾಕುವ ಅಭಿನಯ ಮಾಡಿಸಿ.', explainScriptEn: 'Let us learn how to keep our hands clean and healthy! Step 1: Open the tap gently or pour clean water on your hands so they are wet.', englishContent: '1. Open the tap or pour water on your hands.', action: 'Pretend to turn on a tap and wet hands.', expectedResponse: 'Open the tap or pour water.', audioText: 'Step 1. Open the tap or pour water on your hands.', emoji: '🚰' },
      { id: 's7-step2', stepNumber: 2, label: 'Step 2: Soap', teacherInstructionKn: 'ಎರಡನೇ ಚಿತ್ರ ತೋರಿಸಿ ಸಾಬೂನು ಉಜ್ಜುವ ಅಭಿನಯ ಮಾಡಿ.', explainScriptEn: 'Step 2: Take soap and rub both palms together! Watch nice soft white bubbles appear. Bubbles wash tiny dirt and germs away!', englishContent: '2. Rub soap on your hands.', action: 'Rub palms together gently.', expectedResponse: 'Rub soap on your hands.', audioText: 'Step 2. Rub soap on your hands.', emoji: '🧼' },
      { id: 's7-step3', stepNumber: 3, label: 'Step 3: Fingers', teacherInstructionKn: 'ಬೆರಳುಗಳ ನಡುವೆ ಚೆನ್ನಾಗಿ ಉಜ್ಜಿ ತೊಳೆಯುವುದು ತೋರಿಸಿ.', explainScriptEn: 'Step 3: Do not forget between your fingers! Lock your fingers together and scrub gently between every finger and thumb.', englishContent: '3. Wash between the fingers.', action: 'Interlock fingers and scrub cleanly.', expectedResponse: 'Wash between the fingers.', audioText: 'Step 3. Wash between the fingers.', emoji: '🫧' },
      { id: 's7-step4', stepNumber: 4, label: 'Step 4: Rinse', teacherInstructionKn: 'ಕೊನೆಯಲ್ಲಿ ಮತ್ತೊಮ್ಮೆ ನೀರಿನಿಂದ ಕೈ ತೊಳೆದು ಶುದ್ಧವಾಗಿರಿಸಿ.', explainScriptEn: 'Step 4: Now rinse your hands with clean water until all the soap bubbles go away! Look at your clean, fresh hands — well done!', englishContent: '4. Rinse your hands again.', action: 'Rinse under imaginary water and shake gently.', expectedResponse: 'Rinse your hands again.', audioText: 'Step 4. Rinse your hands again.', emoji: '✨' },
    ],
    bigBookSlides: [
      { id: 's7-bb-p9', title: 'Textbook Page 9 — Washing Hands', sentence: 'Follow steps 1, 2, 3, and 4 every time you wash your hands!', question: 'What comes right after rubbing soap on your hands?', teacherNoteKn: 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕದ 4 ಚಿತ್ರಗಳನ್ನು ಕ್ರಮವಾಗಿ ತೋರಿಸಿ.', teacherScriptEn: 'Look at the four pictures on Page 9! Let us say each step in order: water, soap, between fingers, and rinse!', pdfPage: 9, isOriginalPdf: true },
      { id: 's7-bb-bubbles', title: 'Wash Between Fingers with Soap', word: 'Soap & Bubbles', sentence: 'Rub soap and wash between all your fingers!', question: 'Why should we wash between our fingers?', teacherNoteKn: 'ಸಾಬೂನು ಹಚ್ಚಿ ಬೆರಳುಗಳ ನಡುವೆ ತೊಳೆಯುವುದನ್ನು ತೋರಿಸಿ.', teacherScriptEn: 'Look at the boy at the handwashing station! He is scrubbing lots of foamy soap bubbles between his fingers to keep germs away.', imageUrl: imgTlhS7WashBubbles, isOriginalPdf: false },
      { id: 's7-bb-clean', title: 'Clean Hands Big Book', word: 'Healthy Habit', sentence: 'Clean hands keep germs away!', question: 'When should we wash our hands?', teacherNoteKn: 'ಊಟಕ್ಕೆ ಮೊದಲು ಕೈ ತೊಳೆಯುವ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ತಿಳಿಸಿ.', teacherScriptEn: 'Always remember: wash your hands with soap before eating food and after playing outside!', imageUrl: imgWashingHands, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Step 1', text: 'Open the tap or pour water on your hands.' },
      { label: 'Step 2', text: 'Rub soap on your hands.' },
      { label: 'Step 3', text: 'Wash between the fingers.' },
      { label: 'Step 4', text: 'Rinse your hands again.' },
    ],
    checkQuestions: [
      { id: 's7-q1', format: 'mcq', prompt: 'What do we do FIRST when washing our hands?', options: ['Open the tap / pour water', 'Rinse hands again', 'Wash between fingers'], correctAnswer: 'Open the tap / pour water', teacherExplanation: 'First we wet our hands with clean water!' },
      { id: 's7-q2', format: 'mcq', prompt: 'Look at the picture. What comes right AFTER "Rub soap on your hands"?', imageUrl: imgTlhS7WashBubbles, imageAlt: 'Boy washing hands with soap bubbles', options: ['Wash between the fingers', 'Open the tap', 'Eat food'], correctAnswer: 'Wash between the fingers', teacherExplanation: 'Step 3 is: Wash between the fingers.' },
      { id: 's7-q3', format: 'true_false', prompt: 'True or False: We should rinse our hands with water at the end.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Step 4 is to rinse your hands again with clean water.' },
      { id: 's7-q4', format: 'yes_no', prompt: 'Should we wash our hands with soap before eating food?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! Clean hands keep germs away before eating.' },
      { id: 's7-q5', format: 'match_pairs', prompt: 'Match each step number with the handwashing action:', matchPairs: [{ left: 'Step 1', right: 'Pour water / open tap' }, { left: 'Step 2', right: 'Rub soap on hands' }, { left: 'Step 3', right: 'Wash between fingers' }, { left: 'Step 4', right: 'Rinse hands again' }], correctAnswer: 'Done', teacherExplanation: 'Water → Soap → Between fingers → Rinse!' },
    ],
    revisionSummary: 'We learned and arranged all 4 steps of washing hands: Water → Soap → Between fingers → Rinse!',
    revisionSummaryKn: 'ನಾವು ಕೈ ತೊಳೆಯುವ 4 ಆರೋಗ್ಯಕರ ಹಂತಗಳನ್ನು ಕ್ರಮವಾಗಿ ಕಲಿತೆವು!',
  },

  // SCENE 8
  {
    id: 'tlh-s8',
    sceneNumber: 8,
    title: 'Alphabet Song and Writing',
    titleKn: 'ವರ್ಣಮಾಲೆ ಹಾಡು ಮತ್ತು ಬರವಣಿಗೆ (Aa–Ff)',
    pagesLabel: 'Page 10',
    pdfPages: [10],
    coverImage: imgAlphabetAf,
    accentColor: '#EA580C',
    activityKind: 'alphabet_af',
    warmUp: {
      type: 'Sing Along',
      title: 'Air Writing Warm-Up!',
      titleKn: 'ಗಾಳಿಯಲ್ಲಿ ಅಕ್ಷರ ಬರೆಯಿರಿ!',
      duration: '2 mins',
      prompt: 'Hold your magic finger in the air and draw a big letter A! Now try B and C!',
      promptKn: 'ಬೆರಳಿನಿಂದ ಗಾಳಿಯಲ್ಲಿ ದೊಡ್ಡ A, B, C ಅಕ್ಷರಗಳನ್ನು ಬರೆಯಿರಿ!',
      actionCue: '✍️ Air-write: A → B → C!',
    },
    objectives: [
      'Sing the textbook Alphabet Song happily.',
      'Recognise capital and small letters: Aa, Bb, Cc, Dd, Ee, Ff.',
      'Trace and practice writing Aa–Ff following stroke directions.',
    ],
    keyWords: ['Aa', 'Bb', 'Cc', 'Dd', 'Ee', 'Ff', 'alphabet', 'letter'],
    importantSentences: [
      'A B C D E F G, H I J K L M N O P.',
      'L M N O P, Q R S T, U V W X Y Z.',
      'X Y Z, Sugar on bread.',
      'Next day morning, come to me.',
      'We will learn the A B C...',
      'Happy, happy we shall be, when we know the A B C....',
    ],
    teachingSteps: [
      { id: 's8-step1', stepNumber: 1, label: 'Alphabet Song', teacherInstructionKn: 'ಪುಟ 10 ರಲ್ಲಿರುವ ಇಡೀ Alphabet Song ಅನ್ನು ಲಯಬದ್ಧವಾಗಿ ಹಾಡಿಸಿ.', explainScriptEn: 'Children, let us sing the happy Alphabet Song together! Clap softly to the beat as we sing from A all the way to Z — "X Y Z, Sugar on bread!"', englishContent: 'A B C D E F G ... X Y Z, Sugar on bread, Next day morning come to me, We will learn the A B C... Happy, happy we shall be, When we know the A B C....', action: 'Clap in rhythm while singing A–Z!', expectedResponse: 'Whole class sings the Alphabet Song.', audioText: 'A B C D E F G, H I J K L M N O P. L M N O P, Q R S T, U V W X Y Z. X Y Z, Sugar on bread. Next day morning, come to me. We will learn the A B C. Happy, happy we shall be, when we know the A B C.', emoji: '🎵' },
      { id: 's8-step2', stepNumber: 2, label: 'Capital & Small', teacherInstructionKn: 'ದೊಡ್ಡ ಅಕ್ಷರ (Capital) ಮತ್ತು ಚಿಕ್ಕ ಅಕ್ಷರ (Small) ಜೋಡಿಗಳನ್ನು ತೋರಿಸಿ.', explainScriptEn: 'Every letter has a Big (Capital) form and a Little (Small) form! Point with me: Big A, small a. Big B, small b. Big C, small c. Big D, small d. Big E, small e. Big F, small f!', englishContent: 'Aa · Bb · Cc · Dd · Ee · Ff', action: 'Point to each pair on the board/PDF page 10.', expectedResponse: 'Big A, small a ... Big F, small f!', audioText: 'Capital A, small a. Capital B, small b. Capital C, small c. Capital D, small d. Capital E, small e. Capital F, small f.', emoji: '🔤' },
      { id: 's8-step3', stepNumber: 3, label: 'Trace & Write', teacherInstructionKn: 'ಪುಟ 10 ರ ಬಾಣದ ಗುರುತುಗಳ (stroke directions) ಪ್ರಕಾರ ಕೆಳಗಿನ Tracing Pad ನಲ್ಲಿ ಬರೆಸಿ.', explainScriptEn: 'Hold up your magic finger! First trace each letter in the air following the little arrows, and then write Aa to Ff neatly on your sheet!', englishContent: 'Follow the arrows carefully to write Aa, Bb, Cc, Dd, Ee, Ff.', action: 'Use the interactive tracing canvas below!', expectedResponse: 'Children trace capital and small letters neatly.', audioText: 'Follow the arrows carefully to write A, B, C, D, E, and F.', emoji: '✍️' },
    ],
    bigBookSlides: [
      { id: 's8-bb-p10', title: 'Textbook Page 10 — Alphabet Song & Aa–Ff', sentence: 'Sing the Alphabet song and trace Aa, Bb, Cc, Dd, Ee, Ff.', question: 'What is the small letter for "B"?', teacherNoteKn: 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕದ ಬಾಣದ ಗುರುತುಗಳ (stroke arrows) ಕಡೆ ಗಮನ ಕೊಡಿಸಿ.', teacherScriptEn: 'Look at Page 10! First let us sing the Alphabet Song happily, then look closely at the little arrows showing how to write A to F.', pdfPage: 10, isOriginalPdf: true },
      { id: 's8-bb-af', title: 'Aa–Ff Big Book Chart', word: 'Aa – Ff', sentence: 'Capital and small letters together!', question: 'Which letter comes after D?', teacherNoteKn: 'ದೊಡ್ಡ ಮತ್ತು ಚಿಕ್ಕ ಅಕ್ಷರಗಳ ವ್ಯತ್ಯಾಸ ತೋರಿಸಿ.', teacherScriptEn: 'Look at the big and small letter pairs side by side! Can you spot Capital D and small d?', imageUrl: imgAlphabetAf, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Alphabet Song', text: 'A B C D E F G, H I J K L M N O P. L M N O P, Q R S T, U V W X Y Z. X Y Z, Sugar on bread. Next day morning, come to me. We will learn the A B C. Happy, happy we shall be, when we know the A B C.' },
      { label: 'Letters Aa–Ff', text: 'A, B, C, D, E, F' },
    ],
    checkQuestions: [
      { id: 's8-q1', format: 'mcq', prompt: 'Which small letter matches capital "D"?', options: ['d', 'b', 'f'], correctAnswer: 'd', teacherExplanation: 'D (capital) matches d (small)!' },
      { id: 's8-q2', format: 'fill_blank', prompt: 'Fill the missing letter in order: A, B, ___, D, E, F', wordBank: ['C', 'G', 'A'], correctAnswer: 'C', hint: 'Between B and D', teacherExplanation: 'C comes between B and D!' },
      { id: 's8-q3', format: 'mcq', prompt: 'Complete the Alphabet Song line: "X Y Z, Sugar on ______."', options: ['bread', 'head', 'bed'], correctAnswer: 'bread', teacherExplanation: 'X Y Z, Sugar on bread!' },
      { id: 's8-q4', format: 'match_pairs', prompt: 'Match each CAPITAL letter with its small letter:', matchPairs: [{ left: 'A', right: 'a' }, { left: 'B', right: 'b' }, { left: 'E', right: 'e' }, { left: 'F', right: 'f' }], correctAnswer: 'Done', teacherExplanation: 'A–a, B–b, E–e, and F–f!' },
      { id: 's8-q5', format: 'true_false', prompt: 'True or False: The small letter for capital "B" is "b".', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Capital B pairs with small b.' },
    ],
    revisionSummary: 'We sang the Alphabet Song and practiced matching & tracing capital and small letters Aa to Ff.',
    revisionSummaryKn: 'ನಾವು Alphabet Song ಹಾಡಿ Aa–Ff ಅಕ್ಷರಗಳನ್ನು ಗುರುತಿಸಿ ಬರೆಯಲು ಕಲಿತೆವು.',
  },

  // SCENE 9
  {
    id: 'tlh-s9',
    sceneNumber: 9,
    title: 'Alphabet Phonics (A–Z)',
    titleKn: 'ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡು (a–z)',
    pagesLabel: 'Pages 11–12',
    pdfPages: [11, 12],
    coverImage: imgCapS5AaLlWords,
    accentColor: '#4F46E5',
    activityKind: 'phonics_az',
    warmUp: {
      type: 'Sound Warm-Up',
      title: 'Initial Sound Echo!',
      titleKn: 'ಮೊದಲ ಅಕ್ಷರದ ಧ್ವನಿ ಹೇಳಿ!',
      duration: '2 mins',
      prompt: 'Listen to the starting sound! "a... a... ant!", "b... b... bag!", "c... c... cat!" Say it with a bouncy beat!',
      promptKn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗಮನಿಸಿ: "a... a... ant!", "b... b... bag!", "c... c... cat!"',
      actionCue: '🎤 Tap your knees on every sound!',
    },
    objectives: [
      'Sing the phonics song for all 26 letters from A to Z.',
      'Connect each textbook letter with its exact picture and word.',
      'Notice the initial sound of every word clearly.',
    ],
    keyWords: ALPHABET_PHONICS_AZ.map((x) => x.word),
    importantSentences: [
      'a is for ant... a... a... ant.',
      'm is for mango... m... m... mango.',
      's is for sun... s... s... sun.',
      'z is for zebra... z... z... zebra.',
    ],
    teachingSteps: [
      { id: 's9-step1', stepNumber: 1, label: 'Letters a–m (p.11)', teacherInstructionKn: 'ಪುಟ 11 ರ a ಇಂದ m ವರೆಗಿನ ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡನ್ನು ಒಂದೊಂದಾಗಿ ಹಾಡಿಸಿ.', explainScriptEn: 'Every letter makes a special sound! Listen to the first sound of each word from "a" to "m": a-a-ant, b-b-bag, c-c-cat... all the way to m-m-mango! Say it with a bouncy beat!', englishContent: 'a-ant, b-bag, c-cat, d-dog, e-egg, f-fish, g-goat, h-hut, i-ice-cube, j-jug, k-kite, l-lion, m-mango.', action: 'Tap each card in the A–Z Phonics Board below!', expectedResponse: 'Children repeat sound + word for a–m.', audioText: 'a is for ant. b is for bag. c is for cat. d is for dog. e is for egg. f is for fish. g is for goat. h is for hut. i is for ice-cube. j is for jug. k is for kite. l is for lion. m is for mango.', emoji: '🅰️' },
      { id: 's9-step2', stepNumber: 2, label: 'Letters n–z (p.12)', teacherInstructionKn: 'ಪುಟ 12 ರ n ಇಂದ z ವರೆಗಿನ ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡನ್ನು ಕಲಿಸಿ.', explainScriptEn: 'Now let us sing the second half from "n" to "z"! Point to your nose for n-n-nose, pretend to hold an umbrella for u-u-umbrella, and finish loudly with z-z-zebra!', englishContent: 'n-nose, o-orange, p-parrot, q-quilt, r-rat, s-sun, t-table, u-umbrella, v-van, w-well, x-x-ray, y-yarn, z-zebra.', action: 'Emphasize the first sound loudly!', expectedResponse: 'Children repeat sound + word for n–z.', audioText: 'n is for nose. o is for orange. p is for parrot. q is for quilt. r is for rat. s is for sun. t is for table. u is for umbrella. v is for van. w is for well. x is for x-ray. y is for yarn. z is for zebra.', emoji: '🇿' },
      { id: 's9-step3', stepNumber: 3, label: 'Phonics Sound Game', teacherInstructionKn: 'ಯಾವುದಾದರೂ ಅಕ್ಷರ ತೋರಿಸಿ ಅದರ ಮೊದಲ ಶಬ್ದ ಮತ್ತು ಚಿತ್ರದ ಹೆಸರನ್ನು ಕೇಳಿ.', explainScriptEn: 'Game time! Listen carefully to the beginning sound I say, and shout out the matching picture word from Pages 11 and 12!', englishContent: 'Listen to the letter sound and pick the matching picture word!', action: 'Play the Quick Phonics Game below.', expectedResponse: 'Children identify initial sounds accurately.', audioText: 'Listen to the letter sound and pick the matching picture word!', emoji: '🎧' },
    ],
    bigBookSlides: [
      { id: 's9-bb-p11', title: 'Textbook Page 11 — Phonics Song (a–m)', sentence: 'Sing the alphabet phonics song for letters a to m.', question: 'What is "m" for?', teacherNoteKn: 'ಮೊದಲ ಧ್ವನಿಯನ್ನು ಒತ್ತಿ ಉಚ್ಚರಿಸಿ.', teacherScriptEn: 'Look at Page 11! Point to each picture from ant to mango and repeat the starting sound happily with me.', pdfPage: 11, isOriginalPdf: true },
      { id: 's9-bb-p12', title: 'Textbook Page 12 — Phonics Song (n–z)', sentence: 'Sing the alphabet phonics song for letters n to z.', question: 'What is "u" for?', teacherNoteKn: 'ಪುಟ 12 ರ ಎಲ್ಲಾ 13 ಪದಗಳನ್ನು ಮಕ್ಕಳಿಂದ ಓದಿಸಿ.', teacherScriptEn: 'Now look at Page 12! From nose all the way to zebra — let us say each letter sound clearly together!', pdfPage: 12, isOriginalPdf: true },
      { id: 's9-bb-al', title: 'Alphabet Picture Words (Aa–Ll)', word: 'Aa – Ll', sentence: 'Ant, Bee, Cat, Dog, Elephant, Fish, Goat, Hen, Inkpot, Jug, Kite, Lion.', question: 'Point to the picture starting with "f" or "l"!', teacherNoteKn: 'ಚಿತ್ರ ನೋಡಿ ಮೊದಲ ಅಕ್ಷರ ಗುರುತಿಸಿ.', teacherScriptEn: 'Look at every clear picture from Ant to Lion! Can you spot the Fish and the Lion and say their starting sounds aloud?', imageUrl: imgCapS5AaLlWords, isOriginalPdf: false },
      { id: 's9-bb-mz', title: 'Alphabet Picture Words (Mm–Zz)', word: 'Mm – Zz', sentence: 'Monkey, Nest, Owl, Parrot, Quill, Rat, Snake, Tiger, Uniform, Van, Whale, X-ray, Yak, Zebra.', question: 'Find a word starting with "s" or "z"!', teacherNoteKn: 'ಚಿತ್ರ ನೋಡಿ ಮೊದಲ ಅಕ್ಷರ ಗುರುತಿಸಿ.', teacherScriptEn: 'Now explore Monkey all the way to Zebra! Can you spot the Snake and Zebra and say their starting sounds aloud?', imageUrl: imgCapS5MmZzWords, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Phonics a–f', text: 'a is for ant. b is for bag. c is for cat. d is for dog. e is for egg. f is for fish.' },
      { label: 'Phonics g–m', text: 'g is for goat. h is for hut. i is for ice-cube. j is for jug. k is for kite. l is for lion. m is for mango.' },
      { label: 'Phonics n–t', text: 'n is for nose. o is for orange. p is for parrot. q is for quilt. r is for rat. s is for sun. t is for table.' },
      { label: 'Phonics u–z', text: 'u is for umbrella. v is for van. w is for well. x is for x-ray. y is for yarn. z is for zebra.' },
    ],
    checkQuestions: [
      { id: 's9-q1', format: 'mcq', prompt: 'In our phonics chart, "m" is for ______.', options: ['mango', 'sun', 'kite'], correctAnswer: 'mango', teacherExplanation: 'm... m... mango!' },
      { id: 's9-q2', format: 'mcq', prompt: 'Which word starts with the letter "q"?', options: ['quilt', 'rat', 'van'], correctAnswer: 'quilt', teacherExplanation: 'q is for quilt!' },
      { id: 's9-q3', format: 'mcq', prompt: 'What is the starting letter of "umbrella"?', options: ['u', 'o', 'a'], correctAnswer: 'u', teacherExplanation: 'u is for umbrella!' },
      { id: 's9-q4', format: 'true_false', prompt: 'True or False: In the alphabet song, "z" is for zebra.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! z is for zebra.' },
      { id: 's9-q5', format: 'match_pairs', prompt: 'Match each letter with its phonics word:', matchPairs: [{ left: 'a', right: 'ant' }, { left: 'k', right: 'kite' }, { left: 's', right: 'sun' }, { left: 'p', right: 'parrot' }], correctAnswer: 'Done', teacherExplanation: 'a–ant, k–kite, s–sun, p–parrot!' },
    ],
    revisionSummary: 'We practiced all 26 A–Z alphabet phonics words and their initial sounds from Pages 11–12.',
    revisionSummaryKn: 'ನಾವು A ಯಿಂದ Z ವರೆಗಿನ ಎಲ್ಲಾ 26 ಅಕ್ಷರ ಧ್ವನಿ ಪದಗಳನ್ನು ಕಲಿತೆವು.',
  },

  // SCENE 10
  {
    id: 'tlh-s10',
    sceneNumber: 10,
    title: 'Letter Sounds (a–e)',
    titleKn: 'ಅಕ್ಷರಗಳ ಆರಂಭಿಕ ಧ್ವನಿಗಳು (a–e)',
    pagesLabel: 'Page 13',
    pdfPages: [13],
    coverImage: imgTlhS10SoundsAe,
    accentColor: '#B45309',
    activityKind: 'letter_sounds_ae',
    warmUp: {
      type: 'Listen and Identify',
      title: 'Guess the First Sound!',
      titleKn: 'ಮೊದಲ ಧ್ವನಿ ಊಹಿಸಿ!',
      duration: '2 mins',
      prompt: 'Listen: "ant... axe... arm!" What sound do you hear at the start of all three words?',
      promptKn: 'ಕೇಳಿ: "ant... axe... arm!" ಈ ಮೂರು ಪದಗಳ ಮೊದಲ ಧ್ವನಿ ಯಾವುದು?',
      actionCue: '👂 Say the first sound loudly!',
      quickQuestion: 'Which letter starts: bee, bag, boy?',
      quickOptions: ['b', 'd', 'e'],
      quickAnswer: 'b',
    },
    objectives: [
      'Hear and identify initial letter sounds for a, b, c, d, and e.',
      'Read all 15 picture words on Page 13.',
      'Match words that share the same beginning sound.',
    ],
    keyWords: ['axe', 'ant', 'arm', 'bag', 'bee', 'boy', 'cart', 'cap', 'cat', 'den', 'door', 'dog', 'egg', 'ear', 'elephant'],
    importantSentences: [
      'a: axe, ant, arm.',
      'b: bag, bee, boy.',
      'c: cart, cap, cat.',
      'd: den, door, dog.',
      'e: egg, ear, elephant.',
    ],
    teachingSteps: [
      { id: 's10-step1', stepNumber: 1, label: 'Sound a & b', teacherInstructionKn: 'ಪುಟ 13 ರ "a" ಮತ್ತು "b" ಕಾಲಂ ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಮೊದಲ ಧ್ವನಿ ಒತ್ತಿ ಹೇಳಿಸಿ.', explainScriptEn: 'Look at the first two rows on Page 13! Listen to the /a/ sound: axe, ant, arm. Now listen to the /b/ sound: bag, bee, boy! Say the first sound loudly with me!', englishContent: 'a — axe, ant, arm. b — bag, bee, boy.', action: 'Tap each picture card below to listen.', expectedResponse: 'a: axe, ant, arm! b: bag, bee, boy!', audioText: 'a: axe, ant, arm. b: bag, bee, boy.', emoji: '🪓' },
      { id: 's10-step2', stepNumber: 2, label: 'Sound c & d', teacherInstructionKn: '"c" ಮತ್ತು "d" ಅಕ್ಷರದಿಂದ ಶುರುವಾಗುವ ಪದಗಳನ್ನು ಓದಿಸಿ.', explainScriptEn: 'Great listening! Now listen to the crisp /c/ sound: cart, cap, cat. And now the /d/ sound: den, door, dog! Notice how each word in a group starts the same way!', englishContent: 'c — cart, cap, cat. d — den, door, dog.', action: 'Notice the sharp first sound /c/ and /d/.', expectedResponse: 'c: cart, cap, cat! d: den, door, dog!', audioText: 'c: cart, cap, cat. d: den, door, dog.', emoji: '🐱' },
      { id: 's10-step3', stepNumber: 3, label: 'Sound e', teacherInstructionKn: '"e" ಧ್ವನಿಯ 3 ಪದಗಳನ್ನು ಮಕ್ಕಳಿಂದ ಜೋರಾಗಿ ಹೇಳಿಸಿ.', explainScriptEn: 'Last sound on Page 13: the /e/ sound! Touch your ear and swing a big elephant trunk: egg, ear, elephant! Say all three together!', englishContent: 'e — egg, ear, elephant.', action: 'Point to your ear and pretend to swing an elephant trunk!', expectedResponse: 'e: egg, ear, elephant!', audioText: 'e: egg, ear, elephant.', emoji: '🐘' },
    ],
    bigBookSlides: [
      { id: 's10-bb-p13', title: 'Textbook Page 13 — Letter Sounds (a–e)', sentence: 'Say the words aloud focusing on the initial sound.', question: 'Which letter starts "door" and "den"?', teacherNoteKn: 'ಪ್ರತಿ ಕಾಲಂನ 3 ಪದಗಳ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಹೋಲಿಸಿ ತೋರಿಸಿ.', teacherScriptEn: 'Look at Page 13! Each row has three pictures starting with the very same letter sound. Let us read each row slowly together!', pdfPage: 13, isOriginalPdf: true },
      { id: 's10-bb-rhc', title: 'Beginning Sounds Big Book (a–e)', word: 'a – e', sentence: 'a: axe, ant, arm · b: bag, bee, boy · c: cart, cap, cat · d: den, door, dog · e: egg, ear, elephant!', question: 'Point to the row for "b" and read all three words!', teacherNoteKn: 'ಪ್ರತಿ ಸಾಲಿನ 3 ಚಿತ್ರಗಳ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಗುರುತಿಸಿ ಹೇಳಿಸಿ.', teacherScriptEn: 'Every row shows three matching picture words! Read row "a" — axe, ant, arm — all the way down to row "e" — egg, ear, elephant!', imageUrl: imgTlhS10SoundsAe, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'a words', text: 'axe, ant, arm' },
      { label: 'b words', text: 'bag, bee, boy' },
      { label: 'c words', text: 'cart, cap, cat' },
      { label: 'd words', text: 'den, door, dog' },
      { label: 'e words', text: 'egg, ear, elephant' },
    ],
    checkQuestions: [
      { id: 's10-q1', format: 'mcq', prompt: 'Which word begins with the "e" sound?', options: ['elephant', 'cat', 'door'], correctAnswer: 'elephant', teacherExplanation: 'e — egg, ear, elephant!' },
      { id: 's10-q2', format: 'mcq', prompt: 'Which starting letter is shared by: cart, cap, cat?', options: ['c', 'a', 'b'], correctAnswer: 'c', teacherExplanation: 'cart, cap, and cat all start with "c".' },
      { id: 's10-q3', format: 'mcq', prompt: 'Which word starts with the "d" sound?', options: ['den', 'bee', 'axe'], correctAnswer: 'den', teacherExplanation: 'd — den, door, dog!' },
      { id: 's10-q4', format: 'match_pairs', prompt: 'Match each starting letter with its word:', matchPairs: [{ left: 'a', right: 'axe' }, { left: 'b', right: 'bee' }, { left: 'c', right: 'cat' }, { left: 'd', right: 'dog' }, { left: 'e', right: 'egg' }], correctAnswer: 'Done', teacherExplanation: 'a–axe, b–bee, c–cat, d–dog, e–egg!' },
      { id: 's10-q5', format: 'true_false', prompt: 'True or False: Both "ant" and "arm" begin with the "a" sound.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! ant, axe, and arm all start with /a/.' },
    ],
    revisionSummary: 'We identified the initial sounds of all 15 textbook words for letters a, b, c, d, and e!',
    revisionSummaryKn: 'ನಾವು a, b, c, d, e ಅಕ್ಷರಗಳ 15 ಪದಗಳ ಆರಂಭಿಕ ಧ್ವನಿಗಳನ್ನು ಕಲಿತೆವು.',
  },

  // SCENE 11
  {
    id: 'tlh-s11',
    sceneNumber: 11,
    title: 'Odd One Out',
    titleKn: 'ಬೇರೆಯದನ್ನು ಗುರುತಿಸಿ (ಮೊದಲ ಧ್ವನಿ)',
    pagesLabel: 'Page 14',
    pdfPages: [14],
    coverImage: imgTlhS11OddOne,
    accentColor: '#BE123C',
    activityKind: 'odd_one_out',
    warmUp: {
      type: 'Picture Recognition',
      title: 'Spot the Different Sound!',
      titleKn: 'ಬೇರೆ ಧ್ವನಿ ಇರುವುದನ್ನು ಹುಡುಕಿ!',
      duration: '2 mins',
      prompt: 'Two friends start with the same sound. One friend has a different starting sound! Can you find the odd one out?',
      promptKn: 'ಎರಡು ಪದಗಳು ಒಂದೇ ಧ್ವನಿಯಿಂದ ಶುರುವಾಗುತ್ತವೆ. ಒಂದು ಮಾತ್ರ ಬೇರೆ! ಯಾವುದು ಎಂದು ಹುಡುಕಿ!',
      actionCue: '🕵️ Listen → Compare → Spot the odd one!',
    },
    objectives: [
      'Compare initial sounds of three words in a row.',
      'Identify the odd picture out based on its beginning sound.',
      'Explain simply why one word sounds different.',
    ],
    keyWords: ['bag', 'cap', 'balloon', 'apple', 'ant', 'clock', 'egg', 'dog', 'drum'],
    importantSentences: [
      'bag and balloon start with b. cap is the odd one out.',
      'apple and ant start with a. clock is the odd one out.',
      'dog and drum start with d. egg is the odd one out.',
    ],
    teachingSteps: [
      { id: 's11-step1', stepNumber: 1, label: 'Row 1: bag, cap, balloon', teacherInstructionKn: 'ಸಾಲು 1 ರ ಮೂರು ಪದಗಳನ್ನು ಜೋರಾಗಿ ಹೇಳಿಸಿ ಬೇರೆಯದನ್ನು ಕೇಳಿ.', explainScriptEn: 'Listen like a sound detective! Row 1: b-bag, c-cap, b-balloon. Two words start with /b/. Which one sounds different? Yes — "cap" is the odd one out!', englishContent: 'bag (b) · cap (c) · balloon (b). Which one sounds different?', action: 'Emphasize b-bag, c-cap, b-balloon.', expectedResponse: 'cap is the odd one out!', audioText: 'Row 1: bag, cap, balloon. Which one starts with a different sound?', emoji: '1️⃣' },
      { id: 's11-step2', stepNumber: 2, label: 'Row 2: apple, ant, clock', teacherInstructionKn: 'ಸಾಲು 2 ರಲ್ಲಿ apple ಮತ್ತು ant ಒಂದೇ ಧ್ವನಿ, clock ಬೇರೆ ಎಂದು ತೋರಿಸಿ.', explainScriptEn: 'Now try Row 2! Listen closely: a-apple, a-ant, c-clock. Which two are sound friends? Apple and ant! So which one is odd? "clock"!', englishContent: 'apple (a) · ant (a) · clock (c). Which one is odd?', action: 'Tap apple and ant together, then clock alone.', expectedResponse: 'clock is the odd one out!', audioText: 'Row 2: apple, ant, clock. Which one is the odd one out?', emoji: '2️⃣' },
      { id: 's11-step3', stepNumber: 3, label: 'Row 3: egg, dog, drum', teacherInstructionKn: 'ಸಾಲು 3 ರಲ್ಲಿ dog ಮತ್ತು drum ಒಂದೇ ಧ್ವನಿ, egg ಬೇರೆ ಎಂದು ತಿಳಿಸಿ.', explainScriptEn: 'Last row! Listen: e-egg, d-dog, d-drum. Dog and drum start with /d/. Which one is different? Yes, "egg" starts with /e/! Big clap, detectives!', englishContent: 'egg (e) · dog (d) · drum (d). Find the odd one out!', action: 'Children pick the odd picture in the activity below!', expectedResponse: 'egg is the odd one out!', audioText: 'Row 3: egg, dog, drum. Find the odd one out!', emoji: '3️⃣' },
    ],
    bigBookSlides: [
      { id: 's11-bb-p14', title: 'Textbook Page 14 — Odd One Out', sentence: 'Notice the initial sounds of the words in each row. Find the odd one out.', question: 'Why is "egg" the odd one out in Row 3?', teacherNoteKn: 'ಮಕ್ಕಳು ಸ್ವತಃ ಧ್ವನಿ ಹೇಳಿ ಉತ್ತರ ಕಂಡುಹಿಡಿಯಲು ಅವಕಾಶ ನೀಡಿ.', teacherScriptEn: 'Look at Page 14! In every row, two pictures start with the same sound and one is different. Let us listen closely and spot the odd one out!', pdfPage: 14, isOriginalPdf: true },
      { id: 's11-bb-spot', title: 'Spot the Odd Sound Out!', word: 'Odd One', sentence: 'bag and balloon start with /b/. cap starts with /c/!', question: 'Which card is the girl pointing to?', teacherNoteKn: 'ಮೂರು ಚಿತ್ರಗಳ ಮೊದಲ ಧ್ವನಿಯನ್ನು ಹೋಲಿಸಿ ತೋರಿಸಿ.', teacherScriptEn: 'Look at the three picture cards on the table — bag, balloon, and cap! The smiling girl points to the cap because "cap" starts with /c/, not /b/!', imageUrl: imgTlhS11OddOne, isOriginalPdf: false },
      { id: 's11-bb-end', title: 'Great Job! Chapter 1 Complete', word: 'Well Done!', sentence: 'You finished all 14 pages of Two Little Hands!', question: 'Which session was your favourite?', teacherNoteKn: 'ಮಕ್ಕಳಿಗೆ ಚಪ್ಪಾಳೆ ತಟ್ಟಿ ಅಭಿನಂದಿಸಿ!', teacherScriptEn: 'Hooray, children! We finished all 14 pages of Two Little Hands! Give yourselves a giant clap for awesome learning!', imageUrl: imgPictureTime, isOriginalPdf: false },
    ],
    listenItems: [
      { label: 'Row 1', text: 'bag, cap, balloon' },
      { label: 'Row 2', text: 'apple, ant, clock' },
      { label: 'Row 3', text: 'egg, dog, drum' },
    ],
    checkQuestions: [
      { id: 's11-q1', format: 'odd_one', prompt: 'Look at the picture. Which word starts with a DIFFERENT sound: bag, cap, or balloon?', imageUrl: imgTlhS11OddOne, imageAlt: 'Odd one out: bag, balloon, and cap', options: ['bag', 'cap', 'balloon'], correctAnswer: 'cap', teacherExplanation: 'bag and balloon start with /b/; cap starts with /c/!' },
      { id: 's11-q2', format: 'odd_one', prompt: 'Odd One Out: Which word starts with a DIFFERENT sound: apple, ant, or clock?', options: ['apple', 'ant', 'clock'], correctAnswer: 'clock', teacherExplanation: 'apple and ant start with /a/; clock starts with /c/!' },
      { id: 's11-q3', format: 'odd_one', prompt: 'Odd One Out: Which word starts with a DIFFERENT sound: egg, dog, or drum?', options: ['egg', 'dog', 'drum'], correctAnswer: 'egg', teacherExplanation: 'dog and drum start with /d/; egg starts with /e/!' },
      { id: 's11-q4', format: 'true_false', prompt: 'True or False: "dog" and "drum" begin with the same starting sound.', options: ['True', 'False'], correctAnswer: 'True', teacherExplanation: 'Yes! Both dog and drum start with the /d/ sound.' },
      { id: 's11-q5', format: 'yes_no', prompt: 'Do "apple" and "ant" start with the same "a" sound?', options: ['Yes', 'No'], correctAnswer: 'Yes', teacherExplanation: 'Yes! Both begin with /a/.' },
    ],
    revisionSummary: 'We completed all 11 scenes and all 14 pages of "Two Little Hands" — from action rhymes to odd-one-out initial sounds!',
    revisionSummaryKn: 'ನಾವು "Two Little Hands" ಪಾಠದ ಎಲ್ಲಾ 11 ದೃಶ್ಯಗಳು ಮತ್ತು 14 ಪುಟಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದೆವು!',
  },
];
