import type { LessonLearningPackage } from '../types/step4';

export interface PoemStanza {
  stanzaNumber: number;
  lines: string[];
  meaningHint?: string;
  meaningHintKn?: string;
}

export interface FullPoemEntry {
  id: string;
  titleEn: string;
  titleKn?: string;
  poetName?: string;
  poetNameKn?: string;
  language: 'kn' | 'en';
  isMainLessonPoem: boolean;
  sourcePageRange?: string;
  stanzas: PoemStanza[];
}

interface CuratedPoemRule {
  keywords: string[];
  subjectHint: 'kn' | 'en';
  poems: FullPoemEntry[];
}

const CURATED_POEM_CATALOG: CuratedPoemRule[] = [
  // =========================================================================
  // CLASS 1 KANNADA (SAVI KANNADA) — ALL 5 POEM LESSONS
  // =========================================================================
  {
    keywords: ['ವಂದನೆ', 'vandane'],
    subjectHint: 'kn',
    poems: [
      {
        id: 'poem-kan-vandane',
        titleEn: 'Vandane (Salutation)',
        titleKn: 'ವಂದನೆ',
        poetName: 'L.K. Kambara',
        poetNameKn: 'ಎಲ್.ಕೆ. ಕಂಬಾರ',
        language: 'kn',
        isMainLessonPoem: true,
        sourcePageRange: 'ಪುಟ 16–18',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: ['ನವಮಾಸ ಹೊತ್ತು ನನ್ನನು ಹೆತ್ತು', 'ಸಾಕಿದ ತಾಯಿಗೆ ವಂದನೆ'],
            meaningHintKn: 'ಒಂಬತ್ತು ತಿಂಗಳು ಹೊತ್ತು, ಜನ್ಮ ನೀಡಿ ಪ್ರೀತಿಯಿಂದ ಸಾಕಿದ ತಾಯಿಗೆ ನಮಸ್ಕಾರ.',
          },
          {
            stanzaNumber: 2,
            lines: ['ಮೈಮುರಿ ದುಡಿದು ನನ್ನನು ಸಲುಹಿ', 'ಬೆಳೆಸಿದ ತಂದೆಗೆ ವಂದನೆ'],
            meaningHintKn: 'ಕಷ್ಟಪಟ್ಟು ದುಡಿದು ನಮ್ಮನ್ನು ಆರೈಕೆ ಮಾಡಿ ಬೆಳೆಸಿದ ತಂದೆಗೆ ನಮಸ್ಕಾರ.',
          },
          {
            stanzaNumber: 3,
            lines: ['ವಿದ್ಯಾ ಬುದ್ಧಿ ಬಾಲ್ಯದಿ ಕಲಿಸಿ', 'ಹರಸಿದ ಗುರುವಿಗೆ ವಂದನೆ'],
            meaningHintKn: 'ಚಿಕ್ಕಂದಿನಿಂದ ವಿದ್ಯೆ, ಬುದ್ಧಿ ಕಲಿಸಿ ಆಶೀರ್ವದಿಸಿದ ಗುರುಗಳಿಗೆ ನಮಸ್ಕಾರ.',
          },
          {
            stanzaNumber: 4,
            lines: ['ಬಗೆ ಬಗೆ ರೋಗವ ವಾಸಿ ಮಾಡುವ', 'ವೈದ್ಯಗೆ ಮಾಡುವೆ ವಂದನೆ'],
            meaningHintKn: 'ನಾನಾ ಬಗೆಯ ರೋಗಗಳನ್ನು ಗುಣಪಡಿಸುವ ವೈದ್ಯರಿಗೆ ನಮಸ್ಕಾರ.',
          },
          {
            stanzaNumber: 5,
            lines: ['ನಿತ್ಯದಿ ದುಡಿದು ಅನ್ನವ ನೀಡುವ', 'ರೈತಗೆ ಮಾಡುವೆ ವಂದನೆ'],
            meaningHintKn: 'ಪ್ರತಿದಿನ ಹೊಲದಲ್ಲಿ ದುಡಿದು ನಮಗೆಲ್ಲ ಅನ್ನ ನೀಡುವ ರೈತನಿಗೆ ನಮಸ್ಕಾರ.',
          },
          {
            stanzaNumber: 6,
            lines: ['ನಾಡಿನ ರಕ್ಷಣೆ ನಿತ್ಯದಿ ಮಾಡುವ', 'ಯೋಧಗೆ ಮಾಡುವೆ ವಂದನೆ'],
            meaningHintKn: 'ದೇಶವನ್ನು ಹಗಲಿರುಳು ಕಾಯುವ ವೀರ ಯೋಧರಿಗೆ ನಮಸ್ಕಾರ.',
          },
        ],
      },
    ],
  },
  {
    keywords: ['ಊಟದ ಆಟ', 'ootada-aata', 'ootada aata'],
    subjectHint: 'kn',
    poems: [
      {
        id: 'poem-kan-ootada-aata',
        titleEn: 'Ootada Aata (Mealtime Counting Song)',
        titleKn: 'ಊಟದ ಆಟ',
        poetName: 'G.P. Rajarathnam',
        poetNameKn: 'ಜಿ.ಪಿ. ರಾಜರತ್ನಂ',
        language: 'kn',
        isMainLessonPoem: true,
        sourcePageRange: 'ಪುಟ 26–27',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: ['ಒಂದು ಎರಡು ಬಾಳೆಲೆ ಹರಡು', 'ಮೂರು ನಾಲ್ಕು ಅನ್ನ ಹಾಕು', 'ಐದು ಆರು ಬೇಳೆ ಸಾರು'],
            meaningHintKn: '೧–೬ ಎಣಿಸುತ್ತಾ ಬಾಳೆಲೆ ಹರಡಿ ಬಿಸಿ ಅನ್ನ, ಬೇಳೆ ಸಾರು ಬಡಿಸುವ ಸಂಭ್ರಮ.',
          },
          {
            stanzaNumber: 2,
            lines: [
              'ಏಳು ಎಂಟು ಪಲ್ಯಕೆ ದಂಟು',
              'ಒಂಬತ್ತು ಹತ್ತು ಎಲೆ ಮುದಿರೆತ್ತು',
              'ಒಂದರಿಂದ ಹತ್ತು ಹೀಗಿತ್ತು',
              'ಊಟದ ಆಟವು ಮುಗಿದಿತ್ತು.',
            ],
            meaningHintKn: '೭–೧೦ ಎಣಿಸುತ್ತಾ ದಂಟಿನ ಪಲ್ಯ ಸವಿದು ಎಲೆ ಮುದುರಿ ಎತ್ತುವ ಊಟದ ಆಟ!',
          },
        ],
      },
    ],
  },
  {
    keywords: ['ಬೇಸಿಗೆ ರಜೆಯಲಿ', 'besige-rajeyali', 'besige rajeyali'],
    subjectHint: 'kn',
    poems: [
      {
        id: 'poem-kan-besige-rajeyali',
        titleEn: 'Besige Rajeyali (In Summer Holidays)',
        titleKn: 'ಬೇಸಿಗೆ ರಜೆಯಲಿ',
        poetName: 'Vidyasagara Kukkunda',
        poetNameKn: 'ವಿದ್ಯಾಸಾಗರ ಕುಕ್ಕುಂದಾ',
        language: 'kn',
        isMainLessonPoem: true,
        sourcePageRange: 'ಪುಟ 45–46',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: ['ಬೇಸಿಗೆ ರಜೆಯಲಿ ಅಪ್ಪನ ಜೊತೆ ನಾ', 'ಹಳ್ಳಿಗೆ ಹೋಗುವೆನು'],
          },
          {
            stanzaNumber: 2,
            lines: ['ಬೆವರನು ಸುರಿಸುವ ರೈತರ ಜೊತೆಯಲಿ', 'ನಾನೂ ದುಡಿಯುವೆನು'],
          },
          {
            stanzaNumber: 3,
            lines: ['ಮುಗಿಲನೆ ಮುಟ್ಟುವ ಎತ್ತರ ದನಿಯಲಿ', 'ಹಾಡನು ಹೇಳುವೆನು'],
          },
          {
            stanzaNumber: 4,
            lines: ['ಜಗದಲಿ ನಡೆದಿಹ ಕೌತುಕ ವಿಷಯವ', 'ಅವರಿಗೆ ತಿಳಿಸುವೆನು'],
          },
          {
            stanzaNumber: 5,
            lines: ['ತೋಟದಿ ಬೆಳೆದಿಹ ಬಗೆ ಬಗೆ ಹಣ್ಣಿನ', 'ಸವಿಯನು ಸವಿಯುವೆನು'],
          },
          {
            stanzaNumber: 6,
            lines: ['ಹಚ್ಚನೆ ಹಸುರಿನ ಸುಂದರ ಸೃಷ್ಟಿಯ', 'ಸೊಬಗನು ಕಾಣುವೆನು!'],
          },
        ],
      },
    ],
  },
  {
    keywords: ['ಚಂದಿರನೇತಕೆ', 'chandiranetake'],
    subjectHint: 'kn',
    poems: [
      {
        id: 'poem-kan-chandiranetake',
        titleEn: 'Chandiranetake Oduvanamma (Why Does the Moon Run?)',
        titleKn: 'ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ?',
        poetName: 'N.R. Hiremath',
        poetNameKn: 'ನೀ.ರೇ. ಹಿರೇಮಠ',
        language: 'kn',
        isMainLessonPoem: true,
        sourcePageRange: 'ಪುಟ 3–5',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ ಮೋಡಕೆ ಹೆದರಿಹನೇ',
              'ಬೆಳ್ಳಿಯ ಮೋಡದ ಅಲೆಗಳ ಕಂಡು ಚಂದಿರ ಬೆದರಿಹನೇ',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'ಹಿಂಜಿದ ಅರಳೆಯು ಗಾಳಿಗೆ ಹಾರಿ ಮೋಡಗಳಾಗಿಹವೇ',
              'ಅರಳೆಯು ಮುತ್ತಿ ಮೈಯನು ಸುತ್ತಿ ಚಂದ್ರನ ಬಿಗಿಯುವವೇ?',
            ],
          },
          {
            stanzaNumber: 3,
            lines: [
              'ಮಂಜಿನ ಗಡ್ಡೆಯ ಮೋಡವು ಕರಗಲು ಚಂದಿರ ನಗುತಿಹನು',
              'ಕರಗಿದ ಮೋಡದ ಸೆರೆಯನು ಹರಿಯುತ ಬಾನಲಿ ತೇಲುವನು',
            ],
          },
          {
            stanzaNumber: 4,
            lines: [
              'ಚಂದಿರನೆನ್ನಯ ಗೆಳೆಯನು ಅಮ್ಮಾ ನನ್ನೊಡನಾಡುವನು',
              'ನಾನೂ ಓಡಲು ತಾನೂ ಓಡುವ ಚೆನ್ನಿಗ ಚಂದಿರನು',
            ],
          },
          {
            stanzaNumber: 5,
            lines: [
              'ಬಾ ಬಾ ಚಂದಿರ ಬೆಳ್ಳಿಯ ಚಂದಿರ ನಮ್ಮಯ ಮನೆಗೀಗ',
              'ನಿನ್ನಯ ಬೆಳಕನು ಎಲ್ಲೆಡೆ ಚೆಲ್ಲಿ ಮನವನು ಬೆಳಗೀಗ.',
            ],
          },
        ],
      },
    ],
  },
  {
    keywords: ['ಮೊಲದ ಮರಿ', 'molada-mari', 'molada mari'],
    subjectHint: 'kn',
    poems: [
      {
        id: 'poem-kan-molada-mari',
        titleEn: 'Molada Mari (Little Baby Rabbit)',
        titleKn: 'ಮೊಲದ ಮರಿ',
        poetName: 'Kemmuru Doddanna Shetty',
        poetNameKn: 'ಕೆಮ್ಮೂರು ದೊಡ್ಡಣ್ಣ ಶೆಟ್ಟಿ',
        language: 'kn',
        isMainLessonPoem: true,
        sourcePageRange: 'ಪುಟ 55–56',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'ಮೊಲದ ಮರಿ ಮೊಲದ ಮರಿ',
              'ಆಡ ಬಾರೆ',
              'ಚುಪುಕೆ ಚುಪುಕೆ ಚುಪುಕೆ ಚುಪುಕೆ',
              'ನೆಗೆದು ಬಾರೆ',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'ಪೊದರಿನಿಂದ ಪೊದರ ಬಳಿಗೆ',
              'ನಿನ್ನ ಆಟ',
              'ಗಿಡದ ಚಿಗುರು ನಿತ್ಯ ನಿನಗೆ',
              'ಸೊಗಸಿನೂಟ',
            ],
          },
          {
            stanzaNumber: 3,
            lines: [
              'ಗಿಡ್ಡ ಬಾಲ ದೊಡ್ಡ ಕಿವಿಯು',
              'ನಿನಗೆ ಚಂದ',
              'ಎದ್ದು ಎನ್ನ ಬಳಿಗೆ ಬಂದು',
              'ಆಡೊ ಕಂದಾ',
            ],
          },
          {
            stanzaNumber: 4,
            lines: [
              'ಮುದ್ದು ಮುದ್ದು ಮಾತುಗಳನ್ನು',
              'ನಿನಗೆ ಕಲಿಸುವೇ',
              'ಮುದ್ದು ಮಾಡಿ ಪ್ರೀತಿಯಿಂದ',
              'ನಿನ್ನ ಸಲಹುವೇ.',
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CLASS 1 ENGLISH (MRIDANG) — EXACT TEXTBOOK POEMS ONLY
  // =========================================================================
  {
    keywords: ['two little hands', 'two-little-hands', 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-two-little-hands',
        titleEn: 'Two Little Hands (Full Poem)',
        titleKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು',
        language: 'en',
        isMainLessonPoem: true,
        sourcePageRange: 'Pages 1–2',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Two little hands go clap, clap, clap,',
              'Two little legs go tap, tap, tap.',
              'Two little eyes are open wide,',
              'One little head goes side to side.',
            ],
            meaningHintKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು ಚಪ್ಪಾಳೆ ತಟ್ಟುತ್ತವೆ, ಕಾಲುಗಳು ಟಪ್-ಟಪ್ ನಡೆಯುತ್ತವೆ, ಕಣ್ಣುಗಳು ಅಗಲವಾಗಿ ತೆರೆದಿವೆ, ತಲೆ ಅಕ್ಕಪಕ್ಕಕ್ಕೆ ತಿರುಗುತ್ತದೆ.',
          },
          {
            stanzaNumber: 2,
            lines: [
              'Two little eyes to look around,',
              'Two little ears to hear any sound.',
              'One little nose to smell and breathe,',
              'One little mouth that likes to eat.',
            ],
            meaningHintKn: 'ಸುತ್ತಲೂ ನೋಡಲು ಎರಡು ಕಣ್ಣುಗಳು, ಶಬ್ದ ಕೇಳಲು ಎರಡು ಕಿವಿಗಳು, ವಾಸನೆ ನೋಡಲು ಮತ್ತು ಉಸಿರಾಡಲು ಒಂದು ಮೂಗು, ತಿನ್ನಲು ಒಂದು ಬಾಯಿ!',
          },
          {
            stanzaNumber: 3,
            lines: [
              'Hands to clap, legs to walk,',
              'Nose to smell, mouth to talk.',
              'Head to move, eyes to see,',
              'I have a little body that belongs to me.',
            ],
            meaningHintKn: 'ಚಪ್ಪಾಳೆಗೆ ಕೈ, ನಡೆಯಲು ಕಾಲು, ವಾಸನೆಗೆ ಮೂಗು, ಮಾತನಾಡಲು ಬಾಯಿ — ನನ್ನದೇ ಆದ ಸುಂದರ ಪುಟ್ಟ ದೇಹ ನನಗಿದೆ.',
          },
        ],
      },
    ],
  },
  {
    keywords: ['greetings', 'ಶುಭಾಶಯಗಳು'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-hop-a-little',
        titleEn: 'Hop a Little',
        titleKn: 'ಹಾಪ್ ಎ ಲಿಟಲ್ (ಚಟುವಟಿಕೆ ಪದ್ಯ)',
        language: 'en',
        isMainLessonPoem: false,
        sourcePageRange: 'Let us sing · Page 20',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Hop a little, jump a little,',
              'One, two, three.',
              'Stamp a little, skip a little,',
              'Tap one knee.',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'Dance a little, twist a little,',
              'Shake your hand.',
              'Yawn a little, sleep a little,',
              'In your bed.',
            ],
          },
        ],
      },
      {
        id: 'poem-en-my-family',
        titleEn: 'My Family',
        titleKn: 'ನನ್ನ ಕುಟುಂಬದ ಪದ್ಯ',
        language: 'en',
        isMainLessonPoem: false,
        sourcePageRange: 'Let us sing · Page 36',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Mother, mother,',
              'Will you play with me?',
              'Yes, I shall, yes, I shall,',
              'We are a family!',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'Father, father,',
              'Will you eat with me?',
              'Yes, I shall, yes, I shall,',
              'We are a family!',
            ],
          },
          {
            stanzaNumber: 3,
            lines: [
              'Brother, sister,',
              'Will you dance with me?',
              'Yes, I shall, yes, I shall,',
              'We are a family!',
            ],
          },
          {
            stanzaNumber: 4,
            lines: [
              'Grandmother, grandmother,',
              'Will you sing with me?',
              'Yes, I shall, yes, I shall,',
              'We are a family!',
            ],
          },
          {
            stanzaNumber: 5,
            lines: [
              'Grandfather, grandfather,',
              'Will you read with me?',
              'Yes, I shall, yes, I shall,',
              'We are a family!',
            ],
          },
        ],
      },
    ],
  },
  {
    keywords: ['picture time', 'picture-time', 'ಚಿತ್ರದ ಸಮಯ'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-fun-with-numbers',
        titleEn: 'Fun with Numbers (Fish Song)',
        titleKn: 'ಸಂಖ್ಯೆಗಳೊಂದಿಗೆ ಮೋಜು (ಮೀನಿನ ಹಾಡು)',
        language: 'en',
        isMainLessonPoem: false,
        sourcePageRange: 'Page 48 · Let us sing',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'One, two, three, four, five,',
              'Once I caught a fish alive,',
              'Six, seven, eight, nine, ten,',
              'Then I let it go again.',
            ],
          },
        ],
      },
      {
        id: 'poem-en-five-little-monkeys',
        titleEn: 'Five Little Monkeys (Full Poem)',
        titleKn: 'ಐದು ಪುಟ್ಟ ಕೋತಿಗಳು',
        language: 'en',
        isMainLessonPoem: true,
        sourcePageRange: 'Picture Time',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Five little monkeys jumping on a tree,',
              'One fell down and bumped his knee.',
              'Ah! Ah! Ah!',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'Four little monkeys jumping on a tree,',
              'One fell down and bumped his knee.',
              'Ah! Ah! Ah!',
            ],
          },
          {
            stanzaNumber: 3,
            lines: [
              'Three little monkeys jumping on a tree,',
              'One fell down and bumped his knee.',
              'Ah! Ah! Ah!',
            ],
          },
          {
            stanzaNumber: 4,
            lines: [
              'Two little monkeys jumping on a tree,',
              'One fell down and bumped his knee.',
              'Ah! Ah! Ah!',
            ],
          },
          {
            stanzaNumber: 5,
            lines: [
              'One little monkey jumping on a tree,',
              'One fell down and bumped his knee.',
              'Ah! Ah! Ah!',
              'Now, no more monkeys jumping on a tree,',
              'Each of them is holding his knee!',
            ],
          },
        ],
      },
    ],
  },
  {
    keywords: ['a farm', 'a-farm', 'ಒಂದು ಫಾರ್ಮ್'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-a-farm',
        titleEn: 'A Farm (Full Poem)',
        titleKn: 'ನನ್ನ ಪ್ರೀತಿಯ ಅಜ್ಜನ ತೋಟ (E-I-E-I-O)',
        language: 'en',
        isMainLessonPoem: true,
        sourcePageRange: 'A Farm',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'My dear grandpa had a farm.',
              'E-I-E-I-O.',
              'And on that farm, He had a cow.',
              'E-I-E-I-O.',
              'With a moo-moo here,',
              'And a moo-moo there.',
              'Here a moo, there a moo,',
              'Everywhere a moo-moo.',
              'My dear grandpa had a farm.',
              'E-I-E-I-O.',
            ],
          },
          {
            stanzaNumber: 2,
            lines: [
              'My dear grandpa had a farm.',
              'E-I-E-I-O.',
              'And on that farm, He had a hen.',
              'E-I-E-I-O.',
              'With a cluck-cluck here,',
              'And a cluck-cluck there.',
              'Here a cluck, there a cluck,',
              'Everywhere a cluck-cluck.',
              'My dear grandpa had a farm.',
              'E-I-E-I-O.',
            ],
          },
        ],
      },
    ],
  },
  {
    keywords: ['fun with pictures', 'fun-with-pictures', 'fruits for all', 'ಚಿತ್ರಗಳೊಂದಿಗೆ ಮೋಜು'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-fruits-for-all',
        titleEn: 'Fruits for All (Full Poem)',
        titleKn: 'ಎಲ್ಲರಿಗೂ ಹಣ್ಣುಗಳು',
        language: 'en',
        isMainLessonPoem: true,
        sourcePageRange: 'Fun with Pictures',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Five yellow mangoes hanging on the tree,',
              'One for the traveller who rests under the tree.',
              'One for the bird who nests on the tree.',
              'One for the squirrel who runs up the tree.',
              'One for the rabbit who lives under the tree.',
              'One for you to share with me.',
            ],
            meaningHintKn: 'ಮರದಲ್ಲಿ ತೂಗಾಡುತ್ತಿರುವ ಐದು ಹಳದಿ ಮಾವಿನ ಹಣ್ಣುಗಳು — ಪ್ರವಾಸಿಗ, ಹಕ್ಕಿ, ಅಳಿಲು, ಮೊಲ ಮತ್ತು ನಾವೆಲ್ಲರೂ ಹಂಚಿಕೊಂಡು ತಿನ್ನಲು!',
          },
          {
            stanzaNumber: 2,
            lines: [
              'Five red apples hanging on the tree,',
              'One for the traveller who rests under the tree.',
              'One for the bird who nests on the tree.',
              'One for the squirrel who runs up the tree.',
              'One less for the rabbit who lives under the tree.',
              'One for you to share with me.',
            ],
            meaningHintKn: 'ಮರದಲ್ಲಿ ತೂಗಾಡುತ್ತಿರುವ ಐದು ಕೆಂಪು ಸೇಬಿನ ಹಣ್ಣುಗಳು — ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಹಂಚಿಕೊಳ್ಳುವ ಪ್ರೀತಿಯ ಪದ್ಯ!',
          },
        ],
      },
    ],
  },
  {
    keywords: ['four seasons', 'the-four-seasons', 'ನಾಲ್ಕು ಋತುಗಳು'],
    subjectHint: 'en',
    poems: [
      {
        id: 'poem-en-four-seasons',
        titleEn: 'The Four Seasons (Full Poem)',
        titleKn: 'ನಾಲ್ಕು ಋತುಗಳು',
        language: 'en',
        isMainLessonPoem: true,
        sourcePageRange: 'The Four Seasons',
        stanzas: [
          {
            stanzaNumber: 1,
            lines: [
              'Spring is a time,',
              'When children play.',
              'Flowers bloom,',
              'Every day.',
            ],
            meaningHintKn: 'ವಸಂತ ಋತುವಿನಲ್ಲಿ ಮಕ್ಕಳು ಆಟವಾಡುತ್ತಾರೆ, ಪ್ರತಿದಿನ ಹೂವುಗಳು ಅರಳುತ್ತವೆ.',
          },
          {
            stanzaNumber: 2,
            lines: [
              'Summer is hot.',
              'To stay cool,',
              'Everyone wants a',
              'Dip in the pool.',
            ],
            meaningHintKn: 'ಬೇಸಿಗೆ ಬಿಸಿ ಇರುತ್ತದೆ! ತಂಪಾಗಿರಲು ಎಲ್ಲರೂ ಕೊಳದಲ್ಲಿ ಈಜಲು ಬಯಸುತ್ತಾರೆ.',
          },
          {
            stanzaNumber: 3,
            lines: [
              'Monsoon clouds',
              'Are filled with rain,',
              'Make you feel',
              'Cool again.',
            ],
            meaningHintKn: 'ಮಳೆಗಾಲದ ಮೋಡಗಳು ಮಳೆಯಿಂದ ತುಂಬಿ ಮತ್ತೆ ತಂಪು ಅನುಭವ ನೀಡುತ್ತವೆ.',
          },
          {
            stanzaNumber: 4,
            lines: [
              'Winter is cold.',
              'On sunny days,',
              'People enjoy the',
              'Sun’s rays.',
            ],
            meaningHintKn: 'ಚಳಿಗಾಲ ತಂಪಾಗಿರುತ್ತದೆ. ಬಿಸಿಲಿನ ದಿನಗಳಲ್ಲಿ ಜನರು ಸೂರ್ಯನ ಕಿರಣಗಳನ್ನು ಆನಂದಿಸುತ್ತಾರೆ.',
          },
        ],
      },
    ],
  },
];

/**
 * Resolves full, un-truncated poems and rhymes for any language lesson in the Student Learning Hub.
 * Matches curated textbook poems first, and automatically stitches stanza scenes for
 * any teacher-created or AI-generated poem lesson across any class.
 */
export function resolveLessonPoems(pkg: LessonLearningPackage): FullPoemEntry[] {
  if (pkg.pedagogyProfile?.pedagogyType !== 'language') {
    return [];
  }

  const titlePool = `${pkg.lessonId} ${pkg.sourceDocumentId || ''} ${pkg.titleEn} ${pkg.titleKn || ''}`.toLowerCase();
  for (const rule of CURATED_POEM_CATALOG) {
    if (rule.keywords.some((kw) => titlePool.includes(kw.toLowerCase()))) {
      return rule.poems;
    }
  }

  // Dynamic fallback for any other language poem lesson (or lesson containing stanza scenes)
  const stanzaScenes = pkg.scenes.filter((s) => s.sceneKind === 'stanza');
  const sourceScenes =
    stanzaScenes.length > 0
      ? stanzaScenes
      : pkg.lessonFormat === 'poem'
        ? pkg.scenes.filter((s) => (s.originalSourceText || '').trim().length > 0)
        : [];

  if (sourceScenes.length === 0) {
    return [];
  }

  const sampleText = sourceScenes.map((s) => s.originalSourceText).join('\n');
  const isKannadaPoem = /[\u0C80-\u0CFF]/.test(sampleText);

  const stanzas: PoemStanza[] = [];
  let stanzaCounter = 1;
  for (const sc of sourceScenes) {
    const rawBlocks = sc.originalSourceText
      .split(/\n{2,}/)
      .map((block) =>
        block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      )
      .filter((lines) => lines.length > 0);

    for (const lines of rawBlocks) {
      stanzas.push({
        stanzaNumber: stanzaCounter++,
        lines,
        meaningHint: !isKannadaPoem ? sc.simpleExplanation : undefined,
        meaningHintKn: isKannadaPoem ? sc.simpleExplanation : sc.kannadaSupport,
      });
    }
  }

  if (stanzas.length === 0) {
    return [];
  }

  return [
    {
      id: `poem-dynamic-${pkg.lessonId}`,
      titleEn: pkg.titleEn,
      titleKn: pkg.titleKn,
      poetName: pkg.poetInfo?.poetName,
      poetNameKn: pkg.poetInfo?.poetNameKn,
      language: isKannadaPoem ? 'kn' : 'en',
      isMainLessonPoem: true,
      stanzas,
    },
  ];
}
