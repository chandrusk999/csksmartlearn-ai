import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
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
import { cachedRead, invalidateReadCache, READ_CACHE_TTL } from './firestoreReadCache';
import { schoolNameToId } from '../utils/studentAccess';
import {
  computeSubscriptionEnd,
  dateStringToEndTimestamp,
  extendSubscriptionEnd,
  generateSchoolCode,
  getTodayDateString,
  normalizeUdiseCode,
  type PlanYears,
} from '../utils/schoolSubscription';
export { invalidateReadCache };
import type {
  AcademicClass,
  AcademicYear,
  AcademicYearStatus,
  Activity,
  Assessment,
  AuthorizedTeacher,
  ClassSubject,
  ContentOrigin,
  DashboardStats,
  LanguageMode,
  Lesson,
  PublishStatus,
  ReviewStatus,
  School,
  SchoolStatusRecord,
  Subject,
  SystemSettings,
  TeacherScopeRole,
  Textbook,
  TextbookMedium,
  Unit,
  UserProfile,
} from '../types/models';
import { setAllSchoolTeachersStatus } from './schoolTeachersService';

export const COLLECTIONS = {
  users: 'users',
  authorizedTeachers: 'authorizedTeachers',
  schoolTeachers: 'schoolTeachers',
  schools: 'schools',
  schoolStatus: 'schoolStatus',
  academicYears: 'academicYears',
  classes: 'classes',
  subjects: 'subjects',
  classSubjects: 'classSubjects',
  textbooks: 'textbooks',
  documents: 'documents',
  units: 'units',
  lessons: 'lessons',
  activities: 'activities',
  assessments: 'assessments',
  studentProfiles: 'studentProfiles',
  studentProgress: 'studentProgress',
  systemSettings: 'systemSettings',
} as const;

export const DEFAULT_CLASS_DEFINITIONS = [
  { gradeNumber: 1, slug: 'class-1', nameEn: 'Class 1', nameKn: 'ತರಗತಿ 1', descriptionEn: 'Foundational literacy, numeracy, and joyful discovery.', descriptionKn: 'ಮೂಲಭೂತ ಓದು, ಗಣಿತ ಮತ್ತು ಸಂತೋಷದ ಕಲಿಕೆ.' },
  { gradeNumber: 2, slug: 'class-2', nameEn: 'Class 2', nameKn: 'ತರಗತಿ 2', descriptionEn: 'Early reading comprehension, numbers, and surroundings.', descriptionKn: 'ಪ್ರಾರಂಭಿಕ ಓದು, ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಪರಿಸರ ಪರಿಚಯ.' },
  { gradeNumber: 3, slug: 'class-3', nameEn: 'Class 3', nameKn: 'ತರಗತಿ 3', descriptionEn: 'Building language fluency, arithmetic, and curiosity.', descriptionKn: 'ಭಾಷಾ ಪ್ರಾವೀಣ್ಯತೆ, ಅಂಕಗಣಿತ ಮತ್ತು ಕುತೂಹಲ.' },
  { gradeNumber: 4, slug: 'class-4', nameEn: 'Class 4', nameKn: 'ತರಗತಿ 4', descriptionEn: 'Structured concepts, problem solving, and exploration.', descriptionKn: 'ವ್ಯವಸ್ಥಿತ ಪರಿಕಲ್ಪನೆಗಳು, ಸಮಸ್ಯೆ ಪರಿಹಾರ ಮತ್ತು ಅನ್ವೇಷಣೆ.' },
  { gradeNumber: 5, slug: 'class-5', nameEn: 'Class 5', nameKn: 'ತರಗತಿ 5', descriptionEn: 'Core primary mastery across languages and reasoning.', descriptionKn: 'ಭಾಷೆಗಳು ಮತ್ತು ತಾರ್ಕಿಕ ಚಿಂತನೆಯಲ್ಲಿ ಪ್ರಾಥಮಿಕ ಪ್ರಾವೀಣ್ಯತೆ.' },
  { gradeNumber: 6, slug: 'class-6', nameEn: 'Class 6', nameKn: 'ತರಗತಿ 6', descriptionEn: 'Middle-stage analytical thinking and deeper inquiry.', descriptionKn: 'ವಿಶ್ಲೇಷಣಾತ್ಮಕ ಚಿಂತನೆ ಮತ್ತು ಆಳವಾದ ಅಧ್ಯಯನ.' },
  { gradeNumber: 7, slug: 'class-7', nameEn: 'Class 7', nameKn: 'ತರಗತಿ 7', descriptionEn: 'Upper primary readiness with structured assessments.', descriptionKn: 'ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಸಿದ್ಧತೆ ಮತ್ತು ಮೌಲ್ಯಮಾಪನ.' },
  { gradeNumber: 8, slug: 'class-8', nameEn: 'Class 8', nameKn: 'ತರಗತಿ 8', descriptionEn: 'High school foundation with bilingual conceptual mastery.', descriptionKn: 'ಪ್ರೌಢಶಾಲಾ ತಳಹದಿ ಮತ್ತು ದ್ವಿಭಾಷಾ ಪರಿಕಲ್ಪನೆಗಳ ಪ್ರಾವೀಣ್ಯತೆ.' },
] as const;

export const SUGGESTED_SUBJECT_PRESETS = [
  { code: 'KAN', slug: 'kannada', nameEn: 'Kannada', nameKn: 'ಕನ್ನಡ', iconKey: 'languages', colorKey: 'amber', descriptionEn: 'First language reading, grammar, and literature.' },
  { code: 'ENG', slug: 'english', nameEn: 'English', nameKn: 'ಇಂಗ್ಲಿಷ್', iconKey: 'book-open', colorKey: 'royal', descriptionEn: 'English reading, vocabulary, and communication.' },
  { code: 'MATH', slug: 'mathematics', nameEn: 'Mathematics', nameKn: 'ಗಣಿತ', iconKey: 'calculator', colorKey: 'indigo', descriptionEn: 'Numbers, geometry, arithmetic, and problem solving.' },
  { code: 'EVS', slug: 'evs', nameEn: 'Environmental Studies (EVS)', nameKn: 'ಪರಿಸರ ಅಧ್ಯಯನ', iconKey: 'leaf', colorKey: 'emerald', descriptionEn: 'Nature, community, health, and our surroundings.' },
  { code: 'SCI', slug: 'science', nameEn: 'Science', nameKn: 'ವಿಜ್ಞಾನ', iconKey: 'flask', colorKey: 'teal', descriptionEn: 'Scientific inquiry, living world, matter, and energy.' },
  { code: 'SOC', slug: 'social-science', nameEn: 'Social Science', nameKn: 'ಸಮಾಜ ವಿಜ್ಞಾನ', iconKey: 'globe', colorKey: 'rose', descriptionEn: 'History, geography, civics, and heritage.' },
  { code: 'HIN', slug: 'hindi', nameEn: 'Hindi', nameKn: 'ಹಿಂದಿ', iconKey: 'pen-tool', colorKey: 'orange', descriptionEn: 'Third language reading and conversation.' },
  { code: 'VED', slug: 'value-education', nameEn: 'Value Education', nameKn: 'ಮೌಲ್ಯ ಶಿಕ್ಷಣ', iconKey: 'book-open', colorKey: 'emerald', descriptionEn: 'Moral values, kindness, good habits, citizenship, and life skills.' },
  { code: 'OTH', slug: 'other', nameEn: 'Other', nameKn: 'ಇತರೆ', iconKey: 'shapes', colorKey: 'slate', descriptionEn: 'Co-curricular or school-specific learning subject.' },
] as const;

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Please connect Firebase before saving data.');
  }
  return db;
}

export function normalizeEmailKey(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .slice(0, 120);
}

export function sanitizeId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function toSlug(raw: string, fallback = 'item'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
  return cleaned.length >= 2 ? cleaned : `${fallback}-${Date.now().toString(36).slice(-4)}`;
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== '') {
      out[k] = v;
    }
  }
  return out;
}

// =============================================================================
// DASHBOARD AGGREGATE COUNTS
// =============================================================================

export async function fetchDashboardStats(): Promise<DashboardStats> {
  if (!isFirebaseConfigured || !db) {
    return {
      totalAcademicYears: 0,
      totalClasses: 0,
      totalSubjects: 0,
      totalTextbooks: 0,
      totalUnits: 0,
      totalLessons: 0,
      publishedLessons: 0,
      draftLessons: 0,
      totalStudents: 0,
      totalDocuments: 0,
      totalActivities: 0,
      totalAssessments: 0,
    };
  }

  const firestore = db;
  return cachedRead('dashboardStats:all', 2 * 60 * 1000, async () => {
    try {
      const [
        yearsSnap,
        classesSnap,
        subjectsSnap,
        textbooksSnap,
        unitsSnap,
        totalLessonsSnap,
        publishedLessonsSnap,
        draftLessonsSnap,
        studentsSnap,
        documentsSnap,
        activitiesSnap,
        assessmentsSnap,
      ] = await Promise.all([
        getCountFromServer(collection(firestore, COLLECTIONS.academicYears)),
        getCountFromServer(collection(firestore, COLLECTIONS.classes)),
        getCountFromServer(collection(firestore, COLLECTIONS.subjects)),
        getCountFromServer(collection(firestore, COLLECTIONS.textbooks)),
        getCountFromServer(collection(firestore, COLLECTIONS.units)),
        getCountFromServer(collection(firestore, COLLECTIONS.lessons)),
        getCountFromServer(
          query(collection(firestore, COLLECTIONS.lessons), where('publicationStatus', '==', 'published'))
        ),
        getCountFromServer(
          query(collection(firestore, COLLECTIONS.lessons), where('publicationStatus', '==', 'draft'))
        ),
        getCountFromServer(collection(firestore, COLLECTIONS.studentProfiles)),
        getCountFromServer(collection(firestore, COLLECTIONS.documents)),
        getCountFromServer(collection(firestore, COLLECTIONS.activities)),
        getCountFromServer(collection(firestore, COLLECTIONS.assessments)),
      ]);

      return {
        totalAcademicYears: yearsSnap.data().count,
        totalClasses: classesSnap.data().count,
        totalSubjects: subjectsSnap.data().count,
        totalTextbooks: textbooksSnap.data().count,
        totalUnits: unitsSnap.data().count,
        totalLessons: totalLessonsSnap.data().count,
        publishedLessons: publishedLessonsSnap.data().count,
        draftLessons: draftLessonsSnap.data().count,
        totalStudents: studentsSnap.data().count,
        totalDocuments: documentsSnap.data().count,
        totalActivities: activitiesSnap.data().count,
        totalAssessments: assessmentsSnap.data().count,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'dashboard-aggregates');
    }
  });
}

// =============================================================================
// ACADEMIC YEARS
// =============================================================================

export async function listAcademicYears(): Promise<AcademicYear[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.academicYears;
  return cachedRead('academicYears:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(50)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AcademicYear, 'id'>) }))
        .sort((a, b) => b.startDate.localeCompare(a.startDate));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export interface SaveAcademicYearInput {
  name: string;
  startDate: string;
  endDate: string;
  status: AcademicYearStatus;
  isActive: boolean;
  uid: string;
}

export async function createAcademicYear(input: SaveAcademicYearInput): Promise<string> {
  const firestore = ensureDb();
  const normalizedName = sanitizeId(input.name.replace(/–|—/g, '-')).slice(0, 40);
  if (normalizedName.length < 4) {
    throw new Error('Academic year name must be at least 4 characters (e.g., 2026-2027).');
  }

  // Prevent accidental duplicate academic years
  const existing = await listAcademicYears();
  if (existing.some((y) => y.normalizedName === normalizedName)) {
    throw new Error(`Academic year "${input.name.trim()}" already exists.`);
  }

  const id = `ay-${normalizedName}`;
  const path = `${COLLECTIONS.academicYears}/${id}`;

  try {
    const batch = writeBatch(firestore);
    // If marking active, deactivate any currently active year without touching historical content
    if (input.isActive) {
      for (const yr of existing) {
        if (yr.isActive) {
          batch.update(doc(firestore, COLLECTIONS.academicYears, yr.id), {
            isActive: false,
            status: 'archived',
            updatedBy: input.uid,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    batch.set(doc(firestore, COLLECTIONS.academicYears, id), {
      name: input.name.trim().slice(0, 40),
      normalizedName,
      startDate: input.startDate,
      endDate: input.endDate,
      status: input.isActive ? 'active' : input.status,
      isActive: input.isActive,
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    invalidateReadCache('academicYears');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAcademicYear(
  id: string,
  input: SaveAcademicYearInput
): Promise<void> {
  const firestore = ensureDb();
  const normalizedName = sanitizeId(input.name.replace(/–|—/g, '-')).slice(0, 40);
  const existing = await listAcademicYears();
  if (existing.some((y) => y.id !== id && y.normalizedName === normalizedName)) {
    throw new Error(`Another academic year named "${input.name.trim()}" already exists.`);
  }

  const path = `${COLLECTIONS.academicYears}/${id}`;
  try {
    const batch = writeBatch(firestore);
    if (input.isActive) {
      for (const yr of existing) {
        if (yr.id !== id && yr.isActive) {
          batch.update(doc(firestore, COLLECTIONS.academicYears, yr.id), {
            isActive: false,
            status: 'archived',
            updatedBy: input.uid,
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    batch.update(doc(firestore, COLLECTIONS.academicYears, id), {
      name: input.name.trim().slice(0, 40),
      normalizedName,
      startDate: input.startDate,
      endDate: input.endDate,
      status: input.isActive ? 'active' : input.status,
      isActive: input.isActive,
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    invalidateReadCache('academicYears');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setActiveAcademicYear(id: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const existing = await listAcademicYears();
  const path = `${COLLECTIONS.academicYears}/${id}`;
  try {
    const batch = writeBatch(firestore);
    for (const yr of existing) {
      if (yr.id === id) {
        batch.update(doc(firestore, COLLECTIONS.academicYears, yr.id), {
          isActive: true,
          status: 'active',
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      } else if (yr.isActive) {
        batch.update(doc(firestore, COLLECTIONS.academicYears, yr.id), {
          isActive: false,
          status: 'archived',
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    invalidateReadCache('academicYears');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function archiveAcademicYear(id: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.academicYears}/${id}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.academicYears, id), {
      isActive: false,
      status: 'archived',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('academicYears');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =============================================================================
// CLASSES (Super Admin Managed)
// =============================================================================

export async function listActiveClasses(): Promise<AcademicClass[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.classes;
  return cachedRead('classes:active', READ_CACHE_TTL.catalog, async () => {
    try {
      const q = query(
        collection(firestore, path),
        where('isActive', '==', true),
        limit(30)
      );
      const snap = await getDocs(q);
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AcademicClass, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listAllClasses(): Promise<AcademicClass[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.classes;
  return cachedRead('classes:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(30)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<AcademicClass, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function initializeDefaultClasses(uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = COLLECTIONS.classes;
  try {
    for (const def of DEFAULT_CLASS_DEFINITIONS) {
      const ref = doc(firestore, path, def.slug);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        await setDoc(ref, {
          gradeNumber: def.gradeNumber,
          slug: def.slug,
          nameEn: def.nameEn,
          nameKn: def.nameKn,
          descriptionEn: def.descriptionEn,
          descriptionKn: def.descriptionKn,
          status: 'active',
          isActive: true,
          sortOrder: def.gradeNumber,
          createdBy: uid,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    invalidateReadCache('classes');
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface SaveClassInput {
  gradeNumber: number;
  nameEn: string;
  nameKn: string;
  descriptionEn?: string;
  descriptionKn?: string;
  isActive: boolean;
  sortOrder: number;
  uid: string;
}

export async function createAcademicClass(input: SaveClassInput): Promise<string> {
  const firestore = ensureDb();
  const slug = `class-${input.gradeNumber}`;
  const existing = await getDoc(doc(firestore, COLLECTIONS.classes, slug));
  const id = existing.exists()
    ? sanitizeId(`class-${input.gradeNumber}-${Date.now().toString(36).slice(-4)}`)
    : slug;
  const path = `${COLLECTIONS.classes}/${id}`;
  try {
    await setDoc(doc(firestore, COLLECTIONS.classes, id), {
      gradeNumber: Math.max(1, Math.min(12, Math.round(input.gradeNumber))),
      slug: id,
      nameEn: input.nameEn.trim().slice(0, 80),
      nameKn: (input.nameKn.trim() || input.nameEn.trim()).slice(0, 80),
      descriptionEn: (input.descriptionEn ?? '').trim().slice(0, 300),
      descriptionKn: (input.descriptionKn ?? '').trim().slice(0, 300),
      status: input.isActive ? 'active' : 'inactive',
      isActive: input.isActive,
      sortOrder: Math.max(1, Math.min(100, Math.round(input.sortOrder))),
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('classes');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAcademicClass(
  classId: string,
  input: SaveClassInput
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.classes}/${classId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.classes, classId), {
      gradeNumber: Math.max(1, Math.min(12, Math.round(input.gradeNumber))),
      nameEn: input.nameEn.trim().slice(0, 80),
      nameKn: (input.nameKn.trim() || input.nameEn.trim()).slice(0, 80),
      descriptionEn: (input.descriptionEn ?? '').trim().slice(0, 300),
      descriptionKn: (input.descriptionKn ?? '').trim().slice(0, 300),
      status: input.isActive ? 'active' : 'inactive',
      isActive: input.isActive,
      sortOrder: Math.max(1, Math.min(100, Math.round(input.sortOrder))),
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('classes');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleClassActive(
  classId: string,
  isActive: boolean,
  uid?: string
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.classes}/${classId}`;
  try {
    await updateDoc(
      doc(firestore, COLLECTIONS.classes, classId),
      stripUndefined({
        isActive,
        status: isActive ? 'active' : 'inactive',
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      })
    );
    invalidateReadCache('classes');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function swapClassOrder(
  first: AcademicClass,
  second: AcademicClass,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  try {
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, COLLECTIONS.classes, first.id), {
      sortOrder: second.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(firestore, COLLECTIONS.classes, second.id), {
      sortOrder: first.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    invalidateReadCache('classes');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.classes);
  }
}

// =============================================================================
// SUBJECTS & CLASS-SUBJECT ASSIGNMENTS
// =============================================================================

export async function listActiveSubjects(): Promise<Subject[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.subjects;
  return cachedRead('subjects:active', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(collection(firestore, path), where('isActive', '==', true), limit(150))
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Subject, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listAllSubjects(): Promise<Subject[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.subjects;
  return cachedRead('subjects:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(150)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Subject, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export interface SaveSubjectInput {
  code: string;
  nameEn: string;
  nameKn: string;
  descriptionEn?: string;
  descriptionKn?: string;
  iconKey?: string;
  colorKey?: string;
  isActive: boolean;
  sortOrder: number;
  uid: string;
}

export async function createSubject(input: SaveSubjectInput): Promise<string> {
  const firestore = ensureDb();
  const cleanCode = sanitizeId(input.code).toUpperCase().replace(/-/g, '_').slice(0, 32);
  const slug = toSlug(input.nameEn, 'subject');
  const existing = await getDoc(doc(firestore, COLLECTIONS.subjects, `sub-${slug}`));
  const subjectId = existing.exists()
    ? sanitizeId(`sub-${slug}-${Date.now().toString(36).slice(-4)}`)
    : sanitizeId(`sub-${slug}`);
  const path = `${COLLECTIONS.subjects}/${subjectId}`;
  try {
    await setDoc(doc(firestore, COLLECTIONS.subjects, subjectId), {
      code: cleanCode || 'SUBJ',
      slug,
      nameEn: input.nameEn.trim().slice(0, 100),
      nameKn: (input.nameKn.trim() || input.nameEn.trim()).slice(0, 100),
      descriptionEn: (input.descriptionEn ?? '').trim().slice(0, 300),
      descriptionKn: (input.descriptionKn ?? '').trim().slice(0, 300),
      iconKey: (input.iconKey ?? 'book-open').slice(0, 40),
      colorKey: (input.colorKey ?? 'royal').slice(0, 40),
      status: input.isActive ? 'active' : 'inactive',
      isActive: input.isActive,
      sortOrder: Math.max(0, Math.min(200, Math.round(input.sortOrder))),
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('subjects');
    return subjectId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSubject(
  subjectId: string,
  input: SaveSubjectInput
): Promise<void> {
  const firestore = ensureDb();
  const cleanCode = sanitizeId(input.code).toUpperCase().replace(/-/g, '_').slice(0, 32);
  const slug = toSlug(input.nameEn, 'subject');
  const path = `${COLLECTIONS.subjects}/${subjectId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.subjects, subjectId), {
      code: cleanCode || 'SUBJ',
      slug,
      nameEn: input.nameEn.trim().slice(0, 100),
      nameKn: (input.nameKn.trim() || input.nameEn.trim()).slice(0, 100),
      descriptionEn: (input.descriptionEn ?? '').trim().slice(0, 300),
      descriptionKn: (input.descriptionKn ?? '').trim().slice(0, 300),
      iconKey: (input.iconKey ?? 'book-open').slice(0, 40),
      colorKey: (input.colorKey ?? 'royal').slice(0, 40),
      status: input.isActive ? 'active' : 'inactive',
      isActive: input.isActive,
      sortOrder: Math.max(0, Math.min(200, Math.round(input.sortOrder))),
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('subjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleSubjectActive(
  subjectId: string,
  isActive: boolean,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.subjects}/${subjectId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.subjects, subjectId), {
      isActive,
      status: isActive ? 'active' : 'inactive',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('subjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function swapSubjectOrder(
  first: Subject,
  second: Subject,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  try {
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, COLLECTIONS.subjects, first.id), {
      sortOrder: second.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(firestore, COLLECTIONS.subjects, second.id), {
      sortOrder: first.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    invalidateReadCache('subjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.subjects);
  }
}

export async function deleteSubject(subjectId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.subjects}/${subjectId}`;
  try {
    await deleteDoc(doc(firestore, COLLECTIONS.subjects, subjectId));
    invalidateReadCache('subjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Class-Subject Assignments (Configurable class by class)
export async function listAllClassSubjects(): Promise<ClassSubject[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.classSubjects;
  return cachedRead('classSubjects:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(300)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ClassSubject, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listActiveClassSubjectsByClass(
  classId: string
): Promise<ClassSubject[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.classSubjects;
  return cachedRead(`classSubjects:active:${classId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('classId', '==', classId),
          where('isActive', '==', true),
          limit(50)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ClassSubject, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

/**
 * Resolves the active configured subjects for a given class (Student Hub & Explorer).
 * Uses classSubjects assignments first; also preserves backward compatibility with
 * Step 1 legacy subjects that directly set subject.classId.
 */
export async function listActiveSubjectsForClass(classId: string): Promise<Subject[]> {
  if (!isFirebaseConfigured || !db) return [];
  const [assignments, allActiveSubjects] = await Promise.all([
    listActiveClassSubjectsByClass(classId).catch(() => [] as ClassSubject[]),
    listActiveSubjects().catch(() => [] as Subject[]),
  ]);

  const subjectMap = new Map(allActiveSubjects.map((s) => [s.id, s]));
  const result: Subject[] = [];
  const seen = new Set<string>();

  for (const a of assignments) {
    const sub = subjectMap.get(a.subjectId);
    if (sub && !seen.has(sub.id)) {
      seen.add(sub.id);
      result.push({ ...sub, sortOrder: a.sortOrder });
    }
  }

  // Backward compatibility for any legacy Step 1 subject scoped with classId
  for (const sub of allActiveSubjects) {
    if (sub.classId === classId && !seen.has(sub.id)) {
      seen.add(sub.id);
      result.push(sub);
    }
  }

  return result.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function assignSubjectToClass(params: {
  classId: string;
  subjectId: string;
  academicYearId?: string;
  sortOrder: number;
  uid: string;
}): Promise<string> {
  const firestore = ensureDb();
  const id = sanitizeId(`${params.classId}__${params.subjectId}`);
  const path = `${COLLECTIONS.classSubjects}/${id}`;
  try {
    const ref = doc(firestore, COLLECTIONS.classSubjects, id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(
        ref,
        stripUndefined({
          academicYearId: params.academicYearId,
          isActive: true,
          sortOrder: Math.max(0, Math.min(200, Math.round(params.sortOrder))),
          updatedBy: params.uid,
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await setDoc(
        ref,
        stripUndefined({
          classId: params.classId,
          subjectId: params.subjectId,
          academicYearId: params.academicYearId,
          isActive: true,
          sortOrder: Math.max(0, Math.min(200, Math.round(params.sortOrder))),
          createdBy: params.uid,
          updatedBy: params.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
    invalidateReadCache('classSubjects');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function unassignSubjectFromClass(assignmentId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.classSubjects}/${assignmentId}`;
  try {
    await deleteDoc(doc(firestore, COLLECTIONS.classSubjects, assignmentId));
    invalidateReadCache('classSubjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function swapClassSubjectOrder(
  first: ClassSubject,
  second: ClassSubject,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  try {
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, COLLECTIONS.classSubjects, first.id), {
      sortOrder: second.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(firestore, COLLECTIONS.classSubjects, second.id), {
      sortOrder: first.sortOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    invalidateReadCache('classSubjects');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.classSubjects);
  }
}

// =============================================================================
// TEXTBOOKS
// =============================================================================

export async function listAllTextbooks(): Promise<Textbook[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.textbooks;
  return cachedRead('textbooks:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(200)));
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Textbook, 'id'>) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function getTextbookById(textbookId: string): Promise<Textbook | null> {
  if (!isFirebaseConfigured || !db) return null;
  const path = `${COLLECTIONS.textbooks}/${textbookId}`;
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.textbooks, textbookId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<Textbook, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listPublishedTextbooksByClassSubject(
  classId: string,
  subjectId: string
): Promise<Textbook[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.textbooks;
  return cachedRead(`textbooks:pub:${classId}:${subjectId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('classId', '==', classId),
          where('subjectId', '==', subjectId),
          where('status', '==', 'published'),
          limit(30)
        )
      );
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Textbook, 'id'>) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listPublishedTextbooksByClass(classId: string): Promise<Textbook[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.textbooks;
  return cachedRead(`textbooks:pubclass:${classId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('classId', '==', classId),
          where('status', '==', 'published'),
          limit(100)
        )
      );
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Textbook, 'id'>) }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export interface SaveTextbookInput {
  classId: string;
  subjectId: string;
  academicYearId?: string;
  titleEn: string;
  titleKn?: string;
  board?: string;
  medium: TextbookMedium;
  publisher?: string;
  edition?: string;
  publicationYear?: number;
  totalPages?: number;
  description?: string;
  coverImageUrl?: string;
  sourceDocumentId?: string;
  status: 'draft' | 'published' | 'archived';
  uid: string;
}

export async function createTextbook(input: SaveTextbookInput): Promise<string> {
  const firestore = ensureDb();
  const id = sanitizeId(
    `tb-${toSlug(input.titleEn, 'book')}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 6)}`
  );
  const path = `${COLLECTIONS.textbooks}/${id}`;
  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      academicYearId: input.academicYearId,
      titleEn: input.titleEn.trim().slice(0, 180),
      titleKn: input.titleKn?.trim().slice(0, 180),
      board: input.board?.trim().slice(0, 100),
      medium: input.medium,
      publisher: input.publisher?.trim().slice(0, 120),
      edition: input.edition?.trim().slice(0, 60),
      publicationYear:
        input.publicationYear && !Number.isNaN(input.publicationYear)
          ? Math.max(1950, Math.min(2100, Math.round(input.publicationYear)))
          : undefined,
      totalPages:
        input.totalPages && !Number.isNaN(input.totalPages)
          ? Math.max(1, Math.min(5000, Math.round(input.totalPages)))
          : undefined,
      description: input.description?.trim().slice(0, 800),
      coverImageUrl: input.coverImageUrl?.trim().slice(0, 512),
      sourceDocumentId: input.sourceDocumentId?.trim().slice(0, 128),
      status: input.status,
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(firestore, COLLECTIONS.textbooks, id), payload);
    invalidateReadCache('textbooks');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTextbook(
  textbookId: string,
  input: SaveTextbookInput
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.textbooks}/${textbookId}`;
  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      academicYearId: input.academicYearId,
      titleEn: input.titleEn.trim().slice(0, 180),
      titleKn: input.titleKn?.trim().slice(0, 180),
      board: input.board?.trim().slice(0, 100),
      medium: input.medium,
      publisher: input.publisher?.trim().slice(0, 120),
      edition: input.edition?.trim().slice(0, 60),
      publicationYear:
        input.publicationYear && !Number.isNaN(input.publicationYear)
          ? Math.max(1950, Math.min(2100, Math.round(input.publicationYear)))
          : undefined,
      totalPages:
        input.totalPages && !Number.isNaN(input.totalPages)
          ? Math.max(1, Math.min(5000, Math.round(input.totalPages)))
          : undefined,
      description: input.description?.trim().slice(0, 800),
      coverImageUrl: input.coverImageUrl?.trim().slice(0, 512),
      sourceDocumentId: input.sourceDocumentId?.trim().slice(0, 128),
      status: input.status,
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(firestore, COLLECTIONS.textbooks, textbookId), payload);
    invalidateReadCache('textbooks');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function archiveTextbook(textbookId: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.textbooks}/${textbookId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.textbooks, textbookId), {
      status: 'archived',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('textbooks', 'dashboardStats');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTextbook(
  textbookId: string,
  cascade = true
): Promise<{ deletedUnits: number; deletedLessons: number }> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.textbooks}/${textbookId}`;
  try {
    const unitIds = new Set<string>();
    const lessonIds = new Set<string>();

    if (cascade) {
      const [unitsSnap, lessonsSnap] = await Promise.all([
        getDocs(
          query(collection(firestore, COLLECTIONS.units), where('textbookId', '==', textbookId), limit(300))
        ).catch(() => null),
        getDocs(
          query(collection(firestore, COLLECTIONS.lessons), where('textbookId', '==', textbookId), limit(500))
        ).catch(() => null),
      ]);

      unitsSnap?.docs.forEach((d) => unitIds.add(d.id));
      lessonsSnap?.docs.forEach((d) => lessonIds.add(d.id));

      // Also catch any lessons linked only via unitId
      for (const uidItem of unitIds) {
        const unitLessonsSnap = await getDocs(
          query(collection(firestore, COLLECTIONS.lessons), where('unitId', '==', uidItem), limit(200))
        ).catch(() => null);
        unitLessonsSnap?.docs.forEach((d) => lessonIds.add(d.id));
      }
    }

    const refsToDelete = [
      ...Array.from(lessonIds).map((id) => doc(firestore, COLLECTIONS.lessons, id)),
      ...Array.from(unitIds).map((id) => doc(firestore, COLLECTIONS.units, id)),
      doc(firestore, COLLECTIONS.textbooks, textbookId),
    ];

    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(firestore);
      for (const ref of refsToDelete.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }

    invalidateReadCache('textbooks', 'units', 'lessons', 'dashboardStats');
    return {
      deletedUnits: unitIds.size,
      deletedLessons: lessonIds.size,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =============================================================================
// UNITS (Source-Aware Textbook Units)
// =============================================================================

export async function listAllUnits(): Promise<Unit[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.units;
  return cachedRead('units:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(300)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Unit, 'id'>) }))
        .sort((a, b) => a.displayOrder - b.displayOrder || a.unitNumber - b.unitNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listUnitsByTextbook(textbookId: string): Promise<Unit[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.units;
  return cachedRead(`units:tb:${textbookId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(collection(firestore, path), where('textbookId', '==', textbookId), limit(150))
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Unit, 'id'>) }))
        .sort((a, b) => a.displayOrder - b.displayOrder || a.unitNumber - b.unitNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listPublishedUnitsByClassSubject(
  classId: string,
  subjectId: string
): Promise<Unit[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.units;
  return cachedRead(`units:pub:${classId}:${subjectId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('classId', '==', classId),
          where('subjectId', '==', subjectId),
          where('status', '==', 'published'),
          limit(100)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Unit, 'id'>) }))
        .sort((a, b) => a.displayOrder - b.displayOrder || a.unitNumber - b.unitNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listPublishedUnitsByClass(classId: string): Promise<Unit[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.units;
  return cachedRead(`units:pubclass:${classId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('classId', '==', classId),
          where('status', '==', 'published'),
          limit(200)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Unit, 'id'>) }))
        .sort((a, b) => a.displayOrder - b.displayOrder || a.unitNumber - b.unitNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export interface SaveUnitInput {
  classId: string;
  subjectId: string;
  textbookId: string;
  academicYearId?: string;
  unitNumber: number;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  startPage?: number;
  endPage?: number;
  coverImageUrl?: string;
  displayOrder: number;
  status: PublishStatus;
  sourceDocumentId?: string;
  origin: ContentOrigin;
  reviewStatus: ReviewStatus;
  uid: string;
}

export async function createUnit(input: SaveUnitInput): Promise<string> {
  const firestore = ensureDb();
  const safeNum = Math.max(1, Math.min(200, Math.round(input.unitNumber || 1)));
  const rawTitle = (input.title || input.titleEn || `Unit ${safeNum}`).trim();
  const safeTitle = rawTitle.length >= 2 ? rawTitle.slice(0, 180) : `Unit ${safeNum}`;
  const rawTitleEn = (input.titleEn || safeTitle).trim();
  const safeTitleEn = rawTitleEn.length >= 2 ? rawTitleEn.slice(0, 180) : safeTitle;
  const rawSlug = toSlug(safeTitleEn, `unit-${safeNum}`);
  const slug = (rawSlug.length >= 2 ? rawSlug : `unit-${safeNum}`).slice(0, 120);
  const id = sanitizeId(
    `unit-${safeNum}-${slug}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 6)}`
  );
  const path = `${COLLECTIONS.units}/${id}`;
  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      textbookId: input.textbookId,
      academicYearId: input.academicYearId || undefined,
      unitNumber: safeNum,
      slug,
      title: safeTitle,
      titleEn: safeTitleEn,
      titleKn: input.titleKn?.trim().slice(0, 180) || undefined,
      description: input.description?.trim().slice(0, 800) || undefined,
      startPage:
        input.startPage && !Number.isNaN(input.startPage)
          ? Math.max(1, Math.min(5000, Math.round(input.startPage)))
          : undefined,
      endPage:
        input.endPage && !Number.isNaN(input.endPage)
          ? Math.max(1, Math.min(5000, Math.round(input.endPage)))
          : undefined,
      coverImageUrl: input.coverImageUrl?.trim().slice(0, 512),
      displayOrder: Math.max(0, Math.min(500, Math.round(input.displayOrder))),
      status: input.status,
      sourceDocumentId: input.sourceDocumentId?.trim().slice(0, 128),
      origin: input.origin,
      reviewStatus: input.reviewStatus,
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(firestore, COLLECTIONS.units, id), payload);
    invalidateReadCache('units');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUnit(unitId: string, input: SaveUnitInput): Promise<void> {
  const firestore = ensureDb();
  const safeNum = Math.max(1, Math.min(200, Math.round(input.unitNumber || 1)));
  const rawTitle = (input.title || input.titleEn || `Unit ${safeNum}`).trim();
  const safeTitle = rawTitle.length >= 2 ? rawTitle.slice(0, 180) : `Unit ${safeNum}`;
  const rawTitleEn = (input.titleEn || safeTitle).trim();
  const safeTitleEn = rawTitleEn.length >= 2 ? rawTitleEn.slice(0, 180) : safeTitle;
  const rawSlug = toSlug(safeTitleEn, `unit-${safeNum}`);
  const slug = (rawSlug.length >= 2 ? rawSlug : `unit-${safeNum}`).slice(0, 120);
  const path = `${COLLECTIONS.units}/${unitId}`;
  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      textbookId: input.textbookId,
      academicYearId: input.academicYearId,
      unitNumber: safeNum,
      slug,
      title: safeTitle,
      titleEn: safeTitleEn,
      titleKn: input.titleKn?.trim().slice(0, 180) || undefined,
      description: input.description?.trim().slice(0, 800) || undefined,
      startPage:
        input.startPage && !Number.isNaN(input.startPage)
          ? Math.max(1, Math.min(5000, Math.round(input.startPage)))
          : undefined,
      endPage:
        input.endPage && !Number.isNaN(input.endPage)
          ? Math.max(1, Math.min(5000, Math.round(input.endPage)))
          : undefined,
      coverImageUrl: input.coverImageUrl?.trim().slice(0, 512),
      displayOrder: Math.max(0, Math.min(500, Math.round(input.displayOrder))),
      status: input.status,
      sourceDocumentId: input.sourceDocumentId?.trim().slice(0, 128),
      origin: input.origin,
      reviewStatus: input.reviewStatus,
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(firestore, COLLECTIONS.units, unitId), payload);
    invalidateReadCache('units');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function swapUnitOrder(
  first: Unit,
  second: Unit,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  try {
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, COLLECTIONS.units, first.id), {
      displayOrder: second.displayOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(firestore, COLLECTIONS.units, second.id), {
      displayOrder: first.displayOrder,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    invalidateReadCache('units');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.units);
  }
}

export async function deleteUnit(unitId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.units}/${unitId}`;
  try {
    await deleteDoc(doc(firestore, COLLECTIONS.units, unitId));
    invalidateReadCache('units');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =============================================================================
// LESSONS
// =============================================================================

export async function listAllLessons(): Promise<Lesson[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead('lessons:all', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(300)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
        .sort((a, b) => a.lessonSequence - b.lessonSequence);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listLessonsByUnit(unitId: string): Promise<Lesson[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead(`lessons:unit:${unitId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(collection(firestore, path), where('unitId', '==', unitId), limit(100))
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
        .sort((a, b) => a.lessonSequence - b.lessonSequence);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  if (!isFirebaseConfigured || !db || !lessonId) return null;
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead(`lessons:id:${lessonId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDoc(doc(firestore, path, lessonId));
      if (!snap.exists()) return null;
      return { id: snap.id, ...(snap.data() as Omit<Lesson, 'id'>) };
    } catch {
      return null;
    }
  });
}

export async function listPublishedLessonsByUnit(unitId: string): Promise<Lesson[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead(`lessons:pubunit:${unitId}`, READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('unitId', '==', unitId),
          where('publicationStatus', '==', 'published'),
          limit(100)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
        .sort((a, b) => a.lessonSequence - b.lessonSequence);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function listPublishedLessonsByClass(
  classId: string,
  subjectId?: string
): Promise<Lesson[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead(
    `lessons:pubclass:${classId}:${subjectId || 'all'}`,
    READ_CACHE_TTL.catalog,
    async () => {
      try {
        const constraints = [
          where('classId', '==', classId),
          where('publicationStatus', '==', 'published'),
        ];
        if (subjectId) {
          constraints.push(where('subjectId', '==', subjectId));
        }
        const snap = await getDocs(query(collection(firestore, path), ...constraints, limit(100)));
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
          .sort((a, b) => a.lessonSequence - b.lessonSequence);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function listAllPublishedLessons(): Promise<Lesson[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = COLLECTIONS.lessons;
  return cachedRead('lessons:published', READ_CACHE_TTL.catalog, async () => {
    try {
      const snap = await getDocs(
        query(collection(firestore, path), where('publicationStatus', '==', 'published'), limit(200))
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
        .sort((a, b) => a.lessonSequence - b.lessonSequence);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export interface SaveLessonInput {
  classId: string;
  subjectId: string;
  textbookId?: string;
  unitId: string;
  academicYearId?: string;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  startPage?: number;
  endPage?: number;
  lessonSequence: number;
  learningObjectives?: string[];
  originalImages?: string[];
  contentRef?: string;
  languageMode: LanguageMode;
  publicationStatus: PublishStatus;
  origin?: ContentOrigin;
  reviewStatus?: ReviewStatus;
  uid: string;
}

export async function createLesson(input: SaveLessonInput): Promise<string> {
  const firestore = ensureDb();
  const safeSeq = Math.max(1, Math.min(500, Math.round(input.lessonSequence || 1)));
  const rawTitle = (input.title || input.titleEn || `Lesson ${safeSeq}`).trim();
  const safeTitle = rawTitle.length >= 2 ? rawTitle.slice(0, 180) : `Lesson ${safeSeq}`;
  const rawTitleEn = (input.titleEn || safeTitle).trim();
  const safeTitleEn = rawTitleEn.length >= 2 ? rawTitleEn.slice(0, 180) : safeTitle;
  const rawSlug = toSlug(safeTitleEn, `lesson-${safeSeq}`);
  const slug = (rawSlug.length >= 2 ? rawSlug : `lesson-${safeSeq}`).slice(0, 120);
  const id = sanitizeId(
    `les-${safeSeq}-${slug}-${Date.now().toString(36).slice(-4)}-${Math.random().toString(36).slice(2, 6)}`
  );
  const path = `${COLLECTIONS.lessons}/${id}`;

  const cleanObjectives = (input.learningObjectives ?? [])
    .map((s) => s.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 12);

  const cleanImages = (input.originalImages ?? [])
    .map((s) => s.trim().slice(0, 512))
    .filter(Boolean)
    .slice(0, 12);

  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      textbookId: input.textbookId || undefined,
      unitId: input.unitId,
      academicYearId: input.academicYearId || undefined,
      slug,
      title: safeTitle,
      titleEn: safeTitleEn,
      titleKn: input.titleKn?.trim().slice(0, 180) || undefined,
      description: input.description?.trim().slice(0, 1000) || undefined,
      startPage:
        input.startPage && !Number.isNaN(input.startPage)
          ? Math.max(1, Math.min(5000, Math.round(input.startPage)))
          : undefined,
      endPage:
        input.endPage && !Number.isNaN(input.endPage)
          ? Math.max(1, Math.min(5000, Math.round(input.endPage)))
          : undefined,
      lessonSequence: Math.max(1, Math.min(500, Math.round(input.lessonSequence))),
      learningObjectives: cleanObjectives,
      originalImages: cleanImages,
      contentRef: input.contentRef?.trim().slice(0, 256),
      languageMode: input.languageMode,
      status: input.publicationStatus === 'archived' ? 'archived' : 'active',
      publicationStatus: input.publicationStatus,
      origin: input.origin ?? 'manual',
      reviewStatus: input.reviewStatus ?? 'approved',
      createdBy: input.uid,
      updatedBy: input.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(firestore, COLLECTIONS.lessons, id), payload);
    invalidateReadCache('lessons');
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLesson(
  lessonId: string,
  input: SaveLessonInput
): Promise<void> {
  const firestore = ensureDb();
  const safeSeq = Math.max(1, Math.min(500, Math.round(input.lessonSequence || 1)));
  const rawTitle = (input.title || input.titleEn || `Lesson ${safeSeq}`).trim();
  const safeTitle = rawTitle.length >= 2 ? rawTitle.slice(0, 180) : `Lesson ${safeSeq}`;
  const rawTitleEn = (input.titleEn || safeTitle).trim();
  const safeTitleEn = rawTitleEn.length >= 2 ? rawTitleEn.slice(0, 180) : safeTitle;
  const rawSlug = toSlug(safeTitleEn, `lesson-${safeSeq}`);
  const slug = (rawSlug.length >= 2 ? rawSlug : `lesson-${safeSeq}`).slice(0, 120);
  const path = `${COLLECTIONS.lessons}/${lessonId}`;

  const cleanObjectives = (input.learningObjectives ?? [])
    .map((s) => s.trim().slice(0, 240))
    .filter(Boolean)
    .slice(0, 12);

  const cleanImages = (input.originalImages ?? [])
    .map((s) => s.trim().slice(0, 512))
    .filter(Boolean)
    .slice(0, 12);

  try {
    const payload = stripUndefined({
      classId: input.classId,
      subjectId: input.subjectId,
      textbookId: input.textbookId,
      unitId: input.unitId,
      academicYearId: input.academicYearId,
      slug,
      title: safeTitle,
      titleEn: safeTitleEn,
      titleKn: input.titleKn?.trim().slice(0, 180) || undefined,
      description: input.description?.trim().slice(0, 1000) || undefined,
      startPage:
        input.startPage && !Number.isNaN(input.startPage)
          ? Math.max(1, Math.min(5000, Math.round(input.startPage)))
          : undefined,
      endPage:
        input.endPage && !Number.isNaN(input.endPage)
          ? Math.max(1, Math.min(5000, Math.round(input.endPage)))
          : undefined,
      lessonSequence: Math.max(1, Math.min(500, Math.round(input.lessonSequence))),
      learningObjectives: cleanObjectives,
      originalImages: cleanImages,
      contentRef: input.contentRef?.trim().slice(0, 256),
      languageMode: input.languageMode,
      status: input.publicationStatus === 'archived' ? 'archived' : 'active',
      publicationStatus: input.publicationStatus,
      origin: input.origin ?? 'manual',
      reviewStatus: input.reviewStatus ?? 'approved',
      updatedBy: input.uid,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(firestore, COLLECTIONS.lessons, lessonId), payload);
    invalidateReadCache('lessons');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function swapLessonOrder(
  first: Lesson,
  second: Lesson,
  uid: string
): Promise<void> {
  const firestore = ensureDb();
  try {
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, COLLECTIONS.lessons, first.id), {
      lessonSequence: second.lessonSequence,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(firestore, COLLECTIONS.lessons, second.id), {
      lessonSequence: first.lessonSequence,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    invalidateReadCache('lessons');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.lessons);
  }
}

export async function deleteLesson(lessonId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.lessons}/${lessonId}`;
  try {
    await deleteDoc(doc(firestore, COLLECTIONS.lessons, lessonId));
    invalidateReadCache('lessons');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// =============================================================================
// PUBLISHED ACTIVITIES & ASSESSMENTS (Student Hub)
// =============================================================================

export async function listPublishedActivitiesByClass(classId: string): Promise<Activity[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = COLLECTIONS.activities;
  try {
    const q = query(
      collection(db, path),
      where('classId', '==', classId),
      where('status', '==', 'published'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Activity, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listPublishedAssessmentsByClass(classId: string): Promise<Assessment[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = COLLECTIONS.assessments;
  try {
    const q = query(
      collection(db, path),
      where('classId', '==', classId),
      where('status', '==', 'published'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Assessment, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// =============================================================================
// AUTHORIZED TEACHERS & SYSTEM SETTINGS (Admin RBAC)
// =============================================================================

export async function listAuthorizedTeachers(): Promise<AuthorizedTeacher[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = COLLECTIONS.authorizedTeachers;
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuthorizedTeacher, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAuthorizedTeacher(params: {
  email: string;
  displayName: string;
  role: 'teacher' | 'super_admin';
  teacherRole?: TeacherScopeRole;
  assignedClassIds?: string[];
  assignedSubjectKeys?: string[];
  assignedClassSubjectPairs?: string[];
  teacherCode?: string;
  schoolName?: string;
  schoolAddress?: string;
  schoolId?: string;
  udiseCode?: string;
  approvedBy: string;
}): Promise<string> {
  const firestore = ensureDb();
  const normalizedEmail = params.email.trim().toLowerCase().slice(0, 254);
  const inviteId = normalizeEmailKey(normalizedEmail);
  const cleanSchoolName = (params.schoolName ?? '').trim().slice(0, 160);
  const cleanSchoolAddress = (params.schoolAddress ?? '').trim().slice(0, 300);
  const computedSchoolId = cleanSchoolName
    ? (params.schoolId?.trim() || schoolNameToId(cleanSchoolName)).slice(0, 80)
    : undefined;
  const cleanUdise = normalizeUdiseCode(params.udiseCode);
  const path = `${COLLECTIONS.authorizedTeachers}/${inviteId}`;
  try {
    const payload: Record<string, unknown> = {
      email: normalizedEmail,
      displayName: params.displayName.trim().slice(0, 120),
      role: params.role,
      status: 'active',
      approvedBy: params.approvedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cleanSchoolName) {
      payload.schoolName = cleanSchoolName;
    }
    if (cleanSchoolAddress) {
      payload.schoolAddress = cleanSchoolAddress;
    }
    if (computedSchoolId) {
      payload.schoolId = computedSchoolId;
    }
    if (cleanUdise) {
      payload.udiseCode = cleanUdise;
    }
    if (params.teacherRole) {
      payload.teacherRole = params.teacherRole;
    }
    if (params.assignedClassIds && params.assignedClassIds.length > 0) {
      payload.assignedClassIds = params.assignedClassIds.slice(0, 12);
    }
    if (params.assignedSubjectKeys && params.assignedSubjectKeys.length > 0) {
      payload.assignedSubjectKeys = params.assignedSubjectKeys.slice(0, 20);
    }
    if (params.assignedClassSubjectPairs && params.assignedClassSubjectPairs.length > 0) {
      payload.assignedClassSubjectPairs = params.assignedClassSubjectPairs.slice(0, 80);
    }
    if (params.teacherCode) {
      payload.teacherCode = params.teacherCode.trim().toUpperCase().slice(0, 32);
    }
    await setDoc(doc(firestore, COLLECTIONS.authorizedTeachers, inviteId), payload);
    return inviteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAuthorizedTeacher(
  inviteId: string,
  patch: {
    displayName?: string;
    role?: 'teacher' | 'super_admin';
    teacherRole?: TeacherScopeRole;
    assignedClassIds?: string[];
    assignedSubjectKeys?: string[];
    assignedClassSubjectPairs?: string[];
    teacherCode?: string;
    status?: 'active' | 'pending' | 'suspended';
    schoolName?: string;
    schoolAddress?: string;
    schoolId?: string;
    udiseCode?: string;
    approvedBy: string;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.authorizedTeachers}/${inviteId}`;
  try {
    const payload: Record<string, unknown> = {
      approvedBy: patch.approvedBy,
      updatedAt: serverTimestamp(),
    };
    if (patch.displayName !== undefined) {
      payload.displayName = patch.displayName.trim().slice(0, 120);
    }
    if (patch.role !== undefined) {
      payload.role = patch.role;
    }
    if (patch.teacherRole !== undefined) {
      payload.teacherRole = patch.teacherRole;
    }
    if (patch.assignedClassIds !== undefined) {
      payload.assignedClassIds = patch.assignedClassIds.slice(0, 12);
    }
    if (patch.assignedSubjectKeys !== undefined) {
      payload.assignedSubjectKeys = patch.assignedSubjectKeys.slice(0, 20);
    }
    if (patch.assignedClassSubjectPairs !== undefined) {
      payload.assignedClassSubjectPairs = patch.assignedClassSubjectPairs.slice(0, 80);
    }
    if (patch.teacherCode !== undefined) {
      payload.teacherCode = patch.teacherCode.trim().toUpperCase().slice(0, 32);
    }
    if (patch.status !== undefined) {
      payload.status = patch.status;
    }
    if (patch.schoolName !== undefined) {
      const cleanSchoolName = patch.schoolName.trim().slice(0, 160);
      payload.schoolName = cleanSchoolName;
      payload.schoolId = cleanSchoolName
        ? (patch.schoolId?.trim() || schoolNameToId(cleanSchoolName)).slice(0, 80)
        : '';
    } else if (patch.schoolId !== undefined) {
      payload.schoolId = patch.schoolId.trim().slice(0, 80);
    }
    if (patch.schoolAddress !== undefined) {
      payload.schoolAddress = patch.schoolAddress.trim().slice(0, 300);
    }
    if (patch.udiseCode !== undefined) {
      payload.udiseCode = normalizeUdiseCode(patch.udiseCode);
    }
    await updateDoc(doc(firestore, COLLECTIONS.authorizedTeachers, inviteId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeAuthorizedTeacher(inviteId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.authorizedTeachers}/${inviteId}`;
  try {
    await deleteDoc(doc(firestore, COLLECTIONS.authorizedTeachers, inviteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listUsersForAdmin(): Promise<UserProfile[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = COLLECTIONS.users;
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserAccessForAdmin(
  uid: string,
  patch: {
    role?: 'teacher' | 'super_admin' | 'student';
    teacherRole?: TeacherScopeRole;
    assignedClassIds?: string[];
    assignedSubjectKeys?: string[];
    assignedClassSubjectPairs?: string[];
    teacherCode?: string;
    status?: 'active' | 'pending' | 'suspended';
    schoolName?: string;
    schoolAddress?: string;
    schoolId?: string;
    udiseCode?: string;
    approvedBy: string;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.users}/${uid}`;
  try {
    const payload: Record<string, unknown> = {
      approvedBy: patch.approvedBy,
      updatedAt: serverTimestamp(),
    };
    if (patch.role !== undefined) payload.role = patch.role;
    if (patch.teacherRole !== undefined) payload.teacherRole = patch.teacherRole;
    if (patch.assignedClassIds !== undefined) payload.assignedClassIds = patch.assignedClassIds.slice(0, 12);
    if (patch.assignedSubjectKeys !== undefined) payload.assignedSubjectKeys = patch.assignedSubjectKeys.slice(0, 20);
    if (patch.assignedClassSubjectPairs !== undefined) payload.assignedClassSubjectPairs = patch.assignedClassSubjectPairs.slice(0, 80);
    if (patch.teacherCode !== undefined) payload.teacherCode = patch.teacherCode.trim().toUpperCase().slice(0, 32);
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.schoolName !== undefined) {
      const cleanSchoolName = patch.schoolName.trim().slice(0, 160);
      payload.schoolName = cleanSchoolName;
      payload.schoolId = cleanSchoolName
        ? (patch.schoolId?.trim() || schoolNameToId(cleanSchoolName)).slice(0, 80)
        : '';
    } else if (patch.schoolId !== undefined) {
      payload.schoolId = patch.schoolId.trim().slice(0, 80);
    }
    if (patch.schoolAddress !== undefined) {
      payload.schoolAddress = patch.schoolAddress.trim().slice(0, 300);
    }
    if (patch.udiseCode !== undefined) {
      payload.udiseCode = normalizeUdiseCode(patch.udiseCode);
    }
    await updateDoc(doc(firestore, COLLECTIONS.users, uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =============================================================================
// SCHOOL LICENSING & SUBSCRIPTION MANAGEMENT (Super Admin Only)
// =============================================================================

export interface CreateLicensedSchoolInput {
  name: string;
  udiseCode: string;
  adminEmail: string;
  adminName: string;
  address?: string;
  district?: string;
  board?: string;
  defaultLanguage?: LanguageMode;
  planYears: PlanYears;
  subscriptionStart?: string; // YYYY-MM-DD
  approvedBy: string;
}

export interface UpdateLicensedSchoolInput {
  name: string;
  udiseCode: string;
  adminEmail: string;
  adminName: string;
  address?: string;
  district?: string;
  board?: string;
  defaultLanguage?: LanguageMode;
  planYears: PlanYears;
  subscriptionStart: string; // YYYY-MM-DD
  subscriptionEnd: string;   // YYYY-MM-DD
  subscriptionStatus: 'active' | 'disabled';
  approvedBy: string;
}

export async function listSchools(): Promise<School[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = COLLECTIONS.schools;
  try {
    const snap = await getDocs(query(collection(db, path), limit(200)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<School, 'id'>) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getSchoolById(schoolId: string): Promise<School | null> {
  if (!isFirebaseConfigured || !db || !schoolId) return null;
  const path = `${COLLECTIONS.schools}/${schoolId}`;
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.schools, schoolId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<School, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getSchoolStatusById(
  schoolId: string
): Promise<SchoolStatusRecord | null> {
  if (!isFirebaseConfigured || !db || !schoolId) return null;
  const path = `${COLLECTIONS.schoolStatus}/${schoolId}`;
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.schoolStatus, schoolId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<SchoolStatusRecord, 'id'>) };
  } catch {
    return null;
  }
}

async function syncUsersForSchoolEmailOrId(params: {
  schoolId: string;
  schoolName: string;
  schoolAddress?: string;
  udiseCode?: string;
  email?: string;
  status: 'active' | 'suspended';
  approvedBy: string;
}): Promise<void> {
  const users = await listUsersForAdmin().catch(() => [] as UserProfile[]);
  const targetEmail = (params.email || '').trim().toLowerCase();
  for (const user of users) {
    if (user.role === 'super_admin') continue;
    const matchesEmail = targetEmail && user.email.toLowerCase() === targetEmail;
    const matchesSchool = user.schoolId && user.schoolId === params.schoolId;
    if (matchesEmail || matchesSchool) {
      await updateUserAccessForAdmin(user.uid, {
        status: params.status,
        schoolId: params.schoolId,
        schoolName: params.schoolName,
        ...(params.schoolAddress !== undefined ? { schoolAddress: params.schoolAddress } : {}),
        ...(params.udiseCode !== undefined ? { udiseCode: params.udiseCode } : {}),
        approvedBy: params.approvedBy,
      }).catch(() => {});
    }
  }
}

export async function createLicensedSchool(
  input: CreateLicensedSchoolInput
): Promise<{ schoolId: string; inviteId: string; subscriptionEnd: string; udiseCode: string }> {
  const firestore = ensureDb();
  const cleanName = input.name.trim().slice(0, 160);
  const cleanUdise = normalizeUdiseCode(input.udiseCode);
  const normalizedEmail = input.adminEmail.trim().toLowerCase().slice(0, 254);
  const cleanAdminName = (input.adminName.trim() || cleanName).slice(0, 120);
  if (cleanName.length < 2) {
    throw new Error('School name must be at least 2 characters.');
  }
  if (cleanUdise.length < 4) {
    throw new Error('Please enter a valid School UDISE Code (minimum 4 characters, e.g. 11-digit UDISE+ code).');
  }
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('Please enter a valid school Gmail address.');
  }

  const schoolId = schoolNameToId(cleanName);
  const existingRef = doc(firestore, COLLECTIONS.schools, schoolId);
  const existingSnap = await getDoc(existingRef);
  if (existingSnap.exists()) {
    throw new Error(`A licensed school named "${cleanName}" already exists. Edit or renew it instead.`);
  }

  const startDate =
    input.subscriptionStart && /^\d{4}-\d{2}-\d{2}$/.test(input.subscriptionStart)
      ? input.subscriptionStart
      : getTodayDateString();
  const endDate = computeSubscriptionEnd(startDate, input.planYears);
  const endTs = dateStringToEndTimestamp(endDate);
  const code = generateSchoolCode(cleanName);
  const inviteId = normalizeEmailKey(normalizedEmail);

  const cleanAddress = (input.address || '').trim().slice(0, 300);
  const schoolPayload = stripUndefined({
    name: cleanName,
    code,
    udiseCode: cleanUdise,
    address: cleanAddress || undefined,
    district: input.district?.trim().slice(0, 100),
    board: input.board?.trim().slice(0, 80),
    defaultLanguage: input.defaultLanguage ?? 'kn-en',
    adminEmail: normalizedEmail,
    adminName: cleanAdminName,
    planYears: input.planYears,
    subscriptionStart: startDate,
    subscriptionEnd: endDate,
    subscriptionEndAt: endTs,
    subscriptionStatus: 'active',
    createdBy: input.approvedBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const statusPayload = stripUndefined({
    name: cleanName,
    address: cleanAddress || undefined,
    udiseCode: cleanUdise,
    status: 'active',
    planYears: input.planYears,
    subscriptionStart: startDate,
    subscriptionEnd: endDate,
    subscriptionEndAt: endTs,
    updatedAt: serverTimestamp(),
  });

  const inviteRef = doc(firestore, COLLECTIONS.authorizedTeachers, inviteId);
  const existingInviteSnap = await getDoc(inviteRef);

  const batch = writeBatch(firestore);
  batch.set(existingRef, schoolPayload);
  batch.set(doc(firestore, COLLECTIONS.schoolStatus, schoolId), statusPayload);
  if (existingInviteSnap.exists()) {
    const existingInvite = existingInviteSnap.data() as Omit<AuthorizedTeacher, 'id'>;
    batch.update(inviteRef, stripUndefined({
      displayName: cleanAdminName || existingInvite.displayName,
      role: existingInvite.role === 'super_admin' ? 'super_admin' : 'teacher',
      status: 'active',
      schoolId,
      schoolName: cleanName,
      schoolAddress: cleanAddress || undefined,
      udiseCode: cleanUdise,
      approvedBy: input.approvedBy,
      updatedAt: serverTimestamp(),
    }));
  } else {
    batch.set(inviteRef, stripUndefined({
      email: normalizedEmail,
      displayName: cleanAdminName,
      role: 'teacher',
      status: 'active',
      schoolId,
      schoolName: cleanName,
      schoolAddress: cleanAddress || undefined,
      udiseCode: cleanUdise,
      approvedBy: input.approvedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTIONS.schools}/${schoolId}`);
  }

  await syncUsersForSchoolEmailOrId({
    schoolId,
    schoolName: cleanName,
    schoolAddress: cleanAddress,
    udiseCode: cleanUdise,
    email: normalizedEmail,
    status: 'active',
    approvedBy: input.approvedBy,
  });

  return { schoolId, inviteId, subscriptionEnd: endDate, udiseCode: cleanUdise };
}

export async function updateLicensedSchool(
  schoolId: string,
  input: UpdateLicensedSchoolInput
): Promise<void> {
  const firestore = ensureDb();
  const cleanName = input.name.trim().slice(0, 160);
  const cleanUdise = normalizeUdiseCode(input.udiseCode);
  const normalizedEmail = input.adminEmail.trim().toLowerCase().slice(0, 254);
  const cleanAdminName = (input.adminName.trim() || cleanName).slice(0, 120);
  if (cleanUdise.length < 4) {
    throw new Error('Please enter a valid School UDISE Code (minimum 4 characters, e.g. 11-digit UDISE+ code).');
  }
  const schoolRef = doc(firestore, COLLECTIONS.schools, schoolId);
  const snap = await getDoc(schoolRef);
  if (!snap.exists()) {
    throw new Error('School record not found.');
  }
  const previous = snap.data() as Omit<School, 'id'>;
  const endTs = dateStringToEndTimestamp(input.subscriptionEnd);

  const cleanAddress = (input.address ?? previous.address ?? '').trim().slice(0, 300);
  const schoolPatch = stripUndefined({
    name: cleanName,
    udiseCode: cleanUdise,
    address: cleanAddress,
    district: input.district?.trim().slice(0, 100),
    board: input.board?.trim().slice(0, 80),
    defaultLanguage: input.defaultLanguage ?? previous.defaultLanguage ?? 'kn-en',
    adminEmail: normalizedEmail,
    adminName: cleanAdminName,
    planYears: input.planYears,
    subscriptionStart: input.subscriptionStart,
    subscriptionEnd: input.subscriptionEnd,
    subscriptionEndAt: endTs,
    subscriptionStatus: input.subscriptionStatus,
    updatedAt: serverTimestamp(),
  });

  const statusPayload = stripUndefined({
    name: cleanName,
    address: cleanAddress,
    udiseCode: cleanUdise,
    status: input.subscriptionStatus,
    planYears: input.planYears,
    subscriptionStart: input.subscriptionStart,
    subscriptionEnd: input.subscriptionEnd,
    subscriptionEndAt: endTs,
    updatedAt: serverTimestamp(),
  });

  try {
    const batch = writeBatch(firestore);
    batch.update(schoolRef, schoolPatch);
    batch.set(doc(firestore, COLLECTIONS.schoolStatus, schoolId), statusPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.schools}/${schoolId}`);
  }

  // Suspend old admin invite if the assigned school Gmail changed
  const prevEmail = (previous.adminEmail || '').trim().toLowerCase();
  if (prevEmail && prevEmail !== normalizedEmail) {
    const prevInviteId = normalizeEmailKey(prevEmail);
    await updateAuthorizedTeacher(prevInviteId, {
      status: 'suspended',
      approvedBy: input.approvedBy,
    }).catch(() => {});
  }

  // Create or update the assigned school Gmail invite
  const newInviteId = normalizeEmailKey(normalizedEmail);
  const inviteSnap = await getDoc(
    doc(firestore, COLLECTIONS.authorizedTeachers, newInviteId)
  ).catch(() => null);

  if (inviteSnap?.exists()) {
    await updateAuthorizedTeacher(newInviteId, {
      displayName: cleanAdminName,
      status: input.subscriptionStatus === 'active' ? 'active' : 'suspended',
      schoolId,
      schoolName: cleanName,
      schoolAddress: cleanAddress,
      udiseCode: cleanUdise,
      approvedBy: input.approvedBy,
    }).catch(() => {});
  } else {
    await setDoc(doc(firestore, COLLECTIONS.authorizedTeachers, newInviteId), stripUndefined({
      email: normalizedEmail,
      displayName: cleanAdminName,
      role: 'teacher',
      status: input.subscriptionStatus === 'active' ? 'active' : 'suspended',
      schoolId,
      schoolName: cleanName,
      schoolAddress: cleanAddress,
      udiseCode: cleanUdise,
      approvedBy: input.approvedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })).catch(() => {});
  }

  // Also sync any additional teachers linked to this same school
  const invites = await listAuthorizedTeachers().catch(() => [] as AuthorizedTeacher[]);
  for (const inv of invites) {
    if (inv.id !== newInviteId && inv.schoolId === schoolId && inv.email.toLowerCase() !== prevEmail) {
      await updateAuthorizedTeacher(inv.id, {
        schoolName: cleanName,
        schoolAddress: cleanAddress,
        udiseCode: cleanUdise,
        approvedBy: input.approvedBy,
      }).catch(() => {});
    }
  }

  // Sync any signed-in user docs linked to this school or previous email
  const users = await listUsersForAdmin().catch(() => [] as UserProfile[]);
  for (const user of users) {
    if (user.role === 'super_admin') continue;
    const isNewEmail = user.email.toLowerCase() === normalizedEmail;
    const isOldEmail = prevEmail && user.email.toLowerCase() === prevEmail;
    const isSameSchool = user.schoolId === schoolId;

    if (isNewEmail) {
      await updateUserAccessForAdmin(user.uid, {
        status: input.subscriptionStatus === 'active' ? 'active' : 'suspended',
        schoolId,
        schoolName: cleanName,
        schoolAddress: cleanAddress,
        udiseCode: cleanUdise,
        approvedBy: input.approvedBy,
      }).catch(() => {});
    } else if (isOldEmail && prevEmail !== normalizedEmail) {
      await updateUserAccessForAdmin(user.uid, {
        status: 'suspended',
        approvedBy: input.approvedBy,
      }).catch(() => {});
    } else if (isSameSchool) {
      await updateUserAccessForAdmin(user.uid, {
        status: input.subscriptionStatus === 'active' ? 'active' : 'suspended',
        schoolId,
        schoolName: cleanName,
        schoolAddress: cleanAddress,
        udiseCode: cleanUdise,
        approvedBy: input.approvedBy,
      }).catch(() => {});
    }
  }
}

export async function renewLicensedSchool(
  schoolId: string,
  addYears: PlanYears,
  approvedBy: string
): Promise<{ newEnd: string }> {
  const firestore = ensureDb();
  const schoolRef = doc(firestore, COLLECTIONS.schools, schoolId);
  const snap = await getDoc(schoolRef);
  if (!snap.exists()) {
    throw new Error('School record not found.');
  }
  const existing = snap.data() as Omit<School, 'id'>;
  const newEnd = extendSubscriptionEnd(existing.subscriptionEnd, addYears);
  const endTs = dateStringToEndTimestamp(newEnd);

  try {
    const batch = writeBatch(firestore);
    batch.update(schoolRef, {
      planYears: addYears,
      subscriptionEnd: newEnd,
      subscriptionEndAt: endTs,
      subscriptionStatus: 'active',
      updatedAt: serverTimestamp(),
    });
    const statusDoc: Record<string, unknown> = {
      name: existing.name,
      status: 'active',
      planYears: addYears,
      subscriptionStart: existing.subscriptionStart ?? getTodayDateString(),
      subscriptionEnd: newEnd,
      subscriptionEndAt: endTs,
      updatedAt: serverTimestamp(),
    };
    if (existing.address) statusDoc.address = existing.address;
    if (existing.udiseCode) statusDoc.udiseCode = existing.udiseCode;
    batch.set(doc(firestore, COLLECTIONS.schoolStatus, schoolId), statusDoc);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.schools}/${schoolId}`);
  }

  // Re-activate linked teacher invites & user profiles
  const invites = await listAuthorizedTeachers().catch(() => [] as AuthorizedTeacher[]);
  const adminEmail = (existing.adminEmail || '').trim().toLowerCase();
  for (const inv of invites) {
    if (inv.schoolId === schoolId || (adminEmail && inv.email.toLowerCase() === adminEmail)) {
      await updateAuthorizedTeacher(inv.id, {
        status: 'active',
        ...(existing.udiseCode ? { udiseCode: existing.udiseCode } : {}),
        approvedBy,
      }).catch(() => {});
    }
  }

  await syncUsersForSchoolEmailOrId({
    schoolId,
    schoolName: existing.name,
    udiseCode: existing.udiseCode,
    email: existing.adminEmail,
    status: 'active',
    approvedBy,
  });

  return { newEnd };
}

export async function setSchoolStatusDirect(params: {
  schoolId: string;
  schoolName: string;
  udiseCode?: string;
  status: 'active' | 'disabled' | 'revoked';
  approvedBy: string;
}): Promise<void> {
  const firestore = ensureDb();
  const existingStatus = await getSchoolStatusById(params.schoolId).catch(() => null);
  const statusPayload: Record<string, unknown> = {
    name: (params.schoolName || existingStatus?.name || params.schoolId).slice(0, 160),
    status: params.status,
    updatedAt: serverTimestamp(),
  };
  const udise = normalizeUdiseCode(params.udiseCode || existingStatus?.udiseCode);
  if (udise) statusPayload.udiseCode = udise;
  if (existingStatus?.address) statusPayload.address = existingStatus.address;
  if (existingStatus?.planYears) statusPayload.planYears = existingStatus.planYears;
  if (existingStatus?.subscriptionStart) statusPayload.subscriptionStart = existingStatus.subscriptionStart;
  if (existingStatus?.subscriptionEnd) {
    statusPayload.subscriptionEnd = existingStatus.subscriptionEnd;
    statusPayload.subscriptionEndAt = dateStringToEndTimestamp(existingStatus.subscriptionEnd);
  }

  try {
    await setDoc(doc(firestore, COLLECTIONS.schoolStatus, params.schoolId), statusPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.schoolStatus}/${params.schoolId}`);
  }

  // Keep the matching schools/{schoolId} record in sync if it exists
  const schoolRef = doc(firestore, COLLECTIONS.schools, params.schoolId);
  const schoolSnap = await getDoc(schoolRef).catch(() => null);
  if (schoolSnap?.exists()) {
    await updateDoc(schoolRef, {
      subscriptionStatus: params.status,
      updatedAt: serverTimestamp(),
    }).catch(() => {});
  }

  // Immediately suspend or re-activate all school staff teachers (Teacher Codes)
  await setAllSchoolTeachersStatus(
    params.schoolId,
    params.status === 'active' ? 'active' : 'suspended'
  ).catch(() => {});

  // Sync all signed-in user profiles linked to this school
  await syncUsersForSchoolEmailOrId({
    schoolId: params.schoolId,
    schoolName: (params.schoolName || existingStatus?.name || '').slice(0, 160),
    udiseCode: udise || undefined,
    status: params.status === 'active' ? 'active' : 'suspended',
    approvedBy: params.approvedBy,
  });
}

export async function setSchoolSubscriptionStatus(
  schoolId: string,
  status: 'active' | 'disabled' | 'revoked',
  approvedBy: string
): Promise<void> {
  const firestore = ensureDb();
  const schoolRef = doc(firestore, COLLECTIONS.schools, schoolId);
  const snap = await getDoc(schoolRef);
  if (!snap.exists()) {
    throw new Error('School record not found.');
  }
  const existing = snap.data() as Omit<School, 'id'>;

  const statusPayload: Record<string, unknown> = {
    name: existing.name,
    status,
    updatedAt: serverTimestamp(),
  };
  if (existing.address) statusPayload.address = existing.address;
  if (existing.udiseCode) statusPayload.udiseCode = existing.udiseCode;
  if (existing.planYears) statusPayload.planYears = existing.planYears;
  if (existing.subscriptionStart) statusPayload.subscriptionStart = existing.subscriptionStart;
  if (existing.subscriptionEnd) {
    statusPayload.subscriptionEnd = existing.subscriptionEnd;
    statusPayload.subscriptionEndAt = dateStringToEndTimestamp(existing.subscriptionEnd);
  }

  try {
    const batch = writeBatch(firestore);
    batch.update(schoolRef, {
      subscriptionStatus: status,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(firestore, COLLECTIONS.schoolStatus, schoolId), statusPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTIONS.schools}/${schoolId}`);
  }

  // Suspend or re-activate all teacher invites & teacher codes tied to this school
  const invites = await listAuthorizedTeachers().catch(() => [] as AuthorizedTeacher[]);
  const adminEmail = (existing.adminEmail || '').trim().toLowerCase();
  for (const inv of invites) {
    if (inv.schoolId === schoolId || (adminEmail && inv.email.toLowerCase() === adminEmail)) {
      await updateAuthorizedTeacher(inv.id, {
        status: status === 'active' ? 'active' : 'suspended',
        approvedBy,
      }).catch(() => {});
    }
  }

  await setAllSchoolTeachersStatus(
    schoolId,
    status === 'active' ? 'active' : 'suspended'
  ).catch(() => {});

  await syncUsersForSchoolEmailOrId({
    schoolId,
    schoolName: existing.name,
    email: existing.adminEmail,
    status: status === 'active' ? 'active' : 'suspended',
    approvedBy,
  });
}

export async function deleteLicensedSchool(
  schoolId: string,
  approvedBy: string
): Promise<void> {
  const firestore = ensureDb();
  const schoolRef = doc(firestore, COLLECTIONS.schools, schoolId);
  const snap = await getDoc(schoolRef);
  const existing = snap.exists() ? (snap.data() as Omit<School, 'id'>) : null;

  // CRITICAL: Never delete schoolStatus/{schoolId} — write a permanent 'revoked' tombstone
  // so students, staff teachers, and school admins remain strictly blocked at both
  // UI and Firestore Security Rules layers!
  const revokedStatusPayload: Record<string, unknown> = {
    name: (existing?.name || schoolId).slice(0, 160),
    status: 'revoked',
    updatedAt: serverTimestamp(),
  };
  if (existing?.udiseCode) revokedStatusPayload.udiseCode = existing.udiseCode;
  if (existing?.planYears) revokedStatusPayload.planYears = existing.planYears;
  if (existing?.subscriptionStart) revokedStatusPayload.subscriptionStart = existing.subscriptionStart;
  if (existing?.subscriptionEnd) {
    revokedStatusPayload.subscriptionEnd = existing.subscriptionEnd;
    revokedStatusPayload.subscriptionEndAt = dateStringToEndTimestamp(existing.subscriptionEnd);
  }

  try {
    const batch = writeBatch(firestore);
    if (snap.exists()) batch.delete(schoolRef);
    batch.set(doc(firestore, COLLECTIONS.schoolStatus, schoolId), revokedStatusPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTIONS.schools}/${schoolId}`);
  }

  // Remove linked teacher allowlist invites, suspend all schoolTeachers codes, & suspend linked user profiles
  const invites = await listAuthorizedTeachers().catch(() => [] as AuthorizedTeacher[]);
  const adminEmail = (existing?.adminEmail || '').trim().toLowerCase();
  for (const inv of invites) {
    if (
      inv.role !== 'super_admin' &&
      (inv.schoolId === schoolId || (adminEmail && inv.email.toLowerCase() === adminEmail))
    ) {
      await removeAuthorizedTeacher(inv.id).catch(() => {});
    }
  }

  await setAllSchoolTeachersStatus(schoolId, 'suspended').catch(() => {});

  await syncUsersForSchoolEmailOrId({
    schoolId,
    schoolName: existing?.name || '',
    email: existing?.adminEmail,
    status: 'suspended',
    approvedBy,
  });
}

export async function getSystemSettings(): Promise<SystemSettings | null> {
  if (!isFirebaseConfigured || !db) return null;
  const path = `${COLLECTIONS.systemSettings}/default`;
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.systemSettings, 'default'));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<SystemSettings, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSystemSettings(params: {
  platformName: string;
  defaultLanguage: LanguageMode;
  allowPublicTeacherRegistration: boolean;
  academicYear: string;
  maintenanceMode: boolean;
  updatedBy: string;
}): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.systemSettings}/default`;
  try {
    await setDoc(doc(firestore, COLLECTIONS.systemSettings, 'default'), {
      platformName: params.platformName.trim().slice(0, 120),
      defaultLanguage: params.defaultLanguage,
      allowPublicTeacherRegistration: params.allowPublicTeacherRegistration,
      academicYear: params.academicYear.trim().slice(0, 24),
      maintenanceMode: params.maintenanceMode,
      updatedBy: params.updatedBy,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =============================================================================
// ONE-CLICK & AUTO PUBLISHING FOR TEXTBOOKS (PART 1 & PART 2), UNITS & LESSONS
// =============================================================================

export async function publishTextbook(textbookId: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.textbooks}/${textbookId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.textbooks, textbookId), {
      status: 'published',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('textbooks');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function publishUnit(unitId: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.units}/${unitId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.units, unitId), {
      status: 'published',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('units');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function publishLesson(lessonId: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${COLLECTIONS.lessons}/${lessonId}`;
  try {
    await updateDoc(doc(firestore, COLLECTIONS.lessons, lessonId), {
      status: 'active',
      publicationStatus: 'published',
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
    invalidateReadCache('lessons');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface PublishCatalogSummary {
  publishedBooks: number;
  publishedUnits: number;
  publishedLessons: number;
}

export async function publishTextbookWithCatalog(
  textbook: Textbook,
  uid: string,
  preloadedUnits?: Unit[],
  preloadedLessons?: Lesson[]
): Promise<PublishCatalogSummary> {
  if (!isFirebaseConfigured || !db || textbook.status === 'archived') {
    return { publishedBooks: 0, publishedUnits: 0, publishedLessons: 0 };
  }

  let publishedBooks = 0;
  let publishedUnits = 0;
  let publishedLessons = 0;

  if (textbook.status !== 'published') {
    await publishTextbook(textbook.id, uid);
    publishedBooks = 1;
  }

  const unitsList = preloadedUnits
    ? preloadedUnits.filter((u) => u.textbookId === textbook.id)
    : await listUnitsByTextbook(textbook.id);
  const activeUnits = unitsList.filter((u) => u.status !== 'archived');
  const unitIds = new Set(activeUnits.map((u) => u.id));

  const draftUnits = activeUnits.filter((u) => u.status !== 'published');
  if (draftUnits.length > 0) {
    const results = await Promise.allSettled(
      draftUnits.map((u) => publishUnit(u.id, uid))
    );
    publishedUnits = results.filter((r) => r.status === 'fulfilled').length;
  }

  const allLessons = preloadedLessons ?? (await listAllLessons());
  const bookLessons = allLessons.filter(
    (l) =>
      l.publicationStatus !== 'archived' &&
      l.status !== 'archived' &&
      (l.textbookId === textbook.id || unitIds.has(l.unitId))
  );
  const draftLessons = bookLessons.filter((l) => l.publicationStatus !== 'published');
  if (draftLessons.length > 0) {
    const results = await Promise.allSettled(
      draftLessons.map((l) => publishLesson(l.id, uid))
    );
    publishedLessons = results.filter((r) => r.status === 'fulfilled').length;
  }

  if (publishedBooks > 0) invalidateReadCache('textbooks');
  if (publishedUnits > 0) invalidateReadCache('units');
  if (publishedLessons > 0) invalidateReadCache('lessons');

  return { publishedBooks, publishedUnits, publishedLessons };
}

export async function publishAllActiveTextbooksAndCatalog(
  uid: string,
  preloaded?: {
    textbooks?: Textbook[];
    units?: Unit[];
    lessons?: Lesson[];
  }
): Promise<PublishCatalogSummary> {
  if (!isFirebaseConfigured || !db || !uid) {
    return { publishedBooks: 0, publishedUnits: 0, publishedLessons: 0 };
  }

  const [books, unitsList, lessonsList] = await Promise.all([
    preloaded?.textbooks ? Promise.resolve(preloaded.textbooks) : listAllTextbooks(),
    preloaded?.units ? Promise.resolve(preloaded.units) : listAllUnits(),
    preloaded?.lessons ? Promise.resolve(preloaded.lessons) : listAllLessons(),
  ]);

  const activeBooks = books.filter((b) => b.status !== 'archived');
  const activeBookIds = new Set(activeBooks.map((b) => b.id));
  const draftBooks = activeBooks.filter((b) => b.status !== 'published');

  const activeUnits = unitsList.filter(
    (u) => u.status !== 'archived' && activeBookIds.has(u.textbookId)
  );
  const activeUnitIds = new Set(activeUnits.map((u) => u.id));
  const draftUnits = activeUnits.filter((u) => u.status !== 'published');

  const activeLessons = lessonsList.filter(
    (l) =>
      l.publicationStatus !== 'archived' &&
      l.status !== 'archived' &&
      ((l.textbookId && activeBookIds.has(l.textbookId)) || activeUnitIds.has(l.unitId))
  );
  const draftLessons = activeLessons.filter((l) => l.publicationStatus !== 'published');

  let publishedBooks = 0;
  let publishedUnits = 0;
  let publishedLessons = 0;

  if (draftBooks.length > 0) {
    const res = await Promise.allSettled(draftBooks.map((b) => publishTextbook(b.id, uid)));
    publishedBooks = res.filter((r) => r.status === 'fulfilled').length;
  }
  if (draftUnits.length > 0) {
    const res = await Promise.allSettled(draftUnits.map((u) => publishUnit(u.id, uid)));
    publishedUnits = res.filter((r) => r.status === 'fulfilled').length;
  }
  if (draftLessons.length > 0) {
    const res = await Promise.allSettled(draftLessons.map((l) => publishLesson(l.id, uid)));
    publishedLessons = res.filter((r) => r.status === 'fulfilled').length;
  }

  if (publishedBooks > 0) invalidateReadCache('textbooks');
  if (publishedUnits > 0) invalidateReadCache('units');
  if (publishedLessons > 0) invalidateReadCache('lessons');

  return { publishedBooks, publishedUnits, publishedLessons };
}

export interface RepairCatalogSummary {
  repairedUnits: number;
  repairedLessons: number;
  removedUnits: number;
  removedLessons: number;
}

let sessionRepairPromise: Promise<RepairCatalogSummary> | null = null;
let sessionRepairUid: string | null = null;

function isClass1EnglishTextbook(tb: Textbook): boolean {
  const cls = (tb.classId || '').toLowerCase();
  if (cls !== 'class-1') return false;
  const sub = (tb.subjectId || '').toLowerCase();
  const title = (tb.titleEn || '').toLowerCase();
  return sub.includes('eng') || title.includes('mridang') || title.includes('english');
}

function isClass1KannadaTextbook(tb: Textbook): boolean {
  const cls = (tb.classId || '').toLowerCase();
  if (cls !== 'class-1') return false;
  const sub = (tb.subjectId || '').toLowerCase();
  const title = `${tb.titleEn || ''} ${tb.titleKn || ''}`.toLowerCase();
  return (
    sub.includes('kan') ||
    sub.includes('ಕನ್ನಡ') ||
    title.includes('savi') ||
    title.includes('ಸವಿ') ||
    title.includes('kannada')
  );
}

function normalizeSaviKannadaOcrTitle(raw?: string): string {
  return (raw || '')
    .replace(/ಹೂಜೋಟ/g, 'ಹೂದೋಟ')
    .replace(/ಆಟದ\s*ಆಟ/g, 'ಊಟದ ಆಟ')
    .replace(/ಓದುವನಮ್ಮಿ?/g, 'ಓಡುವನಮ್ಮ')
    .replace(/ಜನ್ಮ\s*ದಿನ/g, 'ಜನುಮ ದಿನ')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectMridangPart(tb: Textbook): 1 | 2 | null {
  const text = `${tb.titleEn || ''} ${tb.edition || ''}`.toLowerCase();
  if (/part\s*[-–_]?\s*(2|ii)\b/.test(text) || tb.totalPages === 48) return 2;
  if (/part\s*[-–_]?\s*(1|i)\b/.test(text) || tb.totalPages === 88) return 1;
  return null;
}

/**
 * Safely repairs Class 1 English (Mridang Part 1 & Part 2) units & lessons in Firestore once
 * per signed-in teacher session: deletes stale sub-section fragments and stray Part 2 Unit 1
 * duplicates, and sets canonical Table-of-Contents page spans and lesson sequences.
 */
export function repairClass1EnglishCatalogOnce(uid: string): Promise<RepairCatalogSummary> {
  if (!uid || !isFirebaseConfigured || !db) {
    return Promise.resolve({
      repairedUnits: 0,
      repairedLessons: 0,
      removedUnits: 0,
      removedLessons: 0,
    });
  }
  if (sessionRepairPromise && sessionRepairUid === uid) {
    return sessionRepairPromise;
  }

  sessionRepairUid = uid;
  const firestore = db;

  sessionRepairPromise = (async (): Promise<RepairCatalogSummary> => {
    const summary: RepairCatalogSummary = {
      repairedUnits: 0,
      repairedLessons: 0,
      removedUnits: 0,
      removedLessons: 0,
    };

    try {
      const [books, unitsList, lessonsList] = await Promise.all([
        listAllTextbooks(),
        listAllUnits(),
        listAllLessons(),
      ]);

      const class1EngBooks = books.filter(
        (b) => b.status !== 'archived' && isClass1EnglishTextbook(b)
      );
      if (class1EngBooks.length === 0) return summary;

      const part1Book = class1EngBooks.find((b) => detectMridangPart(b) === 1);
      const part2Book = class1EngBooks.find((b) => detectMridangPart(b) === 2);

      const pickBestLesson = (matches: Lesson[]): Lesson | undefined => {
        if (matches.length === 0) return undefined;
        return [...matches].sort((a, b) => {
          const score = (l: Lesson) =>
            (l.publicationStatus === 'published' ? 100 : 0) +
            (l.contentRef ? 40 : 0) +
            (l.titleKn ? 10 : 0) +
            (typeof l.endPage === 'number' && typeof l.startPage === 'number'
              ? Math.max(0, l.endPage - l.startPage + 1)
              : 0);
          return score(b) - score(a) || a.lessonSequence - b.lessonSequence;
        })[0];
      };

      const patchUnitRange = async (u: Unit, startPage: number, endPage: number) => {
        if (u.startPage === startPage && u.endPage === endPage) return;
        try {
          await updateDoc(doc(firestore, COLLECTIONS.units, u.id), {
            startPage,
            endPage,
            updatedBy: uid,
            updatedAt: serverTimestamp(),
          });
          summary.repairedUnits++;
        } catch {
          // Non-fatal
        }
      };

      const patchLessonCanonical = async (
        l: Lesson,
        seq: number,
        startPage: number,
        endPage: number
      ) => {
        if (
          l.lessonSequence === seq &&
          l.startPage === startPage &&
          l.endPage === endPage &&
          l.publicationStatus === 'published'
        ) {
          return;
        }
        try {
          await updateDoc(doc(firestore, COLLECTIONS.lessons, l.id), {
            lessonSequence: seq,
            startPage,
            endPage,
            status: 'published',
            publicationStatus: 'published',
            updatedBy: uid,
            updatedAt: serverTimestamp(),
          });
          summary.repairedLessons++;
        } catch {
          // Non-fatal
        }
      };

      const safeDeleteLesson = async (lessonId: string) => {
        try {
          await deleteDoc(doc(firestore, COLLECTIONS.lessons, lessonId));
          summary.removedLessons++;
        } catch {
          // Non-fatal
        }
      };

      const safeDeleteUnit = async (unitId: string) => {
        try {
          await deleteDoc(doc(firestore, COLLECTIONS.units, unitId));
          summary.removedUnits++;
        } catch {
          // Non-fatal
        }
      };

      // --- Part 1 Repair (Mridang Part - I, 88 PDF pages) ---
      if (part1Book) {
        const p1Units = unitsList.filter(
          (u) => u.status !== 'archived' && u.textbookId === part1Book.id
        );

        const unit1 = p1Units.find((u) => u.unitNumber === 1);
        if (unit1) {
          await patchUnitRange(unit1, 13, 58);
          const u1Lessons = lessonsList.filter((l) => l.unitId === unit1.id);
          const tlh = pickBestLesson(
            u1Lessons.filter((l) => /two\s+little\s+hands/i.test(l.titleEn || l.title))
          );
          const grt = pickBestLesson(
            u1Lessons.filter((l) => /\bgreetings\b/i.test(l.titleEn || l.title))
          );
          let tlhId = tlh?.id;
          let grtId = grt?.id;

          if (tlh) {
            await patchLessonCanonical(tlh, 1, 13, 26);
          } else {
            try {
              tlhId = await createLesson({
                classId: part1Book.classId,
                subjectId: part1Book.subjectId,
                textbookId: part1Book.id,
                unitId: unit1.id,
                academicYearId: part1Book.academicYearId,
                title: 'Two Little Hands',
                titleEn: 'Two Little Hands',
                titleKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು',
                description: 'Unit 1 Poem: Body parts, actions, rhymes, and early phonics.',
                startPage: 13,
                endPage: 26,
                lessonSequence: 1,
                languageMode: 'kn-en',
                publicationStatus: 'published',
                origin: 'ai_generated',
                reviewStatus: 'approved',
                uid,
              });
              summary.repairedLessons++;
            } catch {
              // Non-fatal
            }
          }

          if (grt) {
            await patchLessonCanonical(grt, 2, 27, 58);
          } else {
            try {
              grtId = await createLesson({
                classId: part1Book.classId,
                subjectId: part1Book.subjectId,
                textbookId: part1Book.id,
                unitId: unit1.id,
                academicYearId: part1Book.academicYearId,
                title: 'Greetings',
                titleEn: 'Greetings',
                titleKn: 'ಶುಭಾಶಯಗಳು ಮತ್ತು ವಿನಯದ ಮಾತುಗಳು',
                description: 'Unit 1 Story & Rhymes: Daily greetings, Hop a Little, My Family, and The Sparrow Family.',
                startPage: 27,
                endPage: 58,
                lessonSequence: 2,
                languageMode: 'kn-en',
                publicationStatus: 'published',
                origin: 'ai_generated',
                reviewStatus: 'approved',
                uid,
              });
              summary.repairedLessons++;
            } catch {
              // Non-fatal
            }
          }

          const keepIds = new Set([tlhId, grtId].filter(Boolean) as string[]);
          if (keepIds.size >= 2) {
            for (const l of u1Lessons) {
              if (keepIds.has(l.id)) continue;
              const title = `${l.titleEn || ''} ${l.title || ''}`.toLowerCase();
              const isFragment =
                /parts\s+of\s+the\s+body|alphabet\s*(?:and|&)\s*phonics|hop\s+a\s+little|picture\s+talk|my\s+family|sparrow\s+family|washing\s+hands|two\s+little\s+hands|\bgreetings\b/i.test(
                  title
                ) ||
                (typeof l.startPage === 'number' &&
                  typeof l.endPage === 'number' &&
                  l.startPage >= 13 &&
                  l.endPage <= 58);
              if (isFragment) {
                await safeDeleteLesson(l.id);
              }
            }
          }
        }

        const unit2 = p1Units.find((u) => u.unitNumber === 2);
        if (unit2) {
          await patchUnitRange(unit2, 59, 88);
          const u2Lessons = lessonsList.filter((l) => l.unitId === unit2.id);
          const pic = pickBestLesson(
            u2Lessons.filter((l) => /picture\s+time/i.test(l.titleEn || l.title))
          );
          const cap = pickBestLesson(
            u2Lessons.filter((l) => /cap[-\s]*seller/i.test(l.titleEn || l.title))
          );
          if (pic) await patchLessonCanonical(pic, 1, 59, 65);
          if (cap) await patchLessonCanonical(cap, 2, 66, 88);

          const keepIds = new Set([pic?.id, cap?.id].filter(Boolean) as string[]);
          if (keepIds.size >= 2) {
            for (const l of u2Lessons) {
              if (keepIds.has(l.id)) continue;
              const title = `${l.titleEn || ''} ${l.title || ''}`.toLowerCase();
              const isFragment =
                /fun\s+with\s+numbers|five\s+little\s+monkeys|butterflies|catch\s+me\s+if\s+you\s+can|picture\s+time|cap[-\s]*seller/i.test(
                  title
                ) ||
                (typeof l.startPage === 'number' &&
                  typeof l.endPage === 'number' &&
                  l.startPage >= 59 &&
                  l.endPage <= 88);
              if (isFragment) {
                await safeDeleteLesson(l.id);
              }
            }
          }
        }
      }

      // --- Part 2 Repair (Mridang Part - II, 48 PDF pages) ---
      if (part2Book) {
        const p2Units = unitsList.filter(
          (u) => u.status !== 'archived' && u.textbookId === part2Book.id
        );

        // Remove stray Unit 1 ("My Family and Me") copied into Part 2
        for (const u of p2Units) {
          if (
            u.unitNumber === 1 ||
            /my\s+family\s+and\s+me/i.test(`${u.titleEn || ''} ${u.title || ''}`)
          ) {
            const strayLessons = lessonsList.filter((l) => l.unitId === u.id);
            for (const sl of strayLessons) {
              await safeDeleteLesson(sl.id);
            }
            await safeDeleteUnit(u.id);
          }
        }

        const p2Unit2 = p2Units.find((u) => u.unitNumber === 2);
        if (p2Unit2) {
          await patchUnitRange(p2Unit2, 5, 13);
          const u2Lessons = lessonsList.filter((l) => l.unitId === p2Unit2.id);
          const farm = pickBestLesson(
            u2Lessons.filter((l) => /^a\s+farm$|\bfarm\b/i.test((l.titleEn || l.title || '').trim()))
          );
          if (farm) {
            await patchLessonCanonical(farm, 1, 5, 13);
            for (const l of u2Lessons) {
              if (l.id === farm.id) continue;
              const title = `${l.titleEn || ''} ${l.title || ''}`.toLowerCase();
              if (
                /animals\s+and\s+birds|let\s+us\s+speak|fun\s+time|\bfarm\b/i.test(title) ||
                (typeof l.startPage === 'number' &&
                  typeof l.endPage === 'number' &&
                  l.startPage >= 5 &&
                  l.endPage <= 13)
              ) {
                await safeDeleteLesson(l.id);
              }
            }
          }
        }

        const p2Unit3 = p2Units.find((u) => u.unitNumber === 3);
        if (p2Unit3) {
          await patchUnitRange(p2Unit3, 14, 35);
          const u3Lessons = lessonsList.filter((l) => l.unitId === p2Unit3.id);
          const fwp = pickBestLesson(
            u3Lessons.filter((l) => {
              const t = (l.titleEn || l.title || '').toLowerCase();
              return /fun\s+with\s+pictures/.test(t) && !/fruits\s+for\s+all/.test(t);
            })
          );
          const fwe = pickBestLesson(
            u3Lessons.filter((l) => {
              const t = (l.titleEn || l.title || '').toLowerCase();
              return /the\s+food\s+we\s+eat/.test(t) && !/riddles/.test(t);
            })
          );
          if (fwp) await patchLessonCanonical(fwp, 1, 14, 27);
          if (fwe) await patchLessonCanonical(fwe, 2, 28, 35);

          const keepIds = new Set([fwp?.id, fwe?.id].filter(Boolean) as string[]);
          if (keepIds.size > 0) {
            for (const l of u3Lessons) {
              if (keepIds.has(l.id)) continue;
              const title = `${l.titleEn || ''} ${l.title || ''}`.toLowerCase();
              if (
                /fruits\s+for\s+all|visit\s+to\s+the\s+market|riddles|fun\s+with\s+pictures|the\s+food\s+we\s+eat/i.test(
                  title
                ) ||
                (typeof l.startPage === 'number' &&
                  typeof l.endPage === 'number' &&
                  l.startPage >= 14 &&
                  l.endPage <= 35)
              ) {
                await safeDeleteLesson(l.id);
              }
            }
          }
        }

        const p2Unit4 = p2Units.find((u) => u.unitNumber === 4);
        if (p2Unit4) {
          await patchUnitRange(p2Unit4, 36, 48);
          const u4Lessons = lessonsList.filter((l) => l.unitId === p2Unit4.id);
          const seasons = pickBestLesson(
            u4Lessons.filter((l) => /the\s+four\s+seasons/i.test(l.titleEn || l.title || ''))
          );
          const rainbow = pickBestLesson(
            u4Lessons.filter((l) => /anandi.?s?\s+rainbow/i.test(l.titleEn || l.title || ''))
          );
          if (seasons) await patchLessonCanonical(seasons, 1, 36, 40);
          if (rainbow) await patchLessonCanonical(rainbow, 2, 41, 48);

          const keepIds = new Set([seasons?.id, rainbow?.id].filter(Boolean) as string[]);
          if (keepIds.size > 0) {
            for (const l of u4Lessons) {
              if (keepIds.has(l.id)) continue;
              const title = `${l.titleEn || ''} ${l.title || ''}`.toLowerCase();
              if (
                /summer.*winter|winter.*monsoon|four\s+seasons|rainbow/i.test(title) ||
                (typeof l.startPage === 'number' &&
                  typeof l.endPage === 'number' &&
                  l.startPage >= 36 &&
                  l.endPage <= 48)
              ) {
                await safeDeleteLesson(l.id);
              }
            }
          }
        }
      }

      if (
        summary.repairedUnits > 0 ||
        summary.repairedLessons > 0 ||
        summary.removedUnits > 0 ||
        summary.removedLessons > 0
      ) {
        invalidateReadCache('units', 'lessons', 'textbooks');
      }
    } catch {
      // Non-fatal catalog repair
    }

    return summary;
  })();

  return sessionRepairPromise;
}

let sessionKannadaRepairPromise: Promise<RepairCatalogSummary> | null = null;
let sessionKannadaRepairUid: string | null = null;

/**
 * Normalizes OCR typos in Class 1 Savi Kannada units & lessons in Firestore once
 * per signed-in teacher session so titles like "ಊಟದ ಆಟ", "ನನ್ನ ಹೂದೋಟ",
 * "ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ", and "ಜನ್ಮ ದಿನ" match cleanly without Part 1/2 drift.
 */
export function repairClass1KannadaCatalogOnce(uid: string): Promise<RepairCatalogSummary> {
  if (!uid || !isFirebaseConfigured || !db) {
    return Promise.resolve({
      repairedUnits: 0,
      repairedLessons: 0,
      removedUnits: 0,
      removedLessons: 0,
    });
  }
  if (sessionKannadaRepairPromise && sessionKannadaRepairUid === uid) {
    return sessionKannadaRepairPromise;
  }

  sessionKannadaRepairUid = uid;
  const firestore = db;

  sessionKannadaRepairPromise = (async (): Promise<RepairCatalogSummary> => {
    const summary: RepairCatalogSummary = {
      repairedUnits: 0,
      repairedLessons: 0,
      removedUnits: 0,
      removedLessons: 0,
    };

    try {
      const [books, unitsList, lessonsList] = await Promise.all([
        listAllTextbooks(),
        listAllUnits(),
        listAllLessons(),
      ]);

      const class1KanBooks = books.filter(
        (b) => b.status !== 'archived' && isClass1KannadaTextbook(b)
      );
      if (class1KanBooks.length === 0) return summary;

      const detectKanPart = (tb: Textbook): 1 | 2 | null => {
        const text = `${tb.titleEn || ''} ${tb.titleKn || ''} ${tb.edition || ''}`.toLowerCase();
        if (/(?:part|ಭಾಗ)\s*[-–_]?\s*(2|ii|೨)\b/.test(text) || tb.totalPages === 72) return 2;
        if (/(?:part|ಭಾಗ)\s*[-–_]?\s*(1|i|೧)\b/.test(text) || tb.totalPages === 104) return 1;
        return null;
      };

      const part1Book = class1KanBooks.find((b) => detectKanPart(b) === 1);
      const part2Book = class1KanBooks.find((b) => detectKanPart(b) === 2);

      const pickBestLesson = (matches: Lesson[]): Lesson | undefined => {
        if (matches.length === 0) return undefined;
        return [...matches].sort((a, b) => {
          const score = (l: Lesson) =>
            (l.publicationStatus === 'published' ? 100 : 0) +
            (l.contentRef ? 40 : 0) +
            (l.titleKn ? 10 : 0) +
            (typeof l.endPage === 'number' && typeof l.startPage === 'number'
              ? Math.max(0, l.endPage - l.startPage + 1)
              : 0);
          return score(b) - score(a) || a.lessonSequence - b.lessonSequence;
        })[0];
      };

      const safeDeleteLesson = async (lessonId: string) => {
        try {
          await deleteDoc(doc(firestore, COLLECTIONS.lessons, lessonId));
          summary.removedLessons++;
        } catch {
          // Non-fatal
        }
      };

      const safeDeleteUnit = async (unitId: string) => {
        try {
          await deleteDoc(doc(firestore, COLLECTIONS.units, unitId));
          summary.removedUnits++;
        } catch {
          // Non-fatal
        }
      };

      const PART1_CANONICAL: Array<{
        seq: number;
        title: string;
        sp: number;
        ep: number;
        rx: RegExp;
      }> = [
        { seq: 1, title: 'ವಂದನೆ (ಪದ್ಯ)', sp: 16, ep: 20, rx: /ವಂದನೆ|ತಾಯಿ|ವೈದ್ಯ|vandane/i },
        { seq: 2, title: 'ಸಹಕಾರ (ಗದ್ಯ)', sp: 21, ep: 25, rx: /ಸಹಕಾರ|ರಾಗಿ|ಕೋಳಿ|sahakara/i },
        { seq: 3, title: 'ಊಟದ ಆಟ (ಪದ್ಯ)', sp: 26, ep: 29, rx: /ಊಟದ\s*ಆಟ|ಆಟದ\s*ಆಟ|ಬಾಳೆಲೆ|ootada/i },
        { seq: 4, title: 'ಹೂದೋಟ (ಗದ್ಯ)', sp: 30, ep: 35, rx: /ಹೂದೋಟ|ಹೂಜೋಟ|ಸುಮಾ|hoodota/i },
        { seq: 5, title: 'ರೇಖಾಭ್ಯಾಸ ಪಾಠಗಳು', sp: 36, ep: 44, rx: /ರೇಖಾಭ್ಯಾಸ|ತೋಚಿದಂತೆ\s*ಗೀಚು|rekha/i },
        { seq: 6, title: 'ಬೇಸಿಗೆ ರಜೆಯಲಿ (ಪದ್ಯ)', sp: 45, ep: 48, rx: /ಬೇಸಿಗೆ\s*ರಜೆಯಲಿ|ಬೇಸಿಗೆ|besige/i },
        { seq: 7, title: 'ಕೋತಿ ಮತ್ತು ಅಳಿಲು (ಗದ್ಯ)', sp: 49, ep: 52, rx: /ಕೋತಿ\s*ಮತ್ತು\s*ಅಳಿಲು|ಮಂಗಣ್ಣ|kothi/i },
        { seq: 8, title: 'ಪದ ಓದು – ಅಕ್ಷರ ಕಲಿ', sp: 53, ep: 103, rx: /ಪದ\s*ಓದು|ಅಕ್ಷರ\s*ಕಲಿ|ವರ್ಣಮಾಲೆ|akshara/i },
      ];

      const PART2_CANONICAL: Array<{
        seq: number;
        title: string;
        sp: number;
        ep: number;
        rx: RegExp;
      }> = [
        { seq: 1, title: 'ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ (ಪದ್ಯ)', sp: 3, ep: 6, rx: /ಚಂದಿರನೇತಕೆ|ಚಂದಿರ|ಓದುವನಮ್ಮ|chandira/i },
        { seq: 2, title: 'ಗುಣಿತಾಕ್ಷರಗಳು', sp: 7, ep: 27, rx: /ಗುಣಿತಾಕ್ಷರ|ಕಮಲ.*ಕೌದಿ|gunita/i },
        { seq: 3, title: 'ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ (ಗದ್ಯ)', sp: 28, ep: 35, rx: /ವಿವೇಕಾನಂದ|ಜನುಮ\s*ದಿನ|ಜನ್ಮ\s*ದಿನ|vivekananda/i },
        { seq: 4, title: 'ಒತ್ತಕ್ಷರಗಳು', sp: 36, ep: 46, rx: /ಒತ್ತಕ್ಷರ|ಸಜಾತೀಯ|ವಿಜಾತೀಯ|ottakshara/i },
        { seq: 5, title: 'ಅಬ್ಬಾಸ್ ಹಣ್ಣಿನ ಅಂಗಡಿ (ಗದ್ಯ)', sp: 47, ep: 53, rx: /ಅಬ್ಬಾಸ್|ಹಣ್ಣಿನ\s*ಅಂಗಡಿ|abbas/i },
        { seq: 6, title: 'ಮೊಲದ ಮರಿ (ಪದ್ಯ)', sp: 54, ep: 57, rx: /ಮೊಲದ\s*ಮರಿ|ಚುಪುಕೆ|molada/i },
        { seq: 7, title: 'ಶಂಕರಪ್ಪನ ಮನೆ (ಗದ್ಯ)', sp: 58, ep: 61, rx: /ಶಂಕರಪ್ಪ|ವೀಣಾ|ಮಹಾದೇವ|shankarappa/i },
        { seq: 8, title: 'ಕೈ ತೊಳೆಯಬೇಕು (ಗದ್ಯ)', sp: 62, ep: 65, rx: /ಕೈ\s*ತೊಳೆಯಬೇಕು|ಆಶಾ|ಉದಯ|tholeyabeku/i },
        { seq: 9, title: 'ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ? (ಗದ್ಯ)', sp: 66, ep: 70, rx: /ಸಿಗಡಿ|ಬೆಸ್ತ|sigadi/i },
      ];

      const repairSinglePartBook = async (
        book: Textbook,
        unitNumber: number,
        unitTitle: string,
        unitStart: number,
        unitEnd: number,
        canonicalLessons: Array<{ seq: number; title: string; sp: number; ep: number; rx: RegExp }>
      ) => {
        const bookUnits = unitsList.filter(
          (u) => u.status !== 'archived' && u.textbookId === book.id
        );
        const maxBookPage =
          typeof book.totalPages === 'number' && book.totalPages > 0 ? book.totalPages : unitEnd;
        const clampedUnitEnd = Math.min(maxBookPage, unitEnd);

        // Collect all lessons belonging to this book across all its units so we keep the richest matches
        const bookUnitIds = new Set(bookUnits.map((u) => u.id));
        const allBookLessons = lessonsList.filter(
          (l) => l.textbookId === book.id || bookUnitIds.has(l.unitId)
        );

        let primaryUnit = [...bookUnits].sort((a, b) => {
          const aCount = allBookLessons.filter((l) => l.unitId === a.id).length;
          const bCount = allBookLessons.filter((l) => l.unitId === b.id).length;
          return bCount - aCount || a.unitNumber - b.unitNumber;
        })[0];

        if (!primaryUnit) {
          const createdId = await createUnit({
            classId: book.classId,
            subjectId: book.subjectId,
            textbookId: book.id,
            academicYearId: book.academicYearId,
            unitNumber,
            title: unitTitle,
            titleEn: unitTitle,
            titleKn: unitTitle,
            startPage: unitStart,
            endPage: clampedUnitEnd,
            displayOrder: unitNumber,
            status: 'published',
            sourceDocumentId: book.sourceDocumentId,
            origin: 'ai_generated',
            reviewStatus: 'approved',
            uid,
          });
          summary.repairedUnits++;
          primaryUnit = {
            id: createdId,
            classId: book.classId,
            subjectId: book.subjectId,
            textbookId: book.id,
            academicYearId: book.academicYearId,
            unitNumber,
            slug: `unit-${unitNumber}`,
            title: unitTitle,
            titleEn: unitTitle,
            titleKn: unitTitle,
            startPage: unitStart,
            endPage: clampedUnitEnd,
            displayOrder: unitNumber,
            status: 'published',
            sourceDocumentId: book.sourceDocumentId,
            origin: 'ai_generated',
            reviewStatus: 'approved',
            createdBy: uid,
            createdAt: book.createdAt,
            updatedBy: uid,
            updatedAt: book.updatedAt,
          };
        } else if (
          primaryUnit.unitNumber !== unitNumber ||
          primaryUnit.title !== unitTitle ||
          primaryUnit.titleKn !== unitTitle ||
          primaryUnit.startPage !== unitStart ||
          primaryUnit.endPage !== clampedUnitEnd
        ) {
          try {
            await updateDoc(doc(firestore, COLLECTIONS.units, primaryUnit.id), {
              unitNumber,
              displayOrder: unitNumber,
              title: unitTitle,
              titleEn: unitTitle,
              titleKn: unitTitle,
              startPage: unitStart,
              endPage: clampedUnitEnd,
              status: 'published',
              updatedBy: uid,
              updatedAt: serverTimestamp(),
            });
            summary.repairedUnits++;
          } catch {
            // Non-fatal
          }
        }

        const keptLessonIds = new Set<string>();
        const usedIds = new Set<string>();

        for (const canon of canonicalLessons) {
          const sp = Math.min(maxBookPage, canon.sp);
          const ep = Math.max(sp, Math.min(maxBookPage, canon.ep));

          // First match by title regex; fallback by exact/close sequence if title was corrupted Nudi text
          let match = pickBestLesson(
            allBookLessons.filter((l) => {
              if (usedIds.has(l.id)) return false;
              const hay = normalizeSaviKannadaOcrTitle(
                `${l.titleKn || ''} ${l.titleEn || ''} ${l.title || ''}`
              );
              return canon.rx.test(hay);
            })
          );

          if (!match) {
            match = pickBestLesson(
              allBookLessons.filter(
                (l) => !usedIds.has(l.id) && l.lessonSequence === canon.seq
              )
            );
          }

          if (match) {
            usedIds.add(match.id);
            keptLessonIds.add(match.id);
            const needsPatch =
              match.unitId !== primaryUnit.id ||
              match.title !== canon.title ||
              match.titleEn !== canon.title ||
              match.titleKn !== canon.title ||
              match.lessonSequence !== canon.seq ||
              match.startPage !== sp ||
              match.endPage !== ep ||
              match.publicationStatus !== 'published';
            if (needsPatch) {
              try {
                await updateDoc(doc(firestore, COLLECTIONS.lessons, match.id), {
                  unitId: primaryUnit.id,
                  textbookId: book.id,
                  title: canon.title,
                  titleEn: canon.title,
                  titleKn: canon.title,
                  lessonSequence: canon.seq,
                  startPage: sp,
                  endPage: ep,
                  languageMode: 'kn',
                  publicationStatus: 'published',
                  updatedBy: uid,
                  updatedAt: serverTimestamp(),
                });
                summary.repairedLessons++;
              } catch {
                // Non-fatal
              }
            }
          } else {
            try {
              const newId = await createLesson({
                classId: book.classId,
                subjectId: book.subjectId,
                textbookId: book.id,
                unitId: primaryUnit.id,
                academicYearId: book.academicYearId,
                title: canon.title,
                titleEn: canon.title,
                titleKn: canon.title,
                startPage: sp,
                endPage: ep,
                lessonSequence: canon.seq,
                languageMode: 'kn',
                publicationStatus: 'published',
                origin: 'ai_generated',
                reviewStatus: 'approved',
                uid,
              });
              keptLessonIds.add(newId);
              summary.repairedLessons++;
            } catch {
              // Non-fatal
            }
          }
        }

        // Delete any duplicate or misread fragment lessons inside this textbook
        for (const l of allBookLessons) {
          if (!keptLessonIds.has(l.id)) {
            await safeDeleteLesson(l.id);
          }
        }

        // Delete extra fragmented units inside this single-unit Part textbook
        for (const u of bookUnits) {
          if (u.id !== primaryUnit.id) {
            await safeDeleteUnit(u.id);
          }
        }
      };

      if (part1Book) {
        await repairSinglePartBook(
          part1Book,
          1,
          'ಸವಿ ಕನ್ನಡ ಭಾಗ–1 (ಪಾಠಗಳು 1–8)',
          16,
          103,
          PART1_CANONICAL
        );
      }
      if (part2Book) {
        await repairSinglePartBook(
          part2Book,
          2,
          'ಸವಿ ಕನ್ನಡ ಭಾಗ–2 (ಪಾಠಗಳು 9–17)',
          3,
          70,
          PART2_CANONICAL
        );
      }

      // Normalize any remaining un-matched Class 1 Kannada books (e.g. generic OCR typos)
      const handledBookIds = new Set([part1Book?.id, part2Book?.id].filter(Boolean) as string[]);
      for (const u of unitsList) {
        if (!u || u.status === 'archived' || handledBookIds.has(u.textbookId)) continue;
        if (!class1KanBooks.some((b) => b.id === u.textbookId)) continue;
        const cleanTitle = normalizeSaviKannadaOcrTitle(u.title);
        const cleanEn = normalizeSaviKannadaOcrTitle(u.titleEn);
        const cleanKn = normalizeSaviKannadaOcrTitle(
          u.titleKn || (/[\u0C80-\u0CFF]/.test(u.title) ? u.title : '')
        );
        if (
          cleanTitle !== (u.title || '').trim() ||
          cleanEn !== (u.titleEn || '').trim() ||
          (cleanKn && cleanKn !== (u.titleKn || '').trim())
        ) {
          try {
            await updateDoc(doc(firestore, COLLECTIONS.units, u.id), {
              title: cleanTitle || u.title,
              titleEn: cleanEn || u.titleEn,
              ...(cleanKn ? { titleKn: cleanKn } : {}),
              updatedBy: uid,
              updatedAt: serverTimestamp(),
            });
            summary.repairedUnits++;
          } catch {
            // Non-fatal
          }
        }
      }

      if (
        summary.repairedUnits > 0 ||
        summary.repairedLessons > 0 ||
        summary.removedUnits > 0 ||
        summary.removedLessons > 0
      ) {
        invalidateReadCache('units', 'lessons', 'textbooks');
      }
    } catch {
      // Non-fatal Kannada repair
    }

    return summary;
  })();

  return sessionKannadaRepairPromise;
}

let sessionAutoPublishPromise: Promise<PublishCatalogSummary> | null = null;
let sessionAutoPublishUid: string | null = null;

/**
 * Deduplicated once-per-session publisher for signed-in teachers so all active
 * Part 1 & Part 2 textbooks and their synced units/lessons immediately appear in Student Hub.
 */
export function ensureActiveTextbooksPublishedOnce(uid: string): Promise<PublishCatalogSummary> {
  if (!uid || !isFirebaseConfigured || !db) {
    return Promise.resolve({ publishedBooks: 0, publishedUnits: 0, publishedLessons: 0 });
  }
  if (sessionAutoPublishPromise && sessionAutoPublishUid === uid) {
    return sessionAutoPublishPromise;
  }
  sessionAutoPublishUid = uid;
  sessionAutoPublishPromise = (async () => {
    await repairClass1EnglishCatalogOnce(uid);
    await repairClass1KannadaCatalogOnce(uid);
    return publishAllActiveTextbooksAndCatalog(uid);
  })().catch(() => ({
    publishedBooks: 0,
    publishedUnits: 0,
    publishedLessons: 0,
  }));
  return sessionAutoPublishPromise;
}


