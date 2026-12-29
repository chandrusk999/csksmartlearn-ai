import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  FileCheck2,
  FileText,
  FolderOpen,
  GraduationCap,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { TieredUnitTestStudio } from '../../components/student/TieredUnitTestStudio';
import {
  FaSaExamBuilderPanel,
  SavedExamPapersBankPanel,
  type UnitLessonGroup,
} from '../../components/teacher/FaSaExamBuilderPanel';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  buildCuratedClass1EnglishPackage,
  isClass1EnglishContext,
} from '../../data/class1EnglishCurated';
import {
  CLASS_1_ENGLISH_LESSONS,
  CLASS_1_ENGLISH_UNITS,
  getClass1EnglishLessonPackage,
} from '../../data/class1EnglishIndex';
import {
  buildCuratedClass1KannadaPackage,
  isClass1KannadaContext,
} from '../../data/class1KannadaCurated';
import {
  listAllClasses,
  listAllClassSubjects,
  listAllLessons,
  listAllSubjects,
  listAllUnits,
} from '../../services/database';
import {
  listSavedExamPapers,
  saveExamPaperToBank,
  type SavedPaperRecord,
} from '../../services/generatedPapersService';
import { listLessonLearningPackages } from '../../services/step4Database';
import type { AcademicClass, ClassSubject, Lesson, Subject, Unit } from '../../types/models';
import type { LessonLearningPackage } from '../../types/step4';
import type { GeneratedEnglishPaper } from '../../utils/class1EnglishPaperEngine';
import { isKannadaPackage, isKannadaSubject } from '../../utils/kannadaSubject';
import {
  filterClassesForTeacher,
  filterSubjectsForTeacher,
  getClassDisplayLabel,
  getSubjectDisplayLabel,
} from '../../utils/teacherScope';
import { Class1EnglishPaperGeneratorPage } from './Class1EnglishPaperGeneratorPage';

type HubMode = 'lesson' | 'fa' | 'sa' | 'saved';

interface ResolvedLessonPaperOption {
  lessonId: string;
  label: string;
  labelKn?: string;
  sequence: number;
  unitId?: string;
  unitNumber: number;
  unitTitle: string;
  pkg: LessonLearningPackage;
  sourceLabel: string;
}

function isClass1Record(cls: AcademicClass | undefined): boolean {
  if (!cls) return false;
  if (Number(cls.gradeNumber) === 1) return true;
  const hay = `${cls.slug || ''} ${cls.nameEn || ''} ${cls.id || ''}`.toLowerCase();
  return /\bclass[-_\s]?1\b|\b1st\b|\bgrade[-_\s]?1\b/.test(hay);
}

function isEnglishSubjectRecord(subj: Subject | undefined): boolean {
  if (!subj) return false;
  const hay = `${subj.code || ''} ${subj.slug || ''} ${subj.nameEn || ''} ${subj.id || ''}`.toLowerCase();
  return hay.includes('english') || /\beng\b/.test(hay);
}

function isKannadaSubjectRecord(subj: Subject | undefined): boolean {
  if (!subj) return false;
  return isKannadaSubject(
    `${subj.code || ''} ${subj.slug || ''} ${subj.nameEn || ''} ${subj.nameKn || ''} ${subj.id || ''}`
  );
}

export function QuestionPaperHubPage() {
  const { firebaseUser, profile, isStaffTeacher, isCodeOnlyTeacher } = useAuth();
  const { language } = useLanguage();
  const { showToast } = useToast();
  const isUiKannada = language === 'kn';

  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [packages, setPackages] = useState<LessonLearningPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [hubMode, setHubMode] = useState<HubMode>('lesson');

  const [savedPapers, setSavedPapers] = useState<SavedPaperRecord[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [reopenedPaper, setReopenedPaper] = useState<GeneratedEnglishPaper | null>(null);

  const refreshSavedPapers = useCallback(async () => {
    if (isCodeOnlyTeacher) {
      setSavedPapers([]);
      return;
    }
    setLoadingSaved(true);
    try {
      const list = await listSavedExamPapers();
      setSavedPapers(list);
    } catch {
      setSavedPapers([]);
    } finally {
      setLoadingSaved(false);
    }
  }, [isCodeOnlyTeacher]);

  useEffect(() => {
    let alive = true;
    Promise.all([
      listAllClasses().catch(() => []),
      listAllSubjects().catch(() => []),
      listAllClassSubjects().catch(() => []),
      listAllUnits().catch(() => []),
      listAllLessons().catch(() => []),
      listLessonLearningPackages(false).catch(() => []),
    ])
      .then(([clsList, subjList, csList, unitList, lessonList, pkgList]) => {
        if (!alive) return;
        const activeClasses = filterClassesForTeacher(
          profile,
          clsList
            .filter((c) => c.isActive !== false && c.status !== 'inactive')
            .sort((a, b) => (a.gradeNumber || a.sortOrder || 0) - (b.gradeNumber || b.sortOrder || 0))
        );
        const activeSubjects = subjList
          .filter((s) => s.isActive !== false && s.status !== 'inactive')
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0) || a.nameEn.localeCompare(b.nameEn));

        setClasses(activeClasses);
        setSubjects(activeSubjects);
        setClassSubjects(csList.filter((cs) => cs.isActive !== false));
        setUnits(unitList);
        setLessons(lessonList);
        setPackages(pkgList);

        if (activeClasses.length > 0) {
          setSelectedClassId((prev) =>
            prev && activeClasses.some((c) => c.id === prev) ? prev : activeClasses[0].id
          );
        } else {
          setSelectedClassId('');
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    void refreshSavedPapers();

    return () => {
      alive = false;
    };
  }, [refreshSavedPapers, profile]);

  const classLookup = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of classes) m.set(c.id, c.nameEn);
    m.set('class-1', m.get('class-1') || 'Class 1');
    return m;
  }, [classes]);

  const subjectLookup = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of subjects) m.set(s.id, s.nameEn);
    m.set('english', m.get('english') || 'English');
    return m;
  }, [subjects]);

  const unitById = useMemo(() => {
    const m = new Map<string, Unit>();
    for (const u of units) m.set(u.id, u);
    return m;
  }, [units]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId),
    [classes, selectedClassId]
  );

  const subjectsForSelectedClass = useMemo(() => {
    if (!selectedClassId) return filterSubjectsForTeacher(profile, subjects);
    const mappedIds = new Set<string>();
    for (const cs of classSubjects) {
      if (cs.classId === selectedClassId) mappedIds.add(cs.subjectId);
    }
    for (const l of lessons) {
      if (l.classId === selectedClassId && l.subjectId) mappedIds.add(l.subjectId);
    }
    for (const p of packages) {
      if (p.classId === selectedClassId && p.subjectId) mappedIds.add(p.subjectId);
    }
    for (const s of subjects) {
      if (s.classId === selectedClassId) mappedIds.add(s.id);
    }
    const filtered = subjects.filter((s) => mappedIds.has(s.id));
    const base = filtered.length > 0 ? filtered : subjects;
    return filterSubjectsForTeacher(profile, base, selectedClass || selectedClassId);
  }, [selectedClassId, selectedClass, subjects, classSubjects, lessons, packages, profile]);

  useEffect(() => {
    if (subjectsForSelectedClass.length === 0) {
      setSelectedSubjectId('');
      return;
    }
    const exists = subjectsForSelectedClass.some((s) => s.id === selectedSubjectId);
    if (!exists) {
      setSelectedSubjectId(subjectsForSelectedClass[0].id);
    }
  }, [subjectsForSelectedClass, selectedSubjectId]);

  const selectedSubject = useMemo(
    () => subjectsForSelectedClass.find((s) => s.id === selectedSubjectId),
    [subjectsForSelectedClass, selectedSubjectId]
  );

  const isClass1EnglishSelected =
    isClass1Record(selectedClass) && isEnglishSubjectRecord(selectedSubject);

  // Resolve ALL lessons + packages for the selected Class & Subject (including Unit grouping)
  const lessonPaperOptions = useMemo<ResolvedLessonPaperOption[]>(() => {
    if (!selectedClass || !selectedSubject) return [];

    if (isClass1EnglishSelected) {
      const built: ResolvedLessonPaperOption[] = [];
      CLASS_1_ENGLISH_LESSONS.forEach((meta, idx) => {
        const unitMeta = CLASS_1_ENGLISH_UNITS.find((u) => u.unitNumber === meta.unitNumber);
        const pkg = getClass1EnglishLessonPackage(meta.lessonKey);
        if (!pkg) return;
        built.push({
          lessonId: meta.lessonKey,
          label: meta.titleEn,
          sequence: idx + 1,
          unitId: `c1-eng-u${meta.unitNumber}`,
          unitNumber: meta.unitNumber,
          unitTitle: unitMeta?.unitTitle || `Unit ${meta.unitNumber}`,
          pkg,
          sourceLabel: 'Textbook Bank',
        });
      });
      return built;
    }

    const pkgByLessonId = new Map<string, LessonLearningPackage>();
    for (const p of packages) {
      if (p.classId !== selectedClass.id || p.subjectId !== selectedSubject.id) continue;
      const existing = pkgByLessonId.get(p.lessonId);
      if (
        !existing ||
        (existing.publicationStatus !== 'published' && p.publicationStatus === 'published')
      ) {
        pkgByLessonId.set(p.lessonId, p);
      }
    }

    const matchingLessons = lessons
      .filter((l) => l.classId === selectedClass.id && l.subjectId === selectedSubject.id)
      .sort((a, b) => (a.lessonSequence || 0) - (b.lessonSequence || 0));

    const results: ResolvedLessonPaperOption[] = [];
    const seenLessonIds = new Set<string>();

    for (const l of matchingLessons) {
      let pkg = pkgByLessonId.get(l.id) || null;
      let sourceLabel = pkg?.publicationStatus === 'published' ? 'Published' : 'Draft';

      if (!pkg && isClass1Record(selectedClass) && isKannadaSubjectRecord(selectedSubject)) {
        const curated = buildCuratedClass1KannadaPackage({
          lesson: {
            ...l,
            classId: l.classId || selectedClass.id,
            subjectId: l.subjectId || selectedSubject.id,
          },
          strictKeywordOnly: true,
        });
        if (curated) {
          pkg = curated;
          sourceLabel = 'Textbook Bank';
        }
      }

      if (!pkg && isClass1Record(selectedClass) && isEnglishSubjectRecord(selectedSubject)) {
        const curated = buildCuratedClass1EnglishPackage({
          lesson: {
            ...l,
            classId: l.classId || selectedClass.id,
            subjectId: l.subjectId || selectedSubject.id,
          },
          strictKeywordOnly: true,
        });
        if (curated) {
          pkg = curated;
          sourceLabel = 'Textbook Bank';
        }
      }

      if (pkg && !seenLessonIds.has(l.id)) {
        seenLessonIds.add(l.id);
        const unitDoc = l.unitId ? unitById.get(l.unitId) : undefined;
        results.push({
          lessonId: l.id,
          label: l.titleEn || l.title || pkg.titleEn,
          labelKn: l.titleKn || pkg.titleKn,
          sequence: l.lessonSequence || results.length + 1,
          unitId: l.unitId,
          unitNumber: unitDoc?.unitNumber || 1,
          unitTitle:
            isUiKannada && unitDoc?.titleKn
              ? unitDoc.titleKn
              : unitDoc?.titleEn || unitDoc?.title || 'Unit 1',
          pkg,
          sourceLabel,
        });
      }
    }

    for (const [lid, p] of pkgByLessonId.entries()) {
      if (seenLessonIds.has(lid)) continue;
      seenLessonIds.add(lid);
      const unitDoc = p.unitId ? unitById.get(p.unitId) : undefined;
      results.push({
        lessonId: lid,
        label: p.titleEn || lid,
        labelKn: p.titleKn,
        sequence: results.length + 1,
        unitId: p.unitId,
        unitNumber: unitDoc?.unitNumber || 1,
        unitTitle:
          isUiKannada && unitDoc?.titleKn
            ? unitDoc.titleKn
            : unitDoc?.titleEn || unitDoc?.title || 'Unit 1',
        pkg: p,
        sourceLabel: p.publicationStatus === 'published' ? 'Published' : 'Draft',
      });
    }

    return results;
  }, [
    selectedClass,
    selectedSubject,
    isClass1EnglishSelected,
    lessons,
    packages,
    unitById,
    isUiKannada,
  ]);

  const unitGroups = useMemo<UnitLessonGroup[]>(() => {
    const map = new Map<string, UnitLessonGroup>();
    for (const opt of lessonPaperOptions) {
      const key = `${opt.unitNumber}-${opt.unitTitle}`;
      const existing = map.get(key) || {
        unitKey: key,
        unitNumber: opt.unitNumber,
        unitTitle: opt.unitTitle,
        lessons: [],
      };
      existing.lessons.push({
        lessonId: opt.lessonId,
        lessonTitle: isUiKannada && opt.labelKn ? opt.labelKn : opt.label,
        unitNumber: opt.unitNumber,
        unitTitle: opt.unitTitle,
        pkg: opt.pkg,
      });
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.unitNumber - b.unitNumber);
  }, [lessonPaperOptions, isUiKannada]);

  useEffect(() => {
    if (lessonPaperOptions.length === 0) {
      setSelectedLessonId('');
      return;
    }
    const exists = lessonPaperOptions.some((o) => o.lessonId === selectedLessonId);
    if (!exists) {
      setSelectedLessonId(lessonPaperOptions[0].lessonId);
    }
  }, [lessonPaperOptions, selectedLessonId]);

  const activeLessonOption = useMemo(
    () =>
      lessonPaperOptions.find((o) => o.lessonId === selectedLessonId) ||
      lessonPaperOptions[0] ||
      null,
    [lessonPaperOptions, selectedLessonId]
  );

  const isSelectedSubjectKannada = useMemo(() => {
    if (activeLessonOption && isKannadaPackage(activeLessonOption.pkg)) return true;
    return (
      isKannadaSubjectRecord(selectedSubject) ||
      isClass1KannadaContext(selectedClass?.id || '', selectedSubject?.id || '')
    );
  }, [activeLessonOption, selectedSubject, selectedClass]);

  const classLabelText = selectedClass
    ? isUiKannada && selectedClass.nameKn
      ? selectedClass.nameKn
      : selectedClass.nameEn
    : '';
  const subjectLabelText = selectedSubject
    ? isUiKannada && selectedSubject.nameKn
      ? selectedSubject.nameKn
      : selectedSubject.nameEn
    : '';

  const subjectAvailabilityCount = useMemo(() => {
    const counts = new Map<string, number>();
    if (!selectedClass) return counts;
    for (const s of subjectsForSelectedClass) {
      const hasClass1Eng = isClass1Record(selectedClass) && isEnglishSubjectRecord(s);
      if (hasClass1Eng) {
        counts.set(s.id, CLASS_1_ENGLISH_LESSONS.length);
        continue;
      }
      const pkgLessons = new Set(
        packages
          .filter((p) => p.classId === selectedClass.id && p.subjectId === s.id)
          .map((p) => p.lessonId)
      );
      if (isClass1Record(selectedClass) && isKannadaSubjectRecord(s)) {
        for (const l of lessons) {
          if (l.classId !== selectedClass.id || l.subjectId !== s.id) continue;
          const curated = buildCuratedClass1KannadaPackage({
            lesson: { ...l, classId: l.classId, subjectId: l.subjectId },
            strictKeywordOnly: true,
          });
          if (curated) pkgLessons.add(l.id);
        }
      }
      if (isClass1EnglishContext(selectedClass.id, s.id)) {
        counts.set(s.id, Math.max(pkgLessons.size, CLASS_1_ENGLISH_LESSONS.length));
      } else {
        counts.set(s.id, pkgLessons.size);
      }
    }
    return counts;
  }, [selectedClass, subjectsForSelectedClass, packages, lessons]);

  const handleOpenSavedPaper = (rec: SavedPaperRecord) => {
    setReopenedPaper(rec.paper);
    if (classes.some((c) => c.id === rec.classId)) setSelectedClassId(rec.classId);
    if (subjects.some((s) => s.id === rec.subjectId)) setSelectedSubjectId(rec.subjectId);
    setHubMode(rec.examType === 'SA' || rec.paperKind === 'sa_exam' ? 'sa' : 'fa');
  };

  const handlePublishToggle = async (rec: SavedPaperRecord) => {
    const nextStatus = rec.status === 'published' ? 'draft' : 'published';
    const updated = await saveExamPaperToBank({
      paper: rec.paper,
      classId: rec.classId,
      subjectId: rec.subjectId,
      examType: rec.examType,
      status: nextStatus,
      teacherUid: firebaseUser?.uid || null,
    });
    setSavedPapers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showToast(
      nextStatus === 'published'
        ? `"${rec.title}" published.`
        : `"${rec.title}" moved to draft.`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      {/* Unified Header */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <GraduationCap className="h-4 w-4 text-[#0B3C7D]" />
          <span>
            {isUiKannada
              ? 'ಶಿಕ್ಷಕರ ವಿಭಾಗ · ಎಲ್ಲಾ ತರಗತಿಗಳು ಮತ್ತು ವಿಷಯಗಳು'
              : 'Teacher Portal · All Classes & All Subjects'}
          </span>
        </div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1F3A] sm:text-3xl">
          {isUiKannada ? 'ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆ (Question Paper)' : 'Question Paper'}
        </h1>
        <p className="max-w-3xl text-sm text-slate-600">
          {isUiKannada
            ? 'ತರಗತಿ, ವಿಷಯ, ಘಟಕ ಮತ್ತು ಪಾಠಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ — ಪಾಠವಾರು ಪತ್ರಿಕೆ, FA (10/15/20/30) & SA (30/40/50) ಪರೀಕ್ಷೆ ಪತ್ರಿಕೆಗಳನ್ನು ರಚಿಸಿ, Publish ಮಾಡಿ, PDF & Word ನಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.'
            : 'Select any Class and Subject to build Lesson Papers, FA Exams (10/15/20/30 marks), and SA Exams (30/40/50 marks) across selected Units & Lessons — then Publish or download as PDF/Word.'}
        </p>
        {isStaffTeacher && (
          <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-900">
            <span>
              {isUiKannada ? 'ನಿಗದಿತ ತರಗತಿ/ವಿಷಯಗಳು:' : 'Assigned Scope:'}{' '}
              {(profile?.assignedClassIds || []).map((id) => getClassDisplayLabel(id, isUiKannada)).join(', ') || 'None'} ·{' '}
              {(profile?.assignedSubjectKeys || []).map((k) => getSubjectDisplayLabel(k, isUiKannada)).join(', ') || 'None'}
            </span>
          </p>
        )}
      </div>

      {/* Universal Class & Subject Selector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {loading ? (
          <div className="flex items-center gap-2 py-4 text-sm font-semibold text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#0B3C7D]" />
            <span>
              {isUiKannada
                ? 'ತರಗತಿ ಮತ್ತು ವಿಷಯಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…'
                : 'Loading classes and subjects…'}
            </span>
          </div>
        ) : classes.length === 0 ? (
          <div className="flex flex-col items-start justify-between gap-3 py-3 sm:flex-row sm:items-center">
            <p className="text-sm font-semibold text-slate-700">
              {isUiKannada
                ? 'ಯಾವುದೇ ತರಗತಿಗಳು ಇನ್ನೂ ಸೇರಿಸಲಾಗಿಲ್ಲ.'
                : 'No classes have been added yet. Add classes and subjects in Academic Setup.'}
            </p>
            <Link
              to="/teacher/academic"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-bold text-white hover:bg-[#093268]"
            >
              <GraduationCap className="h-4 w-4" />
              <span>{isUiKannada ? 'Academic Setup ತೆರೆಯಿರಿ' : 'Open Academic Setup'}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Class Selector */}
            <div className="md:col-span-4">
              <label
                htmlFor="qp-class-select"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]"
              >
                {isUiKannada ? '1. ತರಗತಿ ಆಯ್ಕೆ ಮಾಡಿ (Class)' : '1. Select Class'}
              </label>
              <select
                id="qp-class-select"
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  setReopenedPaper(null);
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-[#0B1F3A] focus:border-[#0B3C7D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3C7D]/20"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {isUiKannada && cls.nameKn ? `${cls.nameKn} (${cls.nameEn})` : cls.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Selector */}
            <div className="md:col-span-4">
              <label
                htmlFor="qp-subject-select"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]"
              >
                {isUiKannada ? '2. ವಿಷಯ ಆಯ್ಕೆ ಮಾಡಿ (Subject)' : '2. Select Subject'}
              </label>
              <select
                id="qp-subject-select"
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setReopenedPaper(null);
                }}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-[#0B1F3A] focus:border-[#0B3C7D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3C7D]/20"
              >
                {subjectsForSelectedClass.map((subj) => {
                  const cnt = subjectAvailabilityCount.get(subj.id) ?? 0;
                  const label =
                    isUiKannada && subj.nameKn ? `${subj.nameKn} (${subj.nameEn})` : subj.nameEn;
                  return (
                    <option key={subj.id} value={subj.id}>
                      {cnt > 0 ? `${label} — ${cnt} ready` : label}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Lesson Selector (only on Lesson Papers tab for non-Class-1-English) */}
            <div className="md:col-span-4">
              {hubMode === 'lesson' && !isClass1EnglishSelected ? (
                <>
                  <label
                    htmlFor="qp-lesson-select"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]"
                  >
                    {isUiKannada ? '3. ಪಾಠ ಆಯ್ಕೆ ಮಾಡಿ (Lesson)' : '3. Select Lesson'}
                  </label>
                  <select
                    id="qp-lesson-select"
                    value={selectedLessonId}
                    disabled={lessonPaperOptions.length === 0}
                    onChange={(e) => setSelectedLessonId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-[#0B1F3A] focus:border-[#0B3C7D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3C7D]/20 disabled:opacity-60"
                  >
                    {lessonPaperOptions.length === 0 ? (
                      <option value="">
                        {isUiKannada ? 'ಪಾಠಗಳು ಲಭ್ಯವಿಲ್ಲ' : 'No question bank lessons yet'}
                      </option>
                    ) : (
                      lessonPaperOptions.map((opt) => (
                        <option key={opt.lessonId} value={opt.lessonId}>
                          {opt.sequence}. {isUiKannada && opt.labelKn ? opt.labelKn : opt.label} (
                          {opt.sourceLabel})
                        </option>
                      ))
                    )}
                  </select>
                </>
              ) : (
                <div className="flex h-full flex-col justify-end">
                  <div className="rounded-xl border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-xs font-bold text-[#0B3C7D]">
                    {hubMode === 'fa'
                      ? 'FA Exam: 10 / 15 / 20 / 30 marks across selected units & lessons.'
                      : hubMode === 'sa'
                        ? 'SA Exam: 30 / 40 / 50 marks across selected units & lessons.'
                        : hubMode === 'saved'
                          ? `${savedPapers.length} saved & published paper(s) available.`
                          : 'Multi-lesson selection, Worksheets, 20-Mark & 30-Mark papers ready below.'}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Class Pills */}
        {!loading && classes.length > 1 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
            <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
              {isUiKannada ? 'ತರಗತಿಗಳು:' : 'Quick Switch:'}
            </span>
            {classes.map((cls) => {
              const active = cls.id === selectedClassId;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    setReopenedPaper(null);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-[#0B3C7D] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {isUiKannada && cls.nameKn ? cls.nameKn : cls.nameEn}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Mode Switcher Tabs: Lesson Papers | FA Exam | SA Exam | Saved & Published */}
      {!loading && (
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => {
              setHubMode('lesson');
              setReopenedPaper(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              hubMode === 'lesson'
                ? 'bg-[#0B3C7D] text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>{isUiKannada ? 'ಪಾಠವಾರು ಪ್ರಶ್ನೆಪತ್ರಿಕೆ' : 'Lesson Papers'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHubMode('fa');
              setReopenedPaper(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              hubMode === 'fa'
                ? 'bg-indigo-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>FA Exam (10 / 15 / 20 / 30)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHubMode('sa');
              setReopenedPaper(null);
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              hubMode === 'sa'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            <span>SA Exam (30 / 40 / 50)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setHubMode('saved');
              void refreshSavedPapers();
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
              hubMode === 'saved'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            <span>
              {isUiKannada ? 'ಉಳಿಸಿದ & ಪ್ರಕಟಿತ ಪತ್ರಿಕೆಗಳು' : 'Saved & Published'} ({savedPapers.length})
            </span>
          </button>
        </div>
      )}

      {/* Main Content */}
      {!loading && hubMode === 'saved' && (
        <SavedExamPapersBankPanel
          records={savedPapers}
          loading={loadingSaved}
          classLookup={classLookup}
          subjectLookup={subjectLookup}
          onOpenPaper={handleOpenSavedPaper}
          onDeleted={(id) => setSavedPapers((prev) => prev.filter((p) => p.id !== id))}
          onPublishToggle={handlePublishToggle}
        />
      )}

      {!loading && (hubMode === 'fa' || hubMode === 'sa') && selectedClass && selectedSubject && (
        unitGroups.length > 0 ? (
          <FaSaExamBuilderPanel
            examType={hubMode === 'fa' ? 'FA' : 'SA'}
            classId={selectedClass.id}
            classNameEn={selectedClass.nameEn}
            subjectId={selectedSubject.id}
            subjectNameEn={selectedSubject.nameEn}
            isKannada={isSelectedSubjectKannada}
            isUiKannada={isUiKannada}
            unitGroups={unitGroups}
            initialPaper={reopenedPaper}
            onSavedOrPublished={(rec) => {
              setSavedPapers((prev) => [rec, ...prev.filter((p) => p.id !== rec.id)]);
            }}
          />
        ) : (
          <EmptySubjectNotice
            classLabelText={classLabelText}
            subjectLabelText={subjectLabelText}
            isUiKannada={isUiKannada}
          />
        )
      )}

      {!loading && hubMode === 'lesson' && selectedClass && selectedSubject && (
        isClass1EnglishSelected ? (
          <Class1EnglishPaperGeneratorPage embedded />
        ) : activeLessonOption ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A]">
                <BookOpen className="h-4 w-4 text-[#0B3C7D]" />
                <span>
                  {classLabelText} · {subjectLabelText} ·{' '}
                  {isUiKannada && activeLessonOption.labelKn
                    ? activeLessonOption.labelKn
                    : activeLessonOption.label}
                </span>
              </div>
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D]">
                {activeLessonOption.sourceLabel}
              </span>
            </div>
            <TieredUnitTestStudio
              key={activeLessonOption.lessonId}
              pkg={activeLessonOption.pkg}
              student={null}
              isKannada={isSelectedSubjectKannada}
              classLabel={selectedClass.nameEn}
              defaultMode="paper"
            />
          </div>
        ) : (
          <EmptySubjectNotice
            classLabelText={classLabelText}
            subjectLabelText={subjectLabelText}
            isUiKannada={isUiKannada}
          />
        )
      )}
    </div>
  );
}

function EmptySubjectNotice({
  classLabelText,
  subjectLabelText,
  isUiKannada,
}: {
  classLabelText: string;
  subjectLabelText: string;
  isUiKannada: boolean;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <FileText className="mx-auto h-10 w-10 text-slate-400" />
      <h2 className="mt-3 text-base font-extrabold text-[#0B1F3A]">
        {isUiKannada
          ? `${classLabelText} — ${subjectLabelText} ಗೆ ಇನ್ನೂ ಪ್ರಶ್ನೆಪತ್ರಿಕೆ ಸಿದ್ಧವಾಗಿಲ್ಲ`
          : `No Question Papers ready yet for ${classLabelText} — ${subjectLabelText}`}
      </h2>
      <p className="mx-auto mt-1 max-w-lg text-sm text-slate-600">
        {isUiKannada
          ? 'ಈ ತರಗತಿ ಮತ್ತು ವಿಷಯಕ್ಕೆ AI Curriculum Studio ನಲ್ಲಿ ಪಾಠವನ್ನು ರಚಿಸಿ ಪ್ರಕಟಿಸಿದ ತಕ್ಷಣ FA/SA ಮತ್ತು ಪಾಠವಾರು ಪ್ರಶ್ನೆಪತ್ರಿಕೆ ಇಲ್ಲಿ ಲಭ್ಯವಾಗುತ್ತದೆ.'
          : 'Generate and publish a lesson package for this class and subject in AI Curriculum Studio, and its printable Lesson, FA, and SA Question Papers will appear here automatically.'}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2.5">
        <Link
          to="/teacher/ai-curriculum-studio"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#093268]"
        >
          <Sparkles className="h-4 w-4 text-[#FFC93C]" />
          <span>{isUiKannada ? 'AI Studio ತೆರೆಯಿರಿ' : 'Open AI Curriculum Studio'}</span>
        </Link>
        <Link
          to="/teacher/lessons"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <BookOpen className="h-4 w-4" />
          <span>{isUiKannada ? 'ಪಾಠಗಳನ್ನು ನೋಡಿ' : 'Manage Lessons'}</span>
        </Link>
      </div>
    </div>
  );
}
