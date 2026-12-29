import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  PauseCircle,
  Pencil,
  PlayCircle,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { FirebaseStorageManager } from '../../components/admin/FirebaseStorageManager';
import { usePortalSecurity } from '../../components/common/ContentProtectionShield';
import { useAuth } from '../../context/AuthContext';
import {
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  firebaseConfigStatus,
  isFirebaseConfigured,
} from '../../firebase/config';
import {
  addAuthorizedTeacher,
  getSystemSettings,
  listAuthorizedTeachers,
  listSchools,
  listUsersForAdmin,
  removeAuthorizedTeacher,
  saveSystemSettings,
  setSchoolStatusDirect,
  updateAuthorizedTeacher,
  updateUserAccessForAdmin,
} from '../../services/database';
import {
  listSecurityAuditLogs,
  logSecurityAuditEvent,
  savePortalSecurityConfig,
  type PortalSecurityConfig,
  type SecurityAuditLogEntry,
} from '../../services/portalSecurityService';
import type { AuthorizedTeacher, LanguageMode, School, UserProfile } from '../../types/models';
import { normalizeUdiseCode } from '../../utils/schoolSubscription';
import { schoolNameToId } from '../../utils/studentAccess';

export function SettingsPage() {
  const { profile, isSuperAdmin } = useAuth();
  const { config: securityConfig, setConfigLocal: setSecurityConfigLocal } = usePortalSecurity();

  const [invites, setInvites] = useState<AuthorizedTeacher[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Invite form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteSchool, setInviteSchool] = useState('');
  const [inviteSchoolAddress, setInviteSchoolAddress] = useState('');
  const [inviteUdise, setInviteUdise] = useState('');
  const [inviteRole, setInviteRole] = useState<'teacher' | 'super_admin'>('teacher');

  // Edit teacher modal
  const [editingInvite, setEditingInvite] = useState<AuthorizedTeacher | null>(null);
  const [editName, setEditName] = useState('');
  const [editSchool, setEditSchool] = useState('');
  const [editSchoolAddress, setEditSchoolAddress] = useState('');
  const [editUdise, setEditUdise] = useState('');
  const [editRole, setEditRole] = useState<'teacher' | 'super_admin'>('teacher');

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<AuthorizedTeacher | null>(null);

  // System settings form
  const [platformName, setPlatformName] = useState('SMART LEARN AI');
  const [defaultLanguage, setDefaultLanguage] = useState<LanguageMode>('en');
  const [academicYear, setAcademicYear] = useState('2026-2027');

  // Super Admin Security & Anti-Clone Policies
  const [secDraft, setSecDraft] = useState<Omit<PortalSecurityConfig, 'updatedBy' | 'updatedAt'>>({
    strictPortalLock: securityConfig.strictPortalLock,
    contentProtectionEnabled: securityConfig.contentProtectionEnabled,
    watermarkEnabled: securityConfig.watermarkEnabled,
    blockStudentPrinting: securityConfig.blockStudentPrinting,
    blockDevToolsShortcuts: securityConfig.blockDevToolsShortcuts,
  });
  const [auditLogs, setAuditLogs] = useState<SecurityAuditLogEntry[]>([]);

  useEffect(() => {
    setSecDraft({
      strictPortalLock: securityConfig.strictPortalLock,
      contentProtectionEnabled: securityConfig.contentProtectionEnabled,
      watermarkEnabled: securityConfig.watermarkEnabled,
      blockStudentPrinting: securityConfig.blockStudentPrinting,
      blockDevToolsShortcuts: securityConfig.blockDevToolsShortcuts,
    });
  }, [securityConfig]);

  const loadSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const settings = await getSystemSettings();
      if (settings) {
        setPlatformName(settings.platformName);
        setDefaultLanguage(settings.defaultLanguage);
        setAcademicYear(settings.academicYear);
      }
      if (isSuperAdmin) {
        const [list, users, schoolRows, logs] = await Promise.all([
          listAuthorizedTeachers(),
          listUsersForAdmin().catch(() => [] as UserProfile[]),
          listSchools().catch(() => [] as School[]),
          listSecurityAuditLogs(30).catch(() => [] as SecurityAuditLogEntry[]),
        ]);
        setInvites(list);
        setRegisteredUsers(users);
        setSchools(schoolRows);
        setAuditLogs(logs);
      }
    } catch {
      setError('Could not load settings from Cloud Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSettings();
  }, [isSuperAdmin]);

  const handleSaveSecurityPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const saved = await savePortalSecurityConfig(secDraft, profile.uid);
      setSecurityConfigLocal(saved);
      await logSecurityAuditEvent({
        action: 'SECURITY_POLICY_UPDATED',
        summary: `Lock:${saved.strictPortalLock ? 'ON' : 'OFF'} | AntiCopy:${saved.contentProtectionEnabled ? 'ON' : 'OFF'} | Watermark:${saved.watermarkEnabled ? 'ON' : 'OFF'} | BlockPrint:${saved.blockStudentPrinting ? 'ON' : 'OFF'} | BlockDevTools:${saved.blockDevToolsShortcuts ? 'ON' : 'OFF'}`,
        actorUid: profile.uid,
        actorEmail: profile.email,
        actorRole: 'super_admin',
      });
      await loadSettings();
      setMessage('Security & anti-clone protection settings saved (Super Admin only).');
    } catch {
      setError('Failed to save security policy settings.');
    } finally {
      setBusy(false);
    }
  };

  const findRegisteredUserByEmail = (email: string): UserProfile | undefined => {
    const normalized = email.trim().toLowerCase();
    return registeredUsers.find((u) => (u.email || '').trim().toLowerCase() === normalized);
  };

  const handleSaveSystemSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await saveSystemSettings({
        platformName,
        defaultLanguage,
        allowPublicTeacherRegistration: false,
        academicYear,
        maintenanceMode: false,
        updatedBy: profile.uid,
      });
      setMessage('System settings saved to Cloud Firestore.');
    } catch {
      setError('Failed to save system settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleInviteSchoolChange = (value: string) => {
    setInviteSchool(value);
    const matched = schools.find(
      (s) => s.name.trim().toLowerCase() === value.trim().toLowerCase()
    );
    if (matched?.udiseCode) {
      setInviteUdise(matched.udiseCode);
    }
    if (matched?.address && !inviteSchoolAddress) {
      setInviteSchoolAddress(matched.address);
    }
  };

  const handleEditSchoolChange = (value: string) => {
    setEditSchool(value);
    const matched = schools.find(
      (s) => s.name.trim().toLowerCase() === value.trim().toLowerCase()
    );
    if (matched?.udiseCode && !editUdise) {
      setEditUdise(matched.udiseCode);
    }
    if (matched?.address && !editSchoolAddress) {
      setEditSchoolAddress(matched.address);
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    if (!inviteEmail.trim() || !inviteName.trim()) return;
    const cleanUdise = normalizeUdiseCode(inviteUdise);
    if (inviteRole === 'teacher' && !inviteSchool.trim()) {
      setError('Please enter the school name for this teacher so their students are properly scoped.');
      return;
    }
    if (inviteRole === 'teacher' && cleanUdise.length < 4) {
      setError('Please enter the school UDISE Code (at least 4 letters/digits). Teachers must enter this code to log in.');
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const cleanSchool = inviteSchool.trim();
      const cleanSchoolAddress = inviteSchoolAddress.trim();
      const computedSchoolId = cleanSchool ? schoolNameToId(cleanSchool) : undefined;
      await addAuthorizedTeacher({
        email: inviteEmail,
        displayName: inviteName,
        role: inviteRole,
        schoolName: cleanSchool || undefined,
        schoolAddress: cleanSchoolAddress || undefined,
        schoolId: computedSchoolId,
        udiseCode: cleanUdise || undefined,
        approvedBy: profile.uid,
      });

      // If this teacher already had a users/{uid} document, sync role/school/udise/active immediately
      const existingUser = findRegisteredUserByEmail(inviteEmail);
      if (existingUser && existingUser.email.toLowerCase() !== BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
        await updateUserAccessForAdmin(existingUser.uid, {
          role: inviteRole,
          status: 'active',
          schoolName: cleanSchool,
          schoolAddress: cleanSchoolAddress,
          schoolId: computedSchoolId || '',
          udiseCode: cleanUdise,
          approvedBy: profile.uid,
        });
      }

      await logSecurityAuditEvent({
        action: 'TEACHER_ACCESS_GRANTED',
        summary: `Granted ${inviteRole} access to ${inviteEmail.trim().toLowerCase()}${cleanSchool ? ` (${cleanSchool})` : ''}.`,
        actorUid: profile.uid,
        actorEmail: profile.email,
        actorRole: 'super_admin',
        targetSchoolId: computedSchoolId,
      });

      setInviteEmail('');
      setInviteName('');
      setInviteSchool('');
      setInviteSchoolAddress('');
      setInviteUdise('');
      setInviteRole('teacher');
      await loadSettings();
      setMessage(
        cleanUdise
          ? `Authorised teacher Gmail added with UDISE Code ${cleanUdise}. They must enter this UDISE Code during sign-in to access Teacher Studio and Student Hub.`
          : 'Authorised admin Gmail added.'
      );
    } catch {
      setError('Failed to add authorised teacher.');
    } finally {
      setBusy(false);
    }
  };

  const openEditModal = (inv: AuthorizedTeacher) => {
    setEditingInvite(inv);
    setEditName(inv.displayName);
    setEditSchool(inv.schoolName || '');
    setEditSchoolAddress(inv.schoolAddress || '');
    setEditUdise(inv.udiseCode || '');
    setEditRole(inv.role);
  };

  const handleSaveEditTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInvite || !isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    const cleanUdise = normalizeUdiseCode(editUdise);
    if (editRole === 'teacher' && !editSchool.trim()) {
      setError('Please enter a school name for this teacher account.');
      return;
    }
    if (editRole === 'teacher' && cleanUdise.length < 4) {
      setError('Please enter a valid school UDISE Code (at least 4 letters/digits).');
      return;
    }
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const cleanSchool = editSchool.trim();
      const cleanSchoolAddress = editSchoolAddress.trim();
      const computedSchoolId = cleanSchool ? schoolNameToId(cleanSchool) : '';
      await updateAuthorizedTeacher(editingInvite.id, {
        displayName: editName,
        role: editRole,
        schoolName: cleanSchool,
        schoolAddress: cleanSchoolAddress,
        schoolId: computedSchoolId,
        udiseCode: cleanUdise,
        approvedBy: profile.uid,
      });
      const existingUser = findRegisteredUserByEmail(editingInvite.email);
      if (existingUser && existingUser.email.toLowerCase() !== BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
        await updateUserAccessForAdmin(existingUser.uid, {
          role: editRole,
          schoolName: cleanSchool,
          schoolAddress: cleanSchoolAddress,
          schoolId: computedSchoolId,
          udiseCode: cleanUdise,
          approvedBy: profile.uid,
        });
      }
      setEditingInvite(null);
      await loadSettings();
      setMessage(`Updated access details for ${editingInvite.email}.`);
    } catch {
      setError('Failed to update teacher access details.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleTeacherStatus = async (inv: AuthorizedTeacher) => {
    if (!isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    const nextStatus = inv.status === 'active' ? 'suspended' : 'active';
    const isSchoolAdminInvite = inv.role === 'teacher' && inv.teacherRole !== 'staff_teacher' && Boolean(inv.schoolId);
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await updateAuthorizedTeacher(inv.id, {
        status: nextStatus,
        approvedBy: profile.uid,
      });
      const existingUser = findRegisteredUserByEmail(inv.email);
      if (existingUser && existingUser.email.toLowerCase() !== BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
        await updateUserAccessForAdmin(existingUser.uid, {
          status: nextStatus,
          approvedBy: profile.uid,
        });
      }
      // If suspending/re-activating a School Admin, lock or restore the entire school
      if (isSchoolAdminInvite && inv.schoolId) {
        await setSchoolStatusDirect({
          schoolId: inv.schoolId,
          schoolName: inv.schoolName || inv.schoolId,
          udiseCode: inv.udiseCode,
          status: nextStatus === 'active' ? 'active' : 'disabled',
          approvedBy: profile.uid,
        });
      }
      await loadSettings();
      setMessage(
        nextStatus === 'suspended'
          ? isSchoolAdminInvite
            ? `Suspended School Admin ${inv.email}. Access for this school's admin, staff teachers, and students is now BLOCKED.`
            : `Suspended access for ${inv.email}. They can no longer sign in to Teacher Studio.`
          : isSchoolAdminInvite
            ? `Re-activated School Admin ${inv.email} and restored access for their school.`
            : `Re-activated access for ${inv.email}.`
      );
    } catch {
      setError('Failed to update teacher status.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRemoveTeacher = async () => {
    if (!deleteTarget || !isSuperAdmin || !profile?.uid || !isFirebaseConfigured) return;
    const isSchoolAdminInvite =
      deleteTarget.role === 'teacher' &&
      deleteTarget.teacherRole !== 'staff_teacher' &&
      Boolean(deleteTarget.schoolId);
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await removeAuthorizedTeacher(deleteTarget.id);
      const existingUser = findRegisteredUserByEmail(deleteTarget.email);
      if (existingUser && existingUser.email.toLowerCase() !== BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
        await updateUserAccessForAdmin(existingUser.uid, {
          status: 'suspended',
          approvedBy: profile.uid,
        });
      }
      // CRITICAL: If Super Admin removes a School Admin's power, immediately revoke
      // the entire school (blocking students, staff teachers, and admin from opening the portal)
      if (isSchoolAdminInvite && deleteTarget.schoolId) {
        await setSchoolStatusDirect({
          schoolId: deleteTarget.schoolId,
          schoolName: deleteTarget.schoolName || deleteTarget.schoolId,
          udiseCode: deleteTarget.udiseCode,
          status: 'revoked',
          approvedBy: profile.uid,
        });
      }
      await logSecurityAuditEvent({
        action: isSchoolAdminInvite ? 'SCHOOL_ADMIN_REVOKED' : 'TEACHER_ACCESS_REMOVED',
        summary: isSchoolAdminInvite
          ? `Revoked School Admin ${deleteTarget.email} — locked entire school (${deleteTarget.schoolName || deleteTarget.schoolId}) for students, teachers, and admin.`
          : `Removed ${deleteTarget.role} access for ${deleteTarget.email}.`,
        actorUid: profile.uid,
        actorEmail: profile.email,
        actorRole: 'super_admin',
        targetSchoolId: deleteTarget.schoolId,
      });
      const removedEmail = deleteTarget.email;
      setDeleteTarget(null);
      await loadSettings();
      setMessage(
        isSchoolAdminInvite
          ? `Revoked School Admin ${removedEmail}. All students, staff teachers, and admins of that school are now blocked from opening the portal.`
          : `Removed authorization for ${removedEmail} and suspended any active session.`
      );
    } catch {
      setError('Failed to remove teacher authorization.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
          Settings &amp; Access Control
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage platform preferences, school-assigned teacher Gmail access, and invite-only authorization.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Teacher Role Summary Banner for non-Super-Admin Teachers */}
      {!isSuperAdmin && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 flex flex-wrap items-center gap-4">
          <Building2 className="w-6 h-6 text-blue-700 shrink-0" />
          <div>
            <p className="text-sm font-bold text-[#0B1F3A]">
              Authorised School Teacher Access
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Assigned School:{' '}
              <strong className="text-[#0B1F3A]">
                {profile?.schoolName || 'Not yet assigned (contact Super Admin)'}
              </strong>
              {profile?.udiseCode && (
                <>
                  {' '}
                  · UDISE:{' '}
                  <strong className="font-mono text-[#0B1F3A]">{profile.udiseCode}</strong>
                </>
              )}{' '}
              · You can create student profiles, issue Resume Codes, promote classes, and delete students belonging to your school.
            </p>
            {profile?.schoolAddress && (
              <p className="text-xs font-medium text-slate-600 mt-0.5">{profile.schoolAddress}</p>
            )}
          </div>
        </div>
      )}

      {/* Link to School Licensing & Purchase Plans */}
      {isSuperAdmin && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/80 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <Building2 className="w-5 h-5 text-blue-700 mt-0.5 shrink-0" />
            <div className="text-xs text-slate-700 leading-relaxed">
              <p className="font-bold text-[#0B1F3A] text-sm">
                Licensing a Purchasing School? (1 / 2 / 5 Year Plan)
              </p>
              <p>
                Use <strong>Schools &amp; Plans</strong> to assign a school Gmail with automatic Teacher Studio + Student Hub access, expiry tracking, renewal, disable/remove controls, and Class 1–8 student counts.
              </p>
            </div>
          </div>
          <Link
            to="/teacher/schools"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            Open Schools &amp; Plans →
          </Link>
        </div>
      )}

      {/* Super Admin Teacher Allowlist — Promoted near top for easy access */}
      {isSuperAdmin && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Authorised Teachers (Gmail Access &amp; School Assignment)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Grant Teacher Hub access to verified Gmail accounts and assign each teacher to their school. Authorised teachers can create student profiles, issue Resume Codes, promote students at year-end, and manage only their school&apos;s students.
            </p>
          </div>

          <form
            onSubmit={handleAddTeacher}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <datalist id="licensed-schools-list">
              {schools.map((sc) => (
                <option key={sc.id} value={sc.name}>
                  {sc.udiseCode ? `UDISE: ${sc.udiseCode}` : ''}
                </option>
              ))}
            </datalist>

            <div className="md:col-span-2">
              <label htmlFor="inv-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Teacher Name *
              </label>
              <input
                id="inv-name"
                type="text"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Kavitha Rao"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="inv-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Teacher Gmail *
              </label>
              <input
                id="inv-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teacher@gmail.com"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="inv-school" className="block text-xs font-semibold text-slate-700 mb-1">
                School Name {inviteRole === 'teacher' ? '*' : ''}
              </label>
              <input
                id="inv-school"
                type="text"
                list="licensed-schools-list"
                required={inviteRole === 'teacher'}
                value={inviteSchool}
                onChange={(e) => handleInviteSchoolChange(e.target.value)}
                placeholder="GHPS Dehalli"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="inv-udise" className="block text-xs font-semibold text-slate-700 mb-1">
                UDISE Code {inviteRole === 'teacher' ? '*' : ''}
              </label>
              <input
                id="inv-udise"
                type="text"
                required={inviteRole === 'teacher'}
                minLength={inviteRole === 'teacher' ? 4 : 0}
                maxLength={24}
                value={inviteUdise}
                onChange={(e) => setInviteUdise(normalizeUdiseCode(e.target.value))}
                placeholder="29150101201"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase tracking-wide"
              />
            </div>

            <div className="md:col-span-1">
              <label htmlFor="inv-role" className="block text-xs font-semibold text-slate-700 mb-1">
                Role
              </label>
              <select
                id="inv-role"
                value={inviteRole}
                onChange={(e) =>
                  setInviteRole(e.target.value as 'teacher' | 'super_admin')
                }
                className="w-full px-2 py-2.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
              >
                <option value="teacher">Teacher</option>
                <option value="super_admin">Admin</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={busy || !isFirebaseConfigured}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Grant Power</span>
              </button>
            </div>

            <div className="md:col-span-12">
              <label htmlFor="inv-school-address" className="block text-xs font-semibold text-slate-700 mb-1">
                School Address (Shown under School Name on Student Login, QP, Unit Tests &amp; Worksheets)
              </label>
              <input
                id="inv-school-address"
                type="text"
                maxLength={300}
                value={inviteSchoolAddress}
                onChange={(e) => setInviteSchoolAddress(e.target.value)}
                placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </form>

          {loading ? (
            <div className="h-16 rounded-xl bg-slate-100 animate-pulse" />
          ) : invites.length === 0 ? (
            <p className="text-xs text-slate-500 pt-2">
              No additional teachers authorised yet. Only the primary Super Admin currently has access.
            </p>
          ) : (
            <div className="overflow-x-auto border-t border-slate-100 pt-2">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5">Teacher</th>
                    <th className="px-3 py-2.5">Gmail</th>
                    <th className="px-3 py-2.5">Assigned School</th>
                    <th className="px-3 py-2.5">UDISE Code</th>
                    <th className="px-3 py-2.5">Role</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invites.map((inv) => {
                    const matchedUser = findRegisteredUserByEmail(inv.email);
                    const isActive = inv.status === 'active';
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 font-semibold text-[#0B1F3A]">
                          <div>{inv.displayName}</div>
                          <div className="text-[11px] font-normal text-slate-500">
                            {matchedUser ? 'Signed in before' : 'Invited (not signed in yet)'}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-mono text-slate-700">{inv.email}</td>
                        <td className="px-3 py-3">
                          {inv.schoolName ? (
                            <span className="font-semibold text-slate-800">{inv.schoolName}</span>
                          ) : (
                            <span className="text-amber-700">All schools / Unassigned</span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          {inv.udiseCode ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-indigo-200 bg-indigo-50 font-mono text-[11px] font-bold text-indigo-900">
                              {inv.udiseCode}
                            </span>
                          ) : inv.role === 'teacher' ? (
                            <span className="text-[11px] font-semibold text-amber-700">
                              Missing — click Edit
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3 font-semibold text-slate-700">
                          {inv.role === 'super_admin' ? 'Super Admin' : 'Teacher Admin'}
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                              isActive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => openEditModal(inv)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Edit school or role"
                              aria-label={`Edit ${inv.email}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleTeacherStatus(inv)}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isActive
                                  ? 'text-slate-500 hover:text-amber-700 hover:bg-amber-50'
                                  : 'text-emerald-600 hover:bg-emerald-50'
                              }`}
                              title={isActive ? 'Suspend access' : 'Re-activate access'}
                              aria-label={isActive ? `Suspend ${inv.email}` : `Activate ${inv.email}`}
                            >
                              {isActive ? (
                                <PauseCircle className="w-4 h-4" />
                              ) : (
                                <PlayCircle className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setDeleteTarget(inv)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              title="Remove access"
                              aria-label={`Remove ${inv.email}`}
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
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Platform Settings */}
        <form
          onSubmit={handleSaveSystemSettings}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Platform Configuration
          </h2>

          <div>
            <label htmlFor="set-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Platform Name
            </label>
            <input
              id="set-name"
              type="text"
              disabled={!isSuperAdmin || busy}
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm disabled:bg-slate-50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="set-lang" className="block text-xs font-semibold text-slate-700 mb-1">
                Default Language
              </label>
              <select
                id="set-lang"
                disabled={!isSuperAdmin || busy}
                value={defaultLanguage}
                onChange={(e) => setDefaultLanguage(e.target.value as LanguageMode)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white disabled:bg-slate-50"
              >
                <option value="en">English</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="kn-en">ಕನ್ನಡ + English</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-year" className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year
              </label>
              <input
                id="set-year"
                type="text"
                disabled={!isSuperAdmin || busy}
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono disabled:bg-slate-50"
              />
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-500">
            Public teacher registration and public student self-registration are both <strong className="text-slate-700">Disabled</strong> at application and Firestore Security Rules levels.
          </div>

          {isSuperAdmin && (
            <button
              type="submit"
              disabled={busy || !isFirebaseConfigured}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Settings</span>
            </button>
          )}
        </form>

        {/* Firebase Integration Status */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-700" />
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Firebase Infrastructure
            </h2>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Connection Status</dt>
              <dd className="font-semibold text-emerald-700">
                {isFirebaseConfigured ? 'Connected' : 'Development Mode'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Project ID</dt>
              <dd className="font-mono text-xs text-slate-800">
                {firebaseConfigStatus.projectId || '—'}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Firestore Database</dt>
              <dd className="font-mono text-xs text-slate-800 truncate max-w-[220px]">
                {firebaseConfigStatus.databaseId}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500">Primary Super Admin</dt>
              <dd className="font-mono text-xs text-slate-800">
                {BOOTSTRAPPED_SUPER_ADMIN_EMAIL}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Super Admin Firebase Storage Media Library & Migration */}
      {isSuperAdmin && <FirebaseStorageManager />}

      {/* Super Admin Exclusive Security & Anti-Clone Control Panel */}
      {isSuperAdmin && (
        <section className="bg-white border-2 border-[#0B1F3A]/15 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-[#0B1F3A]">
                <Lock className="w-5 h-5 text-blue-700" />
                <h2 className="font-display text-lg font-bold">
                  Portal Security &amp; Anti-Clone Controls (Super Admin Only)
                </h2>
              </div>
              <p className="text-xs text-slate-600">
                School admins and registered students cannot change any security rule, role, or protection setting without Super Admin authorization.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1F3A] px-3 py-1 text-[11px] font-bold text-[#FFC93C]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Super Admin Enforced
            </span>
          </div>

          <form onSubmit={handleSaveSecurityPolicy} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  key: 'strictPortalLock' as const,
                  title: 'Strict Portal Lock (Registered Only)',
                  desc: 'Blocks unauthenticated visitors from viewing classes or lessons until they enter a valid Resume Code or School Admin sign-in.',
                },
                {
                  key: 'contentProtectionEnabled' as const,
                  title: 'Anti-Copy & Anti-Clone Shield',
                  desc: 'Disables right-click, text selection, copying, image dragging, Ctrl+S, and Ctrl+U across the portal.',
                },
                {
                  key: 'watermarkEnabled' as const,
                  title: 'Dynamic Identity Watermark',
                  desc: 'Overlays a subtle repeating watermark with student/school identity on protected views to deter screen-photo leaks.',
                },
                {
                  key: 'blockStudentPrinting' as const,
                  title: 'Block Student Portal Printing',
                  desc: 'Prevents printing or Save-as-PDF on the Student Portal while keeping Teacher Question Papers & Certificates printable.',
                },
                {
                  key: 'blockDevToolsShortcuts' as const,
                  title: 'Restrict Inspection Shortcuts',
                  desc: 'Blocks F12, Ctrl+Shift+I, Ctrl+Shift+J, and Ctrl+Shift+C inspection shortcuts for students and school admins.',
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 cursor-pointer hover:border-blue-300"
                >
                  <input
                    type="checkbox"
                    checked={secDraft[item.key]}
                    onChange={(e) =>
                      setSecDraft((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div className="text-xs leading-relaxed">
                    <span className="block font-bold text-[#0B1F3A]">{item.title}</span>
                    <span className="text-slate-600">{item.desc}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500">
                Changes are enforced globally via Cloud Firestore security rules and logged permanently below.
              </p>
              <button
                type="submit"
                disabled={busy || !isFirebaseConfigured}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Security Policy</span>
              </button>
            </div>
          </form>

          {/* Immutable Security Audit Log */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0B1F3A]">
              Immutable Security Audit Log
            </h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No security events recorded yet. Policy changes and role grants will appear here permanently.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-3 py-2">Action</th>
                      <th className="px-3 py-2">Details</th>
                      <th className="px-3 py-2">Actor</th>
                      <th className="px-3 py-2">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/60">
                        <td className="px-3 py-2 font-mono font-bold text-[#0B1F3A] whitespace-nowrap">
                          {log.action}
                        </td>
                        <td className="px-3 py-2 text-slate-700">{log.summary}</td>
                        <td className="px-3 py-2 font-mono text-slate-600">{log.actorEmail}</td>
                        <td className="px-3 py-2 capitalize text-slate-600">{log.actorRole.replace('_', ' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Edit Teacher Modal */}
      {editingInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSaveEditTeacher}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Edit Teacher Access
              </h3>
              <button
                type="button"
                onClick={() => setEditingInvite(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close edit dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-mono text-slate-500">{editingInvite.email}</p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teacher Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned School Name {editRole === 'teacher' ? '*' : '(optional)'}
              </label>
              <input
                type="text"
                list="licensed-schools-list"
                required={editRole === 'teacher'}
                value={editSchool}
                onChange={(e) => handleEditSchoolChange(e.target.value)}
                placeholder="e.g. GHPS Dehalli"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                School Address (Shown under School Name on Login, QP, Unit Tests &amp; Worksheets)
              </label>
              <input
                type="text"
                maxLength={300}
                value={editSchoolAddress}
                onChange={(e) => setEditSchoolAddress(e.target.value)}
                placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                School UDISE Code {editRole === 'teacher' ? '*' : '(optional)'}
              </label>
              <input
                type="text"
                required={editRole === 'teacher'}
                minLength={editRole === 'teacher' ? 4 : 0}
                maxLength={24}
                value={editUdise}
                onChange={(e) => setEditUdise(normalizeUdiseCode(e.target.value))}
                placeholder="e.g. 29150101201"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase tracking-wide"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Role
              </label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as 'teacher' | 'super_admin')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="teacher">Teacher Admin (Own School Students)</option>
                <option value="super_admin">Super Admin (All Schools)</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingInvite(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Remove Teacher Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Remove Teacher Access?
            </h3>
            <p className="text-sm text-slate-600">
              This will revoke authorization for{' '}
              <strong className="text-[#0B1F3A]">{deleteTarget.displayName}</strong>{' '}
              (<span className="font-mono text-xs">{deleteTarget.email}</span>) and suspend their account.
              {deleteTarget.role === 'teacher' && deleteTarget.teacherRole !== 'staff_teacher' && deleteTarget.schoolId && (
                <span className="block mt-2 rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs font-bold text-red-800">
                  Security Lock: Removing this School Admin will immediately BLOCK all students, staff teachers, and admins of &ldquo;{deleteTarget.schoolName || deleteTarget.schoolId}&rdquo; from opening the web portal.
                </span>
              )}
            </p>
            <div className="flex justify-end gap-2 pt-2">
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
                onClick={() => void handleConfirmRemoveTeacher()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Remove Access</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
