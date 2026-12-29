import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import type {
  Class1QBQuestion,
  QBQuestionCategory,
  QBQuestionType,
} from '../data/twoLittleHandsQuestionBankData';

const COLLECTION = 'customQuestionBank';

export type QuestionBankRecordKind = 'custom' | 'override' | 'tombstone';

export interface QuestionBankOverlayRecord {
  id: string;
  schoolId: string;
  lessonId: string;
  questionId: string;
  recordKind: QuestionBankRecordKind;
  classNumber: number;
  subject: string;
  textbook?: string;
  unit?: string;
  chapter: string;
  sceneId: string;
  sessionNumber: number;
  sessionTitle?: string;
  category: QBQuestionCategory;
  questionType: QBQuestionType;
  questionText: string;
  options?: string[];
  correctAnswer: string;
  markingScheme?: string;
  teacherGuidance?: string;
  marks: 0 | 1 | 2;
  textbookPage: string;
  createdBy: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

function sanitizeIdPart(raw: string): string {
  const clean = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return clean.slice(0, 40) || 'default';
}

export function buildQuestionBankDocId(
  scopeId: string,
  lessonId: string,
  questionId: string
): string {
  const full = `${sanitizeIdPart(scopeId)}__${sanitizeIdPart(lessonId)}__${sanitizeIdPart(questionId)}`;
  return full.slice(0, 128);
}

export function resolveQuestionBankScopeId(params: {
  schoolId?: string;
  userId?: string;
  isSuperAdmin?: boolean;
}): string {
  if (params.schoolId && params.schoolId.trim()) {
    return sanitizeIdPart(params.schoolId);
  }
  if (params.userId && params.userId.trim()) {
    return `teacher_${sanitizeIdPart(params.userId)}`;
  }
  if (params.isSuperAdmin) {
    return 'global_admin';
  }
  return 'local_school';
}

function localCacheKey(scopeId: string, lessonId: string): string {
  return `smartlearn_qb_overlay_${sanitizeIdPart(scopeId)}_${sanitizeIdPart(lessonId)}`;
}

function readLocalOverlays(scopeId: string, lessonId: string): QuestionBankOverlayRecord[] {
  try {
    const raw = window.localStorage.getItem(localCacheKey(scopeId, lessonId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuestionBankOverlayRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalOverlays(
  scopeId: string,
  lessonId: string,
  records: QuestionBankOverlayRecord[]
): void {
  try {
    window.localStorage.setItem(localCacheKey(scopeId, lessonId), JSON.stringify(records));
  } catch {
    // Ignore storage quota issues
  }
}

function canUseFirestore(): boolean {
  return Boolean(isFirebaseConfigured && db && auth?.currentUser?.uid);
}

function toIso(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * Loads ONLY school-scoped custom/edited/deleted overlay records for a lesson.
 * Never seeds or writes duplicate documents on tab open.
 */
export async function loadQuestionBankOverlays(params: {
  scopeId: string;
  lessonId: string;
}): Promise<{ records: QuestionBankOverlayRecord[]; source: 'firestore' | 'local' }> {
  const { scopeId, lessonId } = params;
  const cleanScope = sanitizeIdPart(scopeId);
  const cleanLesson = sanitizeIdPart(lessonId);

  if (!canUseFirestore() || !db) {
    return { records: readLocalOverlays(cleanScope, cleanLesson), source: 'local' };
  }

  try {
    const q = query(
      collection(db, COLLECTION),
      where('schoolId', '==', cleanScope),
      where('lessonId', '==', cleanLesson)
    );
    const snap = await getDocs(q);
    const records: QuestionBankOverlayRecord[] = snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        id: String(data.id || d.id),
        schoolId: String(data.schoolId || cleanScope),
        lessonId: String(data.lessonId || cleanLesson),
        questionId: String(data.questionId || ''),
        recordKind: (data.recordKind as QuestionBankRecordKind) || 'custom',
        classNumber: Number(data.classNumber || 1),
        subject: String(data.subject || 'English'),
        textbook: data.textbook ? String(data.textbook) : undefined,
        unit: data.unit ? String(data.unit) : undefined,
        chapter: String(data.chapter || ''),
        sceneId: String(data.sceneId || 'tlh-s1'),
        sessionNumber: Number(data.sessionNumber || 1),
        sessionTitle: data.sessionTitle ? String(data.sessionTitle) : undefined,
        category: (data.category as QBQuestionCategory) || 'one_mark',
        questionType: (data.questionType as QBQuestionType) || 'mcq',
        questionText: String(data.questionText || ''),
        options: Array.isArray(data.options)
          ? data.options.map((x) => String(x)).filter(Boolean)
          : undefined,
        correctAnswer: String(data.correctAnswer || ''),
        markingScheme: data.markingScheme ? String(data.markingScheme) : undefined,
        teacherGuidance: data.teacherGuidance ? String(data.teacherGuidance) : undefined,
        marks: (Number(data.marks) === 2 ? 2 : Number(data.marks) === 1 ? 1 : 0) as 0 | 1 | 2,
        textbookPage: String(data.textbookPage || '1'),
        createdBy: String(data.createdBy || ''),
        updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
    writeLocalOverlays(cleanScope, cleanLesson, records);
    return { records, source: 'firestore' };
  } catch (err) {
    console.warn('Question bank Firestore read fallback to local cache:', err);
    return { records: readLocalOverlays(cleanScope, cleanLesson), source: 'local' };
  }
}

export async function saveQuestionBankOverlay(params: {
  scopeId: string;
  lessonId: string;
  question: Class1QBQuestion;
  recordKind: QuestionBankRecordKind;
  existingRecord?: QuestionBankOverlayRecord;
}): Promise<{ record: QuestionBankOverlayRecord; savedTo: 'firestore' | 'local' }> {
  const { scopeId, lessonId, question, recordKind, existingRecord } = params;
  const cleanScope = sanitizeIdPart(scopeId);
  const cleanLesson = sanitizeIdPart(lessonId);
  const cleanQuestionId = sanitizeIdPart(question.id);
  const docId = buildQuestionBankDocId(cleanScope, cleanLesson, cleanQuestionId);
  const uid = auth?.currentUser?.uid || existingRecord?.createdBy || 'local_teacher';
  const nowIso = new Date().toISOString();

  const localRecord: QuestionBankOverlayRecord = {
    id: docId,
    schoolId: cleanScope,
    lessonId: cleanLesson,
    questionId: cleanQuestionId,
    recordKind,
    classNumber: question.classNumber,
    subject: question.subject,
    textbook: question.textbook,
    unit: question.unit,
    chapter: question.chapter,
    sceneId: question.sceneId,
    sessionNumber: question.sessionNumber,
    sessionTitle: question.sessionTitle,
    category: question.category,
    questionType: question.questionType,
    questionText: question.questionText.trim().slice(0, 1200),
    options: question.options?.map((o) => o.trim()).filter(Boolean).slice(0, 8),
    correctAnswer: question.correctAnswer.trim().slice(0, 800),
    markingScheme: question.markingScheme?.trim().slice(0, 400) || undefined,
    teacherGuidance: question.teacherGuidance?.trim().slice(0, 400) || undefined,
    marks: question.marks,
    textbookPage: question.textbookPage.trim().slice(0, 40) || '1',
    createdBy: existingRecord?.createdBy || uid,
    updatedBy: uid,
    createdAt: existingRecord?.createdAt || nowIso,
    updatedAt: nowIso,
  };

  // Always update local cache immediately for snappy UI
  const currentLocal = readLocalOverlays(cleanScope, cleanLesson).filter((r) => r.id !== docId);
  writeLocalOverlays(cleanScope, cleanLesson, [...currentLocal, localRecord]);

  if (!canUseFirestore() || !db) {
    return { record: localRecord, savedTo: 'local' };
  }

  try {
    const payload: Record<string, unknown> = {
      id: docId,
      schoolId: cleanScope,
      lessonId: cleanLesson,
      questionId: cleanQuestionId,
      recordKind,
      classNumber: localRecord.classNumber,
      subject: localRecord.subject,
      chapter: localRecord.chapter,
      sceneId: localRecord.sceneId,
      sessionNumber: localRecord.sessionNumber,
      category: localRecord.category,
      questionType: localRecord.questionType,
      questionText: localRecord.questionText,
      correctAnswer: localRecord.correctAnswer,
      marks: localRecord.marks,
      textbookPage: localRecord.textbookPage,
      createdBy: localRecord.createdBy,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };
    if (localRecord.textbook) payload.textbook = localRecord.textbook;
    if (localRecord.unit) payload.unit = localRecord.unit;
    if (localRecord.sessionTitle) payload.sessionTitle = localRecord.sessionTitle;
    if (localRecord.options && localRecord.options.length > 0) payload.options = localRecord.options;
    if (localRecord.markingScheme) payload.markingScheme = localRecord.markingScheme;
    if (localRecord.teacherGuidance) payload.teacherGuidance = localRecord.teacherGuidance;

    if (!existingRecord) {
      payload.createdAt = serverTimestamp();
      await setDoc(doc(db, COLLECTION, docId), payload);
    } else {
      const { updateDoc, deleteField } = await import('firebase/firestore');
      const updatePayload: Record<string, unknown> = {
        recordKind,
        sceneId: localRecord.sceneId,
        sessionNumber: localRecord.sessionNumber,
        category: localRecord.category,
        questionType: localRecord.questionType,
        questionText: localRecord.questionText,
        correctAnswer: localRecord.correctAnswer,
        marks: localRecord.marks,
        textbookPage: localRecord.textbookPage,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      };
      updatePayload.sessionTitle = localRecord.sessionTitle ? localRecord.sessionTitle : deleteField();
      updatePayload.options =
        localRecord.options && localRecord.options.length > 0 ? localRecord.options : deleteField();
      updatePayload.markingScheme = localRecord.markingScheme ? localRecord.markingScheme : deleteField();
      updatePayload.teacherGuidance = localRecord.teacherGuidance ? localRecord.teacherGuidance : deleteField();
      await updateDoc(doc(db, COLLECTION, docId), updatePayload);
    }
    return { record: localRecord, savedTo: 'firestore' };
  } catch (err) {
    console.warn('Question bank Firestore save fallback to local cache:', err);
    return { record: localRecord, savedTo: 'local' };
  }
}

export async function deleteCustomQuestionOverlay(params: {
  scopeId: string;
  lessonId: string;
  questionId: string;
}): Promise<void> {
  const cleanScope = sanitizeIdPart(params.scopeId);
  const cleanLesson = sanitizeIdPart(params.lessonId);
  const cleanQuestionId = sanitizeIdPart(params.questionId);
  const docId = buildQuestionBankDocId(cleanScope, cleanLesson, cleanQuestionId);

  const nextLocal = readLocalOverlays(cleanScope, cleanLesson).filter((r) => r.id !== docId);
  writeLocalOverlays(cleanScope, cleanLesson, nextLocal);

  if (!canUseFirestore() || !db) return;
  try {
    await deleteDoc(doc(db, COLLECTION, docId));
  } catch (err) {
    console.warn('Question bank Firestore delete failed:', err);
  }
}

export function mergeBaseWithOverlays(
  baseQuestions: Class1QBQuestion[],
  overlays: QuestionBankOverlayRecord[]
): Class1QBQuestion[] {
  const overlayByQid = new Map<string, QuestionBankOverlayRecord>();
  overlays.forEach((o) => overlayByQid.set(o.questionId, o));

  const merged: Class1QBQuestion[] = [];
  const usedIds = new Set<string>();

  for (const bq of baseQuestions) {
    const cleanId = sanitizeIdPart(bq.id);
    const ov = overlayByQid.get(cleanId) || overlayByQid.get(bq.id);
    if (ov) {
      usedIds.add(ov.questionId);
      if (ov.recordKind === 'tombstone') continue;
      merged.push({
        ...bq,
        sceneId: ov.sceneId,
        sessionNumber: ov.sessionNumber,
        sessionTitle: ov.sessionTitle || bq.sessionTitle,
        category: ov.category,
        questionType: ov.questionType,
        questionText: ov.questionText,
        options: ov.options,
        correctAnswer: ov.correctAnswer,
        markingScheme: ov.markingScheme,
        teacherGuidance: ov.teacherGuidance,
        marks: ov.marks,
        textbookPage: ov.textbookPage,
        isModified: true,
        updatedAt: ov.updatedAt,
      });
    } else {
      merged.push(bq);
    }
  }

  for (const ov of overlays) {
    if (usedIds.has(ov.questionId)) continue;
    if (ov.recordKind === 'tombstone') continue;
    merged.push({
      id: ov.questionId,
      classNumber: ov.classNumber,
      subject: ov.subject,
      textbook: ov.textbook || 'Mridang',
      unit: ov.unit || 'My Family and Me',
      chapter: ov.chapter,
      sceneId: ov.sceneId,
      sessionNumber: ov.sessionNumber,
      sessionTitle: ov.sessionTitle || `Session ${ov.sessionNumber}`,
      category: ov.category,
      questionType: ov.questionType,
      questionText: ov.questionText,
      options: ov.options,
      correctAnswer: ov.correctAnswer,
      markingScheme: ov.markingScheme,
      teacherGuidance: ov.teacherGuidance,
      marks: ov.marks,
      textbookPage: ov.textbookPage,
      isCustom: true,
      createdAt: ov.createdAt,
      updatedAt: ov.updatedAt,
    });
  }

  return merged;
}
