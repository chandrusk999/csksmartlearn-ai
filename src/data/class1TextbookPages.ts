import type { LessonLearningPackage, SceneImageAttachment } from '../types/step4';

export interface TextbookPageAsset {
  publicUrl: string;
  pdfPageNumber: number;
  printedPageNumber: number;
  caption: string;
  captionKn: string;
  preferredSceneIndex?: number;
}

/**
 * Authentic textbook pages rendered directly from the user-uploaded PDFs:
 * - public/assets/aistudio/1st_Eng_Mridang_Part_-1_2025-26__Mrudang__0f3d6568.pdf
 * - public/assets/aistudio/1st_Kan_FL_Part-_1_2025-26__savi_Kannada__344734e2.pdf
 * - public/assets/aistudio/1st_Kan_FL_Part-_2_2025-26__Savi_Kannada__37a1fc7e.pdf
 */
export const CLASS_1_TEXTBOOK_PAGES: Record<string, TextbookPageAsset[]> = {
  // ---------------------------------------------------------------------------
  // CLASS 1 ENGLISH — MRIDANG PART 1 (PDF offset = +12)
  // ---------------------------------------------------------------------------
  'two-little-hands': [
    {
      publicUrl: '/assets/textbook_pages/mridang1/p13.jpg',
      pdfPageNumber: 13,
      printedPageNumber: 1,
      caption: 'Textbook Page 1 — Two Little Hands (Let us sing: Stanza 1)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 1 — ಎರಡು ಪುಟ್ಟ ಕೈಗಳು (ಚರಣ 1)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p14.jpg',
      pdfPageNumber: 14,
      printedPageNumber: 2,
      caption: 'Textbook Page 2 — Two Little Eyes, Ears, Nose & Mouth (Stanza 2)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 2 — ಕಣ್ಣು, ಕಿವಿ, ಮೂಗು ಮತ್ತು ಬಾಯಿ (ಚರಣ 2)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p15.jpg',
      pdfPageNumber: 15,
      printedPageNumber: 3,
      caption: 'Textbook Page 3 — Head, Shoulders, Knees and Toes Song',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 3 — ದೇಹದ ಭಾಗಗಳ ಹಾಡು',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p18.jpg',
      pdfPageNumber: 18,
      printedPageNumber: 6,
      caption: 'Textbook Page 6 — Parts of the Body Picture Matching',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 6 — ದೇಹದ ಭಾಗಗಳ ಚಿತ್ರ ಹೊಂದಿಸಿ',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p19.jpg',
      pdfPageNumber: 19,
      printedPageNumber: 7,
      caption: 'Textbook Page 7 — Let us read: Five Sense Organs',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 7 — ಐದು ಜ್ಞಾನೇಂದ್ರಿಯಗಳು',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p21.jpg',
      pdfPageNumber: 21,
      printedPageNumber: 9,
      caption: 'Textbook Page 9 — Washing Hands Step-by-Step Activity',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 9 — ಕೈ ತೊಳೆಯುವ ಹಂತಗಳು',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p23.jpg',
      pdfPageNumber: 23,
      printedPageNumber: 11,
      caption: 'Textbook Page 11 — Alphabet Phonics Song (a–m)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 11 — ಅಕ್ಷರ ಧ್ವನಿ ಹಾಡು (a–m)',
      preferredSceneIndex: 2,
    },
  ],
  greetings: [
    {
      publicUrl: '/assets/textbook_pages/mridang1/p27.jpg',
      pdfPageNumber: 27,
      printedPageNumber: 15,
      caption: 'Textbook Page 15 — Let us read: Daily Greetings',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 15 — ದಿನನಿತ್ಯದ ಶುಭಾಶಯಗಳು',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p28.jpg',
      pdfPageNumber: 28,
      printedPageNumber: 16,
      caption: 'Textbook Page 16 — Match the Pictures with the Sentences',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 16 — ಚಿತ್ರ ಮತ್ತು ವಾಕ್ಯ ಹೊಂದಿಸಿ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p32.jpg',
      pdfPageNumber: 32,
      printedPageNumber: 20,
      caption: 'Textbook Page 20 — Hop a Little Action Rhyme',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 20 — ಹಾಪ್ ಎ ಲಿಟಲ್ ಪದ್ಯ',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p48.jpg',
      pdfPageNumber: 48,
      printedPageNumber: 36,
      caption: 'Textbook Page 36 — My family Song',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 36 — ನನ್ನ ಕುಟುಂಬ ಪದ್ಯ',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p49.jpg',
      pdfPageNumber: 49,
      printedPageNumber: 37,
      caption: 'Textbook Page 37 — The Sparrow Family Story (Part 1)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 37 — ಗುಬ್ಬಚ್ಚಿ ಕುಟುಂಬದ ಕಥೆ (ಭಾಗ 1)',
      preferredSceneIndex: 3,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p50.jpg',
      pdfPageNumber: 50,
      printedPageNumber: 38,
      caption: 'Textbook Page 38 — The Sparrow Family Story (Part 2)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 38 — ಗುಬ್ಬಚ್ಚಿ ಕುಟುಂಬದ ಕಥೆ (ಭಾಗ 2)',
      preferredSceneIndex: 3,
    },
  ],
  'picture-time': [
    {
      publicUrl: '/assets/textbook_pages/mridang1/p59.jpg',
      pdfPageNumber: 59,
      printedPageNumber: 47,
      caption: 'Textbook Page 47 — Unit 2 Picture Time (Animals Picture Talk)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 47 — ಘಟಕ 2 ಚಿತ್ರದ ಸಮಯ (ಪ್ರಾಣಿಗಳ ಚಿತ್ರ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p60.jpg',
      pdfPageNumber: 60,
      printedPageNumber: 48,
      caption: 'Textbook Page 48 — Fun with Numbers (1–10 Fish Rhyme)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 48 — ಸಂಖ್ಯೆಗಳೊಂದಿಗೆ ಮೋಜು (1–10 ಮೀನು ಹಾಡು)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p62.jpg',
      pdfPageNumber: 62,
      printedPageNumber: 50,
      caption: 'Textbook Page 50 — Five Little Monkeys (Stanzas 1–2)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 50 — ಐದು ಪುಟ್ಟ ಕೋತಿಗಳು (ಚರಣ 1–2)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p63.jpg',
      pdfPageNumber: 63,
      printedPageNumber: 51,
      caption: 'Textbook Page 51 — Three, Two, One Little Monkey',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 51 — ಮೂರು, ಎರಡು, ಒಂದು ಪುಟ್ಟ ಕೋತಿ',
      preferredSceneIndex: 1,
    },
  ],
  'cap-seller-and-the-monkeys': [
    {
      publicUrl: '/assets/textbook_pages/mridang1/p66.jpg',
      pdfPageNumber: 66,
      printedPageNumber: 54,
      caption: 'Textbook Page 54 — The Cap-seller and the Monkeys (Part 1)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 54 — ಟೋಪಿ ಮಾರುವವನು ಮತ್ತು ಕೋತಿಗಳು (ಭಾಗ 1)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p67.jpg',
      pdfPageNumber: 67,
      printedPageNumber: 55,
      caption: 'Textbook Page 55 — Monkeys Wearing Caps (Part 2)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 55 — ಟೋಪಿ ಧರಿಸಿದ ಕೋತಿಗಳು (ಭಾಗ 2)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p68.jpg',
      pdfPageNumber: 68,
      printedPageNumber: 56,
      caption: 'Textbook Page 56 — The Clever Trick & Happy Ending (Part 3)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 56 — ಜಾಣ ಉಪಾಯ ಮತ್ತು ಸುಖಾಂತ್ಯ (ಭಾಗ 3)',
      preferredSceneIndex: 3,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p75.jpg',
      pdfPageNumber: 75,
      printedPageNumber: 63,
      caption: 'Textbook Page 63 — Butterflies Up, Down, In, Out Poem',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 63 — ಚಿಟ್ಟೆಗಳು ಪದ್ಯ (ಮೇಲೆ, ಕೆಳಗೆ, ಒಳಗೆ, ಹೊರಗೆ)',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/mridang1/p80.jpg',
      pdfPageNumber: 80,
      printedPageNumber: 68,
      caption: 'Textbook Page 68 — Catch Me If You Can (Cat & Rat Story)',
      captionKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟ 68 — ಸಾಧ್ಯವಾದರೆ ನನ್ನನ್ನು ಹಿಡಿ ಕಥೆ',
      preferredSceneIndex: 3,
    },
  ],

  // ---------------------------------------------------------------------------
  // CLASS 1 KANNADA — SAVI KANNADA PART 1 (all 8 lessons)
  // ---------------------------------------------------------------------------
  vandane: [
    {
      publicUrl: '/assets/textbook_pages/kan1/p16.jpg',
      pdfPageNumber: 16,
      printedPageNumber: 1,
      caption: 'Savi Kannada Page 1 — Vandane Pre-reading Pictures',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 1 — ವಂದನೆ ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ (ತಾಯಿ, ರೈತ, ವೈದ್ಯ, ಸೈನಿಕ, ತಂದೆ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p17.jpg',
      pdfPageNumber: 17,
      printedPageNumber: 2,
      caption: 'Savi Kannada Page 2 — Vandane Poem',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 2 — ವಂದನೆ ಪದ್ಯ (ತಾಯಿ, ತಂದೆ, ಗುರು, ವೈದ್ಯ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p18.jpg',
      pdfPageNumber: 18,
      printedPageNumber: 3,
      caption: 'Savi Kannada Page 3 — Vandane Poem Continued',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 3 — ವಂದನೆ ಪದ್ಯದ ಮುಂದುವರಿದ ಭಾಗ',
      preferredSceneIndex: 1,
    },
  ],
  sahakaara: [
    {
      publicUrl: '/assets/textbook_pages/kan1/p21.jpg',
      pdfPageNumber: 21,
      printedPageNumber: 6,
      caption: 'Savi Kannada Page 6 — Sahakaara Pre-reading Pictures',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 6 — ಸಹಕಾರ ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ (ಕೋಳಿ, ಪಾರಿವಾಳ, ಗುಬ್ಬಚ್ಚಿ, ತೋಟ, ರಾಗಿತೆನೆ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p22.jpg',
      pdfPageNumber: 22,
      printedPageNumber: 7,
      caption: 'Savi Kannada Page 7 — Sahakaara Story (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 7 — ಸಹಕಾರ ಕಥೆ (ಭಾಗ 1)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p23.jpg',
      pdfPageNumber: 23,
      printedPageNumber: 8,
      caption: 'Savi Kannada Page 8 — Sahakaara Story & Word Meanings',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 8 — ಸಹಕಾರ ಕಥೆ, ಕೇಳಿದ ಪದಗಳು ಮತ್ತು ಪದಗಳ ಅರ್ಥ',
      preferredSceneIndex: 2,
    },
  ],
  'ootada-aata': [
    {
      publicUrl: '/assets/textbook_pages/kan1/p26.jpg',
      pdfPageNumber: 26,
      printedPageNumber: 11,
      caption: 'Savi Kannada Page 11 — Ootada Aata Counting Pictures',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 11 — ಊಟದ ಆಟ ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ (1–5 ಎಣಿಕೆ ಚಿತ್ರಗಳು)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p27.jpg',
      pdfPageNumber: 27,
      printedPageNumber: 12,
      caption: 'Savi Kannada Page 12 — Ootada Aata Poem',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 12 — ಊಟದ ಆಟ ಪದ್ಯ (1 ರಿಂದ 10 ಎಣಿಕೆ)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p28.jpg',
      pdfPageNumber: 28,
      printedPageNumber: 13,
      caption: 'Savi Kannada Page 13 — Ootada Aata Words, Rhymes & Exercises',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 13 — ಪ್ರಾಸ ಪದಗಳು ಮತ್ತು ಅಭ್ಯಾಸ',
      preferredSceneIndex: 2,
    },
  ],
  hoodota: [
    {
      publicUrl: '/assets/textbook_pages/kan1/p31.jpg',
      pdfPageNumber: 31,
      printedPageNumber: 16,
      caption: 'Savi Kannada Page 16 — Hoodota Dialogue Story (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 16 — ಹೂದೋಟ ಪಾಠ (ಸುಮಾ ಮತ್ತು ಅಜ್ಜಿ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p32.jpg',
      pdfPageNumber: 32,
      printedPageNumber: 17,
      caption: 'Savi Kannada Page 17 — Hoodota Story & Key Words',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 17 — ಹೂದೋಟ ಸಂಭಾಷಣೆ ಮತ್ತು ಕೇಳಿದ ಪದಗಳು',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p33.jpg',
      pdfPageNumber: 33,
      printedPageNumber: 18,
      caption: 'Savi Kannada Page 18 — Hoodota Practice Page',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 18 — ಹೂದೋಟ ಅಭ್ಯಾಸ ಪುಟ',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p34.jpg',
      pdfPageNumber: 34,
      printedPageNumber: 19,
      caption: 'Savi Kannada Page 19 — Hoodota Read-Aloud Sentences',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 19 — ಓದಿ ಹೇಳಿ ವಾಕ್ಯಗಳು',
      preferredSceneIndex: 2,
    },
  ],
  rekhaabhyasa: [
    {
      publicUrl: '/assets/textbook_pages/kan1/p35.jpg',
      pdfPageNumber: 35,
      printedPageNumber: 20,
      caption: 'Savi Kannada Page 20 — Rekhaabhyasa Pre-writing Opener',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 20 — ರೇಖಾಭ್ಯಾಸ ಪಾಠಗಳ ಆರಂಭ ಪುಟ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p36.jpg',
      pdfPageNumber: 36,
      printedPageNumber: 21,
      caption: 'Savi Kannada Page 21 — Rekhaabhyasa Tracing Practice',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 21 — ರೇಖಾಭ್ಯಾಸ ಗೆರೆಗಳ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
  ],
  'besige-rajeyali': [
    {
      publicUrl: '/assets/textbook_pages/kan1/p44.jpg',
      pdfPageNumber: 44,
      printedPageNumber: 29,
      caption: 'Savi Kannada Page 29 — Besige Rajeyali Pre-reading',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 29 — ಬೇಸಿಗೆ ರಜೆಯಲಿ ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p45.jpg',
      pdfPageNumber: 45,
      printedPageNumber: 30,
      caption: 'Savi Kannada Page 30 — Besige Rajeyali Picture Intro',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 30 — ಬೇಸಿಗೆ ರಜೆಯಲಿ ಚಿತ್ರ ಪರಿಚಯ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p46.jpg',
      pdfPageNumber: 46,
      printedPageNumber: 31,
      caption: 'Savi Kannada Page 31 — Besige Rajeyali Illustrated Poem',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 31 — ಬೇಸಿಗೆ ರಜೆಯಲಿ ಪದ್ಯ ಮತ್ತು ಚಿತ್ರಗಳು',
      preferredSceneIndex: 1,
    },
  ],
  'kothi-alilu': [
    {
      publicUrl: '/assets/textbook_pages/kan1/p49.jpg',
      pdfPageNumber: 49,
      printedPageNumber: 34,
      caption: 'Savi Kannada Page 34 — Kothi Mattu Alilu Pre-reading',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 34 — ಕೋತಿ ಮತ್ತು ಅಳಿಲು ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p50.jpg',
      pdfPageNumber: 50,
      printedPageNumber: 35,
      caption: 'Savi Kannada Page 35 — Kothi Mattu Alilu Story',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 35 — ಕೋತಿ ಮತ್ತು ಅಳಿಲು ಕಥೆ',
      preferredSceneIndex: 1,
    },
  ],
  'pada-odu-akshara-kali': [
    {
      publicUrl: '/assets/textbook_pages/kan1/p53.jpg',
      pdfPageNumber: 53,
      printedPageNumber: 38,
      caption: 'Savi Kannada Page 38 — Aksharabhyasa 1 (ರ, ಗ, ಸ, ದ, ಅ)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 38 — ಅಕ್ಷರಾಭ್ಯಾಸ-1 (ರಸ, ಗರಗಸ, ಸರ, ದಸರ, ಅರ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan1/p54.jpg',
      pdfPageNumber: 54,
      printedPageNumber: 39,
      caption: 'Savi Kannada Page 39 — Aksharabhyasa Practice Sheet',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಪುಟ 39 — ಅಕ್ಷರಾಭ್ಯಾಸ ಪದ ಓದುವ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
  ],

  // ---------------------------------------------------------------------------
  // CLASS 1 KANNADA — SAVI KANNADA PART 2 (all 9 lessons)
  // ---------------------------------------------------------------------------
  chandiranetake: [
    {
      publicUrl: '/assets/textbook_pages/kan2/p3.jpg',
      pdfPageNumber: 3,
      printedPageNumber: 1,
      caption: 'Savi Kannada Part 2 Page 1 — Chandira Pre-reading Words',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 1 — ಚಂದಿರನೇತಕೆ ಪಾಠಪೂರ್ವ ಚಿತ್ರ ಪದಗಳು',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p4.jpg',
      pdfPageNumber: 4,
      printedPageNumber: 2,
      caption: 'Savi Kannada Part 2 Page 2 — Chandiranetake Oduvanamma Poem',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 2 — ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ ಪದ್ಯ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p5.jpg',
      pdfPageNumber: 5,
      printedPageNumber: 3,
      caption: 'Savi Kannada Part 2 Page 3 — Chandira Poem & Key Words',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 3 — ಪದ್ಯದ ಮುಂದುವರಿದ ಭಾಗ ಮತ್ತು ಓದಿ ಹೇಳಿ',
      preferredSceneIndex: 1,
    },
  ],
  gunitaaksharagalu: [
    {
      publicUrl: '/assets/textbook_pages/kan2/p7.jpg',
      pdfPageNumber: 7,
      printedPageNumber: 5,
      caption: 'Savi Kannada Part 2 Page 5 — Gunitaaksharagalu (ಕ, ಕಾ, ಕಿ, ಕೀ)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 5 — ಗುಣಿತಾಕ್ಷರಗಳು (ಕಮಲ, ಕಾಗೆ, ಕಿಟಕಿ, ಕೀಟ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p8.jpg',
      pdfPageNumber: 8,
      printedPageNumber: 6,
      caption: 'Savi Kannada Part 2 Page 6 — Gunitaaksharagalu (ಕು, ಕೂ, ಕೃ, ಕೆ, ಕೇ, ಕೈ, ಕೊ, ಕೋ, ಕೌ)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 6 — ಗುಣಿತಾಕ್ಷರ ಪದಗಳು (ಕುರಿ, ಕೂಸು, ಕೃಷಿ, ಕೆರೆ, ಕೇಸರಿ, ಕೈ)',
      preferredSceneIndex: 1,
    },
  ],
  'vivekananda-januma-dina': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p29.jpg',
      pdfPageNumber: 29,
      printedPageNumber: 27,
      caption: 'Savi Kannada Part 2 Page 27 — Vivekananda Lesson Pre-reading',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 27 — ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ ಪಾಠಪೂರ್ವ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p30.jpg',
      pdfPageNumber: 30,
      printedPageNumber: 28,
      caption: 'Savi Kannada Part 2 Page 28 — Vivekanandara Januma Dina Story',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 28 — ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ ಆಚರಣೆ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p31.jpg',
      pdfPageNumber: 31,
      printedPageNumber: 29,
      caption: 'Savi Kannada Part 2 Page 29 — Story Continuation & Practice',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 29 — ಪಾಠದ ಮುಂದುವರಿದ ಭಾಗ ಮತ್ತು ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
  ],
  ottaksharagalu: [
    {
      publicUrl: '/assets/textbook_pages/kan2/p36.jpg',
      pdfPageNumber: 36,
      printedPageNumber: 34,
      caption: 'Savi Kannada Part 2 Page 34 — Ottaksharagalu Introduction',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 34 — ಒತ್ತಕ್ಷರಗಳು ಪರಿಚಯ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p37.jpg',
      pdfPageNumber: 37,
      printedPageNumber: 35,
      caption: 'Savi Kannada Part 2 Page 35 — Ottaksharagalu Word Practice',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 35 — ಒತ್ತಕ್ಷರ ಪದಗಳ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
  ],
  'abbas-hannina-angadi': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p48.jpg',
      pdfPageNumber: 48,
      printedPageNumber: 46,
      caption: 'Savi Kannada Part 2 Page 46 — Abbas Hannina Angadi Dialogue (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 46 — ಅಬ್ಬಾಸ್ ಹಣ್ಣಿನ ಅಂಗಡಿ ಸಂಭಾಷಣೆ (ಭಾಗ 1)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p49.jpg',
      pdfPageNumber: 49,
      printedPageNumber: 47,
      caption: 'Savi Kannada Part 2 Page 47 — Abbas Fruit Shop Price & Cloth Bag',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 47 — ಹಣ್ಣುಗಳ ಬೆಲೆ ಮತ್ತು ಬಟ್ಟೆಯ ಚೀಲ',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p50.jpg',
      pdfPageNumber: 50,
      printedPageNumber: 48,
      caption: 'Savi Kannada Part 2 Page 48 — Fruit Shop Exercise',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 48 — ಹಣ್ಣಿನ ಅಂಗಡಿ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 2,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p51.jpg',
      pdfPageNumber: 51,
      printedPageNumber: 49,
      caption: 'Savi Kannada Part 2 Page 49 — Name the Fruits Picture Chart',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 49 — ಹಣ್ಣುಗಳ ಚಿತ್ರ ನೋಡಿ ಹೆಸರು ಬರೆಯಿರಿ',
      preferredSceneIndex: 2,
    },
  ],
  'molada-mari': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p54.jpg',
      pdfPageNumber: 54,
      printedPageNumber: 52,
      caption: 'Savi Kannada Part 2 Page 52 — Molada Mari Pre-reading',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 52 — ಮೊಲದ ಮರಿ ಪಾಠಪೂರ್ವ ಚಟುವಟಿಕೆ',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p55.jpg',
      pdfPageNumber: 55,
      printedPageNumber: 53,
      caption: 'Savi Kannada Part 2 Page 53 — Molada Mari Illustrated Poem',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 53 — ಮೊಲದ ಮರಿ ಪದ್ಯ ಮತ್ತು ಚಿತ್ರ',
      preferredSceneIndex: 1,
    },
  ],
  'shankarappana-mane': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p58.jpg',
      pdfPageNumber: 58,
      printedPageNumber: 56,
      caption: 'Savi Kannada Part 2 Page 56 — Shankarappana Mane Story (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 56 — ಶಂಕರಪ್ಪನ ಮನೆ ಕಥೆ (ಭಾಗ 1)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p59.jpg',
      pdfPageNumber: 59,
      printedPageNumber: 57,
      caption: 'Savi Kannada Part 2 Page 57 — Story Words & Exercise',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 57 — ಓದಿಸಿ ಪದಗಳು ಮತ್ತು ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p60.jpg',
      pdfPageNumber: 60,
      printedPageNumber: 58,
      caption: 'Savi Kannada Part 2 Page 58 — Pre-reading Hospitality Activity',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 58 — ಆತಿಥ್ಯ ಅಭ್ಯಾಸ ಚಟುವಟಿಕೆ',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p61.jpg',
      pdfPageNumber: 61,
      printedPageNumber: 59,
      caption: 'Savi Kannada Part 2 Page 59 — Who Said to Whom & Fill-in-Blanks',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 59 — ಯಾರು ಯಾರಿಗೆ ಹೇಳಿದರು ಮತ್ತು ಬಿಟ್ಟ ಸ್ಥಳ',
      preferredSceneIndex: 1,
    },
  ],
  'kai-tholeyabeku': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p62.jpg',
      pdfPageNumber: 62,
      printedPageNumber: 60,
      caption: 'Savi Kannada Part 2 Page 60 — Kai Tholeyabeku Story (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 60 — ಕೈ ತೊಳೆಯಬೇಕು ಕಥೆ (ಆಶಾ, ಉದಯ ಮತ್ತು ಅಮ್ಮ)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p63.jpg',
      pdfPageNumber: 63,
      printedPageNumber: 61,
      caption: 'Savi Kannada Part 2 Page 61 — Kai Tholeyabeku Story (Part 2)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 61 — ಕೈ ತೊಳೆಯಬೇಕು ಮುಂದುವರಿದ ಭಾಗ',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p64.jpg',
      pdfPageNumber: 64,
      printedPageNumber: 62,
      caption: 'Savi Kannada Part 2 Page 62 — Handwashing Practice & Hygiene',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 62 — ಶುಚಿತ್ವದ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 1,
    },
  ],
  'sigadi-yake-onagalilla': [
    {
      publicUrl: '/assets/textbook_pages/kan2/p66.jpg',
      pdfPageNumber: 66,
      printedPageNumber: 64,
      caption: 'Savi Kannada Part 2 Page 64 — Sigadi Yake Onagalilla Story (Part 1)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 64 — ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ? ಕಥೆ (ಭಾಗ 1)',
      preferredSceneIndex: 0,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p67.jpg',
      pdfPageNumber: 67,
      printedPageNumber: 65,
      caption: 'Savi Kannada Part 2 Page 65 — Sigadi Story (Part 2)',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 65 — ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ? ಕಥೆ (ಭಾಗ 2)',
      preferredSceneIndex: 1,
    },
    {
      publicUrl: '/assets/textbook_pages/kan2/p68.jpg',
      pdfPageNumber: 68,
      printedPageNumber: 66,
      caption: 'Savi Kannada Part 2 Page 66 — Sigadi Story & Exercises',
      captionKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ-2 ಪುಟ 66 — ಸಿಗಡಿ ಕಥೆಯ ಅಭ್ಯಾಸ',
      preferredSceneIndex: 2,
    },
  ],
};

export function getTextbookPageAssetsForLesson(lessonKey: string): TextbookPageAsset[] {
  return CLASS_1_TEXTBOOK_PAGES[lessonKey] || [];
}

/**
 * Finds authentic textbook pages from a lesson package title/sourceDocumentId
 * so Unit Test builders and galleries can reference real uploaded textbook visuals.
 */
export function getTextbookPageUrlsFromPackage(pkg: LessonLearningPackage): string[] {
  const docId = String(pkg.sourceDocumentId || '').toLowerCase();
  for (const key of Object.keys(CLASS_1_TEXTBOOK_PAGES)) {
    if (docId.endsWith(`-${key}`) || docId === key) {
      return CLASS_1_TEXTBOOK_PAGES[key].map((a) => a.publicUrl);
    }
  }
  const titleProbe = `${pkg.titleEn || ''} ${pkg.titleKn || ''}`.toLowerCase();
  const fuzzy: Array<[RegExp, string]> = [
    [/two little hands/i, 'two-little-hands'],
    [/greetings/i, 'greetings'],
    [/picture time/i, 'picture-time'],
    [/cap[\s-]*seller/i, 'cap-seller-and-the-monkeys'],
    [/ವಂದನೆ|vandane/i, 'vandane'],
    [/ಸಹಕಾರ|sahakaara/i, 'sahakaara'],
    [/ಊಟದ\s*ಆಟ|ootada/i, 'ootada-aata'],
    [/ಹೂದೋಟ|hoodota/i, 'hoodota'],
    [/ರೇಖಾಭ್ಯಾಸ|rekhaa/i, 'rekhaabhyasa'],
    [/ಬೇಸಿಗೆ|besige/i, 'besige-rajeyali'],
    [/ಕೋತಿ\s*ಮತ್ತು\s*ಅಳಿಲು|kothi/i, 'kothi-alilu'],
    [/ಪದ\s*ಓದು|ಅಕ್ಷರ\s*ಕಲಿ/i, 'pada-odu-akshara-kali'],
    [/ಚಂದಿರ|chandira/i, 'chandiranetake'],
    [/ಗುಣಿತಾಕ್ಷರ|gunita/i, 'gunitaaksharagalu'],
    [/ವಿವೇಕಾನಂದ|vivekananda/i, 'vivekananda-januma-dina'],
    [/ಒತ್ತಕ್ಷರ|ottak/i, 'ottaksharagalu'],
    [/ಅಬ್ಬಾಸ್|abbas/i, 'abbas-hannina-angadi'],
    [/ಮೊಲದ\s*ಮರಿ|molada/i, 'molada-mari'],
    [/ಶಂಕರಪ್ಪ|shankarappa/i, 'shankarappana-mane'],
    [/ಕೈ\s*ತೊಳೆಯ|tholeya/i, 'kai-tholeyabeku'],
    [/ಸಿಗಡಿ|sigadi/i, 'sigadi-yake-onagalilla'],
  ];
  for (const [re, key] of fuzzy) {
    if (re.test(titleProbe)) {
      return CLASS_1_TEXTBOOK_PAGES[key].map((a) => a.publicUrl);
    }
  }
  return [];
}

/**
 * Preserves authentic textbook page references WITHOUT injecting dense full-page scanned
 * PDF sheets into inline Big Book scene carousels, vocabulary cards, exercises, or games.
 * Only attaches a textbook page if a scene has literally ZERO illustrations/artwork of its own.
 */
export function attachUploadedTextbookPagesToPackage(
  pkg: LessonLearningPackage,
  lessonKey: string,
  isKannada: boolean
): LessonLearningPackage {
  const assets = CLASS_1_TEXTBOOK_PAGES[lessonKey];
  if (!assets || assets.length === 0) return pkg;

  const isFullPageScan = (url?: string) => Boolean(url && url.includes('/textbook_pages/'));

  const nextScenes = pkg.scenes.map((sc, idx) => {
    const existing: SceneImageAttachment[] =
      sc.images && sc.images.length > 0
        ? sc.images
        : sc.image
          ? [sc.image]
          : [];

    // If a scene explicitly carries a live pdfUrl page (e.g. Two Little Hands pages 1–14), keep it FIRST
    if (existing.some((e) => Boolean(e.pdfUrl))) {
      return {
        ...sc,
        image: existing[0],
        images: existing,
      };
    }

    const matchedAsset =
      assets.find((a) => a.printedPageNumber === sc.sourcePage) ||
      assets.find((a) => a.preferredSceneIndex === idx) ||
      assets[idx % assets.length];

    const textbookSlide: SceneImageAttachment | null = matchedAsset
      ? {
          pdfPageNumber: matchedAsset.pdfPageNumber,
          printedPageNumber: String(matchedAsset.printedPageNumber),
          publicUrl: matchedAsset.publicUrl,
          caption: isKannada ? matchedAsset.captionKn : matchedAsset.caption,
          label: 'ORIGINAL_TEXTBOOK_IMAGE',
        }
      : null;

    const alreadyHasBookSlide = existing.some(
      (e) => textbookSlide && e.publicUrl === textbookSlide.publicUrl
    );
    const merged: SceneImageAttachment[] = textbookSlide
      ? alreadyHasBookSlide
        ? existing
        : [textbookSlide, ...existing.filter((e) => !isFullPageScan(e.publicUrl))]
      : existing;

    return {
      ...sc,
      image: merged[0] || sc.image,
      images: merged.length > 0 ? merged : sc.images,
    };
  });

  const nextExercises = (pkg.textbookExercises || []).map((ex) =>
    isFullPageScan(ex.imageUrl) ? { ...ex, imageUrl: undefined } : ex
  );
  const nextGames = (pkg.interactiveGames || []).map((g) =>
    isFullPageScan(g.imageUrl) ? { ...g, imageUrl: undefined } : g
  );

  return {
    ...pkg,
    scenes: nextScenes,
    textbookExercises: nextExercises,
    interactiveGames: nextGames,
  };
}
