import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileX2,
  Gamepad2,
  History,
  Loader2,
  MessageCircle,
  PauseCircle,
  Pencil,
  PenTool,
  PlayCircle,
  Printer,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  getSystemSettings,
  listActiveClasses,
  listAllSubjects,
} from '../../services/database';
import {
  createTeacherRosterStudent,
  deleteTeacherRosterStudent,
  listAllStudentProfilesForTeacher,
  listAllStudentProgressForTeacher,
  listAllUnitTestAttemptsForTeacher,
  markStudentsLeftWithTC,
  promoteStudentsToNextClass,
  readmitStudentWithContinuousAdmission,
  saveTeacherUnitTestEvaluation,
  updateTeacherRosterStudent,
} from '../../services/step4Database';
import type { AcademicClass, Subject } from '../../types/models';
import type {
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../../types/step4';
import {
  computeFirstAttemptScoreSummary,
  getOfficialGameScorePercent,
} from '../../utils/firstAttemptScoring';
import { HeadmasterSettingsModal } from '../../components/common/HeadmasterSettingsModal';
import { TeacherCertificatesTab } from '../../components/teacher/TeacherCertificatesTab';
import {
  buildWhatsAppShareUrl,
  DEFAULT_HEADMASTER_TITLE,
  getSchoolBranding,
  resolveSchoolBrandingId,
  type SchoolBranding,
} from '../../services/schoolBrandingService';
import {
  getNextPromotionTarget,
  getStudentStatusLabel,
  schoolNameToId,
  suggestNextAcademicYear,
} from '../../utils/studentAccess';
import {
  filterClassesForTeacher,
  filterSubjectsForTeacher,
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';
import { TWO_LITTLE_HANDS_GRAMMAR_TOPICS } from '../../data/twoLittleHandsGrammarData';

type ProgressTab =
  | 'roster'
  | 'students'
  | 'self_read'
  | 'class_summary'
  | 'games'
  | 'incomplete'
  | 'lba'
  | 'unit_tests'
  | 'certificates';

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

export function TeacherStudentProgressPage() {
  const { profile, isSuperAdmin, isStaffTeacher, isCodeOnlyTeacher } = useAuth();
  const [activeTab, setActiveTab] = useState<ProgressTab>('roster');
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<AcademicClass[]>(FALLBACK_CLASSES);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<StudentIdentityProfile[]>([]);
  const [progressRows, setProgressRows] = useState<StudentLearningProgressRecord[]>([]);
  const [unitTests, setUnitTests] = useState<StudentUnitTestAttemptRecord[]>([]);
  const [defaultAcademicYear, setDefaultAcademicYear] = useState('2026-2027');

  // Notices
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Filters
  const [filterClass, setFilterClass] = useState('');
  const [filterSchool, setFilterSchool] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterSearch, setFilterSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Teacher roster student creation
  const [newName, setNewName] = useState('');
  const [newClassId, setNewClassId] = useState('class-1');
  const [newRoll, setNewRoll] = useState('');
  const [newSection, setNewSection] = useState('A');
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newAcademicYear, setNewAcademicYear] = useState('2026-2027');
  const [creatingStudent, setCreatingStudent] = useState(false);
  const [createdBanner, setCreatedBanner] = useState<StudentIdentityProfile | null>(null);
  const [copiedCode, setCopiedCode] = useState('');

  // Multi-select for Bulk Promotion
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Edit Student Modal
  const [editingStudent, setEditingStudent] = useState<StudentIdentityProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editClassId, setEditClassId] = useState('class-1');
  const [editRoll, setEditRoll] = useState('');
  const [editSection, setEditSection] = useState('');
  const [editSchoolName, setEditSchoolName] = useState('');
  const [editAcademicYear, setEditAcademicYear] = useState('');
  const [editWhatsApp, setEditWhatsApp] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  // School branding / Headmaster signature for certificates
  const [hmModalOpen, setHmModalOpen] = useState(false);
  const [branding, setBranding] = useState<SchoolBranding>({
    schoolId: resolveSchoolBrandingId(profile?.schoolId, profile?.schoolName),
    schoolName: profile?.schoolName || '',
    headmasterName: '',
    headmasterTitle: DEFAULT_HEADMASTER_TITLE,
    headmasterSignatureDataUrl: '',
  });

  // Delete Student Modal
  const [deleteTarget, setDeleteTarget] = useState<StudentIdentityProfile | null>(null);
  const [deleteProgressToo, setDeleteProgressToo] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Promotion Modal (Single or Bulk)
  const [promoteTargets, setPromoteTargets] = useState<StudentIdentityProfile[]>([]);
  const [promoteToClassId, setPromoteToClassId] = useState('');
  const [promoteAcademicYear, setPromoteAcademicYear] = useState('2027-2028');
  const [promoting, setPromoting] = useState(false);

  // Left with TC Modal (Single or Bulk)
  const [tcTargets, setTcTargets] = useState<StudentIdentityProfile[]>([]);
  const [tcNumber, setTcNumber] = useState('');
  const [tcDate, setTcDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tcReason, setTcReason] = useState('');
  const [savingTc, setSavingTc] = useState(false);

  // Re-Admit Modal (for students previously marked Left with TC)
  const [readmitTarget, setReadmitTarget] = useState<StudentIdentityProfile | null>(null);
  const [readmitClassId, setReadmitClassId] = useState('class-1');
  const [readmitAcademicYear, setReadmitAcademicYear] = useState('2026-2027');
  const [savingReadmit, setSavingReadmit] = useState(false);

  // Promotion History Modal
  const [historyStudent, setHistoryStudent] = useState<StudentIdentityProfile | null>(null);

  // Unit Test Grading drawer state
  const [gradingAttempt, setGradingAttempt] =
    useState<StudentUnitTestAttemptRecord | null>(null);
  const [savingGrade, setSavingGrade] = useState(false);
  const [gradeSavedNotice, setGradeSavedNotice] = useState('');

  useEffect(() => {
    if (!isSuperAdmin && profile?.schoolName) {
      setNewSchoolName(profile.schoolName);
    }
  }, [isSuperAdmin, profile?.schoolName]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const scope = profile
        ? { role: profile.role, uid: profile.uid, schoolId: profile.schoolId }
        : undefined;
      const [cls, subs, stu, prog, tests, settings, brandingRow] = await Promise.all([
        listActiveClasses().catch(() => [] as AcademicClass[]),
        listAllSubjects().catch(() => [] as Subject[]),
        listAllStudentProfilesForTeacher(scope).catch(() => [] as StudentIdentityProfile[]),
        listAllStudentProgressForTeacher().catch(() => [] as StudentLearningProgressRecord[]),
        listAllUnitTestAttemptsForTeacher().catch(() => [] as StudentUnitTestAttemptRecord[]),
        getSystemSettings().catch(() => null),
        getSchoolBranding(profile?.schoolId, profile?.schoolName).catch(() => null),
      ]);
      const mergedClasses = filterClassesForTeacher(
        profile,
        cls.length > 0 ? cls : FALLBACK_CLASSES
      );
      const scopedSubjects = filterSubjectsForTeacher(profile, subs);
      const scopedStudents = isStaffTeacher
        ? stu.filter((s) => isClassAllowedForTeacher(profile, s.classId))
        : stu;
      setClasses(mergedClasses);
      setSubjects(scopedSubjects);
      setStudents(scopedStudents);
      if (brandingRow) setBranding(brandingRow);

      if (isSuperAdmin) {
        setProgressRows(prog);
        setUnitTests(tests);
      } else {
        const allowedStudentIds = new Set(scopedStudents.map((s) => s.id));
        const subMap = new Map(subs.map((x) => [x.id, x]));
        setProgressRows(
          prog.filter((p) => {
            if (!allowedStudentIds.has(p.studentProfileId)) return false;
            if (!isStaffTeacher) return true;
            const sub = subMap.get(p.subjectId);
            return isSubjectAllowedForTeacher(profile, sub || p.subjectId, p.classId);
          })
        );
        setUnitTests(
          tests.filter((t) => {
            if (!allowedStudentIds.has(t.studentProfileId)) return false;
            if (!isStaffTeacher) return true;
            const sub = subMap.get(t.subjectId);
            return isSubjectAllowedForTeacher(profile, sub || t.subjectId, t.classId);
          })
        );
      }

      if (settings?.academicYear) {
        setDefaultAcademicYear(settings.academicYear);
        setNewAcademicYear(settings.academicYear);
      }

      if (mergedClasses.length > 0 && !mergedClasses.some((c) => c.id === newClassId)) {
        setNewClassId(mergedClasses[0].id);
      }
      setSelectedIds((prev) => prev.filter((id) => scopedStudents.some((s) => s.id === id)));
    } finally {
      setLoading(false);
    }
  }, [newClassId, profile, isSuperAdmin, isStaffTeacher]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.nameEn])),
    [classes]
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.nameEn])),
    [subjects]
  );

  const uniqueSchools = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of students) {
      if (s.schoolName && s.schoolName.trim()) {
        map.set(s.schoolId || schoolNameToId(s.schoolName), s.schoolName.trim());
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((stu) => {
      if (filterClass && stu.classId !== filterClass) return false;
      if (filterSchool) {
        const sKey = stu.schoolId || (stu.schoolName ? schoolNameToId(stu.schoolName) : '');
        if (sKey !== filterSchool) return false;
      }
      if (filterSection && (stu.section || '').toLowerCase() !== filterSection.toLowerCase()) {
        return false;
      }
      if (filterStatus) {
        const st = stu.status || 'active';
        if (st !== filterStatus) return false;
      }
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const hay =
          `${stu.displayName} ${stu.rollNumber || ''} ${stu.section || ''} ${stu.resumeCode || ''} ${stu.schoolName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [students, filterClass, filterSchool, filterSection, filterStatus, filterSearch]);

  const filteredStudentIds = useMemo(
    () => new Set(filteredStudents.map((s) => s.id)),
    [filteredStudents]
  );

  const filteredProgress = useMemo(() => {
    return progressRows.filter((row) => {
      if (filterSchool && !filteredStudentIds.has(row.studentProfileId)) return false;
      if (filterClass && row.classId !== filterClass) return false;
      if (filterSubject && row.subjectId !== filterSubject) return false;
      if (filterSection && row.section.toLowerCase() !== filterSection.toLowerCase())
        return false;
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const hay =
          `${row.studentName} ${row.rollNumber} ${row.lessonTitle} ${row.section}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [progressRows, filterSchool, filteredStudentIds, filterClass, filterSubject, filterSection, filterSearch]);

  const filteredTests = useMemo(() => {
    return unitTests.filter((t) => {
      if (filterSchool && !filteredStudentIds.has(t.studentProfileId)) return false;
      if (filterClass && t.classId !== filterClass) return false;
      if (filterSubject && t.subjectId !== filterSubject) return false;
      if (filterSection && t.section.toLowerCase() !== filterSection.toLowerCase())
        return false;
      if (filterSearch.trim()) {
        const q = filterSearch.trim().toLowerCase();
        const hay = `${t.studentName} ${t.rollNumber} ${t.lessonTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [unitTests, filterSchool, filteredStudentIds, filterClass, filterSubject, filterSection, filterSearch]);

  const gameUsageRows = useMemo(() => {
    const out: Array<{
      studentName: string;
      classId: string;
      lessonTitle: string;
      gameTitle: string;
      gameCategory: string;
      attempts: number;
      firstAttemptScorePercent: number;
      bestScorePercent: number;
      timeSpentSeconds: number;
      completed: boolean;
      lastPlayedAt: string;
    }> = [];
    for (const prog of filteredProgress) {
      for (const play of Object.values(prog.gamePlays || {})) {
        out.push({
          studentName: prog.studentName,
          classId: prog.classId,
          lessonTitle: prog.lessonTitle,
          gameTitle: play.gameTitle,
          gameCategory: play.gameCategory,
          attempts: play.attempts,
          firstAttemptScorePercent: getOfficialGameScorePercent(play),
          bestScorePercent: play.bestScorePercent,
          timeSpentSeconds: play.timeSpentSeconds,
          completed: play.completed,
          lastPlayedAt: play.lastPlayedAt,
        });
      }
    }
    return out;
  }, [filteredProgress]);

  const lbaReviewRows = useMemo(() => {
    const out: Array<{
      studentName: string;
      classId: string;
      lessonTitle: string;
      questionNumber: string;
      studentAnswer: string;
      status: string;
      attempts: number;
      updatedAt: string;
    }> = [];
    for (const prog of filteredProgress) {
      for (const att of Object.values(prog.lbaAttempts || {})) {
        out.push({
          studentName: prog.studentName,
          classId: prog.classId,
          lessonTitle: prog.lessonTitle,
          questionNumber: att.originalQuestionNumber,
          studentAnswer: att.studentAnswer,
          status: att.status,
          attempts: att.attempts,
          updatedAt: att.updatedAt,
        });
      }
    }
    return out;
  }, [filteredProgress]);

  const selfReadRows = useMemo(() => {
    return filteredProgress
      .filter((prog) => {
        const isClass1Eng =
          prog.classId === 'class-1' &&
          prog.subjectId.toLowerCase().includes('english');
        const hasActivity =
          Boolean(prog.selfReadCompleted) ||
          Boolean(prog.selfReadLastSegmentId) ||
          (prog.selfReadCompletedSegmentIds?.length || 0) > 0 ||
          Object.keys(prog.selfReadCheckResults || {}).length > 0;
        return isClass1Eng || hasActivity;
      })
      .map((prog) => {
        const segmentsRead = prog.selfReadCompletedSegmentIds?.length || 0;
        const checks = Object.values(prog.selfReadCheckResults || {});
        const checkAnswered = checks.reduce((sum, c) => sum + (c.answered || 0), 0);
        const checkCorrect = checks.reduce((sum, c) => sum + (c.correct || 0), 0);
        return {
          id: prog.id,
          studentName: prog.studentName,
          rollNumber: prog.rollNumber || '—',
          classId: prog.classId,
          section: prog.section || '—',
          lessonTitle: prog.lessonTitle,
          completed: Boolean(prog.selfReadCompleted),
          completedAt: prog.selfReadCompletedAt,
          segmentsRead,
          lastSegmentId: prog.selfReadLastSegmentId || '',
          checkCorrect,
          checkAnswered,
          lastActiveAt: prog.lastActiveAt,
        };
      });
  }, [filteredProgress]);

  const classSummaries = useMemo(() => {
    const map = new Map<
      string,
      {
        classId: string;
        studentsCount: number;
        activeRecords: number;
        avgPercent: number;
        lbaCompletedCount: number;
        unitTestsSubmitted: number;
      }
    >();
    for (const cls of classes) {
      const stuCount = students.filter(
        (s) => s.classId === cls.id && (s.status || 'active') === 'active'
      ).length;
      const progs = progressRows.filter((p) => p.classId === cls.id);
      const tests = unitTests.filter((t) => t.classId === cls.id);
      const avg =
        progs.length > 0
          ? Math.round(progs.reduce((s, p) => s + p.overallPercent, 0) / progs.length)
          : 0;
      map.set(cls.id, {
        classId: cls.id,
        studentsCount: stuCount,
        activeRecords: progs.length,
        avgPercent: avg,
        lbaCompletedCount: progs.filter((p) => p.lbaCompleted).length,
        unitTestsSubmitted: tests.length,
      });
    }
    return Array.from(map.values());
  }, [classes, students, progressRows, unitTests]);

  const flashNotice = (msg: string) => {
    setActionError(null);
    setActionNotice(msg);
    window.setTimeout(() => setActionNotice(null), 4000);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    const trimmedName = newName.trim();
    if (trimmedName.length < 2) {
      setActionError('Student name must be at least 2 characters.');
      return;
    }
    if (!newRoll.trim()) {
      setActionError('Please enter a roll number.');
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

    setCreatingStudent(true);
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
        },
        profile?.uid || 'teacher'
      );
      setCreatedBanner(created);
      setNewName('');
      setNewRoll('');
      await loadAll();
      flashNotice(`Student profile created for ${created.displayName} with Resume Code ${created.resumeCode}.`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to create student profile.'
      );
    } finally {
      setCreatingStudent(false);
    }
  };

  const openEditModal = (stu: StudentIdentityProfile) => {
    setEditingStudent(stu);
    setEditName(stu.displayName);
    setEditClassId(stu.classId);
    setEditRoll(stu.rollNumber || '');
    setEditSection(stu.section || 'A');
    setEditSchoolName(stu.schoolName || profile?.schoolName || '');
    setEditAcademicYear(stu.academicYearId || defaultAcademicYear);
    setEditWhatsApp(stu.whatsappNumber || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    if (editName.trim().length < 2) {
      setActionError('Student name must be at least 2 characters.');
      return;
    }
    setEditSaving(true);
    try {
      const patchSchoolName = isSuperAdmin
        ? editSchoolName.trim()
        : profile?.schoolName || editingStudent.schoolName || '';
      await updateTeacherRosterStudent(editingStudent.id, {
        displayName: editName.trim(),
        classId: editClassId,
        className: classMap.get(editClassId) || editClassId,
        rollNumber: editRoll.trim(),
        section: editSection.trim() || 'A',
        academicYearId: editAcademicYear.trim() || defaultAcademicYear,
        whatsappNumber: editWhatsApp.trim(),
        ...(isSuperAdmin ? { schoolName: patchSchoolName } : {}),
      });
      setEditingStudent(null);
      await loadAll();
      flashNotice(`Updated student details for ${editName.trim()}.`);
    } catch {
      setActionError('Could not update student details.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleToggleStudentStatus = async (stu: StudentIdentityProfile) => {
    const current = stu.status || 'active';
    const nextStatus = current === 'active' ? 'inactive' : 'active';
    try {
      await updateTeacherRosterStudent(stu.id, { status: nextStatus });
      await loadAll();
      flashNotice(
        nextStatus === 'inactive'
          ? `Paused ${stu.displayName}'s login access.`
          : `Re-activated ${stu.displayName}'s access for ${classMap.get(stu.classId) || stu.classId}.`
      );
    } catch {
      setActionError('Could not update student status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTeacherRosterStudent(deleteTarget.id, {
        deleteProgress: deleteProgressToo,
      });
      const removedName = deleteTarget.displayName;
      setDeleteTarget(null);
      setDeleteProgressToo(false);
      await loadAll();
      flashNotice(`Deleted student profile for ${removedName}.`);
    } catch {
      setActionError('Could not delete student profile.');
    } finally {
      setDeleting(false);
    }
  };

  const openPromoteModal = (targets: StudentIdentityProfile[]) => {
    if (targets.length === 0) return;
    setPromoteTargets(targets);
    const first = targets[0];
    const suggested = getNextPromotionTarget(first.classId, classes);
    setPromoteToClassId(suggested.type === 'class' ? suggested.classObj.id : 'graduated');
    setPromoteAcademicYear(suggestNextAcademicYear(first.academicYearId || defaultAcademicYear));
  };

  const handleConfirmPromote = async () => {
    if (promoteTargets.length === 0 || !promoteToClassId) return;
    setPromoting(true);
    try {
      const target =
        promoteToClassId === 'graduated'
          ? ({ type: 'graduated' } as const)
          : ({
              type: 'class',
              classId: promoteToClassId,
              className: classMap.get(promoteToClassId) || promoteToClassId,
            } as const);

      const count = await promoteStudentsToNextClass(
        promoteTargets,
        target,
        promoteAcademicYear.trim() || suggestNextAcademicYear(defaultAcademicYear),
        {
          uid: profile?.uid || 'teacher',
          displayName: profile?.displayName || 'Teacher',
        }
      );
      setPromoteTargets([]);
      setSelectedIds([]);
      await loadAll();
      flashNotice(
        target.type === 'graduated'
          ? `Marked ${count} student(s) as Graduated (Class 8 completed) and disabled old class access.`
          : `Promoted ${count} student(s) to ${target.className} with Admission Continuous in the same school. Previous class access is now disabled.`
      );
    } catch {
      setActionError('Failed to promote selected student(s).');
    } finally {
      setPromoting(false);
    }
  };

  const openTcModal = (targets: StudentIdentityProfile[]) => {
    const eligible = targets.filter((s) => s.status !== 'left_with_tc' && s.status !== 'graduated');
    if (eligible.length === 0) return;
    setTcTargets(eligible);
    setTcNumber(eligible.length === 1 ? eligible[0].tcNumber || '' : '');
    setTcDate(new Date().toISOString().slice(0, 10));
    setTcReason('');
  };

  const handleConfirmTc = async () => {
    if (tcTargets.length === 0) return;
    setSavingTc(true);
    try {
      const count = await markStudentsLeftWithTC(
        tcTargets,
        {
          tcNumber: tcNumber.trim(),
          tcDate: tcDate.trim(),
          tcReason: tcReason.trim(),
        },
        {
          uid: profile?.uid || 'teacher',
          displayName: profile?.displayName || 'Teacher',
        }
      );
      setTcTargets([]);
      setSelectedIds([]);
      await loadAll();
      flashNotice(
        `Marked ${count} student(s) as Left with TC. Their class access is now disabled and history is preserved.`
      );
    } catch {
      setActionError('Failed to mark selected student(s) as Left with TC.');
    } finally {
      setSavingTc(false);
    }
  };

  const openReadmitModal = (stu: StudentIdentityProfile) => {
    setReadmitTarget(stu);
    setReadmitClassId(stu.classId || 'class-1');
    setReadmitAcademicYear(stu.academicYearId || defaultAcademicYear);
  };

  const handleConfirmReadmit = async () => {
    if (!readmitTarget) return;
    setSavingReadmit(true);
    try {
      const clsName = classMap.get(readmitClassId) || readmitClassId;
      await readmitStudentWithContinuousAdmission(
        readmitTarget,
        { classId: readmitClassId, className: clsName },
        readmitAcademicYear.trim() || defaultAcademicYear,
        {
          uid: profile?.uid || 'teacher',
          displayName: profile?.displayName || 'Teacher',
        }
      );
      const name = readmitTarget.displayName;
      setReadmitTarget(null);
      await loadAll();
      flashNotice(
        `Re-admitted ${name} to ${clsName} with Admission Continuous in the same school.`
      );
    } catch {
      setActionError('Failed to re-admit student.');
    } finally {
      setSavingReadmit(false);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSelectAllFiltered = () => {
    const activeFilteredIds = filteredStudents
      .filter((s) => s.status !== 'graduated' && s.status !== 'left_with_tc')
      .map((s) => s.id);
    if (activeFilteredIds.length === 0) return;
    const allSelected = activeFilteredIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !activeFilteredIds.includes(id)));
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...activeFilteredIds])));
    }
  };

  const handleSaveEvaluation = async () => {
    if (!gradingAttempt) return;
    setSavingGrade(true);
    try {
      await saveTeacherUnitTestEvaluation(gradingAttempt, profile?.uid || 'teacher');
      setGradeSavedNotice('Evaluation saved and final marks updated.');
      window.setTimeout(() => setGradeSavedNotice(''), 3000);
      await loadAll();
      setGradingAttempt(null);
    } finally {
      setSavingGrade(false);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const pendingReviewTestsCount = unitTests.filter(
    (t) => t.evaluationStatus === 'pending_teacher_review'
  ).length;
  const activeStudentsCount = students.filter((s) => (s.status || 'active') === 'active').length;
  const selectedStudentsList = students.filter((s) => selectedIds.includes(s.id));

  if (isCodeOnlyTeacher) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-indigo-200 bg-indigo-50 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <Users className="h-6 w-6 text-indigo-700 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
              Verified School Gmail Sign-In Required
            </h1>
            <p className="text-sm text-slate-700 leading-relaxed">
              Student progress, promotion, and certificates contain protected student records. Please sign in using your HM-approved school Gmail &amp; UDISE code to view your assigned classes.
            </p>
            <div className="pt-2 flex flex-wrap gap-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <span>Sign In with School Gmail</span>
              </Link>
              <Link
                to="/teacher/question-papers"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-4 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-100"
              >
                <span>Open Question Paper</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header (Hidden when printing roster) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            Students, Resume Codes, Promotion &amp; Progress
          </h1>
          <p className="text-sm text-slate-600">
            Create school student profiles with class-locked Resume Codes, promote classes at year-end,
            add or delete students anytime, and grade LBA / 30-mark Unit Tests.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHmModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <PenTool className="h-4 w-4 text-amber-700" />
            Headmaster Name &amp; Signature
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            Print Resume Codes
          </button>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* School Scope Banner */}
      {!isSuperAdmin && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/80 px-4 py-3 flex flex-wrap items-center gap-3 text-xs text-slate-800 print:hidden">
          <Building2 className="h-4 w-4 text-blue-700 shrink-0" />
          <span>
            <strong>School Scope:</strong>{' '}
            {profile?.schoolName ? (
              <span className="font-bold text-[#0B1F3A]">{profile.schoolName}</span>
            ) : (
              <span className="text-amber-800 font-semibold">
                No school assigned yet — ask Super Admin to set your school in Settings.
              </span>
            )}{' '}
            · You can add, promote, pause, and delete only your school&apos;s students.
          </span>
        </div>
      )}

      {actionNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-800 print:hidden">
          {actionError}
        </div>
      )}

      {/* Live Summary Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:hidden">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Total / Active Students</p>
          <p className="mt-1 text-2xl font-black text-slate-900">
            {students.length}{' '}
            <span className="text-sm font-bold text-emerald-700">({activeStudentsCount} active)</span>
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">Active Lesson Records</p>
          <p className="mt-1 text-2xl font-black text-blue-700">{progressRows.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-500">30-Mark Unit Tests</p>
          <p className="mt-1 text-2xl font-black text-emerald-700">{unitTests.length}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold text-amber-800">Pending Subjective Reviews</p>
          <p className="mt-1 text-2xl font-black text-amber-900">{pendingReviewTestsCount}</p>
        </div>
      </div>

      {/* Quick link to dedicated Add Student & Resume Code tab */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden">
        <div className="flex items-start gap-3">
          <UserPlus className="h-5 w-5 text-blue-700 mt-0.5 shrink-0" />
          <div className="text-xs text-slate-700 leading-relaxed">
            <p className="font-bold text-sm text-[#0B1F3A]">
              Need to enroll a new student or issue a Resume Code?
            </p>
            <p>
              Use the dedicated <strong>Add Student &amp; Code</strong> tab for class-locked student enrollment, instant Resume Code slips, and printing.
            </p>
          </div>
        </div>
        <Link
          to="/teacher/add-student"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Student &amp; Issue Code</span>
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 print:hidden">
        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameEn}
            </option>
          ))}
        </select>

        {isSuperAdmin && uniqueSchools.length > 0 && (
          <select
            value={filterSchool}
            onChange={(e) => setFilterSchool(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">All Schools</option>
            {uniqueSchools.map((sch) => (
              <option key={sch.id} value={sch.id}>
                {sch.name}
              </option>
            ))}
          </select>
        )}

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Statuses</option>
          <option value="active">Active (Studying / Continuous)</option>
          <option value="left_with_tc">Left with TC</option>
          <option value="graduated">Graduated</option>
          <option value="inactive">Paused / Inactive</option>
        </select>

        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameEn}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={filterSection}
          onChange={(e) => setFilterSection(e.target.value)}
          placeholder="Section (A)"
          className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          value={filterSearch}
          onChange={(e) => setFilterSearch(e.target.value)}
          placeholder="Search student, roll no, code, or lesson..."
          className="min-w-[200px] flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {(
          [
            { id: 'roster', label: `Students & Resume Codes (${filteredStudents.length})`, icon: <UserPlus className="h-4 w-4" /> },
            { id: 'students', label: 'Lesson Progress', icon: <Users className="h-4 w-4" /> },
            { id: 'self_read', label: `Self Reading (${selfReadRows.length})`, icon: <BookOpen className="h-4 w-4" /> },
            { id: 'class_summary', label: 'Class-Wise Summary', icon: <CheckCircle2 className="h-4 w-4" /> },
            { id: 'games', label: `Game Usage (${gameUsageRows.length})`, icon: <Gamepad2 className="h-4 w-4" /> },
            { id: 'incomplete', label: 'Incomplete Activities', icon: <AlertCircle className="h-4 w-4" /> },
            { id: 'lba', label: `LBA Review (${lbaReviewRows.length})`, icon: <ClipboardCheck className="h-4 w-4" /> },
            { id: 'unit_tests', label: `30-Mark Unit Tests (${filteredTests.length})`, icon: <Award className="h-4 w-4" /> },
            { id: 'certificates', label: `Certificates (${filteredProgress.length})`, icon: <Award className="h-4 w-4 text-amber-500" /> },
          ] as Array<{ id: ProgressTab; label: string; icon: React.ReactNode }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#0B1F3A] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {gradeSavedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800 print:hidden">
          {gradeSavedNotice}
        </div>
      )}

      {/* TAB 0: ROSTER, RESUME CODES, PROMOTION & DELETE */}
      {activeTab === 'roster' && (
        <div className="space-y-3">
          {/* Bulk Action Bar */}
          {selectedStudentsList.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-300 bg-blue-50 px-4 py-3 print:hidden">
              <p className="text-xs font-bold text-[#0B1F3A]">
                {selectedStudentsList.length} student(s) selected
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPromoteModal(selectedStudentsList)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                >
                  <ArrowUpRight className="h-4 w-4" />
                  Promote Selected (Admission Continuous)
                </button>
                <button
                  type="button"
                  onClick={() => openTcModal(selectedStudentsList)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
                >
                  <FileX2 className="h-4 w-4" />
                  Left with TC
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          )}

          {/* Print Header */}
          <div className="hidden print:block mb-4">
            <h2 className="text-lg font-extrabold text-black">
              SMART LEARN AI — Student Resume Codes Roster
            </h2>
            <p className="text-xs text-slate-600">
              {profile?.schoolName || 'All Schools'} · Generated {new Date().toLocaleDateString()}
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-3 print:hidden">
                    <input
                      type="checkbox"
                      aria-label="Select all visible active students"
                      checked={
                        filteredStudents.filter((s) => s.status !== 'graduated' && s.status !== 'left_with_tc').length > 0 &&
                        filteredStudents
                          .filter((s) => s.status !== 'graduated' && s.status !== 'left_with_tc')
                          .every((s) => selectedIds.includes(s.id))
                      }
                      onChange={handleSelectAllFiltered}
                      className="rounded border-slate-300"
                    />
                  </th>
                  <th className="px-3 py-3">Student</th>
                  <th className="px-3 py-3">School</th>
                  <th className="px-3 py-3">Active Class</th>
                  <th className="px-3 py-3">Roll / Sec</th>
                  <th className="px-3 py-3">Academic Year</th>
                  <th className="px-3 py-3">Resume Code</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right print:hidden">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                      No students found yet. Use the form above to add a student and generate their Resume Code.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => {
                    const st = stu.status || 'active';
                    const isChecked = selectedIds.includes(stu.id);
                    const disabledList = stu.disabledClassIds || [];
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 print:hidden">
                          <input
                            type="checkbox"
                            disabled={st === 'graduated' || st === 'left_with_tc'}
                            checked={isChecked}
                            onChange={() => handleToggleSelect(stu.id)}
                            aria-label={`Select ${stu.displayName}`}
                            className="rounded border-slate-300 disabled:opacity-40"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-bold text-slate-900">{stu.displayName}</p>
                          {stu.whatsappNumber && (
                            <a
                              href={buildWhatsAppShareUrl(
                                stu.whatsappNumber,
                                `Namaste! ${stu.displayName}'s Student Hub Resume Code is: ${stu.resumeCode}`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 hover:underline mt-0.5 print:hidden"
                            >
                              <MessageCircle className="h-3 w-3" />
                              <span>{stu.whatsappNumber}</span>
                            </a>
                          )}
                          {disabledList.length > 0 && (
                            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                              Disabled: {disabledList.map((cid) => classMap.get(cid) || cid).join(', ')}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3 text-slate-700">
                          {stu.schoolName || <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0B1F3A]">
                          {classMap.get(stu.classId) || stu.classId}
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          Roll {stu.rollNumber || '—'} · Sec {stu.section || '—'}
                        </td>
                        <td className="px-3 py-3 font-mono text-slate-600">
                          {stu.academicYearId || defaultAcademicYear}
                        </td>
                        <td className="px-3 py-3">
                          <div className="inline-flex items-center gap-1.5">
                            <span className="font-mono font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md">
                              {stu.resumeCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopy(stu.resumeCode)}
                              className="p-1 rounded text-slate-400 hover:text-blue-700 print:hidden cursor-pointer"
                              title="Copy Resume Code"
                              aria-label={`Copy resume code for ${stu.displayName}`}
                            >
                              {copiedCode === stu.resumeCode ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-col items-start gap-1">
                            <span
                              className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                st === 'active'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : st === 'graduated'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : st === 'left_with_tc'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {st === 'active'
                                ? 'Active'
                                : st === 'graduated'
                                  ? 'Graduated'
                                  : st === 'left_with_tc'
                                    ? 'Left with TC'
                                    : 'Paused'}
                            </span>
                            {st === 'active' &&
                              (stu.admissionStatus === 'continuous' ||
                                (stu.promotionHistory?.some((e) => e.eventType === 'promoted' || e.eventType === 'readmitted') ?? false)) && (
                                <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                  Admission Continuous
                                </span>
                              )}
                            {st === 'left_with_tc' && (stu.tcNumber || stu.tcDate) && (
                              <span className="text-[10px] font-semibold text-rose-700">
                                {stu.tcNumber ? `TC: ${stu.tcNumber}` : ''}
                                {stu.tcNumber && stu.tcDate ? ' · ' : ''}
                                {stu.tcDate || ''}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right print:hidden">
                          <div className="inline-flex items-center gap-1">
                            {st === 'left_with_tc' ? (
                              <button
                                type="button"
                                onClick={() => openReadmitModal(stu)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                title="Re-admit student in same school (Admission Continuous)"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Re-Admit
                              </button>
                            ) : st !== 'graduated' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openPromoteModal([stu])}
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-blue-700 cursor-pointer"
                                  title="Promote to next class (same school admission continuous)"
                                >
                                  <ArrowUpRight className="h-3.5 w-3.5" />
                                  Promote
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openTcModal([stu])}
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-800 hover:bg-rose-100 cursor-pointer"
                                  title="Student leaving school (mark Left with TC instead of promoting)"
                                >
                                  <FileX2 className="h-3.5 w-3.5" />
                                  TC
                                </button>
                              </>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => openEditModal(stu)}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-800 hover:bg-blue-100 cursor-pointer"
                              title="Edit student name or details"
                              aria-label={`Edit ${stu.displayName}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            {st !== 'graduated' && st !== 'left_with_tc' && (
                              <button
                                type="button"
                                onClick={() => void handleToggleStudentStatus(stu)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 cursor-pointer"
                                title={st === 'active' ? 'Pause student login' : 'Activate student login'}
                                aria-label={st === 'active' ? `Pause ${stu.displayName}` : `Activate ${stu.displayName}`}
                              >
                                {st === 'active' ? (
                                  <PauseCircle className="h-3.5 w-3.5" />
                                ) : (
                                  <PlayCircle className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                            {(stu.promotionHistory?.length || 0) > 0 && (
                              <button
                                type="button"
                                onClick={() => setHistoryStudent(stu)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                                title="View promotion history"
                                aria-label={`Promotion history for ${stu.displayName}`}
                              >
                                <History className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget(stu);
                                setDeleteProgressToo(false);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Delete student"
                              aria-label={`Delete ${stu.displayName}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1: STUDENT-WISE PROGRESS */}
      {activeTab === 'students' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Class / Sec / Roll</th>
                <th className="px-4 py-3">Lesson</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">1st-Try Marks</th>
                <th className="px-4 py-3">Completion</th>
                <th className="px-4 py-3">LBA</th>
                <th className="px-4 py-3">Unit Test</th>
                <th className="px-4 py-3">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProgress.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-slate-500">
                    No student learning records match the selected filters yet.
                  </td>
                </tr>
              ) : (
                filteredProgress.map((row) => {
                  const fa = computeFirstAttemptScoreSummary(row);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-900">{row.studentName}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {classMap.get(row.classId) || row.classId} · {row.section || '—'} · Roll{' '}
                        {row.rollNumber || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{row.lessonTitle}</p>
                        <p className="text-[11px] text-slate-500">
                          {subjectMap.get(row.subjectId) || row.subjectId}
                        </p>
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-700">
                        {row.currentStage.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-amber-800 tabular-nums">
                        {fa.hasAttempts ? (
                          <span title={`${fa.earnedMarks} / ${fa.totalMarks} marks on 1st try`}>
                            {fa.firstAttemptPercent}% ({fa.earnedMarks}/{fa.totalMarks})
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-blue-700">{row.overallPercent}%</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-0.5 font-bold ${
                            row.lbaCompleted
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {row.lbaCompleted ? 'Done' : `${Object.keys(row.lbaAttempts || {}).length} tried`}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {row.unitTestSubmitted ? (
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 font-bold text-blue-700">
                            Submitted
                          </span>
                        ) : row.unitTestUnlocked ? (
                          <span className="rounded-md bg-amber-50 px-2 py-0.5 font-bold text-amber-800">
                            Unlocked
                          </span>
                        ) : (
                          <span className="text-slate-400">Locked</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(row.lastActiveAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {(() => {
            const tlhRows = filteredProgress.filter((row) =>
              /two\s+little\s+hands/i.test(row.lessonTitle || '')
            );
            if (tlhRows.length === 0) return null;
            return (
              <div className="border-t border-slate-200 bg-slate-50/60 p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0B3C7D]">
                      Grammar Galaxy Progress — Two Little Hands
                    </h3>
                    <p className="text-xs text-slate-600">
                      Completed vs Pending grammar topics for each student ({TWO_LITTLE_HANDS_GRAMMAR_TOPICS.length} topics).
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {tlhRows.map((row) => {
                    const doneSet = new Set(row.grammarCompletedIds || []);
                    const doneTopics = TWO_LITTLE_HANDS_GRAMMAR_TOPICS.filter((t) => doneSet.has(t.id));
                    const pendingTopics = TWO_LITTLE_HANDS_GRAMMAR_TOPICS.filter((t) => !doneSet.has(t.id));
                    return (
                      <div
                        key={`gg-${row.id}`}
                        className="rounded-xl border border-slate-200 bg-white p-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-slate-900">
                            {row.studentName}
                          </span>
                          <span className="rounded-full bg-[#E3F6E7] px-2.5 py-0.5 text-xs font-extrabold text-[#14532D]">
                            {doneTopics.length} / {TWO_LITTLE_HANDS_GRAMMAR_TOPICS.length} Completed
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {TWO_LITTLE_HANDS_GRAMMAR_TOPICS.map((topic) => {
                            const isDone = doneSet.has(topic.id);
                            return (
                              <span
                                key={topic.id}
                                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold ${
                                  isDone
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                                }`}
                              >
                                {isDone ? '✓' : '○'} {topic.titleEn}
                              </span>
                            );
                          })}
                        </div>
                        {pendingTopics.length > 0 && (
                          <p className="mt-2 text-[11px] font-semibold text-amber-800">
                            Pending: {pendingTopics.map((t) => t.titleEn).join(', ')}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 1B: SELF READING (CLASS 1 ENGLISH) */}
      {activeTab === 'self_read' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-[11px] font-bold uppercase text-slate-500">Students Reading</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B1F3A]">
                {selfReadRows.length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-[11px] font-bold uppercase text-emerald-700">Completed Lessons</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-800">
                {selfReadRows.filter((r) => r.completed).length}
              </p>
            </div>
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
              <p className="text-[11px] font-bold uppercase text-blue-700">Segments Read</p>
              <p className="mt-1 text-2xl font-extrabold text-blue-800">
                {selfReadRows.reduce((sum, r) => sum + r.segmentsRead, 0)}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-[11px] font-bold uppercase text-amber-800">Checks Correct</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-900">
                {selfReadRows.reduce((sum, r) => sum + r.checkCorrect, 0)}/
                {selfReadRows.reduce((sum, r) => sum + r.checkAnswered, 0)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Class / Sec / Roll</th>
                  <th className="px-4 py-3">Lesson</th>
                  <th className="px-4 py-3">Reading Status</th>
                  <th className="px-4 py-3">Segments Read</th>
                  <th className="px-4 py-3">Last Segment</th>
                  <th className="px-4 py-3">Check Understanding</th>
                  <th className="px-4 py-3">Last Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selfReadRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                      No Class 1 English self-reading records match the selected filters yet.
                    </td>
                  </tr>
                ) : (
                  selfReadRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-900">{row.studentName}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {classMap.get(row.classId) || row.classId} · {row.section} · Roll{' '}
                        {row.rollNumber}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{row.lessonTitle}</td>
                      <td className="px-4 py-3">
                        {row.completed ? (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                            Completed
                          </span>
                        ) : row.segmentsRead > 0 || row.lastSegmentId ? (
                          <span className="rounded-md bg-blue-50 px-2 py-0.5 font-bold text-blue-700">
                            In Progress
                          </span>
                        ) : (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-bold text-slate-600">
                            Not Started
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-extrabold text-blue-700 tabular-nums">
                        {row.segmentsRead}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {row.lastSegmentId ? row.lastSegmentId.replace(/[_-]+/g, ' ') : '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-amber-800 tabular-nums">
                        {row.checkAnswered > 0 ? `${row.checkCorrect}/${row.checkAnswered}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(row.lastActiveAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CLASS-WISE SUMMARY */}
      {activeTab === 'class_summary' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {classSummaries.map((cs) => (
            <div key={cs.classId} className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-slate-900">
                  {classMap.get(cs.classId) || cs.classId}
                </h3>
                {cs.studentsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const classActive = students.filter(
                        (s) => s.classId === cs.classId && (s.status || 'active') === 'active'
                      );
                      openPromoteModal(classActive);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    <ArrowUpRight className="h-3 w-3" />
                    Promote All
                  </button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">Active Students</p>
                  <p className="text-lg font-black text-slate-900">{cs.studentsCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">Avg Completion</p>
                  <p className="text-lg font-black text-blue-700">{cs.avgPercent}%</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">LBA Completed</p>
                  <p className="text-lg font-black text-teal-700">{cs.lbaCompletedCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-slate-500">Unit Tests</p>
                  <p className="text-lg font-black text-emerald-700">{cs.unitTestsSubmitted}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: GAME USAGE REPORT */}
      {activeTab === 'games' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Lesson</th>
                <th className="px-4 py-3">Game Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Attempts</th>
                <th className="px-4 py-3">1st-Try Marks (Best)</th>
                <th className="px-4 py-3">Time Spent</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {gameUsageRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No interactive game plays recorded yet.
                  </td>
                </tr>
              ) : (
                gameUsageRows.map((g, idx) => (
                  <tr key={`${g.studentName}-${g.gameTitle}-${idx}`}>
                    <td className="px-4 py-3 font-bold text-slate-900">{g.studentName}</td>
                    <td className="px-4 py-3 text-slate-700">{g.lessonTitle}</td>
                    <td className="px-4 py-3 font-semibold text-indigo-800">{g.gameTitle}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {g.gameCategory.replace(/_/g, ' ')}
                    </td>
                    <td className="px-4 py-3">{g.attempts}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      {g.firstAttemptScorePercent}%
                      {g.bestScorePercent > g.firstAttemptScorePercent && (
                        <span className="ml-1 text-[11px] font-normal text-slate-500">
                          (Best {g.bestScorePercent}%)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{g.timeSpentSeconds}s</td>
                    <td className="px-4 py-3">
                      {g.completed ? 'Completed' : 'In Progress'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: INCOMPLETE ACTIVITIES */}
      {activeTab === 'incomplete' && (
        <div className="space-y-3">
          {filteredProgress.filter((p) => p.overallPercent < 100).length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No incomplete lesson checkpoints found for the current filter.
            </div>
          ) : (
            filteredProgress
              .filter((p) => p.overallPercent < 100)
              .map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {p.studentName} ({classMap.get(p.classId) || p.classId} · Roll {p.rollNumber})
                    </p>
                    <p className="text-xs text-slate-600">
                      {p.lessonTitle} · Paused at:{' '}
                      <strong className="capitalize">{p.currentStage.replace(/_/g, ' ')}</strong> (
                      {p.lastCompletedActivity})
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-amber-800">
                      {p.overallPercent}% Completed
                    </span>
                    {!p.lbaCompleted && (
                      <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-rose-700">
                        LBA Incomplete
                      </span>
                    )}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* TAB 5: LBA COMPLETION & WRITING/SPEAKING REVIEW */}
      {activeTab === 'lba' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Lesson</th>
                <th className="px-4 py-3">LBA Q#</th>
                <th className="px-4 py-3">Student Answer</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Attempts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lbaReviewRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No student LBA answers recorded yet.
                  </td>
                </tr>
              ) : (
                lbaReviewRows.map((r, idx) => (
                  <tr key={`${r.studentName}-${r.questionNumber}-${idx}`}>
                    <td className="px-4 py-3 font-bold text-slate-900">{r.studentName}</td>
                    <td className="px-4 py-3 text-slate-700">{r.lessonTitle}</td>
                    <td className="px-4 py-3 font-mono font-bold">{r.questionNumber}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-800" title={r.studentAnswer}>
                      {r.studentAnswer}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 font-bold ${
                          r.status === 'correct'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'pending_teacher_review'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">{r.attempts}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: 30-MARK UNIT TESTS & SUBJECTIVE GRADING */}
      {activeTab === 'unit_tests' && (
        <div className="space-y-4">
          {gradingAttempt && (
            <div className="rounded-2xl border-2 border-blue-500 bg-white p-5 shadow-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Evaluate 30-Mark Unit Test — {gradingAttempt.studentName} (Attempt #
                    {gradingAttempt.attemptNumber})
                  </h3>
                  <p className="text-xs text-slate-600">{gradingAttempt.lessonTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setGradingAttempt(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-3">
                {gradingAttempt.responses.map((resp, idx) => (
                  <div
                    key={resp.questionId}
                    className={`rounded-xl border p-3.5 ${
                      resp.isSubjective
                        ? 'border-blue-200 bg-blue-50/40'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-900">
                        {resp.sectionTitle} · Q{resp.questionNumber} (Max {resp.maxMarks} marks)
                      </p>
                      <span className="text-[11px] font-bold uppercase text-slate-500">
                        {resp.isSubjective ? 'Subjective — Teacher Graded' : 'Objective Auto-Scored'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-800">
                      <strong>Student Answer:</strong> {resp.studentAnswer || '(blank)'}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <label className="text-xs font-bold text-slate-700">
                        Awarded Marks (0–{resp.maxMarks}):
                        <input
                          type="number"
                          min={0}
                          max={resp.maxMarks}
                          step={0.5}
                          value={resp.awardedMarks ?? ''}
                          onChange={(e) => {
                            const val =
                              e.target.value === ''
                                ? null
                                : Math.max(0, Math.min(resp.maxMarks, Number(e.target.value)));
                            setGradingAttempt((prev) => {
                              if (!prev) return prev;
                              const nextResponses = [...prev.responses];
                              nextResponses[idx] = {
                                ...nextResponses[idx],
                                awardedMarks: val,
                                evaluationStatus:
                                  val === null
                                    ? 'pending_teacher_review'
                                    : resp.isSubjective
                                      ? 'teacher_evaluated'
                                      : 'auto_scored',
                              };
                              return { ...prev, responses: nextResponses };
                            });
                          }}
                          className="ml-2 w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold"
                        />
                      </label>
                      <input
                        type="text"
                        value={resp.teacherComment || ''}
                        onChange={(e) => {
                          const txt = e.target.value;
                          setGradingAttempt((prev) => {
                            if (!prev) return prev;
                            const nextResponses = [...prev.responses];
                            nextResponses[idx] = { ...nextResponses[idx], teacherComment: txt };
                            return { ...prev, responses: nextResponses };
                          });
                        }}
                        placeholder="Optional comment for this answer..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Overall Teacher Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={gradingAttempt.teacherRemarks || ''}
                    onChange={(e) =>
                      setGradingAttempt((prev) =>
                        prev ? { ...prev, teacherRemarks: e.target.value } : prev
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                  />
                </div>
                <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={gradingAttempt.retakeAllowed}
                      onChange={(e) =>
                        setGradingAttempt((prev) =>
                          prev ? { ...prev, retakeAllowed: e.target.checked } : prev
                        )
                      }
                      className="rounded border-slate-300 text-blue-600"
                    />
                    Allow Student to Retake this 30-Mark Unit Test
                  </label>
                  <button
                    type="button"
                    disabled={savingGrade}
                    onClick={() => void handleSaveEvaluation()}
                    className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {savingGrade ? 'Saving...' : 'Save Evaluation & Finalize Score'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Lesson</th>
                  <th className="px-4 py-3">Objective</th>
                  <th className="px-4 py-3">Subjective</th>
                  <th className="px-4 py-3">Final Marks</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTests.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No 30-mark Unit Test submissions yet.
                    </td>
                  </tr>
                ) : (
                  filteredTests.map((t) => (
                    <tr key={t.id}>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {t.studentName}{' '}
                        <span className="font-normal text-slate-500">(Roll {t.rollNumber})</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{t.lessonTitle}</td>
                      <td className="px-4 py-3 font-semibold">{t.objectiveMarksAwarded}</td>
                      <td className="px-4 py-3 font-semibold">{t.subjectiveMarksAwarded}</td>
                      <td className="px-4 py-3 font-extrabold text-slate-900">
                        {t.finalMarks !== null ? `${t.finalMarks} / 30` : 'Pending Review'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold ${
                            t.evaluationStatus === 'pending_teacher_review'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {t.evaluationStatus === 'pending_teacher_review' && (
                            <Clock className="h-3 w-3" />
                          )}
                          {t.evaluationStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setGradingAttempt(t)}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                        >
                          Evaluate / Retake
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: PROFESSIONAL ACHIEVEMENT CERTIFICATES (INDIVIDUAL & BULK PDF / PNG ZIP) */}
      {activeTab === 'certificates' && (
        <TeacherCertificatesTab
          students={filteredStudents}
          progressRows={filteredProgress}
          unitTests={filteredTests}
          classes={classes}
          subjects={subjects}
          branding={branding}
          onOpenHeadmasterSetup={() => setHmModalOpen(true)}
        />
      )}

      <HeadmasterSettingsModal
        open={hmModalOpen}
        onClose={() => setHmModalOpen(false)}
        schoolId={profile?.schoolId}
        schoolName={profile?.schoolName}
        teacherUid={profile?.uid || 'teacher'}
        onSaved={(saved) => {
          setBranding(saved);
          flashNotice(
            `Saved Headmaster settings for certificates (${saved.headmasterName || saved.schoolName}).`
          );
        }}
      />

      {/* EDIT STUDENT MODAL */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Edit Student Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close edit student dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-mono text-slate-500">
              Code: {editingStudent.resumeCode} · {getStudentStatusLabel(editingStudent.status)}
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                autoFocus
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Class</label>
              <select
                value={editClassId}
                onChange={(e) => setEditClassId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Roll Number</label>
                <input
                  type="text"
                  required
                  value={editRoll}
                  onChange={(e) => setEditRoll(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Section</label>
                <input
                  type="text"
                  value={editSection}
                  onChange={(e) => setEditSection(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Year</label>
              <input
                type="text"
                value={editAcademicYear}
                onChange={(e) => setEditAcademicYear(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                WhatsApp Mobile Number (for Certificates)
              </label>
              <div className="relative">
                <MessageCircle className="h-4 w-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={editWhatsApp}
                  onChange={(e) => setEditWhatsApp(e.target.value)}
                  placeholder="e.g. 9876543210 or +919876543210"
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            {isSuperAdmin && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">School Name</label>
                <input
                  type="text"
                  value={editSchoolName}
                  onChange={(e) => setEditSchoolName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editSaving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {editSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PROMOTE STUDENTS MODAL */}
      {promoteTargets.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Year-End Class Promotion
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Promoting <strong>{promoteTargets.length}</strong> student(s):{' '}
              {promoteTargets
                .slice(0, 4)
                .map((s) => `${s.displayName} (${classMap.get(s.classId) || s.classId})`)
                .join(', ')}
              {promoteTargets.length > 4 ? ` and ${promoteTargets.length - 4} more` : ''}.
            </p>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950 space-y-1">
              <p className="font-bold">Same-School Admission Continuous</p>
              <p>
                Students promoted here remain in the <strong>same school</strong> with status <strong>Admission Continuous</strong> for the new academic year and are immediately ready for next class learning. Their previous class becomes read-only history.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Promote To
              </label>
              <select
                value={promoteToClassId}
                onChange={(e) => setPromoteToClassId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
                <option value="graduated">Graduated (Class 8 Completed)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                New Academic Year
              </label>
              <input
                type="text"
                value={promoteAcademicYear}
                onChange={(e) => setPromoteAcademicYear(e.target.value)}
                placeholder="2027-2028"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPromoteTargets([])}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={promoting}
                onClick={() => void handleConfirmPromote()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {promoting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5" />
                )}
                Confirm Promotion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE STUDENT CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Delete Student Profile?
            </h3>
            <p className="text-sm text-slate-600">
              Delete <strong className="text-[#0B1F3A]">{deleteTarget.displayName}</strong> (
              <span className="font-mono text-xs">{deleteTarget.resumeCode}</span>)? Their Resume Code will stop working immediately.
            </p>
            <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={deleteProgressToo}
                onChange={(e) => setDeleteProgressToo(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-red-600"
              />
              <span>
                Also permanently delete this student&apos;s lesson progress and unit test records.
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROMOTION HISTORY MODAL */}
      {historyStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Promotion History
              </h3>
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close history dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-700">
              {historyStudent.displayName} · Current:{' '}
              {historyStudent.status === 'graduated'
                ? 'Graduated'
                : historyStudent.status === 'left_with_tc'
                  ? `Left with TC${historyStudent.tcNumber ? ` (${historyStudent.tcNumber})` : ''}`
                  : `${classMap.get(historyStudent.classId) || historyStudent.classId}${
                      historyStudent.admissionStatus === 'continuous' ? ' · Admission Continuous' : ''
                    }`}
            </p>
            <div className="divide-y divide-slate-100 border-t border-slate-100 max-h-64 overflow-y-auto">
              {(historyStudent.promotionHistory || []).map((entry, i) => (
                <div key={`${entry.promotedAt}-${i}`} className="py-2.5 text-xs space-y-0.5">
                  <p className="font-bold text-slate-900">
                    {entry.eventType === 'left_with_tc' || entry.toClassId === 'left_with_tc' ? (
                      <span className="text-rose-700">
                        {entry.fromClassName || classMap.get(entry.fromClassId) || entry.fromClassId} → Left with TC
                      </span>
                    ) : entry.eventType === 'readmitted' ? (
                      <span className="text-emerald-700">
                        Re-Admitted → {entry.toClassName || classMap.get(entry.toClassId) || entry.toClassId} (Admission Continuous)
                      </span>
                    ) : (
                      <>
                        {entry.fromClassName || classMap.get(entry.fromClassId) || entry.fromClassId} →{' '}
                        {entry.toClassName ||
                          (entry.toClassId === 'graduated'
                            ? 'Graduated'
                            : `${classMap.get(entry.toClassId) || entry.toClassId} (Admission Continuous)`)}
                      </>
                    )}
                  </p>
                  {(entry.tcNumber || entry.tcDate || entry.tcReason) && (
                    <p className="text-[11px] font-medium text-rose-700">
                      {entry.tcNumber ? `TC No: ${entry.tcNumber}` : ''}
                      {entry.tcNumber && entry.tcDate ? ' · ' : ''}
                      {entry.tcDate ? `Date: ${entry.tcDate}` : ''}
                      {entry.tcReason ? ` · Reason: ${entry.tcReason}` : ''}
                    </p>
                  )}
                  <p className="text-slate-500">
                    AY {entry.toAcademicYearId || entry.fromAcademicYearId || '—'} ·{' '}
                    {new Date(entry.promotedAt).toLocaleDateString()} · By{' '}
                    {entry.promotedByName || 'Teacher'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LEFT WITH TC MODAL */}
      {tcTargets.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <FileX2 className="h-5 w-5 text-rose-600" />
                Mark Student as Left with TC
              </h3>
              <button
                type="button"
                onClick={() => setTcTargets([])}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close TC dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Marking <strong>{tcTargets.length}</strong> student(s) as leaving this school with Transfer Certificate (TC):{' '}
              {tcTargets
                .slice(0, 4)
                .map((s) => `${s.displayName} (${classMap.get(s.classId) || s.classId})`)
                .join(', ')}
              {tcTargets.length > 4 ? ` and ${tcTargets.length - 4} more` : ''}.
            </p>
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
              They will <strong>not</strong> be promoted to next year&apos;s class. Their active class login will be disabled immediately, while past progress and certificates remain preserved as read-only history.
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  TC Number (optional)
                </label>
                <input
                  type="text"
                  value={tcNumber}
                  onChange={(e) => setTcNumber(e.target.value)}
                  placeholder="e.g. TC-2026-014"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  TC Issue Date
                </label>
                <input
                  type="date"
                  value={tcDate}
                  onChange={(e) => setTcDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason / Remarks (optional)
              </label>
              <input
                type="text"
                value={tcReason}
                onChange={(e) => setTcReason(e.target.value)}
                placeholder="e.g. Transferred to another school / Family relocated"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTcTargets([])}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingTc}
                onClick={() => void handleConfirmTc()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {savingTc ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileX2 className="h-3.5 w-3.5" />
                )}
                Confirm Left with TC
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RE-ADMIT MODAL */}
      {readmitTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Re-Admit Student (Admission Continuous)
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Restore <strong>{readmitTarget.displayName}</strong> back into{' '}
              <strong>{readmitTarget.schoolName || profile?.schoolName || 'this school'}</strong> and unlock learning for the selected class.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Class
                </label>
                <select
                  value={readmitClassId}
                  onChange={(e) => setReadmitClassId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Academic Year
                </label>
                <input
                  type="text"
                  value={readmitAcademicYear}
                  onChange={(e) => setReadmitAcademicYear(e.target.value)}
                  placeholder="2026-2027"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReadmitTarget(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingReadmit}
                onClick={() => void handleConfirmReadmit()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {savingReadmit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Re-Admission
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
