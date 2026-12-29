import type { LessonLearningPackage, MatchPair } from '../types/step4';
import { getPictureReadingScenesForLesson } from '../data/pictureReadingScenes';
import { resolveLessonPoetInfo } from '../data/poetIntroductions';
import { isStrictLessonVocabImage } from './studentTextbookMedia';
import { isKannadaPackage } from './kannadaSubject';

import { resolveVisualKey } from '../components/student/PictureVisuals';

export type WorksheetQuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'matching'
  | 'short_answer'
  | 'spelling'
  | 'drawing'
  | 'oral';

export interface WorksheetQuestion {
  id: string;
  number: number;
  type: WorksheetQuestionType;
  marks: number;
  sectionCode?: string;
  sectionTitleEn?: string;
  sectionTitleKn?: string;
  prompt: string;
  promptKn?: string;
  imageUrl?: string;
  visualKey?: string;
  options?: string[];
  matchPairs?: MatchPair[];
  wordBank?: string[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  hint?: string;
  hintKn?: string;
  sourcePage?: number;
}

export interface ClassroomWorksheet {
  id: string;
  worksheetNumber: number;
  titleEn: string;
  titleKn: string;
  subtitleEn: string;
  subtitleKn: string;
  instructionsEn: string;
  instructionsKn: string;
  badgeEn: string;
  badgeKn: string;
  learningObjectiveEn?: string;
  learningObjectiveKn?: string;
  accentHex: string;
  totalMarks: number;
  wordBank?: string[];
  questions: WorksheetQuestion[];
}

export interface BilingualDictEntry {
  id: string;
  word: string;
  kannadaWord?: string;
  meaningEn: string;
  meaningKn?: string;
  exampleEn?: string;
  exampleKn?: string;
  pronunciation?: string;
  imageUrl?: string;
  visualKey?: string;
  sourcePage?: number;
  letterGroup: string;
}

export interface ReadingSheetSection {
  id: string;
  number: number;
  headingEn: string;
  headingKn?: string;
  text: string;
  explanationEn: string;
  explanationKn?: string;
  imageUrl?: string;
  sourcePage?: number;
  keyTerms: string[];
}

export interface ReadingSheetData {
  format: 'poem' | 'prose';
  titleEn: string;
  titleKn?: string;
  authorName?: string;
  authorNameKn?: string;
  sections: ReadingSheetSection[];
  sightWords: string[];
  textbookImages: Array<{ url: string; caption: string; page?: number }>;
  moralEn: string;
  moralKn: string;
}

export interface LessonProjectStep {
  id: string;
  stepNumber: number;
  titleEn: string;
  titleKn: string;
  instructionEn: string;
  instructionKn: string;
}

export interface LessonProjectSticker {
  id: string;
  labelEn: string;
  labelKn?: string;
  visualKey?: string;
  emoji: string;
}

export interface LessonProjectData {
  titleEn: string;
  titleKn: string;
  goalEn: string;
  goalKn: string;
  timeLabelEn: string;
  timeLabelKn: string;
  materialsEn: string[];
  materialsKn: string[];
  steps: LessonProjectStep[];
  reflectionPromptEn: string;
  reflectionPromptKn: string;
  drawingIdeaEn: string;
  drawingIdeaKn: string;
  stickerWords: LessonProjectSticker[];
  posterSlotCount: number;
  rubric: Array<{ stars: number; labelEn: string; labelKn: string; tipEn: string; tipKn: string }>;
  heroImageUrl?: string;
}

export interface AnswerKeySection {
  worksheetId: string;
  worksheetNumber: number;
  titleEn: string;
  titleKn: string;
  totalMarks: number;
  items: Array<{
    number: number;
    promptShort: string;
    answer: string;
    marks: number;
    type: WorksheetQuestionType;
  }>;
}

export interface ClassroomPackData {
  lessonId: string;
  titleEn: string;
  titleKn?: string;
  isKannada: boolean;
  classLabel: string;
  subjectLabel: string;
  sourcePages: number[];
  worksheets: ClassroomWorksheet[];
  dictionary: BilingualDictEntry[];
  readingSheet: ReadingSheetData;
  project: LessonProjectData;
  answerKey: AnswerKeySection[];
}

function normKey(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\s.,!?;:'"()\-–—]+/g, ' ');
}

function getLetterGroup(word: string): string {
  const clean = word.trim();
  if (!clean) return '#';
  if (/[\u0C80-\u0CFF]/.test(clean)) return clean.slice(0, 1);
  return clean.slice(0, 1).toUpperCase();
}

function truncateShort(text: string, max = 88): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

function emojiForVisualKey(key: string | null): string {
  const map: Record<string, string> = {
    hands: '🙌', legs: '🦵', eyes: '👀', ears: '👂', nose: '👃', mouth: '👄',
    head: '🙂', knee: '🦵', soap: '🧼', water: '💧', towel: '🧻', apple: '🍎',
    ball: '⚽', cat: '🐱', dog: '🐶', egg: '🥚', frog: '🐸', morning: '🌅',
    afternoon: '☀️', evening: '🌇', night: '🌙', namaste: '🙏', please: '🎁',
    thankyou: '💛', sorry: '🤝', hop: '🦘', monkey: '🐒', tree: '🌳', duck: '🦆',
    bird: '🐦', cow: '🐄', hen: '🐔', sheep: '🐑', mango: '🥭', banana: '🍌',
    carrot: '🥕', peas: '🫛', tomato: '🍅', lunch: '🍛', umbrella: '☂️',
    rainbow: '🌈', flower: '🌸', summer: '🍦', winter: '🧥', cap: '🧢',
    basket: '🧺', book: '📖', pencil: '✏️', rabbit: '🐰', squirrel: '🐿️',
    fish: '🐟', school: '🏫', star: '⭐', mother: '👩', father: '👨',
    grandmother: '👵', teacher: '🧑‍🏫', doctor: '🩺', farmer: '👨‍🌾',
    soldier: '🪖', grain: '🌾', house: '🏠', ant: '🐜', bag: '🎒', goat: '🐐',
    ice: '🧊', kite: '🪁', lion: '🦁', orange: '🍊', parrot: '🦜', rat: '🐭',
    table: '🪑', van: '🚐', zebra: '🦓', bee: '🐝', door: '🚪', elephant: '🐘',
    balloon: '🎈', clock: '⏰', drum: '🥁', bear: '🐻', cloud: '☁️', lamp: '🪔',
    spoon: '🥄', mat: '🧶', sea: '🌊', pond: '💧', tooth: '🦷', sugarcane: '🌿',
    leaf: '🍃', circle: '🔵', garden: '🏡', farm: '🌾', village: '🏡',
    city: '🏙️', window: '🪟', sleep: '😴', garland: '🌼', poem: '📜',
    clever: '💡', healthy: '💪', wool: '🧶', violet: '🟣', saw: '🪚',
    chariot: '🛕', guava: '🍐', papaya: '🥭', fisherman: '🚣', empty: '🧺',
    tail: '🐒', child: '🧒',
  };
  return (key && map[key]) || '⭐';
}

function buildLessonProject(
  pkg: LessonLearningPackage,
  primaryImage: string | undefined,
  isKn: boolean
): LessonProjectData {
  const hay = `${pkg.titleEn} ${pkg.titleKn || ''} ${pkg.lessonId}`.toLowerCase();

  // Build lesson-specific clipart stickers from this lesson's own vocabulary (strictly lesson-scoped!)
  const stickerWords: LessonProjectSticker[] = [];
  const seenSticker = new Set<string>();
  for (const v of pkg.vocabulary || []) {
    if (!v.word || seenSticker.has(normKey(v.word))) continue;
    seenSticker.add(normKey(v.word));
    const vk = resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning}`);
    stickerWords.push({
      id: `stk-${v.id}`,
      labelEn: v.word,
      labelKn: v.kannadaMeaning || v.word,
      visualKey: vk || undefined,
      emoji: emojiForVisualKey(vk),
    });
    if (stickerWords.length >= 6) break;
  }
  if (stickerWords.length < 3) {
    for (const sc of pkg.scenes || []) {
      for (const term of sc.keyTerms || []) {
        const clean = term.trim();
        if (!clean || seenSticker.has(normKey(clean))) continue;
        seenSticker.add(normKey(clean));
        const vk = resolveVisualKey(undefined, clean);
        stickerWords.push({
          id: `stk-kt-${sc.id}-${stickerWords.length}`,
          labelEn: clean,
          labelKn: clean,
          visualKey: vk || undefined,
          emoji: emojiForVisualKey(vk),
        });
        if (stickerWords.length >= 6) break;
      }
      if (stickerWords.length >= 6) break;
    }
  }
  if (stickerWords.length < 3) {
    stickerWords.push(
      { id: 'stk-star', labelEn: pkg.titleEn.slice(0, 18), labelKn: (pkg.titleKn || pkg.titleEn).slice(0, 18), visualKey: 'star', emoji: '⭐' },
      { id: 'stk-book', labelEn: 'Read', labelKn: 'ಓದು', visualKey: 'book', emoji: '📖' },
      { id: 'stk-pencil', labelEn: 'Write', labelKn: 'ಬರೆ', visualKey: 'pencil', emoji: '✏️' }
    );
  }

  const makeRubric = () => [
    {
      stars: 1,
      labelEn: 'Good Try',
      labelKn: 'ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ',
      tipEn: 'Started the activity and wrote or drew 1 idea.',
      tipKn: 'ಚಟುವಟಿಕೆಯನ್ನು ಪ್ರಾರಂಭಿಸಿ 1 ಅಂಶವನ್ನು ಬರೆದಿದ್ದೀರಿ ಅಥವಾ ಬಿಡಿಸಿದ್ದೀರಿ.',
    },
    {
      stars: 2,
      labelEn: 'Great Work',
      labelKn: 'ಅತ್ಯುತ್ತಮ ಕೆಲಸ',
      tipEn: 'Finished all steps with neat labels and colours.',
      tipKn: 'ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿ ಬಣ್ಣ ಹಾಗೂ ಹೆಸರುಗಳೊಂದಿಗೆ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ.',
    },
    {
      stars: 3,
      labelEn: 'Star Creator',
      labelKn: 'ನಕ್ಷತ್ರ ಸೃಜನಶೀಲರು',
      tipEn: 'Shared aloud with the class and added your own creative idea!',
      tipKn: 'ತರಗತಿಯಲ್ಲಿ ಗಟ್ಟಿಯಾಗಿ ವಿವರಿಸಿ ನಿಮ್ಮ ಸ್ವಂತ ಸೃಜನಶೀಲ ಕಲ್ಪನೆ ಸೇರಿಸಿದ್ದೀರಿ!',
    },
  ];

  // Rich, theme-matched mini-projects for Class 1 & 2 lessons
  const themes: Array<{
    match: string[];
    project: Omit<LessonProjectData, 'rubric' | 'heroImageUrl' | 'stickerWords' | 'posterSlotCount'>;
  }> = [
    {
      match: ['two little hands', 'body', 'hand', 'fingers', 'wash', 'ಕೈ ತೊಳೆಯ'],
      project: {
        titleEn: 'My Super Clean Hands & Body Poster',
        titleKn: 'ನನ್ನ ಸ್ವಚ್ಛ ಕೈಗಳು ಮತ್ತು ದೇಹದ ಪೋಸ್ಟರ್',
        goalEn: 'Trace both hands, label body parts, and show 3 ways we keep clean and help others.',
        goalKn: 'ನಿಮ್ಮ ಎರಡು ಕೈಗಳ ಆಕಾರವನ್ನು ಬಿಡಿಸಿ, ಅವುಗಳಿಂದ ಮಾಡುವ 3 ಒಳ್ಳೆಯ ಕೆಲಸಗಳನ್ನು ಬರೆಯಿರಿ.',
        timeLabelEn: '20–25 mins (Classroom or Home)',
        timeLabelKn: '20–25 ನಿಮಿಷಗಳು (ತರಗತಿ ಅಥವಾ ಮನೆ)',
        materialsEn: ['A4 white sheet or chart paper', 'Pencil & crayons', 'Old smile sticker or star'],
        materialsKn: ['A4 ಬಿಳಿ ಹಾಳೆ ಅಥವಾ ಚಾರ್ಟ್', 'ಪೆನ್ಸಿಲ್ ಮತ್ತು ಬಣ್ಣದ ಕಡ್ಡಿಗಳು', 'ಸ್ಟಿಕ್ಕರ್ ಅಥವಾ ಸ್ಟಾರ್'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Trace Both Hands', titleKn: 'ಎರಡು ಕೈಗಳ ಗುರುತು ಬಿಡಿಸಿ', instructionEn: 'Place your left and right hand flat on the paper and trace gently with a pencil.', instructionKn: 'ನಿಮ್ಮ ಎಡ ಮತ್ತು ಬಲ ಕೈಯನ್ನು ಹಾಳೆಯ ಮೇಲೆ ಇಟ್ಟು ಪೆನ್ಸಿಲ್‌ನಿಂದ ಆಕಾರ ಬಿಡಿಸಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Count & Number Fingers', titleKn: 'ಬೆರಳುಗಳನ್ನು ಎಣಿಸಿ ಬರೆಯಿರಿ', instructionEn: 'Write numbers 1 to 10 on the ten fingers and colour each finger lightly.', instructionKn: 'ಹತ್ತು ಬೆರಳುಗಳ ಮೇಲೆ 1 ರಿಂದ 10 ಸಂಖ್ಯೆ ಬರೆದು ತಿಳಿ ಬಣ್ಣ ತುಂಬಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Draw Soap Bubbles', titleKn: 'ಸಾಬೂನಿನ ಗುಳ್ಳೆಗಳನ್ನು ಬಿಡಿಸಿ', instructionEn: 'Draw blue and white bubbles around the hands to show washing with soap.', instructionKn: 'ಕೈಗಳ ಸುತ್ತ ಸಾಬೂನಿನ ನೀಲಿ ಮತ್ತು ಬಿಳಿ ಗುಳ್ಳೆಗಳನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Write 3 Good Uses', titleKn: '3 ಒಳ್ಳೆಯ ಬಳಕೆಗಳನ್ನು ಬರೆಯಿರಿ', instructionEn: 'Write three things your hands do: clap, write, eat cleanly, share, or help.', instructionKn: 'ಕೈಗಳಿಂದ ಮಾಡುವ 3 ಕೆಲಸಗಳನ್ನು ಬರೆಯಿರಿ: ಬರೆಯುವುದು, ಚಪ್ಪಾಳೆ, ಸಹಾಯ ಮಾಡುವುದು.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Show & Tell!', titleKn: 'ತರಗತಿಯಲ್ಲಿ ತೋರಿಸಿ ಹೇಳಿ!', instructionEn: 'Hold up your poster, clap twice, and read your 3 sentences aloud.', instructionKn: 'ನಿಮ್ಮ ಪೋಸ್ಟರ್ ತೋರಿಸಿ 3 ವಾಕ್ಯಗಳನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ.' },
        ],
        reflectionPromptEn: 'Write one promise about how you will keep your hands clean every day:',
        reflectionPromptKn: 'ಪ್ರತಿ ದಿನ ಕೈಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಟ್ಟುಕೊಳ್ಳುವ ನಿಮ್ಮ ಒಂದು ಸಂಕಲ್ಪ ಬರೆಯಿರಿ:',
        drawingIdeaEn: 'Two traced hands with happy soap bubbles and shiny stars',
        drawingIdeaKn: 'ಸಾಬೂನು ಗುಳ್ಳೆಗಳು ಮತ್ತು ನಕ್ಷತ್ರಗಳಿರುವ ಎರಡು ಕೈಗಳ ಚಿತ್ರ',
      },
    },
    {
      match: ['greetings', 'namaste', 'hello', 'good morning', 'good night'],
      project: {
        titleEn: 'My Friendly Greeting Flip-Card',
        titleKn: 'ನನ್ನ ಸ್ನೇಹಪರ ಶುಭಾಶಯ ಕಾರ್ಡ್',
        goalEn: 'Create a colourful folded card showing Morning, Afternoon, Evening, and Night greetings.',
        goalKn: 'ಬೆಳಿಗ್ಗೆ, ಮಧ್ಯಾಹ್ನ, ಸಂಜೆ ಮತ್ತು ರಾತ್ರಿ ಹೇಳುವ ಶುಭಾಶಯಗಳ ಬಣ್ಣದ ಕಾರ್ಡ್ ತಯಾರಿಸಿ.',
        timeLabelEn: '15–20 mins',
        timeLabelKn: '15–20 ನಿಮಿಷಗಳು',
        materialsEn: ['Folded drawing sheet', 'Pencil, eraser & crayons', 'Ruler (optional)'],
        materialsKn: ['ಮಡಚಿದ ಡ್ರಾಯಿಂಗ್ ಹಾಳೆ', 'ಪೆನ್ಸಿಲ್ ಮತ್ತು ಬಣ್ಣಗಳು', 'ಸ್ಕೇಲ್'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Fold Into 4 Boxes', titleKn: '4 ಭಾಗಗಳಾಗಿ ಮಡಚಿ', instructionEn: 'Fold your sheet in half twice to make 4 neat greeting windows.', instructionKn: 'ಹಾಳೆಯನ್ನು ಮಡಚಿ 4 ಅಂದವಾದ ಚೌಕಗಳನ್ನು ಮಾಡಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Draw the Sky', titleKn: 'ಆಕಾಶದ ಚಿತ್ರ ಬಿಡಿಸಿ', instructionEn: 'Draw sunrise, bright sun, orange sunset, and moon with stars in each box.', instructionKn: 'ಬೆಳಗಿನ ಸೂರ್ಯ, ಮಧ್ಯಾಹ್ನ, ಸಂಜೆ ಮತ್ತು ರಾತ್ರಿ ಚಂದ್ರನನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Write Greetings', titleKn: 'ಶುಭಾಶಯ ಪದಗಳನ್ನು ಬರೆಯಿರಿ', instructionEn: 'Write Good Morning, Good Afternoon, Good Evening, and Good Night!', instructionKn: 'ನಮಸ್ಕಾರ, ಶುಭೋದಯ, ಶುಭ ಸಂಜೆ ಮತ್ತು ಶುಭ ರಾತ್ರಿ ಎಂದು ಬರೆಯಿರಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Decorate Borders', titleKn: 'ಅಂಚನ್ನು ಅಲಂಕರಿಸಿ', instructionEn: 'Add flowers, dots, or smiling faces along the card border.', instructionKn: 'ಕಾರ್ಡ್ ಅಂಚಿನಲ್ಲಿ ಹೂವು ಅಥವಾ ನಗುವ ಮುಖಗಳನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Greet a Friend!', titleKn: 'ಸ್ನೇಹಿತರಿಗೆ ಶುಭಾಶಯ ಹೇಳಿ!', instructionEn: 'Walk to a classmate or parent and practise all 4 polite greetings.', instructionKn: 'ಸ್ನೇಹಿತರು ಅಥವಾ ಪೋಷಕರಿಗೆ 4 ಶುಭಾಶಯಗಳನ್ನು ಹೇಳಿ.' },
        ],
        reflectionPromptEn: 'Whom did you greet first today? Write their name and what you said:',
        reflectionPromptKn: 'ಇಂದು ನೀವು ಮೊದಲು ಯಾರಿಗೆ ಶುಭಾಶಯ ಹೇಳಿದಿರಿ? ಬರೆಯಿರಿ:',
        drawingIdeaEn: 'Smiling sun, crescent moon, and a polite child saying Namaste',
        drawingIdeaKn: 'ನಗುವ ಸೂರ್ಯ, ಚಂದ್ರ ಮತ್ತು ನಮಸ್ಕಾರ ಮಾಡುವ ಮಗುವಿನ ಚಿತ್ರ',
      },
    },
    {
      match: ['picture time', 'animal', 'monkey', 'lion', 'elephant', 'ಸಹಕಾರ'],
      project: {
        titleEn: 'Our Teamwork & Animal Friends Mini-Book',
        titleKn: 'ನಮ್ಮ ಸ್ನೇಹಿತರು ಮತ್ತು ಪ್ರಾಣಿಗಳ ಪುಟ್ಟ ಪುಸ್ತಕ',
        goalEn: 'Draw 4 animal or friend characters, name them in English & Kannada, and share how they help each other.',
        goalKn: '4 ಪ್ರಾಣಿ ಅಥವಾ ಸ್ನೇಹಿತರ ಚಿತ್ರ ಬಿಡಿಸಿ, ಕನ್ನಡ-ಇಂಗ್ಲಿಷ್ ಹೆಸರು ಮತ್ತು ಸಹಕಾರದ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
        timeLabelEn: '20–30 mins',
        timeLabelKn: '20–30 ನಿಮಿಷಗಳು',
        materialsEn: ['2 sheets folded into a mini-book', 'Crayons', 'Glue / old magazine cutouts (optional)'],
        materialsKn: ['2 ಮಡಚಿದ ಹಾಳೆಗಳು', 'ಬಣ್ಣದ ಪೆನ್ಸಿಲ್', 'ಹಳೆಯ ಪತ್ರಿಕೆಯ ಚಿತ್ರಗಳು (ಐಚ್ಛಿಕ)'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Make a 4-Page Booklet', titleKn: '4 ಪುಟಗಳ ಪುಟ್ಟ ಪುಸ್ತಕ ಮಾಡಿ', instructionEn: 'Fold two A4 sheets together and draw a bright cover title.', instructionKn: 'ಎರಡು ಹಾಳೆಗಳನ್ನು ಮಡಚಿ ಮುಖಪುಟದಲ್ಲಿ ಸುಂದರ ಶೀರ್ಷಿಕೆ ಬರೆಯಿರಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Draw 4 Friends', titleKn: '4 ಪ್ರಾಣಿ/ಸ್ನೇಹಿತರನ್ನು ಬಿಡಿಸಿ', instructionEn: 'Draw one favourite animal or character from the lesson on each page.', instructionKn: 'ಪಾಠದಿಂದ ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಒಂದೊಂದು ಪ್ರಾಣಿ ಅಥವಾ ಪಾತ್ರವನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Bilingual Labels', titleKn: 'ದ್ವಿಭಾಷಾ ಹೆಸರು ಬರೆಯಿರಿ', instructionEn: 'Write each name clearly in both English and Kannada.', instructionKn: 'ಪ್ರತಿ ಚಿತ್ರದ ಕೆಳಗೆ ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೆಸರು ಬರೆಯಿರಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Add 1 Action Sentence', titleKn: '1 ಕ್ರಿಯಾ ವಾಕ್ಯ ಬರೆಯಿರಿ', instructionEn: 'Write what each friend is doing (e.g., The duck swims in the pond).', instructionKn: 'ಪ್ರತಿ ಪಾತ್ರ ಏನು ಮಾಡುತ್ತಿದೆ ಎಂದು 1 ಚಿಕ್ಕ ವಾಕ್ಯ ಬರೆಯಿರಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Read Aloud Circle', titleKn: 'ಓದಿ ಹಂಚಿಕೊಳ್ಳಿ', instructionEn: 'Share your favourite page with your teacher and classmates.', instructionKn: 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಪುಟವನ್ನು ಶಿಕ್ಷಕರು ಮತ್ತು ಗೆಳೆಯರಿಗೆ ಓದಿ ತೋರಿಸಿ.' },
        ],
        reflectionPromptEn: 'Which animal or friend from the lesson is your favourite and why?',
        reflectionPromptKn: 'ಈ ಪಾಠದಲ್ಲಿ ನಿಮಗೆ ಯಾವ ಪ್ರಾಣಿ ಅಥವಾ ಪಾತ್ರ ತುಂಬಾ ಇಷ್ಟವಾಯಿತು? ಏಕೆ?',
        drawingIdeaEn: 'Forest pond scene with a duck, rabbit, monkey, and mango tree',
        drawingIdeaKn: 'ಬಾತುಕೋಳಿ, ಮೊಲ, ಕೋತಿ ಮತ್ತು ಮಾವಿನ ಮರವಿರುವ ಸುಂದರ ದೃಶ್ಯ',
      },
    },
    {
      match: ['cap', 'seller', 'cat', 'furry', 'dog', 'monkey'],
      project: {
        titleEn: 'Paper Cap & Puppet Story Retell',
        titleKn: 'ಕಾಗದದ ಟೋಪಿ ಮತ್ತು ಕಥಾ ಪಾತ್ರ ತಯಾರಿ',
        goalEn: 'Craft a simple paper cap or finger puppet and act out the story ending.',
        goalKn: 'ಸರಳ ಕಾಗದದ ಟೋಪಿ ಅಥವಾ ಪಾತ್ರ ಮಾಡಿ ಕಥೆಯನ್ನು ಅಭಿನಯಿಸಿ ತೋರಿಸಿ.',
        timeLabelEn: '20 mins',
        timeLabelKn: '20 ನಿಮಿಷಗಳು',
        materialsEn: ['Newspaper or coloured paper', 'Tape or glue', 'Crayons & safety scissors (with adult)'],
        materialsKn: ['ದಿನಪತ್ರಿಕೆ ಅಥವಾ ಬಣ್ಣದ ಕಾಗದ', 'ಅಂಟು ಅಥವಾ ಟೇಪ್', 'ಬಣ್ಣಗಳು'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Pick Your Character', titleKn: 'ನಿಮ್ಮ ಪಾತ್ರ ಆರಿಸಿ', instructionEn: 'Choose one character from the lesson story.', instructionKn: 'ಕಥೆಯಿಂದ ನಿಮಗೆ ಇಷ್ಟವಾದ ಒಂದು ಪಾತ್ರವನ್ನು ಆರಿಸಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Fold Paper Cap', titleKn: 'ಕಾಗದದ ಟೋಪಿ ಮಡಚಿ', instructionEn: 'Fold a rectangular sheet into a simple triangle story cap with adult help.', instructionKn: 'ದೊಡ್ಡವರ ಸಹಾಯದಿಂದ ಕಾಗದವನ್ನು ತ್ರಿಕೋನ ಟೋಪಿಯಾಗಿ ಮಡಚಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Colour & Name It', titleKn: 'ಬಣ್ಣ ತುಂಬಿ ಹೆಸರು ಬರೆಯಿರಿ', instructionEn: 'Colour your cap and write 2 lesson words on the band.', instructionKn: 'ಟೋಪಿಗೆ ಬಣ್ಣ ಹಚ್ಚಿ ಪಾಠದ 2 ಹೊಸ ಪದಗಳನ್ನು ಬರೆಯಿರಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Practise 2 Dialogues', titleKn: '2 ಸಂಭಾಷಣೆ ಅಭ್ಯಾಸ ಮಾಡಿ', instructionEn: 'Say two happy lines your character speaks in the lesson.', instructionKn: 'ನಿಮ್ಮ ಪಾತ್ರ ಹೇಳುವ 2 ಚಿಕ್ಕ ಸಂಭಾಷಣೆಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Act the Story!', titleKn: 'ಕಥೆಯನ್ನು ಅಭಿನಯಿಸಿ!', instructionEn: 'Perform the short scene with 2 classmates and take a bow.', instructionKn: 'ಇಬ್ಬರು ಗೆಳೆಯರೊಂದಿಗೆ ಸೇರಿ ಕಥೆಯನ್ನು ಅಭಿನಯಿಸಿ!' },
        ],
        reflectionPromptEn: 'If you were inside this story, what clever idea would you use?',
        reflectionPromptKn: 'ನೀವು ಈ ಕಥೆಯಲ್ಲಿದ್ದರೆ ಯಾವ ಉಪಾಯ ಮಾಡುತ್ತಿದ್ದಿರಿ?',
        drawingIdeaEn: 'Colourful paper cap with cute stars and smiley stickers',
        drawingIdeaKn: 'ನಕ್ಷತ್ರಗಳಿರುವ ಬಣ್ಣಬಣ್ಣದ ಕಾಗದದ ಟೋಪಿ',
      },
    },
    {
      match: ['food', 'fruit', 'ಊಟದ ಆಟ', 'ರಜೆಯಲಿ', 'farm', 'market', 'shop', 'ಮಳೆ', 'ಸಿಗಡಿ'],
      project: {
        titleEn: 'Healthy Plate & Colourful Food Chart',
        titleKn: 'ಆರೋಗ್ಯಕರ ಊಟದ ತಟ್ಟೆ ಮತ್ತು ಹಣ್ಣುಗಳ ಚಾರ್ಟ್',
        goalEn: 'Design a healthy meal plate with fruits, vegetables, and grains labelled in Kannada & English.',
        goalKn: 'ಹಣ್ಣುಗಳು, ತರಕಾರಿ ಮತ್ತು ಧಾನ್ಯಗಳಿರುವ ಆರೋಗ್ಯಕರ ತಟ್ಟೆ ಬಿಡಿಸಿ ಹೆಸರುಗಳನ್ನು ಬರೆಯಿರಿ.',
        timeLabelEn: '20 mins',
        timeLabelKn: '20 ನಿಮಿಷಗಳು',
        materialsEn: ['Paper plate or circle drawn on A4 paper', 'Crayons', 'Pencil'],
        materialsKn: ['ಕಾಗದದ ತಟ್ಟೆ ಅಥವಾ A4 ಹಾಳೆ', 'ಬಣ್ಣದ ಪೆನ್ಸಿಲ್', 'ಪೆನ್ಸಿಲ್'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Draw a Big Plate', titleKn: 'ದೊಡ್ಡ ತಟ್ಟೆಯನ್ನು ಬಿಡಿಸಿ', instructionEn: 'Draw a large circle and divide it into 3 neat sections.', instructionKn: 'ದೊಡ್ಡ ವೃತ್ತ ಬಿಡಿಸಿ ಅದನ್ನು 3 ಭಾಗಗಳಾಗಿ ವಿಂಗಡಿಸಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Draw Fruits & Veggies', titleKn: 'ಹಣ್ಣು ಮತ್ತು ತರಕಾರಿ ಬಿಡಿಸಿ', instructionEn: 'Draw at least 3 fresh fruits or vegetables inside the plate.', instructionKn: 'ತಟ್ಟೆಯಲ್ಲಿ ಕನಿಷ್ಠ 3 ತಾಜಾ ಹಣ್ಣು ಅಥವಾ ತರಕಾರಿಗಳನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Add Water & Healthy Food', titleKn: 'ನೀರು ಮತ್ತು ಪೌಷ್ಟಿಕ ಆಹಾರ ಸೇರಿಸಿ', instructionEn: 'Draw a clean glass of water and your favourite home meal next to it.', instructionKn: 'ಪಕ್ಕದಲ್ಲಿ ಶುದ್ಧ ನೀರಿನ ಲೋಟ ಮತ್ತು ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಮನೆಯ ಊಟ ಬಿಡಿಸಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Label Colours & Names', titleKn: 'ಬಣ್ಣ ಮತ್ತು ಹೆಸರು ಬರೆಯಿರಿ', instructionEn: 'Write the name and colour of every item (e.g., Red Apple / ಕೆಂಪು ಸೇಬು).', instructionKn: 'ಪ್ರತಿ ಆಹಾರದ ಹೆಸರು ಮತ್ತು ಬಣ್ಣವನ್ನು ಕನ್ನಡ-ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಬರೆಯಿರಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Share One Food Tip', titleKn: 'ಒಂದು ಆರೋಗ್ಯ ಸಲಹೆ ಹೇಳಿ', instructionEn: 'Tell your class why eating fresh food helps us grow strong!', instructionKn: 'ತಾಜಾ ಆಹಾರ ಏಕೆ ಒಳ್ಳೆಯದು ಎಂದು ತರಗತಿಗೆ ಹೇಳಿ.' },
        ],
        reflectionPromptEn: 'Name 2 healthy foods you ate today or love eating at home:',
        reflectionPromptKn: 'ಇಂದು ನೀವು ತಿಂದ 2 ಆರೋಗ್ಯಕರ ಆಹಾರಗಳ ಹೆಸರು ಬರೆಯಿರಿ:',
        drawingIdeaEn: 'A bright meal plate filled with mango, banana, carrot, and ragi ball/rice',
        drawingIdeaKn: 'ಮಾವು, ಬಾಳೆಹಣ್ಣು, ಕ್ಯಾರೆಟ್ ಮತ್ತು ರಾಗಿ ಮುದ್ದೆ/ಅನ್ನವಿರುವ ತಟ್ಟೆ',
      },
    },
    {
      match: ['ಚಂದಿರ', 'moon', 'sky', 'star', 'rain', 'rainbow', 'clouds', 'season', 'ಬೇಸಿಗೆ'],
      project: {
        titleEn: 'My 3-Day Sky & Moon Watcher Diary',
        titleKn: 'ನನ್ನ 3 ದಿನಗಳ ಆಕಾಶ ಮತ್ತು ಚಂದಿರನ ದಿನಚರಿ',
        goalEn: 'Observe the daytime and night sky for 3 days, sketch what you see, and write 1 word each day.',
        goalKn: '3 ದಿನ ಆಕಾಶ ಮತ್ತು ಚಂದ್ರನನ್ನು ನೋಡಿ ಚಿತ್ರ ಬಿಡಿಸಿ, ಪ್ರತಿದಿನ 1 ಹೊಸ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
        timeLabelEn: '10 mins per day (3 days)',
        timeLabelKn: 'ಪ್ರತಿ ದಿನ 10 ನಿಮಿಷ (3 ದಿನ)',
        materialsEn: ['A4 sheet divided into 3 columns', 'Yellow, blue & white crayons', 'Pencil'],
        materialsKn: ['3 ಕಾಲಂ ಮಾಡಿದ A4 ಹಾಳೆ', 'ಹಳದಿ ಮತ್ತು ನೀಲಿ ಬಣ್ಣಗಳು', 'ಪೆನ್ಸಿಲ್'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Divide into Day 1, 2, 3', titleKn: 'ದಿನ 1, 2, 3 ಎಂದು ವಿಂಗಡಿಸಿ', instructionEn: 'Draw 3 boxes on your paper and write Day 1, Day 2, Day 3.', instructionKn: 'ಹಾಳೆಯಲ್ಲಿ 3 ಚೌಕಗಳನ್ನು ಬಿಡಿಸಿ ದಿನ 1, ದಿನ 2, ದಿನ 3 ಎಂದು ಬರೆಯಿರಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Watch With an Adult', titleKn: 'ಪೋಷಕರೊಂದಿಗೆ ಆಕಾಶ ನೋಡಿ', instructionEn: 'Look safely at the evening or night sky for clouds, stars, or the moon.', instructionKn: 'ಸಂಜೆ ಅಥವಾ ರಾತ್ರಿ ಹಿರಿಯರೊಂದಿಗೆ ಮೋಡ, ನಕ್ಷತ್ರ ಮತ್ತು ಚಂದಿರನನ್ನು ಗಮನಿಸಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Sketch What You See', titleKn: 'ನೋಡಿದ ಚಿತ್ರವನ್ನು ಬಿಡಿಸಿ', instructionEn: 'Draw the moon shape, clouds, or sunshine inside each box.', instructionKn: 'ಪ್ರತಿ ಚೌಕದಲ್ಲಿ ಚಂದ್ರನ ಆಕಾರ, ಮೋಡ ಅಥವಾ ಸೂರ್ಯನನ್ನು ಬಿಡಿಸಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Write 1 Colour or Action Word', titleKn: '1 ಬಣ್ಣ ಅಥವಾ ಕ್ರಿಯಾಪದ ಬರೆಯಿರಿ', instructionEn: 'Write bright, round, cool, moving, or shining under your sketch.', instructionKn: 'ಚಿತ್ರದ ಕೆಳಗೆ ಬೆಳಗುತ್ತಿದೆ, ಗುಂಡಗಿದೆ, ಓಡುತ್ತಿದೆ ಮುಂತಾದ ಪದ ಬರೆಯಿರಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Tell Your Sky Story', titleKn: 'ಆಕಾಶದ ಕಥೆಯನ್ನು ಹೇಳಿ', instructionEn: 'Bring your diary to school and describe your favourite sky picture!', instructionKn: 'ನಿಮ್ಮ ದಿನಚರಿಯನ್ನು ತರಗತಿಗೆ ತಂದು ವಿವರಿಸಿ!' },
        ],
        reflectionPromptEn: 'What does the moon look like in your favourite drawing?',
        reflectionPromptKn: 'ನಿಮ್ಮ ಮೆಚ್ಚಿನ ಚಿತ್ರದಲ್ಲಿ ಚಂದಿರ ಹೇಗೆ ಕಾಣುತ್ತಾನೆ?',
        drawingIdeaEn: 'Crescent moon, twinkling stars, and puffy night clouds',
        drawingIdeaKn: 'ಅರ್ಧ ಚಂದಿರ, ಮಿನುಗುವ ನಕ್ಷತ್ರಗಳು ಮತ್ತು ಮೋಡಗಳು',
      },
    },
    {
      match: ['ವಿವೇಕಾನಂದ', 'leader', 'hero', 'birthday', 'ಜನುಮ'],
      project: {
        titleEn: 'Good Habits & Brave Hero Card',
        titleKn: 'ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳು ಮತ್ತು ಆದರ್ಶ ವ್ಯಕ್ತಿ ಕಾರ್ಡ್',
        goalEn: 'Write 3 brave and kind qualities from the lesson and decorate a thank-you badge.',
        goalKn: 'ಪಾಠದಲ್ಲಿ ಕಲಿತ 3 ಒಳ್ಳೆಯ ಗುಣಗಳನ್ನು ಬರೆದು ಚಿಕ್ಕ ಸ್ಟಾರ್ ಬ್ಯಾಡ್ಜ್ ತಯಾರಿಸಿ.',
        timeLabelEn: '15–20 mins',
        timeLabelKn: '15–20 ನಿಮಿಷಗಳು',
        materialsEn: ['A4 sheet or card paper', 'Crayons', 'Pencil'],
        materialsKn: ['A4 ಹಾಳೆ ಅಥವಾ ಕಾರ್ಡ್', 'ಬಣ್ಣಗಳು', 'ಪೆನ್ಸಿಲ್'],
        steps: [
          { id: 'p1', stepNumber: 1, titleEn: 'Draw a Big Star Badge', titleKn: 'ದೊಡ್ಡ ಸ್ಟಾರ್ ಬ್ಯಾಡ್ಜ್ ಬಿಡಿಸಿ', instructionEn: 'Draw a big star or circle medal in the middle of your paper.', instructionKn: 'ಹಾಳೆಯ ಮಧ್ಯದಲ್ಲಿ ದೊಡ್ಡ ನಕ್ಷತ್ರ ಅಥವಾ ಪದಕದ ಆಕಾರ ಬಿಡಿಸಿ.' },
          { id: 'p2', stepNumber: 2, titleEn: 'Write 3 Kind Qualities', titleKn: '3 ಒಳ್ಳೆಯ ಗುಣಗಳನ್ನು ಬರೆಯಿರಿ', instructionEn: 'Write words like Brave, Kind, Helpful, Honest, or Respectful.', instructionKn: 'ಧೈರ್ಯ, ದಯೆ, ಸಹಾಯ, ಸತ್ಯ ಮುಂತಾದ 3 ಗುಣಗಳನ್ನು ಬರೆಯಿರಿ.' },
          { id: 'p3', stepNumber: 3, titleEn: 'Draw One Helpful Act', titleKn: 'ಒಂದು ಸಹಾಯದ ಚಿತ್ರ ಬಿಡಿಸಿ', instructionEn: 'Draw yourself helping a friend, reading a book, or sharing.', instructionKn: 'ಗೆಳೆಯರಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತಿರುವ ಅಥವಾ ಪುಸ್ತಕ ಓದುತ್ತಿರುವ ಚಿತ್ರ ಬಿಡಿಸಿ.' },
          { id: 'p4', stepNumber: 4, titleEn: 'Colour Brightly', titleKn: 'ಸುಂದರವಾಗಿ ಬಣ್ಣ ತುಂಬಿ', instructionEn: 'Use saffron, green, blue, or gold colours to decorate.', instructionKn: 'ಕೇಸರಿ, ಹಸಿರು, ನೀಲಿ ಅಥವಾ ಚಿನ್ನದ ಬಣ್ಣಗಳನ್ನು ತುಂಬಿ.' },
          { id: 'p5', stepNumber: 5, titleEn: 'Read Your Promise', titleKn: 'ನಿಮ್ಮ ಸಂಕಲ್ಪ ಓದಿ', instructionEn: 'Share one good habit you will practise this week!', instructionKn: 'ಈ ವಾರ ನೀವು ಪಾಲಿಸುವ 1 ಒಳ್ಳೆಯ ಅಭ್ಯಾಸವನ್ನು ತರಗತಿಯಲ್ಲಿ ಹೇಳಿ.' },
        ],
        reflectionPromptEn: 'Which one good quality from this lesson will you practise today?',
        reflectionPromptKn: 'ಈ ಪಾಠದ ಯಾವ ಒಳ್ಳೆಯ ಗುಣವನ್ನು ನೀವು ಇಂದು ಪಾಲಿಸುತ್ತೀರಿ?',
        drawingIdeaEn: 'A golden badge with kind words and a smiling child reading a book',
        drawingIdeaKn: 'ಒಳ್ಳೆಯ ಪದಗಳಿರುವ ಚಿನ್ನದ ಪದಕ ಮತ್ತು ಪುಸ್ತಕ ಓದುವ ಮಗು',
      },
    },
  ];

  const subjLow = (pkg.subjectId || '').toLowerCase();
  const isLanguageSubj = !subjLow || subjLow.includes('eng') || subjLow.includes('kan') || subjLow.includes('hin');
  const found = isLanguageSubj
    ? themes.find((t) => t.match.some((m) => hay.includes(m.toLowerCase())))
    : undefined;
  if (found) {
    return {
      ...found.project,
      stickerWords,
      posterSlotCount: Math.min(4, Math.max(3, stickerWords.length)),
      rubric: makeRubric(),
      heroImageUrl: primaryImage,
    };
  }

  // Universal hands-on mini-project tailored with the lesson's actual title, vocabulary & key terms!
  const sampleWords = Array.from(
    new Set([
      ...(pkg.vocabulary || []).map((v) => v.word),
      ...(pkg.scenes || []).flatMap((s) => s.keyTerms || []),
    ])
  )
    .filter(Boolean)
    .slice(0, 4);
  const wordsLabel = sampleWords.length > 0 ? sampleWords.join(', ') : pkg.titleEn;

  return {
    titleEn: `Mini Poster: “${pkg.titleEn}”`,
    titleKn: `ಪುಟ್ಟ ಪೋಸ್ಟರ್: “${pkg.titleKn || pkg.titleEn}”`,
    goalEn: `Create a colourful picture poster showing your favourite scene and 4 new words from “${pkg.titleEn}”.`,
    goalKn: `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ನಿಮ್ಮ ಮೆಚ್ಚಿನ ದೃಶ್ಯ ಮತ್ತು 4 ಹೊಸ ಪದಗಳನ್ನು ತೋರಿಸುವ ಬಣ್ಣದ ಪೋಸ್ಟರ್ ತಯಾರಿಸಿ.`,
    timeLabelEn: '20 minutes (Class or Home)',
    timeLabelKn: '20 ನಿಮಿಷಗಳು (ತರಗತಿ ಅಥವಾ ಮನೆ)',
    materialsEn: [
      'A4 drawing paper or notebook page',
      'Pencil & eraser',
      'Crayons or colour pencils',
    ],
    materialsKn: [
      'A4 ಡ್ರಾಯಿಂಗ್ ಹಾಳೆ ಅಥವಾ ನೋಟ್‌ಬುಕ್ ಪುಟ',
      'ಪೆನ್ಸಿಲ್ ಮತ್ತು ರಬ್ಬರ್',
      'ಬಣ್ಣದ ಕಡ್ಡಿಗಳು ಅಥವಾ ಪೆನ್ಸಿಲ್‌ಗಳು',
    ],
    steps: [
      {
        id: 'p1',
        stepNumber: 1,
        titleEn: 'Write the Title',
        titleKn: 'ಶೀರ್ಷಿಕೆ ಬರೆಯಿರಿ',
        instructionEn: `Write “${pkg.titleEn}” at the top in big, neat letters and underline it.`,
        instructionKn: `ಹಾಳೆಯ ಮೇಲ್ಭಾಗದಲ್ಲಿ “${pkg.titleKn || pkg.titleEn}” ಎಂದು ದೊಡ್ಡ, ಅಂದವಾದ ಅಕ್ಷರಗಳಲ್ಲಿ ಬರೆಯಿರಿ.`,
      },
      {
        id: 'p2',
        stepNumber: 2,
        titleEn: 'Draw Your Favourite Scene',
        titleKn: 'ಮೆಚ್ಚಿನ ದೃಶ್ಯ ಬಿಡಿಸಿ',
        instructionEn: isKn
          ? 'ಪಾಠದಲ್ಲಿ ನಿಮಗೆ ತುಂಬಾ ಇಷ್ಟವಾದ ಒಂದು ದೃಶ್ಯವನ್ನು ಮಧ್ಯದಲ್ಲಿ ಬಿಡಿಸಿ.'
          : 'Draw one scene or picture from the lesson that you liked the most.',
        instructionKn: 'ಪಾಠದಲ್ಲಿ ನಿಮಗೆ ತುಂಬಾ ಇಷ್ಟವಾದ ಒಂದು ದೃಶ್ಯವನ್ನು ಮಧ್ಯದಲ್ಲಿ ಬಿಡಿಸಿ.',
      },
      {
        id: 'p3',
        stepNumber: 3,
        titleEn: 'Label 4 New Words',
        titleKn: '4 ಹೊಸ ಪದಗಳನ್ನು ಬರೆಯಿರಿ',
        instructionEn: `Label at least 4 words around your picture (${wordsLabel}).`,
        instructionKn: `ಚಿತ್ರದ ಸುತ್ತ ಕನಿಷ್ಠ 4 ಹೊಸ ಪದಗಳನ್ನು ಬರೆಯಿರಿ (${wordsLabel}).`,
      },
      {
        id: 'p4',
        stepNumber: 4,
        titleEn: 'Write 1 Favourite Sentence',
        titleKn: '1 ಮೆಚ್ಚಿನ ವಾಕ್ಯ ಬರೆಯಿರಿ',
        instructionEn: 'Write one simple sentence about what you learned in this lesson.',
        instructionKn: 'ಈ ಪಾಠದಿಂದ ನೀವು ಕಲಿತ 1 ಸರಳ ವಾಕ್ಯವನ್ನು ಕೆಳಗೆ ಬರೆಯಿರಿ.',
      },
      {
        id: 'p5',
        stepNumber: 5,
        titleEn: 'Present & Celebrate!',
        titleKn: 'ತೋರಿಸಿ ಮತ್ತು ವಿವರಿಸಿ!',
        instructionEn: 'Show your poster to your teacher or family and read every word aloud.',
        instructionKn: 'ನಿಮ್ಮ ಪೋಸ್ಟರ್ ಅನ್ನು ಶಿಕ್ಷಕರು ಅಥವಾ ಕುಟುಂಬದವರಿಗೆ ತೋರಿಸಿ ಗಟ್ಟಿಯಾಗಿ ಓದಿ.',
      },
    ],
    reflectionPromptEn: `Write one thing you enjoyed most while learning “${pkg.titleEn}”:`,
    reflectionPromptKn: `“${pkg.titleKn || pkg.titleEn}” ಪಾಠ ಕಲಿಯುವಾಗ ನಿಮಗೆ ತುಂಬಾ ಇಷ್ಟವಾದ ವಿಷಯ ಯಾವುದು?`,
    drawingIdeaEn: `Favourite moment from “${pkg.titleEn}” with bright borders`,
    drawingIdeaKn: `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ಮೆಚ್ಚಿನ ದೃಶ್ಯ ಮತ್ತು ಅಂದವಾದ ಅಂಚು`,
    stickerWords,
    posterSlotCount: Math.min(4, Math.max(3, stickerWords.length)),
    rubric: makeRubric(),
    heroImageUrl: primaryImage,
  };
}

function classPrettyLabel(classId: string): string {
  const m = /class[-_\s]*(\d+)/i.exec(classId || '');
  return m ? `Class ${m[1]}` : classId || 'Class 1';
}

function subjectPrettyLabel(subjectId: string, isKn: boolean): string {
  const s = (subjectId || '').toLowerCase();
  if (s.includes('kan') || isKn) return 'Kannada · ಕನ್ನಡ';
  if (s.includes('eng')) return 'English';
  if (s.includes('math')) return 'Mathematics';
  if (s.includes('evs') || s.includes('sci')) return 'EVS / Science';
  return subjectId || 'Language';
}

/**
 * Generates a full, print-ready AND online-solvable Classroom Pack for ANY lesson:
 * - 5 Printable Worksheets (strictly > 3!)
 * - Bilingual Dictionary (English <-> Kannada)
 * - Prose / Poem Reading Sheet (full compiled text + textbook pages + moral)
 * - Hands-On Lesson Project (materials, 5-step checklist, rubric)
 * - Complete Answer Key for all 5 worksheets
 */
export function buildClassroomPack(pkg: LessonLearningPackage): ClassroomPackData {
  // STRICT: Worksheets, reading sheet & answer key use the SUBJECT's language ONLY!
  // English lessons stay 100% English (never flipped by pkg.titleKn or global Kannada UI toggle).
  // The Bilingual Dictionary tab always remains English + Kannada.
  const isKn = isKannadaPackage(pkg);
  const strictImg = (url?: string): string | undefined =>
    url && isStrictLessonVocabImage(url, pkg) ? url : undefined;

  const primaryImage = strictImg(
    pkg.scenes.find((s) => s.image?.publicUrl)?.image?.publicUrl ||
      pkg.scenes[0]?.images?.[0]?.publicUrl
  );

  const prScenes = getPictureReadingScenesForLesson({
    lessonId: pkg.lessonId,
    titleEn: pkg.titleEn,
    titleKn: pkg.titleKn,
    subjectId: pkg.subjectId,
  });

  // ===========================================================================
  // 1. BILINGUAL DICTIONARY (Merged Vocab + Picture Hotspots + Key Scene Terms)
  // ===========================================================================
  const dictMap = new Map<string, BilingualDictEntry>();

  for (const v of pkg.vocabulary || []) {
    const key = normKey(v.word);
    if (!key) continue;
    dictMap.set(key, {
      id: `dict-v-${v.id}`,
      word: v.word,
      kannadaWord: isKn ? v.word : v.kannadaMeaning,
      meaningEn: v.meaning || v.simpleExplanation,
      meaningKn: v.kannadaMeaning || (isKn ? v.meaning : undefined),
      exampleEn: v.exampleFromSource || v.simpleExplanation,
      exampleKn: isKn ? v.exampleFromSource || v.simpleExplanation : undefined,
      pronunciation: v.pronunciation,
      imageUrl: isStrictLessonVocabImage(v.imageUrl, pkg) ? v.imageUrl : undefined,
      visualKey: resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning || ''}`) || undefined,
      sourcePage: v.sourcePage || undefined,
      letterGroup: getLetterGroup(v.word),
    });
  }

  for (const pr of prScenes) {
    for (const hs of pr.hotspots) {
      const displayWord = isKn ? hs.labelKn || hs.labelEn : hs.labelEn || hs.labelKn;
      const key = normKey(displayWord);
      if (!key || dictMap.has(key)) continue;
      dictMap.set(key, {
        id: `dict-pr-${hs.id}`,
        word: displayWord,
        kannadaWord: hs.labelKn,
        meaningEn: hs.explanationEn || hs.labelEn,
        meaningKn: hs.explanationKn || hs.labelKn,
        exampleEn: hs.sentenceEn,
        exampleKn: hs.sentenceKn,
        imageUrl: pr.imageUrl,
        visualKey: resolveVisualKey(undefined, `${hs.labelEn || ''} ${hs.labelKn || ''}`) || undefined,
        letterGroup: getLetterGroup(displayWord),
      });
    }
  }

  const dictionary = Array.from(dictMap.values()).sort((a, b) =>
    a.word.localeCompare(b.word, isKn ? 'kn' : 'en')
  );

  // ===========================================================================
  // 2. PROSE / POEM READING SHEET
  // ===========================================================================
  const poet = resolveLessonPoetInfo(pkg);
  const textbookImages: Array<{ url: string; caption: string; page?: number }> = [];
  const seenImg = new Set<string>();
  for (const sc of pkg.scenes) {
    const candidates = [
      ...(sc.image?.publicUrl ? [sc.image] : []),
      ...(sc.images || []),
    ];
    for (const c of candidates) {
      if (c.publicUrl && !seenImg.has(c.publicUrl)) {
        seenImg.add(c.publicUrl);
        textbookImages.push({
          url: c.publicUrl,
          caption: c.caption || sc.title,
          page: c.pdfPageNumber || sc.sourcePage,
        });
      }
    }
  }

  const sightWords = Array.from(
    new Set([
      ...(pkg.vocabulary || []).map((v) => v.word),
      ...pkg.scenes.flatMap((s) => s.keyTerms || []),
    ])
  )
    .filter(Boolean)
    .slice(0, 14);

  const firstMoral =
    pkg.scenes[pkg.scenes.length - 1]?.interactiveActivity?.expectedTakeaway ||
    pkg.scenes[pkg.scenes.length - 1]?.simpleExplanation ||
    (isKn
      ? 'ಒಗ್ಗಟ್ಟು, ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಮತ್ತು ಸಂತೋಷದಿಂದ ಕಲಿಯುವುದೇ ಈ ಪಾಠದ ಮುಖ್ಯ ಸಂದೇಶ.'
      : 'Kindness, curiosity, and learning together make every day brighter!');

  const readingSheet: ReadingSheetData = {
    format: pkg.lessonFormat === 'poem' ? 'poem' : 'prose',
    titleEn: pkg.titleEn,
    titleKn: pkg.titleKn,
    authorName: poet?.poetName,
    authorNameKn: poet?.poetNameKn,
    sections: pkg.scenes.map((sc) => ({
      id: sc.id,
      number: sc.sceneNumber,
      headingEn: sc.title,
      headingKn: isKn ? sc.titleKn || sc.title : undefined,
      text: sc.originalSourceText || sc.simpleExplanation,
      explanationEn: sc.simpleExplanation,
      explanationKn: isKn ? sc.kannadaSupport : undefined,
      imageUrl: strictImg(sc.image?.publicUrl || sc.images?.[0]?.publicUrl),
      sourcePage: sc.sourcePage,
      keyTerms: sc.keyTerms || [],
    })),
    sightWords,
    textbookImages: textbookImages.filter((t) => Boolean(strictImg(t.url))).slice(0, 6),
    moralEn: firstMoral,
    moralKn: isKn
      ? pkg.scenes[pkg.scenes.length - 1]?.kannadaSupport ||
        'ಈ ಪಾಠದ ಒಳ್ಳೆಯ ಅಂಶಗಳನ್ನು ಪ್ರತಿದಿನ ಪಾಲಿಸೋಣ!'
      : firstMoral,
  };

  // ===========================================================================
  // 3. COLLECT QUESTION POOLS FOR 5 RICH PRINTABLE WORKSHEETS (> 3!)
  // ===========================================================================
  const mcqPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const tfPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const fillPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const matchPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const shortPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const oralPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  const seenPrompt = new Set<string>();

  const addTo = (
    pool: Omit<WorksheetQuestion, 'id' | 'number'>[],
    q: Omit<WorksheetQuestion, 'id' | 'number'>
  ) => {
    const k = normKey(q.prompt);
    if (!k || seenPrompt.has(k)) return;
    seenPrompt.add(k);
    pool.push(q);
  };

  // From Vocabulary
  for (const v of pkg.vocabulary || []) {
    if (v.practiceQuestion?.prompt && v.practiceQuestion.options?.length >= 2) {
      addTo(mcqPool, {
        type: 'mcq',
        marks: 1,
        prompt: v.practiceQuestion.prompt,
        promptKn: isKn ? v.practiceQuestion.prompt : undefined,
        imageUrl: isStrictLessonVocabImage(v.imageUrl, pkg) ? v.imageUrl : undefined,
        options: v.practiceQuestion.options,
        correctAnswer: v.practiceQuestion.correctAnswer,
        hint: v.practiceQuestion.explanation,
        sourcePage: v.sourcePage,
      });
    }
    if (v.word && v.meaning) {
      const hasKn = (s?: string) => Boolean(s && /[\u0C80-\u0CFF]/.test(s));
      if (!isKn && (hasKn(v.word) || hasKn(v.meaning))) continue;
      addTo(fillPool, {
        type: 'fill_blank',
        marks: 1,
        prompt: isKn
          ? `________ ಎಂದರೆ "${v.meaning}".`
          : `________ means "${v.meaning}".`,
        promptKn: isKn ? `________ ಎಂದರೆ "${v.kannadaMeaning || v.meaning}".` : undefined,
        correctAnswer: v.word,
        acceptedAnswers: isKn ? [v.word, v.kannadaMeaning || ''].filter(Boolean) : [v.word],
        hint: !isKn && hasKn(v.simpleExplanation) ? undefined : v.simpleExplanation,
        sourcePage: v.sourcePage,
      });
    }
  }

  // From Picture Reading Hotspots (great for lower classes!)
  for (const pr of prScenes) {
    if (pr.hotspots.length >= 3) {
      pr.hotspots.slice(0, 6).forEach((hs, idx) => {
        const ans = isKn ? hs.labelKn : hs.labelEn;
        const distractors = pr.hotspots
          .filter((o) => o.id !== hs.id)
          .slice(idx % Math.max(1, pr.hotspots.length - 3), (idx % Math.max(1, pr.hotspots.length - 3)) + 3)
          .map((o) => (isKn ? o.labelKn : o.labelEn));
        const options = Array.from(new Set([ans, ...distractors])).slice(0, 4);
        if (options.length >= 2) {
          addTo(mcqPool, {
            type: 'mcq',
            marks: 1,
            prompt: isKn
              ? `ಚಿತ್ರ ನೋಡಿ ಸರಿಯಾದ ಉತ್ತರ ಆರಿಸಿ: “${hs.explanationKn || hs.sentenceKn}”`
              : `Look at the picture! Choose the word for: “${hs.explanationEn}”`,
            promptKn: isKn ? hs.explanationKn || hs.sentenceKn : undefined,
            imageUrl: strictImg(pr.imageUrl) || pr.imageUrl,
            options,
            correctAnswer: ans,
            hint: isKn ? hs.sentenceKn : hs.sentenceEn,
          });
        }
        if (hs.teacherPromptEn || hs.teacherPromptKn) {
          addTo(oralPool, {
            type: 'oral',
            marks: 1,
            prompt: isKn
              ? hs.teacherPromptKn || `ಚಿತ್ರದಲ್ಲಿ ${hs.labelKn} ತೋರಿಸಿ ಒಂದು ವಾಕ್ಯ ಹೇಳಿ.`
              : hs.teacherPromptEn || `Point to the ${hs.labelEn} and say a sentence aloud.`,
            promptKn: isKn ? hs.teacherPromptKn : undefined,
            imageUrl: strictImg(pr.imageUrl) || pr.imageUrl,
            correctAnswer: isKn ? hs.sentenceKn : hs.sentenceEn,
          });
        }
      });
    }
  }

  // From Scene Questions & Mini-Activities
  for (const sc of pkg.scenes) {
    const scImg = strictImg(sc.image?.publicUrl || sc.images?.[0]?.publicUrl);
    for (const q of sc.questions || []) {
      const qImg = strictImg(q.imageUrl) || scImg;
      if (q.format === 'true_false') {
        addTo(tfPool, {
          type: 'true_false',
          marks: 1,
          prompt: q.prompt,
          promptKn: isKn ? q.promptKn : undefined,
          imageUrl: qImg,
          options: q.options?.length ? q.options : isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
          correctAnswer: q.correctAnswer,
          acceptedAnswers: q.acceptedAnswers,
          hint: q.explanation,
          sourcePage: q.sourcePage || sc.sourcePage,
        });
      } else if (q.format === 'match_following' && q.matchPairs?.length) {
        addTo(matchPool, {
          type: 'matching',
          marks: Math.min(4, q.matchPairs.length),
          prompt: q.prompt || (isKn ? 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ (Match the Following)' : 'Match the following pairs from the lesson:'),
          promptKn: isKn ? q.promptKn : undefined,
          matchPairs: q.matchPairs.slice(0, 5),
          correctAnswer: q.matchPairs.slice(0, 5).map((p) => `${p.left} → ${p.right}`).join('; '),
          sourcePage: q.sourcePage || sc.sourcePage,
        });
      } else if (q.format === 'fill_in_blanks') {
        addTo(fillPool, {
          type: 'fill_blank',
          marks: 1,
          prompt: q.prompt,
          promptKn: isKn ? q.promptKn : undefined,
          imageUrl: qImg,
          correctAnswer: q.correctAnswer,
          acceptedAnswers: q.acceptedAnswers,
          hint: q.explanation,
          sourcePage: q.sourcePage || sc.sourcePage,
        });
      } else if (q.options && q.options.length >= 2) {
        addTo(mcqPool, {
          type: 'mcq',
          marks: 1,
          prompt: q.prompt,
          promptKn: isKn ? q.promptKn : undefined,
          imageUrl: qImg,
          options: q.options,
          correctAnswer: q.correctAnswer,
          hint: q.explanation,
          sourcePage: q.sourcePage || sc.sourcePage,
        });
      } else {
        addTo(shortPool, {
          type: 'short_answer',
          marks: 2,
          prompt: q.prompt,
          promptKn: isKn ? q.promptKn : undefined,
          imageUrl: qImg,
          correctAnswer: q.correctAnswer,
          acceptedAnswers: q.acceptedAnswers,
          hint: q.explanation,
          sourcePage: q.sourcePage || sc.sourcePage,
        });
      }
    }
    if (sc.preparatoryActivity?.prompts?.[0]) {
      addTo(oralPool, {
        type: 'oral',
        marks: 1,
        prompt: sc.preparatoryActivity.prompts[0],
        imageUrl: scImg,
        correctAnswer: sc.simpleExplanation,
        sourcePage: sc.sourcePage,
      });
    }
    // Synthesize lesson-grounded key-term fill-in-blanks from scene text (covers Maths/Science/EVS/PDF uploads!)
    const baseSent = (sc.simpleExplanation || sc.originalSourceText || '').split(/[.!?]/)[0]?.trim() || '';
    if (baseSent.length >= 16 && sc.keyTerms?.length) {
      for (const term of sc.keyTerms.slice(0, 2)) {
        const clean = term.trim();
        if (clean.length < 3 || clean.length > 26) continue;
        const rx = new RegExp(clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        if (!rx.test(baseSent)) continue;
        addTo(fillPool, {
          type: 'fill_blank',
          marks: 1,
          prompt: baseSent.replace(rx, '________'),
          correctAnswer: clean,
          acceptedAnswers: [clean],
          hint: baseSent,
          sourcePage: sc.sourcePage,
        });
      }
    }
  }

  // From Textbook Exercises & LBA
  for (const ex of pkg.textbookExercises || []) {
    if (ex.matchPairs?.length) {
      addTo(matchPool, {
        type: 'matching',
        marks: Math.min(4, ex.matchPairs.length),
        prompt: ex.originalQuestion,
        matchPairs: ex.matchPairs.slice(0, 5),
        correctAnswer: ex.matchPairs.slice(0, 5).map((p) => `${p.left} → ${p.right}`).join('; '),
        sourcePage: ex.sourcePage,
      });
    } else if (ex.interactionType === 'fill_in_blanks') {
      addTo(fillPool, {
        type: 'fill_blank',
        marks: 1,
        prompt: ex.originalQuestion,
        imageUrl: strictImg(ex.imageUrl),
        correctAnswer: ex.correctAnswer,
        acceptedAnswers: ex.acceptedAnswers,
        wordBank: ex.wordBank,
        sourcePage: ex.sourcePage,
      });
    } else if (
      ex.options?.length === 2 &&
      ex.options.some((o) => /^(true|false|ಸರಿ|ತಪ್ಪು)/i.test(o.trim()))
    ) {
      addTo(tfPool, {
        type: 'true_false',
        marks: 1,
        prompt: ex.originalQuestion,
        options: ex.options?.length ? ex.options : isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: ex.correctAnswer,
        sourcePage: ex.sourcePage,
      });
    } else if (ex.options && ex.options.length >= 2) {
      addTo(mcqPool, {
        type: 'mcq',
        marks: 1,
        prompt: ex.originalQuestion,
        imageUrl: strictImg(ex.imageUrl),
        options: ex.options,
        correctAnswer: ex.correctAnswer,
        sourcePage: ex.sourcePage,
      });
    } else if (ex.interactionType === 'speaking') {
      addTo(oralPool, {
        type: 'oral',
        marks: 1,
        prompt: ex.originalQuestion,
        imageUrl: strictImg(ex.imageUrl),
        correctAnswer: ex.correctAnswer || ex.explanation,
        sourcePage: ex.sourcePage,
      });
    } else if (ex.interactionType !== 'drawing') {
      addTo(shortPool, {
        type: 'short_answer',
        marks: 2,
        prompt: ex.originalQuestion,
        imageUrl: strictImg(ex.imageUrl),
        correctAnswer: ex.correctAnswer || ex.explanation,
        sourcePage: ex.sourcePage,
      });
    }
  }

  // From Interactive Games quizzes
  for (const gm of pkg.interactiveGames || []) {
    if (gm.pairs?.length) {
      addTo(matchPool, {
        type: 'matching',
        marks: Math.min(4, gm.pairs.length),
        prompt: gm.title || (isKn ? 'ಪದಗಳನ್ನು ಹೊಂದಿಸಿ' : 'Match the pairs from the game:'),
        matchPairs: gm.pairs.slice(0, 5),
        correctAnswer: gm.pairs.slice(0, 5).map((p) => `${p.left} → ${p.right}`).join('; '),
      });
    }
    for (const qq of gm.quizQuestions || []) {
      if (qq.options?.length >= 2) {
        addTo(mcqPool, {
          type: 'mcq',
          marks: 1,
          prompt: qq.prompt,
          imageUrl: strictImg(qq.imageUrl || gm.imageUrl),
          options: qq.options,
          correctAnswer: qq.correctAnswer,
          hint: qq.explanation,
        });
      }
    }
  }

  // From LBA items
  for (const lba of pkg.lbaItems || []) {
    if (lba.interactionType === 'true_false') {
      addTo(tfPool, {
        type: 'true_false',
        marks: 1,
        prompt: lba.originalQuestionText,
        options: lba.options?.length ? lba.options : isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: lba.verifiedAnswer,
        sourcePage: lba.sourcePage,
      });
    } else if (lba.interactionType === 'fill_in_blanks') {
      addTo(fillPool, {
        type: 'fill_blank',
        marks: 1,
        prompt: lba.originalQuestionText,
        correctAnswer: lba.verifiedAnswer,
        acceptedAnswers: lba.acceptedAnswers,
        sourcePage: lba.sourcePage,
      });
    } else if (lba.interactionType === 'matching' && lba.matchPairs?.length) {
      addTo(matchPool, {
        type: 'matching',
        marks: Math.min(4, lba.matchPairs.length),
        prompt: lba.originalQuestionText,
        matchPairs: lba.matchPairs.slice(0, 5),
        correctAnswer: lba.matchPairs.slice(0, 5).map((p) => `${p.left} → ${p.right}`).join('; '),
        sourcePage: lba.sourcePage,
      });
    } else if (lba.options && lba.options.length >= 2) {
      addTo(mcqPool, {
        type: 'mcq',
        marks: 1,
        prompt: lba.originalQuestionText,
        imageUrl: strictImg(lba.imageUrl),
        options: lba.options,
        correctAnswer: lba.verifiedAnswer,
        sourcePage: lba.sourcePage,
      });
    } else if (lba.interactionType === 'speaking') {
      addTo(oralPool, {
        type: 'oral',
        marks: 1,
        prompt: lba.originalQuestionText,
        correctAnswer: lba.verifiedAnswer || lba.explanation,
        sourcePage: lba.sourcePage,
      });
    }
  }

  // From Unit Test questions inside the package (adds rich variety across WS 1–5!)
  const isTfText = (s?: string) =>
    /^(true|false|yes|no|ಸರಿ|ತಪ್ಪು|ಹೌದು|ಇಲ್ಲ|ಸರಿ\s*\(true\)|ತಪ್ಪು\s*\(false\))$/i.test((s || '').trim());
  for (const uq of pkg.unitTest?.questions || []) {
    if (
      uq.questionType === 'true_false' ||
      (uq.options?.length === 2 && uq.options.some((o) => isTfText(o))) ||
      isTfText(uq.correctAnswer)
    ) {
      addTo(tfPool, {
        type: 'true_false',
        marks: 1,
        prompt: uq.prompt,
        options: uq.options?.length ? uq.options : isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: uq.correctAnswer,
        hint: uq.rubricHint,
        sourcePage: uq.sourcePage,
      });
    } else if (uq.questionType === 'multiple_choice' && uq.options && uq.options.length >= 2) {
      addTo(mcqPool, {
        type: 'mcq',
        marks: 1,
        prompt: uq.prompt,
        imageUrl: strictImg(uq.imageUrl),
        options: uq.options,
        correctAnswer: uq.correctAnswer,
        hint: uq.rubricHint,
        sourcePage: uq.sourcePage,
      });
    } else if (uq.questionType === 'fill_in_blanks') {
      addTo(fillPool, {
        type: 'fill_blank',
        marks: 1,
        prompt: uq.prompt,
        correctAnswer: uq.correctAnswer,
        acceptedAnswers: uq.acceptedAnswers,
        hint: uq.rubricHint,
        sourcePage: uq.sourcePage,
      });
    } else if (uq.prompt && uq.correctAnswer) {
      addTo(shortPool, {
        type: 'short_answer',
        marks: 2,
        prompt: uq.prompt,
        imageUrl: strictImg(uq.imageUrl),
        correctAnswer: uq.correctAnswer,
        acceptedAnswers: uq.acceptedAnswers,
        hint: uq.rubricHint,
        sourcePage: uq.sourcePage,
      });
    }
  }

  const pureDict = dictionary.filter((d) =>
    isKn ? Boolean(d.meaningKn || d.meaningEn) : !/[\u0C80-\u0CFF]/.test(`${d.word} ${d.meaningEn}`)
  );

  // Synthesize backup True/False questions if pool has < 5 (strictly pure-language!)
  if (tfPool.length < 5 && pureDict.length >= 2) {
    pureDict.slice(0, 6).forEach((entry, i) => {
      const wrongEntry = pureDict[(i + 1) % pureDict.length];
      const makeTrue = i % 2 === 0;
      const shownMeaning = makeTrue ? entry.meaningEn : wrongEntry.meaningEn;
      addTo(tfPool, {
        type: 'true_false',
        marks: 1,
        prompt: isKn
          ? `“${entry.word}” ಎಂದರೆ “${makeTrue ? entry.meaningKn || entry.meaningEn : wrongEntry.meaningKn || wrongEntry.meaningEn}”.`
          : `The word “${entry.word}” means “${shownMeaning}”.`,
        options: isKn ? ['ಸರಿ (True)', 'ತಪ್ಪು (False)'] : ['True', 'False'],
        correctAnswer: makeTrue ? (isKn ? 'ಸರಿ (True)' : 'True') : (isKn ? 'ತಪ್ಪು (False)' : 'False'),
        hint: isKn ? entry.meaningKn || entry.meaningEn : entry.meaningEn,
      });
    });
  }

  // Synthesize backup Match Pairs from Dictionary if pool is empty (STRICT subject language!)
  if (matchPool.length === 0 && pureDict.length >= 3) {
    const pairs = pureDict.slice(0, 5).map((d) => ({
      left: d.word,
      right: isKn ? d.meaningKn || d.meaningEn : truncateShort(d.meaningEn, 48),
    }));
    matchPool.push({
      type: 'matching',
      marks: pairs.length,
      prompt: isKn
        ? 'ಪದಗಳನ್ನು ಅವುಗಳ ಸರಿಯಾದ ಅರ್ಥಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ ಬರೆಯಿರಿ:'
        : 'Match each lesson word in Column A with its correct meaning in Column B:',
      matchPairs: pairs,
      correctAnswer: pairs.map((p) => `${p.left} → ${p.right}`).join('; '),
    });
  }

  // Helper: spread items evenly across start, middle, and end of the lesson
  const spreadAcrossOrder = <T,>(arr: T[]): T[] => {
    if (arr.length <= 2) return [...arr];
    const buckets = 3;
    const out: T[] = [];
    const step = Math.ceil(arr.length / buckets);
    for (let offset = 0; offset < step; offset++) {
      for (let b = 0; b < buckets; b++) {
        const idx = b * step + offset;
        if (idx < arr.length) out.push(arr[idx]);
      }
    }
    return out;
  };

  // Helper: safely split graphemes for Kannada & English without breaking matras
  const safeGraphemes = (text: string): string[] => {
    const clean = (text || '').trim();
    if (!clean) return [];
    try {
      const Seg = (Intl as unknown as {
        Segmenter?: new (loc?: string, opts?: { granularity: 'grapheme' }) => {
          segment: (s: string) => Iterable<{ segment: string }>;
        };
      }).Segmenter;
      if (typeof Seg === 'function') {
        return Array.from(new Seg(isKn ? 'kn' : 'en', { granularity: 'grapheme' }).segment(clean), (x) => x.segment);
      }
    } catch {
      // Fallback below
    }
    return Array.from(clean);
  };

  // Helper: lighten any heavy "write 1 or 2 short sentences" phrasing to word/phrase
  const lightenShortPrompt = (q: Omit<WorksheetQuestion, 'id' | 'number'>): Omit<WorksheetQuestion, 'id' | 'number'> => {
    let prompt = q.prompt || '';
    if (/write\s+(1|one|2|two|1–2|1-2|1\s+or\s+2)\s*(short|neat|complete)?\s*sentences?\s*(about|on)?/i.test(prompt)) {
      prompt = prompt.replace(
        /write\s+(1|one|2|two|1–2|1-2|1\s+or\s+2)\s*(short|neat|complete)?\s*sentences?\s*(about|on)?/i,
        'Answer in one word or short phrase about'
      );
    }
    let promptKn = q.promptKn;
    if (promptKn && /(1–2|1-2|1\s*ಅಥವಾ\s*2|ಒಂದು|ಎರಡು)\s*(ಚಿಕ್ಕ|ಸರಳ|ಅಂದವಾದ)?\s*ವಾಕ್ಯಗಳಲ್ಲಿ\s*(ಬರೆಯಿರಿ|ಉತ್ತರಿಸಿ)/u.test(promptKn)) {
      promptKn = promptKn.replace(
        /(1–2|1-2|1\s*ಅಥವಾ\s*2|ಒಂದು|ಎರಡು)\s*(ಚಿಕ್ಕ|ಸರಳ|ಅಂದವಾದ)?\s*ವಾಕ್ಯಗಳಲ್ಲಿ\s*(ಬರೆಯಿರಿ|ಉತ್ತರಿಸಿ)/u,
        'ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ'
      );
    }
    const rawAns = (q.correctAnswer || '').trim();
    const shortAns =
      rawAns.split(/\s+/).length > 8
        ? truncateShort(rawAns.split(/[.!?]/)[0] || rawAns, 48)
        : rawAns;
    return {
      ...q,
      marks: 1,
      prompt,
      promptKn,
      correctAnswer: shortAns || q.correctAnswer,
    };
  };

  // Guarantee short answer items from scenes across the WHOLE lesson (1 word or short phrase — never heavy sentences!)
  if (shortPool.length < 4) {
    const spreadScenes = spreadAcrossOrder(pkg.scenes);
    for (const sc of spreadScenes) {
      if (shortPool.length >= 6) break;
      const baseSent = (sc.simpleExplanation || sc.originalSourceText || '').split(/[.!?]/)[0]?.trim() || '';
      const shortKey = (sc.keyTerms || []).find((t) => {
        const clean = t.trim();
        return clean.length >= 2 && clean.length <= 24 && (!isKn ? !/[\u0C80-\u0CFF]/.test(clean) : true);
      });
      if (shortKey && baseSent) {
        const rx = new RegExp(shortKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        if (rx.test(baseSent)) {
          addTo(shortPool, {
            type: 'short_answer',
            marks: 1,
            prompt: isKn
              ? `“${sc.titleKn || sc.title}” — ಒಂದು ಪದದಲ್ಲಿ ಉತ್ತರಿಸಿ: ${baseSent.replace(rx, '________')}`
              : `One-word clue (“${sc.title}”): ${baseSent.replace(rx, '________')}`,
            imageUrl: strictImg(sc.image?.publicUrl || primaryImage),
            correctAnswer: shortKey.trim(),
            acceptedAnswers: [shortKey.trim()],
            sourcePage: sc.sourcePage,
          });
          continue;
        }
      }
      if (shortKey) {
        addTo(shortPool, {
          type: 'short_answer',
          marks: 1,
          prompt: isKn
            ? `“${sc.titleKn || sc.title}” ಪಾಠದ ಭಾಗದಿಂದ 1 ಮುಖ್ಯ ಪದ ಅಥವಾ ಚಿಕ್ಕ ಪದಪುಂಜ ಬರೆಯಿರಿ.`
            : `Write 1 key word or short phrase from “${sc.title}”.`,
          imageUrl: strictImg(sc.image?.publicUrl || primaryImage),
          correctAnswer: shortKey.trim(),
          acceptedAnswers: (sc.keyTerms || []).map((t) => t.trim()).filter(Boolean),
          sourcePage: sc.sourcePage,
        });
      }
    }
  }

  // Build joyful Missing-Letter Word Puzzles across the ENTIRE lesson's vocabulary
  const puzzlePool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  for (const v of spreadAcrossOrder(pkg.vocabulary || [])) {
    const word = (v.word || '').trim();
    if (!word || /\s/.test(word)) continue;
    const isAsciiWord = /^[A-Za-z]{3,10}$/.test(word);
    if (!isKn && /[\u0C80-\u0CFF]/.test(`${word} ${v.meaning || ''}`)) continue;

    if (isAsciiWord) {
      const chars = word.split('');
      const vowelIndices = chars
        .map((ch, idx) => (idx > 0 && idx < chars.length - 1 && /[aeiou]/i.test(ch) ? idx : -1))
        .filter((idx) => idx >= 0);
      const hideIdx = vowelIndices.length > 0 ? vowelIndices[0] : Math.floor(chars.length / 2);
      const missingChar = chars[hideIdx];
      const masked = chars.map((ch, idx) => (idx === hideIdx ? '_' : ch)).join(' ');
      const clue = truncateShort(v.meaning || v.simpleExplanation || '', 44);
      addTo(puzzlePool, {
        type: 'fill_blank',
        marks: 1,
        prompt: isKn
          ? `ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ ಪದ ಪೂರ್ಣಗೊಳಿಸಿ: ${masked}${clue ? `  (ಸುಳಿವು: ${clue})` : ''}`
          : `Missing letter fun! Complete the word: ${masked}${clue ? `  (Clue: ${clue})` : ''}`,
        promptKn: isKn
          ? `ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ ಪದ ಪೂರ್ಣಗೊಳಿಸಿ: ${masked}  (ಸುಳಿವು: ${truncateShort(v.kannadaMeaning || clue, 44)})`
          : undefined,
        correctAnswer: word,
        acceptedAnswers: [word, word.toLowerCase(), missingChar, missingChar.toLowerCase()],
        visualKey:
          resolveVisualKey(undefined, `${word} ${v.kannadaMeaning || ''} ${v.meaning || ''}`) ||
          undefined,
        sourcePage: v.sourcePage,
      });
    } else if (isKn) {
      const segs = safeGraphemes(word);
      if (segs.length >= 2 && segs.length <= 8) {
        const hideIdx = segs.length === 2 ? 1 : Math.floor(segs.length / 2);
        const missingSeg = segs[hideIdx];
        const masked = segs.map((s, idx) => (idx === hideIdx ? '_' : s)).join(' ');
        const clue = truncateShort(v.kannadaMeaning || v.meaning || '', 44);
        addTo(puzzlePool, {
          type: 'fill_blank',
          marks: 1,
          prompt: `ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ ಪದ ಪೂರ್ಣಗೊಳಿಸಿ: ${masked}${clue ? `  (ಸುಳಿವು: ${clue})` : ''}`,
          correctAnswer: word,
          acceptedAnswers: [word, missingSeg],
          visualKey:
            resolveVisualKey(undefined, `${word} ${v.kannadaMeaning || ''} ${v.meaning || ''}`) ||
            undefined,
          sourcePage: v.sourcePage,
        });
      }
    }
    if (puzzlePool.length >= 8) break;
  }

  // Helper to number questions cleanly and compute totalMarks
  const finalizeWs = (
    id: string,
    num: number,
    meta: {
      titleEn: string;
      titleKn: string;
      subtitleEn: string;
      subtitleKn: string;
      instructionsEn: string;
      instructionsKn: string;
      badgeEn: string;
      badgeKn: string;
      learningObjectiveEn?: string;
      learningObjectiveKn?: string;
      accentHex: string;
      wordBank?: string[];
    },
    rawQs: Omit<WorksheetQuestion, 'id' | 'number'>[]
  ): ClassroomWorksheet => {
    const questions: WorksheetQuestion[] = rawQs.map((q, i) => ({
      ...q,
      id: `${id}-q${i + 1}`,
      number: i + 1,
    }));
    return {
      id,
      worksheetNumber: num,
      ...meta,
      questions,
      totalMarks: questions.reduce((sum, q) => sum + (q.marks || 1), 0),
    };
  };

  // Attach crisp clipart visualKey to any question lacking an image, using ONLY its own text
  const attachVisualKey = (
    q: Omit<WorksheetQuestion, 'id' | 'number'>,
    sectionCode: string,
    sectionTitleEn: string,
    sectionTitleKn: string
  ): Omit<WorksheetQuestion, 'id' | 'number'> => ({
    ...q,
    sectionCode,
    sectionTitleEn,
    sectionTitleKn,
    visualKey:
      q.visualKey ||
      resolveVisualKey(undefined, `${q.correctAnswer || ''} ${q.prompt}`) ||
      undefined,
  });

  // Build pure-language spelling / handwriting practice items evenly across the WHOLE lesson's vocabulary
  const spreadVocab = spreadAcrossOrder(pkg.vocabulary || []);
  const spellingPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = spreadVocab
    .slice(0, 8)
    .map((v) => ({
      type: 'spelling' as const,
      marks: 1,
      prompt: isKn
        ? `ಚಿತ್ರ ಮತ್ತು ಅರ್ಥ ನೋಡಿ ಪದವನ್ನು ಅಂದವಾಗಿ ಬರೆಯಿರಿ: “${v.meaning}”`
        : `Look at the clue and write the word neatly: “${v.meaning}”`,
      promptKn: isKn
        ? `ಚಿತ್ರ ಮತ್ತು ಅರ್ಥ ನೋಡಿ ಪದವನ್ನು ಅಂದವಾಗಿ ಬರೆಯಿರಿ: “${v.kannadaMeaning || v.meaning}”`
        : undefined,
      correctAnswer: v.word,
      acceptedAnswers: isKn ? [v.word, v.kannadaMeaning || ''].filter(Boolean) : [v.word],
      visualKey:
        resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning}`) ||
        undefined,
      hint: isKn
        ? `ಮೊದಲ ಅಕ್ಷರ: “${safeGraphemes(v.word)[0] || v.word.trim().slice(0, 1)}”`
        : `Starts with “${v.word.trim().slice(0, 1)}” (${v.word.trim().length} letters)`,
      sourcePage: v.sourcePage,
    }));

  // Grammar practice pool pulled straight from this lesson's grammar topics (short & playful!)
  const grammarPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = [];
  for (const g of pkg.grammarTopics || []) {
    for (const gq of (g.practiceQuestions || []).slice(0, 3)) {
      if (gq.options?.length >= 2) {
        grammarPool.push({
          type: 'mcq',
          marks: 1,
          prompt: gq.prompt,
          options: gq.options,
          correctAnswer: gq.correctAnswer,
          hint: gq.explanation,
          sourcePage: g.sourcePage,
        });
      } else {
        grammarPool.push(
          lightenShortPrompt({
            type: 'short_answer',
            marks: 1,
            prompt: gq.prompt,
            correctAnswer: gq.correctAnswer,
            hint: gq.explanation,
            sourcePage: g.sourcePage,
          })
        );
      }
    }
    if (grammarPool.length === 0 && g.sourceExamples?.length) {
      grammarPool.push({
        type: 'short_answer',
        marks: 1,
        prompt: isKn
          ? `“${g.topicNameKn || g.topicName}” — ಪಾಠದಿಂದ 2 ಪದಗಳನ್ನು ಬರೆಯಿರಿ.`
          : `Write 2 words for “${g.topicName}” from this lesson.`,
        correctAnswer: g.sourceExamples.slice(0, 2).join(', '),
        sourcePage: g.sourcePage,
      });
    }
  }

  // Word-meaning recall items evenly sampled across the whole lesson
  const meaningPool: Omit<WorksheetQuestion, 'id' | 'number'>[] = spreadVocab
    .filter((v) => !(!isKn && /[\u0C80-\u0CFF]/.test(`${v.word} ${v.meaning || ''}`)))
    .slice(0, 4)
    .map((v) => ({
      type: 'fill_blank' as const,
      marks: 1,
      prompt: isKn
        ? `ಒಂದು ಪದದಲ್ಲಿ ಅರ್ಥ ಬರೆಯಿರಿ: ${v.word} = _______________`
        : `Short meaning clue: ${v.word} = _______________`,
      correctAnswer: truncateShort(v.meaning, 40),
      acceptedAnswers: [truncateShort(v.meaning, 40), v.meaning],
      visualKey:
        resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning}`) ||
        undefined,
      sourcePage: v.sourcePage,
    }));

  // Spread EVERY pool across start, middle & end of the lesson so all 5 worksheets reach the full chapter!
  const mcqSpread = spreadAcrossOrder(mcqPool);
  const tfSpread = spreadAcrossOrder(tfPool);
  const fillSpread = spreadAcrossOrder(fillPool);
  const matchSpread = spreadAcrossOrder(matchPool);
  const shortSpread = spreadAcrossOrder(shortPool.map(lightenShortPrompt));
  const oralSpread = spreadAcrossOrder(oralPool);
  const grammarSpread = spreadAcrossOrder(grammarPool);
  const puzzleSpread = spreadAcrossOrder(puzzlePool);

  // Non-repeating cursor slicer across Worksheets 1–5 (only wraps when a lesson pool runs out)
  const takeUniqueSlice = <T,>(arr: T[], start: number, count: number): T[] => {
    if (arr.length === 0) return [];
    const direct = arr.slice(start, start + count);
    if (direct.length > 0) return direct;
    const out: T[] = [];
    for (let i = 0; i < Math.min(count, arr.length); i++) {
      out.push(arr[(start + i) % arr.length]);
    }
    return out;
  };

  // Worksheet 1: Picture Words, Tick & Missing-Letter Fun (covers whole lesson vocabulary!)
  const ws1Base = takeUniqueSlice(mcqSpread, 0, 4);
  if (ws1Base.length < 4 && fillSpread.length > 0) ws1Base.push(...fillSpread.slice(0, 4 - ws1Base.length));
  const ws1WordBank = spreadVocab
    .slice(0, 8)
    .map((v) => v.word)
    .filter(Boolean);
  const ws1Qs = [
    ...ws1Base.map((q) =>
      attachVisualKey(q, 'A', 'Section A: Tick (✓) the Correct Word', 'ವಿಭಾಗ ಅ: ಸರಿಯಾದ ಉತ್ತರಕ್ಕೆ ✓ ಹಾಕಿ')
    ),
    ...takeUniqueSlice(spellingPool, 0, 3).map((q) =>
      attachVisualKey(q, 'B', 'Section B: Look, Say & Write the Word', 'ವಿಭಾಗ ಆ: ನೋಡಿ, ಹೇಳಿ ಮತ್ತು ಪದವನ್ನು ಬರೆಯಿರಿ')
    ),
    ...takeUniqueSlice(puzzleSpread.length ? puzzleSpread : meaningPool, 0, 2).map((q) =>
      attachVisualKey(
        q,
        'C',
        puzzleSpread.length ? 'Section C: Missing Letter Word Fun!' : 'Section C: Quick Word Meaning',
        puzzleSpread.length ? 'ವಿಭಾಗ ಇ: ಬಿಟ್ಟ ಅಕ್ಷರದ ಆಟ!' : 'ವಿಭಾಗ ಇ: ಪದದ ಚಿಕ್ಕ ಅರ್ಥ ಬರೆಯಿರಿ'
      )
    ),
  ];

  // Worksheet 2: Whole Lesson Story, Rhyme & Action Check
  const ws2Qs = [
    ...takeUniqueSlice(tfSpread, 0, 4).map((q) =>
      attachVisualKey(q, 'A', 'Section A: Tick True (✓) or False (✗)', 'ವಿಭಾಗ ಅ: ಸರಿ (✓) ಅಥವಾ ತಪ್ಪು (✗) ಗುರುತಿಸಿ')
    ),
    ...takeUniqueSlice(mcqSpread, 4, 4).map((q) =>
      attachVisualKey(q, 'B', 'Section B: Choose the Best Word', 'ವಿಭಾಗ ಆ: ಪಾಠದ ಸರಿಯಾದ ಪದ ಆರಿಸಿ')
    ),
    ...takeUniqueSlice(shortSpread, 0, 2).map((q) =>
      attachVisualKey(q, 'C', 'Section C: Answer in One Word or Short Phrase', 'ವಿಭಾಗ ಇ: ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ')
    ),
  ];

  // Worksheet 3: Word Box, Grammar & Word Fun
  const ws3Fill = takeUniqueSlice(fillSpread, 0, 5);
  const ws3Bank = Array.from(
    new Set(
      ws3Fill
        .map((q) => q.correctAnswer)
        .filter((x): x is string => Boolean(x && x.split(/\s+/).length <= 3))
    )
  ).slice(0, 8);
  const ws3Qs = [
    ...ws3Fill.map((q) =>
      attachVisualKey(q, 'A', 'Section A: Fill in the Blanks from the Word Box', 'ವಿಭಾಗ ಅ: ಪದಗಳ ಪೆಟ್ಟಿಗೆಯಿಂದ ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ')
    ),
    ...takeUniqueSlice(grammarSpread.length ? grammarSpread : meaningPool, 0, 3).map((q) =>
      attachVisualKey(
        q,
        'B',
        grammarSpread.length ? 'Section B: Playful Grammar Check' : 'Section B: Quick Word Meanings',
        grammarSpread.length ? 'ವಿಭಾಗ ಆ: ಸರಳ ವ್ಯಾಕರಣ ಆಟ' : 'ವಿಭಾಗ ಆ: ಪದಗಳ ಅರ್ಥ ಬರೆಯಿರಿ'
      )
    ),
    ...takeUniqueSlice(shortSpread, 2, 1).map((q) =>
      attachVisualKey(q, 'C', 'Section C: Quick One-Word or Phrase Answer', 'ವಿಭಾಗ ಇ: ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ')
    ),
  ];

  // Worksheet 4: Match, Puzzle & Quick Word Answers
  const ws4Qs = [
    ...takeUniqueSlice(matchSpread, 0, 2).map((q) =>
      attachVisualKey(q, 'A', 'Section A: Match Column A with Column B', 'ವಿಭಾಗ ಅ: ಎ ಮತ್ತು ಬಿ ಪಟ್ಟಿಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ')
    ),
    ...takeUniqueSlice(shortSpread, 3, 2).map((q) =>
      attachVisualKey(q, 'B', 'Section B: Answer in One Word or Short Phrase', 'ವಿಭಾಗ ಆ: ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ')
    ),
    ...takeUniqueSlice(puzzleSpread.length ? puzzleSpread : spellingPool, puzzleSpread.length ? 2 : 3, 3).map((q) =>
      attachVisualKey(
        q,
        'C',
        puzzleSpread.length ? 'Section C: Complete the Missing Letters!' : 'Section C: Spell & Practise Neatly',
        puzzleSpread.length ? 'ವಿಭಾಗ ಇ: ಬಿಟ್ಟ ಅಕ್ಷರಗಳನ್ನು ತುಂಬಿ ಆಟವಾಡಿ!' : 'ವಿಭಾಗ ಇ: ಪದಗಳನ್ನು ಅಂದವಾಗಿ ಬರೆಯಿರಿ'
      )
    ),
  ];

  // Worksheet 5: Full Lesson Star Quiz, Oral Fun & Drawing Corner
  const ws5Qs: Omit<WorksheetQuestion, 'id' | 'number'>[] = [
    ...takeUniqueSlice(mcqSpread, 8, 3).map((q) =>
      attachVisualKey(q, 'A', 'Section A: Whole Lesson Star Quiz', 'ವಿಭಾಗ ಅ: ಪೂರ್ಣ ಪಾಠದ ಸ್ಟಾರ್ ಕ್ವಿಜ್')
    ),
    ...takeUniqueSlice(tfSpread, 4, 2).map((q) =>
      attachVisualKey(q, 'A', 'Section A: Whole Lesson Star Quiz', 'ವಿಭಾಗ ಅ: ಪೂರ್ಣ ಪಾಠದ ಸ್ಟಾರ್ ಕ್ವಿಜ್')
    ),
    ...takeUniqueSlice(fillSpread, 5, 2).map((q) =>
      attachVisualKey(q, 'B', 'Section B: One-Word Lightning Challenge!', 'ವಿಭಾಗ ಆ: ಒಂದು ಪದದ ಮಿಂಚಿನ ಆಟ!')
    ),
    ...takeUniqueSlice(oralSpread, 0, 2).map((q) =>
      attachVisualKey(q, 'C', 'Section C: Say It Aloud & Act It Out!', 'ವಿಭಾಗ ಇ: ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ ಮತ್ತು ನಟಿಸಿ ತೋರಿಸಿ!')
    ),
    {
      type: 'drawing',
      marks: 4,
      sectionCode: 'D',
      sectionTitleEn: 'Section D: Draw, Colour & Label!',
      sectionTitleKn: 'ವಿಭಾಗ ಈ: ಚಿತ್ರ ಬಿಡಿಸಿ, ಬಣ್ಣ ತುಂಬಿ ಮತ್ತು 1 ಪದ ಬರೆಯಿರಿ!',
      prompt: isKn
        ? `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ನಿಮಗೆ ಇಷ್ಟವಾದ ಚಿತ್ರ ಬಿಡಿಸಿ, ಬಣ್ಣ ತುಂಬಿ ಮತ್ತು ಕೆಳಗೆ 1 ಪದದ ಹೆಸರು ಬರೆಯಿರಿ!`
        : `Draw and colour your favourite picture from “${pkg.titleEn}”. Write a 1-word label below it!`,
      promptKn: isKn
        ? `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ನಿಮಗೆ ಇಷ್ಟವಾದ ಚಿತ್ರ ಬಿಡಿಸಿ ಮತ್ತು ಕೆಳಗೆ 1 ಪದದ ಹೆಸರು ಬರೆಯಿರಿ!`
        : undefined,
      correctAnswer: isKn
        ? 'ವಿದ್ಯಾರ್ಥಿಯ ಸೃಜನಶೀಲ ಚಿತ್ರ ಮತ್ತು 1 ಪದದ ಹೆಸರು.'
        : 'Student creative drawing + 1-word label.',
    },
  ];

  const worksheets: ClassroomWorksheet[] = [
    finalizeWs(
      `ws-${pkg.lessonId}-1`,
      1,
      {
        titleEn: 'Worksheet 1: Picture Words & Spelling Fun',
        titleKn: 'ಕಾರ್ಯಪತ್ರ 1: ಚಿತ್ರ, ಪದಗಳು ಮತ್ತು ಬಿಟ್ಟ ಅಕ್ಷರ',
        subtitleEn: 'Tick words across the whole lesson, copy neatly & solve letter clues!',
        subtitleKn: 'ಪೂರ್ಣ ಪಾಠದ ಪದಗಳನ್ನು ಆರಿಸಿ, ಬರೆಯಿರಿ ಮತ್ತು ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ!',
        instructionsEn: 'Tick the right answer, write each word neatly, and finish the missing-letter clues!',
        instructionsKn: 'ಸರಿಯಾದ ಉತ್ತರಕ್ಕೆ ✓ ಹಾಕಿ, ಪದಗಳನ್ನು ಅಂದವಾಗಿ ಬರೆಯಿರಿ ಮತ್ತು ಬಿಟ್ಟ ಅಕ್ಷರಗಳನ್ನು ತುಂಬಿ!',
        badgeEn: 'Words · Puzzle',
        badgeKn: 'ಪದಸಂಪತ್ತು · ಆಟ',
        learningObjectiveEn: 'I can recognise, spell, and complete key words from the whole lesson.',
        learningObjectiveKn: 'ನಾನು ಪೂರ್ಣ ಪಾಠದ ಮುಖ್ಯ ಪದಗಳನ್ನು ಗುರುತಿಸಿ, ಅಂದವಾಗಿ ಬರೆಯಬಲ್ಲೆ.',
        accentHex: '#1E4D14',
        wordBank: ws1WordBank.length >= 3 ? ws1WordBank : undefined,
      },
      ws1Qs
    ),
    finalizeWs(
      `ws-${pkg.lessonId}-2`,
      2,
      {
        titleEn: 'Worksheet 2: True / False & Quick Lesson Quiz',
        titleKn: 'ಕಾರ್ಯಪತ್ರ 2: ಸರಿ / ತಪ್ಪು ಮತ್ತು ಚಿಕ್ಕ ಉತ್ತರ',
        subtitleEn: 'Play a True/False check and answer in one word or short phrase!',
        subtitleKn: 'ಸರಿ/ತಪ್ಪು ಗುರುತಿಸಿ ಮತ್ತು ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ!',
        instructionsEn: 'Mark True or False, tick the best word, and write a 1-word or short-phrase answer.',
        instructionsKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಗುರುತಿಸಿ, ಸರಿಯಾದ ಪದ ಆರಿಸಿ ಮತ್ತು ಒಂದು ಪದದಲ್ಲಿ ಉತ್ತರಿಸಿ.',
        badgeEn: 'Comprehension',
        badgeKn: 'ತಿಳುವಳಿಕೆ',
        learningObjectiveEn: 'I can recall fun facts from the lesson with quick word or phrase answers.',
        learningObjectiveKn: 'ನಾನು ಪಾಠದ ಸಂಗತಿಗಳನ್ನು ನೆನಪಿಸಿಕೊಂಡು ಚಿಕ್ಕದಾಗಿ ಉತ್ತರಿಸಬಲ್ಲೆ.',
        accentHex: '#2E9E4A',
      },
      ws2Qs
    ),
    finalizeWs(
      `ws-${pkg.lessonId}-3`,
      3,
      {
        titleEn: 'Worksheet 3: Word Box & Playful Grammar',
        titleKn: 'ಕಾರ್ಯಪತ್ರ 3: ಪದಗಳ ಪೆಟ್ಟಿಗೆ ಮತ್ತು ಸರಳ ವ್ಯಾಕರಣ',
        subtitleEn: 'Fill blanks using the Word Box and enjoy quick word-fun grammar!',
        subtitleKn: 'ಪದಗಳ ಪೆಟ್ಟಿಗೆಯಿಂದ ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಿ ಸರಳ ವ್ಯಾಕರಣ ಆಟವಾಡಿ!',
        instructionsEn: 'Pick words from the Word Box, solve the grammar fun, and write a word or short phrase.',
        instructionsKn: 'ಪದಗಳ ಪೆಟ್ಟಿಗೆಯಿಂದ ಸರಿಯಾದ ಪದ ಆರಿಸಿ, ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ.',
        badgeEn: 'Word Box · Grammar',
        badgeKn: 'ವ್ಯಾಕರಣ ಆಟ',
        learningObjectiveEn: 'I can pick the right words from the whole lesson to complete fun blanks.',
        learningObjectiveKn: 'ನಾನು ಸರಿಯಾದ ಪದಗಳನ್ನು ಆರಿಸಿ ಬಿಟ್ಟ ಸ್ಥಳ ತುಂಬಬಲ್ಲೆ.',
        accentHex: '#B45309',
        wordBank: ws3Bank.length >= 2 ? ws3Bank : undefined,
      },
      ws3Qs
    ),
    finalizeWs(
      `ws-${pkg.lessonId}-4`,
      4,
      {
        titleEn: 'Worksheet 4: Match, Letter Puzzle & Quick Answers',
        titleKn: 'ಕಾರ್ಯಪತ್ರ 4: ಹೊಂದಿಸಿ, ಬಿಟ್ಟ ಅಕ್ಷರ ಮತ್ತು ಚಿಕ್ಕ ಉತ್ತರ',
        subtitleEn: 'Match fun pairs, write a word or phrase & solve missing letters!',
        subtitleKn: 'ಜೋಡಿಗಳನ್ನು ಹೊಂದಿಸಿ, ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ ಮತ್ತು ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ!',
        instructionsEn: 'Match Column A with Column B, answer in one word or short phrase, and solve the letter puzzles!',
        instructionsKn: 'ಎ ಮತ್ತು ಬಿ ಪಟ್ಟಿಯನ್ನು ಹೊಂದಿಸಿ, ಒಂದು ಪದ/ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ ಮತ್ತು ಅಕ್ಷರದ ಆಟ ಪೂರ್ಣಗೊಳಿಸಿ.',
        badgeEn: 'Match & Puzzle',
        badgeKn: 'ಹೊಂದಿಸಿ · ಆಟ',
        learningObjectiveEn: 'I can match related lesson ideas and answer in quick words or phrases.',
        learningObjectiveKn: 'ನಾನು ಸಂಬಂಧಿತ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಬಲ್ಲೆ.',
        accentHex: '#7C3AED',
      },
      ws4Qs
    ),
    finalizeWs(
      `ws-${pkg.lessonId}-5`,
      5,
      {
        titleEn: 'Worksheet 5: Whole Lesson Star Quiz, Oral & Drawing',
        titleKn: 'ಕಾರ್ಯಪತ್ರ 5: ಪೂರ್ಣ ಪಾಠದ ಸ್ಟಾರ್ ಕ್ವಿಜ್ ಮತ್ತು ಚಿತ್ರಕಲೆ',
        subtitleEn: 'Star quiz across the lesson, lightning words, oral acting & drawing!',
        subtitleKn: 'ಪೂರ್ಣ ಪಾಠದ ಮಿಶ್ರ ಕ್ವಿಜ್, ಮೌಖಿಕ ಆಟ ಮತ್ತು ಚಿತ್ರಕಲಾ ಚಟುವಟಿಕೆ!',
        instructionsEn: 'Play the mixed star quiz, complete the 1-word blanks, say aloud, and draw with a 1-word label!',
        instructionsKn: 'ಸ್ಟಾರ್ ಕ್ವಿಜ್ ಬಿಡಿಸಿ, ಒಂದು ಪದ ಬರೆಯಿರಿ, ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ ಮತ್ತು 1 ಪದದ ಹೆಸರಿನೊಂದಿಗೆ ಚಿತ್ರ ಬಿಡಿಸಿ!',
        badgeEn: 'Star Finale',
        badgeKn: 'ಸ್ಟಾರ್ ಪರೀಕ್ಷೆ',
        learningObjectiveEn: 'I can play, speak, match, spell, and draw my favourite part of the whole lesson!',
        learningObjectiveKn: 'ನಾನು ಪೂರ್ಣ ಪಾಠದ ಆಟ, ಮಾತು, ಪದ ಮತ್ತು ಚಿತ್ರಕಲೆಯನ್ನು ಸಂತೋಷದಿಂದ ಮಾಡಬಲ್ಲೆ!',
        accentHex: '#1E4D14',
      },
      ws5Qs
    ),
  ];

  // ===========================================================================
  // 4. COMPLETE ANSWER KEY FOR ALL 5 WORKSHEETS
  // ===========================================================================
  const answerKey: AnswerKeySection[] = worksheets.map((ws) => ({
    worksheetId: ws.id,
    worksheetNumber: ws.worksheetNumber,
    titleEn: ws.titleEn,
    titleKn: ws.titleKn,
    totalMarks: ws.totalMarks,
    items: ws.questions.map((q) => ({
      number: q.number,
      promptShort: truncateShort(q.prompt, 84),
      answer:
        q.correctAnswer ||
        (q.matchPairs?.length
          ? q.matchPairs.map((p) => `${p.left} → ${p.right}`).join('; ')
          : q.type === 'drawing'
            ? 'Creative drawing — appreciate effort & neat label!'
            : 'Teacher/parent oral check — praise every complete attempt!'),
      marks: q.marks,
      type: q.type,
    })),
  }));

  const project = buildLessonProject(pkg, primaryImage, isKn);

  return {
    lessonId: pkg.lessonId,
    titleEn: pkg.titleEn,
    titleKn: pkg.titleKn,
    isKannada: isKn,
    classLabel: classPrettyLabel(pkg.classId),
    subjectLabel: subjectPrettyLabel(pkg.subjectId, isKn),
    sourcePages: pkg.sourcePages || [],
    worksheets,
    dictionary,
    readingSheet,
    project,
    answerKey,
  };
}
