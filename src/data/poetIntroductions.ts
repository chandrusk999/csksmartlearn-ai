import type { LessonLearningPackage, PoetIntroductionInfo } from '../types/step4';

interface VerifiedPoetRule {
  keywords: string[];
  info: PoetIntroductionInfo;
}

/**
 * Verified poet metadata grounded in the Karnataka Class 1 'Savi Kannada' textbook
 * attributions and established literary facts. Biographical fields not verified in
 * textbook or authoritative records are intentionally omitted and honestly noted.
 */
const VERIFIED_POET_CATALOG: VerifiedPoetRule[] = [
  {
    keywords: ['ವಂದನೆ', 'vandane'],
    info: {
      poetName: 'L.K. Kambara',
      poetNameKn: 'ಎಲ್.ಕೆ. ಕಂಬಾರ',
      literaryContribution:
        'Author of the devotional and gratitude-themed Kannada children’s poem “Vandane” included in the Karnataka Class 1 Savi Kannada textbook.',
      literaryContributionKn:
        'ಕರ್ನಾಟಕ ೧ನೇ ತರಗತಿಯ ಸವಿ ಕನ್ನಡ ಪಠ್ಯಪುಸ್ತಕದ ಮೊದಲ ಪದ್ಯವಾದ “ವಂದನೆ”ಯನ್ನು ರಚಿಸಿದ ಕವಿ.',
      importantWorks: ['Vandane (Included in Class 1 Savi Kannada)'],
      importantWorksKn: ['ವಂದನೆ (೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಪಠ್ಯಪುಸ್ತಕ ಪದ್ಯ)'],
      connectionWithPoem:
        'Through simple rhythmic lines, L.K. Kambara teaches young children to greet and thank everyone who helps us every day — parents, teachers, farmers, doctors, and soldiers.',
      connectionWithPoemKn:
        'ಪ್ರತಿದಿನ ನಮಗೆ ನೆರವಾಗುವ ತಂದೆ-ತಾಯಿ, ಗುರುಗಳು, ರೈತರು, ವೈದ್ಯರು ಮತ್ತು ಯೋಧರಿಗೆ ಪ್ರೀತಿಯಿಂದ ನಮಸ್ಕರಿಸುವ ಮತ್ತು ಕೃತಜ್ಞತೆ ಸಲ್ಲಿಸುವ ಒಳ್ಳೆಯ ಗುಣವನ್ನು ಕವಿ ಎಲ್.ಕೆ. ಕಂಬಾರರು ಈ ಪುಟ್ಟ ಪದ್ಯದ ಮೂಲಕ ಮಕ್ಕಳಿಗೆ ಕಲಿಸಿದ್ದಾರೆ.',
      availabilityNote:
        'Detailed life history, childhood, education, awards, and a portrait photograph are not available in the textbook or verified teacher records.',
      availabilityNoteKn:
        'ಕವಿಯ ಜನನ, ಬಾಲ್ಯ, ವಿದ್ಯಾಭ್ಯಾಸ, ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಭಾವಚಿತ್ರದ ವಿವರಗಳು ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
      sourceAttribution: 'Karnataka Class 1 Savi Kannada Part 1 (Page 1)',
    },
  },
  {
    keywords: ['ಊಟದ ಆಟ', 'ootada-aata', 'ootada aata'],
    info: {
      poetName: 'G.P. Rajarathnam',
      poetNameKn: 'ಜಿ.ಪಿ. ರಾಜರತ್ನಂ',
      lifePeriod: '1908 – 1979',
      lifePeriodKn: '೧೯೦೮ – ೧೯೭೯',
      lifeIntroduction:
        'Gundlu Pandita Rajarathnam was one of Karnataka’s most beloved Kannada poets and children’s writers. He spent decades writing joyful, easy-to-sing poems and stories especially for young school children.',
      lifeIntroductionKn:
        'ಗುಂಡ್ಲು ಪಂಡಿತ ರಾಜರತ್ನಂ ಅವರು ಕನ್ನಡದ ಪ್ರಸಿದ್ಧ ಕವಿಗಳು ಮತ್ತು ಮಕ್ಕಳ ಸಾಹಿತ್ಯದ ಪ್ರಮುಖ ಬರಹಗಾರರು. ಪುಟ್ಟ ಮಕ್ಕಳಿಗಾಗಿ ಸರಳ, ಲಯಬದ್ಧ ಮತ್ತು ಸಂತೋಷ ನೀಡುವ ಅನೇಕ ಗೀತೆಗಳನ್ನು ಹಾಗೂ ಕಥೆಗಳನ್ನು ರಚಿಸಿ ಮಕ್ಕಳ ಮನಗೆದ್ದಿದ್ದಾರೆ.',
      childhoodAndEducation:
        'Born into a scholarly family in Bengaluru with roots in Channapatna (Ramanagara district), he studied Kannada and Sanskrit and later taught at Central College, Bengaluru.',
      childhoodAndEducationKn:
        'ಬೆಂಗಳೂರಿನಲ್ಲಿ ಜನಿಸಿದ ಇವರ ಪೂರ್ವಿಕರ ಊರು ಚನ್ನಪಟ್ಟಣ (ರಾಮನಗರ ಜಿಲ್ಲೆ). ಕನ್ನಡ ಮತ್ತು ಸಂಸ್ಕೃತ ಭಾಷೆಗಳಲ್ಲಿ ಉನ್ನತ ವಿದ್ಯಾಭ್ಯಾಸ ಮುಗಿಸಿ, ಬೆಂಗಳೂರಿನ ಸೆಂಟ್ರಲ್ ಕಾಲೇಜಿನಲ್ಲಿ ಪ್ರಾಧ್ಯಾಪಕರಾಗಿ ಸೇವೆ ಸಲ್ಲಿಸಿದರು.',
      literaryContribution:
        'Pioneered joyful modern Kannada children’s poetry and colloquial lyrics. His verses use everyday spoken rhythm, numbers, and playful rhymes so children love singing them aloud.',
      literaryContributionKn:
        'ಕನ್ನಡದಲ್ಲಿ ಮಕ್ಕಳ ಸಾಹಿತ್ಯಕ್ಕೆ ಹೊಸ ಜೀವ ತುಂಬಿದ ಪ್ರಮುಖ ಕವಿ. ದಿನನಿತ್ಯದ ಆಡುಮಾತಿನ ಲಯ, ಎಣಿಕೆ ಮತ್ತು ಸುಲಭ ಪ್ರಾಸಗಳನ್ನು ಬಳಸಿ ಮಕ್ಕಳು ಆಡುತ್ತಾ ಹಾಡುವಂತೆ ಕವಿತೆಗಳನ್ನು ಬರೆದಿದ್ದಾರೆ.',
      importantWorks: [
        'Tutturi (Children’s Songs)',
        'Nayi Mari (Children’s Poem)',
        'Ootada Aata (Class 1 Savi Kannada)',
        'Ratnana Padagalu',
      ],
      importantWorksKn: [
        'ತುತ್ತೂರಿ (ಮಕ್ಕಳ ಗೀತೆ)',
        'ನಾಯಿ ಮರಿ (ಮಕ್ಕಳ ಪದ್ಯ)',
        'ಊಟದ ಆಟ (೧ನೇ ತರಗತಿ ಪದ್ಯ)',
        'ರತ್ನನ ಪದಗಳು',
      ],
      achievementsAndFacts: [
        'President of the 50th Akhil Bharata Kannada Sahitya Sammelana held in Delhi (1978).',
        'Known affectionately across Karnataka as a champion of cheerful children’s songs like “Bannada Tagadina Tutturi”.',
      ],
      achievementsAndFactsKn: [
        '೧೯೭೮ರಲ್ಲಿ ದೆಹಲಿಯಲ್ಲಿ ನಡೆದ ೫೦ನೇ ಅಖಿಲ ಭಾರತ ಕನ್ನಡ ಸಾಹಿತ್ಯ ಸಮ್ಮೇಳನದ ಅಧ್ಯಕ್ಷರಾಗಿದ್ದರು.',
        '“ಬಣ್ಣದ ತಗಡಿನ ತುತ್ತೂರಿ” ಮತ್ತು “ನಾಯಿ ಮರಿ”ಯಂತಹ ಹಾಡುಗಳ ಮೂಲಕ ಮನೆಮನೆಯಲ್ಲೂ ಜನಪ್ರಿಯರಾಗಿದ್ದಾರೆ.',
      ],
      connectionWithPoem:
        'In “Ootada Aata”, G.P. Rajarathnam turns counting from 1 to 10 into a joyful dining-time game! Every number rhymes with yummy traditional snacks and fruits, helping Class 1 students learn numbers happily.',
      connectionWithPoemKn:
        '“ಊಟದ ಆಟ” ಪದ್ಯದಲ್ಲಿ ಜಿ.ಪಿ. ರಾಜರತ್ನಂ ಅವರು ೧ ರಿಂದ ೧೦ ರವರೆಗಿನ ಅಂಕಿಗಳನ್ನು ರುಚಿಕರವಾದ ಹಣ್ಣು ಮತ್ತು ತಿಂಡಿಗಳ ಹೆಸರುಗಳೊಂದಿಗೆ ಪ್ರಾಸಬದ್ಧವಾಗಿ ಸೇರಿಸಿ, ಮಕ್ಕಳಿಗೆ ಆಟದೊಂದಿಗೆ ಎಣಿಕೆ ಕಲಿಸಿದ್ದಾರೆ.',
      availabilityNote:
        'Portrait photograph is not stored inside the Class 1 textbook PDF.',
      availabilityNoteKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಪಿಡಿಎಫ್‌ನಲ್ಲಿ ಕವಿಯ ಭಾವಚಿತ್ರ ಲಭ್ಯವಿಲ್ಲ.',
      sourceAttribution: 'Karnataka Class 1 Savi Kannada Part 1 & Verified Literary Records',
    },
  },
  {
    keywords: ['ಬೇಸಿಗೆ ರಜೆಯಲಿ', 'besige-rajeyali', 'besige rajeyali'],
    info: {
      poetName: 'Vidyasagara Kukkunda',
      poetNameKn: 'ವಿದ್ಯಾಸಾಗರ ಕುಕ್ಕುಂದಾ',
      literaryContribution:
        'Poet credited in the Karnataka Class 1 Savi Kannada textbook for writing the cheerful holiday poem “Besige Rajeyali”.',
      literaryContributionKn:
        'ಕರ್ನಾಟಕ ೧ನೇ ತರಗತಿಯ ಸವಿ ಕನ್ನಡ ಪಠ್ಯಪುಸ್ತಕದಲ್ಲಿರುವ “ಬೇಸಿಗೆ ರಜೆಯಲಿ” ಪದ್ಯವನ್ನು ಬರೆದ ಕವಿ.',
      importantWorks: ['Besige Rajeyali (Class 1 Savi Kannada Part 1)'],
      importantWorksKn: ['ಬೇಸಿಗೆ ರಜೆಯಲಿ (೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಪದ್ಯ)'],
      connectionWithPoem:
        'Vidyasagara Kukkunda captures the excitement of visiting grandparents’ village during summer holidays — playing under leafy trees, eating sweet mangoes, and enjoying cool evening breezes.',
      connectionWithPoemKn:
        'ಬೇಸಿಗೆ ರಜೆಯಲ್ಲಿ ಅಜ್ಜನ ಊರಿಗೆ ಹೋಗಿ, ಮರದ ನೆರಳಿನಲ್ಲಿ ಆಟವಾಡಿ, ಸಿಹಿ ಮಾವಿನ ಹಣ್ಣು ತಿಂದು, ಕುಟುಂಬದವರೊಂದಿಗೆ ಕಳೆಯುವ ಮಕ್ಕಳ ಸಂಭ್ರಮವನ್ನು ಕವಿ ವಿದ್ಯಾಸಾಗರ ಕುಕ್ಕುಂದಾ ಅವರು ಸೊಗಸಾಗಿ ವರ್ಣಿಸಿದ್ದಾರೆ.',
      availabilityNote:
        'Detailed childhood history, education, other books, awards, and a portrait photograph are not available in the textbook or verified teacher records.',
      availabilityNoteKn:
        'ಕವಿಯ ಬಾಲ್ಯ, ವಿದ್ಯಾಭ್ಯಾಸ, ಇತರ ಕೃತಿಗಳು, ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಭಾವಚಿತ್ರದ ವಿವರಗಳು ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
      sourceAttribution: 'Karnataka Class 1 Savi Kannada Part 1',
    },
  },
  {
    keywords: ['ಚಂದಿರನೇತಕೆ', 'chandiranetake'],
    info: {
      poetName: 'N.R. Hiremath',
      poetNameKn: 'ನೀ.ರೇ. ಹಿರೇಮಠ',
      literaryContribution:
        'Author of the imaginative children’s poem “Chandiranetake Oduvanamma” featured in Karnataka Class 1 Savi Kannada Part 2.',
      literaryContributionKn:
        'ಕರ್ನಾಟಕ ೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಭಾಗ-೨ ಪಠ್ಯಪುಸ್ತಕದಲ್ಲಿರುವ “ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ” ಪದ್ಯದ ರಚಯಿತರು.',
      importantWorks: ['Chandiranetake Oduvanamma (Class 1 Savi Kannada Part 2)'],
      importantWorksKn: ['ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ (೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಪದ್ಯ)'],
      connectionWithPoem:
        'In this poem, N.R. Hiremath voices a curious child asking their mother why the bright moon seems to run across the clouds at night, celebrating wonder and imagination.',
      connectionWithPoemKn:
        'ರಾತ್ರಿ ಆಕಾಶದಲ್ಲಿ ಮೋಡಗಳ ನಡುವೆ ಚಂದಿರ ಯಾಕೆ ಓಡುತ್ತಾನೆ ಎಂದು ಪುಟ್ಟ ಮಗು ಅಮ್ಮನನ್ನು ಕುತೂಹಲದಿಂದ ಕೇಳುವ ಸುಂದರ ಕಲ್ಪನೆಯನ್ನು ಕವಿ ನೀ.ರೇ. ಹಿರೇಮಠ ಅವರು ಈ ಪದ್ಯದಲ್ಲಿ ಚಿತ್ರಿಸಿದ್ದಾರೆ.',
      availabilityNote:
        'Detailed life history, childhood, education, awards, and a portrait photograph are not available in the textbook or verified teacher records.',
      availabilityNoteKn:
        'ಕವಿಯ ಜೀವನ ಚರಿತ್ರೆ, ಬಾಲ್ಯ, ವಿದ್ಯಾಭ್ಯಾಸ, ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಭಾವಚಿತ್ರದ ವಿವರಗಳು ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
      sourceAttribution: 'Karnataka Class 1 Savi Kannada Part 2',
    },
  },
  {
    keywords: ['ಮೊಲದ ಮರಿ', 'molada-mari', 'molada mari'],
    info: {
      poetName: 'Kemmuru Doddanna Shetty',
      poetNameKn: 'ಕೆಮ್ಮೂರು ದೊಡ್ಡಣ್ಣ ಶೆಟ್ಟಿ',
      literaryContribution:
        'Author of the affectionate animal poem “Molada Mari” featured in the Karnataka Class 1 Savi Kannada Part 2 textbook.',
      literaryContributionKn:
        'ಕರ್ನಾಟಕ ೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಭಾಗ-೨ ಪಠ್ಯಪುಸ್ತಕದ “ಮೊಲದ ಮರಿ” ಪದ್ಯದ ಕವಿ.',
      importantWorks: ['Molada Mari (Class 1 Savi Kannada Part 2)'],
      importantWorksKn: ['ಮೊಲದ ಮರಿ (೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಪದ್ಯ)'],
      connectionWithPoem:
        'Kemmuru Doddanna Shetty portrays a child playfully calling out to a cute baby rabbit hopping between bushes with short tail and long ears, teaching kindness and love toward animals.',
      connectionWithPoemKn:
        'ಪೊದರಿನಿಂದ ಪೊದರಿಗೆ ಚುಪುಕೆ ಚುಪುಕೆ ನೆಗೆಯುವ ಗಿಡ್ಡ ಬಾಲದ ಮತ್ತು ದೊಡ್ಡ ಕಿವಿಯ ಪುಟ್ಟ ಮೊಲದ ಮರಿಯನ್ನು ಪ್ರೀತಿಯಿಂದ ಆಟಕ್ಕೆ ಕರೆಯುವ ಮಗುವಿನ ಭಾವನೆಯನ್ನು ಕವಿ ಕೆಮ್ಮೂರು ದೊಡ್ಡಣ್ಣ ಶೆಟ್ಟಿ ಅವರು ಕಟ್ಟಿಕೊಟ್ಟಿದ್ದಾರೆ.',
      availabilityNote:
        'Detailed childhood, education, other works, awards, and a portrait photograph are not available in the textbook or verified teacher records.',
      availabilityNoteKn:
        'ಕವಿಯ ಬಾಲ್ಯ, ವಿದ್ಯಾಭ್ಯಾಸ, ಇತರ ಕೃತಿಗಳು, ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಭಾವಚಿತ್ರದ ವಿವರಗಳು ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
      sourceAttribution: 'Karnataka Class 1 Savi Kannada Part 2 (Pages 55–57)',
    },
  },
];

function extractPoetNameFromText(pkg: LessonLearningPackage): string | null {
  const haystack = [
    pkg.scenes[0]?.originalSourceText || '',
    pkg.scenes[0]?.introduction || '',
    pkg.scenes[0]?.teacherAddedNote || '',
    ...pkg.scenes.map((s) => s.kannadaSupport || ''),
  ].join('\n');

  const knMatch = haystack.match(/(?:ಕವಿ|ರಚನೆ)\s*[:\-–]\s*([^\n।|]{2,60})/);
  if (knMatch?.[1]) return knMatch[1].trim();

  const enMatch = haystack.match(/(?:Poet|Written by|Poem by)\s*[:\-–]?\s*([A-Za-z][A-Za-z.\s]{1,50})/i);
  if (enMatch?.[1]) return enMatch[1].trim();

  return null;
}

/**
 * Resolves Poet Introduction metadata STRICTLY for language poem lessons that have
 * identifiable poet attribution. Returns null when no verified poet is identified
 * (so generic nursery rhymes without named poets do NOT display a Poet tab).
 */
export function resolveLessonPoetInfo(
  pkg: LessonLearningPackage
): PoetIntroductionInfo | null {
  if (pkg.pedagogyProfile?.pedagogyType !== 'language') return null;
  if (pkg.lessonFormat !== 'poem') return null;

  if (pkg.poetInfo && (pkg.poetInfo.poetName || pkg.poetInfo.poetNameKn)) {
    return pkg.poetInfo;
  }

  const titlePool = `${pkg.lessonId} ${pkg.titleEn} ${pkg.titleKn || ''}`.toLowerCase();
  for (const entry of VERIFIED_POET_CATALOG) {
    if (entry.keywords.some((kw) => titlePool.includes(kw.toLowerCase()))) {
      return entry.info;
    }
  }

  const extractedName = extractPoetNameFromText(pkg);
  if (!extractedName) return null;

  return {
    poetName: extractedName,
    poetNameKn: /[\u0C80-\u0CFF]/.test(extractedName) ? extractedName : undefined,
    connectionWithPoem: `This poem (“${pkg.titleEn}”) is attributed to ${extractedName} in the lesson source.`,
    connectionWithPoemKn: `ಈ ಪದ್ಯವನ್ನು (“${pkg.titleKn || pkg.titleEn}”) ಕವಿ ${extractedName} ರಚಿಸಿದ್ದಾರೆ ಎಂದು ಪಠ್ಯದಲ್ಲಿ ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ.`,
    availabilityNote:
      'Additional biographical details (life period, childhood, education, works, and portrait) are not available in the textbook or teacher-verified records.',
    availabilityNoteKn:
      'ಕವಿಯ ಜನನ, ಬಾಲ್ಯ, ವಿದ್ಯಾಭ್ಯಾಸ, ಇತರ ಕೃತಿಗಳು ಮತ್ತು ಭಾವಚಿತ್ರದ ಹೆಚ್ಚಿನ ವಿವರಗಳು ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಶಿಕ್ಷಕರ ದಾಖಲೆಗಳಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
    sourceAttribution: 'Textbook / Teacher-Verified Lesson Source',
  };
}
