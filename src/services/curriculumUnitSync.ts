import {
  createLesson,
  createUnit,
  deleteLesson,
  deleteUnit,
  invalidateReadCache,
  listAllLessons,
  listUnitsByTextbook,
  publishLesson,
  publishTextbook,
  publishUnit,
  updateLesson,
  updateUnit,
} from './database';
import { listDocumentPages } from './documentDatabase';
import { analyzeCurriculumStructureApi } from './step4AiClient';
import { saveCurriculumAnalysis } from './step4Database';
import type {
  AcademicClass,
  DocumentRecord,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../types/models';
import type {
  CurriculumAnalysisRecord,
  IdentifiedLessonPlan,
  IdentifiedUnitPlan,
} from '../types/step4';

function normalizeTitleKey(value?: string): string {
  return (value || '')
    .trim()
    .toLowerCase()
    .replace(/^(?:unit|chapter|lesson|poem|story|ಘಟಕ|ಪಾಠ|ಅಧ್ಯಾಯ)\s*[-–:.]?\s*\d*\s*[-–:.]?\s*/i, '')
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
    .trim();
}

function clampPageRange(start?: number, end?: number): { startPage?: number; endPage?: number } {
  const sp = typeof start === 'number' && !Number.isNaN(start) && start >= 1 ? Math.min(5000, Math.round(start)) : undefined;
  const ep = typeof end === 'number' && !Number.isNaN(end) && end >= 1 ? Math.min(5000, Math.round(end)) : undefined;
  if (sp && ep && ep < sp) {
    return { startPage: sp, endPage: sp };
  }
  return { startPage: sp, endPage: ep };
}

/**
 * Creates missing Step 2 `units` and `lessons` records in Firestore for all
 * `identifiedUnits` returned by AI Curriculum Analysis, AND when `repairExisting`
 * is enabled, repairs mismatched unit/lesson titles, sequences, and page ranges
 * and cleans up stale AI-generated duplicates for that textbook.
 */
export async function syncIdentifiedUnitsToStep2(params: {
  classId: string;
  subjectId: string;
  textbookId: string;
  academicYearId?: string;
  sourceDocumentId?: string;
  medium?: string;
  identifiedUnits: IdentifiedUnitPlan[];
  existingUnits?: Unit[];
  existingLessons?: Lesson[];
  autoPublish?: boolean;
  repairExisting?: boolean;
  uid: string;
}): Promise<{
  createdUnitsCount: number;
  updatedUnitsCount: number;
  createdLessonsCount: number;
  updatedLessonsCount: number;
  removedStaleCount: number;
  updatedIdentifiedUnits: IdentifiedUnitPlan[];
}> {
  const shouldPublish = params.autoPublish !== false;
  const repairExisting = params.repairExisting !== false;
  const targetStatus = shouldPublish ? 'published' : 'draft';
  const existingUnits = params.existingUnits ?? (await listUnitsByTextbook(params.textbookId));
  const existingLessons = params.existingLessons ?? (await listAllLessons());

  const localUnits = [...existingUnits.filter((u) => u.textbookId === params.textbookId)];
  const localLessons = [...existingLessons];

  const languageMode: 'kn' | 'en' | 'kn-en' =
    params.medium === 'Kannada'
      ? 'kn'
      : params.medium === 'English'
        ? 'en'
        : 'kn-en';

  let createdUnitsCount = 0;
  let updatedUnitsCount = 0;
  let createdLessonsCount = 0;
  let updatedLessonsCount = 0;
  let removedStaleCount = 0;
  const matchedUnitIds = new Set<string>();
  const matchedLessonIds = new Set<string>();
  const updatedIdentifiedUnits: IdentifiedUnitPlan[] = [];

  for (let uIdx = 0; uIdx < params.identifiedUnits.length; uIdx++) {
    const unitPlan = params.identifiedUnits[uIdx];
    const unitNumber = Math.max(1, Math.round(unitPlan.unitNumber || uIdx + 1));
    const safeUnitTitleEn =
      (unitPlan.titleEn || unitPlan.title || `Unit ${unitNumber}`).trim() || `Unit ${unitNumber}`;
    const safeUnitTitle = (unitPlan.title || safeUnitTitleEn).trim() || safeUnitTitleEn;
    const unitRange = clampPageRange(unitPlan.startPage, unitPlan.endPage);

    const matchedUnit =
      (unitPlan.linkedUnitId &&
        !matchedUnitIds.has(unitPlan.linkedUnitId) &&
        localUnits.find((u) => u.id === unitPlan.linkedUnitId)) ||
      localUnits.find(
        (u) =>
          !matchedUnitIds.has(u.id) &&
          (u.unitNumber === unitNumber ||
            (normalizeTitleKey(u.titleEn) !== '' &&
              normalizeTitleKey(u.titleEn) === normalizeTitleKey(safeUnitTitleEn)))
      );

    let unitId = matchedUnit?.id || '';
    if (!unitId) {
      unitId = await createUnit({
        classId: params.classId,
        subjectId: params.subjectId,
        textbookId: params.textbookId,
        academicYearId: params.academicYearId || undefined,
        unitNumber,
        title: safeUnitTitle,
        titleEn: safeUnitTitleEn,
        titleKn: unitPlan.titleKn?.trim() || undefined,
        description: unitPlan.summary?.trim() || undefined,
        startPage: unitRange.startPage,
        endPage: unitRange.endPage,
        displayOrder: unitNumber,
        status: targetStatus,
        sourceDocumentId: params.sourceDocumentId || undefined,
        origin: 'ai_generated',
        reviewStatus: 'pending_review',
        uid: params.uid,
      });
      createdUnitsCount++;
      localUnits.push({
        id: unitId,
        classId: params.classId,
        subjectId: params.subjectId,
        textbookId: params.textbookId,
        academicYearId: params.academicYearId,
        unitNumber,
        slug: `unit-${unitNumber}`,
        title: safeUnitTitle,
        titleEn: safeUnitTitleEn,
        titleKn: unitPlan.titleKn,
        description: unitPlan.summary,
        startPage: unitRange.startPage,
        endPage: unitRange.endPage,
        displayOrder: unitNumber,
        status: targetStatus,
        sourceDocumentId: params.sourceDocumentId,
        origin: 'ai_generated',
        reviewStatus: 'pending_review',
        createdBy: params.uid,
      });
    } else if (matchedUnit) {
      const unitChanged =
        matchedUnit.unitNumber !== unitNumber ||
        matchedUnit.titleEn.trim() !== safeUnitTitleEn ||
        matchedUnit.title.trim() !== safeUnitTitle ||
        (unitPlan.titleKn?.trim() && (matchedUnit.titleKn || '').trim() !== unitPlan.titleKn.trim()) ||
        (unitRange.startPage !== undefined && matchedUnit.startPage !== unitRange.startPage) ||
        (unitRange.endPage !== undefined && matchedUnit.endPage !== unitRange.endPage) ||
        (shouldPublish && matchedUnit.status === 'draft');

      if (repairExisting && unitChanged) {
        const nextStatus =
          matchedUnit.status === 'archived'
            ? 'archived'
            : shouldPublish
              ? 'published'
              : matchedUnit.status;
        await updateUnit(matchedUnit.id, {
          classId: params.classId,
          subjectId: params.subjectId,
          textbookId: params.textbookId,
          academicYearId: params.academicYearId || matchedUnit.academicYearId,
          unitNumber,
          title: safeUnitTitle,
          titleEn: safeUnitTitleEn,
          titleKn: unitPlan.titleKn?.trim() || matchedUnit.titleKn,
          description: unitPlan.summary?.trim() || matchedUnit.description,
          startPage: unitRange.startPage ?? matchedUnit.startPage,
          endPage: unitRange.endPage ?? matchedUnit.endPage,
          coverImageUrl: matchedUnit.coverImageUrl,
          displayOrder: unitNumber,
          status: nextStatus,
          sourceDocumentId: params.sourceDocumentId || matchedUnit.sourceDocumentId,
          origin: matchedUnit.origin,
          reviewStatus: matchedUnit.reviewStatus,
          uid: params.uid,
        }).catch(() => undefined);
        matchedUnit.unitNumber = unitNumber;
        matchedUnit.title = safeUnitTitle;
        matchedUnit.titleEn = safeUnitTitleEn;
        matchedUnit.startPage = unitRange.startPage ?? matchedUnit.startPage;
        matchedUnit.endPage = unitRange.endPage ?? matchedUnit.endPage;
        matchedUnit.status = nextStatus;
        updatedUnitsCount++;
      } else if (shouldPublish && matchedUnit.status === 'draft') {
        await publishUnit(matchedUnit.id, params.uid).catch(() => undefined);
        matchedUnit.status = 'published';
      }
    }
    matchedUnitIds.add(unitId);

    const updatedLessons: IdentifiedLessonPlan[] = [];
    const lessonPlans = Array.isArray(unitPlan.lessons) ? unitPlan.lessons : [];
    for (let lIdx = 0; lIdx < lessonPlans.length; lIdx++) {
      const lp = lessonPlans[lIdx];
      const seq = Math.max(1, Math.round(lp.lessonSequence || lIdx + 1));
      const safeLessonTitleEn =
        (lp.titleEn || lp.title || `Lesson ${seq}`).trim() || `Lesson ${seq}`;
      const safeLessonTitle = (lp.title || safeLessonTitleEn).trim() || safeLessonTitleEn;
      const lessonRange = clampPageRange(lp.startPage, lp.endPage);

      const normEn = normalizeTitleKey(safeLessonTitleEn);
      const normRaw = normalizeTitleKey(safeLessonTitle);
      const matchedLesson =
        (lp.linkedLessonId &&
          !matchedLessonIds.has(lp.linkedLessonId) &&
          localLessons.find((l) => l.id === lp.linkedLessonId)) ||
        localLessons.find(
          (l) =>
            !matchedLessonIds.has(l.id) &&
            l.unitId === unitId &&
            ((normEn !== '' && normalizeTitleKey(l.titleEn) === normEn) ||
              (normRaw !== '' && normalizeTitleKey(l.title) === normRaw) ||
              (normEn !== '' && normalizeTitleKey(l.title) === normEn))
        ) ||
        (repairExisting
          ? localLessons.find(
              (l) =>
                !matchedLessonIds.has(l.id) &&
                l.unitId === unitId &&
                l.lessonSequence === seq
            )
          : undefined);

      let lessonId = matchedLesson?.id || '';
      if (!lessonId) {
        lessonId = await createLesson({
          classId: params.classId,
          subjectId: params.subjectId,
          textbookId: params.textbookId,
          unitId,
          academicYearId: params.academicYearId || undefined,
          title: safeLessonTitle,
          titleEn: safeLessonTitleEn,
          titleKn: lp.titleKn?.trim() || undefined,
          description: lp.summary?.trim() || undefined,
          startPage: lessonRange.startPage,
          endPage: lessonRange.endPage,
          lessonSequence: seq,
          languageMode,
          publicationStatus: targetStatus,
          origin: 'ai_generated',
          reviewStatus: 'pending_review',
          uid: params.uid,
        });
        createdLessonsCount++;
        localLessons.push({
          id: lessonId,
          classId: params.classId,
          subjectId: params.subjectId,
          textbookId: params.textbookId,
          unitId,
          academicYearId: params.academicYearId,
          slug: `lesson-${seq}`,
          title: safeLessonTitle,
          titleEn: safeLessonTitleEn,
          titleKn: lp.titleKn,
          description: lp.summary,
          startPage: lessonRange.startPage,
          endPage: lessonRange.endPage,
          lessonSequence: seq,
          languageMode,
          status: shouldPublish ? 'active' : 'draft',
          publicationStatus: targetStatus,
          origin: 'ai_generated',
          reviewStatus: 'pending_review',
          createdBy: params.uid,
        });
      } else if (matchedLesson) {
        const lessonChanged =
          matchedLesson.unitId !== unitId ||
          matchedLesson.lessonSequence !== seq ||
          matchedLesson.titleEn.trim() !== safeLessonTitleEn ||
          matchedLesson.title.trim() !== safeLessonTitle ||
          (lp.titleKn?.trim() && (matchedLesson.titleKn || '').trim() !== lp.titleKn.trim()) ||
          (lessonRange.startPage !== undefined && matchedLesson.startPage !== lessonRange.startPage) ||
          (lessonRange.endPage !== undefined && matchedLesson.endPage !== lessonRange.endPage) ||
          (shouldPublish && matchedLesson.publicationStatus === 'draft');

        if (repairExisting && lessonChanged) {
          const nextPubStatus =
            matchedLesson.publicationStatus === 'archived'
              ? 'archived'
              : shouldPublish
                ? 'published'
                : matchedLesson.publicationStatus;
          await updateLesson(matchedLesson.id, {
            classId: params.classId,
            subjectId: params.subjectId,
            textbookId: params.textbookId,
            unitId,
            academicYearId: params.academicYearId || matchedLesson.academicYearId,
            title: safeLessonTitle,
            titleEn: safeLessonTitleEn,
            titleKn: lp.titleKn?.trim() || matchedLesson.titleKn,
            description: lp.summary?.trim() || matchedLesson.description,
            startPage: lessonRange.startPage ?? matchedLesson.startPage,
            endPage: lessonRange.endPage ?? matchedLesson.endPage,
            lessonSequence: seq,
            learningObjectives: matchedLesson.learningObjectives,
            originalImages: matchedLesson.originalImages,
            contentRef: matchedLesson.contentRef,
            languageMode: matchedLesson.languageMode || languageMode,
            publicationStatus: nextPubStatus,
            origin: matchedLesson.origin,
            reviewStatus: matchedLesson.reviewStatus,
            uid: params.uid,
          }).catch(() => undefined);
          matchedLesson.unitId = unitId;
          matchedLesson.lessonSequence = seq;
          matchedLesson.title = safeLessonTitle;
          matchedLesson.titleEn = safeLessonTitleEn;
          matchedLesson.startPage = lessonRange.startPage ?? matchedLesson.startPage;
          matchedLesson.endPage = lessonRange.endPage ?? matchedLesson.endPage;
          matchedLesson.publicationStatus = nextPubStatus;
          updatedLessonsCount++;
        } else if (shouldPublish && matchedLesson.publicationStatus === 'draft') {
          await publishLesson(matchedLesson.id, params.uid).catch(() => undefined);
          matchedLesson.publicationStatus = 'published';
          matchedLesson.status = 'active';
        }
      }
      matchedLessonIds.add(lessonId);

      updatedLessons.push({
        ...lp,
        linkedLessonId: lessonId,
      });
    }

    updatedIdentifiedUnits.push({
      ...unitPlan,
      linkedUnitId: unitId,
      lessons: updatedLessons,
    });
  }

  // Clean up stale AI-generated units/lessons for this textbook that were replaced by a fresh full-book scan
  if (repairExisting && params.identifiedUnits.length > 0) {
    const bookUnitIds = new Set(localUnits.map((u) => u.id));
    for (const oldLesson of localLessons) {
      const belongsToThisBook =
        oldLesson.textbookId === params.textbookId || bookUnitIds.has(oldLesson.unitId);
      if (
        belongsToThisBook &&
        !matchedLessonIds.has(oldLesson.id) &&
        oldLesson.origin === 'ai_generated'
      ) {
        await deleteLesson(oldLesson.id).catch(() => undefined);
        removedStaleCount++;
      }
    }

    for (const oldUnit of localUnits) {
      if (
        oldUnit.textbookId === params.textbookId &&
        !matchedUnitIds.has(oldUnit.id) &&
        oldUnit.origin === 'ai_generated'
      ) {
        const remainingLessons = localLessons.filter(
          (l) => l.unitId === oldUnit.id && matchedLessonIds.has(l.id)
        );
        if (remainingLessons.length === 0) {
          await deleteUnit(oldUnit.id).catch(() => undefined);
          removedStaleCount++;
        }
      }
    }
  }

  invalidateReadCache('units', 'lessons', 'textbooks', 'dashboardStats');

  return {
    createdUnitsCount,
    updatedUnitsCount,
    createdLessonsCount,
    updatedLessonsCount,
    removedStaleCount,
    updatedIdentifiedUnits,
  };
}

/**
 * Reads extracted pages of a textbook's linked PDF, runs AI Curriculum Structure Analysis,
 * saves the analysis record, and immediately creates, repairs & publishes all detected Units & Lessons.
 */
export async function detectAndSyncUnitsFromTextbookPdf(params: {
  textbook: Textbook;
  classObj?: AcademicClass | null;
  subjectObj?: Subject | null;
  documentRecord?: DocumentRecord | null;
  uid: string;
}): Promise<{
  createdUnitsCount: number;
  updatedUnitsCount: number;
  createdLessonsCount: number;
  updatedLessonsCount: number;
  removedStaleCount: number;
  totalIdentifiedUnits: number;
  summaryMessage: string;
}> {
  const sourceDocId = params.textbook.sourceDocumentId || params.documentRecord?.id;
  if (!sourceDocId) {
    throw new Error('This textbook does not have a linked PDF document yet.');
  }

  const allPages = await listDocumentPages(sourceDocId);
  if (allPages.length === 0) {
    throw new Error(
      'No extracted pages were found for this PDF yet. Please verify extraction in PDF Library first.'
    );
  }

  if (params.textbook.status !== 'published' && params.textbook.status !== 'archived') {
    await publishTextbook(params.textbook.id, params.uid).catch(() => undefined);
  }

  const sortedPages = [...allPages].sort((a, b) => a.pageNumber - b.pageNumber);
  const startPage = sortedPages[0].pageNumber;
  const endPage = sortedPages[sortedPages.length - 1].pageNumber;

  const result = await analyzeCurriculumStructureApi({
    className: params.classObj?.nameEn || params.textbook.classId,
    gradeNumber: params.classObj?.gradeNumber || 1,
    subjectName: params.subjectObj?.nameEn || params.textbook.subjectId,
    medium: params.textbook.medium || params.documentRecord?.medium || 'Bilingual',
    textbookTitle: params.textbook.titleEn,
    textbookPages: sortedPages.map((p) => ({
      pageNumber: p.pageNumber,
      text:
        (p.ocrText && p.ocrText.trim().length > p.rawText.trim().length
          ? p.ocrText
          : p.rawText) || '',
      imageCount: p.imageCount,
      pageType: p.pageType,
    })),
    lbaPages: [],
  });

  const syncRes = await syncIdentifiedUnitsToStep2({
    classId: params.textbook.classId,
    subjectId: params.textbook.subjectId,
    textbookId: params.textbook.id,
    academicYearId: params.textbook.academicYearId,
    sourceDocumentId: sourceDocId,
    medium: params.textbook.medium || params.documentRecord?.medium || 'Bilingual',
    identifiedUnits: result.identifiedUnits,
    autoPublish: true,
    repairExisting: true,
    uid: params.uid,
  });

  const analysisId = `analysis-${sourceDocId}`;
  const record: Omit<CurriculumAnalysisRecord, 'createdAt' | 'updatedAt'> = {
    id: analysisId,
    classId: params.textbook.classId,
    subjectId: params.textbook.subjectId,
    academicYearId: params.textbook.academicYearId || undefined,
    textbookId: params.textbook.id,
    sourceDocumentId: sourceDocId,
    textbookPageRange: { startPage, endPage },
    medium: params.textbook.medium || params.documentRecord?.medium || 'Bilingual',
    status: 'NEEDS_REVIEW',
    pedagogyProfile: result.pedagogyProfile,
    identifiedUnits: syncRes.updatedIdentifiedUnits,
    unreadablePages: result.unreadablePages,
    lbaExtractedCount: 0,
    generatedLessonPackageIds: [],
    summaryMessage: result.summaryMessage,
    createdBy: params.uid,
    updatedBy: params.uid,
  };

  await saveCurriculumAnalysis(record, params.uid);

  return {
    createdUnitsCount: syncRes.createdUnitsCount,
    updatedUnitsCount: syncRes.updatedUnitsCount,
    createdLessonsCount: syncRes.createdLessonsCount,
    updatedLessonsCount: syncRes.updatedLessonsCount,
    removedStaleCount: syncRes.removedStaleCount,
    totalIdentifiedUnits: result.identifiedUnits.length,
    summaryMessage: result.summaryMessage,
  };
}
