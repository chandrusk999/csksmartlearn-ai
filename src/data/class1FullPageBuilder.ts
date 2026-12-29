import type {
  InteractiveGameConfig,
  LbaQuestionItem,
  LessonLearningPackage,
  LessonScene,
  SceneImageAttachment,
  SceneQuestion,
  TextbookExerciseItem,
  VocabularyItem,
} from '../types/step4';
import { CLASS_1_TEXTBOOK_PAGES } from './class1TextbookPages';
import { resolveMatchedEnglishBigBookImage } from './universalBigBookImageMap';

export const MRIDANG_PART1_PDF_URL =
  '/assets/aistudio/1st_Eng_Mridang_Part_-1_2025-26__Mrudang__0f3d6568.pdf';
export const SAVI_KAN_PART1_PDF_URL =
  '/assets/aistudio/1st_Kan_FL_Part-_1_2025-26__savi_Kannada__344734e2.pdf';
export const SAVI_KAN_PART2_PDF_URL =
  '/assets/aistudio/1st_Kan_FL_Part-_2_2025-26__Savi_Kannada__37a1fc7e.pdf';

interface LessonPdfSpec {
  pdfUrl: string;
  pdfOffset: number; // pdfPage - printedPage
  minPdfPage: number;
  maxPdfPage: number;
  bookLabelEn: string;
  bookLabelKn: string;
}

const ENGLISH_PDF_SPECS: Record<string, LessonPdfSpec> = {
  greetings: {
    pdfUrl: MRIDANG_PART1_PDF_URL,
    pdfOffset: 12,
    minPdfPage: 27,
    maxPdfPage: 58,
    bookLabelEn: 'Mridang Part 1',
    bookLabelKn: 'ಮೃದಂಗ ಭಾಗ 1',
  },
  'picture-time': {
    pdfUrl: MRIDANG_PART1_PDF_URL,
    pdfOffset: 12,
    minPdfPage: 59,
    maxPdfPage: 65,
    bookLabelEn: 'Mridang Part 1',
    bookLabelKn: 'ಮೃದಂಗ ಭಾಗ 1',
  },
  'cap-seller-and-the-monkeys': {
    pdfUrl: MRIDANG_PART1_PDF_URL,
    pdfOffset: 12,
    minPdfPage: 66,
    maxPdfPage: 88,
    bookLabelEn: 'Mridang Part 1',
    bookLabelKn: 'ಮೃದಂಗ ಭಾಗ 1',
  },
};

const KANNADA_PART1_KEYS = new Set([
  'vandane',
  'sahakaara',
  'ootada-aata',
  'hoodota',
  'rekhaabhyasa',
  'besige-rajeyali',
  'kothi-alilu',
  'pada-odu-akshara-kali',
]);

const KANNADA_PART2_KEYS = new Set([
  'chandiranetake',
  'gunitaaksharagalu',
  'vivekananda-januma-dina',
  'ottaksharagalu',
  'abbas-hannina-angadi',
  'molada-mari',
  'shankarappana-mane',
  'kai-tholeyabeku',
  'sigadi-yake-onagalilla',
]);

function getPdfSpecForLesson(lessonKey: string, isKannada: boolean): LessonPdfSpec | null {
  if (!isKannada) {
    return ENGLISH_PDF_SPECS[lessonKey] || null;
  }
  if (KANNADA_PART1_KEYS.has(lessonKey)) {
    return {
      pdfUrl: SAVI_KAN_PART1_PDF_URL,
      pdfOffset: 15,
      minPdfPage: 16,
      maxPdfPage: 104,
      bookLabelEn: 'Savi Kannada Part 1',
      bookLabelKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ 1',
    };
  }
  if (KANNADA_PART2_KEYS.has(lessonKey)) {
    return {
      pdfUrl: SAVI_KAN_PART2_PDF_URL,
      pdfOffset: 2,
      minPdfPage: 3,
      maxPdfPage: 72,
      bookLabelEn: 'Savi Kannada Part 2',
      bookLabelKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ 2',
    };
  }
  return null;
}

function isFullPageScanUrl(url?: string): boolean {
  return Boolean(url && url.includes('/textbook_pages/'));
}

function buildBigBookPool(scenes: LessonScene[], coverImageUrl?: string): SceneImageAttachment[] {
  const pool: SceneImageAttachment[] = [];
  const seen = new Set<string>();

  const pushUnique = (att?: SceneImageAttachment) => {
    if (!att) return;
    if (att.pdfUrl || isFullPageScanUrl(att.publicUrl)) return;
    const key = att.publicUrl || att.visualSceneKey || '';
    if (!key || seen.has(key)) return;
    seen.add(key);
    pool.push({
      publicUrl: att.publicUrl,
      visualSceneKey: att.visualSceneKey,
      caption: att.caption,
      label: 'AI_GENERATED_ADAPTATION',
    });
  };

  for (const sc of scenes) {
    pushUnique(sc.image);
    for (const img of sc.images || []) {
      pushUnique(img);
    }
  }
  if (coverImageUrl && !seen.has(coverImageUrl) && !isFullPageScanUrl(coverImageUrl)) {
    pool.push({
      publicUrl: coverImageUrl,
      caption: 'Big Book Illustration',
      label: 'AI_GENERATED_ADAPTATION',
    });
  }
  return pool;
}

function buildFallbackQuestionsForPage(params: {
  lessonKey: string;
  pageNumber: number;
  pageIndex: number;
  isKannada: boolean;
  titleEn: string;
  titleKn: string;
  vocabulary: VocabularyItem[];
  lbaItems: LbaQuestionItem[];
  exercises: TextbookExerciseItem[];
  existingQuestions: SceneQuestion[];
}): SceneQuestion[] {
  const {
    lessonKey,
    pageNumber,
    pageIndex,
    isKannada,
    titleEn,
    titleKn,
    vocabulary,
    lbaItems,
    exercises,
    existingQuestions,
  } = params;

  const out: SceneQuestion[] = [];
  const usedPrompts = new Set<string>();

  // 1. Vocabulary-based check question
  if (vocabulary.length > 0) {
    const v = vocabulary[pageIndex % vocabulary.length];
    const distractors = vocabulary
      .filter((x) => x.word !== v.word)
      .slice(0, 2)
      .map((x) => (isKannada ? x.simpleExplanation || x.meaning : x.meaning));
    const correct = isKannada ? v.simpleExplanation || v.meaning : v.meaning;
    const opts = [correct, ...distractors];
    while (opts.length < 3) {
      opts.push(isKannada ? 'ಇತರೆ ಪದದ ಅರ್ಥ' : 'Something else');
    }
    const prompt = isKannada
      ? `"${v.word}" ಪದದ ಅರ್ಥವೇನು?`
      : `What is the meaning of "${v.word}"?`;
    usedPrompts.add(prompt);
    out.push({
      id: `${lessonKey}-p${pageNumber}-vq1`,
      format: 'multiple_choice',
      prompt,
      promptKn: `"${v.word}" ಪದದ ಅರ್ಥವೇನು?`,
      instructions: isKannada ? 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ.' : 'Tap the correct answer.',
      sourcePage: pageNumber,
      options: opts,
      correctAnswer: correct,
      explanation: isKannada
        ? `"${v.word}" ಎಂದರೆ "${correct}".`
        : `"${v.word}" means "${correct}".`,
      explanationKn: `"${v.word}" ಎಂದರೆ "${correct}".`,
      conceptTag: `page-${pageNumber}`,
    });
  }

  // 2. Re-use a real LBA / exercise / existing scene question anchored to this lesson
  if (existingQuestions.length > 0) {
    const eq = existingQuestions[pageIndex % existingQuestions.length];
    if (eq && !usedPrompts.has(eq.prompt)) {
      usedPrompts.add(eq.prompt);
      out.push({
        ...eq,
        id: `${lessonKey}-p${pageNumber}-rq2`,
        sourcePage: pageNumber,
      });
    }
  } else if (lbaItems.length > 0) {
    const lba = lbaItems[pageIndex % lbaItems.length];
    if (lba?.options && lba.options.length >= 2 && lba.verifiedAnswer) {
      out.push({
        id: `${lessonKey}-p${pageNumber}-lba2`,
        format: 'multiple_choice',
        prompt: lba.originalQuestionText,
        promptKn: lba.originalQuestionText,
        instructions: isKannada ? 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ.' : 'Choose the right answer.',
        sourcePage: pageNumber,
        options: lba.options.slice(0, 4),
        correctAnswer: lba.verifiedAnswer,
        explanation: lba.explanation || '',
        explanationKn: lba.explanationKn || lba.explanation || '',
        conceptTag: `page-${pageNumber}`,
      });
    }
  } else if (exercises.length > 0) {
    const ex = exercises[pageIndex % exercises.length];
    if (ex?.options && ex.options.length >= 2 && ex.correctAnswer) {
      out.push({
        id: `${lessonKey}-p${pageNumber}-ex2`,
        format: 'multiple_choice',
        prompt: ex.originalQuestion,
        promptKn: ex.originalQuestion,
        instructions: isKannada ? 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ.' : 'Choose the right answer.',
        sourcePage: pageNumber,
        options: ex.options.slice(0, 4),
        correctAnswer: ex.correctAnswer,
        explanation: ex.explanation || '',
        explanationKn: ex.explanationKn || ex.explanation || '',
        conceptTag: `page-${pageNumber}`,
      });
    }
  }

  // 3. Simple classroom True/False reflection check
  const tfPrompt = isKannada
    ? `ಈ ಪುಟವು "${titleKn}" ಪಾಠದ ಭಾಗವಾಗಿದೆ. ಇದು ಸರಿಯೇ?`
    : `This page belongs to the lesson "${titleEn}". Is that true?`;
  if (!usedPrompts.has(tfPrompt) && out.length < 3) {
    out.push({
      id: `${lessonKey}-p${pageNumber}-tf3`,
      format: 'true_false',
      prompt: tfPrompt,
      promptKn: `ಈ ಪುಟವು "${titleKn}" ಪಾಠದ ಭಾಗವಾಗಿದೆ. ಇದು ಸರಿಯೇ?`,
      instructions: isKannada ? 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಆರಿಸಿ.' : 'Tap True or False.',
      sourcePage: pageNumber,
      options: isKannada ? ['ಸರಿ', 'ತಪ್ಪು'] : ['True', 'False'],
      correctAnswer: isKannada ? 'ಸರಿ' : 'True',
      explanation: isKannada
        ? `ಹೌದು! ಪುಟ ${pageNumber} "${titleKn}" ಪಾಠದಲ್ಲಿ ಬರುತ್ತದೆ.`
        : `Yes! Page ${pageNumber} is part of "${titleEn}".`,
      explanationKn: `ಹೌದು! ಪುಟ ${pageNumber} "${titleKn}" ಪಾಠದಲ್ಲಿ ಬರುತ್ತದೆ.`,
      conceptTag: `page-${pageNumber}`,
    });
  }

  return out;
}

/**
 * Expands any Class 1 English or Kannada lesson package so EVERY page in the lesson's
 * textbook range appears one by one inside Learn & Read, each paired with:
 * - Authentic uploaded PDF page (where PDF exists, streamed fast via HTTP 206 byte ranges)
 * - Fast pre-rendered /textbook_pages/... JPEG fallback (if available for that page)
 * - Colorful Big Book illustration so BOTH Textbook Page and Big Book are visibly accessible
 * - Teacher explanation, Kannada support, read-aloud tips, and Check Your Understanding questions
 */
export function expandClass1LessonToAllPages(params: {
  lessonKey: string;
  isKannada: boolean;
  sourcePages: number[];
  existingScenes: LessonScene[];
  vocabulary: VocabularyItem[];
  lbaItems: LbaQuestionItem[];
  exercises: TextbookExerciseItem[];
  coverImageUrl?: string;
  titleEn: string;
  titleKn: string;
  lessonFormat: LessonLearningPackage['lessonFormat'];
  interactiveGames?: InteractiveGameConfig[];
}): LessonScene[] {
  const {
    lessonKey,
    isKannada,
    sourcePages,
    existingScenes,
    vocabulary,
    lbaItems,
    exercises,
    coverImageUrl,
    titleEn,
    titleKn,
  } = params;

  // Two Little Hands already has bespoke 14-page authoring (tlh-page-1..14)
  if (lessonKey === 'two-little-hands') {
    return existingScenes;
  }

  const pdfSpec = getPdfSpecForLesson(lessonKey, isKannada);
  const pageAssets = CLASS_1_TEXTBOOK_PAGES[lessonKey] || [];
  const jpegByPdfPage = new Map<number, string>();
  const captionByPdfPage = new Map<number, { en: string; kn: string }>();
  for (const a of pageAssets) {
    jpegByPdfPage.set(a.pdfPageNumber, a.publicUrl);
    captionByPdfPage.set(a.pdfPageNumber, { en: a.caption, kn: a.captionKn });
  }

  const bigBookPool = buildBigBookPool(existingScenes, coverImageUrl);
  const existingQPool = existingScenes.flatMap((s) => s.questions || []);

  // Build ordered unique list of target pages from sourcePages
  const targetPages = Array.from(
    new Set(
      sourcePages
        .filter((p) => Number.isFinite(p) && p > 0)
        .filter((p) => !pdfSpec || (p >= pdfSpec.minPdfPage && p <= pdfSpec.maxPdfPage))
    )
  ).sort((a, b) => a - b);

  if (targetPages.length === 0) {
    return existingScenes;
  }

  // Map existing hand-crafted scenes onto their best matching page slot (avoiding duplicates)
  const sceneByTargetPage = new Map<number, LessonScene>();
  const usedExistingIds = new Set<string>();

  const toTargetPdfOrPrinted = (scPage: number): number => {
    if (!pdfSpec) return scPage;
    if (targetPages.includes(scPage)) return scPage;
    const shifted = scPage + pdfSpec.pdfOffset;
    if (targetPages.includes(shifted)) return shifted;
    // Clamp to nearest valid target page inside range
    return targetPages.reduce((best, p) =>
      Math.abs(p - shifted) < Math.abs(best - shifted) ? p : best
    , targetPages[0]);
  };

  for (const sc of existingScenes) {
    const target = toTargetPdfOrPrinted(sc.sourcePage || targetPages[0]);
    if (!sceneByTargetPage.has(target)) {
      sceneByTargetPage.set(target, sc);
      usedExistingIds.add(sc.id);
    }
  }

  // Assign any remaining hand-crafted scenes to the nearest unoccupied target page
  for (const sc of existingScenes) {
    if (usedExistingIds.has(sc.id)) continue;
    const emptySlot = targetPages.find((p) => !sceneByTargetPage.has(p));
    if (emptySlot !== undefined) {
      sceneByTargetPage.set(emptySlot, sc);
      usedExistingIds.add(sc.id);
    }
  }

  // Construct final sequential page-by-page LessonScene list
  return targetPages.map((rawPage, idx) => {
    const printedPage = pdfSpec ? Math.max(1, rawPage - pdfSpec.pdfOffset) : rawPage;
    const existing = sceneByTargetPage.get(rawPage);
    const jpegFallback = pdfSpec ? jpegByPdfPage.get(rawPage) : undefined;
    const assetCap = pdfSpec ? captionByPdfPage.get(rawPage) : undefined;
    const matchedEnglishBigBook = !isKannada
      ? resolveMatchedEnglishBigBookImage({
          lessonKey,
          printedPage,
          title: existing?.title || assetCap?.en || titleEn,
          text: existing?.originalSourceText || existing?.simpleExplanation || '',
        })
      : null;

    const bigBookSlide: SceneImageAttachment | undefined = matchedEnglishBigBook
      ? {
          publicUrl: matchedEnglishBigBook.publicUrl,
          caption: matchedEnglishBigBook.caption,
          label: 'AI_GENERATED_ADAPTATION',
        }
      : bigBookPool.length > 0
        ? {
            ...bigBookPool[idx % bigBookPool.length],
            caption: isKannada
              ? `ಬಿಗ್ ಬುಕ್ ಚಿತ್ರ — ${titleKn} (ಪುಟ ${printedPage})`
              : `Big Book — ${titleEn} (Page ${printedPage})`,
          }
        : undefined;

    const bookSlide: SceneImageAttachment | undefined = pdfSpec
      ? {
          pdfUrl: pdfSpec.pdfUrl,
          pdfPageNumber: rawPage,
          printedPageNumber: String(printedPage),
          caption: assetCap
            ? isKannada
              ? assetCap.kn
              : assetCap.en
            : isKannada
              ? `${pdfSpec.bookLabelKn} ಪುಟ ${printedPage} — ${titleKn}`
              : `${pdfSpec.bookLabelEn} Page ${printedPage} — ${titleEn}`,
          label: 'ORIGINAL_TEXTBOOK_IMAGE',
        }
      : jpegFallback
        ? {
            pdfPageNumber: rawPage,
            printedPageNumber: String(printedPage),
            publicUrl: jpegFallback,
            caption: isKannada
              ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${printedPage} — ${titleKn}`
              : `Textbook Page ${printedPage} — ${titleEn}`,
            label: 'ORIGINAL_TEXTBOOK_IMAGE',
          }
        : undefined;

    const fallbackJpegSlide: SceneImageAttachment | undefined =
      pdfSpec && jpegFallback
        ? {
            pdfPageNumber: rawPage,
            printedPageNumber: String(printedPage),
            publicUrl: jpegFallback,
            caption: assetCap
              ? isKannada
                ? assetCap.kn
                : assetCap.en
              : isKannada
                ? `${pdfSpec.bookLabelKn} ಪುಟ ${printedPage}`
                : `${pdfSpec.bookLabelEn} Page ${printedPage}`,
            label: 'ORIGINAL_TEXTBOOK_IMAGE',
          }
        : undefined;

    if (existing) {
      // Preserve rich hand-crafted scene content + ensure BOTH Book Page & Big Book are present
      const existingImgs: SceneImageAttachment[] =
        existing.images && existing.images.length > 0
          ? existing.images
          : existing.image
            ? [existing.image]
            : [];

      const existingBigBooks = existingImgs.filter(
        (img) => !img.pdfUrl && !isFullPageScanUrl(img.publicUrl)
      );
      const chosenBigBooks =
        existingBigBooks.length > 0
          ? existingBigBooks
          : bigBookSlide
            ? [bigBookSlide]
            : [];

      const mergedGallery: SceneImageAttachment[] = [];
      const seenKeys = new Set<string>();
      const pushSlide = (sl?: SceneImageAttachment) => {
        if (!sl) return;
        const k = sl.pdfUrl ? `pdf:${sl.pdfUrl}#${sl.pdfPageNumber}` : sl.publicUrl || sl.visualSceneKey || '';
        if (!k || seenKeys.has(k)) return;
        seenKeys.add(k);
        mergedGallery.push(sl);
      };

      pushSlide(bookSlide);
      for (const bb of chosenBigBooks) pushSlide(bb);
      pushSlide(fallbackJpegSlide);

      const pagePrefixEn = `Page ${printedPage}`;
      const pagePrefixKn = `ಪುಟ ${printedPage}`;
      const nextTitle = existing.title.startsWith('Page ') || existing.title.startsWith('ಪುಟ ')
        ? existing.title
        : isKannada
          ? `${pagePrefixKn} · ${existing.title}`
          : `${pagePrefixEn} · ${existing.title}`;
      const nextTitleKn =
        existing.titleKn && (existing.titleKn.startsWith('ಪುಟ ') || existing.titleKn.startsWith('Page '))
          ? existing.titleKn
          : existing.titleKn
            ? `${pagePrefixKn} · ${existing.titleKn}`
            : undefined;

      return {
        ...existing,
        sceneNumber: idx + 1,
        sourcePage: printedPage,
        title: nextTitle,
        titleKn: nextTitleKn,
        image: mergedGallery[0] || existing.image,
        images: mergedGallery.length > 0 ? mergedGallery : existing.images,
      };
    }

    // Synthesize a clean, teacher-ready page step for every remaining page of the lesson
    const isFirst = idx === 0;
    const isLast = idx === targetPages.length - 1;
    const phaseLabelEn = isFirst
      ? 'Opening & Picture Walk'
      : isLast
        ? 'Practice & Lesson Recap'
        : idx % 3 === 1
          ? 'Read Aloud & Explain'
          : idx % 3 === 2
            ? 'Guided Activity & Speaking'
            : 'Read, Trace & Check';
    const phaseLabelKn = isFirst
      ? 'ಪರಿಚಯ ಮತ್ತು ಚಿತ್ರ ನೋಡಿ'
      : isLast
        ? 'ಅಭ್ಯಾಸ ಮತ್ತು ಪುನರವರ್ತನೆ'
        : idx % 3 === 1
          ? 'ಜೋರಾಗಿ ಓದು ಮತ್ತು ವಿವರಣೆ'
          : idx % 3 === 2
            ? 'ಚಟುವಟಿಕೆ ಮತ್ತು ಮಾತುಕತೆ'
            : 'ಓದು, ಬರೆ ಮತ್ತು ಪರೀಕ್ಷಿಸಿ';

    const vocabSnippet = vocabulary
      .slice(idx % Math.max(1, vocabulary.length), (idx % Math.max(1, vocabulary.length)) + 3)
      .map((v) => v.word);

    const gallery: SceneImageAttachment[] = [];
    if (bookSlide) gallery.push(bookSlide);
    if (bigBookSlide) gallery.push(bigBookSlide);
    if (fallbackJpegSlide && !gallery.some((g) => g.publicUrl === fallbackJpegSlide.publicUrl)) {
      gallery.push(fallbackJpegSlide);
    }

    const checks = buildFallbackQuestionsForPage({
      lessonKey,
      pageNumber: printedPage,
      pageIndex: idx,
      isKannada,
      titleEn,
      titleKn,
      vocabulary,
      lbaItems,
      exercises,
      existingQuestions: existingQPool,
    });

    const teacherStepsEn = [
      `Display Textbook Page ${printedPage} (or switch to the Big Book illustration) on the classroom board.`,
      `Point to each picture and heading on Page ${printedPage} and read it slowly with the class.`,
      vocabSnippet.length > 0
        ? `Highlight key words from this lesson: ${vocabSnippet.join(', ')}. Ask children to repeat each word aloud.`
        : `Ask 2–3 children to tell one simple sentence about what they see on Page ${printedPage}.`,
      `Complete the quick Check Your Understanding questions below before moving to the next page.`,
    ];

    const teacherStepsKn = [
      `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${printedPage} (ಅಥವಾ ಬಿಗ್ ಬುಕ್ ಚಿತ್ರ) ಅನ್ನು ತರಗತಿ ಪರದೆಯಲ್ಲಿ ತೋರಿಸಿ.`,
      `ಪುಟ ${printedPage} ರಲ್ಲಿರುವ ಚಿತ್ರಗಳು ಮತ್ತು ಸಾಲುಗಳನ್ನು ಬೆರಳಿಟ್ಟು ನಿಧಾನವಾಗಿ ಓದಿ ಮಕ್ಕಳೊಂದಿಗೆ ಪುನರಾವರ್ತಿಸಿ.`,
      vocabSnippet.length > 0
        ? `ಈ ಪಾಠದ ಪ್ರಮುಖ ಪದಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ: ${vocabSnippet.join(', ')}.`
        : `ಪುಟ ${printedPage} ರ ಚಿತ್ರದ ಬಗ್ಗೆ ಮಕ್ಕಳಿಂದ 1–2 ಸರಳ ವಾಕ್ಯಗಳನ್ನು ಹೇಳಿಸಿ.`,
      `ಮುಂದಿನ ಪುಟಕ್ಕೆ ಹೋಗುವ ಮೊದಲು ಕೆಳಗಿನ ಅರ್ಥ ಗ್ರಹಿಕೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಒಟ್ಟಾಗಿ ಉತ್ತರಿಸಿ.`,
    ];

    return {
      id: `${lessonKey}-page-${rawPage}`,
      sceneNumber: idx + 1,
      title: isKannada
        ? `ಪುಟ ${printedPage} · ${phaseLabelKn}`
        : `Page ${printedPage} · ${phaseLabelEn}`,
      titleKn: `ಪುಟ ${printedPage} · ${phaseLabelKn}`,
      sceneKind: isFirst ? 'warmup' : isLast ? 'reading' : 'story_event',
      sourcePage: printedPage,
      introduction: isKannada
        ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${printedPage}: ${titleKn}`
        : `Textbook Page ${printedPage}: ${titleEn}`,
      introductionKn: `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${printedPage}: ${titleKn}`,
      image: gallery[0],
      images: gallery,
      originalSourceText: isKannada
        ? `${titleKn} — ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${printedPage} (${phaseLabelKn})`
        : `${titleEn} — Textbook Page ${printedPage} (${phaseLabelEn})`,
      simpleExplanation: isKannada
        ? `ಈ ಪುಟ (${printedPage}) "${titleKn}" ಪಾಠದ "${phaseLabelKn}" ಹಂತವಾಗಿದೆ. ಚಿತ್ರವನ್ನು ನೋಡಿ, ಶಿಕ್ಷಕರೊಂದಿಗೆ ಓದಿ ಮತ್ತು ಚಟುವಟಿಕೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.`
        : `Page ${printedPage} covers "${phaseLabelEn}" for "${titleEn}". Look at the textbook page and Big Book picture, read together, and answer the quick check below.`,
      kannadaSupport: `ಪುಟ ${printedPage}: "${titleKn}" — ${phaseLabelKn}.`,
      stepByStepExplanation: isKannada ? teacherStepsKn : teacherStepsEn,
      teacherAddedNote: isKannada
        ? 'ಮಕ್ಕಳಿಗೆ ಚಿತ್ರ ತೋರಿಸುತ್ತಾ ಜೋರಾಗಿ ಹೇಳಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.'
        : 'Switch between Book Page and Big Book to keep every Class 1 learner engaged.',
      examplesFromTextbook: vocabSnippet.length > 0 ? vocabSnippet : [isKannada ? titleKn : titleEn],
      keyTerms: vocabSnippet,
      interactiveActivity: {
        title: isKannada
          ? `ಪುಟ ${printedPage} — ತರಗತಿ ಚಟುವಟಿಕೆ`
          : `Page ${printedPage} — Classroom Read & Point`,
        instructions: isKannada
          ? `ಪುಟ ${printedPage} ರ ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಿಗೆ ಓದಿ.`
          : `Point to the pictures and key words on Page ${printedPage} and read aloud together.`,
        instructionsKn: `ಪುಟ ${printedPage} ರ ಚಿತ್ರಗಳನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳೊಂದಿಗೆ ಒಟ್ಟಿಗೆ ಓದಿ.`,
        activityKind: 'read_aloud',
        prompts: isKannada
          ? [
              `ಪುಟ ${printedPage} ರಲ್ಲಿ ನಿಮಗೆ ಏನು ಕಾಣಿಸುತ್ತದೆ?`,
              vocabSnippet.length > 0
                ? `"${vocabSnippet[0]}" ಪದವನ್ನು ಜೋರಾಗಿ ಹೇಳಿ.`
                : 'ನಿಮ್ಮ ನೆಚ್ಚಿನ ಪದವನ್ನು ಜೋರಾಗಿ ಹೇಳಿ.',
            ]
          : [
              `What do you see on Page ${printedPage}?`,
              vocabSnippet.length > 0
                ? `Say the word "${vocabSnippet[0]}" aloud with your teacher.`
                : 'Point to one picture and say its name aloud.',
            ],
        expectedTakeaway: isKannada
          ? `ಪುಟ ${printedPage} ರ ಚಿತ್ರ ಮತ್ತು ಪ್ರಮುಖ ಪದಗಳನ್ನು ಗುರುತಿಸಿ ಓದುವುದು.`
          : `Children can point to and read key words and pictures from Page ${printedPage}.`,
      },
      questions: checks,
    };
  });
}
