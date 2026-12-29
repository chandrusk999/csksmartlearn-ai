import React, { useMemo, useState } from 'react';
import {
  Archive,
  Calendar,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Search,
} from 'lucide-react';
import { ConfirmDialog } from '../ConfirmDialog';
import { Modal } from '../Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { isFirebaseConfigured } from '../../firebase/config';
import {
  archiveAcademicYear,
  createAcademicYear,
  setActiveAcademicYear,
  updateAcademicYear,
} from '../../services/database';
import type { AcademicYear, AcademicYearStatus } from '../../types/models';

interface AcademicYearsTabProps {
  years: AcademicYear[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function AcademicYearsTab({
  years,
  loading,
  onRefresh,
}: AcademicYearsTabProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AcademicYearStatus>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingYear, setEditingYear] = useState<AcademicYear | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<AcademicYear | null>(null);
  const [busy, setBusy] = useState(false);

  // Form state
  const [name, setName] = useState('2026-2027');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2027-04-30');
  const [status, setStatus] = useState<AcademicYearStatus>('upcoming');
  const [markActive, setMarkActive] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filteredYears = useMemo(() => {
    const q = search.trim().toLowerCase();
    return years
      .filter((y) => {
        if (statusFilter !== 'all' && y.status !== statusFilter) return false;
        if (q && !y.name.toLowerCase().includes(q) && !y.startDate.includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'oldest') return a.startDate.localeCompare(b.startDate);
        return b.startDate.localeCompare(a.startDate);
      });
  }, [years, search, statusFilter, sortBy]);

  const openCreateModal = () => {
    setEditingYear(null);
    setName('2026-2027');
    setStartDate('2026-06-01');
    setEndDate('2027-04-30');
    setStatus(years.length === 0 ? 'active' : 'upcoming');
    setMarkActive(years.length === 0);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (year: AcademicYear) => {
    setEditingYear(year);
    setName(year.name);
    setStartDate(year.startDate);
    setEndDate(year.endDate);
    setStatus(year.status);
    setMarkActive(year.isActive);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !isFirebaseConfigured) return;

    if (name.trim().length < 4) {
      setFormError('Please enter a valid academic year label (e.g. 2026-2027).');
      return;
    }
    if (!startDate || !endDate || endDate <= startDate) {
      setFormError('End date must be later than start date.');
      return;
    }

    setBusy(true);
    setFormError(null);
    try {
      const payload = {
        name: name.trim(),
        startDate,
        endDate,
        status: markActive ? ('active' as const) : status === 'active' ? 'upcoming' : status,
        isActive: markActive,
        uid: profile.uid,
      };
      if (editingYear) {
        await updateAcademicYear(editingYear.id, payload);
        showToast(`Academic year "${payload.name}" updated.`);
      } else {
        await createAcademicYear(payload);
        showToast(`Academic year "${payload.name}" created.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save academic year.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSetActive = async (year: AcademicYear) => {
    if (!profile?.uid || !isFirebaseConfigured) return;
    setBusy(true);
    try {
      await setActiveAcademicYear(year.id, profile.uid);
      showToast(`"${year.name}" is now the active academic year. Historical records remain unchanged.`);
      await onRefresh();
    } catch {
      showToast('Failed to switch active academic year.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = async () => {
    if (!archiveTarget || !profile?.uid || !isFirebaseConfigured) return;
    setBusy(true);
    try {
      await archiveAcademicYear(archiveTarget.id, profile.uid);
      showToast(`Academic year "${archiveTarget.name}" archived.`);
      setArchiveTarget(null);
      await onRefresh();
    } catch {
      showToast('Failed to archive academic year.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search academic years..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            aria-label="Filter academic years by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | AcademicYearStatus)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="archived">Archived</option>
          </select>

          <select
            aria-label="Sort academic years"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'name')}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={!isFirebaseConfigured}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Academic Year</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filteredYears.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0B1F3A]">
              {years.length === 0 ? 'No academic years configured yet' : 'No matching academic years'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Add your current school cycle (for example, 2026–2027) and mark it active. Only one academic year can be active at a time.
            </p>
            {years.length === 0 && isFirebaseConfigured && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create First Academic Year</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500 bg-slate-50/70">
                  <th className="py-3 px-5">Academic Year</th>
                  <th className="py-3 px-4">Start Date</th>
                  <th className="py-3 px-4">End Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredYears.map((yr) => (
                  <tr key={yr.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-3.5 px-5 font-semibold text-[#0B1F3A]">
                      {yr.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                      {yr.startDate}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                      {yr.endDate}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {yr.isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active Year
                        </span>
                      ) : yr.status === 'archived' ? (
                        <span className="text-slate-500">Archived</span>
                      ) : (
                        <span className="text-blue-700">Upcoming</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {!yr.isActive && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleSetActive(yr)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Set Active
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openEditModal(yr)}
                          className="p-2 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                          aria-label={`Edit ${yr.name}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {yr.status !== 'archived' && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setArchiveTarget(yr)}
                            className="p-2 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer"
                            aria-label={`Archive ${yr.name}`}
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingYear ? `Edit Academic Year · ${editingYear.name}` : 'Add Academic Year'}
        subtitle="Only one academic year can be active at a time. Historical records from previous years are always preserved."
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="ay-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Academic Year Label *
            </label>
            <input
              id="ay-name"
              type="text"
              required
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. 2026-2027"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="ay-start" className="block text-xs font-semibold text-slate-700 mb-1">
                Start Date *
              </label>
              <input
                id="ay-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label htmlFor="ay-end" className="block text-xs font-semibold text-slate-700 mb-1">
                End Date *
              </label>
              <input
                id="ay-end"
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              id="ay-active"
              type="checkbox"
              checked={markActive}
              onChange={(e) => setMarkActive(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <label htmlFor="ay-active" className="text-xs font-medium text-slate-700">
              Mark as the single active academic year (archives any previously active year)
            </label>
          </div>

          {!markActive && (
            <div>
              <label htmlFor="ay-status" className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                id="ay-status"
                value={status === 'active' ? 'upcoming' : status}
                onChange={(e) => setStatus(e.target.value as AcademicYearStatus)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="upcoming">Upcoming</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          )}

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
              <span>{editingYear ? 'Save Changes' : 'Create Academic Year'}</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={() => void handleArchive()}
        title={`Archive Academic Year "${archiveTarget?.name ?? ''}"?`}
        description="Archiving marks this academic year inactive while keeping all historical textbooks, units, and lessons intact."
        confirmLabel="Archive Year"
        destructive={false}
        busy={busy}
      />
    </div>
  );
}
