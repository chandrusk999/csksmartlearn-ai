type PictureVisualKey = string;

export interface WritingAlphabetItem {
  id: string;
  char: string;
  group: 'en_upper' | 'en_lower' | 'kn_vowel' | 'kn_consonant';
  soundHint: string;
  sampleWord: string;
  sampleMeaning?: string;
}

export interface WritingWordItem {
  id: string;
  lang: 'en' | 'kn';
  word: string;
  missingPattern: string; // e.g. 'A _ P L E' or 'ಮ _'
  missingAnswer: string;
  clueEn: string;
  clueKn: string;
  visualKey: PictureVisualKey;
}

export interface WritingSentenceItem {
  id: string;
  lang: 'en' | 'kn';
  sentence: string;
  guidedTemplate: string;
  guidedAnswer: string;
  scrambledWords: string[];
  promptEn: string;
  promptKn: string;
  visualKey: PictureVisualKey;
}

export const ENGLISH_UPPER_LETTERS: WritingAlphabetItem[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  .split('')
  .map((ch, idx) => {
    const sampleWords = [
      'Apple', 'Ball', 'Cat', 'Dog', 'Egg', 'Frog', 'Goat', 'Hat', 'Ink',
      'Jug', 'Kite', 'Lion', 'Mango', 'Nest', 'Owl', 'Parrot', 'Queen',
      'Rabbit', 'Sun', 'Tree', 'Umbrella', 'Van', 'Water', 'X-ray', 'Yak', 'Zebra',
    ];
    return {
      id: `en-up-${ch}`,
      char: ch,
      group: 'en_upper',
      soundHint: `Capital ${ch} for ${sampleWords[idx]}`,
      sampleWord: sampleWords[idx],
    };
  });

export const ENGLISH_LOWER_LETTERS: WritingAlphabetItem[] = 'abcdefghijklmnopqrstuvwxyz'
  .split('')
  .map((ch, idx) => {
    const sampleWords = [
      'apple', 'ball', 'cat', 'dog', 'egg', 'frog', 'goat', 'hat', 'ink',
      'jug', 'kite', 'lion', 'mango', 'nest', 'owl', 'parrot', 'queen',
      'rabbit', 'sun', 'tree', 'umbrella', 'van', 'water', 'x-ray', 'yak', 'zebra',
    ];
    return {
      id: `en-low-${ch}`,
      char: ch,
      group: 'en_lower',
      soundHint: `Small ${ch} for ${sampleWords[idx]}`,
      sampleWord: sampleWords[idx],
    };
  });

export const KANNADA_VOWELS: WritingAlphabetItem[] = [
  { id: 'kn-v-a', char: 'ಅ', group: 'kn_vowel', soundHint: 'a — ಅರಸ (King)', sampleWord: 'ಅಮ್ಮ' },
  { id: 'kn-v-aa', char: 'ಆ', group: 'kn_vowel', soundHint: 'aa — ಆನೆ (Elephant)', sampleWord: 'ಆನೆ' },
  { id: 'kn-v-i', char: 'ಇ', group: 'kn_vowel', soundHint: 'i — ಇಲಿ (Mouse)', sampleWord: 'ಇಲಿ' },
  { id: 'kn-v-ii', char: 'ಈ', group: 'kn_vowel', soundHint: 'ii — ಈರುಳ್ಳಿ (Onion)', sampleWord: 'ಈಶ' },
  { id: 'kn-v-u', char: 'ಉ', group: 'kn_vowel', soundHint: 'u — ಉಂಗುರ (Ring)', sampleWord: 'ಉದಯ' },
  { id: 'kn-v-uu', char: 'ಊ', group: 'kn_vowel', soundHint: 'uu — ಊಟ (Meal)', sampleWord: 'ಊಟ' },
  { id: 'kn-v-ru', char: 'ಋ', group: 'kn_vowel', soundHint: 'ru — ಋಷಿ (Sage)', sampleWord: 'ಋಷಿ' },
  { id: 'kn-v-e', char: 'ಎ', group: 'kn_vowel', soundHint: 'e — ಎಲೆ (Leaf)', sampleWord: 'ಎಲೆ' },
  { id: 'kn-v-ee', char: 'ಏ', group: 'kn_vowel', soundHint: 'ee — ಏಣಿ (Ladder)', sampleWord: 'ಏಣಿ' },
  { id: 'kn-v-ai', char: 'ಐ', group: 'kn_vowel', soundHint: 'ai — ಐದು (Five)', sampleWord: 'ಐದು' },
  { id: 'kn-v-o', char: 'ಒ', group: 'kn_vowel', soundHint: 'o — ಒಂಟೆ (Camel)', sampleWord: 'ಒಂಟೆ' },
  { id: 'kn-v-oo', char: 'ಓ', group: 'kn_vowel', soundHint: 'oo — ಓದು (Read)', sampleWord: 'ಓದು' },
  { id: 'kn-v-au', char: 'ಔ', group: 'kn_vowel', soundHint: 'au — ಔಷಧ (Medicine)', sampleWord: 'ಔಷಧ' },
  { id: 'kn-v-am', char: 'ಅಂ', group: 'kn_vowel', soundHint: 'am — ಅಂಗಡಿ (Shop)', sampleWord: 'ಅಂಗಡಿ' },
  { id: 'kn-v-aha', char: 'ಅಃ', group: 'kn_vowel', soundHint: 'aha — ವಿಸರ್ಗ (Visarga)', sampleWord: 'ದುಃಖ' },
];

const KANNADA_CONSONANT_SAMPLES: Array<[string, string]> = [
  ['ಕ', 'ಕಮಲ'], ['ಖ', 'ಖಗ'], ['ಗ', 'ಗಣಪ'], ['ಘ', 'ಘಂಟೆ'], ['ಙ', 'ಙ'],
  ['ಚ', 'ಚಮಚ'], ['ಛ', 'ಛತ್ರಿ'], ['ಜ', 'ಜನ'], ['ಝ', 'ಝರಿ'], ['ಞ', 'ಞ'],
  ['ಟ', 'ಟೊಮೆಟೊ'], ['ಠ', 'ಠಾಣೆ'], ['ಡ', 'ಡಬ್ಬ'], ['ಢ', 'ಢಕ್ಕೆ'], ['ಣ', 'ಹಣ'],
  ['ತ', 'ತಬಲ'], ['ಥ', 'ರಥ'], ['ದ', 'ದೋಸೆ'], ['ಧ', 'ಧನ'], ['ನ', 'ನವಿಲು'],
  ['ಪ', 'ಪಟ'], ['ಫ', 'ಫಲ'], ['ಬ', 'ಬಸ್ಸು'], ['ಭ', 'ಭವನ'], ['ಮ', 'ಮರ'],
  ['ಯ', 'ಯಂತ್ರ'], ['ರ', 'ರವಿ'], ['ಲ', 'ಲಡ್ಡು'], ['ವ', 'ವನ'],
  ['ಶ', 'ಶಾಲೆ'], ['ಷ', 'ಷಟ್ಕೋನ'], ['ಸ', 'ಸೂರ್ಯ'], ['ಹ', 'ಹಣ್ಣು'], ['ಳ', 'ಅಳಿಲು'],
];

export const KANNADA_CONSONANTS: WritingAlphabetItem[] = KANNADA_CONSONANT_SAMPLES.map(
  ([ch, word], idx) => ({
    id: `kn-c-${idx}-${ch}`,
    char: ch,
    group: 'kn_consonant',
    soundHint: `${ch} — ${word}`,
    sampleWord: word,
  })
);

export const CLASS_1_WRITING_WORDS: WritingWordItem[] = [
  {
    id: 'w-en-apple',
    lang: 'en',
    word: 'APPLE',
    missingPattern: 'A _ P L E',
    missingAnswer: 'P',
    clueEn: 'A sweet red fruit we eat happily',
    clueKn: 'ಸಿಹಿಯಾದ ಕೆಂಪು ಸೇಬು ಹಣ್ಣು',
    visualKey: 'apple',
  },
  {
    id: 'w-en-ball',
    lang: 'en',
    word: 'BALL',
    missingPattern: 'B A _ L',
    missingAnswer: 'L',
    clueEn: 'A round toy we bounce and catch',
    clueKn: 'ನಾವು ಆಡುವ ಗುಂಡಗಿನ ಚೆಂಡು',
    visualKey: 'ball',
  },
  {
    id: 'w-en-cat',
    lang: 'en',
    word: 'CAT',
    missingPattern: 'C _ T',
    missingAnswer: 'A',
    clueEn: 'A furry pet that says meow',
    clueKn: 'ಮಿಯಾಂವ್ ಎನ್ನುವ ಮುದ್ದಾದ ಬೆಕ್ಕು',
    visualKey: 'cat',
  },
  {
    id: 'w-en-tree',
    lang: 'en',
    word: 'TREE',
    missingPattern: 'T R _ E',
    missingAnswer: 'E',
    clueEn: 'A tall green plant giving us shade',
    clueKn: 'ನೆರಳು ಮತ್ತು ಹಣ್ಣು ನೀಡುವ ಹಸಿರು ಮರ',
    visualKey: 'tree',
  },
  {
    id: 'w-en-mango',
    lang: 'en',
    word: 'MANGO',
    missingPattern: 'M A _ G O',
    missingAnswer: 'N',
    clueEn: 'A juicy yellow summer fruit',
    clueKn: 'ಬೇಸಿಗೆಯಲ್ಲಿ ಸಿಗುವ ಸಿಹಿ ಮಾವಿನ ಹಣ್ಣು',
    visualKey: 'mango',
  },
  {
    id: 'w-en-sun',
    lang: 'en',
    word: 'SUN',
    missingPattern: 'S _ N',
    missingAnswer: 'U',
    clueEn: 'Shines brightly in the daytime sky',
    clueKn: 'ಹಗಲಿನಲ್ಲಿ ಬೆಳಕು ನೀಡುವ ಸೂರ್ಯ',
    visualKey: 'sun',
  },
  {
    id: 'w-kn-mara',
    lang: 'kn',
    word: 'ಮರ',
    missingPattern: 'ಮ _',
    missingAnswer: 'ರ',
    clueEn: 'Tree (Mara)',
    clueKn: 'ನೆರಳು ಮತ್ತು ಹಸಿರು ಎಲೆಗಳನ್ನು ನೀಡುವ ಮರ',
    visualKey: 'tree',
  },
  {
    id: 'w-kn-mane',
    lang: 'kn',
    word: 'ಮನೆ',
    missingPattern: 'ಮ _',
    missingAnswer: 'ನೆ',
    clueEn: 'House / Home (Mane)',
    clueKn: 'ನಾವು ಕುಟುಂಬದೊಂದಿಗೆ ವಾಸಿಸುವ ಮನೆ',
    visualKey: 'house',
  },
  {
    id: 'w-kn-mola',
    lang: 'kn',
    word: 'ಮೊಲ',
    missingPattern: 'ಮೊ _',
    missingAnswer: 'ಲ',
    clueEn: 'Rabbit (Mola)',
    clueKn: 'ಗಿಡ್ಡ ಬಾಲದ ಮುದ್ದಾದ ಮೊಲ',
    visualKey: 'rabbit',
  },
  {
    id: 'w-kn-hannu',
    lang: 'kn',
    word: 'ಹಣ್ಣು',
    missingPattern: 'ಹ _',
    missingAnswer: 'ಣ್ಣು',
    clueEn: 'Sweet Fruit (Hannu)',
    clueKn: 'ಸಿಹಿಯಾದ ಮಾವಿನ ಹಣ್ಣು',
    visualKey: 'mango',
  },
  {
    id: 'w-kn-hoovu',
    lang: 'kn',
    word: 'ಹೂವು',
    missingPattern: 'ಹೂ _',
    missingAnswer: 'ವು',
    clueEn: 'Flower (Hoovu)',
    clueKn: 'ತೋಟದಲ್ಲಿ ಅರಳುವ ಬಣ್ಣದ ಹೂವು',
    visualKey: 'flower',
  },
  {
    id: 'w-kn-neeru',
    lang: 'kn',
    word: 'ನೀರು',
    missingPattern: 'ನೀ _',
    missingAnswer: 'ರು',
    clueEn: 'Water (Neeru)',
    clueKn: 'ಕೈ ತೊಳೆಯಲು ಮತ್ತು ಕುಡಿಯಲು ಬೇಕಾದ ನೀರು',
    visualKey: 'water',
  },
];

export const CLASS_1_WRITING_SENTENCES: WritingSentenceItem[] = [
  {
    id: 's-en-school',
    lang: 'en',
    sentence: 'I love my school.',
    guidedTemplate: 'I love my ____.',
    guidedAnswer: 'school',
    scrambledWords: ['school.', 'my', 'I', 'love'],
    promptEn: 'Look at the school picture and write a neat sentence.',
    promptKn: 'ಶಾಲೆಯ ಚಿತ್ರವನ್ನು ನೋಡಿ ಸುಂದರ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
    visualKey: 'school',
  },
  {
    id: 's-en-sun',
    lang: 'en',
    sentence: 'The sun shines bright.',
    guidedTemplate: 'The ____ shines bright.',
    guidedAnswer: 'sun',
    scrambledWords: ['bright.', 'sun', 'The', 'shines'],
    promptEn: 'Look at the bright morning sun and write the sentence.',
    promptKn: 'ಬೆಳಗಿನ ಸೂರ್ಯನ ಚಿತ್ರವನ್ನು ನೋಡಿ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
    visualKey: 'sun',
  },
  {
    id: 's-en-rabbit',
    lang: 'en',
    sentence: 'A cute rabbit hops fast.',
    guidedTemplate: 'A cute ____ hops fast.',
    guidedAnswer: 'rabbit',
    scrambledWords: ['hops', 'A', 'fast.', 'rabbit', 'cute'],
    promptEn: 'Describe what the happy rabbit is doing!',
    promptKn: 'ಚುರುಕಾದ ಮೊಲ ಏನು ಮಾಡುತ್ತಿದೆ ಎಂದು ಬರೆಯಿರಿ!',
    visualKey: 'rabbit',
  },
  {
    id: 's-en-mango',
    lang: 'en',
    sentence: 'The yellow mango is sweet.',
    guidedTemplate: 'The yellow ____ is sweet.',
    guidedAnswer: 'mango',
    scrambledWords: ['sweet.', 'is', 'The', 'mango', 'yellow'],
    promptEn: 'Write about this juicy summer fruit.',
    promptKn: 'ಸಿಹಿ ಮಾವಿನ ಹಣ್ಣಿನ ಬಗ್ಗೆ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
    visualKey: 'mango',
  },
  {
    id: 's-kn-shaale',
    lang: 'kn',
    sentence: 'ನಾನು ದಿನವೂ ಶಾಲೆಗೆ ಹೋಗುತ್ತೇನೆ.',
    guidedTemplate: 'ನಾನು ದಿನವೂ ____ ಹೋಗುತ್ತೇನೆ.',
    guidedAnswer: 'ಶಾಲೆಗೆ',
    scrambledWords: ['ಹೋಗುತ್ತೇನೆ.', 'ನಾನು', 'ಶಾಲೆಗೆ', 'ದಿನವೂ'],
    promptEn: 'Write this Kannada sentence about going to school.',
    promptKn: 'ಶಾಲೆಯ ಚಿತ್ರವನ್ನು ನೋಡಿ ವಾಕ್ಯವನ್ನು ಸುಂದರವಾಗಿ ಬರೆಯಿರಿ.',
    visualKey: 'school',
  },
  {
    id: 's-kn-mola',
    lang: 'kn',
    sentence: 'ಪುಟ್ಟ ಮೊಲ ಹಸಿರಲ್ಲಿ ನೆಗೆಯುತ್ತದೆ.',
    guidedTemplate: 'ಪುಟ್ಟ ____ ಹಸಿರಲ್ಲಿ ನೆಗೆಯುತ್ತದೆ.',
    guidedAnswer: 'ಮೊಲ',
    scrambledWords: ['ನೆಗೆಯುತ್ತದೆ.', 'ಮೊಲ', 'ಪುಟ್ಟ', 'ಹಸಿರಲ್ಲಿ'],
    promptEn: 'Write this Kannada sentence about the hopping rabbit.',
    promptKn: 'ಮೊಲದ ಮರಿಯ ಚಿತ್ರವನ್ನು ನೋಡಿ ಸರಿಯಾದ ವಾಕ್ಯ ಬರೆಯಿರಿ.',
    visualKey: 'rabbit',
  },
  {
    id: 's-kn-hoovu',
    lang: 'kn',
    sentence: 'ತೋಟದಲ್ಲಿ ಬಣ್ಣದ ಹೂವು ಅರಳಿದೆ.',
    guidedTemplate: 'ತೋಟದಲ್ಲಿ ಬಣ್ಣದ ____ ಅರಳಿದೆ.',
    guidedAnswer: 'ಹೂವು',
    scrambledWords: ['ಅರಳಿದೆ.', 'ತೋಟದಲ್ಲಿ', 'ಹೂವು', 'ಬಣ್ಣದ'],
    promptEn: 'Write about the blooming flower in the garden.',
    promptKn: 'ಹೂದೋಟದ ಚಿತ್ರವನ್ನು ನೋಡಿ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
    visualKey: 'flower',
  },
  {
    id: 's-kn-kai',
    lang: 'kn',
    sentence: 'ಊಟದ ಮೊದಲು ಕೈ ತೊಳೆಯಬೇಕು.',
    guidedTemplate: 'ಊಟದ ಮೊದಲು ____ ತೊಳೆಯಬೇಕು.',
    guidedAnswer: 'ಕೈ',
    scrambledWords: ['ತೊಳೆಯಬೇಕು.', 'ಕೈ', 'ಮೊದಲು', 'ಊಟದ'],
    promptEn: 'Write this healthy habit sentence cleanly.',
    promptKn: 'ಶುಚಿತ್ವದ ಒಳ್ಳೆಯ ಅಭ್ಯಾಸದ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ.',
    visualKey: 'hands',
  },
];
