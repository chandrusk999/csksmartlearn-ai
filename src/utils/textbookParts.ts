import type { Lesson, Textbook, Unit } from '../types/models';

export interface NumberedTextbook {
  book: Textbook;
  /** 1-based part number when there are 2+ textbooks; null when there is only 1 textbook. */
  partNumber: number | null;
  /** Clean English label: "Part 1", "Part 2", or "" when single textbook. */
  partLabelEn: string;
  /** Clean Kannada label: "ಭಾಗ 1", "ಭಾಗ 2", or "" when single textbook. */
  partLabelKn: string;
}

/**
 * Normalizes a textbook title for duplicate detection.
 */
export function normalizeTextbookTitleKey(title: string): string {
  return (title || '')
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
    .trim();
}

/**
 * Extracts an explicit part number (Part 1, Part 2, Vol 1, ಭಾಗ 1, etc.) from a textbook title or edition.
 */
export function detectExplicitPartNumber(book: Textbook): number | null {
  const haystack = `${book.titleEn || ''} ${book.titleKn || ''} ${book.edition || ''}`.toLowerCase();

  const digitMatch = haystack.match(/(?:part|vol(?:ume)?|term|sem(?:ester)?|book|ಭಾಗ)\s*[-:.–]?\s*([1-9])/i);
  if (digitMatch) {
    return Number(digitMatch[1]);
  }

  // Roman numerals (I, II, III) at word boundary after part/vol/dash/end
  if (/(?:part|vol|book|ಭಾಗ|[-–\s])\s*iii\b/i.test(haystack)) return 3;
  if (/(?:part|vol|book|ಭಾಗ|[-–\s])\s*ii\b/i.test(haystack)) return 2;
  if (/(?:part|vol|book|ಭಾಗ|[-–\s])\s*i\b/i.test(haystack)) return 1;

  // Kannada numerals ೧, ೨, ೩
  if (/ಭಾಗ\s*[-:.]?\s*೧/.test(haystack)) return 1;
  if (/ಭಾಗ\s*[-:.]?\s*೨/.test(haystack)) return 2;
  if (/ಭಾಗ\s*[-:.]?\s*೩/.test(haystack)) return 3;

  return null;
}

/**
 * Sorts textbooks for a single Class + Subject in natural Part 1 → Part 2 order and assigns
 * Part labels ONLY when there are 2 or more textbooks. If there is only 1 textbook, NO "Part"
 * label is attached ("textbook 1 iddare part illa").
 */
export function annotateSubjectTextbooks(books: Textbook[]): NumberedTextbook[] {
  if (books.length === 0) return [];

  const sorted = [...books].sort((a, b) => {
    const pa = detectExplicitPartNumber(a);
    const pb = detectExplicitPartNumber(b);
    if (pa !== null && pb !== null && pa !== pb) return pa - pb;
    if (pa !== null && pb === null) return -1;
    if (pa === null && pb !== null) return 1;
    return (a.titleEn || '').localeCompare(b.titleEn || '', undefined, { numeric: true });
  });

  if (sorted.length === 1) {
    return [
      {
        book: sorted[0],
        partNumber: null,
        partLabelEn: '',
        partLabelKn: '',
      },
    ];
  }

  return sorted.map((book, idx) => {
    const detected = detectExplicitPartNumber(book);
    const partNum = detected ?? idx + 1;
    return {
      book,
      partNumber: partNum,
      partLabelEn: `Part ${partNum}`,
      partLabelKn: `ಭಾಗ ${partNum}`,
    };
  });
}

/**
 * Formats textbook count cleanly:
 * - 0 books: "No Textbooks"
 * - 1 book:  "1 Textbook" (NO Part label)
 * - 2 books: "2 Textbooks (Part 1 & Part 2)"
 * - 3+ books: "3 Textbooks (Part 1–3)"
 */
export function formatTextbookCountSummary(count: number, preferKannada = false): string {
  if (count <= 0) return preferKannada ? 'ಪಠ್ಯಪುಸ್ತಕಗಳಿಲ್ಲ' : '0 Textbooks';
  if (count === 1) return preferKannada ? '1 ಪಠ್ಯಪುಸ್ತಕ' : '1 Textbook';
  if (count === 2) {
    return preferKannada
      ? '2 ಪಠ್ಯಪುಸ್ತಕಗಳು (ಭಾಗ 1 ಮತ್ತು ಭಾಗ 2)'
      : '2 Textbooks (Part 1 & Part 2)';
  }
  return preferKannada
    ? `${count} ಪಠ್ಯಪುಸ್ತಕಗಳು (ಭಾಗ 1–${count})`
    : `${count} Textbooks (Part 1–${count})`;
}

export interface DuplicateTextbookCandidate {
  book: Textbook;
  reason: string;
  keptBookId: string;
}

function getTextbookCreatedMillis(tb: Textbook): number {
  try {
    if (tb.createdAt && typeof tb.createdAt.toMillis === 'function') {
      return tb.createdAt.toMillis();
    }
  } catch {
    // ignore
  }
  return Number.MAX_SAFE_INTEGER;
}

function scoreTextbookRichness(
  tb: Textbook,
  unitCounts: Map<string, number>,
  lessonCounts: Map<string, number>
): number {
  let score = 0;
  if (tb.status === 'published') score += 1000;
  else if (tb.status === 'draft' || tb.status === 'indexed') score += 200;
  // archived gets 0
  score += (lessonCounts.get(tb.id) ?? 0) * 30;
  score += (unitCounts.get(tb.id) ?? 0) * 12;
  if (tb.sourceDocumentId) score += 8;
  if (tb.totalPages && tb.totalPages > 0) score += 3;
  const part = detectExplicitPartNumber(tb);
  if (part === 1 || part === 2) score += 5;
  return score;
}

/**
 * Identifies duplicate or redundant extra ("Part 3+") textbooks per Class + Subject
 * while ALWAYS preserving the richest primary textbooks (Part 1 & Part 2).
 */
export function findDuplicateOrExtraTextbooks(
  books: Textbook[],
  units: Unit[],
  lessons: Lesson[],
  classLabelLookup?: Map<string, string>,
  subjectLabelLookup?: Map<string, string>
): DuplicateTextbookCandidate[] {
  const unitCounts = new Map<string, number>();
  for (const u of units) {
    unitCounts.set(u.textbookId, (unitCounts.get(u.textbookId) ?? 0) + 1);
  }
  const lessonCounts = new Map<string, number>();
  for (const l of lessons) {
    if (l.textbookId) {
      lessonCounts.set(l.textbookId, (lessonCounts.get(l.textbookId) ?? 0) + 1);
    }
  }

  const byGroup = new Map<string, Textbook[]>();
  for (const tb of books) {
    const key = `${tb.classId}__${tb.subjectId}`;
    const arr = byGroup.get(key) ?? [];
    arr.push(tb);
    byGroup.set(key, arr);
  }

  const removals: DuplicateTextbookCandidate[] = [];

  for (const [, groupBooks] of byGroup) {
    if (groupBooks.length <= 1) continue;

    // Sort best/richest first so we always keep the primary version
    const ranked = [...groupBooks].sort((a, b) => {
      const diff =
        scoreTextbookRichness(b, unitCounts, lessonCounts) -
        scoreTextbookRichness(a, unitCounts, lessonCounts);
      if (diff !== 0) return diff;
      return getTextbookCreatedMillis(a) - getTextbookCreatedMillis(b);
    });

    const removedIds = new Set<string>();
    const keptByDocId = new Map<string, Textbook>();
    const keptByTitle = new Map<string, Textbook>();
    const keptByPart = new Map<number, Textbook>();

    // Pass 1: Remove exact duplicates (same PDF doc, same normalized title, or duplicate Part 1 / Part 2)
    for (const tb of ranked) {
      if (tb.sourceDocumentId && keptByDocId.has(tb.sourceDocumentId)) {
        removals.push({
          book: tb,
          reason: 'Duplicate of same linked PDF',
          keptBookId: keptByDocId.get(tb.sourceDocumentId)!.id,
        });
        removedIds.add(tb.id);
        continue;
      }

      const normTitle = normalizeTextbookTitleKey(tb.titleEn);
      if (normTitle && keptByTitle.has(normTitle)) {
        removals.push({
          book: tb,
          reason: 'Repeated textbook title',
          keptBookId: keptByTitle.get(normTitle)!.id,
        });
        removedIds.add(tb.id);
        continue;
      }

      const explicitPart = detectExplicitPartNumber(tb);
      if (explicitPart !== null && keptByPart.has(explicitPart)) {
        removals.push({
          book: tb,
          reason: `Duplicate Part ${explicitPart}`,
          keptBookId: keptByPart.get(explicitPart)!.id,
        });
        removedIds.add(tb.id);
        continue;
      }

      if (tb.sourceDocumentId) keptByDocId.set(tb.sourceDocumentId, tb);
      if (normTitle) keptByTitle.set(normTitle, tb);
      if (explicitPart !== null) keptByPart.set(explicitPart, tb);
    }

    // Pass 2: If > 2 textbooks STILL remain (e.g., an extra "Part 3" repeat in Class 1 English
    // or an empty extra 3rd+ draft/archived copy), keep the best 2 (Part 1 & Part 2) and remove the extra(s).
    const remaining = ranked.filter((tb) => !removedIds.has(tb.id));
    if (remaining.length > 2) {
      const sample = remaining[0];
      const clsName = (classLabelLookup?.get(sample.classId) || sample.classId).toLowerCase();
      const subName = (subjectLabelLookup?.get(sample.subjectId) || sample.subjectId).toLowerCase();
      const isClass1 =
        clsName.includes('class 1') || clsName === 'class-1' || clsName.includes('grade 1');
      const isClass1English = isClass1 && subName.includes('english');
      const isClass1Kannada =
        isClass1 && (subName.includes('kannada') || subName.includes('ಕನ್ನಡ'));

      // Prefer keeping explicit Part 1 & Part 2 first, then richest books
      const sortedKeepPriority = [...remaining].sort((a, b) => {
        const pa = detectExplicitPartNumber(a);
        const pb = detectExplicitPartNumber(b);
        const aIs12 = pa === 1 || pa === 2 ? 1 : 0;
        const bIs12 = pb === 1 || pb === 2 ? 1 : 0;
        if (aIs12 !== bIs12) return bIs12 - aIs12;
        const scoreDiff =
          scoreTextbookRichness(b, unitCounts, lessonCounts) -
          scoreTextbookRichness(a, unitCounts, lessonCounts);
        if (scoreDiff !== 0) return scoreDiff;
        return getTextbookCreatedMillis(a) - getTextbookCreatedMillis(b);
      });

      const keepers = sortedKeepPriority.slice(0, 2);
      const extras = sortedKeepPriority.slice(2);

      for (const extra of extras) {
        const extraLessons = lessonCounts.get(extra.id) ?? 0;
        const explicitPart = detectExplicitPartNumber(extra);
        const shouldRemoveExtra =
          isClass1English ||
          isClass1Kannada ||
          extra.status === 'archived' ||
          extraLessons === 0 ||
          (explicitPart !== null && explicitPart >= 3);

        if (shouldRemoveExtra) {
          removals.push({
            book: extra,
            reason: isClass1English
              ? 'Extra Part 3+ repeat in Class 1 English (keeping Part 1 & Part 2)'
              : isClass1Kannada
              ? 'Extra Part 3+ repeat in Class 1 Kannada (keeping Part 1 & Part 2)'
              : 'Extra redundant textbook beyond Part 1 & Part 2',
            keptBookId: keepers[0].id,
          });
          removedIds.add(extra.id);
        }
      }
    }
  }

  return removals;
}

/**
 * Normalizes a unit or lesson title by stripping leading "Unit 1:", "Chapter 1:", "Lesson 1:",
 * or "ಘಟಕ 1:" prefixes so repeating units/lessons are cleanly detected and merged.
 */
export function normalizeCurriculumTitleKey(title?: string): string {
  const knDigitMap: Record<string, string> = {
    '೦': '0',
    '೧': '1',
    '೨': '2',
    '೩': '3',
    '೪': '4',
    '೫': '5',
    '೬': '6',
    '೭': '7',
    '೮': '8',
    '೯': '9',
  };
  return (title || '')
    .toLowerCase()
    .replace(/[೦-೯]/g, (d) => knDigitMap[d] || d)
    .replace(/\s*\((?:ಪದ್ಯ|ಗದ್ಯ|ಕಥೆ|ಕವಿತೆ|poem|story|prose)\)\s*/gi, ' ')
    .replace(/^(?:unit|chapter|lesson|poem|story|ಘಟಕ|ಪಾಠ|ಅಧ್ಯಾಯ|ಪದ್ಯ)\s*[-–:.]?\s*\d*\s*[-–:.]?\s*/i, '')
    .replace(/ಹೂಜೋಟ/g, 'ಹೂದೋಟ')
    .replace(/ಆಟದ\s*ಆಟ/g, 'ಊಟದ ಆಟ')
    .replace(/ಓದುವನಮ್ಮಿ?/g, 'ಓಡುವನಮ್ಮ')
    .replace(/ಜನ್ಮ\s*ದಿನ/g, 'ಜನುಮ ದಿನ')
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
    .trim();
}

export interface DeduplicatedSubjectCatalog {
  books: Textbook[];
  units: Unit[];
  lessons: Lesson[];
  /** Maps any merged duplicate unit ID to its kept canonical unit ID. */
  unitIdRemap: Map<string, string>;
}

/**
 * Deduplicates textbooks (keeping Part 1 & Part 2 cleanly), eliminates repeating units inside
 * the same textbook (e.g. duplicate Part 1 Unit 1/2 entries), and merges lessons cleanly under
 * each canonical unit without duplicating lesson titles.
 */
export function dedupeSubjectCatalog(
  books: Textbook[],
  units: Unit[],
  lessons: Lesson[],
  publishedPackageLessonIds?: Set<string>
): DeduplicatedSubjectCatalog {
  // 1. Remove duplicate / redundant extra textbooks first (keeps Part 1 & Part 2)
  const dupBooks = findDuplicateOrExtraTextbooks(books, units, lessons);
  const removedBookIds = new Set(dupBooks.map((d) => d.book.id));
  const keptBooks = books.filter((b) => !removedBookIds.has(b.id));
  const keptBookIds = new Set(keptBooks.map((b) => b.id));

  // Count lessons per unit for richness scoring and track lesson titles for continuation detection
  const lessonCountByUnit = new Map<string, number>();
  const pkgCountByUnit = new Map<string, number>();
  const lessonTitlesByUnit = new Map<string, Set<string>>();
  for (const l of lessons) {
    lessonCountByUnit.set(l.unitId, (lessonCountByUnit.get(l.unitId) ?? 0) + 1);
    if (publishedPackageLessonIds?.has(l.id)) {
      pkgCountByUnit.set(l.unitId, (pkgCountByUnit.get(l.unitId) ?? 0) + 1);
    }
    const nt = normalizeCurriculumTitleKey(l.titleEn || l.title || l.titleKn);
    if (nt) {
      let set = lessonTitlesByUnit.get(l.unitId);
      if (!set) {
        set = new Set<string>();
        lessonTitlesByUnit.set(l.unitId, set);
      }
      set.add(nt);
    }
  }

  const scoreUnit = (u: Unit): number => {
    let score = 0;
    if (u.status === 'published') score += 500;
    score += (pkgCountByUnit.get(u.id) ?? 0) * 100;
    score += (lessonCountByUnit.get(u.id) ?? 0) * 20;
    if (u.titleKn && u.titleKn.trim()) score += 10;
    if (u.startPage) score += 5;
    if (u.coverImageUrl) score += 4;
    return score;
  };

  // 2. Deduplicate units per textbook (by normalized title AND by unitNumber),
  // AND prevent a later Part book (e.g. Part 2) from repeating an identical Unit already owned by Part 1
  const annotatedOrder = annotateSubjectTextbooks(keptBooks);
  const bookOrderIndex = new Map<string, number>();
  annotatedOrder.forEach((item, idx) => bookOrderIndex.set(item.book.id, idx));

  const validUnits = units.filter((u) => keptBookIds.has(u.textbookId));
  const rankedUnits = [...validUnits].sort((a, b) => {
    const ba = bookOrderIndex.get(a.textbookId) ?? 99;
    const bb = bookOrderIndex.get(b.textbookId) ?? 99;
    if (ba !== bb) return ba - bb;
    const diff = scoreUnit(b) - scoreUnit(a);
    if (diff !== 0) return diff;
    return (a.displayOrder ?? a.unitNumber) - (b.displayOrder ?? b.unitNumber);
  });

  const keptUnits: Unit[] = [];
  const unitIdRemap = new Map<string, string>();
  const seenByBookAndTitle = new Map<string, Unit>();
  const seenByBookAndNum = new Map<string, Unit>();
  const seenAcrossBooksByUnitSignature = new Map<string, Unit>();

  for (const u of rankedUnits) {
    const normTitle = normalizeCurriculumTitleKey(u.titleEn || u.title || u.titleKn);
    const titleKey = normTitle ? `${u.textbookId}__title__${normTitle}` : '';
    const numKey = `${u.textbookId}__num__${u.unitNumber}`;
    const crossBookSig = normTitle ? `${u.unitNumber}__${normTitle}` : '';

    const existingSameBookMatch =
      (titleKey ? seenByBookAndTitle.get(titleKey) : undefined) ||
      seenByBookAndNum.get(numKey);

    if (existingSameBookMatch) {
      unitIdRemap.set(u.id, existingSameBookMatch.id);
      continue;
    }

    // If an earlier textbook (e.g. Part 1) already has this exact same Unit Number + Unit Title,
    // skip the cross-book duplicate ONLY when this later unit has NO new continuation lessons
    // (e.g., Part 2 Unit 2: Life Around Us containing "A Farm" MUST remain visible in Part 2!).
    const earlierBookOwner = crossBookSig
      ? seenAcrossBooksByUnitSignature.get(crossBookSig)
      : undefined;
    const candidateTitles = lessonTitlesByUnit.get(u.id);
    const earlierTitles = earlierBookOwner ? lessonTitlesByUnit.get(earlierBookOwner.id) : undefined;
    const hasContinuationLessons = Boolean(
      candidateTitles &&
        Array.from(candidateTitles).some((t) => !earlierTitles?.has(t))
    );
    if (
      earlierBookOwner &&
      earlierBookOwner.textbookId !== u.textbookId &&
      (lessonCountByUnit.get(earlierBookOwner.id) ?? 0) > 0 &&
      !hasContinuationLessons
    ) {
      unitIdRemap.set(u.id, earlierBookOwner.id);
      continue;
    }

    keptUnits.push(u);
    unitIdRemap.set(u.id, u.id);
    if (titleKey) seenByBookAndTitle.set(titleKey, u);
    seenByBookAndNum.set(numKey, u);
    if (crossBookSig && !seenAcrossBooksByUnitSignature.has(crossBookSig)) {
      seenAcrossBooksByUnitSignature.set(crossBookSig, u);
    }
  }

  keptUnits.sort((a, b) => {
    const ba = bookOrderIndex.get(a.textbookId) ?? 99;
    const bb = bookOrderIndex.get(b.textbookId) ?? 99;
    if (ba !== bb) return ba - bb;
    const ua = Number(a.unitNumber);
    const ub = Number(b.unitNumber);
    if (ua !== ub) return ua - ub;
    return Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0);
  });

  const keptUnitIds = new Set(keptUnits.map((u) => u.id));

  // 3. Remap lessons onto canonical units & deduplicate repeated/sub-section lessons within each unit
  const scoreLesson = (l: Lesson): number => {
    let score = 0;
    if (publishedPackageLessonIds?.has(l.id)) score += 1000;
    if (l.publicationStatus === 'published') score += 200;
    if (l.titleKn && l.titleKn.trim()) score += 15;
    if (Array.isArray(l.originalImages) && l.originalImages.length > 0) score += 10;
    if (typeof l.startPage === 'number' && typeof l.endPage === 'number' && l.endPage >= l.startPage) {
      score += Math.min(80, (l.endPage - l.startPage + 1) * 2);
    }
    return score;
  };

  const remappedLessons: Lesson[] = [];
  for (const l of lessons) {
    const targetUnitId = unitIdRemap.get(l.unitId) ?? l.unitId;
    if (!keptUnitIds.has(targetUnitId)) continue;
    remappedLessons.push(
      targetUnitId === l.unitId ? l : { ...l, unitId: targetUnitId }
    );
  }

  const rankedLessons = [...remappedLessons].sort((a, b) => {
    const diff = scoreLesson(b) - scoreLesson(a);
    if (diff !== 0) return diff;
    return a.lessonSequence - b.lessonSequence;
  });

  const nonDupLessons: Lesson[] = [];
  const seenLessonKeys = new Set<string>();
  for (const l of rankedLessons) {
    const normTitle = normalizeCurriculumTitleKey(l.titleEn || l.title || l.titleKn);
    const dedupeKey = normTitle
      ? `${l.unitId}__${normTitle}`
      : `${l.unitId}__seq__${l.lessonSequence}`;
    if (seenLessonKeys.has(dedupeKey)) continue;
    seenLessonKeys.add(dedupeKey);
    nonDupLessons.push(l);
  }

  // Collapse overlapping/contained AI sub-section fragments (e.g. "Parts of the Body" 15-21
  // inside "Two Little Hands" 13-26, or "Alphabet and Phonics" 22-31 spanned by 13-26 + 27-58)
  const keptLessons: Lesson[] = nonDupLessons.filter((candidate) => {
    const sp = candidate.startPage;
    const ep = candidate.endPage;
    if (typeof sp !== 'number' || typeof ep !== 'number' || ep < sp) return true;

    const candidateLen = ep - sp + 1;
    const widerSiblings = nonDupLessons.filter((other) => {
      if (other.id === candidate.id || other.unitId !== candidate.unitId) return false;
      const osp = other.startPage;
      const oep = other.endPage;
      if (typeof osp !== 'number' || typeof oep !== 'number' || oep < osp) return false;
      const otherLen = oep - osp + 1;
      // Exact same range with worse score OR strictly wider chapter span
      return (
        otherLen > candidateLen ||
        (otherLen === candidateLen && scoreLesson(other) > scoreLesson(candidate))
      );
    });

    if (widerSiblings.length === 0) return true;

    const hasStrictlyWiderSibling = widerSiblings.some(
      (w) => (w.endPage as number) - (w.startPage as number) + 1 > candidateLen
    );
    if (publishedPackageLessonIds?.has(candidate.id) && !hasStrictlyWiderSibling) {
      return true;
    }

    let coveredPages = 0;
    for (let p = sp; p <= ep; p++) {
      if (
        widerSiblings.some(
          (w) => typeof w.startPage === 'number' && typeof w.endPage === 'number' && p >= w.startPage && p <= w.endPage
        )
      ) {
        coveredPages++;
      }
    }
    // If >= 85% of this fragment's pages are already covered by wider canonical chapter(s), hide the fragment
    return coveredPages / candidateLen < 0.85;
  });

  keptLessons.sort((a, b) => (a.startPage ?? 9999) - (b.startPage ?? 9999) || a.lessonSequence - b.lessonSequence);

  // Class 1 English (Mridang) curriculum alignment:
  // Part 1 -> Unit 1: My Family and Me (Two Little Hands, Greetings)
  //        -> Unit 2: Life Around Us (Lesson 1: Picture Time, Lesson 2: The Cap-seller and the Monkeys)
  // Part 2 -> Unit 2: Life Around Us (Lesson 3: A Farm, pp. 5–13) — FIRST unit of Part 2
  //        -> Unit 3: Food (Fun with Pictures, The Food We Eat, pp. 14–35)
  //        -> Unit 4: Seasons (The Four Seasons, Anandi's Rainbow, pp. 36–48)
  const isClass1EnglishCatalog = keptBooks.some(
    (b) =>
      (b.classId === 'class-1' || b.classId === '1') &&
      /eng|mridang/i.test(`${b.subjectId || ''} ${b.titleEn || ''}`)
  );
  if (isClass1EnglishCatalog && annotatedOrder.length >= 2) {
    const part1Book = annotatedOrder[0].book;
    const part2Book = annotatedOrder[1].book;
    const isAFarmLesson = (l: Lesson) =>
      /\ba\s+farm\b/i.test(`${l.titleEn || ''} ${l.title || ''} ${l.slug || ''}`);
    const isPictureTimeLesson = (l: Lesson) =>
      /\bpicture\s+time\b/i.test(`${l.titleEn || ''} ${l.title || ''} ${l.slug || ''}`);
    const isCapSellerLesson = (l: Lesson) =>
      /cap[\s-]*seller/i.test(`${l.titleEn || ''} ${l.title || ''} ${l.slug || ''}`);

    // Ensure Unit 3 (Food) and Unit 4 (Seasons) always sit inside Part 2 BELOW Unit 2 Lesson 3 (A Farm)
    for (let i = 0; i < keptUnits.length; i++) {
      const u = keptUnits[i];
      const uNum = Number(u.unitNumber);
      const uTitle = `${u.titleEn || ''} ${u.title || ''}`.toLowerCase();
      const isUnit3 = uNum === 3 || /\bfood\b/.test(uTitle);
      const isUnit4 = uNum === 4 || /\bseasons?\b/.test(uTitle);
      if ((isUnit3 || isUnit4) && u.textbookId === part1Book.id) {
        const targetNum = isUnit3 ? 3 : 4;
        const alreadyInPart2 = keptUnits.find(
          (other) => other.textbookId === part2Book.id && Number(other.unitNumber) === targetNum
        );
        if (!alreadyInPart2) {
          keptUnits[i] = {
            ...u,
            textbookId: part2Book.id,
            unitNumber: targetNum,
            displayOrder: targetNum,
            startPage: isUnit3 ? 14 : 36,
            endPage: isUnit3 ? 35 : 48,
          };
          for (let j = 0; j < keptLessons.length; j++) {
            if (keptLessons[j].unitId === u.id) {
              keptLessons[j] = { ...keptLessons[j], textbookId: part2Book.id };
            }
          }
        }
      }
    }

    const aFarmLessons = keptLessons.filter(isAFarmLesson);
    if (aFarmLessons.length > 0) {
      const part1Unit2 = keptUnits.find(
        (u) =>
          u.textbookId === part1Book.id &&
          (Number(u.unitNumber) === 2 || /life\s+around\s+us/i.test(`${u.titleEn || ''} ${u.title || ''}`))
      );
      let part2Unit2 = keptUnits.find(
        (u) =>
          u.textbookId === part2Book.id &&
          (Number(u.unitNumber) === 2 || /life\s+around\s+us/i.test(`${u.titleEn || ''} ${u.title || ''}`))
      );

      if (!part2Unit2) {
        const template = part1Unit2 || keptUnits.find((u) => u.textbookId === part2Book.id);
        if (template) {
          part2Unit2 = {
            ...template,
            id: 'c1-eng-part2-unit-2-life-around-us',
            textbookId: part2Book.id,
            unitNumber: 2,
            displayOrder: 2,
            slug: 'life-around-us-part-2',
            title: 'Unit 2: Life Around Us',
            titleEn: 'Unit 2: Life Around Us',
            titleKn: template.titleKn || 'ಘಟಕ 2: ನಮ್ಮ ಸುತ್ತಲಿನ ಜೀವಜಗತ್ತು',
            startPage: 5,
            endPage: 13,
            status: 'published',
          };
          keptUnits.push(part2Unit2);
        }
      } else {
        const patched: Unit = {
          ...part2Unit2,
          unitNumber: 2,
          displayOrder: 2,
          startPage: part2Unit2.startPage === 41 || !part2Unit2.startPage ? 5 : part2Unit2.startPage,
          endPage: part2Unit2.endPage === 46 || !part2Unit2.endPage ? 13 : part2Unit2.endPage,
          ...(part1Unit2 && part2Unit2.slug === part1Unit2.slug
            ? { slug: 'life-around-us-part-2' }
            : {}),
        };
        const idx = keptUnits.findIndex((u) => u.id === part2Unit2!.id);
        if (idx >= 0) keptUnits[idx] = patched;
        part2Unit2 = patched;
      }

      if (part2Unit2) {
        const bestAFarmId = [...aFarmLessons].sort(
          (a, b) => scoreLesson(b) - scoreLesson(a)
        )[0]?.id;
        for (let i = keptLessons.length - 1; i >= 0; i--) {
          const l = keptLessons[i];
          if (isAFarmLesson(l)) {
            if (l.id !== bestAFarmId) {
              keptLessons.splice(i, 1);
              continue;
            }
            keptLessons[i] = {
              ...l,
              textbookId: part2Book.id,
              unitId: part2Unit2.id,
              lessonSequence: 3,
              startPage: l.startPage && l.startPage !== 41 ? l.startPage : 5,
              endPage: l.endPage && l.endPage !== 46 ? l.endPage : 13,
            };
          } else if (part1Unit2 && l.unitId === part1Unit2.id) {
            if (isPictureTimeLesson(l)) {
              keptLessons[i] = { ...l, lessonSequence: 1 };
            } else if (isCapSellerLesson(l)) {
              keptLessons[i] = { ...l, lessonSequence: 2 };
            }
          }
        }
      }
    }

    keptUnits.sort((a, b) => {
      const ba = bookOrderIndex.get(a.textbookId) ?? 99;
      const bb = bookOrderIndex.get(b.textbookId) ?? 99;
      if (ba !== bb) return ba - bb;
      const ua = Number(a.unitNumber);
      const ub = Number(b.unitNumber);
      if (ua !== ub) return ua - ub;
      return Number(a.displayOrder ?? 0) - Number(b.displayOrder ?? 0);
    });
  }

  return {
    books: keptBooks,
    units: keptUnits,
    lessons: keptLessons,
    unitIdRemap,
  };
}


