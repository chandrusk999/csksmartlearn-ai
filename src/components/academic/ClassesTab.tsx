import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  GraduationCap,
  Loader2,
  Lock,
  Plus,
  Search,
} from 'lucide-react';
import { Modal } from '../Modal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { isFirebaseConfigured } from '../../firebase/config';
import {
  createAcademicClass,
  initializeDefaultClasses,
  swapClassOrder,
  toggleClassActive,
  updateAcademicClass,
} from '../../services/database';
import type { AcademicClass, ClassSubject } from '../../types/models';

interface ClassesTabProps {
  classes: AcademicClass[];
  classSubjects: ClassSubject[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function ClassesTab({
  classes,
  classSubjects,
  loading,
  onRefresh,
}: ClassesTabProps) {
  const { profile, isSuperAdmin } = useAuth();
  const { tc } = useLanguage();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [busy, setBusy] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<AcademicClass | null>(null);
  const [gradeNumber, setGradeNumber] = useState(1);
  const [nameEn, setNameEn] = useState('');
  const [nameKn, setNameKn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionKn, setDescriptionKn] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredClasses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return classes
      .filter((c) => {
        if (statusFilter === 'active' && !c.isActive) return false;
        if (statusFilter === 'inactive' && c.isActive) return false;
        if (
          q &&
          !c.nameEn.toLowerCase().includes(q) &&
          !c.nameKn.toLowerCase().includes(q) &&
          !c.slug.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [classes, search, statusFilter]);

  const openCreateModal = () => {
    const nextNum = Math.min(12, classes.length + 1);
    setEditingClass(null);
    setGradeNumber(nextNum);
    setNameEn(`Class ${nextNum}`);
    setNameKn(`ತರಗತಿ ${nextNum}`);
    setDescriptionEn('');
    setDescriptionKn('');
    setIsActive(true);
    setSortOrder(nextNum);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (cls: AcademicClass) => {
    setEditingClass(cls);
    setGradeNumber(cls.gradeNumber);
    setNameEn(cls.nameEn);
    setNameKn(cls.nameKn);
    setDescriptionEn(cls.descriptionEn ?? '');
    setDescriptionKn(cls.descriptionKn ?? '');
    setIsActive(cls.isActive);
    setSortOrder(cls.sortOrder);
    setFormError(null);
    setModalOpen(true);
  };

  const handleInitClasses = async () => {
    if (!profile?.uid || !isSuperAdmin || !isFirebaseConfigured) return;
    setBusy(true);
    try {
      await initializeDefaultClasses(profile.uid);
      showToast('Classes 1 to 8 initialized in Firestore.');
      await onRefresh();
    } catch {
      showToast('Failed to initialize Classes 1 to 8.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !isSuperAdmin || !isFirebaseConfigured) return;
    if (nameEn.trim().length < 2) {
      setFormError('English class display name must be at least 2 characters.');
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      const payload = {
        gradeNumber,
        nameEn,
        nameKn: nameKn || nameEn,
        descriptionEn,
        descriptionKn,
        isActive,
        sortOrder,
        uid: profile.uid,
      };
      if (editingClass) {
        await updateAcademicClass(editingClass.id, payload);
        showToast(`${nameEn} updated.`);
      } else {
        await createAcademicClass(payload);
        showToast(`${nameEn} created.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save class.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (cls: AcademicClass) => {
    if (!profile?.uid || !isSuperAdmin || !isFirebaseConfigured) return;
    setBusy(true);
    try {
      await toggleClassActive(cls.id, !cls.isActive, profile.uid);
      showToast(`${cls.nameEn} ${!cls.isActive ? 'activated' : 'deactivated'}.`);
      await onRefresh();
    } catch {
      showToast('Failed to update class status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    if (!profile?.uid || !isSuperAdmin) return;
    const sorted = [...classes].sort((a, b) => a.sortOrder - b.sortOrder);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    setBusy(true);
    try {
      await swapClassOrder(sorted[index], sorted[targetIndex], profile.uid);
      await onRefresh();
    } catch {
      showToast('Failed to reorder classes.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {!isSuperAdmin && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50 border border-blue-100 text-xs text-[#0B1F3A]">
          <Lock className="w-4 h-4 text-blue-700 shrink-0" />
          <span>
            Class structure is managed by the Super Admin. Authorised teachers can configure subjects, textbooks, units, and lessons under active classes.
          </span>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search classes (English or Kannada)..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            aria-label="Filter classes by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="all">All Classes</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {isSuperAdmin && isFirebaseConfigured && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {classes.length < 8 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleInitClasses()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GraduationCap className="w-4 h-4" />}
                <span>Initialize Classes 1–8</span>
              </button>
            )}
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Class</span>
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              No classes found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Initialize Classes 1 to 8 in Cloud Firestore to unlock subject assignment, textbooks, units, and Student Hub pages.
            </p>
            {isSuperAdmin && isFirebaseConfigured && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleInitClasses()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Classes 1–8</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50/70">
                  <th className="py-3 px-5">Order</th>
                  <th className="py-3 px-4">Class Name (EN / KN)</th>
                  <th className="py-3 px-4">Class ID &amp; Route</th>
                  <th className="py-3 px-4">Assigned Subjects</th>
                  <th className="py-3 px-4">Status</th>
                  {isSuperAdmin && <th className="py-3 px-5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredClasses.map((cls, idx) => {
                  const assignedCount = classSubjects.filter(
                    (cs) => cs.classId === cls.id && cs.isActive
                  ).length;
                  const canReorder = search.trim() === '' && statusFilter === 'all';
                  return (
                    <tr key={cls.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-3.5 px-5 font-mono text-xs text-slate-500 tabular-nums">
                        #{cls.sortOrder}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0B1F3A]">
                          {tc(cls.nameEn, cls.nameKn)}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {cls.nameEn} · {cls.nameKn}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        {cls.id} · /learn/{cls.slug}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-700 tabular-nums">
                        {assignedCount}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        <span className={cls.isActive ? 'text-emerald-700' : 'text-slate-500'}>
                          {cls.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      {isSuperAdmin && (
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {canReorder && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy || idx === 0}
                                  onClick={() => void handleMove(idx, -1)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                  aria-label={`Move ${cls.nameEn} up`}
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || idx === filteredClasses.length - 1}
                                  onClick={() => void handleMove(idx, 1)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                  aria-label={`Move ${cls.nameEn} down`}
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggle(cls)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              {cls.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => openEditModal(cls)}
                              className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                              aria-label={`Edit ${cls.nameEn}`}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Class Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingClass ? `Edit ${editingClass.nameEn}` : 'Add New Class'}
        subtitle="Configure bilingual English and Kannada class display names and visibility for Student Learning Hub."
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="cls-num" className="block text-xs font-semibold text-slate-700 mb-1">
                Class Number *
              </label>
              <input
                id="cls-num"
                type="number"
                min={1}
                max={12}
                required
                value={gradeNumber}
                onChange={(e) => setGradeNumber(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label htmlFor="cls-order" className="block text-xs font-semibold text-slate-700 mb-1">
                Sort Order *
              </label>
              <input
                id="cls-order"
                type="number"
                min={1}
                max={100}
                required
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="cls-en" className="block text-xs font-semibold text-slate-700 mb-1">
                Display Name (English) *
              </label>
              <input
                id="cls-en"
                type="text"
                required
                maxLength={80}
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Class 1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cls-kn" className="block text-xs font-semibold text-slate-700 mb-1">
                Display Name (Kannada) *
              </label>
              <input
                id="cls-kn"
                type="text"
                required
                maxLength={80}
                value={nameKn}
                onChange={(e) => setNameKn(e.target.value)}
                placeholder="ತರಗತಿ 1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="cls-desc-en" className="block text-xs font-semibold text-slate-700 mb-1">
              Description (English)
            </label>
            <input
              id="cls-desc-en"
              type="text"
              maxLength={300}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Short description for students"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cls-desc-kn" className="block text-xs font-semibold text-slate-700 mb-1">
              Description (Kannada)
            </label>
            <input
              id="cls-desc-kn"
              type="text"
              maxLength={300}
              value={descriptionKn}
              onChange={(e) => setDescriptionKn(e.target.value)}
              placeholder="ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              id="cls-active"
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600"
            />
            <label htmlFor="cls-active" className="text-xs font-medium text-slate-700">
              Active (visible in Student Learning Hub)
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
              <span>{editingClass ? 'Save Class' : 'Create Class'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
