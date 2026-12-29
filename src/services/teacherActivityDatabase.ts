import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type {
  HomeworkSubmissionRecord,
  TeacherActivityRecord,
} from '../types/teacherActivity';
import { sanitizeId } from './database';
import { cachedRead, invalidateReadCache, READ_CACHE_TTL } from './firestoreReadCache';

export const TEACHER_ACTIVITIES_COLLECTION = 'teacherActivities';
export const HOMEWORK_SUBMISSIONS_COLLECTION = 'homeworkSubmissions';

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  return db;
}

function resolveUid(fallbackUid: string): string {
  return auth?.currentUser?.uid || fallbackUid;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      return value;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function listTeacherActivities(
  publishedOnly = false
): Promise<TeacherActivityRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  return cachedRead(
    `teacherActivities:${publishedOnly ? 'published' : 'all'}`,
    READ_CACHE_TTL.documents,
    async () => {
      try {
        const q = publishedOnly
          ? query(
              collection(firestore, TEACHER_ACTIVITIES_COLLECTION),
              where('status', '==', 'published'),
              limit(250)
            )
          : query(collection(firestore, TEACHER_ACTIVITIES_COLLECTION), limit(250));
        const snap = await getDocs(q);
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<TeacherActivityRecord, 'id'>) }))
          .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, TEACHER_ACTIVITIES_COLLECTION);
      }
    }
  );
}

export async function saveTeacherActivity(
  record: Omit<TeacherActivityRecord, 'createdAt' | 'updatedAt'>,
  uid: string
): Promise<TeacherActivityRecord> {
  const firestore = ensureDb();
  const effectiveUid = resolveUid(uid);
  const id = sanitizeId(record.id || `act-${Date.now()}`);
  const ref = doc(firestore, TEACHER_ACTIVITIES_COLLECTION, id);
  const path = `${TEACHER_ACTIVITIES_COLLECTION}/${id}`;

  const safeItems = (record.items || [])
    .filter((it) => it && typeof it.prompt === 'string' && it.prompt.trim().length > 0)
    .slice(0, 25)
    .map((it, idx) =>
      stripUndefinedDeep({
        id: it.id || `item-${idx + 1}`,
        itemType: it.itemType || 'short_answer',
        prompt: it.prompt.trim().slice(0, 800),
        promptKn: it.promptKn ? it.promptKn.trim().slice(0, 800) : undefined,
        options: Array.isArray(it.options)
          ? it.options.map((o) => o.trim().slice(0, 180)).filter(Boolean).slice(0, 6)
          : undefined,
        correctAnswer: it.correctAnswer ? it.correctAnswer.trim().slice(0, 400) : undefined,
        hint: it.hint ? it.hint.trim().slice(0, 300) : undefined,
      })
    );

  const normalized = stripUndefinedDeep({
    id,
    schoolId: record.schoolId ? sanitizeId(record.schoolId) : undefined,
    classId: sanitizeId(record.classId),
    className: record.className ? record.className.trim().slice(0, 80) : undefined,
    subjectId: sanitizeId(record.subjectId),
    subjectName: record.subjectName ? record.subjectName.trim().slice(0, 100) : undefined,
    unitId: record.unitId ? sanitizeId(record.unitId) : undefined,
    unitTitle: record.unitTitle ? record.unitTitle.trim().slice(0, 200) : undefined,
    lessonId: sanitizeId(record.lessonId),
    lessonTitleEn: (record.lessonTitleEn || 'Lesson').trim().slice(0, 200),
    lessonTitleKn: record.lessonTitleKn ? record.lessonTitleKn.trim().slice(0, 200) : undefined,
    sessionNumber: Math.max(0, Math.min(40, Math.round(Number(record.sessionNumber) || 0))),
    sessionId: record.sessionId ? record.sessionId.trim().slice(0, 128) : undefined,
    sessionTitle: record.sessionTitle ? record.sessionTitle.trim().slice(0, 180) : undefined,
    fiveEStage: record.fiveEStage || 'all',
    activityType: record.activityType || 'homework',
    title: (record.title || 'Learning Activity').trim().slice(0, 200),
    titleKn: record.titleKn ? record.titleKn.trim().slice(0, 200) : undefined,
    instructions: record.instructions ? record.instructions.trim().slice(0, 1200) : undefined,
    instructionsKn: record.instructionsKn ? record.instructionsKn.trim().slice(0, 1200) : undefined,
    difficulty: record.difficulty || 'easy',
    assignedDate: record.assignedDate ? record.assignedDate.trim().slice(0, 20) : undefined,
    dueDate: record.dueDate ? record.dueDate.trim().slice(0, 20) : undefined,
    estimatedMinutes: Math.max(1, Math.min(180, Math.round(Number(record.estimatedMinutes) || 15))),
    teacherNote: record.teacherNote ? record.teacherNote.trim().slice(0, 1000) : undefined,
    items: safeItems,
    status: record.status === 'published' ? 'published' : 'draft',
    createdByName: record.createdByName ? record.createdByName.trim().slice(0, 120) : undefined,
    updatedBy: effectiveUid,
  });

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...normalized,
        createdBy: effectiveUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        className: normalized.className,
        subjectName: normalized.subjectName,
        unitId: normalized.unitId,
        unitTitle: normalized.unitTitle,
        lessonTitleEn: normalized.lessonTitleEn,
        lessonTitleKn: normalized.lessonTitleKn,
        sessionNumber: normalized.sessionNumber,
        sessionId: normalized.sessionId,
        sessionTitle: normalized.sessionTitle,
        fiveEStage: normalized.fiveEStage,
        activityType: normalized.activityType,
        title: normalized.title,
        titleKn: normalized.titleKn,
        instructions: normalized.instructions,
        instructionsKn: normalized.instructionsKn,
        difficulty: normalized.difficulty,
        assignedDate: normalized.assignedDate,
        dueDate: normalized.dueDate,
        estimatedMinutes: normalized.estimatedMinutes,
        teacherNote: normalized.teacherNote,
        items: normalized.items,
        status: normalized.status,
        createdByName: normalized.createdByName,
        updatedBy: effectiveUid,
        updatedAt: serverTimestamp(),
      });
    }
    invalidateReadCache('teacherActivities');
    return {
      ...(normalized as TeacherActivityRecord),
      createdBy: existing.exists()
        ? (existing.data().createdBy as string) || effectiveUid
        : effectiveUid,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function setTeacherActivityStatus(
  activityId: string,
  status: 'draft' | 'published',
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  const effectiveUid = resolveUid(uid);
  const path = `${TEACHER_ACTIVITIES_COLLECTION}/${activityId}`;
  try {
    await updateDoc(doc(firestore, TEACHER_ACTIVITIES_COLLECTION, activityId), {
      status,
      updatedBy: effectiveUid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('teacherActivities');
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteTeacherActivity(activityId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${TEACHER_ACTIVITIES_COLLECTION}/${activityId}`;
  try {
    await deleteDoc(doc(firestore, TEACHER_ACTIVITIES_COLLECTION, activityId));
    invalidateReadCache('teacherActivities');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function buildHomeworkSubmissionId(
  studentProfileId: string,
  activityId: string
): string {
  return `${sanitizeId(studentProfileId)}__${sanitizeId(activityId)}`;
}

export async function getStudentHomeworkSubmission(
  studentProfileId: string,
  activityId: string
): Promise<HomeworkSubmissionRecord | null> {
  if (!isFirebaseConfigured || !db || !studentProfileId || !activityId) return null;
  const subId = buildHomeworkSubmissionId(studentProfileId, activityId);
  const path = `${HOMEWORK_SUBMISSIONS_COLLECTION}/${subId}`;
  try {
    const snap = await getDoc(doc(db, HOMEWORK_SUBMISSIONS_COLLECTION, subId));
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...(snap.data() as Omit<HomeworkSubmissionRecord, 'id'>),
    };
  } catch (err) {
    // Gracefully return null if student profile is not yet persisted or doc doesn't exist
    const code = (err as { code?: string })?.code || '';
    if (code === 'permission-denied' || code === 'not-found') return null;
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function submitHomeworkSubmission(
  input: Omit<HomeworkSubmissionRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<HomeworkSubmissionRecord> {
  const firestore = ensureDb();
  const studentProfileId = sanitizeId(input.studentProfileId);
  const activityId = sanitizeId(input.activityId);
  const subId = buildHomeworkSubmissionId(studentProfileId, activityId);
  const ref = doc(firestore, HOMEWORK_SUBMISSIONS_COLLECTION, subId);
  const path = `${HOMEWORK_SUBMISSIONS_COLLECTION}/${subId}`;

  const safeAnswers: Record<string, string> = {};
  for (const [k, v] of Object.entries(input.answers || {}).slice(0, 40)) {
    if (typeof v === 'string') {
      safeAnswers[k.slice(0, 80)] = v.trim().slice(0, 600);
    }
  }
  const safeCompletedIds = Array.from(
    new Set((input.completedItemIds || []).map((id) => String(id).slice(0, 80)).filter(Boolean))
  ).slice(0, 30);

  const normalized = stripUndefinedDeep({
    id: subId,
    schoolId: input.schoolId ? sanitizeId(input.schoolId) : undefined,
    activityId,
    classId: sanitizeId(input.classId),
    subjectId: sanitizeId(input.subjectId),
    lessonId: sanitizeId(input.lessonId),
    assignedDate: input.assignedDate ? input.assignedDate.trim().slice(0, 20) : undefined,
    studentProfileId,
    studentName: (input.studentName || 'Student').trim().slice(0, 120),
    rollNumber: input.rollNumber ? input.rollNumber.trim().slice(0, 40) : undefined,
    section: input.section ? input.section.trim().slice(0, 24) : undefined,
    answers: safeAnswers,
    completedItemIds: safeCompletedIds,
    studentNote: input.studentNote ? input.studentNote.trim().slice(0, 1200) : undefined,
    correctCount: Math.max(0, Math.min(40, Math.round(Number(input.correctCount) || 0))),
    gradableCount: Math.max(0, Math.min(40, Math.round(Number(input.gradableCount) || 0))),
    scorePercent: Math.max(0, Math.min(100, Math.round(Number(input.scorePercent) || 0))),
    status: 'submitted' as const,
    submittedAt: (input.submittedAt || new Date().toISOString()).slice(0, 40),
  });

  try {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...normalized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        studentName: normalized.studentName,
        rollNumber: normalized.rollNumber,
        section: normalized.section,
        assignedDate: normalized.assignedDate,
        answers: normalized.answers,
        completedItemIds: normalized.completedItemIds,
        studentNote: normalized.studentNote,
        correctCount: normalized.correctCount,
        gradableCount: normalized.gradableCount,
        scorePercent: normalized.scorePercent,
        status: 'submitted',
        submittedAt: normalized.submittedAt,
        updatedAt: serverTimestamp(),
      });
    }
    invalidateReadCache('homeworkSubmissions');
    return normalized as HomeworkSubmissionRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listHomeworkSubmissionsForTeacher(
  filter?: { activityId?: string; classId?: string; assignedDate?: string }
): Promise<HomeworkSubmissionRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  try {
    const q = filter?.activityId
      ? query(
          collection(firestore, HOMEWORK_SUBMISSIONS_COLLECTION),
          where('activityId', '==', sanitizeId(filter.activityId)),
          limit(300)
        )
      : filter?.classId
        ? query(
            collection(firestore, HOMEWORK_SUBMISSIONS_COLLECTION),
            where('classId', '==', sanitizeId(filter.classId)),
            limit(400)
          )
        : query(collection(firestore, HOMEWORK_SUBMISSIONS_COLLECTION), limit(400));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({
        id: d.id,
        ...(d.data() as Omit<HomeworkSubmissionRecord, 'id'>),
      }))
      .filter((r) => !filter?.assignedDate || r.assignedDate === filter.assignedDate)
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, HOMEWORK_SUBMISSIONS_COLLECTION);
  }
}
