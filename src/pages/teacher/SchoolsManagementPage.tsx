import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Loader2,
  Mail,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  createLicensedSchool,
  deleteLicensedSchool,
  listSchools,
  renewLicensedSchool,
  setSchoolSubscriptionStatus,
  updateLicensedSchool,
} from '../../services/database';
import { listAllStudentProfilesForTeacher } from '../../services/step4Database';
import type { LanguageMode, School } from '../../types/models';
import type { StudentIdentityProfile } from '../../types/step4';
import {
  computeSubscriptionEnd,
  extendSubscriptionEnd,
  formatDateDisplay,
  formatPlanLabel,
  getDaysRemaining,
  getSchoolSubscriptionState,
  getSubscriptionBadgeMeta,
  getTodayDateString,
  normalizeUdiseCode,
  PLAN_OPTIONS,
  type PlanYears,
  type SchoolSubscriptionState,
} from '../../utils/schoolSubscription';
import { schoolNameToId } from '../../utils/studentAccess';

const CLASS_GRADES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

interface SchoolStudentStats {
  total: number;
  active: number;
  graduated: number;
  leftWithTc: number;
  inactive: number;
  byGrade: Record<number, number>;
}

function getStudentGradeNumber(student: StudentIdentityProfile): number | null {
  const m = /(\d+)/.exec(student.classId || '') || /(\d+)/.exec(student.className || '');
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 8 ? n : null;
}

function computeStatsForStudents(students: StudentIdentityProfile[]): SchoolStudentStats {
  const byGrade: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
  let active = 0;
  let graduated = 0;
  let leftWithTc = 0;
  let inactive = 0;
  for (const s of students) {
    if (s.status === 'graduated') graduated++;
    else if (s.status === 'left_with_tc') leftWithTc++;
    else if (s.status === 'inactive') inactive++;
    else active++;
    const g = getStudentGradeNumber(s);
    if (g !== null) byGrade[g] = (byGrade[g] || 0) + 1;
  }
  return {
    total: students.length,
    active,
    graduated,
    leftWithTc,
    inactive,
    byGrade,
  };
}

function matchStudentToSchool(student: StudentIdentityProfile, school: School): boolean {
  if (student.schoolId && student.schoolId === school.id) return true;
  if (student.schoolName && schoolNameToId(student.schoolName) === school.id) return true;
  return false;
}

export function SchoolsManagementPage() {
  const { profile, isSuperAdmin } = useAuth();
  const { language } = useLanguage();
  const isKn = language === 'kn';

  const [schools, setSchools] = useState<School[]>([]);
  const [students, setStudents] = useState<StudentIdentityProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SchoolSubscriptionState>('all');

  // Create form modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formUdise, setFormUdise] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAdminName, setFormAdminName] = useState('');
  const [formDistrict, setFormDistrict] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formBoard, setFormBoard] = useState('Karnataka State Board');
  const [formLang, setFormLang] = useState<LanguageMode>('kn-en');
  const [formPlan, setFormPlan] = useState<PlanYears>(1);
  const [formStart, setFormStart] = useState<string>(getTodayDateString());

  // Edit modal
  const [editTarget, setEditTarget] = useState<School | null>(null);
  const [editName, setEditName] = useState('');
  const [editUdise, setEditUdise] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAdminName, setEditAdminName] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editBoard, setEditBoard] = useState('');
  const [editLang, setEditLang] = useState<LanguageMode>('kn-en');
  const [editPlan, setEditPlan] = useState<PlanYears>(1);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editStatus, setEditStatus] = useState<'active' | 'disabled'>('active');

  const [copiedUdiseId, setCopiedUdiseId] = useState<string | null>(null);

  // Renew modal
  const [renewTarget, setRenewTarget] = useState<School | null>(null);
  const [renewYears, setRenewYears] = useState<PlanYears>(1);

  // Disable / Remove confirm modals
  const [disableTarget, setDisableTarget] = useState<School | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<School | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [schoolRows, studentRows] = await Promise.all([
        listSchools(),
        listAllStudentProfilesForTeacher().catch(() => [] as StudentIdentityProfile[]),
      ]);
      setSchools(schoolRows);
      setStudents(studentRows);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load licensed schools and student counts.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      void loadData();
    } else {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  const enrichedSchools = useMemo(() => {
    return schools.map((school) => {
      const state = getSchoolSubscriptionState(school);
      const daysRemaining = getDaysRemaining(school.subscriptionEnd);
      const schoolStudents = students.filter((s) => matchStudentToSchool(s, school));
      const stats = computeStatsForStudents(schoolStudents);
      return { school, state, daysRemaining, stats };
    });
  }, [schools, students]);

  const unassignedStudents = useMemo(() => {
    return students.filter((st) => !schools.some((sc) => matchStudentToSchool(st, sc)));
  }, [students, schools]);

  const kpis = useMemo(() => {
    let active = 0;
    let expiringSoon = 0;
    let expiredOrDisabled = 0;
    for (const item of enrichedSchools) {
      if (item.state === 'active') active++;
      else if (item.state === 'expiring_soon') expiringSoon++;
      else expiredOrDisabled++;
    }
    return {
      totalSchools: enrichedSchools.length,
      active,
      expiringSoon,
      expiredOrDisabled,
      totalStudents: students.length,
    };
  }, [enrichedSchools, students.length]);

  const filteredSchools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedSchools.filter(({ school, state }) => {
      if (statusFilter !== 'all' && state !== statusFilter) return false;
      if (!q) return true;
      return (
        school.name.toLowerCase().includes(q) ||
        (school.udiseCode || '').toLowerCase().includes(q) ||
        (school.adminEmail || '').toLowerCase().includes(q) ||
        (school.district || '').toLowerCase().includes(q) ||
        (school.code || '').toLowerCase().includes(q)
      );
    });
  }, [enrichedSchools, search, statusFilter]);

  const handleCopyUdise = async (schoolId: string, udiseCode: string) => {
    try {
      await navigator.clipboard.writeText(udiseCode);
      setCopiedUdiseId(schoolId);
      setTimeout(() => setCopiedUdiseId((prev) => (prev === schoolId ? null : prev)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const openCreateModal = () => {
    setFormName('');
    setFormUdise('');
    setFormEmail('');
    setFormAdminName('');
    setFormDistrict('');
    setFormAddress('');
    setFormBoard('Karnataka State Board');
    setFormLang('kn-en');
    setFormPlan(1);
    setFormStart(getTodayDateString());
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid) return;
    const cleanUdise = normalizeUdiseCode(formUdise);
    if (cleanUdise.length < 4) {
      setError('Please enter a valid School UDISE Code (at least 4 letters/digits).');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await createLicensedSchool({
        name: formName,
        udiseCode: cleanUdise,
        adminEmail: formEmail,
        adminName: formAdminName || formName,
        address: formAddress,
        district: formDistrict,
        board: formBoard,
        defaultLanguage: formLang,
        planYears: formPlan,
        subscriptionStart: formStart,
        approvedBy: profile.uid,
      });
      setNotice(
        `Licensed "${formName.trim()}" (UDISE: ${res.udiseCode}, ${formatPlanLabel(formPlan)}) until ${formatDateDisplay(res.subscriptionEnd)}. Gmail ${formEmail.trim().toLowerCase()} can now sign in with UDISE ${res.udiseCode} to access Teacher Studio & Student Hub.`
      );
      setCreateOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create licensed school.');
    } finally {
      setBusy(false);
    }
  };

  const openEditModal = (school: School) => {
    setEditTarget(school);
    setEditName(school.name);
    setEditUdise(school.udiseCode || '');
    setEditEmail(school.adminEmail || '');
    setEditAdminName(school.adminName || '');
    setEditDistrict(school.district || '');
    setEditAddress(school.address || '');
    setEditBoard(school.board || '');
    setEditLang(school.defaultLanguage || 'kn-en');
    setEditPlan((school.planYears === 2 || school.planYears === 5 ? school.planYears : 1));
    setEditStart(school.subscriptionStart || getTodayDateString());
    setEditEnd(school.subscriptionEnd || computeSubscriptionEnd(getTodayDateString(), 1));
    setEditStatus(school.subscriptionStatus === 'disabled' ? 'disabled' : 'active');
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !profile?.uid) return;
    const cleanUdise = normalizeUdiseCode(editUdise);
    if (cleanUdise.length < 4) {
      setError('Please enter a valid School UDISE Code (at least 4 letters/digits).');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateLicensedSchool(editTarget.id, {
        name: editName,
        udiseCode: cleanUdise,
        adminEmail: editEmail,
        adminName: editAdminName || editName,
        address: editAddress,
        district: editDistrict,
        board: editBoard,
        defaultLanguage: editLang,
        planYears: editPlan,
        subscriptionStart: editStart,
        subscriptionEnd: editEnd,
        subscriptionStatus: editStatus,
        approvedBy: profile.uid,
      });
      setNotice(`Updated license details for "${editName.trim()}" (UDISE: ${cleanUdise}).`);
      setEditTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update school license.');
    } finally {
      setBusy(false);
    }
  };

  const handleRenewConfirm = async () => {
    if (!renewTarget || !profile?.uid) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const { newEnd } = await renewLicensedSchool(renewTarget.id, renewYears, profile.uid);
      setNotice(
        `Renewed "${renewTarget.name}" for ${formatPlanLabel(renewYears)}. New expiry date: ${formatDateDisplay(newEnd)}.`
      );
      setRenewTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to renew school subscription.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (school: School, nextStatus: 'active' | 'disabled') => {
    if (!profile?.uid) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await setSchoolSubscriptionStatus(school.id, nextStatus, profile.uid);
      setNotice(
        nextStatus === 'disabled'
          ? `Disabled "${school.name}". Its Teacher Studio login and Student Hub lesson access are now blocked.`
          : `Re-enabled "${school.name}". Teacher Studio and Student Hub access restored.`
      );
      setDisableTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update school status.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget || !profile?.uid) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await deleteLicensedSchool(deleteTarget.id, profile.uid);
      setNotice(
        `Removed "${deleteTarget.name}" and revoked its assigned Gmail login access.`
      );
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove school.');
    } finally {
      setBusy(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-3">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
          Super Admin Access Only
        </h1>
        <p className="text-sm text-slate-600">
          School licensing, purchase plans (1 / 2 / 5 years), and cross-school dashboards are managed exclusively by the Super Admin.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-blue-600 shrink-0" />
            <span>
              {isKn ? 'ಶಾಲಾ ಪರವಾನಗಿ ಮತ್ತು ಯೋಜನೆಗಳು' : 'Schools & License Plans'}
            </span>
          </h1>
          <p className="text-sm text-slate-600">
            {isKn
              ? 'ಖರೀದಿಸಿದ ಶಾಲೆಗಳ Gmail ಗೆ Teacher Studio ಮತ್ತು Student Hub ಪ್ರವೇಶ ನೀಡಿ (1, 2, ಅಥವಾ 5 ವರ್ಷಗಳ ಯೋಜನೆ) ಮತ್ತು ತರಗತಿವಾರು ವಿದ್ಯಾರ್ಥಿಗಳ ವಿವರ ನೋಡಿ.'
              : 'Assign 1-Year, 2-Year, or 5-Year plans to purchasing schools. Each school Gmail automatically unlocks both Teacher Studio and Student Hub, with live Class 1–8 student counts.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Licensed School</span>
          </button>
        </div>
      </section>

      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-700 hover:text-emerald-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-red-700 hover:text-red-900 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500">Total Schools</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B1F3A]">{kpis.totalSchools}</p>
        </div>
        <div className="bg-white border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-emerald-700">Active Plans</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700">{kpis.active}</p>
        </div>
        <div className="bg-white border border-amber-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-amber-700">Expiring ≤ 30d</p>
          <p className="mt-1 font-mono text-2xl font-bold text-amber-700">{kpis.expiringSoon}</p>
        </div>
        <div className="bg-white border border-red-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-red-700">Expired / Disabled</p>
          <p className="mt-1 font-mono text-2xl font-bold text-red-700">{kpis.expiredOrDisabled}</p>
        </div>
        <div className="bg-white border border-blue-200 rounded-2xl p-4 col-span-2 lg:col-span-1">
          <p className="text-xs font-semibold text-blue-700">Total Students</p>
          <p className="mt-1 font-mono text-2xl font-bold text-blue-700">{kpis.totalStudents}</p>
        </div>
      </section>

      {/* Search & Status Filter */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by school name, UDISE code, Gmail, or district..."
            className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['all', 'All'],
            ['active', 'Active'],
            ['expiring_soon', 'Expiring Soon'],
            ['expired', 'Expired'],
            ['disabled', 'Disabled'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                statusFilter === key
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* School Cards */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading schools and student rosters...</span>
        </div>
      ) : filteredSchools.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {schools.length === 0 ? 'No Licensed Schools Yet' : 'No Matching Schools'}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {schools.length === 0
              ? 'Click "Add Licensed School" to assign a 1-Year, 2-Year, or 5-Year plan to a purchasing school Gmail.'
              : 'Try clearing your search or changing the status filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSchools.map(({ school, state, daysRemaining, stats }) => {
            const badge = getSubscriptionBadgeMeta(state);
            const isDisabled = state === 'disabled';
            return (
              <article
                key={school.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 hover:border-blue-300 transition-colors"
              >
                {/* Card Header */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                        {school.name}
                      </h2>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${badge.className}`}
                      >
                        {isKn ? badge.labelKn : badge.labelEn}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
                        {formatPlanLabel(school.planYears)}
                      </span>
                    </div>

                    {school.address && (
                      <p className="text-xs font-semibold text-slate-600 leading-snug">
                        {school.address}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <Mail className="w-3.5 h-3.5 text-blue-600" />
                        {school.adminEmail || 'No Gmail assigned'}
                      </span>
                      {school.udiseCode ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-900">
                          <KeyRound className="w-3 h-3 text-indigo-600" />
                          <span>UDISE: {school.udiseCode}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopyUdise(school.id, school.udiseCode!)}
                            className="ml-0.5 text-indigo-600 hover:text-indigo-900 cursor-pointer"
                            title="Copy UDISE Code"
                            aria-label={`Copy UDISE code for ${school.name}`}
                          >
                            {copiedUdiseId === school.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          <AlertTriangle className="w-3 h-3" />
                          <span>UDISE missing — click Edit to add</span>
                        </span>
                      )}
                      {school.adminName && <span>Contact: {school.adminName}</span>}
                      {school.district && <span>District: {school.district}</span>}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {formatDateDisplay(school.subscriptionStart)} →{' '}
                          <strong className="text-[#0B1F3A]">
                            {formatDateDisplay(school.subscriptionEnd)}
                          </strong>
                        </span>
                      </span>
                      {daysRemaining !== null && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            daysRemaining < 0
                              ? 'text-red-700'
                              : daysRemaining <= 30
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          {daysRemaining < 0
                            ? `Expired ${Math.abs(daysRemaining)} day(s) ago`
                            : daysRemaining === 0
                              ? 'Expires today'
                              : `${daysRemaining} day(s) remaining`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setRenewTarget(school);
                        setRenewYears(1);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Renew Plan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(school)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    {isDisabled ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleStatus(school, 'active')}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Enable</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDisableTarget(school)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Disable</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(school)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>

                {/* Class 1–8 Student Counts Breakdown */}
                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0B1F3A] inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-blue-600" />
                      <span>Class-Wise Students Added ({stats.total} total)</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-slate-600 font-medium">
                      <span>Active: <strong className="text-emerald-700">{stats.active}</strong></span>
                      <span>Left with TC: <strong className="text-rose-700">{stats.leftWithTc}</strong></span>
                      <span>Graduated: <strong className="text-indigo-700">{stats.graduated}</strong></span>
                      <span>Paused: <strong className="text-amber-700">{stats.inactive}</strong></span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                    {CLASS_GRADES.map((grade) => {
                      const count = stats.byGrade[grade] || 0;
                      return (
                        <div
                          key={grade}
                          className={`rounded-xl border px-2 py-2 text-center ${
                            count > 0
                              ? 'bg-blue-50/70 border-blue-200 text-[#0B1F3A]'
                              : 'bg-slate-50 border-slate-100 text-slate-400'
                          }`}
                        >
                          <p className="text-[11px] font-semibold">Class {grade}</p>
                          <p className="font-mono text-base font-bold tabular-nums">{count}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Legacy / Unassigned Students Notice */}
      {!loading && unassignedStudents.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>{unassignedStudents.length}</strong> student profile(s) are not yet linked to a licensed school record above (legacy or manually added teachers).
          </span>
        </section>
      )}

      {/* CREATE LICENSED SCHOOL MODAL */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Add Licensed School
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600 bg-blue-50 border border-blue-200 rounded-xl p-3 leading-relaxed">
              Assigning a school Gmail automatically grants that account access to both{' '}
              <strong>Teacher Studio</strong> (scoped to this school) and{' '}
              <strong>Student Hub</strong> (`/learn`).
            </p>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    School Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Government Higher Primary School, Dehalli"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    UDISE Code *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={24}
                    value={formUdise}
                    onChange={(e) => setFormUdise(normalizeUdiseCode(e.target.value))}
                    placeholder="29150101201"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono uppercase tracking-wide focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 -mt-2">
                Teachers of this school must enter this exact UDISE Code when signing in with their permitted Gmail.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    School Login Gmail *
                  </label>
                  <input
                    type="email"
                    required
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="school@gmail.com"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Headmaster / Admin Name
                  </label>
                  <input
                    type="text"
                    value={formAdminName}
                    onChange={(e) => setFormAdminName(e.target.value)}
                    placeholder="e.g. Principal Name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  School Address (Printed under School Name on Login, QP, Unit Tests &amp; Worksheets)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={formDistrict}
                    onChange={(e) => setFormDistrict(e.target.value)}
                    placeholder="e.g. Shivamogga"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Board</label>
                  <input
                    type="text"
                    value={formBoard}
                    onChange={(e) => setFormBoard(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Language</label>
                  <select
                    value={formLang}
                    onChange={(e) => setFormLang(e.target.value as LanguageMode)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="kn-en">Bilingual (KN+EN)</option>
                    <option value="kn">Kannada</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              {/* Purchase Plan Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Purchase Plan Policy *
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {PLAN_OPTIONS.map((opt) => (
                    <button
                      key={opt.years}
                      type="button"
                      onClick={() => setFormPlan(opt.years)}
                      className={`rounded-xl border-2 py-2.5 px-3 text-center transition cursor-pointer ${
                        formPlan === opt.years
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-display text-sm font-bold">{opt.shortLabel}</p>
                      <p className="text-[11px] opacity-80">{isKn ? opt.labelKn : 'Purchase Plan'}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formStart}
                    onChange={(e) => setFormStart(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Auto Expiry Date
                  </label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-[#0B1F3A]">
                    {formatDateDisplay(computeSubscriptionEnd(formStart, formPlan))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Grant School Access</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                Edit School License
              </h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">School Name *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">UDISE Code *</label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    maxLength={24}
                    value={editUdise}
                    onChange={(e) => setEditUdise(normalizeUdiseCode(e.target.value))}
                    placeholder="29150101201"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono uppercase tracking-wide focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">School Gmail *</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Admin Name</label>
                  <input
                    type="text"
                    value={editAdminName}
                    onChange={(e) => setEditAdminName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  School Address (Printed under School Name on Login, QP, Unit Tests &amp; Worksheets)
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">District</label>
                  <input
                    type="text"
                    value={editDistrict}
                    onChange={(e) => setEditDistrict(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Board</label>
                  <input
                    type="text"
                    value={editBoard}
                    onChange={(e) => setEditBoard(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as 'active' | 'disabled')}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PLAN_OPTIONS.map((opt) => (
                  <button
                    key={opt.years}
                    type="button"
                    onClick={() => {
                      setEditPlan(opt.years);
                      setEditEnd(computeSubscriptionEnd(editStart || getTodayDateString(), opt.years));
                    }}
                    className={`rounded-xl border-2 py-2 px-2 text-xs font-bold cursor-pointer ${
                      editPlan === opt.years
                        ? 'border-blue-600 bg-blue-50 text-blue-900'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENEW PLAN MODAL */}
      {renewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Renew Subscription — {renewTarget.name}
            </h2>
            <p className="text-xs text-slate-600">
              Current expiry: <strong>{formatDateDisplay(renewTarget.subscriptionEnd)}</strong>.
              Renewal extends from today or the current expiry date (whichever is later) and re-activates access immediately.
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {PLAN_OPTIONS.map((opt) => (
                <button
                  key={opt.years}
                  type="button"
                  onClick={() => setRenewYears(opt.years)}
                  className={`rounded-xl border-2 py-3 px-2 text-center cursor-pointer ${
                    renewYears === opt.years
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  <p className="font-display text-sm font-bold">+{opt.shortLabel}</p>
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
              New Expiry Date:{' '}
              <strong className="text-[#0B1F3A]">
                {formatDateDisplay(extendSubscriptionEnd(renewTarget.subscriptionEnd, renewYears))}
              </strong>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRenewTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRenewConfirm()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Renewal</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISABLE CONFIRM MODAL */}
      {disableTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Disable School Access?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Disabling <strong>{disableTarget.name}</strong> will immediately block its school admin (<strong>{disableTarget.adminEmail}</strong>), all staff teachers (including Teacher Code logins), and all students from opening the portal until you re-enable or renew it.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDisableTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleToggleStatus(disableTarget, 'disabled')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Disable School</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-red-700">
              Remove Licensed School?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              This will permanently remove <strong>{deleteTarget.name}</strong> from your licensed schools list and immediately revoke portal access for its admin (<strong>{deleteTarget.adminEmail}</strong>), all staff teachers, and all students of this school. Existing student records remain preserved safely in Firestore for audit records.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDeleteConfirm()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Remove School</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
