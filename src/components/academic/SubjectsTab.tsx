import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { Modal } from '../Modal';
import {
  getSubjectColorTheme,
  SUBJECT_COLOR_OPTIONS,
  SUBJECT_ICON_OPTIONS,
  SubjectIcon,
} from './SubjectIcon';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { isFirebaseConfigured } from '../../firebase/config';
import {
  assignSubjectToClass,
  createSubject,
  deleteSubject,
  SUGGESTED_SUBJECT_PRESETS,
  swapClassSubjectOrder,
  swapSubjectOrder,
  toggleSubjectActive,
  unassignSubjectFromClass,
  updateSubject,
} from '../../services/database';
import type {
  AcademicClass,
  AcademicYear,
  ClassSubject,
  Subject,
} from '../../types/models';

interface SubjectsTabProps {
  classes: AcademicClass[];
  subjects: Subject[];
  classSubjects: ClassSubject[];
  activeYear: AcademicYear | null;
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function SubjectsTab({
  classes,
  subjects,
  classSubjects,
  activeYear,
  loading,
  onRefresh,
}: SubjectsTabProps) {
  const { profile } = useAuth();
  const { tc } = useLanguage();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  const [code, setCode] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameKn, setNameKn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [iconKey, setIconKey] = useState('book-open');
  const [colorKey, setColorKey] = useState('royal');
  const [isActive, setIsActive] = useState(true);
  const [selectedAssignClasses, setSelectedAssignClasses] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const effectiveClassId = selectedClassId || classes[0]?.id || '';

  const filteredSubjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects
      .filter((s) => {
        if (!q) return true;
        return (
          s.nameEn.toLowerCase().includes(q) ||
          s.nameKn.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [subjects, search]);

  const classAssignments = useMemo(
    () =>
      classSubjects
        .filter((cs) => cs.classId === effectiveClassId && cs.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [classSubjects, effectiveClassId]
  );

  const assignedSubjectIds = useMemo(
    () => new Set(classAssignments.map((cs) => cs.subjectId)),
    [classAssignments]
  );

  const openCreateModal = () => {
    setEditingSubject(null);
    setCode('');
    setNameEn('');
    setNameKn('');
    setDescriptionEn('');
    setIconKey('book-open');
    setColorKey('royal');
    setIsActive(true);
    setSelectedAssignClasses([]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (sub: Subject) => {
    setEditingSubject(sub);
    setCode(sub.code);
    setNameEn(sub.nameEn);
    setNameKn(sub.nameKn);
    setDescriptionEn(sub.descriptionEn ?? '');
    setIconKey(sub.iconKey ?? 'book-open');
    setColorKey(sub.colorKey ?? 'royal');
    setIsActive(sub.isActive);
    const assigned = classSubjects
      .filter((cs) => cs.subjectId === sub.id && cs.isActive)
      .map((cs) => cs.classId);
    setSelectedAssignClasses(assigned);
    setFormError(null);
    setModalOpen(true);
  };

  const handleAddPresetSubject = async (
    preset: (typeof SUGGESTED_SUBJECT_PRESETS)[number]
  ) => {
    if (!profile?.uid || !isFirebaseConfigured) return;
    if (subjects.some((s) => s.code.toUpperCase() === preset.code)) {
      showToast(`${preset.nameEn} is already in your subject catalog.`, 'info');
      return;
    }
    setBusy(true);
    try {
      await createSubject({
        code: preset.code,
        nameEn: preset.nameEn,
        nameKn: preset.nameKn,
        descriptionEn: preset.descriptionEn,
        iconKey: preset.iconKey,
        colorKey: preset.colorKey,
        isActive: true,
        sortOrder: subjects.length + 1,
        uid: profile.uid,
      });
      showToast(`${preset.nameEn} added to subject catalog. Assign it to specific classes below.`);
      await onRefresh();
    } catch {
      showToast(`Failed to add ${preset.nameEn}.`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !isFirebaseConfigured) return;
    if (nameEn.trim().length < 2 || code.trim().length < 2) {
      setFormError('Subject name and code (min 2 characters) are required.');
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      let subjectId: string;
      if (editingSubject) {
        subjectId = editingSubject.id;
        await updateSubject(editingSubject.id, {
          code,
          nameEn,
          nameKn: nameKn || nameEn,
          descriptionEn,
          iconKey,
          colorKey,
          isActive,
          sortOrder: editingSubject.sortOrder,
          uid: profile.uid,
        });
      } else {
        subjectId = await createSubject({
          code,
          nameEn,
          nameKn: nameKn || nameEn,
          descriptionEn,
          iconKey,
          colorKey,
          isActive,
          sortOrder: subjects.length + 1,
          uid: profile.uid,
        });
      }

      // Sync class assignments chosen in modal (configurable class by class)
      const existingAssignments = classSubjects.filter(
        (cs) => cs.subjectId === subjectId
      );
      const existingMap = new Map(existingAssignments.map((a) => [a.classId, a]));

      for (const clsId of selectedAssignClasses) {
        if (!existingMap.has(clsId)) {
          const countInClass = classSubjects.filter((c) => c.classId === clsId).length;
          await assignSubjectToClass({
            classId: clsId,
            subjectId,
            academicYearId: activeYear?.id,
            sortOrder: countInClass + 1,
            uid: profile.uid,
          });
        }
      }

      for (const existing of existingAssignments) {
        if (!selectedAssignClasses.includes(existing.classId)) {
          await unassignSubjectFromClass(existing.id);
        }
      }

      showToast(editingSubject ? `Subject "${nameEn}" updated.` : `Subject "${nameEn}" created.`);
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save subject.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleClassAssignment = async (subjectId: string) => {
    if (!profile?.uid || !effectiveClassId || !isFirebaseConfigured) return;
    setBusy(true);
    try {
      const existing = classSubjects.find(
        (cs) => cs.classId === effectiveClassId && cs.subjectId === subjectId
      );
      if (existing) {
        await unassignSubjectFromClass(existing.id);
        showToast('Subject removed from selected class.');
      } else {
        await assignSubjectToClass({
          classId: effectiveClassId,
          subjectId,
          academicYearId: activeYear?.id,
          sortOrder: classAssignments.length + 1,
          uid: profile.uid,
        });
        showToast('Subject assigned to selected class.');
      }
      await onRefresh();
    } catch {
      showToast('Failed to update class subject assignment.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReorderClassSubject = async (idx: number, dir: -1 | 1) => {
    if (!profile?.uid) return;
    const target = idx + dir;
    if (target < 0 || target >= classAssignments.length) return;
    setBusy(true);
    try {
      await swapClassSubjectOrder(
        classAssignments[idx],
        classAssignments[target],
        profile.uid
      );
      await onRefresh();
    } catch {
      showToast('Failed to reorder class subjects.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleReorderCatalog = async (idx: number, dir: -1 | 1) => {
    if (!profile?.uid) return;
    const sorted = [...subjects].sort((a, b) => a.sortOrder - b.sortOrder);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    setBusy(true);
    try {
      await swapSubjectOrder(sorted[idx], sorted[target], profile.uid);
      await onRefresh();
    } catch {
      showToast('Failed to reorder subjects.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSubject = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      // Remove any classSubject mappings for this subject first
      const linked = classSubjects.filter((cs) => cs.subjectId === deleteTarget.id);
      for (const link of linked) {
        await unassignSubjectFromClass(link.id);
      }
      await deleteSubject(deleteTarget.id);
      showToast(`Subject "${deleteTarget.nameEn}" deleted.`);
      setDeleteTarget(null);
      await onRefresh();
    } catch {
      showToast('Failed to delete subject.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Suggested Subject Presets (Explicit One-Click Add to Catalog — Never Auto-Assigned) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Suggested Primary Subjects (Click to Add to Subject Catalog)
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Subjects are never auto-assigned — configure availability per class below.
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTED_SUBJECT_PRESETS.map((preset) => {
            const exists = subjects.some(
              (s) => s.code.toUpperCase() === preset.code
            );
            return (
              <button
                key={preset.code}
                type="button"
                disabled={busy || exists || !isFirebaseConfigured}
                onClick={() => void handleAddPresetSubject(preset)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  exists
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700'
                }`}
              >
                {exists ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{preset.nameEn}</span>
                <span className="text-slate-400">· {preset.nameKn}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Editable Subject Catalog */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subjects..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              disabled={!isFirebaseConfigured}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : filteredSubjects.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#0B1F3A]">
                No subjects in catalog yet
              </p>
              <p className="text-xs text-slate-500">
                Use the suggested presets above or click &quot;Add Subject&quot; to create custom subjects.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSubjects.map((sub, idx) => {
                const theme = getSubjectColorTheme(sub.colorKey);
                const assignedCount = classSubjects.filter(
                  (cs) => cs.subjectId === sub.id && cs.isActive
                ).length;
                return (
                  <div
                    key={sub.id}
                    className="p-4 flex items-center justify-between gap-3 hover:bg-blue-50/20 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.soft}`}
                      >
                        <SubjectIcon iconKey={sub.iconKey} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1F3A] truncate">
                          {tc(sub.nameEn, sub.nameKn)}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          <span className="font-mono">{sub.code}</span> · {assignedCount}{' '}
                          {assignedCount === 1 ? 'class' : 'classes'} ·{' '}
                          <span className={sub.isActive ? 'text-emerald-700' : 'text-slate-400'}>
                            {sub.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {search.trim() === '' && (
                        <>
                          <button
                            type="button"
                            disabled={busy || idx === 0}
                            onClick={() => void handleReorderCatalog(idx, -1)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            aria-label={`Move ${sub.nameEn} up`}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy || idx === filteredSubjects.length - 1}
                            onClick={() => void handleReorderCatalog(idx, 1)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                            aria-label={`Move ${sub.nameEn} down`}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          if (!profile?.uid) return;
                          setBusy(true);
                          void toggleSubjectActive(sub.id, !sub.isActive, profile.uid)
                            .then(() => onRefresh())
                            .finally(() => setBusy(false));
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      >
                        {sub.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(sub)}
                        className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                        aria-label={`Edit ${sub.nameEn}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sub)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete ${sub.nameEn}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Class-by-Class Subject Assignment Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              Class-by-Class Subject Configuration
            </h3>
            <p className="text-xs text-slate-500">
              Select a class to choose which subjects appear in that class and set their display order.
            </p>
          </div>

          {classes.length === 0 ? (
            <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
              Initialize Classes 1–8 in the Classes tab first to configure class-level subjects.
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="cfg-class" className="block text-xs font-semibold text-slate-700 mb-1">
                  Configure Subjects For
                </label>
                <select
                  id="cfg-class"
                  value={effectiveClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-medium"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} ({c.nameKn})
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned Subjects with Reordering */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  Assigned to this Class ({classAssignments.length})
                </p>
                {classAssignments.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    No subjects assigned to this class yet. Toggle subjects below.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {classAssignments.map((cs, idx) => {
                      const sub = subjects.find((s) => s.id === cs.subjectId);
                      if (!sub) return null;
                      return (
                        <div
                          key={cs.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50/50 border border-blue-100 text-xs"
                        >
                          <span className="font-semibold text-[#0B1F3A] truncate">
                            {idx + 1}. {tc(sub.nameEn, sub.nameKn)}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={busy || idx === 0}
                              onClick={() => void handleReorderClassSubject(idx, -1)}
                              className="p-1 rounded text-slate-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                              aria-label="Move subject up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy || idx === classAssignments.length - 1}
                              onClick={() => void handleReorderClassSubject(idx, 1)}
                              className="p-1 rounded text-slate-500 hover:bg-white disabled:opacity-30 cursor-pointer"
                              aria-label="Move subject down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleClassAssignment(sub.id)}
                              className="px-2 py-1 rounded text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Available Subjects to Assign */}
              {subjects.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-600">
                    Add Subjects to This Class
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {subjects
                      .filter((s) => !assignedSubjectIds.has(s.id))
                      .map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          disabled={busy || !isFirebaseConfigured}
                          onClick={() => void handleToggleClassAssignment(sub.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{sub.nameEn}</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Subject Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSubject ? `Edit Subject · ${editingSubject.nameEn}` : 'Add Subject'}
        subtitle="Configure Kannada and English names, visual icon, accent color, and target classes."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sub-en" className="block text-xs font-semibold text-slate-700 mb-1">
                English Name *
              </label>
              <input
                id="sub-en"
                type="text"
                required
                maxLength={100}
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="English"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sub-kn" className="block text-xs font-semibold text-slate-700 mb-1">
                Kannada Name *
              </label>
              <input
                id="sub-kn"
                type="text"
                required
                maxLength={100}
                value={nameKn}
                onChange={(e) => setNameKn(e.target.value)}
                placeholder="ಇಂಗ್ಲಿಷ್"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label htmlFor="sub-code" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Code *
              </label>
              <input
                id="sub-code"
                type="text"
                required
                maxLength={32}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ENG"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="sub-icon" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Icon
              </label>
              <select
                id="sub-icon"
                value={iconKey}
                onChange={(e) => setIconKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SUBJECT_ICON_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sub-color" className="block text-xs font-semibold text-slate-700 mb-1">
                Subject Colour
              </label>
              <select
                id="sub-color"
                value={colorKey}
                onChange={(e) => setColorKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SUBJECT_COLOR_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sub-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Description (Optional)
            </label>
            <input
              id="sub-desc"
              type="text"
              maxLength={300}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Short curriculum overview"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          {classes.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Assign to Specific Classes (Optional)
              </p>
              <div className="flex flex-wrap gap-2">
                {classes.map((cls) => {
                  const checked = selectedAssignClasses.includes(cls.id);
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() =>
                        setSelectedAssignClasses((prev) =>
                          prev.includes(cls.id)
                            ? prev.filter((id) => id !== cls.id)
                            : [...prev, cls.id]
                        )
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {cls.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <input
              id="sub-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600"
            />
            <label htmlFor="sub-active" className="text-xs font-medium text-slate-700">
              Active Subject
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
              <span>{editingSubject ? 'Save Subject' : 'Create Subject'}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteSubject()}
        title={`Delete Subject "${deleteTarget?.nameEn ?? ''}"?`}
        description="This removes the subject from the catalog and unassigns it from all classes."
        confirmLabel="Delete Subject"
        busy={busy}
      />
    </div>
  );
}
