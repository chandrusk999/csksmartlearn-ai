import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  MessageCircle,
  PauseCircle,
  Pencil,
  PlayCircle,
  RefreshCw,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  addAuthorizedTeacher,
  listSchools,
  normalizeEmailKey,
  removeAuthorizedTeacher,
  updateAuthorizedTeacher,
} from '../../services/database';
import {
  createSchoolTeacher,
  deleteSchoolTeacher,
  listAllSchoolTeachers,
  listSchoolTeachersForSchool,
  updateSchoolTeacher,
} from '../../services/schoolTeachersService';
import { logSecurityAuditEvent } from '../../services/portalSecurityService';
import type { School, SchoolTeacherProfile } from '../../types/models';
import { buildWhatsAppShareUrl } from '../../services/schoolBrandingService';
import { normalizeUdiseCode } from '../../utils/schoolSubscription';
import { schoolNameToId } from '../../utils/studentAccess';
import {
  buildClassSubjectPairsFromMap,
  DEFAULT_SCOPE_CLASSES,
  DEFAULT_SCOPE_SUBJECTS,
  formatClassSubjectSummary,
  getClassDisplayLabel,
  isStaffTeacherProfile,
  parseClassSubjectPairsToMap,
} from '../../utils/teacherScope';

export function SchoolTeachersPage() {
  const { profile, isSuperAdmin } = useAuth();
  const { language } = useLanguage();
  const isKn = language === 'kn';
  const isStaff = isStaffTeacherProfile(profile);

  const [schools, setSchools] = useState<School[]>([]);
  const [teachers, setTeachers] = useState<SchoolTeacherProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  // Create form
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [selectedSchoolName, setSelectedSchoolName] = useState('');
  const [selectedSchoolUdise, setSelectedSchoolUdise] = useState('');
  const [classSubjectsMap, setClassSubjectsMap] = useState<Record<string, string[]>>({
    'class-1': ['english', 'maths'],
  });
  const [lastCreated, setLastCreated] = useState<SchoolTeacherProfile | null>(null);

  // Edit modal
  const [editing, setEditing] = useState<SchoolTeacherProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editWa, setEditWa] = useState('');
  const [editClassSubjectsMap, setEditClassSubjectsMap] = useState<Record<string, string[]>>({});

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<SchoolTeacherProfile | null>(null);

  useEffect(() => {
    if (!isSuperAdmin && profile?.schoolName) {
      setSelectedSchoolName(profile.schoolName);
      setSelectedSchoolUdise(profile.udiseCode || '');
    }
  }, [isSuperAdmin, profile?.schoolName, profile?.udiseCode]);

  const loadData = useCallback(async () => {
    if (isStaff) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [schoolRows, teacherRows] = await Promise.all([
        isSuperAdmin ? listSchools().catch(() => [] as School[]) : Promise.resolve([] as School[]),
        isSuperAdmin
          ? listAllSchoolTeachers().catch(() => [] as SchoolTeacherProfile[])
          : profile?.schoolId
            ? listSchoolTeachersForSchool(profile.schoolId).catch(() => [] as SchoolTeacherProfile[])
            : Promise.resolve([] as SchoolTeacherProfile[]),
      ]);
      setSchools(schoolRows);
      setTeachers(teacherRows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load school teachers.');
    } finally {
      setLoading(false);
    }
  }, [isStaff, isSuperAdmin, profile?.schoolId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const toggleClassInMap = (
    current: Record<string, string[]>,
    classId: string,
    setter: (next: Record<string, string[]>) => void
  ) => {
    const next = { ...current };
    if (classId in next) {
      delete next[classId];
    } else {
      next[classId] = [];
    }
    setter(next);
  };

  const toggleSubjectForClass = (
    current: Record<string, string[]>,
    classId: string,
    subjectKey: string,
    setter: (next: Record<string, string[]>) => void
  ) => {
    const existing = current[classId] || [];
    const nextList = existing.includes(subjectKey)
      ? existing.filter((s) => s !== subjectKey)
      : [...existing, subjectKey];
    setter({ ...current, [classId]: nextList });
  };

  const deriveScopeFromMap = (map: Record<string, string[]>) => {
    const classIds = Object.keys(map)
      .filter((cls) => (map[cls] || []).length > 0)
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const subjectKeys = Array.from(
      new Set(classIds.flatMap((cls) => map[cls] || []))
    );
    const pairs = buildClassSubjectPairsFromMap(map);
    return { classIds, subjectKeys, pairs };
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSchoolNameChange = (value: string) => {
    setSelectedSchoolName(value);
    const matched = schools.find((s) => s.name.trim().toLowerCase() === value.trim().toLowerCase());
    if (matched?.udiseCode) {
      setSelectedSchoolUdise(matched.udiseCode);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || isStaff) return;
    setError(null);
    setNotice(null);

    const effSchoolName = (isSuperAdmin ? selectedSchoolName : profile.schoolName || '').trim();
    const effSchoolId = !isSuperAdmin && profile.schoolId
      ? profile.schoolId
      : effSchoolName
        ? schoolNameToId(effSchoolName)
        : '';
    const effUdise = normalizeUdiseCode(isSuperAdmin ? selectedSchoolUdise : profile.udiseCode);

    if (!effSchoolId || !effSchoolName) {
      setError('School assignment is missing. Please select or configure your school first.');
      return;
    }
    const selectedClassKeys = Object.keys(classSubjectsMap);
    if (selectedClassKeys.length === 0) {
      setError('Please select at least one class.');
      return;
    }
    const emptyClasses = selectedClassKeys.filter((c) => (classSubjectsMap[c] || []).length === 0);
    if (emptyClasses.length > 0) {
      setError(
        `Please select at least one subject for: ${emptyClasses.map((c) => getClassDisplayLabel(c, isKn)).join(', ')}.`
      );
      return;
    }
    const derived = deriveScopeFromMap(classSubjectsMap);

    setBusy(true);
    try {
      const created = await createSchoolTeacher({
        displayName,
        email: email.trim() || undefined,
        whatsappNumber: whatsappNumber.trim() || undefined,
        schoolId: effSchoolId,
        schoolName: effSchoolName,
        udiseCode: effUdise || undefined,
        assignedClassIds: derived.classIds,
        assignedSubjectKeys: derived.subjectKeys,
        assignedClassSubjectPairs: derived.pairs,
        createdBy: profile.uid,
      });

      // If School Admin provided a teacher Gmail, also add a scoped staff_teacher invite
      // so the teacher can sign in with Google/Email + UDISE as well as Teacher Code!
      if (email.trim() && email.includes('@') && effUdise.length >= 4) {
        await addAuthorizedTeacher({
          email: email.trim().toLowerCase(),
          displayName: created.displayName,
          role: 'teacher',
          teacherRole: 'staff_teacher',
          assignedClassIds: created.assignedClassIds,
          assignedSubjectKeys: created.assignedSubjectKeys,
          assignedClassSubjectPairs: created.assignedClassSubjectPairs,
          teacherCode: created.teacherCode,
          schoolId: effSchoolId,
          schoolName: effSchoolName,
          udiseCode: effUdise,
          approvedBy: profile.uid,
        }).catch(() => {});
      }

      const scopeSummaryText = formatClassSubjectSummary(
        created.assignedClassSubjectPairs,
        created.assignedClassIds,
        created.assignedSubjectKeys
      )
        .map((r) => `${r.classLabel}: ${r.subjectLabels.join(', ')}`)
        .join(' | ');

      await logSecurityAuditEvent({
        action: 'STAFF_TEACHER_CODE_CREATED',
        summary: `Issued Teacher Code ${created.teacherCode} for ${created.displayName} (${effSchoolName}) — ${scopeSummaryText}.`,
        actorUid: profile.uid,
        actorEmail: profile.email,
        actorRole: isSuperAdmin ? 'super_admin' : 'teacher',
        targetSchoolId: effSchoolId,
      }).catch(() => {});

      setLastCreated(created);
      setNotice(
        `Registered ${created.displayName} with Teacher Code ${created.teacherCode}. Assignment: ${scopeSummaryText}.`
      );
      setDisplayName('');
      setEmail('');
      setWhatsappNumber('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register teacher right now.');
    } finally {
      setBusy(false);
    }
  };

  const openEditModal = (tRow: SchoolTeacherProfile) => {
    setEditing(tRow);
    setEditName(tRow.displayName);
    setEditEmail(tRow.email || '');
    setEditWa(tRow.whatsappNumber || '');
    setEditClassSubjectsMap(
      parseClassSubjectPairsToMap(
        tRow.assignedClassSubjectPairs,
        tRow.assignedClassIds,
        tRow.assignedSubjectKeys
      )
    );
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !profile?.uid) return;
    const selectedClassKeys = Object.keys(editClassSubjectsMap);
    const emptyClasses = selectedClassKeys.filter((c) => (editClassSubjectsMap[c] || []).length === 0);
    if (selectedClassKeys.length === 0 || emptyClasses.length > 0) {
      setError('Select at least one class and at least one subject for every selected class.');
      return;
    }
    const derived = deriveScopeFromMap(editClassSubjectsMap);
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateSchoolTeacher(editing.id, {
        displayName: editName,
        email: editEmail,
        whatsappNumber: editWa,
        assignedClassIds: derived.classIds,
        assignedSubjectKeys: derived.subjectKeys,
        assignedClassSubjectPairs: derived.pairs,
      });
      if (editEmail.trim() && editEmail.includes('@')) {
        const invId = normalizeEmailKey(editEmail.trim().toLowerCase());
        await updateAuthorizedTeacher(invId, {
          displayName: editName,
          teacherRole: 'staff_teacher',
          assignedClassIds: derived.classIds,
          assignedSubjectKeys: derived.subjectKeys,
          assignedClassSubjectPairs: derived.pairs,
          teacherCode: editing.teacherCode,
          approvedBy: profile.uid,
        }).catch(() => {});
      }
      setEditing(null);
      setNotice(`Updated per-class subject assignments for ${editName}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update teacher assignment.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (tRow: SchoolTeacherProfile) => {
    if (!profile?.uid) return;
    const nextStatus = tRow.status === 'active' ? 'suspended' : 'active';
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await updateSchoolTeacher(tRow.id, { status: nextStatus });
      if (tRow.email) {
        await updateAuthorizedTeacher(normalizeEmailKey(tRow.email), {
          status: nextStatus,
          approvedBy: profile.uid,
        }).catch(() => {});
      }
      setNotice(
        nextStatus === 'suspended'
          ? `Suspended Teacher Code for ${tRow.displayName}. They can no longer open the portal.`
          : `Re-activated Teacher Code for ${tRow.displayName}.`
      );
      await loadData();
    } catch {
      setError('Could not update teacher status.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await deleteSchoolTeacher(deleteTarget.id);
      if (deleteTarget.email) {
        await removeAuthorizedTeacher(normalizeEmailKey(deleteTarget.email)).catch(() => {});
      }
      setNotice(`Removed teacher "${deleteTarget.displayName}" and revoked their code.`);
      setDeleteTarget(null);
      await loadData();
    } catch {
      setError('Could not remove teacher.');
    } finally {
      setBusy(false);
    }
  };

  const buildTeacherWhatsAppMessage = (tRow: SchoolTeacherProfile) => {
    const scopeLines = formatClassSubjectSummary(
      tRow.assignedClassSubjectPairs,
      tRow.assignedClassIds,
      tRow.assignedSubjectKeys
    ).map((r) => `• ${r.classLabel}: ${r.subjectLabels.join(', ')}`);
    const portalUrl = `${window.location.origin}/login`;
    return [
      `SMART LEARN AI — Teacher Access`,
      `School: ${tRow.schoolName}`,
      `Teacher: ${tRow.displayName}`,
      `Teacher Code: ${tRow.teacherCode}`,
      tRow.udiseCode ? `UDISE Code: ${tRow.udiseCode}` : '',
      `Assigned Classes & Subjects:`,
      ...scopeLines,
      `Login here: ${portalUrl}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const activeCount = useMemo(
    () => teachers.filter((t) => t.status === 'active').length,
    [teachers]
  );

  if (isStaff) {
    const myAssignments = formatClassSubjectSummary(
      profile?.assignedClassSubjectPairs,
      profile?.assignedClassIds,
      profile?.assignedSubjectKeys,
      isKn
    );
    return (
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
              {isKn ? 'ನಿಮ್ಮ ಶಿಕ್ಷಕರ ಪ್ರೊಫೈಲ್ & ನಿಯೋಜನೆ' : 'Your Teacher Profile & Assignments'}
            </h1>
            <p className="text-sm text-slate-600">
              {profile?.displayName} · {profile?.schoolName}
            </p>
            {profile?.teacherCode && (
              <p className="inline-block font-mono text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg mt-1">
                {profile.teacherCode}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {isKn ? 'ನಿಮಗೆ ನಿಗದಿಯಾದ ತರಗತಿ ಮತ್ತು ವಿಷಯಗಳು' : 'Assigned Classes & Subjects'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {myAssignments.map((row) => (
              <div key={row.classId} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-extrabold text-[#0B1F3A]">{row.classLabel}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {row.subjectLabels.map((lbl) => (
                    <span key={lbl} className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-900 text-[11px] font-bold">
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            {isKn
              ? 'ಹೊಸ ಶಿಕ್ಷಕರನ್ನು ಸೇರಿಸುವುದು ಅಥವಾ ತರಗತಿ-ವಿಷಯ ಬದಲಾವಣೆ ಮಾಡುವುದು School Admin ಅವರಿಂದ ಮಾತ್ರ ಸಾಧ್ಯ.'
              : 'Adding new teachers, generating TR codes, or changing assignments is managed by your School Admin.'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] flex items-center gap-2.5">
            <Users className="w-6 h-6 text-blue-600 shrink-0" />
            <span>
              {isKn ? 'ಶಿಕ್ಷಕರು & ಕೋಡ್ ನಿರ್ವಹಣೆ' : 'Teachers & Access Codes'}
            </span>
          </h1>
          <p className="text-sm text-slate-600">
            {isKn
              ? 'ಶಿಕ್ಷಕರನ್ನು ಸೇರಿಸಿ, ಪ್ರತಿ ತರಗತಿಗೆ ಬೇರೆ-ಬೇರೆ ವಿಷಯಗಳನ್ನು ನಿಯೋಜಿಸಿ ಮತ್ತು ಪ್ರತ್ಯೇಕ TR ಕೋಡ್ (TR-XXXX-XXXX-XXXX) ನೀಡಿ.'
              : 'Register staff teachers, issue unique TR Teacher Codes (TR-XXXX-XXXX-XXXX), and assign different subjects for each class (e.g. Class 1 → English & Maths, Class 3 → Kannada, Class 7 → Science & Value Education).'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </section>

      {notice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
          <span className="flex-1">{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button type="button" onClick={() => setError(null)} className="text-red-700 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Register Teacher Form */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <span>Register School Teacher &amp; Issue Code</span>
          </h2>
          {!isSuperAdmin && profile?.schoolName && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-900">
              <Building2 className="w-3.5 h-3.5" />
              {profile.schoolName}
            </span>
          )}
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teacher Full Name *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Meenakshi Kulkarni"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Teacher Gmail (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@gmail.com (for Gmail login too)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                WhatsApp Number (Optional)
              </label>
              <input
                type="tel"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {isSuperAdmin && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  School Name *
                </label>
                <input
                  type="text"
                  required
                  list="school-teachers-schools"
                  value={selectedSchoolName}
                  onChange={(e) => handleSchoolNameChange(e.target.value)}
                  placeholder="Select licensed school"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
                <datalist id="school-teachers-schools">
                  {schools.map((sc) => (
                    <option key={sc.id} value={sc.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  School UDISE Code
                </label>
                <input
                  type="text"
                  value={selectedSchoolUdise}
                  onChange={(e) => setSelectedSchoolUdise(normalizeUdiseCode(e.target.value))}
                  placeholder="e.g. 29150101201"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono uppercase focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Per-Class Subject Assignment */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                {isKn ? '1. ತರಗತಿಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ *' : '1. Select Classes *'}{' '}
                <span className="font-normal text-slate-500">
                  {isKn
                    ? '(ಪ್ರತಿ ತರಗತಿಗೆ ಬೇರೆ-ಬೇರೆ ವಿಷಯಗಳನ್ನು ಕೆಳಗೆ ಆರಿಸಿ)'
                    : '(Pick different subjects for each selected class below)'}
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_SCOPE_CLASSES.map((c) => {
                  const active = c.id in classSubjectsMap;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleClassInMap(classSubjectsMap, c.id, setClassSubjectsMap)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {isKn ? c.labelKn : c.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {Object.keys(classSubjectsMap).length > 0 && (
              <div className="space-y-2.5 pt-1">
                <label className="block text-xs font-bold text-slate-700">
                  {isKn ? '2. ಪ್ರತಿ ತರಗತಿಗೆ ವಿಷಯಗಳನ್ನು ಆರಿಸಿ *' : '2. Assign Subjects for Each Class *'}
                </label>
                {Object.keys(classSubjectsMap)
                  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
                  .map((clsId) => {
                    const clsSubjects = classSubjectsMap[clsId] || [];
                    return (
                      <div
                        key={clsId}
                        className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#0B1F3A]">
                            {getClassDisplayLabel(clsId, isKn)}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {clsSubjects.length > 0
                              ? `${clsSubjects.length} selected`
                              : isKn
                                ? 'ಕನಿಷ್ಠ 1 ವಿಷಯ ಆರಿಸಿ'
                                : 'Pick at least 1 subject'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {DEFAULT_SCOPE_SUBJECTS.map((s) => {
                            const active = clsSubjects.includes(s.key);
                            return (
                              <button
                                key={s.key}
                                type="button"
                                onClick={() =>
                                  toggleSubjectForClass(
                                    classSubjectsMap,
                                    clsId,
                                    s.key,
                                    setClassSubjectsMap
                                  )
                                }
                                className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                                  active
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                                }`}
                              >
                                {isKn ? s.labelKn : s.labelEn}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-slate-500">
              Teacher codes start with <strong>TR-</strong>. If Teacher Gmail is provided, they can sign in via Google/Gmail+UDISE or TR code.
            </p>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60 cursor-pointer shrink-0"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>Generate TR Code</span>
            </button>
          </div>
        </form>

        {/* Newly Issued Slip */}
        {lastCreated && (
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Teacher Access Code Ready
              </p>
              <p className="font-mono text-xl font-extrabold text-[#0B1F3A] allow-copy" data-allow-copy="true">
                {lastCreated.teacherCode}
              </p>
              <div className="text-xs text-slate-700 space-y-0.5">
                <p className="font-semibold">{lastCreated.displayName}</p>
                {formatClassSubjectSummary(
                  lastCreated.assignedClassSubjectPairs,
                  lastCreated.assignedClassIds,
                  lastCreated.assignedSubjectKeys,
                  isKn
                ).map((r) => (
                  <p key={r.classId}>
                    <strong>{r.classLabel}:</strong> {r.subjectLabels.join(', ')}
                  </p>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCode(lastCreated.teacherCode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 cursor-pointer"
              >
                {copiedCode === lastCreated.teacherCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode === lastCreated.teacherCode ? 'Copied' : 'Copy Code'}</span>
              </button>
              {lastCreated.whatsappNumber && (
                <a
                  href={buildWhatsAppShareUrl(
                    lastCreated.whatsappNumber,
                    buildTeacherWhatsAppMessage(lastCreated)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Send on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Registered Teachers Table */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Registered Teachers ({activeCount} active / {teachers.length} total)
          </h2>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading teachers...</span>
          </div>
        ) : teachers.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No staff teachers registered yet. Use the form above to generate a Teacher Code.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5">Teacher</th>
                  <th className="px-3 py-2.5">Teacher Code</th>
                  <th className="px-3 py-2.5">Assigned Classes &amp; Subjects</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((tRow) => {
                  const isActive = tRow.status === 'active';
                  const rows = formatClassSubjectSummary(
                    tRow.assignedClassSubjectPairs,
                    tRow.assignedClassIds,
                    tRow.assignedSubjectKeys,
                    isKn
                  );
                  return (
                    <tr key={tRow.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3">
                        <p className="font-bold text-[#0B1F3A]">{tRow.displayName}</p>
                        {tRow.email && <p className="font-mono text-[11px] text-slate-500">{tRow.email}</p>}
                        {isSuperAdmin && <p className="text-[11px] text-blue-700">{tRow.schoolName}</p>}
                      </td>
                      <td className="px-3 py-3">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[#0B1F3A] bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md allow-copy" data-allow-copy="true">
                            {tRow.teacherCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyCode(tRow.teacherCode)}
                            className="p-1 text-slate-500 hover:text-blue-700 cursor-pointer"
                            title="Copy code"
                          >
                            {copiedCode === tRow.teacherCode ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="space-y-1">
                          {rows.map((r) => (
                            <div key={r.classId} className="flex flex-wrap items-center gap-1">
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-900 font-bold text-[10px]">
                                {r.classLabel}
                              </span>
                              {r.subjectLabels.map((lbl) => (
                                <span key={lbl} className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 font-semibold text-[10px]">
                                  {lbl}
                                </span>
                              ))}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                            isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {tRow.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {tRow.whatsappNumber && (
                            <a
                              href={buildWhatsAppShareUrl(
                                tRow.whatsappNumber,
                                buildTeacherWhatsAppMessage(tRow)
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                              title="Send code via WhatsApp"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(tRow)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                            title="Edit assigned classes & subjects"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleStatus(tRow)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                            title={isActive ? 'Suspend teacher' : 'Re-activate teacher'}
                          >
                            {isActive ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tRow)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Remove teacher"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Edit Teacher Assignment
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="font-mono text-xs text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg inline-block">
              {editing.teacherCode}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Teacher Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={editWa}
                  onChange={(e) => setEditWa(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Gmail (optional)</label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">Assigned Classes *</label>
              <div className="flex flex-wrap gap-1.5">
                {DEFAULT_SCOPE_CLASSES.map((c) => {
                  const active = c.id in editClassSubjectsMap;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() =>
                        toggleClassInMap(editClassSubjectsMap, c.id, setEditClassSubjectsMap)
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                        active ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {isKn ? c.labelKn : c.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Subjects per Class *
              </label>
              {Object.keys(editClassSubjectsMap)
                .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
                .map((clsId) => {
                  const list = editClassSubjectsMap[clsId] || [];
                  return (
                    <div key={clsId} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                      <p className="text-xs font-extrabold text-[#0B1F3A]">
                        {getClassDisplayLabel(clsId, isKn)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DEFAULT_SCOPE_SUBJECTS.map((s) => {
                          const active = list.includes(s.key);
                          return (
                            <button
                              key={s.key}
                              type="button"
                              onClick={() =>
                                toggleSubjectForClass(
                                  editClassSubjectsMap,
                                  clsId,
                                  s.key,
                                  setEditClassSubjectsMap
                                )
                              }
                              className={`px-2 py-0.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                                active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                              }`}
                            >
                              {isKn ? s.labelKn : s.labelEn}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Remove Teacher &amp; Revoke Code?
            </h3>
            <p className="text-sm text-slate-600">
              Removing <strong className="text-[#0B1F3A]">{deleteTarget.displayName}</strong> will permanently deactivate code{' '}
              <span className="font-mono font-bold">{deleteTarget.teacherCode}</span>.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
