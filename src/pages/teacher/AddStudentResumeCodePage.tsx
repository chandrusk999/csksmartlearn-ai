import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  MessageCircle,
  Pencil,
  PenTool,
  Printer,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  getSystemSettings,
  listActiveClasses,
  listSchools,
} from '../../services/database';
import {
  createTeacherRosterStudent,
  listAllStudentProfilesForTeacher,
  updateTeacherRosterStudent,
} from '../../services/step4Database';
import type { AcademicClass, School } from '../../types/models';
import type { StudentIdentityProfile } from '../../types/step4';
import { HeadmasterSettingsModal } from '../../components/common/HeadmasterSettingsModal';
import {
  buildWhatsAppShareUrl,
  getSchoolBranding,
  type SchoolBranding,
} from '../../services/schoolBrandingService';
import { getStudentStatusLabel, schoolNameToId } from '../../utils/studentAccess';
import {
  filterClassesForTeacher,
  isClassAllowedForTeacher,
} from '../../utils/teacherScope';

const FALLBACK_CLASSES: AcademicClass[] = [1, 2, 3, 4, 5, 6, 7, 8].map((g) => ({
  id: `class-${g}`,
  gradeNumber: g,
  slug: `class-${g}`,
  nameEn: `Class ${g}`,
  nameKn: `ತರಗತಿ ${g}`,
  isActive: true,
  sortOrder: g,
  createdBy: 'system',
}));

export function AddStudentResumeCodePage() {
  const { profile, isSuperAdmin, isStaffTeacher, isCodeOnlyTeacher } = useAuth();
  const { language } = useLanguage();
  const isKn = language === 'kn';

  const [classes, setClasses] = useState<AcademicClass[]>(FALLBACK_CLASSES);
  const [schools, setSchools] = useState<School[]>([]);
  const [students, setStudents] = useState<StudentIdentityProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [defaultAcademicYear, setDefaultAcademicYear] = useState('2026-2027');

  // Enrollment form
  const [newName, setNewName] = useState('');
  const [newClassId, setNewClassId] = useState('class-1');
  const [newRoll, setNewRoll] = useState('');
  const [newSection, setNewSection] = useState('A');
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newAcademicYear, setNewAcademicYear] = useState('2026-2027');
  const [newWhatsApp, setNewWhatsApp] = useState('');
  const [creating, setCreating] = useState(false);

  // School branding / Headmaster signature settings
  const [hmModalOpen, setHmModalOpen] = useState(false);
  const [branding, setBranding] = useState<SchoolBranding | null>(null);

  // Feedback & issued slip
  const [lastIssued, setLastIssued] = useState<StudentIdentityProfile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  // List filter
  const [filterClass, setFilterClass] = useState('');
  const [filterSearch, setFilterSearch] = useState('');

  // Edit Student modal (fix wrong name or details without changing Resume Code)
  const [editingStudent, setEditingStudent] = useState<StudentIdentityProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editClassId, setEditClassId] = useState('class-1');
  const [editRoll, setEditRoll] = useState('');
  const [editSection, setEditSection] = useState('A');
  const [editAcademicYear, setEditAcademicYear] = useState('2026-2027');
  const [editSchoolName, setEditSchoolName] = useState('');
  const [editWhatsApp, setEditWhatsApp] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (!isSuperAdmin && profile?.schoolName) {
      setNewSchoolName(profile.schoolName);
    }
  }, [isSuperAdmin, profile?.schoolName]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const scope = profile
        ? { role: profile.role, uid: profile.uid, schoolId: profile.schoolId }
        : undefined;
      const [clsRows, stuRows, settings, schoolRows, brandingRow] = await Promise.all([
        listActiveClasses().catch(() => [] as AcademicClass[]),
        listAllStudentProfilesForTeacher(scope).catch(() => [] as StudentIdentityProfile[]),
        getSystemSettings().catch(() => null),
        isSuperAdmin ? listSchools().catch(() => [] as School[]) : Promise.resolve([] as School[]),
        getSchoolBranding(profile?.schoolId, profile?.schoolName).catch(() => null),
      ]);
      const mergedClasses = filterClassesForTeacher(
        profile,
        clsRows.length > 0 ? clsRows : FALLBACK_CLASSES
      );
      const scopedStudents = isStaffTeacher
        ? stuRows.filter((s) => isClassAllowedForTeacher(profile, s.classId))
        : stuRows;
      setClasses(mergedClasses);
      setStudents(scopedStudents);
      setSchools(schoolRows);
      if (brandingRow) setBranding(brandingRow);
      if (settings?.academicYear) {
        setDefaultAcademicYear(settings.academicYear);
        setNewAcademicYear((prev) => prev || settings.academicYear);
      }
      if (mergedClasses.length > 0 && !mergedClasses.some((c) => c.id === newClassId)) {
        setNewClassId(mergedClasses[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin, isStaffTeacher, newClassId, profile]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.nameEn])),
    [classes]
  );

  const countsByClass = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of classes) counts[c.id] = 0;
    for (const s of students) {
      counts[s.classId] = (counts[s.classId] || 0) + 1;
    }
    return counts;
  }, [classes, students]);

  const filteredStudents = useMemo(() => {
    const q = filterSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (filterClass && s.classId !== filterClass) return false;
      if (!q) return true;
      return `${s.displayName} ${s.rollNumber || ''} ${s.section || ''} ${s.resumeCode || ''} ${s.whatsappNumber || ''} ${s.schoolName || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [students, filterClass, filterSearch]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedName = newName.trim();
    if (trimmedName.length < 2) {
      setError('Student full name must be at least 2 characters.');
      return;
    }

    const effectiveSchoolName = !isSuperAdmin && profile?.schoolName
      ? profile.schoolName
      : newSchoolName.trim();
    const effectiveSchoolId = !isSuperAdmin && profile?.schoolId
      ? profile.schoolId
      : effectiveSchoolName
        ? schoolNameToId(effectiveSchoolName)
        : undefined;

    setCreating(true);
    try {
      const created = await createTeacherRosterStudent(
        {
          displayName: trimmedName,
          classId: newClassId,
          className: classMap.get(newClassId) || newClassId,
          rollNumber: newRoll.trim(),
          section: newSection.trim() || 'A',
          schoolName: effectiveSchoolName || undefined,
          schoolId: effectiveSchoolId,
          academicYearId: newAcademicYear.trim() || defaultAcademicYear,
          whatsappNumber: newWhatsApp.trim() || undefined,
        },
        profile?.uid || 'teacher'
      );
      setLastIssued(created);
      setNotice(
        `Created profile for ${created.displayName} (${classMap.get(created.classId) || created.classId}) with Resume Code ${created.resumeCode}.`
      );
      setNewName('');
      setNewRoll('');
      setNewWhatsApp('');
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create student profile right now.'
      );
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (stu: StudentIdentityProfile) => {
    setEditingStudent(stu);
    setEditName(stu.displayName);
    setEditClassId(stu.classId);
    setEditRoll(stu.rollNumber || '');
    setEditSection(stu.section || 'A');
    setEditAcademicYear(stu.academicYearId || defaultAcademicYear);
    setEditSchoolName(stu.schoolName || profile?.schoolName || '');
    setEditWhatsApp(stu.whatsappNumber || '');
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setEditError(null);

    const trimmedName = editName.trim();
    if (trimmedName.length < 2) {
      setEditError(
        isKn
          ? 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳಿರಬೇಕು.'
          : 'Student full name must be at least 2 characters.'
      );
      return;
    }

    const updatedClassName = classMap.get(editClassId) || editClassId;
    const patchRoll = editRoll.trim();
    const patchSection = editSection.trim().toUpperCase() || 'A';
    const patchYear = editAcademicYear.trim() || defaultAcademicYear;
    const patchSchoolName = isSuperAdmin
      ? editSchoolName.trim()
      : profile?.schoolName || editingStudent.schoolName || '';
    const patchWhatsApp = editWhatsApp.trim();

    setSavingEdit(true);
    try {
      await updateTeacherRosterStudent(editingStudent.id, {
        displayName: trimmedName,
        classId: editClassId,
        className: updatedClassName,
        rollNumber: patchRoll,
        section: patchSection,
        academicYearId: patchYear,
        whatsappNumber: patchWhatsApp,
        ...(isSuperAdmin ? { schoolName: patchSchoolName } : {}),
      });

      const updatedLocal: StudentIdentityProfile = {
        ...editingStudent,
        displayName: trimmedName,
        classId: editClassId,
        className: updatedClassName,
        rollNumber: patchRoll,
        section: patchSection,
        academicYearId: patchYear,
        whatsappNumber: patchWhatsApp || undefined,
        ...(isSuperAdmin
          ? {
              schoolName: patchSchoolName || undefined,
              schoolId: patchSchoolName ? schoolNameToId(patchSchoolName) : undefined,
            }
          : {}),
      };

      if (lastIssued?.id === editingStudent.id) {
        setLastIssued(updatedLocal);
      }
      setEditingStudent(null);
      setError(null);
      setNotice(
        isKn
          ? `${trimmedName} ಅವರ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ. ರೆಸ್ಯೂಮ್ ಕೋಡ್ (${editingStudent.resumeCode}) ಬದಲಾಗಿಲ್ಲ.`
          : `Updated student details for ${trimmedName}. Resume Code (${editingStudent.resumeCode}) stays the same.`
      );
      await loadData();
    } catch (err) {
      setEditError(
        err instanceof Error
          ? err.message
          : isKn
            ? 'ವಿದ್ಯಾರ್ಥಿಯ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'
            : 'Could not update student details right now.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  if (isCodeOnlyTeacher) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-indigo-200 bg-indigo-50 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <KeyRound className="h-6 w-6 text-indigo-700 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
              {isKn
                ? 'ಶಾಲಾ Gmail ಲಾಗಿನ್ ಅಗತ್ಯವಿದೆ'
                : 'Verified School Gmail Sign-In Required'}
            </h1>
            <p className="text-sm text-slate-700 leading-relaxed">
              {isKn
                ? 'ವಿದ್ಯಾರ್ಥಿಗಳ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಸೇರಿಸಲು ಮತ್ತು ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡಲು ನಿಮ್ಮ ಮುಖ್ಯ ಶಿಕ್ಷಕರು (HM) ಅನುಮತಿಸಿರುವ ಶಾಲಾ Gmail & UDISE ಕೋಡ್ ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ.'
                : 'To protect student privacy, adding students and issuing Resume Codes requires signing in with your HM-approved school Gmail and UDISE code.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <span>{isKn ? 'Gmail ಮೂಲಕ ಲಾಗಿನ್' : 'Sign In with School Gmail'}</span>
              </Link>
              <Link
                to="/teacher/question-papers"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-4 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
              >
                <span>{isKn ? 'Question Paper ತೆರೆಯಿರಿ' : 'Open Question Paper'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A] flex items-center gap-2.5">
            <UserPlus className="h-6 w-6 text-blue-600 shrink-0" />
            <span>
              {isKn
                ? 'ವಿದ್ಯಾರ್ಥಿ ಸೇರಿಸಿ ಮತ್ತು ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡಿ'
                : 'Add Student & Issue Resume Code'}
            </span>
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {isKn
              ? 'ನಿಮ್ಮ ಶಾಲೆಯ ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ಸೃಷ್ಟಿಸಿ, ಅವರ ತರಗತಿಗೆ ಮಾತ್ರ ಲಾಕ್ ಆಗಿರುವ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡಿ.'
              : 'Create a school student profile and issue a unique, class-locked Resume Code for Student Learning Hub.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setHmModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <PenTool className="h-4 w-4 text-amber-700" />
            <span>
              {isKn
                ? 'ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಹೆಸರು & ಸಹಿ'
                : 'Headmaster Name & Signature'}
            </span>
          </button>
          <Link
            to="/teacher/student-progress"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Users className="h-4 w-4 text-blue-600" />
            <span>Students &amp; Progress</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Slips</span>
          </button>
          <button
            type="button"
            onClick={() => void loadData()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </section>

      {/* School Scope & Headmaster Certificate Status Banner */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-800 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Building2 className="h-4 w-4 text-blue-700 shrink-0" />
          {!isSuperAdmin ? (
            <span>
              <strong>Assigned School:</strong>{' '}
              {profile?.schoolName ? (
                <span className="font-bold text-[#0B1F3A]">{profile.schoolName}</span>
              ) : (
                <span className="text-amber-800 font-semibold">
                  Not yet assigned — ask Super Admin to link your school in Schools &amp; Plans.
                </span>
              )}{' '}
              · Students added here are automatically linked to your school.
            </span>
          ) : (
            <span>
              <strong>Certificate Headmaster:</strong>{' '}
              {branding?.headmasterName ? (
                <span className="font-bold text-[#0B1F3A]">{branding.headmasterName}</span>
              ) : (
                <span className="text-amber-800 font-semibold">Not set yet</span>
              )}
              {branding?.headmasterSignatureDataUrl ? ' · Signature uploaded' : ' · Signature missing'}
            </span>
          )}
        </div>
        {!isSuperAdmin && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <PenTool className="h-3.5 w-3.5 text-amber-700" />
            <span>
              HM:{' '}
              <strong>{branding?.headmasterName || 'Not set'}</strong>{' '}
              ({branding?.headmasterSignatureDataUrl ? 'Signed' : 'No signature'})
            </span>
          </span>
        )}
      </div>

      {/* Form + Instant Resume Code Slip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 print:block">
        {/* Left: Dedicated Student Enrollment Form */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 print:hidden">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
                {isKn ? 'ಹೊಸ ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿ' : 'New Student Enrollment'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Students cannot self-register. Every profile created here receives a unique Resume Code locked exclusively to their assigned class until year-end promotion.
              </p>
            </div>
          </div>

          {notice && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ವಿದ್ಯಾರ್ಥಿಯ ಪೂರ್ಣ ಹೆಸರು *' : 'Student Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Aarav Kumar"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ತರಗತಿ (1–8) *' : 'Assigned Class *'}
                </label>
                <select
                  value={newClassId}
                  onChange={(e) => setNewClassId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold focus:border-blue-600 focus:outline-none"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isKn ? c.nameKn : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ಹಾಜರಾತಿ ಸಂಖ್ಯೆ (Roll No) *' : 'Roll Number *'}
                </label>
                <input
                  type="text"
                  required
                  value={newRoll}
                  onChange={(e) => setNewRoll(e.target.value)}
                  placeholder="e.g. 12"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ವಿಭಾಗ (Section)' : 'Section'}
                </label>
                <input
                  type="text"
                  value={newSection}
                  onChange={(e) => setNewSection(e.target.value)}
                  placeholder="A"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ' : 'Academic Year'}
                </label>
                <input
                  type="text"
                  value={newAcademicYear}
                  onChange={(e) => setNewAcademicYear(e.target.value)}
                  placeholder="2026-2027"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn
                    ? 'ವಿದ್ಯಾರ್ಥಿ / ಪೋಷಕರ WhatsApp ಸಂಖ್ಯೆ (ಪ್ರಮಾಣಪತ್ರ ಹಂಚಿಕೆಗೆ)'
                    : 'Student / Parent WhatsApp Number (for Certificates)'}
                </label>
                <div className="relative">
                  <MessageCircle className="h-4 w-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={newWhatsApp}
                    onChange={(e) => setNewWhatsApp(e.target.value)}
                    placeholder="e.g. 9876543210 or +919876543210"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3.5 py-2.5 text-sm font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {isKn
                    ? '10 ಅಂಕಿಯ ಸಂಖ್ಯೆಯನ್ನು ಹಾಕಿ (91 ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೇರಿಸಲಾಗುತ್ತದೆ). PDF ಪ್ರಮಾಣಪತ್ರವನ್ನು WhatsApp ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಲು ಬಳಸಲಾಗುತ್ತದೆ.'
                    : 'Enter a 10-digit mobile number (+91 is added automatically for WhatsApp certificate sharing).'}
                </p>
              </div>

              {isSuperAdmin && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ಶಾಲೆಯ ಹೆಸರು' : 'School Name'}
                  </label>
                  <input
                    type="text"
                    list="licensed-schools-list"
                    value={newSchoolName}
                    onChange={(e) => setNewSchoolName(e.target.value)}
                    placeholder="Select or type school name (e.g. GHPS Dehalli)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <datalist id="licensed-schools-list">
                    {schools.map((sch) => (
                      <option key={sch.id} value={sch.name} />
                    ))}
                  </datalist>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              <span>
                {creating
                  ? 'Creating Student & Issuing Code...'
                  : isKn
                    ? 'ವಿದ್ಯಾರ್ಥಿ ಸೇರಿಸಿ & ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡಿ'
                    : 'Add Student & Issue Resume Code'}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Issued Resume Code Slip Card */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4">
          {lastIssued ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Resume Code Issued
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {lastIssued.academicYearId || defaultAcademicYear}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">Student Name</p>
                <p className="font-display text-2xl font-extrabold text-[#0B1F3A]">
                  {lastIssued.displayName}
                </p>
                {lastIssued.schoolName && (
                  <p className="text-xs font-bold text-blue-700">{lastIssued.schoolName}</p>
                )}
                <p className="text-xs text-slate-600 font-semibold">
                  {classMap.get(lastIssued.classId) || lastIssued.classId}
                  {lastIssued.section ? ` · Section ${lastIssued.section}` : ''}
                  {lastIssued.rollNumber ? ` · Roll No. ${lastIssued.rollNumber}` : ''}
                </p>
                {lastIssued.whatsappNumber && (
                  <p className="text-xs font-mono font-bold text-emerald-700 inline-flex items-center gap-1 pt-0.5">
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{lastIssued.whatsappNumber}</span>
                  </p>
                )}
              </div>

              <div className="rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/70 p-4 text-center space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                  Personal Login Resume Code
                </p>
                <p className="font-mono text-2xl font-black tracking-wider text-[#0B1F3A] select-all">
                  {lastIssued.resumeCode}
                </p>
                <p className="text-[11px] text-slate-600">
                  Share this code with the student/parent to open{' '}
                  <strong>{classMap.get(lastIssued.classId) || lastIssued.classId}</strong> in Student Hub.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
                <button
                  type="button"
                  onClick={() => void handleCopy(lastIssued.resumeCode)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#16315a] cursor-pointer"
                >
                  {copiedCode === lastIssued.resumeCode ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span>{copiedCode === lastIssued.resumeCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
                {lastIssued.whatsappNumber && (
                  <a
                    href={buildWhatsAppShareUrl(
                      lastIssued.whatsappNumber,
                      `Namaste! ${lastIssued.displayName}'s Student Hub Resume Code (${classMap.get(lastIssued.classId) || lastIssued.classId}) is: ${lastIssued.resumeCode}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => openEditModal(lastIssued)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-blue-800 hover:bg-blue-100 cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                  <span>{isKn ? 'ತಿದ್ದುಪಡಿ' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="my-auto text-center py-6 space-y-3 print:hidden">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <KeyRound className="w-7 h-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Ready to Issue a Resume Code
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                Fill in the student&apos;s name, class, and roll number on the left. Their personal Resume Code slip will appear here immediately for copying or printing.
              </p>
            </div>
          )}

          {/* Quick How-it-Works Box */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-[11px] text-slate-600 space-y-1 print:hidden">
            <p className="font-bold text-[#0B1F3A]">Important Rules</p>
            <p>• Each Resume Code unlocks <strong>only the assigned class</strong>.</p>
            <p>• At year-end, promote students in <strong>Student Progress</strong> to disable the old class and unlock the next.</p>
          </div>
        </section>
      </div>

      {/* Class 1–8 Live Enrollment Summary Strip */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-xs font-bold text-[#0B1F3A] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-blue-600" />
            <span>Students Added by Class ({students.length} total)</span>
          </p>
          {filterClass && (
            <button
              type="button"
              onClick={() => setFilterClass('')}
              className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
            >
              Show All Classes
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {classes.slice(0, 8).map((c) => {
            const count = countsByClass[c.id] || 0;
            const active = filterClass === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilterClass(active ? '' : c.id)}
                className={`rounded-xl border px-2 py-2 text-center transition cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : count > 0
                      ? 'border-blue-200 bg-blue-50/70 text-[#0B1F3A] hover:border-blue-400'
                      : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                }`}
              >
                <p className="text-[11px] font-semibold">Class {c.gradeNumber}</p>
                <p className="font-mono text-base font-bold tabular-nums">{count}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Issued Resume Codes Directory (Printable) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[#0B1F3A]">
              Issued Resume Codes ({filteredStudents.length})
            </h2>
            <p className="text-xs text-slate-500">
              Copy or print Resume Codes for students and parents.
            </p>
          </div>
          <div className="relative w-full sm:w-72 print:hidden">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Search name, roll no, or code..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading issued Resume Codes...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No students found yet. Use the form above to add a student and issue their Resume Code.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                  <th className="py-2.5 pr-4">Student</th>
                  <th className="py-2.5 px-3">Class / Sec</th>
                  <th className="py-2.5 px-3">Roll No</th>
                  {isSuperAdmin && <th className="py-2.5 px-3">School</th>}
                  <th className="py-2.5 px-3">WhatsApp</th>
                  <th className="py-2.5 px-3">Resume Code</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right print:hidden">
                    {isKn ? 'ಕ್ರಿಯೆಗಳು' : 'Actions'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-4 font-bold text-[#0B1F3A]">{stu.displayName}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700 font-semibold">
                      {classMap.get(stu.classId) || stu.classId}
                      {stu.section ? ` · ${stu.section}` : ''}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{stu.rollNumber || '—'}</td>
                    {isSuperAdmin && (
                      <td className="py-2.5 px-3 text-slate-600">{stu.schoolName || '—'}</td>
                    )}
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                      {stu.whatsappNumber ? (
                        <a
                          href={buildWhatsAppShareUrl(
                            stu.whatsappNumber,
                            `Namaste! ${stu.displayName}'s Student Hub Resume Code is: ${stu.resumeCode}`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-700 font-bold hover:underline"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>{stu.whatsappNumber}</span>
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-blue-800 whitespace-nowrap">
                      {stu.resumeCode}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">
                      {getStudentStatusLabel(stu.status)}
                    </td>
                    <td className="py-2.5 pl-3 text-right print:hidden">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(stu)}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-800 hover:bg-blue-100 cursor-pointer"
                          title={isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು / ವಿವರ ತಿದ್ದುಪಡಿ' : 'Edit student name or details'}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>{isKn ? 'ತಿದ್ದುಪಡಿ' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(stu.resumeCode)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-blue-400 hover:text-blue-700 cursor-pointer"
                        >
                          {copiedCode === stu.resumeCode ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedCode === stu.resumeCode ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Student Details Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  {isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು / ವಿವರ ತಿದ್ದುಪಡಿ' : 'Edit Student Details'}
                </h3>
                <p className="text-xs font-mono text-slate-500 mt-0.5">
                  {editingStudent.resumeCode} · {getStudentStatusLabel(editingStudent.status)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close edit student dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {editError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {editError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'ವಿದ್ಯಾರ್ಥಿಯ ಪೂರ್ಣ ಹೆಸರು *' : 'Student Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ತರಗತಿ (1–8) *' : 'Class *'}
                  </label>
                  <select
                    value={editClassId}
                    onChange={(e) => setEditClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold focus:border-blue-600 focus:outline-none"
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isKn ? c.nameKn : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ಹಾಜರಾತಿ ಸಂಖ್ಯೆ *' : 'Roll Number *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={editRoll}
                    onChange={(e) => setEditRoll(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ವಿಭಾಗ' : 'Section'}
                  </label>
                  <input
                    type="text"
                    value={editSection}
                    onChange={(e) => setEditSection(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ಶೈಕ್ಷಣಿಕ ವರ್ಷ' : 'Academic Year'}
                  </label>
                  <input
                    type="text"
                    value={editAcademicYear}
                    onChange={(e) => setEditAcademicYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isKn ? 'WhatsApp ಮೊಬೈಲ್ ಸಂಖ್ಯೆ' : 'WhatsApp Mobile Number'}
                </label>
                <div className="relative">
                  <MessageCircle className="h-4 w-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={editWhatsApp}
                    onChange={(e) => setEditWhatsApp(e.target.value)}
                    placeholder="e.g. 9876543210 or +919876543210"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm font-mono focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              {isSuperAdmin && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isKn ? 'ಶಾಲೆಯ ಹೆಸರು' : 'School Name'}
                  </label>
                  <input
                    type="text"
                    list="licensed-schools-list"
                    value={editSchoolName}
                    onChange={(e) => setEditSchoolName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}
            </div>

            <p className="rounded-xl bg-blue-50/70 border border-blue-100 px-3 py-2 text-[11px] text-slate-600">
              {isKn
                ? 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು ಅಥವಾ ವಿವರ ತಿದ್ದುಪಡಿ ಮಾಡಿದರೂ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಬದಲಾಗುವುದಿಲ್ಲ.'
                : 'The student’s Resume Code stays the same after editing.'}
            </p>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {isKn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                {savingEdit ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>{savingEdit ? 'Saving...' : isKn ? 'ಉಳಿಸಿ' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      <HeadmasterSettingsModal
        open={hmModalOpen}
        onClose={() => setHmModalOpen(false)}
        schoolId={profile?.schoolId}
        schoolName={profile?.schoolName}
        teacherUid={profile?.uid || 'teacher'}
        isKn={isKn}
        onSaved={(saved) => {
          setBranding(saved);
          setNotice(
            isKn
              ? `ಮುಖ್ಯ ಶಿಕ್ಷಕರ ವಿವರಗಳು (${saved.headmasterName || 'ಹೆಸರು'}) ಉಳಿಸಲಾಗಿದೆ.`
              : `Saved Headmaster settings for certificates (${saved.headmasterName || saved.schoolName}).`
          );
        }}
      />
    </div>
  );
}
