import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  Globe,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Modal } from '../../components/Modal';
import { SafeImage } from '../../components/SafeImage';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { isFirebaseConfigured } from '../../firebase/config';
import {
  archiveTextbook,
  createTextbook,
  deleteTextbook,
  listAcademicYears,
  listAllClasses,
  listAllLessons,
  listAllSubjects,
  listAllTextbooks,
  listAllUnits,
  publishAllActiveTextbooksAndCatalog,
  publishTextbookWithCatalog,
  repairClass1EnglishCatalogOnce,
  repairClass1KannadaCatalogOnce,
  updateTextbook,
} from '../../services/database';
import {
  archiveDocumentRecord,
  listAllDocuments,
  normalizeDocCategory,
  updateDocumentMetadata,
} from '../../services/documentDatabase';
import {
  detectAndSyncUnitsFromTextbookPdf,
  syncIdentifiedUnitsToStep2,
} from '../../services/curriculumUnitSync';
import { listCurriculumAnalyses, saveCurriculumAnalysis } from '../../services/step4Database';
import type {
  AcademicClass,
  AcademicYear,
  DocumentRecord,
  Lesson,
  Subject,
  Textbook,
  TextbookMedium,
  Unit,
} from '../../types/models';
import type { CurriculumAnalysisRecord } from '../../types/step4';
import {
  annotateSubjectTextbooks,
  detectExplicitPartNumber,
  findDuplicateOrExtraTextbooks,
  formatTextbookCountSummary,
  normalizeTextbookTitleKey,
} from '../../utils/textbookParts';

export function TextbooksPage() {
  const { profile } = useAuth();
  const { tc } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [syncingPdfs, setSyncingPdfs] = useState(false);
  const [detectingBookId, setDetectingBookId] = useState<string | null>(null);
  const [publishingAll, setPublishingAll] = useState(false);
  const [publishingBookId, setPublishingBookId] = useState<string | null>(null);
  const [savingMetaDocId, setSavingMetaDocId] = useState<string | null>(null);
  const [inlineMetaDrafts, setInlineMetaDrafts] = useState<
    Record<string, { classId: string; subjectId: string }>
  >({});
  const syncInFlightRef = useRef(false);

  // Filters (default to 'active' so archived textbooks never inflate part counts)
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [filterStatus, setFilterStatus] = useState('active');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Textbook | null>(null);
  const [detailBook, setDetailBook] = useState<Textbook | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Textbook | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Textbook | null>(null);
  const dedupeRanRef = useRef(false);
  const autoPublishRanRef = useRef(false);

  // Form fields
  const [titleEn, setTitleEn] = useState('');
  const [titleKn, setTitleKn] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [academicYearId, setAcademicYearId] = useState('');
  const [board, setBoard] = useState('Karnataka State Syllabus (DSERT)');
  const [medium, setMedium] = useState<TextbookMedium>('English');
  const [publisher, setPublisher] = useState('KTBS');
  const [edition, setEdition] = useState('');
  const [publicationYear, setPublicationYear] = useState('2026');
  const [totalPages, setTotalPages] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [sourceDocumentId, setSourceDocumentId] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('published');
  const [formError, setFormError] = useState<string | null>(null);

  const isSyncableUnlinkedTextbookDoc = (
    d: DocumentRecord,
    existingBooks: Textbook[]
  ): boolean => {
    if (normalizeDocCategory(d.docType) !== 'TEXTBOOK') return false;
    if (
      d.status === 'archived' ||
      d.status === 'failed' ||
      d.processingStatus === 'FAILED' ||
      d.processingStatus === 'CANCELLED'
    ) {
      return false;
    }
    if (!d.classId || !d.subjectId) return false;
    const alreadyLinked = existingBooks.some(
      (tb) => tb.sourceDocumentId === d.id || tb.id === d.associatedTextbookId
    );
    if (alreadyLinked) return false;

    const rawTitle = (
      d.title ||
      d.originalFileName.replace(/\.pdf$/i, '') ||
      'Uploaded Textbook'
    ).trim();
    const normTitle = normalizeTextbookTitleKey(rawTitle);
    const docPart = detectExplicitPartNumber({
      id: d.id,
      classId: d.classId,
      subjectId: d.subjectId,
      titleEn: rawTitle,
      edition: d.edition,
      status: 'draft',
    } as Textbook);

    const activeSameGroup = existingBooks.filter(
      (tb) =>
        tb.status !== 'archived' &&
        tb.classId === d.classId &&
        tb.subjectId === d.subjectId
    );

    // Skip if already covered by same title or same explicit part number
    const duplicateByTitleOrPart = activeSameGroup.some((tb) => {
      if (normTitle && normalizeTextbookTitleKey(tb.titleEn) === normTitle) return true;
      if (docPart !== null && detectExplicitPartNumber(tb) === docPart) return true;
      return false;
    });
    if (duplicateByTitleOrPart) return false;

    // Skip auto-creating a 3rd+ textbook when Part 1 & Part 2 already exist for this Class + Subject
    if (activeSameGroup.length >= 2) {
      return false;
    }

    return true;
  };

  const syncUploadedTextbookDocs = async (
    docs: DocumentRecord[],
    existingBooks: Textbook[],
    silent = false
  ): Promise<number> => {
    if (!profile?.uid || !isFirebaseConfigured || syncInFlightRef.current) return 0;

    const workingBooks = [...existingBooks];
    const unlinkedTextbookDocs: DocumentRecord[] = [];
    for (const d of docs) {
      if (isSyncableUnlinkedTextbookDoc(d, workingBooks)) {
        unlinkedTextbookDocs.push(d);
        // Track optimistically so two identical unlinked PDFs in the same batch cannot both sync
        workingBooks.push({
          id: `pending-${d.id}`,
          classId: d.classId!,
          subjectId: d.subjectId!,
          titleEn: (d.title || d.originalFileName.replace(/\.pdf$/i, '') || 'Uploaded Textbook').trim(),
          edition: d.edition,
          sourceDocumentId: d.id,
          status: 'draft',
        } as Textbook);
      }
    }

    if (unlinkedTextbookDocs.length === 0) return 0;

    syncInFlightRef.current = true;
    setSyncingPdfs(true);
    let syncedCount = 0;
    try {
      for (const docRec of unlinkedTextbookDocs) {
        const rawMed = (docRec.medium || '').toLowerCase();
        const safeMedium: TextbookMedium =
          rawMed.includes('english') && !rawMed.includes('kannada')
            ? 'English'
            : rawMed.includes('kannada') && !rawMed.includes('english')
              ? 'Kannada'
              : 'Bilingual';
        const rawTitle = (
          docRec.title ||
          docRec.originalFileName.replace(/\.pdf$/i, '') ||
          'Uploaded Textbook'
        ).trim();
        const safeTitleEn = rawTitle.length >= 2 ? rawTitle : `Textbook ${rawTitle}`;
        const newTbId = await createTextbook({
          classId: docRec.classId!,
          subjectId: docRec.subjectId!,
          academicYearId: docRec.academicYearId || undefined,
          titleEn: safeTitleEn,
          board: docRec.board || 'Karnataka State Syllabus (DSERT)',
          medium: safeMedium,
          publisher: docRec.publisher || 'KTBS',
          edition: docRec.edition || undefined,
          totalPages: docRec.totalPages && docRec.totalPages > 0 ? docRec.totalPages : undefined,
          sourceDocumentId: docRec.id,
          status: 'published',
          uid: profile.uid,
        });
        await updateDocumentMetadata(docRec.id, {
          title: docRec.title,
          docType: 'TEXTBOOK',
          classId: docRec.classId,
          subjectId: docRec.subjectId,
          academicYearId: docRec.academicYearId,
          medium: safeMedium,
          board: docRec.board,
          publisher: docRec.publisher,
          edition: docRec.edition,
          associatedTextbookId: newTbId,
          associatedLbaDocumentId: docRec.associatedLbaDocumentId,
          uid: profile.uid,
          actorName: profile.displayName || 'Teacher',
        }).catch(() => undefined);
        syncedCount++;
      }
      if (syncedCount > 0 && !silent) {
        showToast(
          `Synced ${syncedCount} uploaded textbook PDF${syncedCount === 1 ? '' : 's'} into Textbook Manager.`,
          'success'
        );
      }
    } finally {
      syncInFlightRef.current = false;
      setSyncingPdfs(false);
    }
    return syncedCount;
  };

  const cleanupDuplicateOrExtraTextbooks = async (
    booksList: Textbook[],
    unitsList: Unit[],
    lessonsList: Lesson[],
    classesList: AcademicClass[],
    subjectsList: Subject[]
  ): Promise<number> => {
    if (!profile?.uid || !isFirebaseConfigured) return 0;
    const clsLookup = new Map(classesList.map((c) => [c.id, c.nameEn]));
    const subLookup = new Map(subjectsList.map((s) => [s.id, s.nameEn]));
    const duplicates = findDuplicateOrExtraTextbooks(
      booksList,
      unitsList,
      lessonsList,
      clsLookup,
      subLookup
    );
    if (duplicates.length === 0) return 0;

    const duplicateIds = new Set(duplicates.map((d) => d.book.id));
    const keptBooks = booksList.filter((tb) => !duplicateIds.has(tb.id));
    const keptDocIds = new Set(
      keptBooks.map((tb) => tb.sourceDocumentId).filter((id): id is string => Boolean(id))
    );

    let removedCount = 0;
    for (const dup of duplicates) {
      try {
        await deleteTextbook(dup.book.id, true);
        // Archive the duplicate PDF record only if no kept textbook still uses it,
        // so auto-sync will never re-create the removed Part 3 / duplicate entry.
        if (dup.book.sourceDocumentId && !keptDocIds.has(dup.book.sourceDocumentId)) {
          await archiveDocumentRecord(dup.book.sourceDocumentId, profile.uid).catch(() => undefined);
        }
        removedCount++;
      } catch {
        // Continue removing other duplicates cleanly
      }
    }
    return removedCount;
  };

  const syncAnalyzedUnits = async (
    books: Textbook[],
    existingUnits: Unit[],
    existingLessons: Lesson[],
    analysesList: CurriculumAnalysisRecord[]
  ): Promise<{ createdUnits: number; createdLessons: number; repairedCount: number }> => {
    if (!profile?.uid || !isFirebaseConfigured || analysesList.length === 0) {
      return { createdUnits: 0, createdLessons: 0, repairedCount: 0 };
    }
    let totalCreatedUnits = 0;
    let totalCreatedLessons = 0;
    let totalRepaired = 0;
    for (const analysis of analysesList) {
      if (!analysis.identifiedUnits || analysis.identifiedUnits.length === 0) continue;
      const targetBook =
        (analysis.sourceDocumentId
          ? books.find((tb) => tb.sourceDocumentId === analysis.sourceDocumentId)
          : undefined) || books.find((tb) => tb.id === analysis.textbookId);
      if (!targetBook) continue;
      const isClass1EngBook =
        (targetBook.classId || '').toLowerCase() === 'class-1' &&
        ((targetBook.subjectId || '').toLowerCase().includes('eng') ||
          (targetBook.titleEn || '').toLowerCase().includes('mridang') ||
          (targetBook.titleEn || '').toLowerCase().includes('english'));
      if (isClass1EngBook) {
        const isPart2 =
          /part\s*[-–_]?\s*(2|ii)\b/i.test(`${targetBook.titleEn || ''} ${targetBook.edition || ''}`) ||
          targetBook.totalPages === 48;
        const hasStaleFragments = analysis.identifiedUnits.some((uPlan) => {
          if (isPart2 && (uPlan.unitNumber === 1 || /my\s+family\s+and\s+me/i.test(uPlan.titleEn || uPlan.title))) {
            return true;
          }
          return (uPlan.lessons || []).some((lp) =>
            /parts\s+of\s+the\s+body|alphabet\s*(?:and|&)\s*phonics|hop\s+a\s+little|picture\s+talk|sparrow\s+family|fun\s+with\s+numbers|butterflies|catch\s+me\s+if\s+you\s+can|animals\s+and\s+birds|let\s+us\s+speak|fruits\s+for\s+all|visit\s+to\s+the\s+market|summer.*winter/i.test(
              `${lp.titleEn || ''} ${lp.title || ''}`
            )
          );
        });
        if (hasStaleFragments) continue;
      }
      const currentBookUnits = existingUnits.filter((u) => u.textbookId === targetBook.id);
      const currentBookLessons = existingLessons.filter((l) => l.textbookId === targetBook.id);
      const expectedLessonCount = analysis.identifiedUnits.reduce(
        (sum, u) => sum + (Array.isArray(u.lessons) ? u.lessons.length : 0),
        0
      );

      // Check if counts match AND whether any existing unit/lesson title or page range differs from the analysis
      const hasMismatch = analysis.identifiedUnits.some((uPlan) => {
        const matchedU =
          (uPlan.linkedUnitId && currentBookUnits.find((u) => u.id === uPlan.linkedUnitId)) ||
          currentBookUnits.find((u) => u.unitNumber === uPlan.unitNumber);
        if (!matchedU) return true;
        if (
          matchedU.titleEn.trim() !== (uPlan.titleEn || uPlan.title).trim() ||
          (uPlan.startPage && matchedU.startPage !== uPlan.startPage) ||
          (uPlan.endPage && matchedU.endPage !== uPlan.endPage)
        ) {
          return true;
        }
        return (uPlan.lessons || []).some((lp) => {
          const matchedL =
            (lp.linkedLessonId && currentBookLessons.find((l) => l.id === lp.linkedLessonId)) ||
            currentBookLessons.find(
              (l) => l.unitId === matchedU.id && l.lessonSequence === lp.lessonSequence
            );
          if (!matchedL) return true;
          return (
            matchedL.titleEn.trim() !== (lp.titleEn || lp.title).trim() ||
            (lp.startPage && matchedL.startPage !== lp.startPage) ||
            (lp.endPage && matchedL.endPage !== lp.endPage)
          );
        });
      });

      if (
        !hasMismatch &&
        currentBookUnits.length >= analysis.identifiedUnits.length &&
        currentBookLessons.length >= expectedLessonCount
      ) {
        continue;
      }

      try {
        const res = await syncIdentifiedUnitsToStep2({
          classId: targetBook.classId,
          subjectId: targetBook.subjectId,
          textbookId: targetBook.id,
          academicYearId: targetBook.academicYearId,
          sourceDocumentId: targetBook.sourceDocumentId || analysis.sourceDocumentId,
          medium: targetBook.medium || analysis.medium,
          identifiedUnits: analysis.identifiedUnits,
          existingUnits: currentBookUnits,
          existingLessons: currentBookLessons,
          repairExisting: true,
          uid: profile.uid,
        });
        if (
          res.createdUnitsCount > 0 ||
          res.createdLessonsCount > 0 ||
          res.updatedUnitsCount > 0 ||
          res.updatedLessonsCount > 0
        ) {
          totalCreatedUnits += res.createdUnitsCount;
          totalCreatedLessons += res.createdLessonsCount;
          totalRepaired += res.updatedUnitsCount + res.updatedLessonsCount;
          await saveCurriculumAnalysis(
            {
              ...analysis,
              textbookId: targetBook.id,
              identifiedUnits: res.updatedIdentifiedUnits,
            },
            profile.uid
          ).catch(() => undefined);
        }
      } catch {
        // Non-blocking sync for individual analysis
      }
    }
    return {
      createdUnits: totalCreatedUnits,
      createdLessons: totalCreatedLessons,
      repairedCount: totalRepaired,
    };
  };

  const loadAll = async (autoSync = false) => {
    setLoading(true);
    try {
      const [y, c, s, tb, u, lList, docs, anList] = await Promise.all([
        listAcademicYears(),
        listAllClasses(),
        listAllSubjects(),
        listAllTextbooks(),
        listAllUnits(),
        listAllLessons().catch(() => [] as Lesson[]),
        listAllDocuments().catch(() => [] as DocumentRecord[]),
        listCurriculumAnalyses().catch(() => [] as CurriculumAnalysisRecord[]),
      ]);
      setYears(y);
      setClasses(c);
      setSubjects(s);
      setTextbooks(tb);
      setUnits(u);
      setLessons(lList);
      setDocuments(docs);

      if (autoSync && profile?.uid) {
        let currentBooks = tb;
        let currentDocs = docs;
        let currentUnits = u;
        let currentLessons = lList;
        let needsRefresh = false;

        // First automatically remove any duplicate / extra Part 3+ repeated textbooks
        if (!dedupeRanRef.current && currentBooks.length > 1) {
          dedupeRanRef.current = true;
          const removedDuplicates = await cleanupDuplicateOrExtraTextbooks(
            currentBooks,
            currentUnits,
            currentLessons,
            c,
            s
          );
          if (removedDuplicates > 0) {
            const [reloadedBooks, reloadedUnits, reloadedLessons, reloadedDocs] = await Promise.all([
              listAllTextbooks(),
              listAllUnits(),
              listAllLessons().catch(() => [] as Lesson[]),
              listAllDocuments().catch(() => [] as DocumentRecord[]),
            ]);
            currentBooks = reloadedBooks;
            currentUnits = reloadedUnits;
            currentLessons = reloadedLessons;
            currentDocs = reloadedDocs;
            needsRefresh = true;
            showToast(
              `Removed ${removedDuplicates} duplicate / extra textbook entr${removedDuplicates === 1 ? 'y' : 'ies'} (kept Part 1 & Part 2 cleanly).`,
              'success'
            );
          }
        }

        if (currentDocs.length > 0) {
          const synced = await syncUploadedTextbookDocs(currentDocs, currentBooks, false);
          if (synced > 0) {
            currentBooks = await listAllTextbooks();
            needsRefresh = true;
          }
        }

        if (currentBooks.length > 0) {
          const [engRepairRes, kanRepairRes] = await Promise.all([
            repairClass1EnglishCatalogOnce(profile.uid),
            repairClass1KannadaCatalogOnce(profile.uid),
          ]);
          if (
            engRepairRes.repairedUnits > 0 ||
            engRepairRes.repairedLessons > 0 ||
            engRepairRes.removedUnits > 0 ||
            engRepairRes.removedLessons > 0 ||
            kanRepairRes.repairedUnits > 0 ||
            kanRepairRes.repairedLessons > 0 ||
            kanRepairRes.removedUnits > 0 ||
            kanRepairRes.removedLessons > 0
          ) {
            const [uRef, lRef] = await Promise.all([
              listAllUnits(),
              listAllLessons().catch(() => [] as Lesson[]),
            ]);
            currentUnits = uRef;
            currentLessons = lRef;
            needsRefresh = true;
          }
        }

        if (anList.length > 0 && currentBooks.length > 0) {
          const syncedRes = await syncAnalyzedUnits(currentBooks, currentUnits, currentLessons, anList);
          if (
            syncedRes.createdUnits > 0 ||
            syncedRes.createdLessons > 0 ||
            syncedRes.repairedCount > 0
          ) {
            const [uRef, lRef] = await Promise.all([
              listAllUnits(),
              listAllLessons().catch(() => [] as Lesson[]),
            ]);
            currentUnits = uRef;
            currentLessons = lRef;
            needsRefresh = true;
            showToast(
              `Synced ${syncedRes.createdUnits} unit(s), ${syncedRes.createdLessons} lesson(s), and updated ${syncedRes.repairedCount} item(s) in Textbook Manager.`,
              'success'
            );
          }
        }

        // Automatically publish all active Part 1 & Part 2 textbooks and their synced units/lessons
        if (!autoPublishRanRef.current && currentBooks.length > 0) {
          autoPublishRanRef.current = true;
          const pubRes = await publishAllActiveTextbooksAndCatalog(profile.uid, {
            textbooks: currentBooks,
            units: currentUnits,
            lessons: currentLessons,
          });
          if (
            pubRes.publishedBooks > 0 ||
            pubRes.publishedUnits > 0 ||
            pubRes.publishedLessons > 0
          ) {
            needsRefresh = true;
            showToast(
              `Published ${pubRes.publishedBooks} textbook(s), ${pubRes.publishedUnits} unit(s), and ${pubRes.publishedLessons} lesson(s) to Student Hub.`,
              'success'
            );
          }
        }

        if (needsRefresh) {
          const [refreshedTb, refreshedUnits, refreshedLessons, refreshedDocs] = await Promise.all([
            listAllTextbooks(),
            listAllUnits(),
            listAllLessons().catch(() => [] as Lesson[]),
            listAllDocuments().catch(() => [] as DocumentRecord[]),
          ]);
          setTextbooks(refreshedTb);
          setUnits(refreshedUnits);
          setLessons(refreshedLessons);
          setDocuments(refreshedDocs);
        }
      }
    } catch {
      showToast('Failed to load textbooks from Firestore.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDetectUnitsForBook = async (tb: Textbook) => {
    if (!profile?.uid || !tb.sourceDocumentId) return;
    setDetectingBookId(tb.id);
    try {
      const linkedDoc = documents.find((d) => d.id === tb.sourceDocumentId) ?? null;
      const res = await detectAndSyncUnitsFromTextbookPdf({
        textbook: tb,
        classObj: classMap.get(tb.classId) ?? null,
        subjectObj: subjectMap.get(tb.subjectId) ?? null,
        documentRecord: linkedDoc,
        uid: profile.uid,
      });
      showToast(
        res.createdUnitsCount > 0 ||
          res.createdLessonsCount > 0 ||
          res.updatedUnitsCount > 0 ||
          res.updatedLessonsCount > 0
          ? `Full-book scan complete! Added ${res.createdUnitsCount} unit(s) & ${res.createdLessonsCount} lesson(s), fixed ${res.updatedUnitsCount + res.updatedLessonsCount} title/page item(s) for "${tb.titleEn}".`
          : `Full-book scan complete (${res.totalIdentifiedUnits} unit(s)) — all units, lessons & pages already accurate for "${tb.titleEn}".`,
        'success'
      );
      await loadAll(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to detect units from this textbook PDF.',
        'error'
      );
    } finally {
      setDetectingBookId(null);
    }
  };

  const handlePublishAllToStudentHub = async () => {
    if (!profile?.uid || !isFirebaseConfigured) return;
    setPublishingAll(true);
    try {
      const res = await publishAllActiveTextbooksAndCatalog(profile.uid, {
        textbooks,
        units,
        lessons,
      });
      if (res.publishedBooks > 0 || res.publishedUnits > 0 || res.publishedLessons > 0) {
        showToast(
          `Published ${res.publishedBooks} textbook(s), ${res.publishedUnits} unit(s), and ${res.publishedLessons} lesson(s) to Student Hub.`,
          'success'
        );
        await loadAll(false);
      } else {
        showToast('All active Part 1 & Part 2 textbooks, units, and lessons are already published in Student Hub.', 'info');
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to publish textbooks to Student Hub.',
        'error'
      );
    } finally {
      setPublishingAll(false);
    }
  };

  const handlePublishSingleBook = async (tb: Textbook) => {
    if (!profile?.uid || !isFirebaseConfigured) return;
    setPublishingBookId(tb.id);
    try {
      const res = await publishTextbookWithCatalog(tb, profile.uid, units, lessons);
      showToast(
        `Published "${tb.titleEn}" (${res.publishedUnits} unit(s), ${res.publishedLessons} lesson(s)) to Student Hub.`,
        'success'
      );
      await loadAll(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to publish textbook to Student Hub.',
        'error'
      );
    } finally {
      setPublishingBookId(null);
    }
  };

  useEffect(() => {
    void loadAll(true);
  }, [profile?.uid]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const yearMap = useMemo(() => new Map(years.map((y) => [y.id, y])), [years]);
  const activeYear = useMemo(() => years.find((y) => y.isActive) ?? null, [years]);

  const handleQuickAssignDocMeta = async (docRec: DocumentRecord) => {
    if (!profile?.uid || !isFirebaseConfigured) return;
    const draft = inlineMetaDrafts[docRec.id];
    const nextClassId = draft?.classId || docRec.classId || classes[0]?.id || '';
    const nextSubjectId = draft?.subjectId || docRec.subjectId || subjects[0]?.id || '';
    if (!nextClassId || !nextSubjectId) {
      showToast('Please select both a Class and a Subject.', 'error');
      return;
    }

    setSavingMetaDocId(docRec.id);
    try {
      const rawMed = (docRec.medium || '').toLowerCase();
      const safeMedium: TextbookMedium =
        rawMed.includes('english') && !rawMed.includes('kannada')
          ? 'English'
          : rawMed.includes('kannada') && !rawMed.includes('english')
            ? 'Kannada'
            : 'Bilingual';
      const rawTitle = (
        docRec.title ||
        docRec.originalFileName.replace(/\.pdf$/i, '') ||
        'Uploaded Textbook'
      ).trim();
      const safeTitleEn = rawTitle.length >= 2 ? rawTitle : `Textbook ${rawTitle}`;

      let linkedTbId = docRec.associatedTextbookId;
      const existingBook = textbooks.find(
        (tb) => tb.sourceDocumentId === docRec.id || (linkedTbId && tb.id === linkedTbId)
      );
      if (existingBook) {
        linkedTbId = existingBook.id;
      } else {
        linkedTbId = await createTextbook({
          classId: nextClassId,
          subjectId: nextSubjectId,
          academicYearId: docRec.academicYearId || activeYear?.id || undefined,
          titleEn: safeTitleEn,
          board: docRec.board || 'Karnataka State Syllabus (DSERT)',
          medium: safeMedium,
          publisher: docRec.publisher || 'KTBS',
          edition: docRec.edition || undefined,
          totalPages: docRec.totalPages && docRec.totalPages > 0 ? docRec.totalPages : undefined,
          sourceDocumentId: docRec.id,
          status: 'published',
          uid: profile.uid,
        });
      }

      await updateDocumentMetadata(docRec.id, {
        title: docRec.title,
        docType: 'TEXTBOOK',
        classId: nextClassId,
        subjectId: nextSubjectId,
        academicYearId: docRec.academicYearId || activeYear?.id || undefined,
        medium: safeMedium,
        board: docRec.board,
        publisher: docRec.publisher,
        edition: docRec.edition,
        associatedTextbookId: linkedTbId,
        associatedLbaDocumentId: docRec.associatedLbaDocumentId,
        uid: profile.uid,
        actorName: profile.displayName || 'Teacher',
      });

      showToast(`Assigned "${safeTitleEn}" and synced it into Textbook Manager.`, 'success');
      await loadAll(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to assign Class and Subject.',
        'error'
      );
    } finally {
      setSavingMetaDocId(null);
    }
  };

  const unlinkedPdfCount = useMemo(() => {
    return documents.filter((d) => isSyncableUnlinkedTextbookDoc(d, textbooks)).length;
  }, [documents, textbooks]);

  const unpublishedCatalogCount = useMemo(() => {
    const activeBooks = textbooks.filter((tb) => tb.status !== 'archived');
    const activeBookIds = new Set(activeBooks.map((tb) => tb.id));
    const draftBooksCount = activeBooks.filter((tb) => tb.status !== 'published').length;
    const activeUnits = units.filter(
      (u) => u.status !== 'archived' && activeBookIds.has(u.textbookId)
    );
    const activeUnitIds = new Set(activeUnits.map((u) => u.id));
    const draftUnitsCount = activeUnits.filter((u) => u.status !== 'published').length;
    const draftLessonsCount = lessons.filter(
      (l) =>
        l.publicationStatus !== 'archived' &&
        l.status !== 'archived' &&
        l.publicationStatus !== 'published' &&
        ((l.textbookId && activeBookIds.has(l.textbookId)) || activeUnitIds.has(l.unitId))
    ).length;
    return draftBooksCount + draftUnitsCount + draftLessonsCount;
  }, [textbooks, units, lessons]);

  const missingMetaTextbookDocs = useMemo(() => {
    return documents.filter((d) => {
      if (normalizeDocCategory(d.docType) !== 'TEXTBOOK') return false;
      if (
        d.status === 'archived' ||
        d.status === 'failed' ||
        d.processingStatus === 'FAILED' ||
        d.processingStatus === 'CANCELLED'
      ) {
        return false;
      }
      if (d.classId && d.subjectId) return false;
      const alreadyLinked = textbooks.some(
        (tb) => tb.sourceDocumentId === d.id || tb.id === d.associatedTextbookId
      );
      return !alreadyLinked;
    });
  }, [documents, textbooks]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return textbooks
      .filter((tb) => {
        if (filterClass !== 'all' && tb.classId !== filterClass) return false;
        if (filterSubject !== 'all' && tb.subjectId !== filterSubject) return false;
        if (filterYear !== 'all' && tb.academicYearId !== filterYear) return false;
        if (filterStatus === 'active') {
          if (tb.status === 'archived') return false;
        } else if (filterStatus !== 'all' && tb.status !== filterStatus) {
          return false;
        }
        if (q) {
          const cls = classMap.get(tb.classId);
          const sub = subjectMap.get(tb.subjectId);
          const match =
            tb.titleEn.toLowerCase().includes(q) ||
            (tb.titleKn ?? '').toLowerCase().includes(q) ||
            (tb.publisher ?? '').toLowerCase().includes(q) ||
            (tb.board ?? '').toLowerCase().includes(q) ||
            (cls?.nameEn ?? '').toLowerCase().includes(q) ||
            (sub?.nameEn ?? '').toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ca = classMap.get(a.classId)?.gradeNumber ?? 99;
        const cb = classMap.get(b.classId)?.gradeNumber ?? 99;
        if (ca !== cb) return ca - cb;
        const sa = subjectMap.get(a.subjectId)?.nameEn ?? a.subjectId;
        const sb = subjectMap.get(b.subjectId)?.nameEn ?? b.subjectId;
        return sa.localeCompare(sb);
      });
  }, [textbooks, search, filterClass, filterSubject, filterYear, filterStatus, classMap, subjectMap]);

  const groupedByClassSubject = useMemo(() => {
    const groups = new Map<
      string,
      {
        key: string;
        classId: string;
        subjectId: string;
        classLabel: string;
        subjectLabel: string;
        gradeNumber: number;
        books: Textbook[];
      }
    >();
    for (const tb of filteredBooks) {
      const key = `${tb.classId}__${tb.subjectId}`;
      const cls = classMap.get(tb.classId);
      const sub = subjectMap.get(tb.subjectId);
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          classId: tb.classId,
          subjectId: tb.subjectId,
          classLabel: cls ? tc(cls.nameEn, cls.nameKn) : tb.classId,
          subjectLabel: sub ? tc(sub.nameEn, sub.nameKn) : tb.subjectId,
          gradeNumber: cls?.gradeNumber ?? 99,
          books: [],
        });
      }
      groups.get(key)!.books.push(tb);
    }
    return Array.from(groups.values()).sort((a, b) => {
      if (a.gradeNumber !== b.gradeNumber) return a.gradeNumber - b.gradeNumber;
      return a.subjectLabel.localeCompare(b.subjectLabel);
    });
  }, [filteredBooks, classMap, subjectMap, tc]);

  const openCreateModal = () => {
    setEditingBook(null);
    setTitleEn('');
    setTitleKn('');
    setClassId(classes[0]?.id ?? '');
    setSubjectId(subjects[0]?.id ?? '');
    setAcademicYearId(activeYear?.id ?? years[0]?.id ?? '');
    setBoard('Karnataka State Syllabus (DSERT)');
    setMedium('English');
    setPublisher('KTBS');
    setEdition('');
    setPublicationYear('2026');
    setTotalPages('');
    setDescription('');
    setCoverImageUrl('');
    setSourceDocumentId('');
    setStatus('draft');
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (tb: Textbook) => {
    setEditingBook(tb);
    setTitleEn(tb.titleEn);
    setTitleKn(tb.titleKn ?? '');
    setClassId(tb.classId);
    setSubjectId(tb.subjectId);
    setAcademicYearId(tb.academicYearId ?? '');
    setBoard(tb.board ?? '');
    setMedium(tb.medium ?? 'English');
    setPublisher(tb.publisher ?? '');
    setEdition(tb.edition ?? '');
    setPublicationYear(tb.publicationYear ? String(tb.publicationYear) : '');
    setTotalPages(tb.totalPages ? String(tb.totalPages) : '');
    setDescription(tb.description ?? '');
    setCoverImageUrl(tb.coverImageUrl ?? '');
    setSourceDocumentId(tb.sourceDocumentId ?? '');
    setStatus(tb.status === 'indexed' ? 'draft' : tb.status);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !isFirebaseConfigured) return;
    if (titleEn.trim().length < 2) {
      setFormError('Textbook name is required (min 2 characters).');
      return;
    }
    if (!classId || !subjectId) {
      setFormError('Please select both a Class and a Subject.');
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      const payload = {
        classId,
        subjectId,
        academicYearId: academicYearId || undefined,
        titleEn,
        titleKn,
        board,
        medium,
        publisher,
        edition,
        publicationYear: publicationYear ? Number(publicationYear) : undefined,
        totalPages: totalPages ? Number(totalPages) : undefined,
        description,
        coverImageUrl,
        sourceDocumentId,
        status,
        uid: profile.uid,
      };
      if (editingBook) {
        await updateTextbook(editingBook.id, payload);
        showToast(`Textbook "${titleEn}" updated.`);
      } else {
        await createTextbook(payload);
        showToast(`Textbook "${titleEn}" created. Add units inside it next.`);
      }
      setFormOpen(false);
      await loadAll();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save textbook.');
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget || !profile?.uid) return;
    setBusy(true);
    try {
      await archiveTextbook(archiveTarget.id, profile.uid);
      showToast(`Textbook "${archiveTarget.titleEn}" archived.`);
      setArchiveTarget(null);
      await loadAll();
    } catch {
      showToast('Failed to archive textbook.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteTextbook = async () => {
    if (!deleteTarget || !profile?.uid) return;
    setBusy(true);
    try {
      const target = deleteTarget;
      const otherBookUsesSameDoc =
        Boolean(target.sourceDocumentId) &&
        textbooks.some((tb) => tb.id !== target.id && tb.sourceDocumentId === target.sourceDocumentId);

      const { deletedUnits, deletedLessons } = await deleteTextbook(target.id, true);

      if (target.sourceDocumentId && !otherBookUsesSameDoc) {
        await archiveDocumentRecord(target.sourceDocumentId, profile.uid).catch(() => undefined);
      }

      showToast(
        deletedUnits > 0 || deletedLessons > 0
          ? `Removed "${target.titleEn}" (${deletedUnits} unit(s), ${deletedLessons} lesson(s) cleaned up).`
          : `Permanently removed "${target.titleEn}".`,
        'success'
      );
      setDeleteTarget(null);
      await loadAll(false);
    } catch {
      showToast('Failed to delete textbook.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const formatCreatedDate = (tb: Textbook) => {
    if (!tb.createdAt) return '—';
    try {
      return tb.createdAt.toDate().toLocaleDateString();
    } catch {
      return '—';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
            Textbook Manager
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Create and manage multiple textbooks per class and subject, organize units, and prepare PDF associations for Step 3.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {unpublishedCatalogCount > 0 && (
            <button
              type="button"
              disabled={!isFirebaseConfigured || publishingAll || loading}
              onClick={() => void handlePublishAllToStudentHub()}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              {publishingAll ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Globe className="w-4 h-4" />
              )}
              <span>
                {publishingAll
                  ? 'Publishing...'
                  : `Publish All Part 1 & 2 (${unpublishedCatalogCount})`}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={!isFirebaseConfigured || syncingPdfs || loading}
            onClick={async () => {
              const count = await syncUploadedTextbookDocs(documents, textbooks, false);
              if (count === 0) {
                showToast('All uploaded Textbook PDFs are already synced.', 'info');
              } else {
                await loadAll(false);
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${syncingPdfs ? 'animate-spin' : ''}`} />
            <span>
              {syncingPdfs
                ? 'Syncing PDFs...'
                : unlinkedPdfCount > 0
                  ? `Sync Uploaded PDFs (${unlinkedPdfCount})`
                  : 'Sync PDF Library'}
            </span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={!isFirebaseConfigured || classes.length === 0 || subjects.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Textbook</span>
          </button>
        </div>
      </div>

      {(!loading && (classes.length === 0 || subjects.length === 0)) && (
        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-xs text-[#0B1F3A] flex flex-wrap items-center justify-between gap-3">
          <span>
            Before adding textbooks, configure Classes 1–8 and at least one Subject in Academic Management.
          </span>
          <Link
            to="/teacher/academic"
            className="font-semibold text-blue-700 hover:underline whitespace-nowrap"
          >
            Go to Academic Management →
          </Link>
        </div>
      )}

      {!loading && missingMetaTextbookDocs.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-medium">
              {missingMetaTextbookDocs.length} uploaded Textbook PDF
              {missingMetaTextbookDocs.length === 1 ? '' : 's'} in PDF Library{' '}
              {missingMetaTextbookDocs.length === 1 ? 'is' : 'are'} missing Class or Subject metadata.
              Assign Class and Subject below to add{' '}
              {missingMetaTextbookDocs.length === 1 ? 'it' : 'them'} here immediately:
            </span>
            <Link
              to="/teacher/documents"
              className="font-semibold text-amber-900 underline hover:text-amber-700 whitespace-nowrap"
            >
              Open PDF Library →
            </Link>
          </div>

          <div className="space-y-2">
            {missingMetaTextbookDocs.map((docRec) => {
              const draft = inlineMetaDrafts[docRec.id] || {
                classId: docRec.classId || classes[0]?.id || '',
                subjectId: docRec.subjectId || subjects[0]?.id || '',
              };
              const isSaving = savingMetaDocId === docRec.id;
              return (
                <div
                  key={docRec.id}
                  className="bg-white/90 border border-amber-200/80 rounded-xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0B1F3A] truncate">
                      {docRec.title || docRec.originalFileName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {docRec.originalFileName}
                      {docRec.totalPages ? ` · ${docRec.totalPages} pages` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Assign class for ${docRec.title || docRec.originalFileName}`}
                      value={draft.classId}
                      onChange={(e) =>
                        setInlineMetaDrafts((prev) => ({
                          ...prev,
                          [docRec.id]: { ...draft, classId: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                    >
                      <option value="">Select Class</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameEn}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label={`Assign subject for ${docRec.title || docRec.originalFileName}`}
                      value={draft.subjectId}
                      onChange={(e) =>
                        setInlineMetaDrafts((prev) => ({
                          ...prev,
                          [docRec.id]: { ...draft, subjectId: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                    >
                      <option value="">Select Subject</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nameEn}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={isSaving || !draft.classId || !draft.subjectId}
                      onClick={() => void handleQuickAssignDocMeta(docRec)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{isSaving ? 'Assigning...' : 'Assign & Sync'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search textbooks by title, board, or publisher..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
          />
        </div>

        <select
          aria-label="Filter textbooks by class"
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
        >
          <option value="all">All Classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter textbooks by subject"
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameEn}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter textbooks by academic year"
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
        >
          <option value="all">All Years</option>
          {years.map((y) => (
            <option key={y.id} value={y.id}>
              {y.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter textbooks by status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
        >
          <option value="active">Active (Draft &amp; Published)</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
          <option value="all">All (incl. Archived)</option>
        </select>
      </div>

      {/* Textbook Grid / Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-60 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {textbooks.length === 0 ? 'No textbooks added yet' : 'No textbooks match your filters'}
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Add your first textbook (for example, Class 1 English) without needing a PDF upload yet, then manage its units and lessons.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {groupedByClassSubject.map((group) => {
            const annotated = annotateSubjectTextbooks(group.books);
            const groupBookIds = new Set(group.books.map((b) => b.id));
            const combinedUnits = units.filter((u) => groupBookIds.has(u.textbookId));
            const combinedUnitIds = new Set(combinedUnits.map((u) => u.id));
            const combinedLessons = lessons.filter(
              (l) =>
                (l.textbookId && groupBookIds.has(l.textbookId)) ||
                combinedUnitIds.has(l.unitId)
            );

            return (
            <section key={group.key} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                    {group.classLabel}
                  </span>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {group.subjectLabel}
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  {formatTextbookCountSummary(annotated.length)} · Combined Total:{' '}
                  <strong className="text-[#0B1F3A]">{combinedUnits.length}</strong>{' '}
                  {combinedUnits.length === 1 ? 'Unit' : 'Units'} ·{' '}
                  <strong className="text-[#0B1F3A]">{combinedLessons.length}</strong>{' '}
                  {combinedLessons.length === 1 ? 'Lesson' : 'Lessons'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {annotated.map(({ book: tb, partLabelEn, partLabelKn }) => {
                  const cls = classMap.get(tb.classId);
                  const sub = subjectMap.get(tb.subjectId);
                  const yr = tb.academicYearId ? yearMap.get(tb.academicYearId) : null;
                  const bookUnits = units.filter((u) => u.textbookId === tb.id);
                  const bookUnitIds = new Set(bookUnits.map((u) => u.id));
                  const bookLessons = lessons.filter(
                    (l) => l.textbookId === tb.id || bookUnitIds.has(l.unitId)
                  );
                  const unitCount = bookUnits.length;
                  const lessonCount = bookLessons.length;
                  const hasUnpublishedItems =
                    tb.status !== 'archived' &&
                    (tb.status !== 'published' ||
                      bookUnits.some((u) => u.status === 'draft') ||
                      bookLessons.some((l) => l.publicationStatus === 'draft'));

                  return (
                    <article
                      key={tb.id}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-300 transition-colors"
                    >
                      <div>
                        {tb.coverImageUrl ? (
                          <div className="h-36 bg-slate-100 overflow-hidden border-b border-slate-100">
                            <SafeImage
                              src={tb.coverImageUrl}
                              alt={tb.titleEn}
                              fallbackTitle={tb.titleEn}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <div className="h-24 bg-gradient-to-r from-[#0B1F3A] to-blue-700 px-5 py-4 flex items-end justify-between text-white">
                            <span className="text-xs font-medium text-sky-200">
                              {cls ? tc(cls.nameEn, cls.nameKn) : tb.classId} ·{' '}
                              {sub ? tc(sub.nameEn, sub.nameKn) : tb.subjectId}
                              {partLabelEn ? ` · ${tc(partLabelEn, partLabelKn)}` : ''}
                            </span>
                            <BookOpen className="w-5 h-5 opacity-80" />
                          </div>
                        )}

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                            <span>
                              {partLabelEn ? `${tc(partLabelEn, partLabelKn)} · ` : ''}
                              {tb.medium ?? 'English'}
                              {yr ? ` · ${yr.name}` : ''}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold capitalize ${
                                tb.status === 'published'
                                  ? 'text-emerald-700'
                                  : tb.status === 'archived'
                                    ? 'text-slate-400'
                                    : 'text-amber-700'
                              }`}
                            >
                              {tb.status === 'published' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              <span>{tb.status === 'published' ? 'Published' : tb.status}</span>
                            </span>
                          </div>

                          <h3 className="font-display text-lg font-bold text-[#0B1F3A] leading-snug">
                            {tc(tb.titleEn, tb.titleKn)}
                          </h3>

                          <p className="text-xs text-slate-500">
                            {[tb.board, tb.publisher, tb.edition].filter(Boolean).join(' · ') ||
                              'Curriculum textbook'}
                          </p>

                          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Layers className="w-3.5 h-3.5 text-blue-600" />
                              {unitCount} {unitCount === 1 ? 'unit' : 'units'} · {lessonCount}{' '}
                              {lessonCount === 1 ? 'lesson' : 'lessons'}
                            </span>
                            {tb.totalPages && <span>{tb.totalPages} pages</span>}
                            {tb.sourceDocumentId && (
                              <Link
                                to={`/teacher/documents/${tb.sourceDocumentId}`}
                                className="inline-flex items-center gap-1 text-blue-700 hover:underline font-sans font-semibold"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                PDF linked
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            to={`/teacher/textbooks/${tb.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Units</span>
                          </Link>
                          {hasUnpublishedItems && (
                            <button
                              type="button"
                              disabled={publishingBookId !== null || publishingAll}
                              onClick={() => void handlePublishSingleBook(tb)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {publishingBookId === tb.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Globe className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {publishingBookId === tb.id ? 'Publishing...' : 'Publish'}
                              </span>
                            </button>
                          )}
                          {tb.sourceDocumentId && (
                            <button
                              type="button"
                              disabled={detectingBookId !== null}
                              onClick={() => void handleDetectUnitsForBook(tb)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {detectingBookId === tb.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {detectingBookId === tb.id
                                  ? 'Scanning...'
                                  : unitCount === 0
                                    ? 'Detect Units (AI)'
                                    : 'Re-Scan & Fix Units (AI)'}
                              </span>
                            </button>
                          )}
                          <Link
                            to={`/teacher/ai-curriculum-studio?classId=${encodeURIComponent(tb.classId)}&subjectId=${encodeURIComponent(tb.subjectId)}${tb.sourceDocumentId ? `&docId=${encodeURIComponent(tb.sourceDocumentId)}` : ''}`}
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>AI Studio</span>
                          </Link>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailBook(tb)}
                            className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-white cursor-pointer"
                            aria-label={`View details of ${tb.titleEn}`}
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(tb)}
                            className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-white cursor-pointer"
                            aria-label={`Edit ${tb.titleEn}`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {tb.status !== 'archived' && (
                            <button
                              type="button"
                              onClick={() => setArchiveTarget(tb)}
                              className="p-2 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-white cursor-pointer"
                              aria-label={`Archive ${tb.titleEn}`}
                              title="Archive textbook"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tb)}
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label={`Delete ${tb.titleEn}`}
                            title="Delete textbook permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
            );
          })}
        </div>
      )}

      {/* Create / Edit Textbook Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingBook ? `Edit Textbook · ${editingBook.titleEn}` : 'Add Textbook'}
        subtitle="PDF upload is optional in Step 2 — you can associate an uploaded PDF document ID later in Step 3."
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tb-en" className="block text-xs font-semibold text-slate-700 mb-1">
                Textbook Name (English) *
              </label>
              <input
                id="tb-en"
                type="text"
                required
                maxLength={180}
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Mridang — Class 1 English Textbook"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tb-kn" className="block text-xs font-semibold text-slate-700 mb-1">
                Kannada Name (Optional)
              </label>
              <input
                id="tb-kn"
                type="text"
                maxLength={180}
                value={titleKn}
                onChange={(e) => setTitleKn(e.target.value)}
                placeholder="ಉದಾ: 1ನೇ ತರಗತಿ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯಪುಸ್ತಕ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="tb-cls" className="block text-xs font-semibold text-slate-700 mb-1">
                Class *
              </label>
              <select
                id="tb-cls"
                required
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Select Class</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} ({c.nameKn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tb-sub" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject *
              </label>
              <select
                id="tb-sub"
                required
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Select Subject</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn} ({s.nameKn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tb-year" className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year
              </label>
              <select
                id="tb-year"
                value={academicYearId}
                onChange={(e) => setAcademicYearId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">Not assigned</option>
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name} {y.isActive ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="tb-board" className="block text-xs font-semibold text-slate-700 mb-1">
                Board / Curriculum
              </label>
              <input
                id="tb-board"
                type="text"
                maxLength={100}
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                placeholder="DSERT / NCERT / CBSE"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tb-med" className="block text-xs font-semibold text-slate-700 mb-1">
                Medium
              </label>
              <select
                id="tb-med"
                value={medium}
                onChange={(e) => setMedium(e.target.value as TextbookMedium)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="English">English</option>
                <option value="Kannada">Kannada</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>

            <div>
              <label htmlFor="tb-pub" className="block text-xs font-semibold text-slate-700 mb-1">
                Publisher
              </label>
              <input
                id="tb-pub"
                type="text"
                maxLength={120}
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="KTBS / NCERT"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="tb-ed" className="block text-xs font-semibold text-slate-700 mb-1">
                Edition
              </label>
              <input
                id="tb-ed"
                type="text"
                maxLength={60}
                value={edition}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="Revised 2026"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tb-py" className="block text-xs font-semibold text-slate-700 mb-1">
                Publication Year
              </label>
              <input
                id="tb-py"
                type="number"
                min={1950}
                max={2100}
                value={publicationYear}
                onChange={(e) => setPublicationYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="tb-pages" className="block text-xs font-semibold text-slate-700 mb-1">
                Total Pages
              </label>
              <input
                id="tb-pages"
                type="number"
                min={1}
                max={5000}
                value={totalPages}
                onChange={(e) => setTotalPages(e.target.value)}
                placeholder="120"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="tb-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                id="tb-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as 'draft' | 'published' | 'archived')
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="draft">Draft (Teacher Only)</option>
                <option value="published">Published (Visible to Students)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="tb-cover" className="block text-xs font-semibold text-slate-700 mb-1">
                Cover Image URL (Optional)
              </label>
              <input
                id="tb-cover"
                type="url"
                maxLength={512}
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="tb-pdf" className="block text-xs font-semibold text-slate-700 mb-1">
                Associated PDF Document ID (Optional · Step 3 Ready)
              </label>
              <input
                id="tb-pdf"
                type="text"
                maxLength={128}
                value={sourceDocumentId}
                onChange={(e) => setSourceDocumentId(e.target.value)}
                placeholder="Link later when PDF is uploaded"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tb-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="tb-desc"
              rows={3}
              maxLength={800}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Overview of this textbook and its learning focus..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingBook ? 'Save Textbook' : 'Create Textbook'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Textbook Details Preview Modal */}
      <Modal
        open={Boolean(detailBook)}
        onClose={() => setDetailBook(null)}
        title={detailBook ? tc(detailBook.titleEn, detailBook.titleKn) : 'Textbook Details'}
        subtitle={detailBook ? `Textbook ID: ${detailBook.id}` : undefined}
        size="lg"
      >
        {detailBook && (
          <div className="space-y-4 text-sm">
            {detailBook.description && (
              <p className="text-slate-600 leading-relaxed">{detailBook.description}</p>
            )}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-4">
              <div>
                <dt className="text-slate-500">Class</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                  {classMap.get(detailBook.classId)?.nameEn ?? detailBook.classId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Subject</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                  {subjectMap.get(detailBook.subjectId)?.nameEn ?? detailBook.subjectId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Academic Year</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                  {detailBook.academicYearId
                    ? yearMap.get(detailBook.academicYearId)?.name ?? detailBook.academicYearId
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Board / Medium</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                  {detailBook.board || '—'} · {detailBook.medium ?? 'English'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Publisher / Edition</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5">
                  {detailBook.publisher || '—'} {detailBook.edition ? `(${detailBook.edition})` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Publication Year / Pages</dt>
                <dd className="font-mono text-slate-800 mt-0.5">
                  {detailBook.publicationYear ?? '—'} · {detailBook.totalPages ?? '—'} pages
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Associated PDF Document ID</dt>
                <dd className="font-mono text-slate-800 mt-0.5">
                  {detailBook.sourceDocumentId || 'Not linked yet (Step 3 ready)'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Created Date / Status</dt>
                <dd className="font-semibold text-[#0B1F3A] mt-0.5 capitalize">
                  {formatCreatedDate(detailBook)} · {detailBook.status}
                </dd>
              </div>
            </dl>
            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <Link
                to={`/teacher/textbooks/${detailBook.id}`}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
              >
                Open Unit &amp; Lesson Manager
              </Link>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => void handleArchive()}
        title={`Archive Textbook "${archiveTarget?.titleEn ?? ''}"?`}
        description="Archiving hides this textbook from active student listings while preserving all historical units and lessons."
        confirmLabel="Archive Textbook"
        destructive={false}
        busy={busy}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteTextbook()}
        title={`Delete Textbook "${deleteTarget?.titleEn ?? ''}" permanently?`}
        description={
          deleteTarget
            ? (() => {
                const uCount = units.filter((u) => u.textbookId === deleteTarget.id).length;
                const lCount = lessons.filter((l) => l.textbookId === deleteTarget.id).length;
                return uCount > 0 || lCount > 0
                  ? `This permanently deletes this textbook along with its ${uCount} unit(s) and ${lCount} lesson(s), and prevents PDF sync from re-adding it.`
                  : 'This permanently deletes this textbook record and prevents PDF sync from re-adding it.';
              })()
            : ''
        }
        confirmLabel="Delete Permanently"
        destructive
        busy={busy}
      />
    </div>
  );
}
