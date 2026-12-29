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
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type { LanguageMode } from '../types/models';
import type {
  CurriculumAnalysisRecord,
  LearningStageId,
  LessonLearningPackage,
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentProfileStatus,
  StudentPromotionEntry,
  StudentUnitTestAttemptRecord,
  StudentVoicePreferences,
  WritingPracticeProgress,
} from '../types/step4';
import { COLLECTIONS, sanitizeId } from './database';
import {
  LEGACY_STAGE_FIRST_ATTEMPTS_KEY,
  STAGE_FIRST_ATTEMPTS_KEY,
} from '../utils/firstAttemptScoring';
import { cachedRead, invalidateReadCache, READ_CACHE_TTL } from './firestoreReadCache';
import { schoolNameToId } from '../utils/studentAccess';

export const STEP4_COLLECTIONS = {
  curriculumAnalyses: 'curriculumAnalyses',
  lessonLearningContent: 'lessonLearningContent',
  studentProfiles: COLLECTIONS.studentProfiles,
  studentLearningProgress: 'studentLearningProgress',
  studentUnitTestAttempts: 'studentUnitTestAttempts',
} as const;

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

/**
 * Firestore forbids any map field name that begins AND ends with "__".
 * Migrates legacy `__stage_first_attempts__` entries to `stage_first_attempts_meta`
 * and drops any other reserved `__...__` keys before writes.
 */
function sanitizeSceneAttemptsForFirestore(
  sceneAttempts?: StudentLearningProgressRecord['sceneAttempts']
): StudentLearningProgressRecord['sceneAttempts'] {
  if (!sceneAttempts || typeof sceneAttempts !== 'object') return {};
  const out: StudentLearningProgressRecord['sceneAttempts'] = {};
  const legacyMeta = sceneAttempts[LEGACY_STAGE_FIRST_ATTEMPTS_KEY];
  const currentMeta = sceneAttempts[STAGE_FIRST_ATTEMPTS_KEY];

  for (const [k, v] of Object.entries(sceneAttempts)) {
    if (k.startsWith('__') && k.endsWith('__')) continue;
    out[k] = v;
  }

  if (legacyMeta || currentMeta) {
    out[STAGE_FIRST_ATTEMPTS_KEY] = {
      ...(legacyMeta || currentMeta),
      ...(currentMeta || {}),
      sceneId: STAGE_FIRST_ATTEMPTS_KEY,
      vocabFirstAttempts: {
        ...(legacyMeta?.vocabFirstAttempts || {}),
        ...(currentMeta?.vocabFirstAttempts || {}),
      },
      grammarFirstAttempts: {
        ...(legacyMeta?.grammarFirstAttempts || {}),
        ...(currentMeta?.grammarFirstAttempts || {}),
      },
    };
  }
  return out;
}

// =============================================================================
// CRYPTOGRAPHIC STUDENT RESUME CODE & DETERMINISTIC ISOLATED KEYS
// =============================================================================

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateStudentResumeCode(): { resumeCode: string; resumeKeyId: string } {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]);
  const p1 = chars.slice(0, 4).join('');
  const p2 = chars.slice(4, 8).join('');
  const p3 = chars.slice(8, 12).join('');
  const resumeCode = `SL-${p1}-${p2}-${p3}`;
  const resumeKeyId = resumeCodeToKeyId(resumeCode);
  return { resumeCode, resumeKeyId };
}

export function resumeCodeToKeyId(rawCode: string): string {
  const cleaned = rawCode
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const body = cleaned.startsWith('SL') ? cleaned.slice(2) : cleaned;
  if (body.length < 12) {
    return '';
  }
  const normalized = `stu-sl-${body.slice(0, 4)}-${body.slice(4, 8)}-${body.slice(8, 12)}`.toLowerCase();
  return normalized;
}

export function buildProgressDocId(studentProfileId: string, lessonId: string): string {
  return `${studentProfileId}__${lessonId}`;
}

export function buildUnitTestAttemptId(
  studentProfileId: string,
  lessonId: string,
  attemptNumber: number
): string {
  return `${studentProfileId}__${lessonId}__attempt-${attemptNumber}`;
}

// =============================================================================
// 1. CURRICULUM ANALYSES (TEACHER-ONLY)
// =============================================================================

export async function listCurriculumAnalyses(): Promise<CurriculumAnalysisRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = STEP4_COLLECTIONS.curriculumAnalyses;
  return cachedRead('curriculumAnalyses:all', READ_CACHE_TTL.documents, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(120)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<CurriculumAnalysisRecord, 'id'>) }))
        .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  });
}

function normalizeCurriculumMedium(raw?: string): 'English' | 'Kannada' | 'Bilingual' {
  const s = (raw || '').toLowerCase();
  if (s === 'english' || (s.includes('english') && !s.includes('kannada') && !s.includes('bi'))) {
    return 'English';
  }
  if (s === 'kannada' || (s.includes('kannada') && !s.includes('english') && !s.includes('bi'))) {
    return 'Kannada';
  }
  return 'Bilingual';
}

export async function saveCurriculumAnalysis(
  record: Omit<CurriculumAnalysisRecord, 'createdAt' | 'updatedAt'> & { isNew?: boolean },
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  const id = sanitizeId(record.id);
  const path = `${STEP4_COLLECTIONS.curriculumAnalyses}/${id}`;
  const effectiveUid = resolveUid(uid);
  const ref = doc(firestore, STEP4_COLLECTIONS.curriculumAnalyses, id);

  try {
    const existing = await getDoc(ref);
    const { isNew: _ignore, id: _omitId, ...rest } = record;
    const normalized = {
      ...rest,
      classId: sanitizeId(rest.classId),
      subjectId: sanitizeId(rest.subjectId),
      textbookId: sanitizeId(rest.textbookId),
      sourceDocumentId: sanitizeId(rest.sourceDocumentId),
      academicYearId: rest.academicYearId ? sanitizeId(rest.academicYearId) : undefined,
      sourceLbaDocumentId: rest.sourceLbaDocumentId ? sanitizeId(rest.sourceLbaDocumentId) : undefined,
      medium: normalizeCurriculumMedium(rest.medium),
      summaryMessage: (rest.summaryMessage || '').slice(0, 780) || undefined,
      lastError: (rest.lastError || '').slice(0, 1150) || undefined,
    };
    const cleaned = stripUndefinedDeep(normalized);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...cleaned,
        createdBy: effectiveUid,
        updatedBy: effectiveUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const updatePayload = stripUndefinedDeep({
        academicYearId: cleaned.academicYearId,
        sourceLbaDocumentId: cleaned.sourceLbaDocumentId,
        textbookPageRange: cleaned.textbookPageRange,
        lbaPageRange: cleaned.lbaPageRange,
        medium: cleaned.medium,
        status: cleaned.status,
        pedagogyProfile: cleaned.pedagogyProfile,
        identifiedUnits: cleaned.identifiedUnits,
        unreadablePages: cleaned.unreadablePages,
        lbaExtractedCount: cleaned.lbaExtractedCount,
        generatedLessonPackageIds: cleaned.generatedLessonPackageIds,
        summaryMessage: cleaned.summaryMessage,
        lastError: cleaned.lastError,
        updatedBy: effectiveUid,
        updatedAt: serverTimestamp(),
      });
      await updateDoc(ref, updatePayload);
    }
    invalidateReadCache('curriculumAnalyses');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// =============================================================================
// 2. LESSON LEARNING CONTENT PACKAGES
// =============================================================================

export async function getLessonLearningPackage(
  lessonId: string
): Promise<LessonLearningPackage | null> {
  if (!isFirebaseConfigured || !db) return null;
  const packageId = lessonId.startsWith('pkg-') ? lessonId : `pkg-${lessonId}`;
  const path = `${STEP4_COLLECTIONS.lessonLearningContent}/${packageId}`;
  try {
    const snap = await getDoc(doc(db, STEP4_COLLECTIONS.lessonLearningContent, packageId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<LessonLearningPackage, 'id'>) };
  } catch {
    return null;
  }
}

export async function listLessonLearningPackages(
  publishedOnly = false
): Promise<LessonLearningPackage[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = STEP4_COLLECTIONS.lessonLearningContent;
  return cachedRead(
    `lessonPackages:${publishedOnly ? 'published' : 'all'}`,
    READ_CACHE_TTL.documents,
    async () => {
      try {
        const q = publishedOnly
          ? query(collection(firestore, path), where('publicationStatus', '==', 'published'), limit(200))
          : query(collection(firestore, path), limit(200));
        const snap = await getDocs(q);
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<LessonLearningPackage, 'id'>) }))
          .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    }
  );
}

export async function saveLessonLearningPackage(
  pkg: Omit<LessonLearningPackage, 'createdAt' | 'updatedAt'>,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  const packageId = sanitizeId(pkg.id.startsWith('pkg-') ? pkg.id : `pkg-${pkg.lessonId}`);
  const path = `${STEP4_COLLECTIONS.lessonLearningContent}/${packageId}`;
  const effectiveUid = resolveUid(uid);
  const ref = doc(firestore, STEP4_COLLECTIONS.lessonLearningContent, packageId);

  // Enforce exact 30-mark Unit Test invariant before publishing
  if (pkg.publicationStatus === 'published') {
    const totalMarks = pkg.unitTest.questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
    if (totalMarks !== 30) {
      throw new Error(
        `Cannot publish lesson: Unit Test total marks must be exactly 30 (currently ${totalMarks}).`
      );
    }
  }

  try {
    const existing = await getDoc(ref);
    const { id: _omitId, ...rest } = pkg;
    const cleaned = stripUndefinedDeep(rest);
    if (!existing.exists()) {
      await setDoc(ref, {
        ...cleaned,
        createdBy: effectiveUid,
        updatedBy: effectiveUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...(cleaned.analysisId ? { analysisId: cleaned.analysisId } : {}),
        ...(cleaned.academicYearId ? { academicYearId: cleaned.academicYearId } : {}),
        ...(cleaned.sourceLbaDocumentId ? { sourceLbaDocumentId: cleaned.sourceLbaDocumentId } : {}),
        sourcePages: cleaned.sourcePages,
        titleEn: cleaned.titleEn,
        ...(cleaned.titleKn !== undefined ? { titleKn: cleaned.titleKn } : {}),
        pedagogyProfile: cleaned.pedagogyProfile,
        lessonFormat: cleaned.lessonFormat,
        languageMode: cleaned.languageMode,
        stageConfig: cleaned.stageConfig,
        scenes: cleaned.scenes,
        vocabulary: cleaned.vocabulary,
        grammarTopics: cleaned.grammarTopics,
        textbookExercises: cleaned.textbookExercises,
        interactiveGames: cleaned.interactiveGames,
        lbaItems: cleaned.lbaItems,
        unitTest: cleaned.unitTest,
        reviewStatus: cleaned.reviewStatus,
        approvalStatus: cleaned.approvalStatus,
        publicationStatus: cleaned.publicationStatus,
        ...(cleaned.unreadablePages ? { unreadablePages: cleaned.unreadablePages } : {}),
        ...(cleaned.teacherCorrections ? { teacherCorrections: cleaned.teacherCorrections } : {}),
        updatedBy: effectiveUid,
        updatedAt: serverTimestamp(),
      });
    }
    invalidateReadCache('lessonPackages');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteLessonLearningPackage(packageId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${STEP4_COLLECTIONS.lessonLearningContent}/${packageId}`;
  try {
    await deleteDoc(doc(firestore, STEP4_COLLECTIONS.lessonLearningContent, packageId));
    invalidateReadCache('lessonPackages');
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// =============================================================================
// 3. STUDENT IDENTITY PROFILES (ISOLATED CROSS-DEVICE RESUME + TEACHER ROSTER)
// =============================================================================

export async function createSelfRegisteredStudentProfile(
  _input: {
    displayName: string;
    classId: string;
    className: string;
    rollNumber: string;
    section: string;
    academicYearId?: string;
    preferredLanguage?: LanguageMode;
  }
): Promise<StudentIdentityProfile> {
  throw new Error(
    'Public student registration is disabled. Please ask your school teacher to create your profile and provide your Resume Code.'
  );
}

export async function createTeacherRosterStudent(
  input: {
    displayName: string;
    classId: string;
    className: string;
    rollNumber: string;
    section: string;
    whatsappNumber?: string;
    academicYearId?: string;
    schoolId?: string;
    schoolName?: string;
    preferredLanguage?: LanguageMode;
  },
  teacherUid: string
): Promise<StudentIdentityProfile> {
  const firestore = ensureDb();
  const { resumeCode, resumeKeyId } = generateStudentResumeCode();
  const nowIso = new Date().toISOString();
  const effectiveUid = resolveUid(teacherUid);
  const path = `${STEP4_COLLECTIONS.studentProfiles}/${resumeKeyId}`;
  const cleanSchoolName = (input.schoolName || '').trim().slice(0, 160);
  const cleanSchoolId = cleanSchoolName
    ? sanitizeId(input.schoolId || schoolNameToId(cleanSchoolName)).slice(0, 80)
    : input.schoolId
      ? sanitizeId(input.schoolId).slice(0, 80)
      : undefined;
  const cleanWhatsApp = (input.whatsappNumber || '').replace(/[^\d+]/g, '').slice(0, 24);

  const docData = stripUndefinedDeep({
    resumeCode,
    resumeKeyId,
    displayName: input.displayName.trim().slice(0, 120),
    classId: sanitizeId(input.classId),
    className: input.className.trim().slice(0, 80),
    schoolId: cleanSchoolId,
    schoolName: cleanSchoolName || undefined,
    academicYearId: input.academicYearId ? sanitizeId(input.academicYearId) : undefined,
    status: 'active' as StudentProfileStatus,
    disabledClassIds: [] as string[],
    promotionHistory: [] as StudentPromotionEntry[],
    rollNumber: input.rollNumber.trim().slice(0, 40),
    section: input.section.trim().toUpperCase().slice(0, 24),
    whatsappNumber: cleanWhatsApp || undefined,
    preferredLanguage: input.preferredLanguage || ('kn-en' as LanguageMode),
    enrolledLessonIds: [] as string[],
    rosterVerified: true,
    firstLoginAt: nowIso,
    lastActiveAt: nowIso,
    createdBy: effectiveUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(firestore, STEP4_COLLECTIONS.studentProfiles, resumeKeyId), docData);
    return {
      id: resumeKeyId,
      resumeCode,
      resumeKeyId,
      displayName: docData.displayName,
      classId: docData.classId,
      className: docData.className,
      schoolId: docData.schoolId,
      schoolName: docData.schoolName,
      academicYearId: docData.academicYearId,
      status: 'active',
      disabledClassIds: [],
      promotionHistory: [],
      rollNumber: docData.rollNumber,
      section: docData.section,
      whatsappNumber: docData.whatsappNumber,
      preferredLanguage: docData.preferredLanguage,
      enrolledLessonIds: [],
      rosterVerified: true,
      firstLoginAt: nowIso,
      lastActiveAt: nowIso,
      createdBy: effectiveUid,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateTeacherRosterStudent(
  studentId: string,
  patch: {
    displayName?: string;
    classId?: string;
    className?: string;
    rollNumber?: string;
    section?: string;
    whatsappNumber?: string;
    academicYearId?: string;
    schoolId?: string;
    schoolName?: string;
    preferredLanguage?: LanguageMode;
    status?: StudentProfileStatus;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${STEP4_COLLECTIONS.studentProfiles}/${studentId}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.displayName !== undefined) {
      payload.displayName = patch.displayName.trim().slice(0, 120);
    }
    if (patch.classId !== undefined) {
      payload.classId = sanitizeId(patch.classId);
    }
    if (patch.className !== undefined) {
      payload.className = patch.className.trim().slice(0, 80);
    }
    if (patch.rollNumber !== undefined) {
      payload.rollNumber = patch.rollNumber.trim().slice(0, 40);
    }
    if (patch.section !== undefined) {
      payload.section = patch.section.trim().toUpperCase().slice(0, 24);
    }
    if (patch.whatsappNumber !== undefined) {
      payload.whatsappNumber = patch.whatsappNumber.replace(/[^\d+]/g, '').slice(0, 24);
    }
    if (patch.academicYearId !== undefined) {
      payload.academicYearId = patch.academicYearId ? sanitizeId(patch.academicYearId) : '';
    }
    if (patch.schoolName !== undefined) {
      const cleanSchoolName = patch.schoolName.trim().slice(0, 160);
      payload.schoolName = cleanSchoolName;
      payload.schoolId = cleanSchoolName
        ? sanitizeId(patch.schoolId || schoolNameToId(cleanSchoolName)).slice(0, 80)
        : '';
    } else if (patch.schoolId !== undefined) {
      payload.schoolId = patch.schoolId ? sanitizeId(patch.schoolId).slice(0, 80) : '';
    }
    if (patch.preferredLanguage !== undefined) {
      payload.preferredLanguage = patch.preferredLanguage;
    }
    if (patch.status !== undefined) {
      payload.status = patch.status;
    }
    await updateDoc(doc(firestore, STEP4_COLLECTIONS.studentProfiles, studentId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteTeacherRosterStudent(
  studentId: string,
  options?: { deleteProgress?: boolean }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${STEP4_COLLECTIONS.studentProfiles}/${studentId}`;
  try {
    if (options?.deleteProgress) {
      const [progSnap, testSnap] = await Promise.all([
        getDocs(
          query(
            collection(firestore, STEP4_COLLECTIONS.studentLearningProgress),
            where('studentProfileId', '==', studentId),
            limit(200)
          )
        ),
        getDocs(
          query(
            collection(firestore, STEP4_COLLECTIONS.studentUnitTestAttempts),
            where('studentProfileId', '==', studentId),
            limit(200)
          )
        ),
      ]);
      const batch = writeBatch(firestore);
      progSnap.docs.forEach((d) => batch.delete(d.ref));
      testSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(firestore, STEP4_COLLECTIONS.studentProfiles, studentId));
      await batch.commit();
      return;
    }
    await deleteDoc(doc(firestore, STEP4_COLLECTIONS.studentProfiles, studentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function promoteStudentsToNextClass(
  studentsToPromote: StudentIdentityProfile[],
  target: { type: 'class'; classId: string; className: string } | { type: 'graduated' },
  newAcademicYearId: string,
  actor: { uid: string; displayName: string }
): Promise<number> {
  if (studentsToPromote.length === 0) return 0;
  const firestore = ensureDb();
  const nowIso = new Date().toISOString();
  const cleanYear = sanitizeId(newAcademicYearId || '').slice(0, 32);

  try {
    // Firestore writeBatch supports up to 500 writes; chunk safely at 200
    let updatedCount = 0;
    for (let i = 0; i < studentsToPromote.length; i += 200) {
      const chunk = studentsToPromote.slice(i, i + 200);
      const batch = writeBatch(firestore);
      for (const stu of chunk) {
        const oldClassId = sanitizeId(stu.classId);
        const existingDisabled = Array.isArray(stu.disabledClassIds) ? stu.disabledClassIds : [];
        const nextDisabled = Array.from(new Set([...existingDisabled, oldClassId]))
          .filter(Boolean)
          .slice(-12);

        const nextClassId =
          target.type === 'class' ? sanitizeId(target.classId) : oldClassId;
        const nextClassName =
          target.type === 'class'
            ? target.className.trim().slice(0, 80)
            : stu.className || oldClassId;
        const nextStatus: StudentProfileStatus =
          target.type === 'graduated' ? 'graduated' : 'active';

        const entry: StudentPromotionEntry = {
          eventType: target.type === 'graduated' ? 'graduated' : 'promoted',
          fromClassId: oldClassId,
          fromClassName: stu.className || oldClassId,
          toClassId: target.type === 'graduated' ? 'graduated' : nextClassId,
          toClassName: target.type === 'graduated' ? 'Graduated (Class 8 Completed)' : nextClassName,
          ...(stu.academicYearId ? { fromAcademicYearId: stu.academicYearId } : {}),
          ...(cleanYear || stu.academicYearId ? { toAcademicYearId: cleanYear || stu.academicYearId } : {}),
          promotedAt: nowIso,
          promotedBy: actor.uid,
          promotedByName: actor.displayName.slice(0, 120),
        };
        const existingHistory = Array.isArray(stu.promotionHistory) ? stu.promotionHistory : [];
        const nextHistory = [...existingHistory, entry].slice(-12);

        const payload: Record<string, unknown> = {
          classId: nextClassId,
          className: nextClassName,
          status: nextStatus,
          admissionStatus: 'continuous',
          tcNumber: '',
          tcDate: '',
          tcReason: '',
          leftAt: '',
          disabledClassIds: nextDisabled,
          promotionHistory: nextHistory,
          updatedAt: serverTimestamp(),
        };
        if (cleanYear) {
          payload.academicYearId = cleanYear;
        }
        batch.update(doc(firestore, STEP4_COLLECTIONS.studentProfiles, stu.id), payload);
        updatedCount += 1;
      }
      await batch.commit();
    }
    return updatedCount;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, STEP4_COLLECTIONS.studentProfiles);
  }
}

export async function markStudentsLeftWithTC(
  studentsToMark: StudentIdentityProfile[],
  tcDetails: {
    tcNumber?: string;
    tcDate?: string;
    tcReason?: string;
  },
  actor: { uid: string; displayName: string }
): Promise<number> {
  if (studentsToMark.length === 0) return 0;
  const firestore = ensureDb();
  const nowIso = new Date().toISOString();
  const cleanTcNumber = (tcDetails.tcNumber || '').trim().slice(0, 60);
  const cleanTcDate = (tcDetails.tcDate || nowIso.slice(0, 10)).trim().slice(0, 20);
  const cleanTcReason = (tcDetails.tcReason || '').trim().slice(0, 240);

  try {
    let updatedCount = 0;
    for (let i = 0; i < studentsToMark.length; i += 200) {
      const chunk = studentsToMark.slice(i, i + 200);
      const batch = writeBatch(firestore);
      for (const stu of chunk) {
        const currentClassId = sanitizeId(stu.classId);
        const existingDisabled = Array.isArray(stu.disabledClassIds) ? stu.disabledClassIds : [];
        const nextDisabled = Array.from(new Set([...existingDisabled, currentClassId]))
          .filter(Boolean)
          .slice(-12);

        const entry: StudentPromotionEntry = {
          eventType: 'left_with_tc',
          fromClassId: currentClassId,
          fromClassName: stu.className || currentClassId,
          toClassId: 'left_with_tc',
          toClassName: 'Left with TC',
          ...(stu.academicYearId ? { fromAcademicYearId: stu.academicYearId } : {}),
          ...(cleanTcNumber ? { tcNumber: cleanTcNumber } : {}),
          ...(cleanTcDate ? { tcDate: cleanTcDate } : {}),
          ...(cleanTcReason ? { tcReason: cleanTcReason } : {}),
          promotedAt: nowIso,
          promotedBy: actor.uid,
          promotedByName: actor.displayName.slice(0, 120),
        };
        const existingHistory = Array.isArray(stu.promotionHistory) ? stu.promotionHistory : [];
        const nextHistory = [...existingHistory, entry].slice(-12);

        batch.update(doc(firestore, STEP4_COLLECTIONS.studentProfiles, stu.id), {
          status: 'left_with_tc',
          admissionStatus: 'left_with_tc',
          tcNumber: cleanTcNumber,
          tcDate: cleanTcDate,
          tcReason: cleanTcReason,
          leftAt: nowIso,
          disabledClassIds: nextDisabled,
          promotionHistory: nextHistory,
          updatedAt: serverTimestamp(),
        });
        updatedCount += 1;
      }
      await batch.commit();
    }
    return updatedCount;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, STEP4_COLLECTIONS.studentProfiles);
  }
}

export async function readmitStudentWithContinuousAdmission(
  stu: StudentIdentityProfile,
  targetClass: { classId: string; className: string },
  academicYearId: string,
  actor: { uid: string; displayName: string }
): Promise<void> {
  const firestore = ensureDb();
  const nowIso = new Date().toISOString();
  const nextClassId = sanitizeId(targetClass.classId);
  const nextClassName = targetClass.className.trim().slice(0, 80);
  const cleanYear = sanitizeId(academicYearId || '').slice(0, 32);

  try {
    // Re-enable the target class if it was previously in disabledClassIds
    const existingDisabled = Array.isArray(stu.disabledClassIds) ? stu.disabledClassIds : [];
    const nextDisabled = existingDisabled.filter((cid) => sanitizeId(cid) !== nextClassId);

    const entry: StudentPromotionEntry = {
      eventType: 'readmitted',
      fromClassId: 'left_with_tc',
      fromClassName: 'Left with TC',
      toClassId: nextClassId,
      toClassName: `${nextClassName} (Re-Admitted)`,
      ...(stu.academicYearId ? { fromAcademicYearId: stu.academicYearId } : {}),
      ...(cleanYear || stu.academicYearId ? { toAcademicYearId: cleanYear || stu.academicYearId } : {}),
      promotedAt: nowIso,
      promotedBy: actor.uid,
      promotedByName: actor.displayName.slice(0, 120),
    };
    const existingHistory = Array.isArray(stu.promotionHistory) ? stu.promotionHistory : [];
    const nextHistory = [...existingHistory, entry].slice(-12);

    const payload: Record<string, unknown> = {
      classId: nextClassId,
      className: nextClassName,
      status: 'active',
      admissionStatus: 'continuous',
      tcNumber: '',
      tcDate: '',
      tcReason: '',
      leftAt: '',
      disabledClassIds: nextDisabled,
      promotionHistory: nextHistory,
      updatedAt: serverTimestamp(),
    };
    if (cleanYear) {
      payload.academicYearId = cleanYear;
    }

    await updateDoc(doc(firestore, STEP4_COLLECTIONS.studentProfiles, stu.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${STEP4_COLLECTIONS.studentProfiles}/${stu.id}`);
  }
}

export async function getStudentProfileByResumeCode(
  rawCode: string
): Promise<StudentIdentityProfile | null> {
  if (!isFirebaseConfigured || !db) return null;
  const keyId = resumeCodeToKeyId(rawCode);
  if (!keyId || keyId.length < 18) return null;
  try {
    const snap = await getDoc(doc(db, STEP4_COLLECTIONS.studentProfiles, keyId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<StudentIdentityProfile, 'id'>) };
  } catch {
    return null;
  }
}

export async function getStudentProfileByKeyId(
  resumeKeyId: string
): Promise<StudentIdentityProfile | null> {
  if (!isFirebaseConfigured || !db || resumeKeyId.length < 18) return null;
  try {
    const snap = await getDoc(doc(db, STEP4_COLLECTIONS.studentProfiles, resumeKeyId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<StudentIdentityProfile, 'id'>) };
  } catch {
    return null;
  }
}

export async function registerEnrolledLessonOnProfile(
  profile: StudentIdentityProfile,
  lessonId: string
): Promise<string[]> {
  const firestore = ensureDb();
  const existing = Array.isArray(profile.enrolledLessonIds) ? profile.enrolledLessonIds : [];
  const next = existing.includes(lessonId)
    ? existing
    : [...existing, lessonId].slice(0, 100);
  const nowIso = new Date().toISOString();
  await updateDoc(doc(firestore, STEP4_COLLECTIONS.studentProfiles, profile.resumeKeyId), {
    enrolledLessonIds: next,
    lastActiveAt: nowIso,
    updatedAt: serverTimestamp(),
  });
  return next;
}

export async function saveStudentVoicePreferences(
  profile: StudentIdentityProfile,
  voicePreferences: StudentVoicePreferences
): Promise<StudentVoicePreferences> {
  const cleaned = stripUndefinedDeep({
    ...voicePreferences,
    volume: Math.max(0.1, Math.min(1, Number(voicePreferences.volume) || 1)),
    updatedAt: new Date().toISOString(),
  });
  if (!isFirebaseConfigured || !db || !profile.resumeKeyId || profile.resumeKeyId.length < 18) {
    return cleaned;
  }
  const path = `${STEP4_COLLECTIONS.studentProfiles}/${profile.resumeKeyId}`;
  try {
    await updateDoc(doc(db, STEP4_COLLECTIONS.studentProfiles, profile.resumeKeyId), {
      voicePreferences: cleaned,
      lastActiveAt: cleaned.updatedAt,
      updatedAt: serverTimestamp(),
    });
    return cleaned;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveStudentWritingProgress(
  profile: StudentIdentityProfile,
  writingPracticeProgress: WritingPracticeProgress
): Promise<WritingPracticeProgress> {
  const cleaned = stripUndefinedDeep({
    ...writingPracticeProgress,
    updatedAt: new Date().toISOString(),
  });
  if (!isFirebaseConfigured || !db || !profile.resumeKeyId || profile.resumeKeyId.length < 18) {
    return cleaned;
  }
  const path = `${STEP4_COLLECTIONS.studentProfiles}/${profile.resumeKeyId}`;
  try {
    await updateDoc(doc(db, STEP4_COLLECTIONS.studentProfiles, profile.resumeKeyId), {
      writingPracticeProgress: cleaned,
      lastActiveAt: cleaned.updatedAt,
      updatedAt: serverTimestamp(),
    });
    return cleaned;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function listAllStudentProfilesForTeacher(teacherScope?: {
  role: string;
  uid: string;
  schoolId?: string;
}): Promise<StudentIdentityProfile[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = STEP4_COLLECTIONS.studentProfiles;
  try {
    if (teacherScope && teacherScope.role === 'teacher' && teacherScope.uid) {
      const queries = [
        getDocs(
          query(
            collection(db, path),
            where('createdBy', '==', teacherScope.uid),
            limit(300)
          )
        ),
      ];
      if (teacherScope.schoolId && teacherScope.schoolId.trim()) {
        queries.push(
          getDocs(
            query(
              collection(db, path),
              where('schoolId', '==', teacherScope.schoolId.trim()),
              limit(300)
            )
          )
        );
      }
      const snaps = await Promise.all(queries);
      const byId = new Map<string, StudentIdentityProfile>();
      for (const snap of snaps) {
        for (const d of snap.docs) {
          if (!byId.has(d.id)) {
            byId.set(d.id, { id: d.id, ...(d.data() as Omit<StudentIdentityProfile, 'id'>) });
          }
        }
      }
      return Array.from(byId.values()).sort((a, b) =>
        (b.lastActiveAt || '').localeCompare(a.lastActiveAt || '')
      );
    }

    const snap = await getDocs(query(collection(db, path), limit(500)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<StudentIdentityProfile, 'id'>) }))
      .sort((a, b) => (b.lastActiveAt || '').localeCompare(a.lastActiveAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// =============================================================================
// 4. PERMANENT STUDENT LEARNING PROGRESS (CHECKPOINTED & ISOLATED)
// =============================================================================

export function createInitialLessonProgress(
  student: StudentIdentityProfile,
  pkg: LessonLearningPackage
): Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'> {
  const nowIso = new Date().toISOString();
  return {
    id: buildProgressDocId(student.resumeKeyId, pkg.lessonId),
    studentProfileId: student.resumeKeyId,
    studentName: student.displayName,
    rollNumber: student.rollNumber || '',
    section: student.section || '',
    classId: pkg.classId,
    subjectId: pkg.subjectId,
    textbookId: pkg.textbookId,
    unitId: pkg.unitId,
    lessonId: pkg.lessonId,
    lessonTitle: pkg.titleEn,
    academicYearId: pkg.academicYearId || student.academicYearId,
    currentStage: 'scenes',
    currentSceneIndex: 0,
    currentLbaIndex: 0,
    completedSceneIds: [],
    sceneAttempts: {},
    poetIntroCompleted: false,
    vocabularyCompletedIds: [],
    vocabularyCompleted: pkg.vocabulary.length === 0,
    grammarCompletedIds: [],
    grammarCompleted:
      pkg.pedagogyProfile.pedagogyType !== 'language' || pkg.grammarTopics.length === 0,
    exerciseAnswers: {},
    exercisesCompleted: pkg.textbookExercises.length === 0,
    gamePlays: {},
    gamesCompleted: pkg.interactiveGames.length === 0,
    questionBankAttempts: {},
    questionBankCompleted: false,
    lbaAttempts: {},
    lbaCompleted: pkg.lbaItems.length === 0,
    unitTestUnlocked: false,
    unitTestSubmitted: false,
    overallPercent: 0,
    lastCompletedActivity: 'Started Lesson',
    lastActiveAt: nowIso,
  };
}

export function recomputeProgressCompletion(
  prog: Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'>,
  pkg: LessonLearningPackage
): Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'> {
  const scenesDone =
    pkg.scenes.length === 0 ||
    pkg.scenes.every((s) => prog.completedSceneIds.includes(s.id));

  const vocabDone =
    !pkg.stageConfig.vocabularyRequired ||
    pkg.vocabulary.length === 0 ||
    prog.vocabularyCompleted ||
    pkg.vocabulary.every((v) => prog.vocabularyCompletedIds.includes(v.id));

  const hasGrammar =
    pkg.pedagogyProfile.pedagogyType === 'language' && pkg.grammarTopics.length > 0;
  const grammarDone =
    !hasGrammar ||
    !pkg.stageConfig.grammarRequired ||
    prog.grammarCompleted ||
    pkg.grammarTopics.every((g) => prog.grammarCompletedIds.includes(g.id));

  const exercisesDone =
    !pkg.stageConfig.exercisesRequired ||
    pkg.textbookExercises.length === 0 ||
    prog.exercisesCompleted ||
    pkg.textbookExercises.every((ex) => {
      const ans = prog.exerciseAnswers[ex.id];
      return ans && (ans.status === 'correct' || ans.status === 'pending_review');
    });

  const gamesDone =
    !pkg.stageConfig.gamesRequired ||
    pkg.interactiveGames.length === 0 ||
    prog.gamesCompleted ||
    pkg.interactiveGames.every((g) => prog.gamePlays[g.id]?.completed);

  // STRICT LBA RULE: Every LBA question must be attempted and completed (correct or saved for teacher review)
  const lbaDone =
    !pkg.stageConfig.lbaRequired ||
    pkg.lbaItems.length === 0 ||
    pkg.lbaItems.every((item) => {
      const att = prog.lbaAttempts[item.id];
      return (
        att &&
        (att.status === 'correct' ||
          att.status === 'pending_teacher_review' ||
          att.status === 'reviewed')
      );
    });

  const unitTestUnlocked =
    scenesDone && vocabDone && grammarDone && exercisesDone && gamesDone && lbaDone;

  // Compute honest overall progress percent from actual completed stages
  const stages: boolean[] = [scenesDone];
  if (pkg.vocabulary.length > 0) stages.push(vocabDone);
  if (hasGrammar) stages.push(grammarDone);
  if (pkg.textbookExercises.length > 0) stages.push(exercisesDone);
  if (pkg.interactiveGames.length > 0) stages.push(gamesDone);
  if (pkg.lbaItems.length > 0) stages.push(lbaDone);
  stages.push(prog.unitTestSubmitted);

  const completedCount = stages.filter(Boolean).length;
  const overallPercent = Math.round((completedCount / Math.max(1, stages.length)) * 100);

  const questionBankAttempts = prog.questionBankAttempts || {};
  const questionBankDone =
    Boolean(prog.questionBankCompleted) ||
    Object.values(questionBankAttempts).some((att) => att.status !== 'draft');

  return {
    ...prog,
    poetIntroCompleted: Boolean(prog.poetIntroCompleted),
    vocabularyCompleted: vocabDone,
    grammarCompleted: grammarDone,
    exercisesCompleted: exercisesDone,
    gamesCompleted: gamesDone,
    questionBankAttempts,
    questionBankCompleted: questionBankDone,
    lbaCompleted: lbaDone,
    unitTestUnlocked,
    overallPercent,
    lastActiveAt: new Date().toISOString(),
  };
}

export async function getStudentLessonProgress(
  studentProfileId: string,
  lessonId: string
): Promise<StudentLearningProgressRecord | null> {
  if (!isFirebaseConfigured || !db || studentProfileId.length < 18) return null;
  const docId = buildProgressDocId(studentProfileId, lessonId);
  try {
    const snap = await getDoc(doc(db, STEP4_COLLECTIONS.studentLearningProgress, docId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<StudentLearningProgressRecord, 'id'>) };
  } catch {
    return null;
  }
}

export async function saveStudentLessonProgress(
  student: StudentIdentityProfile,
  progress: Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'>
): Promise<void> {
  const firestore = ensureDb();
  const docId = buildProgressDocId(student.resumeKeyId, progress.lessonId);
  const ref = doc(firestore, STEP4_COLLECTIONS.studentLearningProgress, docId);
  const path = `${STEP4_COLLECTIONS.studentLearningProgress}/${docId}`;

  try {
    const existing = await getDoc(ref);
    const { id: _omitId, ...rest } = progress;
    const cleaned = stripUndefinedDeep({
      ...rest,
      sceneAttempts: sanitizeSceneAttemptsForFirestore(rest.sceneAttempts),
    });
    if (!existing.exists()) {
      await setDoc(ref, {
        ...cleaned,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        currentStage: cleaned.currentStage as LearningStageId,
        currentSceneIndex: cleaned.currentSceneIndex,
        currentLbaIndex: cleaned.currentLbaIndex,
        completedSceneIds: cleaned.completedSceneIds,
        sceneAttempts: cleaned.sceneAttempts,
        poetIntroCompleted: Boolean(cleaned.poetIntroCompleted),
        ...(Array.isArray(cleaned.selfReadCompletedSegmentIds)
          ? { selfReadCompletedSegmentIds: cleaned.selfReadCompletedSegmentIds.slice(0, 60) }
          : {}),
        ...(typeof cleaned.selfReadLastSegmentId === 'string'
          ? { selfReadLastSegmentId: cleaned.selfReadLastSegmentId.slice(0, 128) }
          : {}),
        ...(typeof cleaned.selfReadLastSentenceIdx === 'number'
          ? {
              selfReadLastSentenceIdx: Math.max(
                0,
                Math.min(500, Math.round(cleaned.selfReadLastSentenceIdx))
              ),
            }
          : {}),
        ...(cleaned.selfReadCheckResults
          ? { selfReadCheckResults: cleaned.selfReadCheckResults }
          : {}),
        ...(typeof cleaned.selfReadCompleted === 'boolean'
          ? { selfReadCompleted: cleaned.selfReadCompleted }
          : {}),
        ...(typeof cleaned.selfReadCompletedAt === 'string'
          ? { selfReadCompletedAt: cleaned.selfReadCompletedAt.slice(0, 40) }
          : {}),
        vocabularyCompletedIds: cleaned.vocabularyCompletedIds,
        vocabularyCompleted: cleaned.vocabularyCompleted,
        grammarCompletedIds: cleaned.grammarCompletedIds,
        grammarCompleted: cleaned.grammarCompleted,
        exerciseAnswers: cleaned.exerciseAnswers,
        exercisesCompleted: cleaned.exercisesCompleted,
        gamePlays: cleaned.gamePlays,
        gamesCompleted: cleaned.gamesCompleted,
        questionBankAttempts: cleaned.questionBankAttempts || {},
        questionBankCompleted: Boolean(cleaned.questionBankCompleted),
        lbaAttempts: cleaned.lbaAttempts,
        lbaCompleted: cleaned.lbaCompleted,
        unitTestUnlocked: cleaned.unitTestUnlocked,
        unitTestSubmitted: cleaned.unitTestSubmitted,
        ...(cleaned.unitTestAttemptId ? { unitTestAttemptId: cleaned.unitTestAttemptId } : {}),
        overallPercent: cleaned.overallPercent,
        lastCompletedActivity: cleaned.lastCompletedActivity,
        lastActiveAt: cleaned.lastActiveAt,
        updatedAt: serverTimestamp(),
      });
    }
    // Keep student's enrolledLessonIds synced for zero-list My Progress lookup
    if (!student.enrolledLessonIds?.includes(progress.lessonId)) {
      await registerEnrolledLessonOnProfile(student, progress.lessonId).catch(() => undefined);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchStudentOwnProgressList(
  student: StudentIdentityProfile
): Promise<StudentLearningProgressRecord[]> {
  if (!isFirebaseConfigured || !db || !student.enrolledLessonIds?.length) return [];
  const results = await Promise.all(
    student.enrolledLessonIds.map((lessonId) =>
      getStudentLessonProgress(student.resumeKeyId, lessonId)
    )
  );
  return results
    .filter((r): r is StudentLearningProgressRecord => r !== null)
    .sort((a, b) => (b.lastActiveAt || '').localeCompare(a.lastActiveAt || ''));
}

export async function listAllStudentProgressForTeacher(): Promise<
  StudentLearningProgressRecord[]
> {
  if (!isFirebaseConfigured || !db) return [];
  const path = STEP4_COLLECTIONS.studentLearningProgress;
  try {
    const snap = await getDocs(query(collection(db, path), limit(400)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<StudentLearningProgressRecord, 'id'>) }))
      .sort((a, b) => (b.lastActiveAt || '').localeCompare(a.lastActiveAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

// =============================================================================
// 5. 30-MARK UNIT TEST ATTEMPTS (IMMUTABLE STUDENT SUBMIT + TEACHER EVALUATION)
// =============================================================================

export async function submitStudentUnitTestAttempt(
  attempt: Omit<StudentUnitTestAttemptRecord, 'createdAt' | 'updatedAt'>
): Promise<string> {
  const firestore = ensureDb();
  const attemptId = buildUnitTestAttemptId(
    attempt.studentProfileId,
    attempt.lessonId,
    attempt.attemptNumber
  );
  const path = `${STEP4_COLLECTIONS.studentUnitTestAttempts}/${attemptId}`;
  const { id: _omitId, ...rest } = attempt;
  const cleaned = stripUndefinedDeep(rest);

  try {
    await setDoc(doc(firestore, STEP4_COLLECTIONS.studentUnitTestAttempts, attemptId), {
      ...cleaned,
      totalMarks: 30,
      retakeAllowed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return attemptId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function getStudentUnitTestAttempt(
  attemptId: string
): Promise<StudentUnitTestAttemptRecord | null> {
  if (!isFirebaseConfigured || !db || !attemptId) return null;
  try {
    const snap = await getDoc(doc(db, STEP4_COLLECTIONS.studentUnitTestAttempts, attemptId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<StudentUnitTestAttemptRecord, 'id'>) };
  } catch {
    return null;
  }
}

export async function listAllUnitTestAttemptsForTeacher(): Promise<
  StudentUnitTestAttemptRecord[]
> {
  if (!isFirebaseConfigured || !db) return [];
  const path = STEP4_COLLECTIONS.studentUnitTestAttempts;
  try {
    const snap = await getDocs(query(collection(db, path), limit(300)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<StudentUnitTestAttemptRecord, 'id'>) }))
      .sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveTeacherUnitTestEvaluation(
  attempt: StudentUnitTestAttemptRecord,
  teacherUid: string
): Promise<void> {
  const firestore = ensureDb();
  const path = `${STEP4_COLLECTIONS.studentUnitTestAttempts}/${attempt.id}`;
  const effectiveUid = resolveUid(teacherUid);
  const nowIso = new Date().toISOString();

  const pendingCount = attempt.responses.filter(
    (r) => r.evaluationStatus === 'pending_teacher_review'
  ).length;
  const subjectiveAwarded = attempt.responses
    .filter((r) => r.isSubjective)
    .reduce((sum, r) => sum + (Number(r.awardedMarks) || 0), 0);
  const objectiveAwarded = attempt.responses
    .filter((r) => !r.isSubjective)
    .reduce((sum, r) => sum + (Number(r.awardedMarks) || 0), 0);

  const sectionMarks: Record<string, { awarded: number; max: number }> = {};
  for (const r of attempt.responses) {
    if (!sectionMarks[r.sectionTitle]) {
      sectionMarks[r.sectionTitle] = { awarded: 0, max: 0 };
    }
    sectionMarks[r.sectionTitle].max += r.maxMarks;
    sectionMarks[r.sectionTitle].awarded += Number(r.awardedMarks) || 0;
  }

  const finalMarks =
    pendingCount === 0
      ? Math.min(30, Math.round((objectiveAwarded + subjectiveAwarded) * 10) / 10)
      : null;

  try {
    await updateDoc(doc(firestore, STEP4_COLLECTIONS.studentUnitTestAttempts, attempt.id), {
      subjectiveMarksAwarded: Math.min(30, subjectiveAwarded),
      finalMarks,
      sectionMarks,
      responses: stripUndefinedDeep(attempt.responses),
      evaluationStatus: pendingCount === 0 ? 'evaluated' : 'pending_teacher_review',
      pendingTeacherReviewCount: pendingCount,
      retakeAllowed: attempt.retakeAllowed,
      teacherRemarks: (attempt.teacherRemarks || '').slice(0, 1000),
      evaluatedBy: effectiveUid,
      evaluatedAt: nowIso,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
