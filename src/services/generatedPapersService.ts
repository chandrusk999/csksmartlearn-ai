import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type { GeneratedEnglishPaper, PaperKind } from '../utils/class1EnglishPaperEngine';

export interface SavedPaperRecord {
  id: string;
  classId: string;
  subjectId: string;
  paperKind: PaperKind;
  examType?: 'FA' | 'SA';
  status?: 'draft' | 'published';
  schoolName?: string;
  durationLabel?: string;
  worksheetMode?: string;
  title: string;
  academicYear: string;
  paperDate: string;
  unitNumbers: number[];
  lessonKeys: string[];
  lessonTitles: string[];
  totalMarks: number;
  totalQuestions: number;
  paper: GeneratedEnglishPaper;
  savedAtIso: string;
  storageSource: 'firestore' | 'local';
}

const COLLECTION = 'generatedPapers';
const LOCAL_KEY = 'smart_learn_c1_eng_saved_papers_v1';
const LOCAL_UNIVERSAL_KEY = 'smart_learn_universal_exam_papers_v1';
const LOCAL_PACING_KEY = 'smart_learn_c1_eng_lesson_pacing_v1';

export interface LessonPacingOverride {
  completed: boolean;
  date: string; // YYYY-MM-DD
}

export function loadLessonPacingOverrides(): Record<string, LessonPacingOverride> {
  try {
    const raw = localStorage.getItem(LOCAL_PACING_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LessonPacingOverride>) : {};
  } catch {
    return {};
  }
}

export function saveLessonPacingOverrides(map: Record<string, LessonPacingOverride>): void {
  try {
    localStorage.setItem(LOCAL_PACING_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota
  }
}

function readLocalPapers(storageKey = LOCAL_KEY): SavedPaperRecord[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as SavedPaperRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalPapers(items: SavedPaperRecord[], storageKey = LOCAL_KEY): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items.slice(0, 50)));
  } catch {
    // ignore storage quota
  }
}

export async function saveExamPaperToBank(params: {
  paper: GeneratedEnglishPaper;
  classId: string;
  subjectId: string;
  examType?: 'FA' | 'SA';
  status: 'draft' | 'published';
  teacherUid: string | null;
}): Promise<SavedPaperRecord> {
  const { paper, classId, subjectId, examType, status, teacherUid } = params;
  const safeId = paper.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `paper-${Date.now()}`;
  const paperJson = JSON.stringify(paper);
  const paperDate = /^\d{4}-\d{2}-\d{2}$/.test(paper.paperDate)
    ? paper.paperDate
    : new Date().toISOString().slice(0, 10);

  const localRecord: SavedPaperRecord = {
    id: safeId,
    classId: classId || 'class-1',
    subjectId: subjectId || 'english',
    paperKind: paper.paperKind,
    examType,
    status,
    schoolName: paper.schoolName.slice(0, 160),
    durationLabel: paper.timeLabel.slice(0, 40),
    worksheetMode: paper.worksheetMode,
    title: paper.title.slice(0, 200),
    academicYear: paper.academicYear.slice(0, 24),
    paperDate,
    unitNumbers: paper.selectedUnitNumbers.slice(0, 30),
    lessonKeys: paper.selectedLessonKeys.slice(0, 60),
    lessonTitles: paper.selectedLessonTitles.slice(0, 60),
    totalMarks: Math.max(1, Math.min(100, Math.round(paper.totalMarks))),
    totalQuestions: Math.max(1, Math.min(120, Math.round(paper.validation.totalQuestions || 1))),
    paper,
    savedAtIso: new Date().toISOString(),
    storageSource: 'local',
  };

  if (isFirebaseConfigured && db && teacherUid && paperJson.length <= 390000) {
    try {
      const payload: Record<string, unknown> = {
        classId: localRecord.classId,
        subjectId: localRecord.subjectId,
        paperKind: localRecord.paperKind,
        status,
        schoolName: localRecord.schoolName,
        durationLabel: localRecord.durationLabel,
        title: localRecord.title,
        academicYear: localRecord.academicYear,
        paperDate,
        unitNumbers: localRecord.unitNumbers,
        lessonKeys: localRecord.lessonKeys,
        lessonTitles: localRecord.lessonTitles,
        totalMarks: localRecord.totalMarks,
        totalQuestions: localRecord.totalQuestions,
        paperJson,
        createdBy: teacherUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (examType) payload.examType = examType;
      if (paper.worksheetMode) payload.worksheetMode = paper.worksheetMode.slice(0, 40);

      await setDoc(doc(db, COLLECTION, safeId), payload);
      const saved: SavedPaperRecord = { ...localRecord, storageSource: 'firestore' };
      const existing = readLocalPapers(LOCAL_UNIVERSAL_KEY).filter((p) => p.id !== safeId);
      writeLocalPapers([saved, ...existing], LOCAL_UNIVERSAL_KEY);
      return saved;
    } catch (error) {
      console.warn('Could not save exam paper to Firestore, saved locally instead:', error);
    }
  }

  const existing = readLocalPapers(LOCAL_UNIVERSAL_KEY).filter((p) => p.id !== safeId);
  writeLocalPapers([localRecord, ...existing], LOCAL_UNIVERSAL_KEY);
  return localRecord;
}

export async function listSavedExamPapers(filter?: {
  classId?: string;
  subjectId?: string;
}): Promise<SavedPaperRecord[]> {
  const local = [...readLocalPapers(LOCAL_UNIVERSAL_KEY), ...readLocalPapers(LOCAL_KEY)];
  let remote: SavedPaperRecord[] = [];

  if (isFirebaseConfigured && db) {
    try {
      const q =
        filter?.classId && filter?.subjectId
          ? query(
              collection(db, COLLECTION),
              where('classId', '==', filter.classId),
              where('subjectId', '==', filter.subjectId),
              limit(60)
            )
          : query(collection(db, COLLECTION), limit(80));
      const snap = await getDocs(q);
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        try {
          const parsed = JSON.parse(String(data.paperJson || '{}')) as GeneratedEnglishPaper;
          if (!parsed?.groups) return;
          remote.push({
            id: docSnap.id,
            classId: String(data.classId || 'class-1'),
            subjectId: String(data.subjectId || 'english'),
            paperKind: data.paperKind as PaperKind,
            examType: data.examType === 'FA' || data.examType === 'SA' ? data.examType : undefined,
            status: data.status === 'published' ? 'published' : 'draft',
            schoolName: typeof data.schoolName === 'string' ? data.schoolName : parsed.schoolName,
            durationLabel: typeof data.durationLabel === 'string' ? data.durationLabel : parsed.timeLabel,
            worksheetMode: typeof data.worksheetMode === 'string' ? data.worksheetMode : undefined,
            title: String(data.title || parsed.title),
            academicYear: String(data.academicYear || '2026–27'),
            paperDate: String(data.paperDate || ''),
            unitNumbers: Array.isArray(data.unitNumbers) ? data.unitNumbers : [],
            lessonKeys: Array.isArray(data.lessonKeys) ? data.lessonKeys : [],
            lessonTitles: Array.isArray(data.lessonTitles) ? data.lessonTitles : [],
            totalMarks: Number(data.totalMarks || parsed.totalMarks),
            totalQuestions: Number(data.totalQuestions || parsed.validation?.totalQuestions || 0),
            paper: parsed,
            savedAtIso: parsed.createdAtIso || new Date().toISOString(),
            storageSource: 'firestore',
          });
        } catch {
          // skip malformed doc
        }
      });
    } catch (error) {
      console.warn('Could not list saved exam papers from Firestore:', error);
    }
  }

  const byId = new Map<string, SavedPaperRecord>();
  for (const item of local) byId.set(item.id, item);
  for (const item of remote) byId.set(item.id, item);

  return Array.from(byId.values())
    .filter((p) => {
      if (filter?.classId && p.classId !== filter.classId) return false;
      if (filter?.subjectId && p.subjectId !== filter.subjectId) return false;
      return true;
    })
    .sort((a, b) => b.savedAtIso.localeCompare(a.savedAtIso));
}

export async function deleteSavedExamPaper(paperId: string): Promise<void> {
  writeLocalPapers(readLocalPapers(LOCAL_UNIVERSAL_KEY).filter((p) => p.id !== paperId), LOCAL_UNIVERSAL_KEY);
  writeLocalPapers(readLocalPapers(LOCAL_KEY).filter((p) => p.id !== paperId), LOCAL_KEY);
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, COLLECTION, paperId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COLLECTION}/${paperId}`);
    }
  }
}

export async function saveGeneratedPaperToBank(
  paper: GeneratedEnglishPaper,
  teacherUid: string | null
): Promise<SavedPaperRecord> {
  return saveExamPaperToBank({
    paper,
    classId: 'class-1',
    subjectId: 'english',
    status: 'draft',
    teacherUid,
  });
}

export async function listSavedClass1EnglishPapers(): Promise<SavedPaperRecord[]> {
  return listSavedExamPapers({ classId: 'class-1', subjectId: 'english' });
}

export async function deleteSavedClass1EnglishPaper(paperId: string): Promise<void> {
  return deleteSavedExamPaper(paperId);
}
