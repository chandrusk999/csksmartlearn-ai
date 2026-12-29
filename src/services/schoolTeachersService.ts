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
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type { SchoolTeacherProfile } from '../types/models';
import { normalizeUdiseCode } from '../utils/schoolSubscription';
import { normalizeClassKey, normalizeSubjectKey } from '../utils/teacherScope';

export const SCHOOL_TEACHERS_COLLECTION = 'schoolTeachers';

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  return db;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates a high-entropy Teacher Access Code (TR-XXXX-XXXX-XXXX) and its
 * deterministic Firestore doc ID (tr-sl-xxxx-xxxx-xxxx, >= 18 chars).
 */
export function generateTeacherAccessCode(): { teacherCode: string; teacherKeyId: string } {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  const p1 = chars.slice(0, 4).join('');
  const p2 = chars.slice(4, 8).join('');
  const p3 = chars.slice(8, 12).join('');
  const teacherCode = `TR-${p1}-${p2}-${p3}`;
  const teacherKeyId = teacherCodeToKeyId(teacherCode);
  return { teacherCode, teacherKeyId };
}

export function teacherCodeToKeyId(rawCode: string): string {
  const cleaned = (rawCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (cleaned.startsWith('TR')) {
    const body = cleaned.slice(2);
    if (body.length < 12) return '';
    return `tr-sl-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`.toLowerCase();
  }
  const body = cleaned.startsWith('TCH') ? cleaned.slice(3) : cleaned;
  if (body.length < 12) {
    return '';
  }
  return `tch-sl-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`.toLowerCase();
}

export async function getSchoolTeacherByKeyId(
  teacherKeyId: string
): Promise<SchoolTeacherProfile | null> {
  if (!isFirebaseConfigured || !db || !teacherKeyId || teacherKeyId.length < 18) {
    return null;
  }
  try {
    const snap = await getDoc(doc(db, SCHOOL_TEACHERS_COLLECTION, teacherKeyId));
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...(snap.data() as Omit<SchoolTeacherProfile, 'id'>),
    };
  } catch {
    return null;
  }
}

export async function getSchoolTeacherByCode(
  teacherCode: string
): Promise<SchoolTeacherProfile | null> {
  const keyId = teacherCodeToKeyId(teacherCode);
  if (!keyId) return null;
  return getSchoolTeacherByKeyId(keyId);
}

export async function listSchoolTeachersForSchool(
  schoolId: string
): Promise<SchoolTeacherProfile[]> {
  if (!isFirebaseConfigured || !db || !schoolId) return [];
  const path = SCHOOL_TEACHERS_COLLECTION;
  try {
    const q = query(
      collection(db, path),
      where('schoolId', '==', schoolId),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolTeacherProfile, 'id'>) }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllSchoolTeachers(): Promise<SchoolTeacherProfile[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = SCHOOL_TEACHERS_COLLECTION;
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SchoolTeacherProfile, 'id'>) }))
      .sort((a, b) => a.schoolName.localeCompare(b.schoolName) || a.displayName.localeCompare(b.displayName));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSchoolTeacher(params: {
  displayName: string;
  email?: string;
  whatsappNumber?: string;
  schoolId: string;
  schoolName: string;
  udiseCode?: string;
  assignedClassIds: string[];
  assignedSubjectKeys: string[];
  assignedClassSubjectPairs?: string[];
  createdBy: string;
}): Promise<SchoolTeacherProfile> {
  const firestore = ensureDb();
  const cleanName = params.displayName.trim().slice(0, 120);
  if (cleanName.length < 2) {
    throw new Error('Teacher name must be at least 2 characters.');
  }
  const cleanPairs = Array.from(
    new Set(
      (params.assignedClassSubjectPairs || [])
        .map((p) => p.trim().toLowerCase())
        .filter((p) => p.includes(':'))
    )
  )
    .sort()
    .slice(0, 80);

  const pairClasses = cleanPairs.map((p) => normalizeClassKey(p.split(':')[0])).filter(Boolean);
  const pairSubjects = cleanPairs.map((p) => normalizeSubjectKey(p.split(':')[1])).filter(Boolean);

  const cleanClasses = Array.from(
    new Set([
      ...params.assignedClassIds.map((c) => normalizeClassKey(c)).filter(Boolean),
      ...pairClasses,
    ])
  ).slice(0, 12);
  const cleanSubjects = Array.from(
    new Set([
      ...params.assignedSubjectKeys.map((s) => normalizeSubjectKey(s)).filter(Boolean),
      ...pairSubjects,
    ])
  ).slice(0, 20);
  if (cleanClasses.length === 0) {
    throw new Error('Please assign at least one class to this teacher.');
  }
  if (cleanSubjects.length === 0) {
    throw new Error('Please assign at least one subject to this teacher.');
  }

  const { teacherCode, teacherKeyId } = generateTeacherAccessCode();
  const cleanEmail = (params.email || '').trim().toLowerCase().slice(0, 254);
  const cleanWa = (params.whatsappNumber || '').replace(/[^\d+]/g, '').slice(0, 20);
  const cleanUdise = normalizeUdiseCode(params.udiseCode);

  const payload: Record<string, unknown> = {
    teacherKeyId,
    teacherCode,
    displayName: cleanName,
    schoolId: params.schoolId.trim().slice(0, 80),
    schoolName: params.schoolName.trim().slice(0, 160),
    assignedClassIds: cleanClasses,
    assignedSubjectKeys: cleanSubjects,
    status: 'active',
    createdBy: params.createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (cleanPairs.length > 0) payload.assignedClassSubjectPairs = cleanPairs;
  if (cleanEmail) payload.email = cleanEmail;
  if (cleanWa) payload.whatsappNumber = cleanWa;
  if (cleanUdise) payload.udiseCode = cleanUdise;

  const path = `${SCHOOL_TEACHERS_COLLECTION}/${teacherKeyId}`;
  try {
    await setDoc(doc(firestore, SCHOOL_TEACHERS_COLLECTION, teacherKeyId), payload);
    return {
      id: teacherKeyId,
      teacherKeyId,
      teacherCode,
      displayName: cleanName,
      email: cleanEmail || undefined,
      whatsappNumber: cleanWa || undefined,
      schoolId: params.schoolId.trim().slice(0, 80),
      schoolName: params.schoolName.trim().slice(0, 160),
      udiseCode: cleanUdise || undefined,
      assignedClassIds: cleanClasses,
      assignedSubjectKeys: cleanSubjects,
      assignedClassSubjectPairs: cleanPairs.length > 0 ? cleanPairs : undefined,
      status: 'active',
      createdBy: params.createdBy,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSchoolTeacher(
  teacherKeyId: string,
  patch: {
    displayName?: string;
    email?: string;
    whatsappNumber?: string;
    assignedClassIds?: string[];
    assignedSubjectKeys?: string[];
    assignedClassSubjectPairs?: string[];
    status?: 'active' | 'suspended';
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${SCHOOL_TEACHERS_COLLECTION}/${teacherKeyId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.displayName !== undefined) {
    payload.displayName = patch.displayName.trim().slice(0, 120);
  }
  if (patch.email !== undefined) {
    payload.email = patch.email.trim().toLowerCase().slice(0, 254);
  }
  if (patch.whatsappNumber !== undefined) {
    payload.whatsappNumber = patch.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 20);
  }
  if (patch.assignedClassIds !== undefined) {
    payload.assignedClassIds = Array.from(
      new Set(patch.assignedClassIds.map((c) => normalizeClassKey(c)).filter(Boolean))
    ).slice(0, 12);
  }
  if (patch.assignedSubjectKeys !== undefined) {
    payload.assignedSubjectKeys = Array.from(
      new Set(patch.assignedSubjectKeys.map((s) => normalizeSubjectKey(s)).filter(Boolean))
    ).slice(0, 20);
  }
  if (patch.assignedClassSubjectPairs !== undefined) {
    payload.assignedClassSubjectPairs = Array.from(
      new Set(
        patch.assignedClassSubjectPairs
          .map((p) => p.trim().toLowerCase())
          .filter((p) => p.includes(':'))
      )
    )
      .sort()
      .slice(0, 80);
  }
  if (patch.status !== undefined) {
    payload.status = patch.status;
  }
  try {
    await updateDoc(doc(firestore, SCHOOL_TEACHERS_COLLECTION, teacherKeyId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSchoolTeacher(teacherKeyId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${SCHOOL_TEACHERS_COLLECTION}/${teacherKeyId}`;
  try {
    await deleteDoc(doc(firestore, SCHOOL_TEACHERS_COLLECTION, teacherKeyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setAllSchoolTeachersStatus(
  schoolId: string,
  status: 'active' | 'suspended'
): Promise<number> {
  if (!isFirebaseConfigured || !db || !schoolId) return 0;
  const rows = await listSchoolTeachersForSchool(schoolId).catch(() => [] as SchoolTeacherProfile[]);
  if (rows.length === 0) return 0;
  const batch = writeBatch(db);
  for (const row of rows) {
    if (row.status !== status) {
      batch.update(doc(db, SCHOOL_TEACHERS_COLLECTION, row.id), {
        status,
        updatedAt: serverTimestamp(),
      });
    }
  }
  await batch.commit();
  return rows.length;
}
