import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, ClipboardCheck, Award } from 'lucide-react';
import {
  QuestionBankPanel,
  type StandaloneQuestionBankEntry,
} from '../../components/student/QuestionBankPanel';
import { StudentClassLockNotice } from '../../components/student/StudentClassLockNotice';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { getStudentClassAccessStatus } from '../../utils/studentAccess';
import {
  buildCuratedClass1EnglishPackage,
  isClass1EnglishContext,
  isGenericCuratedTitle,
} from '../../data/class1EnglishCurated';
import {
  buildCuratedClass1KannadaPackage,
  isClass1KannadaContext,
  isGenericKannadaTitle,
} from '../../data/class1KannadaCurated';
import {
  listActiveClasses,
  listAllSubjects,
  listPublishedLessonsByClass,
  listPublishedTextbooksByClass,
  listPublishedUnitsByClass,
  toSlug,
} from '../../services/database';
import {
  createInitialLessonProgress,
  fetchStudentOwnProgressList,
  listLessonLearningPackages,
  recomputeProgressCompletion,
  saveStudentLessonProgress,
} from '../../services/step4Database';
import type { Lesson, Subject, Textbook, Unit } from '../../types/models';
import type {
  LessonLearningPackage,
  QuestionBankAttempt,
  StudentLearningProgressRecord,
} from '../../types/step4';
import { dedupeSubjectCatalog } from '../../utils/textbookParts';
import { shufflePackageOptions } from '../../utils/optionShuffle';
import {
  mergeUploadedTextbookImagesIntoPackage,
  sanitizeStudentLanguagePackage,
} from '../../utils/studentTextbookMedia';

const LOCAL_QB_STORAGE_KEY = 'smart_learn_qb_attempts_v1';

function loadLocalQbAttempts(): Record<string, QuestionBankAttempt> {
  try {
    const raw = window.localStorage.getItem(LOCAL_QB_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, QuestionBankAttempt>) : {};
  } catch {
    return {};
  }
}

export function StudentQuestionBankPage() {
  const [searchParams] = useSearchParams();
  const initialClassSlug = searchParams.get('classSlug') || undefined;
  const initialSubjectSlug = searchParams.get('subjectSlug') || undefined;
  const initialUnitId = searchParams.get('unitId') || undefined;
  const initialLessonId = searchParams.get('lessonId') || undefined;

  const { language } = useLanguage();
  const { isAuthorizedTeacher } = useAuth();
  const { student, refreshStudentProfile } = useStudentIdentity();
  const preferKn = language === 'kn';
  const accessStatus = isAuthorizedTeacher
    ? 'active'
    : !student
      ? 'requires_login'
      : student.status === 'graduated'
        ? 'graduated'
        : student.status === 'left_with_tc'
          ? 'left_with_tc'
          : student.status === 'inactive'
            ? 'inactive'
            : initialClassSlug
              ? getStudentClassAccessStatus(student, initialClassSlug)
              : 'active';

  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<StandaloneQuestionBankEntry[]>([]);
  const [attempts, setAttempts] = useState<Record<string, QuestionBankAttempt>>(() =>
    loadLocalQbAttempts()
  );
  const [progressByLessonId, setProgressByLessonId] = useState<
    Record<string, StudentLearningProgressRecord>
  >({});

  const [resolvedInitialSubjectId, setResolvedInitialSubjectId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);

    Promise.all([
      listActiveClasses().catch(() => []),
      listAllSubjects().catch(() => [] as Subject[]),
      listLessonLearningPackages(true).catch(() => [] as LessonLearningPackage[]),
    ])
      .then(async ([classes, allSubjects, pubPackages]) => {
        if (!alive) return;
        const subjectMap = new Map(allSubjects.map((s) => [s.id, s]));
        const pkgMap = new Map(pubPackages.map((p) => [p.lessonId, p]));

        if (initialSubjectSlug) {
          const matchedSub = allSubjects.find(
            (s) =>
              (s.slug || toSlug(s.nameEn, 'subject')).toLowerCase() ===
                initialSubjectSlug.toLowerCase() || s.id === initialSubjectSlug
          );
          if (matchedSub) {
            setResolvedInitialSubjectId(matchedSub.id);
          }
        }

        const collected: StandaloneQuestionBankEntry[] = [];
        const allowedClasses = isAuthorizedTeacher
          ? classes
          : student
            ? classes.filter((cls) => cls.slug === student.classId || cls.id === student.classId)
            : [];

        await Promise.all(
          allowedClasses.map(async (cls) => {
            const [books, units, lessons] = await Promise.all([
              listPublishedTextbooksByClass(cls.slug).catch(() => [] as Textbook[]),
              listPublishedUnitsByClass(cls.slug).catch(() => [] as Unit[]),
              listPublishedLessonsByClass(cls.slug).catch(() => [] as Lesson[]),
            ]);

            const unitsBySub = new Map<string, Unit[]>();
            units.forEach((u) => {
              unitsBySub.set(u.subjectId, [...(unitsBySub.get(u.subjectId) || []), u]);
            });

            for (const [subId, subUnits] of unitsBySub.entries()) {
              const sub = subjectMap.get(subId);
              const subSlug = sub?.slug || toSlug(sub?.nameEn || subId, 'subject');
              const subBooks = books.filter((b) => b.subjectId === subId);
              const subLessons = lessons.filter((l) => l.subjectId === subId);
              const deduped = dedupeSubjectCatalog(
                subBooks,
                subUnits,
                subLessons,
                new Set(pkgMap.keys())
              );

              const unitMap = new Map(deduped.units.map((u) => [u.id, u]));
              const isC1En = isClass1EnglishContext(cls.slug, sub?.nameEn || subSlug);
              const isC1Kn = isClass1KannadaContext(cls.slug, sub?.nameEn || subSlug);

              for (const lesson of deduped.lessons) {
                const unit = unitMap.get(lesson.unitId);
                if (!unit) continue;
                const teacherPkg = pkgMap.get(lesson.id);

                let resolvedPkg: LessonLearningPackage | null = teacherPkg || null;
                if (isC1En) {
                  const strictOnly =
                    Boolean(teacherPkg) || !isGenericCuratedTitle(lesson.titleEn || lesson.title);
                  resolvedPkg =
                    buildCuratedClass1EnglishPackage({
                      lesson: {
                        ...lesson,
                        classId: cls.slug,
                        subjectId: subId,
                      },
                      unitNumber: unit.unitNumber,
                      strictKeywordOnly: strictOnly,
                    }) || resolvedPkg;
                } else if (isC1Kn) {
                  const strictOnly =
                    Boolean(teacherPkg) ||
                    !isGenericKannadaTitle(lesson.titleKn || lesson.titleEn || lesson.title);
                  resolvedPkg =
                    buildCuratedClass1KannadaPackage({
                      lesson: {
                        ...lesson,
                        classId: cls.slug,
                        subjectId: subId,
                      },
                      unitNumber: unit.unitNumber,
                      strictKeywordOnly: strictOnly,
                    }) || resolvedPkg;
                }

                if (!resolvedPkg) continue;
                const enrichedPkg = shufflePackageOptions(
                  sanitizeStudentLanguagePackage(
                    mergeUploadedTextbookImagesIntoPackage(
                      { ...resolvedPkg, classId: cls.slug, subjectId: subId },
                      {
                        teacherPkg,
                        lessonOriginalImages: lesson.originalImages,
                      }
                    )
                  )
                );
                const uSlug =
                  unit.slug || toSlug(unit.titleEn || unit.title, `unit-${unit.unitNumber}`);
                collected.push({
                  pkg: enrichedPkg,
                  classLabel: cls.nameEn,
                  subjectLabel: sub?.nameEn || subSlug,
                  unitNumber: unit.unitNumber,
                  unitTitle: unit.titleEn || unit.title,
                  lessonUrl: `/learn/${cls.slug}/${subSlug}/unit-${unit.unitNumber}/${uSlug}/lesson/${lesson.id}`,
                });
              }
            }
          })
        );

        if (alive) {
          collected.sort(
            (a, b) =>
              a.classLabel.localeCompare(b.classLabel) ||
              a.subjectLabel.localeCompare(b.subjectLabel) ||
              a.unitNumber - b.unitNumber
          );
          setEntries(collected);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [initialSubjectSlug, isAuthorizedTeacher, student]);

  useEffect(() => {
    if (!student) return;
    let alive = true;
    void fetchStudentOwnProgressList(student)
      .then((records) => {
        if (!alive) return;
        const map: Record<string, StudentLearningProgressRecord> = {};
        const mergedAttempts: Record<string, QuestionBankAttempt> = { ...loadLocalQbAttempts() };
        for (const rec of records) {
          map[rec.lessonId] = rec;
          Object.assign(mergedAttempts, rec.questionBankAttempts || {});
        }
        setProgressByLessonId(map);
        setAttempts(mergedAttempts);
      })
      .catch(() => {
        // Keep local attempts
      });
    return () => {
      alive = false;
    };
  }, [student]);

  const handleSaveAttempt = async (
    attempt: QuestionBankAttempt,
    targetPkg: LessonLearningPackage
  ) => {
    const nextAttempts = { ...attempts, [attempt.questionId]: attempt };
    setAttempts(nextAttempts);
    try {
      window.localStorage.setItem(LOCAL_QB_STORAGE_KEY, JSON.stringify(nextAttempts));
    } catch {
      // Ignore quota errors
    }

    if (!student) return;
    const baseProgress =
      progressByLessonId[targetPkg.lessonId] || createInitialLessonProgress(student, targetPkg);
    const lessonQbAttempts = {
      ...(baseProgress.questionBankAttempts || {}),
      [attempt.questionId]: attempt,
    };
    const recomputed = recomputeProgressCompletion(
      {
        ...baseProgress,
        questionBankAttempts: lessonQbAttempts,
        questionBankCompleted: Object.values(lessonQbAttempts).some((a) => a.status !== 'draft'),
        lastCompletedActivity: `Question Bank (${attempt.marks}-Mark Question)`,
      },
      targetPkg
    );
    setProgressByLessonId((prev) => ({
      ...prev,
      [targetPkg.lessonId]: recomputed as StudentLearningProgressRecord,
    }));
    await saveStudentLessonProgress(student, recomputed);
    void refreshStudentProfile();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={initialClassSlug ? `/learn/${initialClassSlug}` : '/learn'}
          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{preferKn ? 'ವಿದ್ಯಾರ್ಥಿ ಕೇಂದ್ರಕ್ಕೆ ಹಿಂತಿರುಗಿ' : 'Back to Student Hub'}</span>
        </Link>

        {/* Common Student Assessment Navigation Order: 1. Question Bank -> 2. LBA Practice -> 3. Unit Test */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFC93C] px-2.5 py-1 text-[#0B3C7D]">
            <BookOpen className="h-3.5 w-3.5" />
            1. Question Bank
          </span>
          <span className="text-[#9EB1C9]">→</span>
          <span className="inline-flex items-center gap-1 text-[#5B6B85]">
            <ClipboardCheck className="h-3.5 w-3.5" />
            2. LBA Practice (in lesson)
          </span>
          <span className="text-[#9EB1C9]">→</span>
          <span className="inline-flex items-center gap-1 text-[#5B6B85]">
            <Award className="h-3.5 w-3.5" />
            3. Unit Test (in lesson)
          </span>
        </div>
      </div>

      {accessStatus !== 'active' ? (
        <StudentClassLockNotice status={accessStatus} targetClassName={initialClassSlug} />
      ) : loading ? (
        <div className="space-y-4">
          <div className="sh-card h-36 animate-pulse" />
          <div className="sh-card h-64 animate-pulse" />
        </div>
      ) : entries.length === 0 ? (
        <div className="sh-card p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-[#0B3C7D]" />
          <h1 className="sh-display mt-3 text-2xl font-extrabold text-[#0B3C7D]">
            No Published Lessons in Question Bank Yet
          </h1>
          <p className="mt-2 text-sm font-semibold text-[#5B6B85]">
            Questions appear automatically once your lessons and textbooks are published.
          </p>
        </div>
      ) : (
        <QuestionBankPanel
          standaloneEntries={entries}
          initialClassId={isAuthorizedTeacher ? initialClassSlug : student?.classId || initialClassSlug}
          initialSubjectId={resolvedInitialSubjectId}
          initialUnitId={initialUnitId}
          initialLessonId={initialLessonId}
          attempts={attempts}
          onSaveAttempt={handleSaveAttempt}
          isKannada={preferKn}
        />
      )}
    </div>
  );
}
