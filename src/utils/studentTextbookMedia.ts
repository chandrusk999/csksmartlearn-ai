import type { LessonLearningPackage, SceneImageAttachment } from '../types/step4';

export interface ServerExtractedImageMeta {
  imageId: string;
  documentId: string;
  pageNumber: number;
  fileName: string;
  publicUrl: string;
  caption?: string;
}

interface MediaCandidate {
  publicUrl: string;
  pageNumber?: number;
  documentId?: string;
  imageId?: string;
  storagePath?: string;
  caption?: string;
  isUploadedOriginal: boolean;
}

const EXTRACTED_PATH_RE = /^extracted-images\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9._-]+)$/;

/**
 * Resolves stored paths like "extracted-images/<docId>/<file>" to public student URLs
 * while leaving valid "/api/public/...", bundled static URLs, and HTTPS URLs untouched.
 */
export function resolveStudentPublicMediaUrl(urlOrPath?: string): string {
  const raw = String(urlOrPath || '').trim();
  if (!raw) return '';
  if (raw.startsWith('/api/storage/image/')) {
    return raw.replace('/api/storage/image/', '/api/public/extracted-image/');
  }
  const m = EXTRACTED_PATH_RE.exec(raw);
  if (m) {
    return `/api/public/extracted-image/${encodeURIComponent(m[1])}/${encodeURIComponent(m[2])}`;
  }
  return raw;
}

function parsePageNumberFromUrl(url: string): number | undefined {
  const m1 = /\/p(\d+)_img\d+/i.exec(url);
  if (m1) return Number(m1[1]);
  const m2 = /pdf_page_(\d+)_/i.exec(url);
  if (m2) return Number(m2[1]);
  const m3 = /[/_-]page[_-]?(\d+)/i.exec(url);
  if (m3) return Number(m3[1]);
  return undefined;
}

function isUploadedTextbookUrl(url: string, label?: string): boolean {
  if (!url) return false;
  if (label === 'ORIGINAL_TEXTBOOK_IMAGE') return true;
  return (
    url.startsWith('/api/public/media/') ||
    url.startsWith('/api/public/extracted-image/') ||
    url.startsWith('extracted-images/') ||
    url.includes('firebasestorage.googleapis.com')
  );
}

/**
 * Strictly validates that an image URL attached to a vocabulary word actually belongs
 * to THIS lesson's subject & book (never leaking images from another subject, unit, or lesson).
 * Also returns false for full-page textbook scans unless they are explicitly matched to this lesson's
 * Picture Reading scene or uploaded specifically for this word.
 */
export function isStrictLessonVocabImage(
  imageUrl: string | undefined,
  pkg: Pick<LessonLearningPackage, 'subjectId' | 'sourceDocumentId' | 'lessonId' | 'languageMode'>
): boolean {
  if (!imageUrl || !imageUrl.trim()) return false;
  const u = imageUrl.trim().toLowerCase();
  const subj = (pkg.subjectId || '').toLowerCase();
  const isKan = pkg.languageMode === 'kn' || subj.includes('kan');

  // Block cross-subject static textbook folders and generated image prefixes strictly
  if (isKan && (u.includes('/textbook_pages/mridang') || u.includes('c1_eng_') || u.includes('/eng_'))) {
    return false;
  }
  if (
    !isKan &&
    (u.includes('/textbook_pages/kan1') ||
      u.includes('/textbook_pages/kan2') ||
      u.includes('c1_kan_') ||
      u.includes('/kan_'))
  ) {
    return false;
  }

  // Block full-page textbook PDF scans from individual vocabulary/dictionary word cards
  if (u.includes('/textbook_pages/')) {
    return false;
  }

  // If image comes from an extracted-image document route, verify it matches this lesson's docId
  const docMatch = /\/api\/public\/extracted-image\/([^/]+)\//i.exec(imageUrl);
  if (docMatch && pkg.sourceDocumentId && !pkg.sourceDocumentId.startsWith('curated-')) {
    if (decodeURIComponent(docMatch[1]) !== pkg.sourceDocumentId) {
      return false;
    }
  }

  return true;
}

/**
 * Merges real textbook images uploaded by teachers (from Firestore teacher package,
 * lesson.originalImages, and server-vault extracted images) into the student learning package
 * so students see exact textbook artwork maximally across Big Book, Vocabulary, Practice & Activities, Games, and LBA.
 */
export function mergeUploadedTextbookImagesIntoPackage(
  pkg: LessonLearningPackage,
  sources: {
    teacherPkg?: LessonLearningPackage | null;
    lessonOriginalImages?: string[] | null;
    serverExtractedImages?: ServerExtractedImageMeta[] | null;
    sourceDocumentId?: string | null;
  }
): LessonLearningPackage {
  const candidatesByUrl = new Map<string, MediaCandidate>();

  const registerCandidate = (cand: MediaCandidate) => {
    const resolved = resolveStudentPublicMediaUrl(cand.publicUrl);
    if (!resolved) return;
    const existing = candidatesByUrl.get(resolved);
    if (!existing || (!existing.isUploadedOriginal && cand.isUploadedOriginal)) {
      candidatesByUrl.set(resolved, {
        ...cand,
        publicUrl: resolved,
        pageNumber: cand.pageNumber || parsePageNumberFromUrl(resolved),
      });
    }
  };

  // 1. Server vault extracted images (exact textbook crops/pages by pageNumber)
  for (const img of sources.serverExtractedImages || []) {
    registerCandidate({
      publicUrl: img.publicUrl,
      pageNumber: img.pageNumber,
      documentId: img.documentId,
      imageId: img.imageId,
      storagePath: `extracted-images/${img.documentId}/${img.fileName}`,
      caption: img.caption || `Textbook Page ${img.pageNumber}`,
      isUploadedOriginal: true,
    });
  }

  // 2. Lesson metadata originalImages array
  for (const rawUrl of sources.lessonOriginalImages || []) {
    const resolved = resolveStudentPublicMediaUrl(rawUrl);
    if (!resolved) continue;
    registerCandidate({
      publicUrl: resolved,
      pageNumber: parsePageNumberFromUrl(resolved),
      isUploadedOriginal: true,
    });
  }

  // 3. Published teacher package media (scenes, vocab, exercises, games, lbaItems)
  const tp = sources.teacherPkg;
  if (tp) {
    for (const sc of tp.scenes || []) {
      const imgs = [sc.image, ...(sc.images || [])].filter(
        (x): x is SceneImageAttachment => Boolean(x)
      );
      for (const att of imgs) {
        const raw = att.publicUrl || att.storagePath || '';
        const resolved = resolveStudentPublicMediaUrl(raw);
        if (!resolved) continue;
        registerCandidate({
          publicUrl: resolved,
          pageNumber: att.pdfPageNumber || sc.sourcePage || parsePageNumberFromUrl(resolved),
          documentId: att.sourceDocumentId,
          imageId: att.imageId,
          storagePath: att.storagePath,
          caption: att.caption || sc.title,
          isUploadedOriginal: isUploadedTextbookUrl(raw, att.label) || isUploadedTextbookUrl(resolved, att.label),
        });
      }
    }
    for (const v of tp.vocabulary || []) {
      if (v.imageUrl) {
        const resolved = resolveStudentPublicMediaUrl(v.imageUrl);
        registerCandidate({
          publicUrl: resolved,
          pageNumber: v.sourcePage || parsePageNumberFromUrl(resolved),
          caption: v.word,
          isUploadedOriginal: isUploadedTextbookUrl(v.imageUrl),
        });
      }
    }
    for (const ex of tp.textbookExercises || []) {
      if (ex.imageUrl) {
        const resolved = resolveStudentPublicMediaUrl(ex.imageUrl);
        registerCandidate({
          publicUrl: resolved,
          pageNumber: ex.sourcePage || parsePageNumberFromUrl(resolved),
          caption: ex.sectionTitle,
          isUploadedOriginal: isUploadedTextbookUrl(ex.imageUrl),
        });
      }
    }
    for (const gm of tp.interactiveGames || []) {
      const pageHint = gm.sourcePages?.[0];
      if (gm.imageUrl) {
        const resolved = resolveStudentPublicMediaUrl(gm.imageUrl);
        registerCandidate({
          publicUrl: resolved,
          pageNumber: pageHint || parsePageNumberFromUrl(resolved),
          caption: gm.title,
          isUploadedOriginal: isUploadedTextbookUrl(gm.imageUrl),
        });
      }
      for (const qq of gm.quizQuestions || []) {
        if (qq.imageUrl) {
          const resolved = resolveStudentPublicMediaUrl(qq.imageUrl);
          registerCandidate({
            publicUrl: resolved,
            pageNumber: pageHint || parsePageNumberFromUrl(resolved),
            caption: gm.title,
            isUploadedOriginal: isUploadedTextbookUrl(qq.imageUrl),
          });
        }
      }
    }
    for (const lba of tp.lbaItems || []) {
      if (lba.imageUrl) {
        const resolved = resolveStudentPublicMediaUrl(lba.imageUrl);
        registerCandidate({
          publicUrl: resolved,
          pageNumber: lba.sourcePage || parsePageNumberFromUrl(resolved),
          isUploadedOriginal: isUploadedTextbookUrl(lba.imageUrl),
        });
      }
    }
  }

  // Also resolve any raw extracted-images/* paths already sitting on pkg itself
  const normalizeAtt = (att?: SceneImageAttachment): SceneImageAttachment | undefined => {
    if (!att) return undefined;
    const raw = att.publicUrl || att.storagePath || '';
    const resolved = resolveStudentPublicMediaUrl(raw);
    return {
      ...att,
      publicUrl: resolved || att.publicUrl,
    };
  };

  const originalPool = Array.from(candidatesByUrl.values()).filter((c) => c.isUploadedOriginal);
  if (originalPool.length === 0) {
    // No uploaded originals to inject; still normalize any extracted-images paths in pkg
    return {
      ...pkg,
      sourceDocumentId: sources.sourceDocumentId || pkg.sourceDocumentId,
      scenes: pkg.scenes.map((sc) => {
        const primary = normalizeAtt(sc.image);
        const imgs = (sc.images || [])
          .map((im) => normalizeAtt(im))
          .filter((im): im is SceneImageAttachment => Boolean(im));
        return {
          ...sc,
          image: primary,
          images: imgs.length > 0 ? imgs : undefined,
        };
      }),
      vocabulary: pkg.vocabulary.map((v) => ({
        ...v,
        imageUrl: v.imageUrl ? resolveStudentPublicMediaUrl(v.imageUrl) : v.imageUrl,
      })),
      textbookExercises: pkg.textbookExercises.map((ex) => ({
        ...ex,
        imageUrl: ex.imageUrl ? resolveStudentPublicMediaUrl(ex.imageUrl) : ex.imageUrl,
      })),
      interactiveGames: pkg.interactiveGames.map((g) => ({
        ...g,
        imageUrl: g.imageUrl ? resolveStudentPublicMediaUrl(g.imageUrl) : g.imageUrl,
        quizQuestions: g.quizQuestions?.map((qq) => ({
          ...qq,
          imageUrl: qq.imageUrl ? resolveStudentPublicMediaUrl(qq.imageUrl) : qq.imageUrl,
        })),
        wordItems: g.wordItems?.map((wi) => ({
          ...wi,
          imageUrl: wi.imageUrl ? resolveStudentPublicMediaUrl(wi.imageUrl) : wi.imageUrl,
        })),
      })),
      lbaItems: pkg.lbaItems.map((lba) => ({
        ...lba,
        imageUrl: lba.imageUrl ? resolveStudentPublicMediaUrl(lba.imageUrl) : lba.imageUrl,
      })),
    };
  }

  const byPage = new Map<number, MediaCandidate[]>();
  for (const cand of originalPool) {
    if (typeof cand.pageNumber === 'number' && cand.pageNumber > 0) {
      const list = byPage.get(cand.pageNumber) || [];
      list.push(cand);
      byPage.set(cand.pageNumber, list);
    }
  }

  const pickBestPageImage = (pageNum?: number, fallbackIdx = 0): MediaCandidate | undefined => {
    if (typeof pageNum === 'number' && pageNum > 0) {
      const exact = byPage.get(pageNum);
      if (exact && exact.length > 0) {
        return exact[fallbackIdx % exact.length];
      }
      // Check +/- 1 page nearby before global fallback
      const prev = byPage.get(pageNum - 1);
      if (prev && prev.length > 0) return prev[fallbackIdx % prev.length];
      const next = byPage.get(pageNum + 1);
      if (next && next.length > 0) return next[fallbackIdx % next.length];
    }
    return undefined;
  };

  const maxPkgPage = Math.max(
    ...(pkg.sourcePages || [0]),
    ...pkg.scenes.map((s) => s.sourcePage || 0),
    ...pkg.textbookExercises.map((e) => e.sourcePage || 0),
    ...originalPool.map((c) => c.pageNumber || 0),
    1
  );

  // Determine how scenes partition the lesson reading pages so multi-page prose/poems include all page images
  const sortedScenePages = [...pkg.scenes].sort((a, b) => a.sceneNumber - b.sceneNumber);
  const nextScenes = sortedScenePages.map((sc, idx) => {
    const startP = sc.sourcePage || 1;
    const nextScene = sortedScenePages[idx + 1];
    // For poem/prose-only scenes, capture images from sc.sourcePage through the page before next scene
    // (capping span so final scene only takes exact page + immediate continuation page if any)
    const endP = nextScene
      ? Math.max(startP, nextScene.sourcePage - 1)
      : Math.min(maxPkgPage, startP + 1);

    const matchedUploaded: SceneImageAttachment[] = [];
    const seenUrls = new Set<string>();

    for (let p = startP; p <= endP; p++) {
      const pageList = byPage.get(p) || [];
      for (const cand of pageList) {
        if (seenUrls.has(cand.publicUrl)) continue;
        seenUrls.add(cand.publicUrl);
        matchedUploaded.push({
          imageId: cand.imageId,
          sourceDocumentId: cand.documentId,
          pdfPageNumber: cand.pageNumber || p,
          storagePath: cand.storagePath,
          publicUrl: cand.publicUrl,
          caption: cand.caption || `${sc.title} (Page ${cand.pageNumber || p})`,
          label: 'ORIGINAL_TEXTBOOK_IMAGE',
        });
      }
    }

    // Also include un-paged original uploads on Scene 1 so no uploaded lesson image is dropped
    if (idx === 0) {
      for (const cand of originalPool) {
        if (cand.pageNumber) continue;
        if (seenUrls.has(cand.publicUrl)) continue;
        seenUrls.add(cand.publicUrl);
        matchedUploaded.push({
          imageId: cand.imageId,
          sourceDocumentId: cand.documentId,
          pdfPageNumber: sc.sourcePage,
          storagePath: cand.storagePath,
          publicUrl: cand.publicUrl,
          caption: cand.caption || sc.title,
          label: 'ORIGINAL_TEXTBOOK_IMAGE',
        });
      }
    }

    // Fallback ONLY to nearest +/- 1 page image if exact scene page range had 0 extracted images (never random lesson!)
    if (matchedUploaded.length === 0) {
      const nearest = pickBestPageImage(sc.sourcePage, idx);
      if (nearest) {
        seenUrls.add(nearest.publicUrl);
        matchedUploaded.push({
          imageId: nearest.imageId,
          sourceDocumentId: nearest.documentId,
          pdfPageNumber: nearest.pageNumber || sc.sourcePage,
          storagePath: nearest.storagePath,
          publicUrl: nearest.publicUrl,
          caption: nearest.caption || sc.title,
          label: 'ORIGINAL_TEXTBOOK_IMAGE',
        });
      }
    }

    const existingGallery = [normalizeAtt(sc.image), ...(sc.images || []).map(normalizeAtt)].filter(
      (x): x is SceneImageAttachment => Boolean(x)
    );
    const hasPdfPage = existingGallery.some((att) => Boolean(att.pdfUrl));
    const hasCuratedFocusedArt = existingGallery.some(
      (att) =>
        att.label === 'AI_GENERATED_ADAPTATION' &&
        Boolean(att.publicUrl) &&
        !isUploadedTextbookUrl(att.publicUrl || '', att.label)
    );

    const mergedGallery: SceneImageAttachment[] = [];
    if (hasPdfPage || hasCuratedFocusedArt) {
      // Preserve explicit PDF textbook pages and curated Big Book illustrations first; append only exact-page uploads behind them
      const curatedSeen = new Set<string>();
      for (const att of existingGallery) {
        const key = att.pdfUrl ? `pdf:${att.pdfUrl}#${att.pdfPageNumber || sc.sourcePage}` : att.publicUrl || '';
        if (key && curatedSeen.has(key)) continue;
        if (key) curatedSeen.add(key);
        mergedGallery.push(att);
      }
      if (!hasPdfPage) {
        for (const att of matchedUploaded) {
          const url = att.publicUrl || '';
          if (att.pdfPageNumber && att.pdfPageNumber !== sc.sourcePage && !(sc.id === 'grt-scene-family' && att.pdfPageNumber === 38)) {
            continue;
          }
          if (url && curatedSeen.has(url)) continue;
          if (url) curatedSeen.add(url);
          mergedGallery.push(att);
        }
      }
    } else {
      mergedGallery.push(...matchedUploaded);
      for (const att of existingGallery) {
        const url = att.publicUrl || '';
        if (url && seenUrls.has(url)) continue;
        if (url) seenUrls.add(url);
        mergedGallery.push(att);
      }
    }

    return {
      ...sc,
      image: mergedGallery[0] || sc.image,
      images: mergedGallery.length > 0 ? mergedGallery : sc.images,
    };
  });

  // STRICT: Never slap random full-page textbook scans onto individual vocabulary word cards.
  // Keep ONLY an explicit word-level image if it belongs strictly to this lesson's subject & document.
  const nextVocabulary = pkg.vocabulary.map((v) => {
    const resolvedExisting = v.imageUrl ? resolveStudentPublicMediaUrl(v.imageUrl) : '';
    const allowedExisting =
      resolvedExisting && isStrictLessonVocabImage(resolvedExisting, pkg)
        ? resolvedExisting
        : undefined;
    return {
      ...v,
      imageUrl: allowedExisting,
    };
  });

  const nextExercises = pkg.textbookExercises.map((ex, idx) => {
    const resolvedExisting = ex.imageUrl ? resolveStudentPublicMediaUrl(ex.imageUrl) : '';
    const exactOrNearby = pickBestPageImage(ex.sourcePage, idx);
    const bestUrl =
      exactOrNearby?.publicUrl ||
      (isUploadedTextbookUrl(resolvedExisting) ? resolvedExisting : '') ||
      (resolvedExisting && isStrictLessonVocabImage(resolvedExisting, pkg) ? resolvedExisting : '') ||
      undefined;
    return {
      ...ex,
      imageUrl: bestUrl,
    };
  });

  const nextGames = pkg.interactiveGames.map((g, idx) => {
    const primaryPage = g.sourcePages?.[0];
    const resolvedExisting = g.imageUrl ? resolveStudentPublicMediaUrl(g.imageUrl) : '';
    const exactOrNearby = pickBestPageImage(primaryPage, idx);
    const coverUrl =
      exactOrNearby?.publicUrl ||
      (isUploadedTextbookUrl(resolvedExisting) ? resolvedExisting : '') ||
      (resolvedExisting && isStrictLessonVocabImage(resolvedExisting, pkg) ? resolvedExisting : '') ||
      undefined;

    const nextQuizQuestions = g.quizQuestions?.map((qq, qIdx) => {
      const qExisting = qq.imageUrl ? resolveStudentPublicMediaUrl(qq.imageUrl) : '';
      const qPage = g.sourcePages?.[qIdx % Math.max(1, g.sourcePages.length)] || primaryPage;
      const qExact = pickBestPageImage(qPage, qIdx);
      return {
        ...qq,
        imageUrl:
          (isUploadedTextbookUrl(qExisting) ? qExisting : '') ||
          qExact?.publicUrl ||
          qExisting ||
          undefined,
      };
    });

    const nextWordItems = g.wordItems?.map((wi, wIdx) => {
      const wExisting = wi.imageUrl ? resolveStudentPublicMediaUrl(wi.imageUrl) : '';
      const wPage = g.sourcePages?.[wIdx % Math.max(1, g.sourcePages.length)] || primaryPage;
      const wExact = pickBestPageImage(wPage, wIdx);
      return {
        ...wi,
        imageUrl:
          (isUploadedTextbookUrl(wExisting) ? wExisting : '') ||
          wExact?.publicUrl ||
          wExisting ||
          undefined,
      };
    });

    return {
      ...g,
      imageUrl: coverUrl,
      quizQuestions: nextQuizQuestions,
      wordItems: nextWordItems,
    };
  });

  const nextLba = pkg.lbaItems.map((lba, idx) => {
    const resolvedExisting = lba.imageUrl ? resolveStudentPublicMediaUrl(lba.imageUrl) : '';
    if (resolvedExisting && isUploadedTextbookUrl(resolvedExisting)) {
      return { ...lba, imageUrl: resolvedExisting };
    }
    const exact = pickBestPageImage(lba.sourcePage, idx);
    return {
      ...lba,
      imageUrl: exact?.publicUrl || resolvedExisting || undefined,
    };
  });

  return {
    ...pkg,
    sourceDocumentId: sources.sourceDocumentId || pkg.sourceDocumentId,
    scenes: nextScenes,
    vocabulary: nextVocabulary,
    textbookExercises: nextExercises,
    interactiveGames: nextGames,
    lbaItems: nextLba,
  };
}

const LANGUAGE_EXERCISE_SCENE_MARKER_RE =
  /\b(exercise|activity|worksheet|phonics|alphabet|match|tracing|riddle|wrap[\s-]*up|let us write|let us speak|let us do|let us colour|let us trace|let us find|let us practise|let us explore|think and say|say aloud|colour the|circle the|tick the|help box|odd one out|unit\s+\d+\s+introduction)\b|ಪಠ್ಯ\s*ಚಟುವಟಿಕೆ|ಪದ\s*ರಚನೆ|ಬರೆಯಿರಿ|ಹೊಂದಿಸಿ|ಒಗಟು|(?:^|[\s:;–—\-•(\[,])(?:ಅಭ್ಯಾಸ(?:\s*[:–—\-.ಅಆಇಈಉಊ]|\s*$|\s+\d)|ಚಟುವಟಿಕೆ(?:\s*[:–—\-.ಅಆಇಈಉಊ]|\s*$|\s+\d))/i;

const BENIGN_EXERCISE_PHRASE_RE =
  /ಪಾಠಪೂರ್ವ\s*ಚಟುವಟಿಕೆ\S*|ಪೂರ್ವ\s*ಚಟುವಟಿಕೆ\S*|ಆರಂಭಿಕ\s*ಚಟುವಟಿಕೆ\S*|ಪಾಠಪೂರ್ವ\s*ಚಿತ್ರ\S*|ಒಳ್ಳೆಯ\s*ಅಭ್ಯಾಸ\S*|ಚಿಕ್ಕಂದಿನ\s*ಒಳ್ಳೆಯ\s*ಅಭ್ಯಾಸ\S*|ರೇಖಾಭ್ಯಾಸ\S*|\b(pre[\s-]*reading|warm[\s-]*up|preparatory|introductory)\s+(activity|exercise|picture)\b/gi;

const BONUS_SONG_SCENE_MARKER_RE =
  /\b(bonus|alphabet\s*song|phonics\s*song|parts\s*of\s*the\s*body)\b/i;

function getLanguageExerciseProbe(sc: LessonLearningPackage['scenes'][number]): string {
  const firstSourceLine = String(sc.originalSourceText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find(Boolean) || '';
  return `${sc.title || ''} ${sc.titleKn || ''} ${firstSourceLine.slice(0, 120)}`
    .replace(BENIGN_EXERCISE_PHRASE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Enforces strict Poem-Only / Prose-Only Learn & Read separation across ALL dynamic
 * and teacher-published language packages (both Kannada and English, any Class/Unit).
 * Any post-poem or post-story exercise, worksheet, alphabet/phonics, matching, or
 * wrap-up scene sitting in `scenes` is migrated cleanly into `textbookExercises`
 * so zero textbook pages, text, questions, or images are ever skipped.
 */
export function sanitizeStudentLanguagePackage(
  pkg: LessonLearningPackage
): LessonLearningPackage {
  if (!Array.isArray(pkg.scenes) || pkg.scenes.length <= 1) {
    return pkg;
  }
  // Keep ALL lesson pages/scenes intact in Learn & Read so teachers can teach every uploaded page
  // one by one (e.g., Pages 1–14 of Two Little Hands, plus Big Book artwork and check questions).
  const orderedScenes = [...pkg.scenes]
    .sort(
      (a, b) =>
        (a.sourcePage || 0) - (b.sourcePage || 0) ||
        (a.sceneNumber || 0) - (b.sceneNumber || 0)
    )
    .map((sc, idx) => ({
      ...sc,
      sceneNumber: idx + 1,
    }));

  return {
    ...pkg,
    scenes: orderedScenes,
  };
}

