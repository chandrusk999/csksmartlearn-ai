import {
  ENGLISH_LOWER_LETTERS,
  ENGLISH_UPPER_LETTERS,
  KANNADA_CONSONANTS,
  KANNADA_VOWELS,
  type WritingAlphabetItem,
  type WritingSentenceItem,
  type WritingWordItem,
} from './class1WritingData';
import type { LessonLearningPackage } from '../types/step4';

export interface LessonWritingGroup {
  id: string;
  labelEn: string;
  labelKn: string;
  isKannada: boolean;
  items: WritingAlphabetItem[];
}

export interface LessonWritingConfig {
  configId: string;
  titleEn: string;
  titleKn: string;
  sourcePagesLabel: string;
  letterGroups: LessonWritingGroup[];
  words: WritingWordItem[];
  sentences: WritingSentenceItem[];
  defaultTab: 'alphabet' | 'word' | 'sentence';
}

const STROKES_ITEMS: WritingAlphabetItem[] = [
  { id: 'kn-stk-1', char: 'O', group: 'kn_vowel', soundHint: 'ಪೂರ್ಣ ವೃತ್ತ (Full Circle — ಪುಟ 37)', sampleWord: 'ವೃತ್ತ' },
  { id: 'kn-stk-2', char: '∩', group: 'kn_vowel', soundHint: 'ಮೇಲ್ಮುಖ ಕಮಾನು (Upward Arch — ಪುಟ 37)', sampleWord: 'ಕಮಾನು' },
  { id: 'kn-stk-3', char: '∪', group: 'kn_vowel', soundHint: 'ಕೆಳಮುಖ ಬಟ್ಟಲು (Cup Curve — ಪುಟ 38)', sampleWord: 'ಬಟ್ಟಲು' },
  { id: 'kn-stk-4', char: '⊃', group: 'kn_vowel', soundHint: 'ಬಲ ಬಾಗು (Right Curve — ಪುಟ 38)', sampleWord: 'ಬಲಬಾಗು' },
  { id: 'kn-stk-5', char: '⊂', group: 'kn_vowel', soundHint: 'ಎಡ ಬಾಗು (Left Curve — ಪುಟ 39)', sampleWord: 'ಎಡಬಾಗು' },
  { id: 'kn-stk-6', char: '3', group: 'kn_vowel', soundHint: 'ಜೋಡಿ ಬಾಗು (Double Curve — ಪುಟ 39)', sampleWord: 'ಸುರುಳಿ' },
  { id: 'kn-stk-7', char: '—', group: 'kn_vowel', soundHint: 'ಅಡ್ಡ ಗೆರೆ (Sleeping Line — ಪುಟ 41)', sampleWord: 'ಅಡ್ಡಗೆರೆ' },
  { id: 'kn-stk-8', char: '|', group: 'kn_vowel', soundHint: 'ನಿಲುವು ಗೆರೆ (Standing Line — ಪುಟ 41)', sampleWord: 'ನಿಲುವುಗೆರೆ' },
  { id: 'kn-stk-9', char: '∠', group: 'kn_vowel', soundHint: 'ಕೋನ ಗೆರೆ (Slant Corner — ಪುಟ 42)', sampleWord: 'ಕೋನ' },
  { id: 'kn-stk-10', char: '∞', group: 'kn_vowel', soundHint: 'ಮಲಗಿದ ಎಂಟು (Loop Wave — ಪುಟ 42)', sampleWord: 'ಅಲೆಗೆರೆ' },
];

const GUNITA_KA_ITEMS: WritingAlphabetItem[] = [
  ['ಕ', 'ಕಮಲ'],
  ['ಕಾ', 'ಕಾಗೆ'],
  ['ಕಿ', 'ಕಿಟಕಿ'],
  ['ಕೀ', 'ಕೀಲಿ'],
  ['ಕು', 'ಕುರಿ'],
  ['ಕೂ', 'ಕೂದಲು'],
  ['ಕೃ', 'ಕೃಷಿ'],
  ['ಕೆ', 'ಕೆರೆ'],
  ['ಕೇ', 'ಕೇಸರಿ'],
  ['ಕೈ', 'ಕೈ'],
  ['ಕೊ', 'ಕೊಡೆ'],
  ['ಕೋ', 'ಕೋತಿ'],
  ['ಕೌ', 'ಕೌದಿ'],
].map(([char, word], i) => ({
  id: `kn-gun-ka-${i}`,
  char,
  group: 'kn_consonant' as const,
  soundHint: `${char} — ${word}`,
  sampleWord: word,
}));

const GUNITA_GA_MA_ITEMS: WritingAlphabetItem[] = [
  ['ಗ', 'ಗರಗಸ'],
  ['ಗಾ', 'ಗಾಳಿ'],
  ['ಗಿ', 'ಗಿಣಿ'],
  ['ಗೂ', 'ಗೂಡು'],
  ['ಗೌ', 'ಗೌರಿ'],
  ['ಮ', 'ಮರ'],
  ['ಮಾ', 'ಮಾವು'],
  ['ಮಿ', 'ಮಿಂಚು'],
  ['ಮು', 'ಮುಖ'],
  ['ಮೇ', 'ಮೇಜು'],
  ['ಮೊ', 'ಮೊಲ'],
  ['ಮೌ', 'ಮೌನ'],
].map(([char, word], i) => ({
  id: `kn-gun-gm-${i}`,
  char,
  group: 'kn_consonant' as const,
  soundHint: `${char} — ${word}`,
  sampleWord: word,
}));

const OTTAKSHARA_ITEMS: WritingAlphabetItem[] = [
  ['ಕ್ಕ', 'ಹಕ್ಕಿ'],
  ['ಮ್ಮ', 'ಅಮ್ಮ'],
  ['ಪ್ಪ', 'ಅಪ್ಪ'],
  ['ಣ್ಣ', 'ಅಣ್ಣ'],
  ['ಲ್ಲ', 'ಹಲ್ಲು'],
  ['ತ್ತ', 'ಕತ್ತರಿ'],
  ['ನ್ನ', 'ಕನ್ನಡಿ'],
  ['ಸ್ಸ', 'ಬಸ್ಸು'],
  ['ಡ್ಡ', 'ಲಡ್ಡು'],
  ['ಬ್ಬ', 'ಕಬ್ಬು'],
  ['ಕ್ತ', 'ಶಕ್ತಿ'],
  ['ಜ್ಞ', 'ವಿಜ್ಞಾನ'],
].map(([char, word], i) => ({
  id: `kn-ott-${i}`,
  char,
  group: 'kn_consonant' as const,
  soundHint: `${char} — ${word}`,
  sampleWord: word,
}));

function sliceEnglishRange(startChar: string, endChar: string, upper: boolean): WritingAlphabetItem[] {
  const pool = upper ? ENGLISH_UPPER_LETTERS : ENGLISH_LOWER_LETTERS;
  const s = startChar.charCodeAt(0);
  const e = endChar.charCodeAt(0);
  return pool.filter((item) => {
    const code = item.char.charCodeAt(0);
    return code >= s && code <= e;
  });
}

function isClass1Id(classId?: string): boolean {
  const c = (classId || '').toLowerCase().trim();
  return c === 'class-1' || c === 'class 1' || c === 'grade-1' || c === '1' || c.includes('class-1');
}

export function resolveLessonWritingConfig(pkg: LessonLearningPackage): LessonWritingConfig | null {
  if (!isClass1Id(pkg.classId)) {
    return null;
  }

  const haystack = `${pkg.sourceDocumentId || ''} ${pkg.titleEn || ''} ${pkg.titleKn || ''}`.toLowerCase();

  // =========================================================================
  // CLASS 1 ENGLISH (MRIDANG) — UNIT & LESSON SCOPED WRITING PRACTICE
  // =========================================================================
  if (haystack.includes('two-little-hands') || haystack.includes('two little hands')) {
    return {
      configId: 'en-two-little-hands',
      titleEn: 'Unit 1 · Letters A–Z & First Words Writing',
      titleKn: 'ಘಟಕ 1 · A–Z ಅಕ್ಷರ ಮತ್ತು ಪದ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 9, 13–26',
      letterGroups: [
        {
          id: 'en_u1_focus_cap',
          labelEn: 'Lesson Focus Letters (A–F)',
          labelKn: 'ಪಾಠದ ಮುಖ್ಯ ಅಕ್ಷರಗಳು (A–F)',
          isKannada: false,
          items: sliceEnglishRange('A', 'F', true),
        },
        {
          id: 'en_u1_focus_low',
          labelEn: 'Small Letters (a–f)',
          labelKn: 'ಚಿಕ್ಕ ಅಕ್ಷರಗಳು (a–f)',
          isKannada: false,
          items: sliceEnglishRange('a', 'f', false),
        },
        {
          id: 'en_upper',
          labelEn: 'Full Capital A–Z (p. 24)',
          labelKn: 'ಪೂರ್ಣ ದೊಡ್ಡ ಅಕ್ಷರಗಳು A–Z',
          isKannada: false,
          items: ENGLISH_UPPER_LETTERS,
        },
      ],
      words: [
        {
          id: 'w-en-tlh-hand',
          lang: 'en',
          word: 'HAND',
          missingPattern: 'H _ N D',
          missingAnswer: 'A',
          clueEn: 'We clap with our two little hands',
          clueKn: 'ಚಪ್ಪಾಳೆ ತಟ್ಟುವ ಎರಡು ಕೈಗಳು',
          visualKey: 'hands',
        },
        {
          id: 'w-en-tlh-soap',
          lang: 'en',
          word: 'SOAP',
          missingPattern: 'S O _ P',
          missingAnswer: 'A',
          clueEn: 'Used with water to wash hands clean',
          clueKn: 'ಕೈ ತೊಳೆಯಲು ಬಳಸುವ ಸೋಪು',
          visualKey: 'soap',
        },
        {
          id: 'w-en-tlh-apple',
          lang: 'en',
          word: 'APPLE',
          missingPattern: 'A _ P L E',
          missingAnswer: 'P',
          clueEn: 'A starts with this red sweet fruit',
          clueKn: 'A ಅಕ್ಷರದ ಕೆಂಪು ಸೇಬು ಹಣ್ಣು',
          visualKey: 'apple',
        },
        {
          id: 'w-en-tlh-ball',
          lang: 'en',
          word: 'BALL',
          missingPattern: 'B A _ L',
          missingAnswer: 'L',
          clueEn: 'B for a round bouncy toy',
          clueKn: 'B ಅಕ್ಷರದ ಆಡುವ ಚೆಂಡು',
          visualKey: 'ball',
        },
        {
          id: 'w-en-tlh-cat',
          lang: 'en',
          word: 'CAT',
          missingPattern: 'C _ T',
          missingAnswer: 'A',
          clueEn: 'C for the furry pet that says meow',
          clueKn: 'C ಅಕ್ಷರದ ಮುದ್ದಾದ ಬೆಕ್ಕು',
          visualKey: 'cat',
        },
      ],
      sentences: [],
      defaultTab: 'alphabet',
    };
  }

  if (haystack.includes('greetings')) {
    return {
      configId: 'en-greetings',
      titleEn: 'Unit 1 · Letters G–L, CVC Words & Greeting Sentences',
      titleKn: 'ಘಟಕ 1 · G–L ಅಕ್ಷರ, ಪದ ಮತ್ತು ಶುಭಾಶಯ ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 15, 27–58',
      letterGroups: [
        {
          id: 'en_grt_cap',
          labelEn: 'Unit Focus Letters (G–L)',
          labelKn: 'ಮುಖ್ಯ ಅಕ್ಷರಗಳು (G–L)',
          isKannada: false,
          items: sliceEnglishRange('G', 'L', true),
        },
        {
          id: 'en_grt_low',
          labelEn: 'Small Letters (a–z Review)',
          labelKn: 'ಚಿಕ್ಕ ಅಕ್ಷರಗಳು (a–z)',
          isKannada: false,
          items: ENGLISH_LOWER_LETTERS,
        },
      ],
      words: [
        {
          id: 'w-en-grt-dog',
          lang: 'en',
          word: 'DOG',
          missingPattern: 'D _ G',
          missingAnswer: 'O',
          clueEn: 'A friendly pet animal',
          clueKn: 'ಮನೆಯ ಸಾಕು ಪ್ರಾಣಿ ನಾಯಿ',
          visualKey: 'dog',
        },
        {
          id: 'w-en-grt-sun',
          lang: 'en',
          word: 'SUN',
          missingPattern: 'S _ N',
          missingAnswer: 'U',
          clueEn: 'Rises in the morning sky',
          clueKn: 'ಮುಂಜಾನೆ ಉದಯಿಸುವ ಸೂರ್ಯ',
          visualKey: 'morning',
        },
        {
          id: 'w-en-grt-hop',
          lang: 'en',
          word: 'HOP',
          missingPattern: 'H _ P',
          missingAnswer: 'O',
          clueEn: 'Jump playfully on one foot',
          clueKn: 'ಒಂದು ಕಾಲಿನಲ್ಲಿ ಜಿಗಿಯುವುದು',
          visualKey: 'hop',
        },
        {
          id: 'w-en-grt-cat',
          lang: 'en',
          word: 'CAT',
          missingPattern: 'C _ T',
          missingAnswer: 'A',
          clueEn: 'A small furry pet',
          clueKn: 'ಪುಟ್ಟ ಬೆಕ್ಕು',
          visualKey: 'cat',
        },
      ],
      sentences: [
        {
          id: 's-en-grt-morning',
          lang: 'en',
          sentence: 'Good morning to you.',
          guidedTemplate: 'Good ____ to you.',
          guidedAnswer: 'morning',
          scrambledWords: ['to', 'Good', 'you.', 'morning'],
          promptEn: 'Trace and write our polite morning greeting.',
          promptKn: 'ಬೆಳಗಿನ ಶುಭಾಶಯ ವಾಕ್ಯವನ್ನು ತಿದ್ದಿ ಬರೆಯಿರಿ.',
          visualKey: 'morning',
        },
        {
          id: 's-en-grt-school',
          lang: 'en',
          sentence: 'I love my school.',
          guidedTemplate: 'I love my ____.',
          guidedAnswer: 'school',
          scrambledWords: ['school.', 'my', 'I', 'love'],
          promptEn: 'Arrange and write a neat sentence about your school.',
          promptKn: 'ಶಾಲೆಯ ಬಗ್ಗೆ ಸುಂದರ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'school',
        },
      ],
      defaultTab: 'alphabet',
    };
  }

  if (haystack.includes('picture-time') || haystack.includes('picture time')) {
    return {
      configId: 'en-picture-time',
      titleEn: 'Unit 2 · "-en" Word Family & Picture Sentences',
      titleKn: 'ಘಟಕ 2 · ಪದ ಕುಟುಂಬ ಮತ್ತು ಚಿತ್ರ ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 59–65',
      letterGroups: [],
      words: [
        {
          id: 'w-en-pt-monkey',
          lang: 'en',
          word: 'MONKEY',
          missingPattern: 'M O N _ E Y',
          missingAnswer: 'K',
          clueEn: 'Swings on tree branches',
          clueKn: 'ಮರದ ಕೊಂಬೆಗಳ ಮೇಲೆ ಜಿಗಿಯುವ ಕೋತಿ',
          visualKey: 'monkey',
        },
        {
          id: 'w-en-pt-duck',
          lang: 'en',
          word: 'DUCK',
          missingPattern: 'D U _ K',
          missingAnswer: 'C',
          clueEn: 'Swims happily in the pond',
          clueKn: 'ಕೆರೆಯಲ್ಲಿ ಈಜುವ ಬಾತುಕೋಳಿ',
          visualKey: 'duck',
        },
        {
          id: 'w-en-pt-hen',
          lang: 'en',
          word: 'HEN',
          missingPattern: 'H _ N',
          missingAnswer: 'E',
          clueEn: '"-en" family farm bird',
          clueKn: '"-en" ಪದ ಕುಟುಂಬದ ಕೋಳಿ',
          visualKey: 'hen',
        },
        {
          id: 'w-en-pt-tree',
          lang: 'en',
          word: 'TREE',
          missingPattern: 'T R _ E',
          missingAnswer: 'E',
          clueEn: 'Big green plant with branches',
          clueKn: 'ಹಸಿರು ಎಲೆಗಳ ದೊಡ್ಡ ಮರ',
          visualKey: 'tree',
        },
      ],
      sentences: [
        {
          id: 's-en-pt-duck',
          lang: 'en',
          sentence: 'A duck swims in the pond.',
          guidedTemplate: 'A ____ swims in the pond.',
          guidedAnswer: 'duck',
          scrambledWords: ['swims', 'pond.', 'duck', 'in', 'A', 'the'],
          promptEn: 'Look at the pond picture and write the sentence.',
          promptKn: 'ಕೆರೆಯ ಚಿತ್ರ ನೋಡಿ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'duck',
        },
        {
          id: 's-en-pt-monkey',
          lang: 'en',
          sentence: 'Five monkeys sit near trees.',
          guidedTemplate: 'Five ____ sit near trees.',
          guidedAnswer: 'monkeys',
          scrambledWords: ['trees.', 'sit', 'Five', 'near', 'monkeys'],
          promptEn: 'Practice writing the picture counting sentence.',
          promptKn: 'ಚಿತ್ರ ನೋಡಿ ಎಣಿಕೆ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'monkey',
        },
      ],
      defaultTab: 'word',
    };
  }

  if (haystack.includes('cap-seller') || haystack.includes('cap seller')) {
    return {
      configId: 'en-cap-seller',
      titleEn: 'Unit 2 · Aa–Zz Picture Dictionary, "-at" Words & Story Sentences',
      titleKn: 'ಘಟಕ 2 · Aa–Zz ಚಿತ್ರಕೋಶ, "-at" ಪದಗಳು ಮತ್ತು ಕಥಾ ವಾಕ್ಯಗಳು',
      sourcePagesLabel: 'Textbook pp. 66–88 (Dict. p. 72)',
      letterGroups: [
        {
          id: 'en_cap_dict_upper',
          labelEn: 'Picture Dictionary (A–Z)',
          labelKn: 'ಚಿತ್ರ ಶಬ್ದಕೋಶ (A–Z)',
          isKannada: false,
          items: ENGLISH_UPPER_LETTERS,
        },
        {
          id: 'en_cap_dict_lower',
          labelEn: 'Small Letters (a–z)',
          labelKn: 'ಚಿಕ್ಕ ಅಕ್ಷರಗಳು (a–z)',
          isKannada: false,
          items: ENGLISH_LOWER_LETTERS,
        },
      ],
      words: [
        {
          id: 'w-en-cap-cap',
          lang: 'en',
          word: 'CAP',
          missingPattern: 'C _ P',
          missingAnswer: 'A',
          clueEn: 'Worn on the head to shade from the sun',
          clueKn: 'ತಲೆಗೆ ಹಾಕಿಕೊಳ್ಳುವ ಬಣ್ಣದ ಟೋಪಿ',
          visualKey: 'cap',
        },
        {
          id: 'w-en-cap-basket',
          lang: 'en',
          word: 'BASKET',
          missingPattern: 'B A S _ E T',
          missingAnswer: 'K',
          clueEn: 'Used by the cap-seller to carry caps',
          clueKn: 'ಟೋಪಿಗಳನ್ನು ತರುವ ಬುಟ್ಟಿ',
          visualKey: 'basket',
        },
        {
          id: 'w-en-cap-cat',
          lang: 'en',
          word: 'CAT',
          missingPattern: 'C _ T',
          missingAnswer: 'A',
          clueEn: '"-at" rhyming word',
          clueKn: '"-at" ಪ್ರಾಸ ಪದ',
          visualKey: 'cat',
        },
        {
          id: 'w-en-cap-monkey',
          lang: 'en',
          word: 'MONKEY',
          missingPattern: 'M O _ K E Y',
          missingAnswer: 'N',
          clueEn: 'Took the caps up into the tree',
          clueKn: 'ಟೋಪಿಗಳನ್ನು ಮರಕ್ಕೆ ಹೊತ್ತೊಯ್ದ ಕೋತಿ',
          visualKey: 'monkey',
        },
      ],
      sentences: [
        {
          id: 's-en-cap-red',
          lang: 'en',
          sentence: 'The cap-seller has a red cap.',
          guidedTemplate: 'The cap-seller has a ____ cap.',
          guidedAnswer: 'red',
          scrambledWords: ['cap.', 'red', 'The', 'a', 'has', 'cap-seller'],
          promptEn: 'Trace and write this sentence from the story.',
          promptKn: 'ಕಥೆಯ ಈ ವಾಕ್ಯವನ್ನು ತಿದ್ದಿ ಬರೆಯಿರಿ.',
          visualKey: 'cap',
        },
        {
          id: 's-en-cap-tree',
          lang: 'en',
          sentence: 'Monkeys sit on the big tree.',
          guidedTemplate: 'Monkeys sit on the big ____.',
          guidedAnswer: 'tree',
          scrambledWords: ['tree.', 'on', 'Monkeys', 'big', 'sit', 'the'],
          promptEn: 'Write where the playful monkeys sat.',
          promptKn: 'ಕೋತಿಗಳು ಎಲ್ಲಿ ಕುಳಿತಿದ್ದವು ಎಂದು ಬರೆಯಿರಿ.',
          visualKey: 'tree',
        },
      ],
      defaultTab: 'alphabet',
    };
  }

  if (haystack.includes('a-farm') || haystack.includes('a farm')) {
    return {
      configId: 'en-a-farm',
      titleEn: 'Unit 2 · Farm Animal Words & Sentences',
      titleKn: 'ಘಟಕ 2 · ತೋಟದ ಪ್ರಾಣಿ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 41–46',
      letterGroups: [],
      words: [
        {
          id: 'w-en-farm-cow',
          lang: 'en',
          word: 'COW',
          missingPattern: 'C _ W',
          missingAnswer: 'O',
          clueEn: 'Farm animal that gives us milk and says moo',
          clueKn: 'ಅಂಬಾ ಎಂದು ಕೂಗಿ ಹಾಲು ನೀಡುವ ಹಸು',
          visualKey: 'cow',
        },
        {
          id: 'w-en-farm-hen',
          lang: 'en',
          word: 'HEN',
          missingPattern: 'H _ N',
          missingAnswer: 'E',
          clueEn: 'Clucks on the farm with little chicks',
          clueKn: 'ಮರಿಗಳ ಜೊತೆ ಇರುವ ಕೋಳಿ',
          visualKey: 'hen',
        },
        {
          id: 'w-en-farm-sheep',
          lang: 'en',
          word: 'SHEEP',
          missingPattern: 'S H _ E P',
          missingAnswer: 'E',
          clueEn: 'Soft woolly animal saying baa',
          clueKn: 'ಮೃದುವಾದ ಉಣ್ಣೆ ನೀಡುವ ಕುರಿ',
          visualKey: 'sheep',
        },
        {
          id: 'w-en-farm-duck',
          lang: 'en',
          word: 'DUCK',
          missingPattern: 'D U _ K',
          missingAnswer: 'C',
          clueEn: 'Says quack-quack near the water',
          clueKn: 'ಕ್ವಾಕ್ ಕ್ವಾಕ್ ಎನ್ನುವ ಬಾತುಕೋಳಿ',
          visualKey: 'duck',
        },
      ],
      sentences: [
        {
          id: 's-en-farm-cow',
          lang: 'en',
          sentence: 'The cow gives us milk.',
          guidedTemplate: 'The ____ gives us milk.',
          guidedAnswer: 'cow',
          scrambledWords: ['milk.', 'gives', 'cow', 'The', 'us'],
          promptEn: 'Trace and write this farm sentence.',
          promptKn: 'ಹಸುವಿನ ಬಗ್ಗೆ ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'cow',
        },
        {
          id: 's-en-farm-wool',
          lang: 'en',
          sentence: 'A white sheep gives soft wool.',
          guidedTemplate: 'A white ____ gives soft wool.',
          guidedAnswer: 'sheep',
          scrambledWords: ['wool.', 'white', 'soft', 'A', 'gives', 'sheep'],
          promptEn: 'Arrange words to write about the farm sheep.',
          promptKn: 'ಕುರಿಯ ಬಗ್ಗೆ ವಾಕ್ಯ ರಚಿಸಿ ಬರೆಯಿರಿ.',
          visualKey: 'sheep',
        },
      ],
      defaultTab: 'word',
    };
  }

  if (haystack.includes('fun-with-pictures') || haystack.includes('fun with pictures')) {
    return {
      configId: 'en-fun-with-pictures',
      titleEn: 'Unit 3 · Fruit & Vegetable Words & Sentences',
      titleKn: 'ಘಟಕ 3 · ಹಣ್ಣು–ತರಕಾರಿ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 54–59',
      letterGroups: [],
      words: [
        {
          id: 'w-en-fwp-mango',
          lang: 'en',
          word: 'Mango',
          missingPattern: 'M a _ g o',
          missingAnswer: 'n',
          clueEn: 'Sweet yellow summer fruit',
          clueKn: 'ಸಿಹಿಯಾದ ಹಳದಿ ಮಾವಿನ ಹಣ್ಣು',
          visualKey: 'mango',
        },
        {
          id: 'w-en-fwp-apple',
          lang: 'en',
          word: 'Apple',
          missingPattern: 'A _ p l e',
          missingAnswer: 'p',
          clueEn: 'Crunchy red fruit',
          clueKn: 'ಕೆಂಪು ಸೇಬು ಹಣ್ಣು',
          visualKey: 'apple',
        },
        {
          id: 'w-en-fwp-banana',
          lang: 'en',
          word: 'Banana',
          missingPattern: 'B a n _ n a',
          missingAnswer: 'a',
          clueEn: 'Long yellow fruit easy to peel',
          clueKn: 'ಸಿಪ್ಪೆ ಸುಲಿದು ತಿನ್ನುವ ಬಾಳೆಹಣ್ಣು',
          visualKey: 'banana',
        },
        {
          id: 'w-en-fwp-carrot',
          lang: 'en',
          word: 'Carrot',
          missingPattern: 'C a r _ o t',
          missingAnswer: 'r',
          clueEn: 'Crunchy orange vegetable loved by rabbits',
          clueKn: 'ಮೊಲಕ್ಕೆ ಇಷ್ಟವಾದ ಕ್ಯಾರೆಟ್',
          visualKey: 'carrot',
        },
      ],
      sentences: [
        {
          id: 's-en-fwp-mango',
          lang: 'en',
          sentence: 'The yellow mango is sweet.',
          guidedTemplate: 'The yellow ____ is sweet.',
          guidedAnswer: 'mango',
          scrambledWords: ['sweet.', 'is', 'The', 'mango', 'yellow'],
          promptEn: 'Write about the juicy yellow mango.',
          promptKn: 'ಹಳದಿ ಮಾವಿನ ಹಣ್ಣಿನ ಬಗ್ಗೆ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'mango',
        },
        {
          id: 's-en-fwp-carrot',
          lang: 'en',
          sentence: 'Crunchy carrots keep eyes healthy.',
          guidedTemplate: 'Crunchy ____ keep eyes healthy.',
          guidedAnswer: 'carrots',
          scrambledWords: ['healthy.', 'keep', 'Crunchy', 'eyes', 'carrots'],
          promptEn: 'Complete and write this healthy vegetable sentence.',
          promptKn: 'ತರಕಾರಿ ಬಗ್ಗೆ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'carrot',
        },
      ],
      defaultTab: 'word',
    };
  }

  if (haystack.includes('food-we-eat') || haystack.includes('food we eat')) {
    return {
      configId: 'en-food-we-eat',
      titleEn: 'Unit 3 · Healthy Food Words & Habit Sentences',
      titleKn: 'ಘಟಕ 3 · ಆರೋಗ್ಯಕರ ಆಹಾರ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 60–65',
      letterGroups: [],
      words: [
        {
          id: 'w-en-fwe-food',
          lang: 'en',
          word: 'FOOD',
          missingPattern: 'F _ O D',
          missingAnswer: 'O',
          clueEn: 'Gives us energy to learn and play',
          clueKn: 'ಶಕ್ತಿ ನೀಡುವ ಆಹಾರ',
          visualKey: 'lunch',
        },
        {
          id: 'w-en-fwe-water',
          lang: 'en',
          word: 'WATER',
          missingPattern: 'W A _ E R',
          missingAnswer: 'T',
          clueEn: 'Clean drink we need every day',
          clueKn: 'ಪ್ರತಿದಿನ ಕುಡಿಯುವ ಶುದ್ಧ ನೀರು',
          visualKey: 'water',
        },
        {
          id: 'w-en-fwe-hands',
          lang: 'en',
          word: 'HANDS',
          missingPattern: 'H A _ D S',
          missingAnswer: 'N',
          clueEn: 'Wash clean before every meal',
          clueKn: 'ಊಟದ ಮೊದಲು ತೊಳೆಯುವ ಕೈಗಳು',
          visualKey: 'hands',
        },
        {
          id: 'w-en-fwe-soap',
          lang: 'en',
          word: 'SOAP',
          missingPattern: 'S O _ P',
          missingAnswer: 'A',
          clueEn: 'Removes germs cleanly',
          clueKn: 'ಕೈ ಸ್ವಚ್ಛಗೊಳಿಸುವ ಸೋಪು',
          visualKey: 'soap',
        },
      ],
      sentences: [
        {
          id: 's-en-fwe-wash',
          lang: 'en',
          sentence: 'I wash my hands cleanly.',
          guidedTemplate: 'I wash my ____ cleanly.',
          guidedAnswer: 'hands',
          scrambledWords: ['cleanly.', 'my', 'I', 'hands', 'wash'],
          promptEn: 'Trace and write this healthy meal habit sentence.',
          promptKn: 'ಒಳ್ಳೆಯ ಆರೋಗ್ಯ ಅಭ್ಯಾಸದ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'hands',
        },
        {
          id: 's-en-fwe-share',
          lang: 'en',
          sentence: 'We share healthy lunch together.',
          guidedTemplate: 'We share healthy ____ together.',
          guidedAnswer: 'lunch',
          scrambledWords: ['together.', 'healthy', 'share', 'We', 'lunch'],
          promptEn: 'Arrange and write about sharing food politely.',
          promptKn: 'ಹಂಚಿ ತಿನ್ನುವುದರ ಬಗ್ಗೆ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'lunch',
        },
      ],
      defaultTab: 'word',
    };
  }

  if (haystack.includes('four-seasons') || haystack.includes('four seasons')) {
    return {
      configId: 'en-four-seasons',
      titleEn: 'Unit 4 · Seasons Words & Weather Sentences',
      titleKn: 'ಘಟಕ 4 · ಋತುಮಾನ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 78–83',
      letterGroups: [],
      words: [
        {
          id: 'w-en-sea-summer',
          lang: 'en',
          word: 'SUMMER',
          missingPattern: 'S U M _ E R',
          missingAnswer: 'M',
          clueEn: 'Warm sunny season of sweet mangoes',
          clueKn: 'ಬಿಸಿಲು ಮತ್ತು ಮಾವಿನ ಬೇಸಿಗೆ ಕಾಲ',
          visualKey: 'summer',
        },
        {
          id: 'w-en-sea-winter',
          lang: 'en',
          word: 'WINTER',
          missingPattern: 'W I N _ E R',
          missingAnswer: 'T',
          clueEn: 'Cool season when we wear warm sweaters',
          clueKn: 'ತಂಪಾದ ಚಳಿಗಾಲ',
          visualKey: 'winter',
        },
        {
          id: 'w-en-sea-umbrella',
          lang: 'en',
          word: 'UMBRELLA',
          missingPattern: 'U M B R E _ L A',
          missingAnswer: 'L',
          clueEn: 'Protects us from monsoon rain',
          clueKn: 'ಮಳೆಯಿಂದ ರಕ್ಷಿಸುವ ಕೊಡೆ',
          visualKey: 'umbrella',
        },
        {
          id: 'w-en-sea-flower',
          lang: 'en',
          word: 'FLOWER',
          missingPattern: 'F L O _ E R',
          missingAnswer: 'W',
          clueEn: 'Blooms brightly in spring',
          clueKn: 'ವಸಂತ ಕಾಲದಲ್ಲಿ ಅರಳುವ ಹೂವು',
          visualKey: 'flower',
        },
      ],
      sentences: [
        {
          id: 's-en-sea-sun',
          lang: 'en',
          sentence: 'The bright sun shines warm.',
          guidedTemplate: 'The bright ____ shines warm.',
          guidedAnswer: 'sun',
          scrambledWords: ['warm.', 'sun', 'The', 'shines', 'bright'],
          promptEn: 'Trace and write a summer season sentence.',
          promptKn: 'ಬೇಸಿಗೆ ಕಾಲದ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'summer',
        },
        {
          id: 's-en-sea-rain',
          lang: 'en',
          sentence: 'Monsoon rain needs an umbrella.',
          guidedTemplate: 'Monsoon rain needs an ____.',
          guidedAnswer: 'umbrella',
          scrambledWords: ['umbrella.', 'Monsoon', 'needs', 'rain', 'an'],
          promptEn: 'Write about keeping dry in the monsoon season.',
          promptKn: 'ಮಳೆಗಾಲದ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'umbrella',
        },
      ],
      defaultTab: 'word',
    };
  }

  if (haystack.includes('anandi') || haystack.includes('rainbow')) {
    return {
      configId: 'en-anandis-rainbow',
      titleEn: 'Unit 4 · Rainbow Colour Words & Garden Sentences',
      titleKn: 'ಘಟಕ 4 · ಕಾಮನಬಿಲ್ಲಿನ ಬಣ್ಣ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'Textbook pp. 84–89',
      letterGroups: [],
      words: [
        {
          id: 'w-en-ana-rainbow',
          lang: 'en',
          word: 'RAINBOW',
          missingPattern: 'R A I N _ O W',
          missingAnswer: 'B',
          clueEn: 'Seven bright colours curved across the sky',
          clueKn: 'ಆಕಾಶದ ಏಳು ಬಣ್ಣಗಳ ಕಾಮನಬಿಲ್ಲು',
          visualKey: 'rainbow',
        },
        {
          id: 'w-en-ana-flower',
          lang: 'en',
          word: 'FLOWER',
          missingPattern: 'F L O _ E R',
          missingAnswer: 'W',
          clueEn: 'Anandi painted garden flowers in rainbow colours',
          clueKn: 'ತೋಟದಲ್ಲಿ ಅರಳಿದ ಬಣ್ಣದ ಹೂವು',
          visualKey: 'flower',
        },
        {
          id: 'w-en-ana-cat',
          lang: 'en',
          word: 'MILLI',
          missingPattern: 'M I L _ I',
          missingAnswer: 'L',
          clueEn: 'Anandi’s favourite furry friend',
          clueKn: 'ಆನಂದಿಯ ಮುದ್ದಾದ ಗೆಳತಿ ಬೆಕ್ಕು ಮಿಲ್ಲಿ',
          visualKey: 'cat',
        },
        {
          id: 'w-en-ana-sun',
          lang: 'en',
          word: 'BRIGHT',
          missingPattern: 'B R I _ H T',
          missingAnswer: 'G',
          clueEn: 'Warm golden sunlight after rain',
          clueKn: 'ಮಳೆಯ ನಂತರದ ಪ್ರಕಾಶಮಾನ ಬಿಸಿಲು',
          visualKey: 'morning',
        },
      ],
      sentences: [
        {
          id: 's-en-ana-rainbow',
          lang: 'en',
          sentence: 'Anandi saw a huge rainbow.',
          guidedTemplate: 'Anandi saw a huge ____.',
          guidedAnswer: 'rainbow',
          scrambledWords: ['rainbow.', 'a', 'Anandi', 'huge', 'saw'],
          promptEn: 'Trace and write what Anandi saw outside her window.',
          promptKn: 'ಆನಂದಿ ನೋಡಿದ ಕಾಮನಬಿಲ್ಲಿನ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'rainbow',
        },
        {
          id: 's-en-ana-flowers',
          lang: 'en',
          sentence: 'Colourful flowers bloom in gardens.',
          guidedTemplate: 'Colourful ____ bloom in gardens.',
          guidedAnswer: 'flowers',
          scrambledWords: ['gardens.', 'Colourful', 'in', 'bloom', 'flowers'],
          promptEn: 'Write about the painted rainbow garden.',
          promptKn: 'ತೋಟದ ಹೂವುಗಳ ಬಗ್ಗೆ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'flower',
        },
      ],
      defaultTab: 'word',
    };
  }

  // =========================================================================
  // CLASS 1 KANNADA (SAVI KANNADA) — UNIT & LESSON SCOPED WRITING PRACTICE
  // (Only lessons where writing strokes, letters, words, or sentences are taught)
  // =========================================================================

  // ಪಾಠ 5: ರೇಖಾಭ್ಯಾಸ ಪಾಠಗಳು (Unit 1 — Pre-writing strokes & curves only)
  if (haystack.includes('rekhaabhyasa') || haystack.includes('ರೇಖಾಭ್ಯಾಸ')) {
    return {
      configId: 'kn-rekhaabhyasa',
      titleEn: 'Pre-Writing Curves & Strokes Practice',
      titleKn: 'ಪಾಠ 5 · ರೇಖಾಭ್ಯಾಸ — ವೃತ್ತ, ಬಾಗು ಮತ್ತು ಗೆರೆಗಳ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 36–44',
      letterGroups: [
        {
          id: 'kn_strokes',
          labelEn: 'Pre-Writing Strokes (pp. 36–44)',
          labelKn: 'ರೇಖಾಭ್ಯಾಸ ಆಕಾರಗಳು (O, ∩, ∪, ⊃, ⊂, —, |)',
          isKannada: true,
          items: STROKES_ITEMS,
        },
      ],
      words: [],
      sentences: [],
      defaultTab: 'alphabet',
    };
  }

  // ಪಾಠ 7: ಕೋತಿ ಮತ್ತು ಅಳಿಲು (Unit 1, pp. 51–52 ಪದ ಮತ್ತು ವಾಕ್ಯ ರಚನೆ ಅಭ್ಯಾಸ)
  if (haystack.includes('kothi-alilu') || haystack.includes('ಕೋತಿ ಮತ್ತು ಅಳಿಲು')) {
    return {
      configId: 'kn-kothi-alilu',
      titleEn: 'Word & Sentence Practice (pp. 51–52)',
      titleKn: 'ಪಾಠ 7 · ಪದ ಮತ್ತು ವಾಕ್ಯ ರಚನೆ ಅಭ್ಯಾಸ (ಪುಟ 51–52)',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 51–52',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-kot-kothi',
          lang: 'kn',
          word: 'ಕೋತಿ',
          missingPattern: 'ಕೋ _',
          missingAnswer: 'ತಿ',
          clueEn: 'Monkey on the tree',
          clueKn: 'ಮರದ ಮೇಲಿರುವ ಉದ್ದ ಬಾಲದ ಕೋತಿ',
          visualKey: 'monkey',
        },
        {
          id: 'w-kn-kot-alilu',
          lang: 'kn',
          word: 'ಅಳಿಲು',
          missingPattern: 'ಅ ಳಿ _',
          missingAnswer: 'ಲು',
          clueEn: 'Playful little squirrel',
          clueKn: 'ಚುರುಕಾದ ಪುಟ್ಟ ಅಳಿಲು',
          visualKey: 'squirrel',
        },
        {
          id: 'w-kn-kot-mara',
          lang: 'kn',
          word: 'ಮರ',
          missingPattern: 'ಮ _',
          missingAnswer: 'ರ',
          clueEn: 'Tall green tree',
          clueKn: 'ಕೋತಿ ಕುಳಿತಿದ್ದ ಹಸಿರು ಮರ',
          visualKey: 'tree',
        },
      ],
      sentences: [
        {
          id: 's-kn-kot-mara',
          lang: 'kn',
          sentence: 'ಮರದ ಮೇಲೆ ಕೋತಿ ಇದೆ.',
          guidedTemplate: 'ಮರದ ಮೇಲೆ ____ ಇದೆ.',
          guidedAnswer: 'ಕೋತಿ',
          scrambledWords: ['ಇದೆ.', 'ಮೇಲೆ', 'ಮರದ', 'ಕೋತಿ'],
          promptEn: 'Trace and write the textbook sentence.',
          promptKn: 'ಪುಟ 51–52 ರ ವಾಕ್ಯವನ್ನು ತಿದ್ದಿ ಮತ್ತು ಜೋಡಿಸಿ ಬರೆಯಿರಿ.',
          visualKey: 'monkey',
        },
        {
          id: 's-kn-kot-alilu',
          lang: 'kn',
          sentence: 'ಪುಟ್ಟ ಅಳಿಲು ಓಡುತ್ತದೆ.',
          guidedTemplate: 'ಪುಟ್ಟ ____ ಓಡುತ್ತದೆ.',
          guidedAnswer: 'ಅಳಿಲು',
          scrambledWords: ['ಓಡುತ್ತದೆ.', 'ಪುಟ್ಟ', 'ಅಳಿಲು'],
          promptEn: 'Write the sentence about the squirrel.',
          promptKn: 'ಅಳಿಲಿನ ಬಗ್ಗೆ ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'squirrel',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 8: ಪದ ಓದು – ಅಕ್ಷರ ಕಲಿ (Unit 1, pp. 53–103 — All Vowels, Consonants & Simple Words)
  if (haystack.includes('pada-odu-akshara-kali') || haystack.includes('ಅಕ್ಷರ ಕಲಿ') || haystack.includes('ಪದ ಓದು')) {
    return {
      configId: 'kn-akshara-kali',
      titleEn: 'Kannada Letters (Vowels & Consonants) & Simple Words',
      titleKn: 'ಪಾಠ 8 · ಕನ್ನಡ ಸ್ವರಗಳು, ವ್ಯಂಜನಗಳು ಮತ್ತು ಸರಳ ಪದ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 53–103',
      letterGroups: [
        {
          id: 'kn_vowel',
          labelEn: 'Kannada Vowels (ಅ–ಅಃ)',
          labelKn: 'ಕನ್ನಡ ಸ್ವರಗಳು (ಅ–ಅಃ)',
          isKannada: true,
          items: KANNADA_VOWELS,
        },
        {
          id: 'kn_consonant',
          labelEn: 'Kannada Consonants (ಕ–ಳ)',
          labelKn: 'ಕನ್ನಡ ವ್ಯಂಜನಗಳು (ಕ–ಳ)',
          isKannada: true,
          items: KANNADA_CONSONANTS,
        },
      ],
      words: [
        {
          id: 'w-kn-pak-mara',
          lang: 'kn',
          word: 'ಮರ',
          missingPattern: 'ಮ _',
          missingAnswer: 'ರ',
          clueEn: 'Tree (ಹಂತ 1–2)',
          clueKn: 'ಮತ್ತು ರ ಅಕ್ಷರಗಳಿಂದ ಆಗುವ ಸರಳ ಪದ ಮರ',
          visualKey: 'tree',
        },
        {
          id: 'w-kn-pak-mane',
          lang: 'kn',
          word: 'ಮನೆ',
          missingPattern: 'ಮ _',
          missingAnswer: 'ನೆ',
          clueEn: 'Home (ಹಂತ 1–2)',
          clueKn: 'ನಾವು ವಾಸಿಸುವ ಸುಂದರ ಮನೆ',
          visualKey: 'house',
        },
        {
          id: 'w-kn-pak-chamacha',
          lang: 'kn',
          word: 'ಚಮಚ',
          missingPattern: 'ಚ ಮ _',
          missingAnswer: 'ಚ',
          clueEn: 'Spoon (ಹಂತ 3)',
          clueKn: 'ಪದ ಓದು ಅಭ್ಯಾಸದ ಪದ ಚಮಚ',
          visualKey: 'lunch',
        },
        {
          id: 'w-kn-pak-navilu',
          lang: 'kn',
          word: 'ನವಿಲು',
          missingPattern: 'ನ ವಿ _',
          missingAnswer: 'ಲು',
          clueEn: 'Peacock (ಹಂತ 4–5)',
          clueKn: 'ಸುಂದರ ಗರಿಗಳ ನವಿಲು',
          visualKey: 'bird',
        },
      ],
      sentences: [],
      defaultTab: 'alphabet',
    };
  }

  // ಪಾಠ 9: ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ (Unit 2, ಪುಟ 6 ಚಿತ್ರ-ಪದ ಅಭ್ಯಾಸ)
  if (haystack.includes('chandiranetake') || haystack.includes('ಚಂದಿರ')) {
    return {
      configId: 'kn-chandiranetake',
      titleEn: 'Moon & Sky Word Writing Practice (p. 6)',
      titleKn: 'ಪಾಠ 9 · ಪುಟ 6 ರ ಚಿತ್ರ-ಪದ ಬರವಣಿಗೆ ಅಭ್ಯಾಸ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 6',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-cha-chandira',
          lang: 'kn',
          word: 'ಚಂದಿರ',
          missingPattern: 'ಚಂ ದಿ _',
          missingAnswer: 'ರ',
          clueEn: 'Moon',
          clueKn: 'ಆಕಾಶದಲ್ಲಿ ಹೊಳೆಯುವ ಚಂದಿರ',
          visualKey: 'night',
        },
        {
          id: 'w-kn-cha-taare',
          lang: 'kn',
          word: 'ತಾರೆ',
          missingPattern: 'ತಾ _',
          missingAnswer: 'ರೆ',
          clueEn: 'Star',
          clueKn: 'ರಾತ್ರಿ ಮಿನುಗುವ ತಾರೆ',
          visualKey: 'star',
        },
        {
          id: 'w-kn-cha-ravi',
          lang: 'kn',
          word: 'ರವಿ',
          missingPattern: 'ರ _',
          missingAnswer: 'ವಿ',
          clueEn: 'Sun',
          clueKn: 'ಹಗಲು ಬೆಳಕು ನೀಡುವ ರವಿ',
          visualKey: 'morning',
        },
      ],
      sentences: [],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 10: ಗುಣಿತಾಕ್ಷರಗಳು (Unit 2, pp. 7–27)
  if (haystack.includes('gunitaaksharagalu') || haystack.includes('ಗುಣಿತಾಕ್ಷರ')) {
    return {
      configId: 'kn-gunitaaksharagalu',
      titleEn: 'Gunitaakshara Letters & Words',
      titleKn: 'ಪಾಠ 10 · ಗುಣಿತಾಕ್ಷರಗಳು ಮತ್ತು ಕಾಗುಣಿತ ಪದ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 7–27',
      letterGroups: [
        {
          id: 'kn_gun_ka',
          labelEn: 'ಕ–ಕೌ Series',
          labelKn: 'ಕ ದಿಂದ ಕೌ ಗುಣಿತಾಕ್ಷರಗಳು',
          isKannada: true,
          items: GUNITA_KA_ITEMS,
        },
        {
          id: 'kn_gun_gama',
          labelEn: 'ಗ & ಮ Gunitaaksharas',
          labelKn: 'ಗ ಮತ್ತು ಮ ಗುಣಿತಾಕ್ಷರ ಅಭ್ಯಾಸ',
          isKannada: true,
          items: GUNITA_GA_MA_ITEMS,
        },
      ],
      words: [
        {
          id: 'w-kn-gun-kaage',
          lang: 'kn',
          word: 'ಕಾಗೆ',
          missingPattern: 'ಕಾ _',
          missingAnswer: 'ಗೆ',
          clueEn: 'Crow (ಕಾ — ಇಳಿ)',
          clueKn: 'ಕಾ (ಆ) ಸ್ವರ ಚಿಹ್ನೆಯ ಪದ ಕಾಗೆ',
          visualKey: 'bird',
        },
        {
          id: 'w-kn-gun-gini',
          lang: 'kn',
          word: 'ಗಿಣಿ',
          missingPattern: 'ಗಿ _',
          missingAnswer: 'ಣಿ',
          clueEn: 'Parrot (ಗಿ — ಗುಡಿಸು)',
          clueKn: 'ಗುಡಿಸು ಚಿಹ್ನೆಯ ಹಸಿರು ಗಿಣಿ',
          visualKey: 'bird',
        },
        {
          id: 'w-kn-gun-kuri',
          lang: 'kn',
          word: 'ಕುರಿ',
          missingPattern: 'ಕು _',
          missingAnswer: 'ರಿ',
          clueEn: 'Sheep (ಕು — ಕೊಂಬು)',
          clueKn: 'ಕೊಂಬು ಚಿಹ್ನೆಯ ಕುರಿ',
          visualKey: 'sheep',
        },
        {
          id: 'w-kn-gun-kere',
          lang: 'kn',
          word: 'ಕೆರೆ',
          missingPattern: 'ಕೆ _',
          missingAnswer: 'ರೆ',
          clueEn: 'Pond (ಕೆ — ಎತ್ವ)',
          clueKn: 'ಎತ್ವ ಚಿಹ್ನೆಯ ಕೆರೆ',
          visualKey: 'water',
        },
      ],
      sentences: [],
      defaultTab: 'alphabet',
    };
  }

  // ಪಾಠ 11: ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ (Unit 2, pp. 32–35 ವಾಕ್ಯ ಕೋಷ್ಟಕ)
  if (haystack.includes('vivekananda') || haystack.includes('ವಿವೇಕಾನಂದ')) {
    return {
      configId: 'kn-vivekananda',
      titleEn: 'Words & Sentence Table Practice (pp. 32–35)',
      titleKn: 'ಪಾಠ 11 · ಪದ ಮತ್ತು ವಾಕ್ಯ ಕೋಷ್ಟಕ ಬರವಣಿಗೆ (ಪುಟ 32–35)',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 32–35',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-viv-shaale',
          lang: 'kn',
          word: 'ಶಾಲೆ',
          missingPattern: 'ಶಾ _',
          missingAnswer: 'ಲೆ',
          clueEn: 'School',
          clueKn: 'ಹಬ್ಬ ಆಚರಿಸುವ ಸರ್ಕಾರಿ ಶಾಲೆ',
          visualKey: 'school',
        },
        {
          id: 'w-kn-viv-hoovu',
          lang: 'kn',
          word: 'ಹೂವು',
          missingPattern: 'ಹೂ _',
          missingAnswer: 'ವು',
          clueEn: 'Flower',
          clueKn: 'ರಹೀಮ ತಂದ ತೋಟದ ಹೂವು',
          visualKey: 'flower',
        },
        {
          id: 'w-kn-viv-vandane',
          lang: 'kn',
          word: 'ವಂದನೆ',
          missingPattern: 'ವಂ ದ _',
          missingAnswer: 'ನೆ',
          clueEn: 'Salute / Prayer',
          clueKn: 'ಸಮಾರಂಭದ ಕೊನೆಯಲ್ಲಿ ಹೇಳುವ ವಂದನೆ',
          visualKey: 'namaste',
        },
      ],
      sentences: [
        {
          id: 's-kn-viv-hoovu',
          lang: 'kn',
          sentence: 'ರಹೀಮ ಹೂವು ತಂದ.',
          guidedTemplate: 'ರಹೀಮ ____ ತಂದ.',
          guidedAnswer: 'ಹೂವು',
          scrambledWords: ['ತಂದ.', 'ಹೂವು', 'ರಹೀಮ'],
          promptEn: 'Write from the textbook sentence table.',
          promptKn: 'ಪುಟ 35 ರ ವಾಕ್ಯ ಕೋಷ್ಟಕದ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'flower',
        },
        {
          id: 's-kn-viv-shaale',
          lang: 'kn',
          sentence: 'ನಾನು ದಿನವೂ ಶಾಲೆಗೆ ಹೋಗುತ್ತೇನೆ.',
          guidedTemplate: 'ನಾನು ದಿನವೂ ____ ಹೋಗುತ್ತೇನೆ.',
          guidedAnswer: 'ಶಾಲೆಗೆ',
          scrambledWords: ['ಹೋಗುತ್ತೇನೆ.', 'ಶಾಲೆಗೆ', 'ನಾನು', 'ದಿನವೂ'],
          promptEn: 'Practice writing about going to school.',
          promptKn: 'ಶಾಲೆಯ ಕುರಿತ ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'school',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 12: ಒತ್ತಕ್ಷರಗಳು (Unit 2, pp. 36–46)
  if (haystack.includes('ottaksharagalu') || haystack.includes('ಒತ್ತಕ್ಷರ')) {
    return {
      configId: 'kn-ottaksharagalu',
      titleEn: 'Ottakshara Letters, Words & 6 Sentences (pp. 36–46)',
      titleKn: 'ಪಾಠ 12 · ಒತ್ತಕ್ಷರಗಳು, ಒತ್ತು ಪದಗಳು ಮತ್ತು ೬ ವಾಕ್ಯಗಳು',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 36–46',
      letterGroups: [
        {
          id: 'kn_ottakshara',
          labelEn: 'Ottakshara Forms',
          labelKn: 'ಸಜಾತೀಯ ಮತ್ತು ವಿಜಾತೀಯ ಒತ್ತಕ್ಷರಗಳು',
          isKannada: true,
          items: OTTAKSHARA_ITEMS,
        },
      ],
      words: [
        {
          id: 'w-kn-ott-hakki',
          lang: 'kn',
          word: 'ಹಕ್ಕಿ',
          missingPattern: 'ಹ _',
          missingAnswer: 'ಕ್ಕಿ',
          clueEn: 'Bird (ಕ-ಒತ್ತು)',
          clueKn: 'ಸಜಾತೀಯ ಕ-ಒತ್ತಕ್ಷರದ ಪದ ಹಕ್ಕಿ',
          visualKey: 'bird',
        },
        {
          id: 'w-kn-ott-amma',
          lang: 'kn',
          word: 'ಅಮ್ಮ',
          missingPattern: 'ಅ _',
          missingAnswer: 'ಮ್ಮ',
          clueEn: 'Mother (ಮ-ಒತ್ತು)',
          clueKn: 'ಮ-ಒತ್ತಕ್ಷರದ ಪದ ಅಮ್ಮ',
          visualKey: 'mother',
        },
        {
          id: 'w-kn-ott-bussu',
          lang: 'kn',
          word: 'ಬಸ್ಸು',
          missingPattern: 'ಬ _',
          missingAnswer: 'ಸ್ಸು',
          clueEn: 'Bus (ಸ-ಒತ್ತು)',
          clueKn: 'ಸ-ಒತ್ತಕ್ಷರದ ಪದ ಬಸ್ಸು',
          visualKey: 'school',
        },
        {
          id: 'w-kn-ott-kannadi',
          lang: 'kn',
          word: 'ಕನ್ನಡಿ',
          missingPattern: 'ಕ _ ಡಿ',
          missingAnswer: 'ನ್ನ',
          clueEn: 'Mirror (ನ-ಒತ್ತು)',
          clueKn: 'ನ-ಒತ್ತಕ್ಷರದ ಪದ ಕನ್ನಡಿ',
          visualKey: 'book',
        },
      ],
      sentences: [
        {
          id: 's-kn-ott-hakki',
          lang: 'kn',
          sentence: 'ಹಕ್ಕಿ ಆಕಾಶದಲ್ಲಿ ಹಾರುತ್ತದೆ.',
          guidedTemplate: 'ಹಕ್ಕಿ ____ ಹಾರುತ್ತದೆ.',
          guidedAnswer: 'ಆಕಾಶದಲ್ಲಿ',
          scrambledWords: ['ಹಾರುತ್ತದೆ.', 'ಆಕಾಶದಲ್ಲಿ', 'ಹಕ್ಕಿ'],
          promptEn: 'Trace and write the Ottakshara sentence.',
          promptKn: 'ಪುಟ 45–46 ರ ಒತ್ತಕ್ಷರ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'bird',
        },
        {
          id: 's-kn-ott-amma',
          lang: 'kn',
          sentence: 'ಅಮ್ಮ ಸಿಹಿ ಹಣ್ಣು ಕೊಟ್ಟರು.',
          guidedTemplate: 'ಅಮ್ಮ ಸಿಹಿ ____ ಕೊಟ್ಟರು.',
          guidedAnswer: 'ಹಣ್ಣು',
          scrambledWords: ['ಕೊಟ್ಟರು.', 'ಹಣ್ಣು', 'ಅಮ್ಮ', 'ಸಿಹಿ'],
          promptEn: 'Write the mother sentence with Ottakshara words.',
          promptKn: 'ಒತ್ತಕ್ಷರ ಪದಗಳಿಂದ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
          visualKey: 'mother',
        },
      ],
      defaultTab: 'alphabet',
    };
  }

  // ಪಾಠ 13: ಅಬ್ಬಾಸ್ ಹಣ್ಣಿನ ಅಂಗಡಿ
  if (haystack.includes('abbas') || haystack.includes('ಅಬ್ಬಾಸ್')) {
    return {
      configId: 'kn-abbas',
      titleEn: 'Fruit Shop Words & Sentences',
      titleKn: 'ಪಾಠ 13 · ಹಣ್ಣಿನ ಅಂಗಡಿ ಪದ ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 47–53',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-abb-maavu',
          lang: 'kn',
          word: 'ಮಾವು',
          missingPattern: 'ಮಾ _',
          missingAnswer: 'ವು',
          clueEn: 'Mango',
          clueKn: 'ಹಳದಿ ಸಿಹಿ ಮಾವಿನ ಹಣ್ಣು',
          visualKey: 'mango',
        },
        {
          id: 'w-kn-abb-hannu',
          lang: 'kn',
          word: 'ಹಣ್ಣು',
          missingPattern: 'ಹ _',
          missingAnswer: 'ಣ್ಣು',
          clueEn: 'Fruit',
          clueKn: 'ಅಂಗಡಿಯಲ್ಲಿ ಮಾರುವ ತಾಜಾ ಹಣ್ಣು',
          visualKey: 'apple',
        },
        {
          id: 'w-kn-abb-baale',
          lang: 'kn',
          word: 'ಬಾಳೆ',
          missingPattern: 'ಬಾ _',
          missingAnswer: 'ಳೆ',
          clueEn: 'Banana',
          clueKn: 'ಸಿಹಿ ಬಾಳೆ ಹಣ್ಣು',
          visualKey: 'banana',
        },
      ],
      sentences: [
        {
          id: 's-kn-abb-hannu',
          lang: 'kn',
          sentence: 'ಅಂಗಡಿಯಲ್ಲಿ ತಾಜಾ ಹಣ್ಣುಗಳಿವೆ.',
          guidedTemplate: 'ಅಂಗಡಿಯಲ್ಲಿ ತಾಜಾ ____.',
          guidedAnswer: 'ಹಣ್ಣುಗಳಿವೆ',
          scrambledWords: ['ಹಣ್ಣುಗಳಿವೆ.', 'ತಾಜಾ', 'ಅಂಗಡಿಯಲ್ಲಿ'],
          promptEn: 'Write about Abbas’s fruit shop.',
          promptKn: 'ಹಣ್ಣಿನ ಅಂಗಡಿಯ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'mango',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 14: ಮೊಲದ ಮರಿ
  if (haystack.includes('molada-mari') || haystack.includes('ಮೊಲದ ಮರಿ')) {
    return {
      configId: 'kn-molada-mari',
      titleEn: 'Rabbit Words & Sentence Practice',
      titleKn: 'ಪಾಠ 14 · ಮೊಲದ ಮರಿ ಪದ ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 54–57',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-mol-mola',
          lang: 'kn',
          word: 'ಮೊಲ',
          missingPattern: 'ಮೊ _',
          missingAnswer: 'ಲ',
          clueEn: 'Rabbit',
          clueKn: 'ಪುಟಪುಟನೆ ಜಿಗಿಯುವ ಮೊಲದ ಮರಿ',
          visualKey: 'rabbit',
        },
        {
          id: 'w-kn-mol-kivi',
          lang: 'kn',
          word: 'ಕಿವಿ',
          missingPattern: 'ಕಿ _',
          missingAnswer: 'ವಿ',
          clueEn: 'Ears',
          clueKn: 'ಮೊಲದ ದೊಡ್ಡ ಕಿವಿ',
          visualKey: 'ears',
        },
        {
          id: 'w-kn-mol-chiguru',
          lang: 'kn',
          word: 'ಚಿಗುರು',
          missingPattern: 'ಚಿ ಗು _',
          missingAnswer: 'ರು',
          clueEn: 'Tender leaves',
          clueKn: 'ಮೊಲ ತಿನ್ನುವ ಹಸಿರು ಚಿಗುರು',
          visualKey: 'tree',
        },
      ],
      sentences: [
        {
          id: 's-kn-mol-hop',
          lang: 'kn',
          sentence: 'ಪುಟ್ಟ ಮೊಲ ಹಸಿರಲ್ಲಿ ನೆಗೆಯುತ್ತದೆ.',
          guidedTemplate: 'ಪುಟ್ಟ ____ ಹಸಿರಲ್ಲಿ ನೆಗೆಯುತ್ತದೆ.',
          guidedAnswer: 'ಮೊಲ',
          scrambledWords: ['ನೆಗೆಯುತ್ತದೆ.', 'ಹಸಿರಲ್ಲಿ', 'ಪುಟ್ಟ', 'ಮೊಲ'],
          promptEn: 'Write the sentence about the hopping rabbit.',
          promptKn: 'ಮೊಲದ ಮರಿಯ ವಾಕ್ಯವನ್ನು ತಿದ್ದಿ ಬರೆಯಿರಿ.',
          visualKey: 'rabbit',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 15: ಶಂಕರಪ್ಪನ ಮನೆ
  if (haystack.includes('shankarappana') || haystack.includes('ಶಂಕರಪ್ಪ')) {
    return {
      configId: 'kn-shankarappa',
      titleEn: 'Home & Hospitality Words & Sentences',
      titleKn: 'ಪಾಠ 15 · ಶಂಕರಪ್ಪನ ಮನೆ ಪದ ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 58–61',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-sha-mane',
          lang: 'kn',
          word: 'ಮನೆ',
          missingPattern: 'ಮ _',
          missingAnswer: 'ನೆ',
          clueEn: 'House',
          clueKn: 'ಶಂಕರಪ್ಪನವರ ಹೊಸ ಮನೆ',
          visualKey: 'house',
        },
        {
          id: 'w-kn-sha-namaskara',
          lang: 'kn',
          word: 'ನಮಸ್ಕಾರ',
          missingPattern: 'ನ ಮ ಸ್ಕಾ _',
          missingAnswer: 'ರ',
          clueEn: 'Polite greeting',
          clueKn: 'ಅತಿಥಿಗಳಿಗೆ ಹೇಳುವ ಗೌರವದ ನಮಸ್ಕಾರ',
          visualKey: 'namaste',
        },
      ],
      sentences: [
        {
          id: 's-kn-sha-greet',
          lang: 'kn',
          sentence: 'ಹಿರಿಯರಿಗೆ ನಮಸ್ಕಾರ ಹೇಳಬೇಕು.',
          guidedTemplate: 'ಹಿರಿಯರಿಗೆ ____ ಹೇಳಬೇಕು.',
          guidedAnswer: 'ನಮಸ್ಕಾರ',
          scrambledWords: ['ಹೇಳಬೇಕು.', 'ನಮಸ್ಕಾರ', 'ಹಿರಿಯರಿಗೆ'],
          promptEn: 'Write a polite greeting sentence.',
          promptKn: 'ವಿನಯದ ಸ್ವಾಗತ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'namaste',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 16: ಕೈ ತೊಳೆಯಬೇಕು
  if (haystack.includes('kai-tholeyabeku') || haystack.includes('ಕೈ ತೊಳೆಯಬೇಕು')) {
    return {
      configId: 'kn-kai-tholeyabeku',
      titleEn: 'Cleanliness Words & Habit Sentence',
      titleKn: 'ಪಾಠ 16 · ಕೈ ತೊಳೆಯಬೇಕು ಪದ ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 62–65',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-kai-kai',
          lang: 'kn',
          word: 'ಕೈ',
          missingPattern: 'ಕೈ',
          missingAnswer: 'ಕೈ',
          clueEn: 'Hand',
          clueKn: 'ಶುಚಿಯಾಗಿ ತೊಳೆಯಬೇಕಾದ ಕೈ',
          visualKey: 'hands',
        },
        {
          id: 'w-kn-kai-neeru',
          lang: 'kn',
          word: 'ನೀರು',
          missingPattern: 'ನೀ _',
          missingAnswer: 'ರು',
          clueEn: 'Water',
          clueKn: 'ಕೈ ತೊಳೆಯಲು ಬಳಸುವ ಶುದ್ಧ ನೀರು',
          visualKey: 'water',
        },
        {
          id: 'w-kn-kai-haalu',
          lang: 'kn',
          word: 'ಹಾಲು',
          missingPattern: 'ಹಾ _',
          missingAnswer: 'ಲು',
          clueEn: 'Milk',
          clueKn: 'ಶಾಲೆಯಿಂದ ಬಂದಾಗ ಕುಡಿಯುವ ಬಿಸಿ ಹಾಲು',
          visualKey: 'cow',
        },
      ],
      sentences: [
        {
          id: 's-kn-kai-wash',
          lang: 'kn',
          sentence: 'ಊಟದ ಮೊದಲು ಕೈ ತೊಳೆಯಬೇಕು.',
          guidedTemplate: 'ಊಟದ ಮೊದಲು ____ ತೊಳೆಯಬೇಕು.',
          guidedAnswer: 'ಕೈ',
          scrambledWords: ['ತೊಳೆಯಬೇಕು.', 'ಕೈ', 'ಮೊದಲು', 'ಊಟದ'],
          promptEn: 'Write this healthy handwashing sentence cleanly.',
          promptKn: 'ಸ್ವಚ್ಛತೆಯ ವಾಕ್ಯವನ್ನು ಸುಂದರವಾಗಿ ಬರೆಯಿರಿ.',
          visualKey: 'hands',
        },
      ],
      defaultTab: 'word',
    };
  }

  // ಪಾಠ 17: ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ?
  if (haystack.includes('sigadi') || haystack.includes('ಸಿಗಡಿ')) {
    return {
      configId: 'kn-sigadi',
      titleEn: 'Story Chain Words & Sentence Practice',
      titleKn: 'ಪಾಠ 17 · ಸಿಗಡಿ ಕಥಾ ಪದ ಮತ್ತು ವಾಕ್ಯ ಬರವಣಿಗೆ',
      sourcePagesLabel: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳು 66–70',
      letterGroups: [],
      words: [
        {
          id: 'w-kn-sig-sigadi',
          lang: 'kn',
          word: 'ಸಿಗಡಿ',
          missingPattern: 'ಸಿ ಗ _',
          missingAnswer: 'ಡಿ',
          clueEn: 'Prawn / Shrimp',
          clueKn: 'ಕಡಲ ತೀರದಲ್ಲಿ ಒಣಗಿಸುವ ಸಿಗಡಿ',
          visualKey: 'fish',
        },
        {
          id: 'w-kn-sig-bisilu',
          lang: 'kn',
          word: 'ಬಿಸಿಲು',
          missingPattern: 'ಬಿ ಸಿ _',
          missingAnswer: 'ಲು',
          clueEn: 'Sunlight',
          clueKn: 'ಬಟ್ಟೆ ಮತ್ತು ಸಿಗಡಿ ಒಣಗಿಸುವ ಬಿಸಿಲು',
          visualKey: 'morning',
        },
        {
          id: 'w-kn-sig-iruve',
          lang: 'kn',
          word: 'ಇರುವೆ',
          missingPattern: 'ಇ ರು _',
          missingAnswer: 'ವೆ',
          clueEn: 'Ant',
          clueKn: 'ಕಥೆಯಲ್ಲಿರುವ ಪುಟ್ಟ ಇರುವೆ',
          visualKey: 'ant',
        },
      ],
      sentences: [
        {
          id: 's-kn-sig-dry',
          lang: 'kn',
          sentence: 'ಬಿಸಿಲಿನಲ್ಲಿ ಸಿಗಡಿ ಒಣಗುತ್ತದೆ.',
          guidedTemplate: 'ಬಿಸಿಲಿನಲ್ಲಿ ____ ಒಣಗುತ್ತದೆ.',
          guidedAnswer: 'ಸಿಗಡಿ',
          scrambledWords: ['ಒಣಗುತ್ತದೆ.', 'ಸಿಗಡಿ', 'ಬಿಸಿಲಿನಲ್ಲಿ'],
          promptEn: 'Write the story sentence neatly.',
          promptKn: 'ಕಥೆಯ ಸರಳ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
          visualKey: 'fish',
        },
      ],
      defaultTab: 'word',
    };
  }

  // Oral-only / song lessons without explicit writing sections (e.g. ವಂದನೆ, ಸಹಕಾರ, ಊಟದ ಆಟ, ಹೂದೋಟ, ಬೇಸಿಗೆ ರಜೆಯಲಿ)
  return null;
}
