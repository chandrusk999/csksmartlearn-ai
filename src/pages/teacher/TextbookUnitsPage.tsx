import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookMarked,
  BookOpen,
  Edit3,
  Eye,
  FileText,
  Layers,
  Loader2,
  Plus,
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
  createLesson,
  createUnit,
  deleteLesson,
  deleteUnit,
  getTextbookById,
  listAllClasses,
  listAllSubjects,
  listLessonsByUnit,
  listUnitsByTextbook,
  swapLessonOrder,
  swapUnitOrder,
  updateLesson,
  updateUnit,
} from '../../services/database';
import { detectAndSyncUnitsFromTextbookPdf } from '../../services/curriculumUnitSync';
import type {
  AcademicClass,
  ContentOrigin,
  LanguageMode,
  Lesson,
  PublishStatus,
  ReviewStatus,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';

interface TextbookUnitsWorkspaceProps {
  textbookIdProp?: string;
}

export function TextbookUnitsWorkspace({
  textbookIdProp,
}: TextbookUnitsWorkspaceProps) {
  const params = useParams<{ textbookId: string }>();
  const textbookId = textbookIdProp ?? params.textbookId ?? '';

  const { profile } = useAuth();
  const { tc } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [detectingUnits, setDetectingUnits] = useState(false);

  const [textbook, setTextbook] = useState<Textbook | null>(null);
  const [classObj, setClassObj] = useState<AcademicClass | null>(null);
  const [subjectObj, setSubjectObj] = useState<Subject | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessonsByUnit, setLessonsByUnit] = useState<Record<string, Lesson[]>>({});

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [unitSearch, setUnitSearch] = useState('');

  // Unit modal state
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [previewUnit, setPreviewUnit] = useState<Unit | null>(null);
  const [deleteUnitTarget, setDeleteUnitTarget] = useState<Unit | null>(null);

  const [uNumber, setUNumber] = useState(1);
  const [uTitleEn, setUTitleEn] = useState('');
  const [uTitleKn, setUTitleKn] = useState('');
  const [uDesc, setUDesc] = useState('');
  const [uStartPage, setUStartPage] = useState('');
  const [uEndPage, setUEndPage] = useState('');
  const [uCoverUrl, setUCoverUrl] = useState('');
  const [uStatus, setUStatus] = useState<PublishStatus>('draft');
  const [uSourceDocId, setUSourceDocId] = useState('');
  const [uOrigin, setUOrigin] = useState<ContentOrigin>('manual');
  const [uReviewStatus, setUReviewStatus] = useState<ReviewStatus>('approved');
  const [uFormError, setUFormError] = useState<string | null>(null);

  // Lesson modal state
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [deleteLessonTarget, setDeleteLessonTarget] = useState<Lesson | null>(null);

  const [lUnitId, setLUnitId] = useState('');
  const [lSeq, setLSeq] = useState(1);
  const [lTitleEn, setLTitleEn] = useState('');
  const [lTitleKn, setLTitleKn] = useState('');
  const [lDesc, setLDesc] = useState('');
  const [lStartPage, setLStartPage] = useState('');
  const [lEndPage, setLEndPage] = useState('');
  const [lObjectivesText, setLObjectivesText] = useState('');
  const [lImagesText, setLImagesText] = useState('');
  const [lContentRef, setLContentRef] = useState('');
  const [lLangMode, setLLangMode] = useState<LanguageMode>('en');
  const [lPubStatus, setLPubStatus] = useState<PublishStatus>('draft');
  const [lFormError, setLFormError] = useState<string | null>(null);

  const loadWorkspace = async () => {
    if (!textbookId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tb, allClasses, allSubjects, tbUnits] = await Promise.all([
        getTextbookById(textbookId),
        listAllClasses(),
        listAllSubjects(),
        listUnitsByTextbook(textbookId),
      ]);
      setTextbook(tb);
      setUnits(tbUnits);
      if (tb) {
        setClassObj(allClasses.find((c) => c.id === tb.classId) ?? null);
        setSubjectObj(allSubjects.find((s) => s.id === tb.subjectId) ?? null);
      }

      const lessonsEntries = await Promise.all(
        tbUnits.map(async (u) => [u.id, await listLessonsByUnit(u.id)] as const)
      );
      setLessonsByUnit(Object.fromEntries(lessonsEntries));

      setSelectedUnitId((prev) => {
        if (prev && tbUnits.some((u) => u.id === prev)) return prev;
        return tbUnits[0]?.id ?? null;
      });
    } catch {
      showToast('Failed to load textbook units and lessons.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadWorkspace();
  }, [textbookId]);

  const handleAutoDetectUnits = async () => {
    if (!profile?.uid || !textbook?.sourceDocumentId) return;
    setDetectingUnits(true);
    try {
      const res = await detectAndSyncUnitsFromTextbookPdf({
        textbook,
        classObj,
        subjectObj,
        uid: profile.uid,
      });
      showToast(
        res.createdUnitsCount > 0 ||
          res.createdLessonsCount > 0 ||
          res.updatedUnitsCount > 0 ||
          res.updatedLessonsCount > 0
          ? `Re-scanned PDF: added ${res.createdUnitsCount} unit(s) & ${res.createdLessonsCount} lesson(s), updated ${res.updatedUnitsCount + res.updatedLessonsCount} title/page item(s).`
          : `Detected ${res.totalIdentifiedUnits} unit(s) — all titles & page ranges match accurately.`,
        'success'
      );
      await loadWorkspace();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to detect units from the linked textbook PDF.',
        'error'
      );
    } finally {
      setDetectingUnits(false);
    }
  };

  const filteredUnits = useMemo(() => {
    const q = unitSearch.trim().toLowerCase();
    return units
      .filter((u) => {
        if (!q) return true;
        return (
          u.titleEn.toLowerCase().includes(q) ||
          (u.titleKn ?? '').toLowerCase().includes(q) ||
          `unit ${u.unitNumber}`.includes(q)
        );
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [units, unitSearch]);

  const activeUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) ?? null,
    [units, selectedUnitId]
  );

  const activeUnitLessons = useMemo(
    () =>
      activeUnit
        ? [...(lessonsByUnit[activeUnit.id] ?? [])].sort(
            (a, b) => a.lessonSequence - b.lessonSequence
          )
        : [],
    [activeUnit, lessonsByUnit]
  );

  // UNIT HANDLERS
  const openCreateUnitModal = () => {
    setEditingUnit(null);
    setUNumber(units.length + 1);
    setUTitleEn('');
    setUTitleKn('');
    setUDesc('');
    setUStartPage('');
    setUEndPage('');
    setUCoverUrl('');
    setUStatus('draft');
    setUSourceDocId(textbook?.sourceDocumentId ?? '');
    setUOrigin('manual');
    setUReviewStatus('approved');
    setUFormError(null);
    setUnitModalOpen(true);
  };

  const openEditUnitModal = (u: Unit) => {
    setEditingUnit(u);
    setUNumber(u.unitNumber);
    setUTitleEn(u.titleEn);
    setUTitleKn(u.titleKn ?? '');
    setUDesc(u.description ?? '');
    setUStartPage(u.startPage ? String(u.startPage) : '');
    setUEndPage(u.endPage ? String(u.endPage) : '');
    setUCoverUrl(u.coverImageUrl ?? '');
    setUStatus(u.status);
    setUSourceDocId(u.sourceDocumentId ?? '');
    setUOrigin(u.origin);
    setUReviewStatus(u.reviewStatus);
    setUFormError(null);
    setUnitModalOpen(true);
  };

  const handleSaveUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !textbook || !isFirebaseConfigured) return;
    if (uTitleEn.trim().length < 2) {
      setUFormError('Unit title (English) must be at least 2 characters.');
      return;
    }
    const sp = uStartPage ? Number(uStartPage) : undefined;
    const ep = uEndPage ? Number(uEndPage) : undefined;
    if (sp && ep && ep < sp) {
      setUFormError('Ending page must be greater than or equal to starting page.');
      return;
    }

    setBusy(true);
    setUFormError(null);
    try {
      const payload = {
        classId: textbook.classId,
        subjectId: textbook.subjectId,
        textbookId: textbook.id,
        academicYearId: textbook.academicYearId,
        unitNumber: uNumber,
        title: uTitleEn.trim(),
        titleEn: uTitleEn.trim(),
        titleKn: uTitleKn.trim(),
        description: uDesc.trim(),
        startPage: sp,
        endPage: ep,
        coverImageUrl: uCoverUrl.trim(),
        displayOrder: editingUnit ? editingUnit.displayOrder : units.length + 1,
        status: uStatus,
        sourceDocumentId: uSourceDocId.trim(),
        origin: uOrigin,
        reviewStatus: uReviewStatus,
        uid: profile.uid,
      };
      if (editingUnit) {
        await updateUnit(editingUnit.id, payload);
        showToast(`Unit ${uNumber} – ${uTitleEn} updated.`);
      } else {
        const newId = await createUnit(payload);
        setSelectedUnitId(newId);
        showToast(`Unit ${uNumber} – ${uTitleEn} created.`);
      }
      setUnitModalOpen(false);
      await loadWorkspace();
    } catch (err) {
      setUFormError(err instanceof Error ? err.message : 'Unable to save unit.');
    } finally {
      setBusy(false);
    }
  };

  const handleReorderUnit = async (idx: number, dir: -1 | 1) => {
    if (!profile?.uid) return;
    const sorted = [...units].sort((a, b) => a.displayOrder - b.displayOrder);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    setBusy(true);
    try {
      await swapUnitOrder(sorted[idx], sorted[target], profile.uid);
      await loadWorkspace();
    } catch {
      showToast('Failed to reorder units.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUnit = async () => {
    if (!deleteUnitTarget) return;
    setBusy(true);
    try {
      // Delete child lessons first to prevent orphaned lesson documents
      const childLessons = lessonsByUnit[deleteUnitTarget.id] ?? [];
      for (const l of childLessons) {
        await deleteLesson(l.id);
      }
      await deleteUnit(deleteUnitTarget.id);
      showToast(`Unit ${deleteUnitTarget.unitNumber} – ${deleteUnitTarget.titleEn} deleted.`);
      setDeleteUnitTarget(null);
      await loadWorkspace();
    } catch {
      showToast('Failed to delete unit.', 'error');
    } finally {
      setBusy(false);
    }
  };

  // LESSON HANDLERS
  const openCreateLessonModal = (unit: Unit) => {
    const existingCount = (lessonsByUnit[unit.id] ?? []).length;
    setEditingLesson(null);
    setLUnitId(unit.id);
    setLSeq(existingCount + 1);
    setLTitleEn('');
    setLTitleKn('');
    setLDesc('');
    setLStartPage(unit.startPage ? String(unit.startPage) : '');
    setLEndPage(unit.endPage ? String(unit.endPage) : '');
    setLObjectivesText('');
    setLImagesText('');
    setLContentRef('');
    setLLangMode('en');
    setLPubStatus('draft');
    setLFormError(null);
    setLessonModalOpen(true);
  };

  const openEditLessonModal = (les: Lesson) => {
    setEditingLesson(les);
    setLUnitId(les.unitId);
    setLSeq(les.lessonSequence);
    setLTitleEn(les.titleEn);
    setLTitleKn(les.titleKn ?? '');
    setLDesc(les.description ?? '');
    setLStartPage(les.startPage ? String(les.startPage) : '');
    setLEndPage(les.endPage ? String(les.endPage) : '');
    setLObjectivesText((les.learningObjectives ?? []).join('\n'));
    setLImagesText((les.originalImages ?? []).join('\n'));
    setLContentRef(les.contentRef ?? '');
    setLLangMode(les.languageMode);
    setLPubStatus(les.publicationStatus);
    setLFormError(null);
    setLessonModalOpen(true);
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !textbook || !lUnitId || !isFirebaseConfigured) return;
    if (lTitleEn.trim().length < 2) {
      setLFormError('Lesson title (English) must be at least 2 characters.');
      return;
    }
    const sp = lStartPage ? Number(lStartPage) : undefined;
    const ep = lEndPage ? Number(lEndPage) : undefined;
    if (sp && ep && ep < sp) {
      setLFormError('Ending page must be greater than or equal to starting page.');
      return;
    }

    const learningObjectives = lObjectivesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const originalImages = lImagesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    setBusy(true);
    setLFormError(null);
    try {
      const payload = {
        classId: textbook.classId,
        subjectId: textbook.subjectId,
        textbookId: textbook.id,
        unitId: lUnitId,
        academicYearId: textbook.academicYearId,
        title: lTitleEn.trim(),
        titleEn: lTitleEn.trim(),
        titleKn: lTitleKn.trim(),
        description: lDesc.trim(),
        startPage: sp,
        endPage: ep,
        lessonSequence: lSeq,
        learningObjectives,
        originalImages,
        contentRef: lContentRef.trim(),
        languageMode: lLangMode,
        publicationStatus: lPubStatus,
        origin: editingLesson?.origin ?? ('manual' as const),
        reviewStatus: editingLesson?.reviewStatus ?? ('approved' as const),
        uid: profile.uid,
      };
      if (editingLesson) {
        await updateLesson(editingLesson.id, payload);
        showToast(`Lesson "${lTitleEn}" updated.`);
      } else {
        await createLesson(payload);
        showToast(`Lesson "${lTitleEn}" created.`);
      }
      setLessonModalOpen(false);
      await loadWorkspace();
    } catch (err) {
      setLFormError(err instanceof Error ? err.message : 'Unable to save lesson.');
    } finally {
      setBusy(false);
    }
  };

  const handleReorderLesson = async (idx: number, dir: -1 | 1) => {
    if (!profile?.uid) return;
    const target = idx + dir;
    if (target < 0 || target >= activeUnitLessons.length) return;
    setBusy(true);
    try {
      await swapLessonOrder(
        activeUnitLessons[idx],
        activeUnitLessons[target],
        profile.uid
      );
      await loadWorkspace();
    } catch {
      showToast('Failed to reorder lessons.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleQuickToggleLessonPublish = async (les: Lesson) => {
    if (!profile?.uid || !textbook) return;
    const nextStatus: PublishStatus =
      les.publicationStatus === 'published' ? 'draft' : 'published';
    setBusy(true);
    try {
      await updateLesson(les.id, {
        classId: les.classId,
        subjectId: les.subjectId,
        textbookId: textbook.id,
        unitId: les.unitId,
        academicYearId: les.academicYearId,
        title: les.title,
        titleEn: les.titleEn,
        titleKn: les.titleKn,
        description: les.description,
        startPage: les.startPage,
        endPage: les.endPage,
        lessonSequence: les.lessonSequence,
        learningObjectives: les.learningObjectives,
        originalImages: les.originalImages,
        contentRef: les.contentRef,
        languageMode: les.languageMode,
        publicationStatus: nextStatus,
        origin: les.origin,
        reviewStatus: les.reviewStatus,
        uid: profile.uid,
      });
      showToast(
        nextStatus === 'published'
          ? `Lesson "${les.titleEn}" published to Student Hub.`
          : `Lesson "${les.titleEn}" moved back to Draft.`
      );
      await loadWorkspace();
    } catch {
      showToast('Failed to update lesson publication status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteLesson = async () => {
    if (!deleteLessonTarget) return;
    setBusy(true);
    try {
      await deleteLesson(deleteLessonTarget.id);
      showToast(`Lesson "${deleteLessonTarget.titleEn}" deleted.`);
      setDeleteLessonTarget(null);
      await loadWorkspace();
    } catch {
      showToast('Failed to delete lesson.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!textbook) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <p className="font-display text-lg font-bold text-[#0B1F3A]">
          Textbook not found
        </p>
        <Link
          to="/teacher/textbooks"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Textbook Manager</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Breadcrumb */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          {!textbookIdProp && (
            <Link
              to="/teacher/textbooks"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Textbooks</span>
            </Link>
          )}
          <p className="text-xs text-slate-500">
            {classObj ? tc(classObj.nameEn, classObj.nameKn) : textbook.classId} ·{' '}
            {subjectObj ? tc(subjectObj.nameEn, subjectObj.nameKn) : textbook.subjectId} ·{' '}
            <span className="capitalize font-semibold">{textbook.status}</span>
          </p>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
            {tc(textbook.titleEn, textbook.titleKn)}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {textbook.sourceDocumentId && (
            <button
              type="button"
              onClick={() => void handleAutoDetectUnits()}
              disabled={!isFirebaseConfigured || detectingUnits}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {detectingUnits ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {detectingUnits
                  ? 'Scanning & Fixing Units...'
                  : units.length > 0
                    ? 'Re-Scan & Fix Units (AI)'
                    : 'Auto-Detect Units (AI)'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateUnitModal}
            disabled={!isFirebaseConfigured || detectingUnits}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Unit</span>
          </button>
        </div>
      </div>

      {/* Main Split: Units List (Left) + Lessons Inside Selected Unit (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Textbook Units */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0B1F3A] inline-flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Units ({units.length})</span>
              </h2>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={unitSearch}
                onChange={(e) => setUnitSearch(e.target.value)}
                placeholder="Search units..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {filteredUnits.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                {units.length === 0 ? 'No units added to this textbook yet' : 'No matching units'}
              </p>
              <p className="text-xs text-slate-500">
                {textbook.sourceDocumentId
                  ? 'Click Auto-Detect Units (AI) to automatically read your uploaded PDF and create all units and lessons, or add them manually.'
                  : 'Add actual textbook units manually (for example, Unit 1 – Two Little Hands) or link an uploaded PDF first.'}
              </p>
              {units.length === 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {textbook.sourceDocumentId && (
                    <button
                      type="button"
                      disabled={detectingUnits}
                      onClick={() => void handleAutoDetectUnits()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                    >
                      {detectingUnits ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{detectingUnits ? 'Detecting Units...' : 'Auto-Detect Units (AI)'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openCreateUnitModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Unit</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredUnits.map((u, idx) => {
                const selected = u.id === selectedUnitId;
                const lessonCount = (lessonsByUnit[u.id] ?? []).length;
                const canReorder = unitSearch.trim() === '';
                return (
                  <div
                    key={u.id}
                    className={`p-4 transition-colors ${
                      selected ? 'bg-blue-50/60' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedUnitId(u.id)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <p className="text-[11px] font-semibold text-blue-700">
                          Unit {u.unitNumber} · {u.status} ·{' '}
                          {u.origin === 'ai_generated' ? 'AI Generated' : 'Manual'}
                        </p>
                        <p className="text-sm font-bold text-[#0B1F3A] mt-0.5 leading-snug">
                          {tc(u.titleEn, u.titleKn)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                          {lessonCount} {lessonCount === 1 ? 'lesson' : 'lessons'}
                          {u.startPage || u.endPage
                            ? ` · pp. ${u.startPage ?? '?'}–${u.endPage ?? '?'}`
                            : ''}
                        </p>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {canReorder && (
                          <>
                            <button
                              type="button"
                              disabled={busy || idx === 0}
                              onClick={() => void handleReorderUnit(idx, -1)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-white disabled:opacity-30 cursor-pointer"
                              aria-label={`Move Unit ${u.unitNumber} up`}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy || idx === filteredUnits.length - 1}
                              onClick={() => void handleReorderUnit(idx, 1)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-white disabled:opacity-30 cursor-pointer"
                              aria-label={`Move Unit ${u.unitNumber} down`}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setPreviewUnit(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-white cursor-pointer"
                          aria-label={`Preview Unit ${u.unitNumber}`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditUnitModal(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-white cursor-pointer"
                          aria-label={`Edit Unit ${u.unitNumber}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteUnitTarget(u)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete Unit ${u.unitNumber}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Lessons Under Selected Unit */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          {!activeUnit ? (
            <div className="p-12 text-center space-y-2 my-auto">
              <BookMarked className="w-8 h-8 text-blue-500 mx-auto" />
              <p className="font-display text-base font-bold text-[#0B1F3A]">
                Select or create a unit to manage its lessons
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Each textbook unit holds ordered bilingual lessons with page ranges, learning objectives, and draft/publish status.
              </p>
            </div>
          ) : (
            <>
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-blue-700">
                    Unit {activeUnit.unitNumber} Lessons · Review: {activeUnit.reviewStatus.replace('_', ' ')}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#0B1F3A] truncate">
                    {tc(activeUnit.titleEn, activeUnit.titleKn)}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateLessonModal(activeUnit)}
                  disabled={!isFirebaseConfigured}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Lesson</span>
                </button>
              </div>

              {activeUnitLessons.length === 0 ? (
                <div className="p-10 text-center space-y-3">
                  <FileText className="w-7 h-7 text-blue-500 mx-auto" />
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    No lessons inside Unit {activeUnit.unitNumber} yet
                  </p>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Create draft lessons with learning objectives and page ranges, then publish them when ready for the Student Learning Hub.
                  </p>
                  <button
                    type="button"
                    onClick={() => openCreateLessonModal(activeUnit)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create First Lesson</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {activeUnitLessons.map((les, idx) => (
                    <div
                      key={les.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-blue-50/20"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-blue-700">
                            L{les.lessonSequence}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span
                            className={`font-semibold capitalize ${
                              les.publicationStatus === 'published'
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {les.publicationStatus}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-slate-500 uppercase">
                            {les.languageMode}
                          </span>
                          {(les.startPage || les.endPage) && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="font-mono text-slate-500">
                                pp. {les.startPage ?? '?'}–{les.endPage ?? '?'}
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-sm font-bold text-[#0B1F3A]">
                          {tc(les.titleEn, les.titleKn)}
                        </p>
                        {les.description && (
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {les.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={busy || idx === 0}
                          onClick={() => void handleReorderLesson(idx, -1)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          aria-label="Move lesson up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy || idx === activeUnitLessons.length - 1}
                          onClick={() => void handleReorderLesson(idx, 1)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                          aria-label="Move lesson down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleQuickToggleLessonPublish(les)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            les.publicationStatus === 'published'
                              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {les.publicationStatus === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewLesson(les)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          aria-label={`Preview ${les.titleEn}`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditLessonModal(les)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          aria-label={`Edit ${les.titleEn}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteLessonTarget(les)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${les.titleEn}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Add / Edit Unit Modal */}
      <Modal
        open={unitModalOpen}
        onClose={() => setUnitModalOpen(false)}
        title={editingUnit ? `Edit Unit ${editingUnit.unitNumber}` : 'Add Textbook Unit'}
        subtitle="Enter actual textbook unit titles and page ranges. Source document fields prepare this unit for Step 3 PDF extraction."
        size="lg"
      >
        <form onSubmit={handleSaveUnit} className="space-y-4">
          {uFormError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {uFormError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="u-num" className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Number *
              </label>
              <input
                id="u-num"
                type="number"
                min={1}
                max={200}
                required
                value={uNumber}
                onChange={(e) => setUNumber(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="u-sp" className="block text-xs font-semibold text-slate-700 mb-1">
                Starting Page
              </label>
              <input
                id="u-sp"
                type="number"
                min={1}
                max={5000}
                value={uStartPage}
                onChange={(e) => setUStartPage(e.target.value)}
                placeholder="1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="u-ep" className="block text-xs font-semibold text-slate-700 mb-1">
                Ending Page
              </label>
              <input
                id="u-ep"
                type="number"
                min={1}
                max={5000}
                value={uEndPage}
                onChange={(e) => setUEndPage(e.target.value)}
                placeholder="18"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="u-en" className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Title (English) *
              </label>
              <input
                id="u-en"
                type="text"
                required
                maxLength={180}
                value={uTitleEn}
                onChange={(e) => setUTitleEn(e.target.value)}
                placeholder="e.g. Two Little Hands"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="u-kn" className="block text-xs font-semibold text-slate-700 mb-1">
                Kannada Title (Optional)
              </label>
              <input
                id="u-kn"
                type="text"
                maxLength={180}
                value={uTitleKn}
                onChange={(e) => setUTitleKn(e.target.value)}
                placeholder="ಉದಾ: ಎರಡು ಪುಟ್ಟ ಕೈಗಳು"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="u-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="u-desc"
              rows={2}
              maxLength={800}
              value={uDesc}
              onChange={(e) => setUDesc(e.target.value)}
              placeholder="Summary of unit concepts and themes"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="u-img" className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Cover Image URL (Optional)
              </label>
              <input
                id="u-img"
                type="url"
                maxLength={512}
                value={uCoverUrl}
                onChange={(e) => setUCoverUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="u-src" className="block text-xs font-semibold text-slate-700 mb-1">
                Source Document ID (Step 3 Ready)
              </label>
              <input
                id="u-src"
                type="text"
                maxLength={128}
                value={uSourceDocId}
                onChange={(e) => setUSourceDocId(e.target.value)}
                placeholder="Optional PDF document reference"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="u-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Publication Status
              </label>
              <select
                id="u-status"
                value={uStatus}
                onChange={(e) => setUStatus(e.target.value as PublishStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="draft">Draft (Hidden from Students)</option>
                <option value="published">Published (Visible to Students)</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label htmlFor="u-origin" className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Origin
              </label>
              <select
                id="u-origin"
                value={uOrigin}
                onChange={(e) => setUOrigin(e.target.value as ContentOrigin)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="manual">Manual</option>
                <option value="ai_generated">AI Generated</option>
              </select>
            </div>

            <div>
              <label htmlFor="u-review" className="block text-xs font-semibold text-slate-700 mb-1">
                Review Status
              </label>
              <select
                id="u-review"
                value={uReviewStatus}
                onChange={(e) => setUReviewStatus(e.target.value as ReviewStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="approved">Approved</option>
                <option value="pending_review">Pending Teacher Review</option>
                <option value="needs_revision">Needs Revision</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setUnitModalOpen(false)}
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
              <span>{editingUnit ? 'Save Unit' : 'Create Unit'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Unit Modal */}
      <Modal
        open={Boolean(previewUnit)}
        onClose={() => setPreviewUnit(null)}
        title={previewUnit ? `Unit ${previewUnit.unitNumber} – ${tc(previewUnit.titleEn, previewUnit.titleKn)}` : 'Unit Preview'}
        subtitle={previewUnit ? `Unit ID: ${previewUnit.id}` : undefined}
        size="md"
      >
        {previewUnit && (
          <div className="space-y-4 text-sm">
            {previewUnit.coverImageUrl && (
              <div className="h-44 rounded-2xl overflow-hidden border border-slate-100">
                <SafeImage
                  src={previewUnit.coverImageUrl}
                  alt={previewUnit.titleEn}
                  fallbackTitle={previewUnit.titleEn}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            {previewUnit.description && (
              <p className="text-slate-600 leading-relaxed">{previewUnit.description}</p>
            )}
            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
              <div>
                <dt className="text-slate-500">Page Range</dt>
                <dd className="font-mono font-semibold text-slate-800 mt-0.5">
                  {previewUnit.startPage ?? '—'} – {previewUnit.endPage ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="font-semibold capitalize text-slate-800 mt-0.5">
                  {previewUnit.status}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Origin / Review</dt>
                <dd className="font-semibold text-slate-800 mt-0.5">
                  {previewUnit.origin === 'ai_generated' ? 'AI Generated' : 'Manual'} ·{' '}
                  {previewUnit.reviewStatus.replace('_', ' ')}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Source Document ID</dt>
                <dd className="font-mono text-slate-700 mt-0.5">
                  {previewUnit.sourceDocumentId || 'None'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Add / Edit Lesson Modal */}
      <Modal
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        title={editingLesson ? `Edit Lesson · ${editingLesson.titleEn}` : 'Create Lesson'}
        subtitle="Lessons saved as Draft stay hidden from students until published."
        size="xl"
      >
        <form onSubmit={handleSaveLesson} className="space-y-4">
          {lFormError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {lFormError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="l-unit" className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Unit *
              </label>
              <select
                id="l-unit"
                required
                value={lUnitId}
                onChange={(e) => setLUnitId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.unitNumber} – {u.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="l-seq" className="block text-xs font-semibold text-slate-700 mb-1">
                Sequence *
              </label>
              <input
                id="l-seq"
                type="number"
                min={1}
                max={500}
                required
                value={lSeq}
                onChange={(e) => setLSeq(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="l-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                Language Mode
              </label>
              <select
                id="l-lang"
                value={lLangMode}
                onChange={(e) => setLLangMode(e.target.value as LanguageMode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="en">English</option>
                <option value="kn">Kannada</option>
                <option value="kn-en">Kannada + English</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="l-en" className="block text-xs font-semibold text-slate-700 mb-1">
                Lesson Title (English) *
              </label>
              <input
                id="l-en"
                type="text"
                required
                maxLength={180}
                value={lTitleEn}
                onChange={(e) => setLTitleEn(e.target.value)}
                placeholder="e.g. Reciting Two Little Hands"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="l-kn" className="block text-xs font-semibold text-slate-700 mb-1">
                Kannada Title (Optional)
              </label>
              <input
                id="l-kn"
                type="text"
                maxLength={180}
                value={lTitleKn}
                onChange={(e) => setLTitleKn(e.target.value)}
                placeholder="ಕನ್ನಡ ಪಾಠದ ಶೀರ್ಷಿಕೆ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="l-sp" className="block text-xs font-semibold text-slate-700 mb-1">
                Starting Page
              </label>
              <input
                id="l-sp"
                type="number"
                min={1}
                max={5000}
                value={lStartPage}
                onChange={(e) => setLStartPage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="l-ep" className="block text-xs font-semibold text-slate-700 mb-1">
                Ending Page
              </label>
              <input
                id="l-ep"
                type="number"
                min={1}
                max={5000}
                value={lEndPage}
                onChange={(e) => setLEndPage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="l-pub" className="block text-xs font-semibold text-slate-700 mb-1">
                Publication Status
              </label>
              <select
                id="l-pub"
                value={lPubStatus}
                onChange={(e) => setLPubStatus(e.target.value as PublishStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="draft">Draft (Save Draft)</option>
                <option value="published">Published (Live in Student Hub)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="l-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Lesson Description
            </label>
            <textarea
              id="l-desc"
              rows={2}
              maxLength={1000}
              value={lDesc}
              onChange={(e) => setLDesc(e.target.value)}
              placeholder="Summary of what students will learn in this lesson"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="l-obj" className="block text-xs font-semibold text-slate-700 mb-1">
                Learning Objectives (One per line, max 12)
              </label>
              <textarea
                id="l-obj"
                rows={3}
                value={lObjectivesText}
                onChange={(e) => setLObjectivesText(e.target.value)}
                placeholder={'Identify body parts mentioned in the rhyme\nRecite with rhythm and actions'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label htmlFor="l-imgs" className="block text-xs font-semibold text-slate-700 mb-1">
                Original Images URLs / Refs (One per line, max 12)
              </label>
              <textarea
                id="l-imgs"
                rows={3}
                value={lImagesText}
                onChange={(e) => setLImagesText(e.target.value)}
                placeholder="https://... or future Step 3 extracted image path"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="l-ref" className="block text-xs font-semibold text-slate-700 mb-1">
              Content Reference (Prepared for Future AI Lesson Content)
            </label>
            <input
              id="l-ref"
              type="text"
              maxLength={256}
              value={lContentRef}
              onChange={(e) => setLContentRef(e.target.value)}
              placeholder="Optional content ID or storage path"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setLessonModalOpen(false)}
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
              <span>{editingLesson ? 'Save Lesson' : 'Create Lesson'}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Lesson Modal */}
      <Modal
        open={Boolean(previewLesson)}
        onClose={() => setPreviewLesson(null)}
        title={previewLesson ? `Lesson ${previewLesson.lessonSequence}: ${tc(previewLesson.titleEn, previewLesson.titleKn)}` : 'Lesson Preview'}
        subtitle={previewLesson ? `Lesson ID: ${previewLesson.id} · ${previewLesson.publicationStatus}` : undefined}
        size="md"
      >
        {previewLesson && (
          <div className="space-y-4 text-sm">
            {previewLesson.description && (
              <p className="text-slate-600 leading-relaxed">{previewLesson.description}</p>
            )}
            {(previewLesson.learningObjectives ?? []).length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#0B1F3A]">Learning Objectives</p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
                  {previewLesson.learningObjectives!.map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}
            <dl className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
              <div>
                <dt className="text-slate-500">Page Range</dt>
                <dd className="font-mono text-slate-800 mt-0.5">
                  {previewLesson.startPage ?? '—'} – {previewLesson.endPage ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Content Reference</dt>
                <dd className="font-mono text-slate-800 mt-0.5 truncate">
                  {previewLesson.contentRef || 'Ready for AI content'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        open={Boolean(deleteUnitTarget)}
        onClose={() => setDeleteUnitTarget(null)}
        onConfirm={() => void handleDeleteUnit()}
        title={`Delete Unit ${deleteUnitTarget?.unitNumber ?? ''} – ${deleteUnitTarget?.titleEn ?? ''}?`}
        description="Deleting this unit permanently removes the unit and any lessons inside it from Cloud Firestore. This cannot be undone."
        confirmLabel="Delete Unit"
        busy={busy}
      />

      <ConfirmDialog
        open={Boolean(deleteLessonTarget)}
        onClose={() => setDeleteLessonTarget(null)}
        onConfirm={() => void handleDeleteLesson()}
        title={`Delete Lesson "${deleteLessonTarget?.titleEn ?? ''}"?`}
        description="This permanently removes the lesson from Cloud Firestore."
        confirmLabel="Delete Lesson"
        busy={busy}
      />
    </div>
  );
}
