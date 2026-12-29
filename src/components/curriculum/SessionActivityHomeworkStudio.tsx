import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  EyeOff,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { buildWhatsAppShareUrl } from '../../services/schoolBrandingService';
import {
  generateSessionActivityApi,
  sendHomeworkParentMessagesApi,
} from '../../services/step4AiClient';
import { listAllStudentProfilesForTeacher } from '../../services/step4Database';
import {
  deleteTeacherActivity,
  listHomeworkSubmissionsForTeacher,
  listTeacherActivities,
  saveTeacherActivity,
  setTeacherActivityStatus,
} from '../../services/teacherActivityDatabase';
import type {
  AcademicClass,
  ClassSubject,
  Lesson,
  Subject,
  Unit,
} from '../../types/models';
import type {
  LessonLearningPackage,
  StudentIdentityProfile,
} from '../../types/step4';
import {
  FIVE_E_STAGE_OPTIONS,
  getActivityTypeMeta,
  TEACHER_ACTIVITY_TYPE_OPTIONS,
  type FiveEStageFocus,
  type HomeworkSubmissionRecord,
  type TeacherActivityDifficulty,
  type TeacherActivityItemType,
  type TeacherActivityRecord,
  type TeacherActivityType,
} from '../../types/teacherActivity';
import { resolveLessonSessionsForStudio } from '../../utils/lessonSessionResolver';
import {
  filterSubjectsForTeacher,
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

interface Props {
  classes: AcademicClass[];
  subjects: Subject[];
  classSubjects: ClassSubject[];
  units: Unit[];
  lessons: Lesson[];
  packages: LessonLearningPackage[];
  userUid: string;
  userName: string;
  schoolId?: string;
  profile: {
    teacherRole?: string;
    assignedClassIds?: string[];
    assignedSubjectKeys?: string[];
    assignedClassSubjectPairs?: string[];
  } | null;
  isStaffTeacher: boolean;
  isSuperAdmin: boolean;
}

const ITEM_TYPE_LABELS: Record<TeacherActivityItemType, string> = {
  mcq: 'Multiple Choice (MCQ)',
  true_false: 'True / False',
  fill_blank: 'Fill in the Blank',
  short_answer: 'Short Answer',
  oral: 'Oral / Speak Aloud',
  matching: 'Matching Pair',
  drawing: 'Drawing / Craft',
  flashcard: 'Vocabulary Flashcard',
  task: 'Home / Classroom Task',
};

export function SessionActivityHomeworkStudio({
  classes,
  subjects,
  classSubjects,
  units,
  lessons,
  packages,
  userUid,
  userName,
  schoolId,
  profile,
  isStaffTeacher,
  isSuperAdmin,
}: Props) {
  const { showToast } = useToast();

  const todayIso = () => new Date().toISOString().slice(0, 10);
  const submissionsSectionRef = useRef<HTMLElement | null>(null);

  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [selectedSessionNum, setSelectedSessionNum] = useState<number>(1);
  const [activityType, setActivityType] = useState<TeacherActivityType>('homework');
  const [fiveEStage, setFiveEStage] = useState<FiveEStageFocus>('all');
  const [difficulty, setDifficulty] = useState<TeacherActivityDifficulty>('easy');
  const [itemCount, setItemCount] = useState<number>(5);
  const [assignedDate, setAssignedDate] = useState<string>(todayIso);
  const [dueDate, setDueDate] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');

  const [activities, setActivities] = useState<TeacherActivityRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [filterScope, setFilterScope] = useState<'all' | 'lesson' | 'published' | 'draft'>('all');

  const [draft, setDraft] = useState<TeacherActivityRecord | null>(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Class student roster & parent message dispatch state
  const [rosterStudents, setRosterStudents] = useState<StudentIdentityProfile[]>([]);
  const [notifyActivity, setNotifyActivity] = useState<TeacherActivityRecord | null>(null);
  const [smsStatus, setSmsStatus] = useState<{ kind: 'info' | 'success' | 'error'; text: string } | null>(null);
  const [sendingSms, setSendingSms] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Date-wise student submissions tracking state
  const [submissions, setSubmissions] = useState<HomeworkSubmissionRecord[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subDateFilter, setSubDateFilter] = useState<string>(todayIso);
  const [subActivityId, setSubActivityId] = useState<string>('');
  const [expandedSubId, setExpandedSubId] = useState<string | null>(null);

  // Default select first class/subject
  useEffect(() => {
    if (!selectedClassId && classes.length > 0) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const availableSubjects = useMemo(() => {
    if (!selectedClassId) return [];
    const mappedIds = new Set(
      classSubjects
        .filter((cs) => cs.classId === selectedClassId && cs.isActive)
        .map((cs) => cs.subjectId)
    );
    const base =
      mappedIds.size > 0
        ? subjects.filter((s) => mappedIds.has(s.id) && s.isActive)
        : subjects.filter((s) => s.isActive);
    return isStaffTeacher
      ? filterSubjectsForTeacher(profile as never, base, selectedClassId)
      : base;
  }, [selectedClassId, classSubjects, subjects, isStaffTeacher, profile]);

  useEffect(() => {
    if (!availableSubjects.length) {
      if (selectedSubjectId) setSelectedSubjectId('');
      return;
    }
    if (!availableSubjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(availableSubjects[0].id);
    }
  }, [availableSubjects, selectedSubjectId]);

  const selectedClassObj = classes.find((c) => c.id === selectedClassId);
  const selectedSubjectObj = availableSubjects.find((s) => s.id === selectedSubjectId);

  const availableLessons = useMemo(() => {
    if (!selectedClassId || !selectedSubjectId) return [];
    const unitMap = new Map(units.map((u) => [u.id, u]));
    return lessons
      .filter((l) => l.classId === selectedClassId && l.subjectId === selectedSubjectId)
      .sort((a, b) => {
        const ua = unitMap.get(a.unitId)?.unitNumber ?? 99;
        const ub = unitMap.get(b.unitId)?.unitNumber ?? 99;
        if (ua !== ub) return ua - ub;
        return (a.lessonSequence || 1) - (b.lessonSequence || 1);
      });
  }, [lessons, units, selectedClassId, selectedSubjectId]);

  useEffect(() => {
    if (!availableLessons.length) {
      if (selectedLessonId) setSelectedLessonId('');
      return;
    }
    if (!availableLessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(availableLessons[0].id);
    }
  }, [availableLessons, selectedLessonId]);

  const selectedLessonObj = availableLessons.find((l) => l.id === selectedLessonId);
  const selectedLessonPkg = useMemo(() => {
    if (!selectedLessonObj) return undefined;
    return packages.find((p) => p.lessonId === selectedLessonObj.id);
  }, [packages, selectedLessonObj]);

  const sessions = useMemo(() => {
    if (!selectedLessonObj) return [];
    return resolveLessonSessionsForStudio({
      cls: selectedClassObj,
      subject: selectedSubjectObj,
      lesson: selectedLessonObj,
      existingPkg: selectedLessonPkg,
    });
  }, [selectedClassObj, selectedSubjectObj, selectedLessonObj, selectedLessonPkg]);

  useEffect(() => {
    if (sessions.length > 0 && selectedSessionNum > sessions.length) {
      setSelectedSessionNum(sessions[0].sessionNumber);
    }
  }, [sessions, selectedSessionNum]);

  const loadActivities = async () => {
    setLoadingList(true);
    try {
      const list = await listTeacherActivities(false);
      const scoped = isStaffTeacher
        ? list.filter(
            (a) =>
              isClassAllowedForTeacher(profile as never, a.classId) &&
              isSubjectAllowedForTeacher(profile as never, a.subjectId, a.classId)
          )
        : list;
      setActivities(scoped);
    } catch {
      setActivities([]);
    } finally {
      setLoadingList(false);
    }
  };

  const loadRosterAndSubmissions = async () => {
    setLoadingSubs(true);
    try {
      const [studentsList, subsList] = await Promise.all([
        listAllStudentProfilesForTeacher({
          role: isSuperAdmin ? 'super_admin' : 'teacher',
          uid: userUid,
          schoolId,
        }).catch(() => [] as StudentIdentityProfile[]),
        listHomeworkSubmissionsForTeacher().catch(() => [] as HomeworkSubmissionRecord[]),
      ]);
      const activeStudents = studentsList.filter(
        (s) => (!s.status || s.status === 'active') && s.admissionStatus !== 'left_with_tc'
      );
      setRosterStudents(activeStudents);
      setSubmissions(subsList);
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    void loadActivities();
    void loadRosterAndSubmissions();
  }, [isStaffTeacher, isSuperAdmin, userUid, schoolId, profile]);

  const canDelete = (rec: TeacherActivityRecord) =>
    Boolean(isSuperAdmin || (userUid && rec.createdBy === userUid));

  const buildBaseDraft = (
    overrides?: Partial<TeacherActivityRecord>
  ): TeacherActivityRecord => {
    const pickedSession =
      selectedSessionNum > 0
        ? sessions.find((s) => s.sessionNumber === selectedSessionNum)
        : undefined;
    const typeMeta = getActivityTypeMeta(activityType);
    const matchedUnit = unitMap.get(selectedLessonObj?.unitId || '');
    const id = `act-${Date.now()}`;
    return {
      id,
      schoolId: schoolId || undefined,
      classId: selectedClassId,
      className: selectedClassObj?.nameEn || selectedClassId,
      subjectId: selectedSubjectId,
      subjectName: selectedSubjectObj?.nameEn || selectedSubjectId,
      unitId: selectedLessonObj?.unitId,
      unitTitle: matchedUnit?.titleEn || matchedUnit?.title || undefined,
      lessonId: selectedLessonId,
      lessonTitleEn: selectedLessonObj?.titleEn || selectedLessonObj?.title || 'Lesson',
      lessonTitleKn: selectedLessonObj?.titleKn,
      sessionNumber: pickedSession ? pickedSession.sessionNumber : 0,
      sessionId: pickedSession?.sessionId,
      sessionTitle: pickedSession?.title || 'Full Lesson',
      fiveEStage,
      activityType,
      title: `${selectedLessonObj?.titleEn || 'Lesson'} — ${typeMeta.labelEn}`,
      titleKn: selectedLessonObj?.titleKn
        ? `${selectedLessonObj.titleKn} — ${typeMeta.labelKn}`
        : undefined,
      instructions: typeMeta.description,
      difficulty,
      assignedDate: assignedDate || todayIso(),
      dueDate: dueDate || undefined,
      estimatedMinutes: 15,
      teacherNote: '',
      items: [],
      status: 'draft',
      createdBy: userUid,
      createdByName: userName,
      updatedBy: userUid,
      ...overrides,
    };
  };

  const handleGenerateWithAi = async () => {
    if (!selectedLessonObj || !selectedClassId || !selectedSubjectId) {
      showToast('Please select Class, Subject, and Lesson first.', 'error');
      return;
    }
    const pickedSession =
      selectedSessionNum > 0
        ? sessions.find((s) => s.sessionNumber === selectedSessionNum)
        : undefined;

    setGenerating(true);
    try {
      const res = await generateSessionActivityApi({
        className: selectedClassObj?.nameEn || 'Class 1',
        gradeNumber: selectedClassObj?.gradeNumber || 1,
        subjectName: selectedSubjectObj?.nameEn || 'English',
        lessonTitle: selectedLessonObj.titleEn || selectedLessonObj.title,
        lessonTitleKn: selectedLessonObj.titleKn,
        sessionNumber: pickedSession ? pickedSession.sessionNumber : 0,
        sessionTitle: pickedSession?.title,
        sessionContent:
          pickedSession?.contentSummary ||
          selectedLessonObj.description ||
          selectedLessonObj.summaryEn ||
          '',
        fiveEStage,
        activityType,
        difficulty,
        languageMode: selectedLessonObj.languageMode || 'en',
        customPrompt: customPrompt.trim() || undefined,
        itemCount,
      });

      setDraft(
        buildBaseDraft({
          title: res.title,
          titleKn: res.titleKn,
          instructions: res.instructions,
          instructionsKn: res.instructionsKn,
          estimatedMinutes: res.estimatedMinutes || 15,
          teacherNote: res.teacherNote || '',
          items: res.items,
        })
      );
      showToast(
        'Activity generated! Review, add your own items, and share with students.',
        'success'
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to generate activity right now.',
        'error'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleStartBlank = () => {
    if (!selectedLessonObj) {
      showToast('Please select a lesson first.', 'error');
      return;
    }
    const stamp = Date.now();
    setDraft(
      buildBaseDraft({
        items: [
          {
            id: `item-${stamp}-1`,
            itemType: activityType === 'creative_activity' ? 'drawing' : 'short_answer',
            prompt: '',
            promptKn: '',
            correctAnswer: '',
            hint: '',
          },
        ],
      })
    );
  };

  const handleSave = async (targetStatus: 'draft' | 'published') => {
    if (!draft) return;
    const validItems = draft.items.filter((it) => it.prompt.trim().length > 0);
    if (!draft.title.trim()) {
      showToast('Please enter a title before saving.', 'error');
      return;
    }
    if (targetStatus === 'published' && validItems.length === 0) {
      showToast('Add at least 1 task/question before sharing with students.', 'error');
      return;
    }
    setSaving(true);
    try {
      const saved = await saveTeacherActivity(
        {
          ...draft,
          assignedDate: draft.assignedDate || assignedDate || todayIso(),
          items: validItems,
          status: targetStatus,
        },
        userUid
      );
      setDraft(saved);
      if (targetStatus === 'published') {
        setNotifyActivity(saved);
        setSmsStatus(null);
        setCopiedMsg(false);
        showToast(
          'Homework published to Student Hub! Ready to message parents.',
          'success'
        );
      } else {
        showToast('Saved as draft.', 'success');
      }
      await loadActivities();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save activity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (rec: TeacherActivityRecord) => {
    const nextStatus = rec.status === 'published' ? 'draft' : 'published';
    setSaving(true);
    try {
      await setTeacherActivityStatus(rec.id, nextStatus, userUid);
      const updated = { ...rec, status: nextStatus } as TeacherActivityRecord;
      if (draft?.id === rec.id) {
        setDraft({ ...draft, status: nextStatus });
      }
      if (nextStatus === 'published') {
        setNotifyActivity(updated);
        setSmsStatus(null);
        setCopiedMsg(false);
        showToast('Published to Student Hub! Ready to message parents.', 'success');
      } else {
        showToast('Unpublished and removed from Student Hub.', 'success');
      }
      await loadActivities();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update status.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rec: TeacherActivityRecord) => {
    if (!canDelete(rec)) return;
    setSaving(true);
    try {
      await deleteTeacherActivity(rec.id);
      if (draft?.id === rec.id) setDraft(null);
      setConfirmDeleteId(null);
      showToast('Activity deleted.', 'success');
      await loadActivities();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete activity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredActivities = useMemo(() => {
    return activities.filter((a) => {
      if (filterScope === 'lesson' && selectedLessonId) return a.lessonId === selectedLessonId;
      if (filterScope === 'published') return a.status === 'published';
      if (filterScope === 'draft') return a.status === 'draft';
      return true;
    });
  }, [activities, filterScope, selectedLessonId]);

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const selectedTypeMeta = getActivityTypeMeta(activityType);

  const normalizeKey = (v?: string) => (v || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');

  const getStudentsForClass = (classId?: string, className?: string) => {
    const cid = normalizeKey(classId);
    const cname = normalizeKey(className);
    return rosterStudents
      .filter((s) => {
        if (classId && s.classId === classId) return true;
        const scid = normalizeKey(s.classId);
        const scname = normalizeKey(s.className);
        if (cid && (scid === cid || scname === cid)) return true;
        if (cname && (scname === cname || scid === cname)) return true;
        return false;
      })
      .sort((a, b) => (a.rollNumber || '').localeCompare(b.rollNumber || '') || a.displayName.localeCompare(b.displayName));
  };

  const buildParentHomeworkMessage = (act: TeacherActivityRecord) => {
    const typeMeta = getActivityTypeMeta(act.activityType);
    const dateLabel = act.assignedDate || todayIso();
    const periodLabel =
      act.sessionNumber > 0
        ? `Period ${act.sessionNumber}${act.sessionTitle ? ` (${act.sessionTitle})` : ''}`
        : act.sessionTitle || 'Full Lesson';
    const unitLabel =
      act.unitTitle || (act.unitId ? unitMap.get(act.unitId)?.titleEn || unitMap.get(act.unitId)?.title : '') || '';
    const linkBase = typeof window !== 'undefined' ? `${window.location.origin}/learn` : '/learn';
    const lines = [
      `Today's Homework (${dateLabel})`,
      `Class: ${act.className || act.classId}`,
      `Subject: ${act.subjectName || act.subjectId}`,
      unitLabel ? `Unit: ${unitLabel}` : '',
      `Lesson: ${act.lessonTitleEn}`,
      `Topic / Period: ${periodLabel}`,
      `Task: ${typeMeta.labelEn} — ${act.title}`,
      act.dueDate ? `Due Date: ${act.dueDate}` : '',
      act.teacherNote ? `Teacher Note: ${act.teacherNote}` : '',
      '',
      `Open Student Hub → open this lesson → Homework tab to solve and submit:`,
      linkBase,
    ].filter((l) => l !== '');
    return lines.join('\n');
  };

  const notifyStudents = useMemo(() => {
    if (!notifyActivity) return [];
    return getStudentsForClass(notifyActivity.classId, notifyActivity.className);
  }, [notifyActivity, rosterStudents]);

  const notifyStudentsWithPhone = useMemo(
    () => notifyStudents.filter((s) => Boolean(s.whatsappNumber && s.whatsappNumber.replace(/\D/g, '').length >= 10)),
    [notifyStudents]
  );

  const notifyMessage = useMemo(
    () => (notifyActivity ? buildParentHomeworkMessage(notifyActivity) : ''),
    [notifyActivity, unitMap]
  );

  const handleCopyParentMsg = async () => {
    if (!notifyMessage) return;
    try {
      await navigator.clipboard.writeText(notifyMessage);
      setCopiedMsg(true);
      showToast('Homework message copied!', 'success');
      setTimeout(() => setCopiedMsg(false), 2500);
    } catch {
      showToast('Unable to copy automatically. Please select and copy the text.', 'error');
    }
  };

  const handleSendSmsAll = async () => {
    if (!notifyActivity || notifyStudentsWithPhone.length === 0) return;
    setSendingSms(true);
    setSmsStatus(null);
    try {
      const res = await sendHomeworkParentMessagesApi({
        message: notifyMessage,
        recipients: notifyStudentsWithPhone.map((s) => ({
          studentId: s.id,
          studentName: s.displayName,
          phone: s.whatsappNumber || '',
        })),
      });
      if (!res.providerConfigured) {
        setSmsStatus({
          kind: 'info',
          text:
            res.note ||
            'Automatic SMS gateway (Twilio) is not configured on this server yet. Use the one-click WhatsApp buttons below to message parents immediately.',
        });
      } else {
        setSmsStatus({
          kind: res.failedCount === 0 ? 'success' : 'info',
          text: `SMS dispatched: ${res.sentCount} sent, ${res.failedCount} failed.`,
        });
      }
    } catch (err) {
      setSmsStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to reach SMS service.',
      });
    } finally {
      setSendingSms(false);
    }
  };

  // Submission counts per activity ID
  const submissionCountByActivity = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of submissions) {
      map.set(s.activityId, (map.get(s.activityId) || 0) + 1);
    }
    return map;
  }, [submissions]);

  // Published activities matching date filter for Step 4 dropdown
  const publishedActivitiesForSubFilter = useMemo(() => {
    const pub = activities.filter((a) => a.status === 'published');
    if (!subDateFilter) return pub;
    const exact = pub.filter((a) => (a.assignedDate || '') === subDateFilter);
    return exact;
  }, [activities, subDateFilter]);

  useEffect(() => {
    if (!publishedActivitiesForSubFilter.length) {
      if (subActivityId && !activities.some((a) => a.id === subActivityId && a.status === 'published')) {
        setSubActivityId('');
      }
      return;
    }
    if (!publishedActivitiesForSubFilter.some((a) => a.id === subActivityId)) {
      setSubActivityId(publishedActivitiesForSubFilter[0].id);
    }
  }, [publishedActivitiesForSubFilter, subActivityId, activities]);

  const activeSubActivity = useMemo(
    () => activities.find((a) => a.id === subActivityId) || null,
    [activities, subActivityId]
  );

  const subRosterRows = useMemo(() => {
    if (!activeSubActivity) return [];
    const students = getStudentsForClass(activeSubActivity.classId, activeSubActivity.className);
    const subByStudentId = new Map<string, HomeworkSubmissionRecord>();
    for (const sub of submissions) {
      if (sub.activityId === activeSubActivity.id) {
        subByStudentId.set(sub.studentProfileId, sub);
      }
    }
    const rows = students.map((stu) => ({
      student: stu,
      submission: subByStudentId.get(stu.id) || null,
    }));
    // Include any submission whose student profile isn't matched in roster
    const matchedIds = new Set(students.map((s) => s.id));
    for (const sub of submissions) {
      if (sub.activityId === activeSubActivity.id && !matchedIds.has(sub.studentProfileId)) {
        rows.push({
          student: {
            id: sub.studentProfileId,
            resumeCode: '',
            resumeKeyId: sub.studentProfileId,
            displayName: sub.studentName,
            classId: sub.classId,
            rollNumber: sub.rollNumber || '—',
            section: sub.section || '',
            preferredLanguage: 'en',
            enrolledLessonIds: [],
            rosterVerified: false,
            createdBy: '',
          },
          submission: sub,
        });
      }
    }
    return rows.sort((a, b) => {
      if (Boolean(a.submission) !== Boolean(b.submission)) {
        return a.submission ? -1 : 1;
      }
      return a.student.displayName.localeCompare(b.student.displayName);
    });
  }, [activeSubActivity, submissions, rosterStudents]);

  const subStats = useMemo(() => {
    const total = subRosterRows.length;
    const submittedRows = subRosterRows.filter((r) => r.submission);
    const submitted = submittedRows.length;
    const pending = Math.max(0, total - submitted);
    const scoredRows = submittedRows.filter((r) => (r.submission?.gradableCount || 0) > 0);
    const avgScore =
      scoredRows.length > 0
        ? Math.round(
            scoredRows.reduce((acc, r) => acc + (r.submission?.scorePercent || 0), 0) /
              scoredRows.length
          )
        : null;
    return { total, submitted, pending, avgScore };
  }, [subRosterRows]);

  const openSubmissionsForActivity = (rec: TeacherActivityRecord) => {
    setSubDateFilter(rec.assignedDate || '');
    setSubActivityId(rec.id);
    setTimeout(() => {
      submissionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <div className="space-y-6">
      {/* STEP 1: SELECT LESSON, 5E PERIOD & ACTIVITY TYPE */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            01. Create 5E Period Activity or Homework with AI
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            No need to recreate textbooks! Pick a lesson, select today&apos;s 5E session/period and activity type, generate with AI, add your own notes, and share directly to Student Hub.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Class / ತರಗತಿ</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {classes.length === 0 && <option value="">No classes available</option>}
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject / ವಿಷಯ</label>
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {availableSubjects.length === 0 && <option value="">No subjects assigned</option>}
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Lesson / ಪಾಠ</label>
            <select
              value={selectedLessonId}
              onChange={(e) => {
                setSelectedLessonId(e.target.value);
                setSelectedSessionNum(1);
              }}
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {availableLessons.length === 0 && <option value="">No lessons found</option>}
              {availableLessons.map((l) => {
                const u = unitMap.get(l.unitId);
                return (
                  <option key={l.id} value={l.id}>
                    {u ? `U${u.unitNumber} · ` : ''}L{l.lessonSequence || 1}: {l.titleEn || l.title}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              5E Session / Period (Homework &amp; Activity matches this exact period)
            </label>
            <select
              value={selectedSessionNum}
              onChange={(e) => setSelectedSessionNum(Number(e.target.value))}
              className="w-full px-3 py-2.5 text-sm border border-blue-200 bg-blue-50/40 rounded-xl font-medium text-[#0B1F3A]"
            >
              <option value={0}>Whole Lesson (All Periods Combined)</option>
              {sessions.map((s) => (
                <option key={s.sessionId} value={s.sessionNumber}>
                  Period / Session {s.sessionNumber}: {s.title}
                  {s.sourcePage ? ` (p.${s.sourcePage})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              What do you want to create? / ಚಟುವಟಿಕೆ ಆಯ್ಕೆ
            </label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as TeacherActivityType)}
              className="w-full px-3 py-2.5 text-sm border border-blue-200 bg-blue-50/40 rounded-xl font-medium text-[#0B1F3A]"
            >
              {TEACHER_ACTIVITY_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.labelEn} — {opt.labelKn}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 mt-1">{selectedTypeMeta.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">5E Stage Focus</label>
            <select
              value={fiveEStage}
              onChange={(e) => setFiveEStage(e.target.value as FiveEStageFocus)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {FIVE_E_STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as TeacherActivityDifficulty)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              <option value="easy">Easy (Foundational)</option>
              <option value="medium">Medium (Grade Level)</option>
              <option value="challenging">Challenging (Stretch)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Items Count</label>
            <select
              value={itemCount}
              onChange={(e) => setItemCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {[3, 4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>
                  {n} Questions / Tasks
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-blue-800 mb-1">
              Homework Date / ದಿನಾಂಕ *
            </label>
            <input
              type="date"
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-blue-200 bg-blue-50/40 rounded-xl font-medium text-[#0B1F3A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Due Date (Optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Teacher Focus / Custom Instruction (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g., Focus on rhyming words, ask children to draw their favorite animal, include simple home oral practice..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={generating || !selectedLessonObj}
            onClick={() => void handleGenerateWithAi()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {generating ? 'Generating for Selected Period...' : 'Generate with AI'}
            </span>
          </button>

          <button
            type="button"
            disabled={generating || !selectedLessonObj}
            onClick={handleStartBlank}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 text-sm font-semibold hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Create Blank / My Own</span>
          </button>
        </div>
      </section>

      {/* STEP 2: EDIT, ADD CUSTOM ITEMS & SHARE AS HOMEWORK */}
      {draft && (
        <section className="bg-white border-2 border-blue-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold text-blue-700">
                {draft.status === 'published' ? 'LIVE IN STUDENT HUB' : 'DRAFT'} ·{' '}
                {getActivityTypeMeta(draft.activityType).labelEn} ·{' '}
                {draft.sessionNumber > 0 ? `Session ${draft.sessionNumber}` : 'Whole Lesson'}
              </p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                02. Review, Add Your Own Content &amp; Share with Students
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('draft')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-semibold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Draft</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave('published')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>
                  {draft.status === 'published' ? 'Update Published HW' : 'Share to Student Hub'}
                </span>
              </button>

              {draft.status === 'published' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleToggleStatus(draft)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer disabled:opacity-50"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Unpublish</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setDraft(null)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title (English / Primary)</label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title in Kannada (Optional)</label>
              <input
                type="text"
                value={draft.titleKn || ''}
                onChange={(e) => setDraft({ ...draft, titleKn: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student / Parent Instructions
              </label>
              <textarea
                rows={2}
                value={draft.instructions || ''}
                onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-blue-800 mb-1">HW Date</label>
                  <input
                    type="date"
                    value={draft.assignedDate || todayIso()}
                    onChange={(e) => setDraft({ ...draft, assignedDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-blue-200 bg-blue-50/40 rounded-lg font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={draft.dueDate || ''}
                    onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Time (Minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={draft.estimatedMinutes}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      estimatedMinutes: Math.max(5, Math.min(120, Number(e.target.value) || 15)),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teacher Note / Message to Parents &amp; Students (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Practice reading aloud with parents tonight and bring notebook tomorrow."
              value={draft.teacherNote || ''}
              onChange={(e) => setDraft({ ...draft, teacherNote: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-[#0B1F3A]">
                Questions / Tasks ({draft.items.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    items: [
                      ...draft.items,
                      {
                        id: `item-${Date.now()}`,
                        itemType: 'short_answer',
                        prompt: '',
                        promptKn: '',
                        correctAnswer: '',
                        hint: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add My Own Question / Task</span>
              </button>
            </div>

            {draft.items.map((item, idx) => (
              <div key={item.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0B1F3A]">#{idx + 1}</span>
                    <select
                      value={item.itemType}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          items: draft.items.map((it, i) =>
                            i === idx
                              ? { ...it, itemType: e.target.value as TeacherActivityItemType }
                              : it
                          ),
                        })
                      }
                      className="px-2 py-1 text-xs border border-slate-200 rounded-md bg-white"
                    >
                      {Object.entries(ITEM_TYPE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        items: draft.items.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Enter question, word, or task..."
                  value={item.prompt}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      items: draft.items.map((it, i) =>
                        i === idx ? { ...it, prompt: e.target.value } : it
                      ),
                    })
                  }
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Kannada support (optional)"
                    value={item.promptKn || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        items: draft.items.map((it, i) =>
                          i === idx ? { ...it, promptKn: e.target.value } : it
                        ),
                      })
                    }
                    className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Correct answer / hint (optional)"
                    value={item.correctAnswer || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        items: draft.items.map((it, i) =>
                          i === idx ? { ...it, correctAnswer: e.target.value } : it
                        ),
                      })
                    }
                    className="px-3 py-1.5 text-xs border border-emerald-200 bg-emerald-50/40 rounded-lg"
                  />
                </div>

                {(item.itemType === 'mcq' || item.itemType === 'true_false') && (
                  <input
                    type="text"
                    placeholder="Options separated by commas (e.g., Apple, Banana, Mango)"
                    value={(item.options || []).join(', ')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        items: draft.items.map((it, i) =>
                          i === idx
                            ? {
                                ...it,
                                options: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              }
                            : it
                        ),
                      })
                    }
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STEP 3: SAVED & SHARED ACTIVITIES / HOMEWORK LIST */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Shared Homework &amp; Period Activities ({filteredActivities.length})
            </h2>
            <p className="text-xs text-slate-500">
              Published items appear automatically in Student Hub under the Homework tab (ಹೋಮ್‌ವರ್ಕ್).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'All'],
                ['lesson', 'This Lesson'],
                ['published', 'Published'],
                ['draft', 'Drafts'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterScope(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  filterScope === key
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loadingList ? (
          <div className="flex items-center gap-2 text-sm text-slate-500 py-4">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>Loading activities...</span>
          </div>
        ) : filteredActivities.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            No period activities or homework created yet. Pick a lesson and 5E session above and click Generate with AI.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActivities.map((rec) => {
              const typeMeta = getActivityTypeMeta(rec.activityType);
              const subCount = submissionCountByActivity.get(rec.id) || 0;
              return (
                <div
                  key={rec.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/40 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-blue-700 truncate">
                        {typeMeta.labelEn}
                      </span>
                      <span
                        className={`font-semibold shrink-0 ${
                          rec.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {rec.status === 'published' ? 'Shared Live' : 'Draft'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0B1F3A] line-clamp-2">{rec.title}</h3>
                    <p className="text-xs text-slate-600">
                      {rec.className || rec.classId} · {rec.subjectName || rec.subjectId}
                      {rec.unitTitle ? ` · ${rec.unitTitle}` : ''} · {rec.lessonTitleEn}
                    </p>
                    <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span>
                        {rec.sessionNumber > 0 ? `5E Session ${rec.sessionNumber}` : 'Whole Lesson'}
                      </span>
                      <span>· {rec.items.length} items</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {rec.estimatedMinutes}m
                      </span>
                      {rec.assignedDate && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <Calendar className="w-3 h-3" /> HW {rec.assignedDate}
                        </span>
                      )}
                      {rec.dueDate && (
                        <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                          Due {rec.dueDate}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">
                    <button
                      type="button"
                      onClick={() => setDraft(rec)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-800 text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    {rec.status === 'published' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifyActivity(rec);
                            setSmsStatus(null);
                            setCopiedMsg(false);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Send Parent Msg</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openSubmissionsForActivity(rec)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 text-[11px] font-semibold hover:bg-blue-100 cursor-pointer"
                        >
                          <Users className="w-3 h-3" />
                          <span>Submitted ({subCount})</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleToggleStatus(rec)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-50 ${
                        rec.status === 'published'
                          ? 'border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {rec.status === 'published' ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Share Live</span>
                        </>
                      )}
                    </button>
                    {canDelete(rec) &&
                      (confirmDeleteId === rec.id ? (
                        <>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => void handleDelete(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold hover:bg-red-700 cursor-pointer"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            <span>Confirm</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-slate-700 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(rec.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 text-red-700 text-[11px] font-semibold hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* STEP 4: DATE-WISE SUBMITTED STUDENTS LIST */}
      <section
        ref={submissionsSectionRef}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              04. Date-wise Homework Submissions List
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Track which students solved and submitted homework on each date, review scores &amp; notes, and send WhatsApp reminders to pending students.
            </p>
          </div>
          <button
            type="button"
            disabled={loadingSubs}
            onClick={() => void loadRosterAndSubmissions()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSubs ? 'animate-spin' : ''}`} />
            <span>Refresh List</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Homework Date / ದಿನಾಂಕ
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={subDateFilter}
                onChange={(e) => setSubDateFilter(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              />
              {subDateFilter && (
                <button
                  type="button"
                  onClick={() => setSubDateFilter('')}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  All Dates
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Published Homework
            </label>
            <select
              value={subActivityId}
              onChange={(e) => setSubActivityId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            >
              {publishedActivitiesForSubFilter.length === 0 ? (
                <option value="">
                  {subDateFilter
                    ? `No homework published for ${subDateFilter}`
                    : 'No published homework yet'}
                </option>
              ) : (
                publishedActivitiesForSubFilter.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.assignedDate ? `[${act.assignedDate}] ` : ''}
                    {act.className || act.classId} · {act.subjectName || act.subjectId} ·{' '}
                    {act.title} ({submissionCountByActivity.get(act.id) || 0} submitted)
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {activeSubActivity ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-[11px] font-semibold text-slate-500">Total Class Students</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">{subStats.total}</p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <p className="text-[11px] font-semibold text-emerald-700">Submitted</p>
                <p className="mt-1 text-2xl font-bold text-emerald-800">{subStats.submitted}</p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <p className="text-[11px] font-semibold text-amber-800">Pending</p>
                <p className="mt-1 text-2xl font-bold text-amber-900">{subStats.pending}</p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                <p className="text-[11px] font-semibold text-blue-700">Avg Auto Score</p>
                <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">
                  {subStats.avgScore !== null ? `${subStats.avgScore}%` : '—'}
                </p>
              </div>
            </div>

            {subRosterRows.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                No students found in this class yet, and no submissions received for this homework.
              </p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wide text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold">Student</th>
                      <th className="py-2.5 px-3 font-semibold">Roll / Sec</th>
                      <th className="py-2.5 px-3 font-semibold">Parent Mobile</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold">Score</th>
                      <th className="py-2.5 px-3 font-semibold">Submitted At</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {subRosterRows.map(({ student: stu, submission: sub }) => {
                      const isExpanded = expandedSubId === stu.id;
                      const hasPhone = Boolean(
                        stu.whatsappNumber && stu.whatsappNumber.replace(/\D/g, '').length >= 10
                      );
                      const reminderText = `Gentle reminder for ${stu.displayName}: Please complete and submit today's homework "${activeSubActivity.title}" (${activeSubActivity.subjectName || activeSubActivity.subjectId} - ${activeSubActivity.lessonTitleEn}) in Student Hub → Homework tab.`;
                      return (
                        <React.Fragment key={stu.id}>
                          <tr className="hover:bg-slate-50/70">
                            <td className="py-2.5 px-3 font-semibold text-[#0B1F3A]">
                              {stu.displayName}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {stu.rollNumber || '—'}
                              {stu.section ? ` / ${stu.section}` : ''}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {stu.whatsappNumber || <span className="text-slate-400">Not saved</span>}
                            </td>
                            <td className="py-2.5 px-3">
                              {sub ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Submitted
                                </span>
                              ) : (
                                <span className="font-semibold text-amber-700">Pending</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[#0B1F3A]">
                              {sub && sub.gradableCount > 0
                                ? `${sub.correctCount}/${sub.gradableCount} (${sub.scorePercent}%)`
                                : sub
                                  ? 'Done'
                                  : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {sub?.submittedAt
                                ? new Date(sub.submittedAt).toLocaleString([], {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })
                                : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              {sub ? (
                                <button
                                  type="button"
                                  onClick={() => setExpandedSubId(isExpanded ? null : stu.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Hide' : 'View Work'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3 h-3" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3" />
                                  )}
                                </button>
                              ) : hasPhone ? (
                                <a
                                  href={buildWhatsAppShareUrl(stu.whatsappNumber, reminderText)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>Remind</span>
                                </a>
                              ) : (
                                <span className="text-[11px] text-slate-400">No phone</span>
                              )}
                            </td>
                          </tr>
                          {sub && isExpanded && (
                            <tr className="bg-blue-50/40">
                              <td colSpan={7} className="p-4 space-y-2">
                                {sub.studentNote && (
                                  <div className="rounded-lg border border-blue-200 bg-white p-2.5">
                                    <p className="text-[10px] font-bold uppercase text-blue-700">
                                      Student Note
                                    </p>
                                    <p className="text-xs text-slate-800 mt-0.5">{sub.studentNote}</p>
                                  </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  {activeSubActivity.items.map((it, idx) => {
                                    const ans = sub.answers?.[it.id] || '';
                                    const done = sub.completedItemIds?.includes(it.id);
                                    return (
                                      <div
                                        key={it.id}
                                        className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs space-y-1"
                                      >
                                        <p className="font-semibold text-[#0B1F3A]">
                                          {idx + 1}. {it.prompt}
                                        </p>
                                        <p className="text-slate-700">
                                          <span className="font-semibold text-slate-500">Answer:</span>{' '}
                                          {ans || (done ? 'Marked done ✓' : 'Not answered')}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500 py-2">
            Pick a date or click &ldquo;All Dates&rdquo; to see student submissions for any published homework.
          </p>
        )}
      </section>

      {/* PARENT HOMEWORK MESSAGE DISPATCH MODAL */}
      {notifyActivity && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                  Homework Published · Send Parent Message
                </p>
                <h3 className="font-display text-lg font-bold text-[#0B1F3A] mt-0.5">
                  {notifyActivity.title}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  {notifyActivity.className || notifyActivity.classId} ·{' '}
                  {notifyActivity.subjectName || notifyActivity.subjectId} ·{' '}
                  {notifyActivity.assignedDate || todayIso()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifyActivity(null)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Formatted Message for Parents / Students
                </label>
                <button
                  type="button"
                  onClick={() => void handleCopyParentMsg()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {copiedMsg ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedMsg ? 'Copied' : 'Copy Message'}</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                {notifyMessage}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={sendingSms || notifyStudentsWithPhone.length === 0}
                onClick={() => void handleSendSmsAll()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer disabled:opacity-50"
              >
                {sendingSms ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Send SMS to All ({notifyStudentsWithPhone.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = notifyActivity;
                  setNotifyActivity(null);
                  openSubmissionsForActivity(target);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>View Submissions List</span>
              </button>
            </div>

            {smsStatus && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                  smsStatus.kind === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : smsStatus.kind === 'error'
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                {smsStatus.text}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#0B1F3A]">
                  Class Students &amp; Saved Mobile Numbers ({notifyStudents.length})
                </h4>
                <span className="text-[11px] text-slate-500">
                  {notifyStudentsWithPhone.length} with valid mobile no.
                </span>
              </div>

              {notifyStudents.length === 0 ? (
                <p className="text-xs text-slate-500 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  No students added to this class yet. Add students with parent mobile numbers in the Students page to message them directly.
                </p>
              ) : (
                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                  {notifyStudents.map((stu) => {
                    const hasPhone = Boolean(
                      stu.whatsappNumber && stu.whatsappNumber.replace(/\D/g, '').length >= 10
                    );
                    return (
                      <div
                        key={stu.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#0B1F3A] truncate">
                            {stu.displayName}
                            {stu.rollNumber ? ` (Roll ${stu.rollNumber})` : ''}
                          </p>
                          <p className="text-slate-500">
                            {stu.whatsappNumber || 'Mobile number not saved'}
                          </p>
                        </div>
                        {hasPhone ? (
                          <a
                            href={buildWhatsAppShareUrl(stu.whatsappNumber, notifyMessage)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 shrink-0"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        ) : (
                          <span className="text-[11px] text-amber-700 font-medium shrink-0">
                            Add mobile no.
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
