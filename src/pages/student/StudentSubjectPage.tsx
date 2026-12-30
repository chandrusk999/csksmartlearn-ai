import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Gamepad2,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import {
  ExplorerStatTile,
  ExplorerTileBadge,
  type ExplorerTileTone,
} from '../../components/student/ExplorerPrimitives';
import { StudentClassLockNotice } from '../../components/student/StudentClassLockNotice';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { getStudentClassAccessStatus } from '../../utils/studentAccess';
import {
  buildCuratedClass1EnglishPackage,
  ensureClass1EnglishUnit1Lessons,
  getCuratedClass1EnglishThumbnail,
  isClass1EnglishContext,
  isGenericCuratedTitle,
} from '../../data/class1EnglishCurated';
import {
  buildCuratedClass1KannadaPackage,
  getCuratedClass1KannadaThumbnail,
  isClass1KannadaContext,
  isGenericKannadaTitle,
} from '../../data/class1KannadaCurated';
import { translations } from '../../i18n/translations';
import {
  DEFAULT_CLASS_DEFINITIONS,
  ensureActiveTextbooksPublishedOnce,
  listActiveClasses,
  listActiveSubjectsForClass,
  listAllLessons,
  listAllTextbooks,
  listAllUnits,
  listPublishedLessonsByClass,
  listPublishedTextbooksByClassSubject,
  listPublishedUnitsByClassSubject,
  toSlug,
} from '../../services/database';
import {
  fetchStudentOwnProgressList,
  listLessonLearningPackages,
} from '../../services/step4Database';
import { listTeacherActivities } from '../../services/teacherActivityDatabase';
import type {
  AcademicClass,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';
import type {
  LessonLearningPackage,
  StudentLearningProgressRecord,
} from '../../types/step4';
import {
  getActivityTypeMeta,
  type TeacherActivityRecord,
} from '../../types/teacherActivity';
import {
  formatKannadaClassLabel,
  isKannadaSubject,
  KN_SUBJECT_UI,
  toKannadaOnlyText,
} from '../../utils/kannadaSubject';
import {
  annotateSubjectTextbooks,
  dedupeSubjectCatalog,
  formatTextbookCountSummary,
} from '../../utils/textbookParts';

const TONE_CYCLE: ExplorerTileTone[] = ['sky', 'yellow', 'green', 'blue'];

function resolveLessonThumbnail(
  lesson: Lesson,
  pkg: LessonLearningPackage | undefined,
  unit: Unit,
  curatedThumb?: string | null
): string | null {
  // 1. Handcrafted curated storybook cover for Class 1 English lessons
  if (curatedThumb) return curatedThumb;

  // 2. First published scene picture from Learning Package
  if (pkg) {
    for (const sc of pkg.scenes) {
      if (sc.image?.publicUrl) return sc.image.publicUrl;
    }
    for (const g of pkg.interactiveGames) {
      if (g.imageUrl && !g.imageUrl.startsWith('extracted-images/')) {
        return g.imageUrl;
      }
    }
    for (const ex of pkg.textbookExercises) {
      if (ex.imageUrl && !ex.imageUrl.startsWith('extracted-images/')) {
        return ex.imageUrl;
      }
    }
  }
  // 3. Lesson originalImages (student-safe URL)
  if (Array.isArray(lesson.originalImages)) {
    const safeImg = lesson.originalImages.find(
      (u) => Boolean(u) && !u.startsWith('extracted-images/')
    );
    if (safeImg) return safeImg;
  }
  // 4. Unit cover image fallback
  if (unit.coverImageUrl) return unit.coverImageUrl;
  return null;
}

export function StudentSubjectPage() {
  const { classSlug = 'class-1', subjectSlug = '' } = useParams<{
    classSlug: string;
    subjectSlug: string;
  }>();
  const { t, tc, language } = useLanguage();
  const { isAuthorizedTeacher, isSuperAdmin, isStaffTeacher, firebaseUser } = useAuth();
  const canInspectAllContent = isSuperAdmin || (isAuthorizedTeacher && !isStaffTeacher);
  const { student } = useStudentIdentity();
  const accessStatus = isAuthorizedTeacher
    ? 'active'
    : getStudentClassAccessStatus(student, classSlug);
  const preferKn = language === 'kn';

  const fallbackClass =
    DEFAULT_CLASS_DEFINITIONS.find((c) => c.slug === classSlug) ??
    DEFAULT_CLASS_DEFINITIONS[0];

  const [classRecord, setClassRecord] = useState<AcademicClass | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [packagesByLessonId, setPackagesByLessonId] = useState<
    Map<string, LessonLearningPackage>
  >(new Map());
  const [packagesByTitleKey, setPackagesByTitleKey] = useState<
    Map<string, LessonLearningPackage>
  >(new Map());
  const [publishedActivities, setPublishedActivities] = useState<
    TeacherActivityRecord[]
  >([]);
  const [progressByLessonId, setProgressByLessonId] = useState<
    Map<string, StudentLearningProgressRecord>
  >(new Map());
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedBookId('all');

    const loadSubjectCatalog = async () => {
      try {
        if (isAuthorizedTeacher && firebaseUser?.uid) {
          await ensureActiveTextbooksPublishedOnce(firebaseUser.uid);
        }

        const [activeClasses, assignedSubjects] = await Promise.all([
          listActiveClasses().catch(() => [] as AcademicClass[]),
          listActiveSubjectsForClass(classSlug).catch(() => [] as Subject[]),
        ]);
        if (!active) return;

        const matchedClass =
          activeClasses.find((c) => c.slug === classSlug) ?? null;
        setClassRecord(matchedClass);

        const matchedSubject =
          assignedSubjects.find(
            (s) =>
              (s.slug || toSlug(s.nameEn, 'subject')).toLowerCase() ===
                subjectSlug.toLowerCase() || s.id === subjectSlug
          ) ?? null;
        setSubject(matchedSubject);

        if (!matchedSubject) {
          setTextbooks([]);
          setUnits([]);
          setLessons([]);
          setPackagesByLessonId(new Map());
          setLoading(false);
          return;
        }

        const matchClassKey = (cid?: string) =>
          Boolean(
            cid &&
              (cid === classSlug ||
                (matchedClass?.id && cid === matchedClass.id) ||
                cid.toLowerCase() === classSlug.toLowerCase())
          );
        const matchSubjectKey = (sid?: string) =>
          Boolean(
            sid &&
              (sid === matchedSubject.id ||
                (matchedSubject.slug && sid === matchedSubject.slug) ||
                sid.toLowerCase() === subjectSlug.toLowerCase())
          );

        const [pubBooks, pubUnits, pubLessons, pubPackages, pubActs] =
          await Promise.all([
            canInspectAllContent
              ? listAllTextbooks()
                  .then((rows) =>
                    rows.filter((b) => matchClassKey(b.classId) && matchSubjectKey(b.subjectId))
                  )
                  .catch(() => [] as Textbook[])
              : listPublishedTextbooksByClassSubject(classSlug, matchedSubject.id).catch(
                  () => [] as Textbook[]
                ),
            canInspectAllContent
              ? listAllUnits()
                  .then((rows) =>
                    rows.filter((u) => matchClassKey(u.classId) && matchSubjectKey(u.subjectId))
                  )
                  .catch(() => [] as Unit[])
              : listPublishedUnitsByClassSubject(classSlug, matchedSubject.id).catch(
                  () => [] as Unit[]
                ),
            canInspectAllContent
              ? listAllLessons()
                  .then((rows) =>
                    rows.filter((l) => matchClassKey(l.classId) && matchSubjectKey(l.subjectId))
                  )
                  .catch(() => [] as Lesson[])
              : listPublishedLessonsByClass(classSlug, matchedSubject.id).catch(
                  () => [] as Lesson[]
                ),
            listLessonLearningPackages(!canInspectAllContent).catch(
              () => [] as LessonLearningPackage[]
            ),
            listTeacherActivities(!canInspectAllContent).catch(() => [] as TeacherActivityRecord[]),
          ]);

        if (!active) return;
        setTextbooks(pubBooks);
        setUnits(pubUnits);
        setLessons(pubLessons);

        const matchesClass = (cid?: string) =>
          Boolean(
            cid &&
              (cid === classSlug ||
                (matchedClass?.id && cid === matchedClass.id) ||
                cid.toLowerCase() === classSlug.toLowerCase())
          );
        const matchesSubject = (sid?: string) =>
          Boolean(
            sid &&
              (sid === matchedSubject.id ||
                (matchedSubject.slug && sid === matchedSubject.slug) ||
                sid.toLowerCase() === subjectSlug.toLowerCase())
          );
        const normTitle = (v?: string) =>
          (v || '')
            .toLowerCase()
            .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
            .trim();

        const pkgMap = new Map<string, LessonLearningPackage>();
        const pkgTitleMap = new Map<string, LessonLearningPackage>();
        for (const p of pubPackages) {
          if (matchesClass(p.classId) && matchesSubject(p.subjectId)) {
            pkgMap.set(p.lessonId, p);
            const tEn = normTitle(p.titleEn);
            const tKn = normTitle(p.titleKn);
            if (tEn) pkgTitleMap.set(tEn, p);
            if (tKn) pkgTitleMap.set(tKn, p);
          }
        }
        setPackagesByLessonId(pkgMap);
        setPackagesByTitleKey(pkgTitleMap);
        setPublishedActivities(
          pubActs.filter(
            (a) => matchesClass(a.classId) && matchesSubject(a.subjectId)
          )
        );
        setLoading(false);
      } catch {
        if (active) setLoading(false);
      }
    };

    void loadSubjectCatalog();

    return () => {
      active = false;
    };
  }, [classSlug, subjectSlug, isAuthorizedTeacher, canInspectAllContent, firebaseUser?.uid]);

  useEffect(() => {
    let active = true;
    if (!student) {
      setProgressByLessonId(new Map());
      return;
    }
    fetchStudentOwnProgressList(student)
      .then((records) => {
        if (!active) return;
        setProgressByLessonId(new Map(records.map((r) => [r.lessonId, r])));
      })
      .catch(() => {
        if (active) setProgressByLessonId(new Map());
      });
    return () => {
      active = false;
    };
  }, [student]);

  const isKannada = isKannadaSubject(subject ?? subjectSlug);
  const isClass1English = isClass1EnglishContext(
    classSlug,
    subject?.slug || subject?.nameEn || subjectSlug
  );
  const isClass1Kannada = isClass1KannadaContext(
    classSlug,
    subject?.slug || subject?.nameEn || subjectSlug
  );

  const classTitle = isKannada
    ? formatKannadaClassLabel(classRecord?.gradeNumber ?? fallbackClass.gradeNumber)
    : tc(
        classRecord?.nameEn ?? fallbackClass.nameEn,
        classRecord?.nameKn ?? fallbackClass.nameKn
      );

  const subjectTitle = isKannada
    ? toKannadaOnlyText(subject?.nameKn, subject?.nameEn, KN_SUBJECT_UI.subjectTitle)
    : subject
      ? tc(subject.nameEn, subject.nameKn)
      : subjectSlug;

  const resolvedSubjectSlug = subject
    ? subject.slug || toSlug(subject.nameEn, 'subject')
    : subjectSlug;

  // Deduplicate textbooks (Part 1 & Part 2), repeating Part 1 units, and duplicate lessons cleanly
  const dedupedCatalog = useMemo(() => {
    const publishedPkgIds = new Set(packagesByLessonId.keys());
    return dedupeSubjectCatalog(textbooks, units, lessons, publishedPkgIds);
  }, [textbooks, units, lessons, packagesByLessonId]);

  const annotatedBooks = useMemo(
    () => annotateSubjectTextbooks(dedupedCatalog.books),
    [dedupedCatalog.books]
  );
  const hasMultipleParts = annotatedBooks.length > 1;
  const visibleUnits = dedupedCatalog.units;
  const visibleLessons = useMemo(
    () =>
      isClass1English
        ? ensureClass1EnglishUnit1Lessons(visibleUnits, dedupedCatalog.lessons)
        : dedupedCatalog.lessons,
    [isClass1English, visibleUnits, dedupedCatalog.lessons]
  );

  const displayedBooks = useMemo(() => {
    if (selectedBookId === 'all') return annotatedBooks;
    return annotatedBooks.filter((item) => item.book.id === selectedBookId);
  }, [annotatedBooks, selectedBookId]);

  // Teacher Hub published AI packages & 5E Homework/Activities live in "Extra Activities" for ALL classes & subjects
  const normLessonTitle = (v?: string) =>
    (v || '')
      .toLowerCase()
      .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
      .trim();

  const findTeacherPkgForLesson = (lesson: Lesson): LessonLearningPackage | undefined => {
    const direct = packagesByLessonId.get(lesson.id);
    if (direct) return direct;
    const keys = [lesson.titleEn, lesson.title, lesson.titleKn]
      .map(normLessonTitle)
      .filter(Boolean);
    for (const k of keys) {
      const matched = packagesByTitleKey.get(k);
      if (matched) return matched;
    }
    return undefined;
  };

  const teacherExtraEntries = useMemo(() => {
    const unitById = new Map(visibleUnits.map((u) => [u.id, u]));
    const items: Array<{
      lesson: Lesson;
      unit: Unit;
      teacherPkg: LessonLearningPackage;
      extraUrl: string;
    }> = [];
    const seenPkgIds = new Set<string>();
    for (const lesson of visibleLessons) {
      const teacherPkg = findTeacherPkgForLesson(lesson);
      if (!teacherPkg || seenPkgIds.has(teacherPkg.id)) continue;
      const unit = unitById.get(lesson.unitId);
      if (!unit) continue;
      seenPkgIds.add(teacherPkg.id);
      const uSlug =
        unit.slug || toSlug(unit.titleEn || unit.title, `unit-${unit.unitNumber}`);
      const extraUrl = `/learn/${classSlug}/${resolvedSubjectSlug}/unit-${unit.unitNumber}/${uSlug}/lesson/${lesson.id}?stage=extra`;
      items.push({ lesson, unit, teacherPkg, extraUrl });
    }
    return items;
  }, [
    visibleUnits,
    visibleLessons,
    packagesByLessonId,
    packagesByTitleKey,
    classSlug,
    resolvedSubjectSlug,
  ]);

  const homeworkActivityEntries = useMemo(() => {
    const unitById = new Map(visibleUnits.map((u) => [u.id, u]));
    const lessonById = new Map(visibleLessons.map((l) => [l.id, l]));
    const lessonByTitle = new Map<string, Lesson>();
    for (const l of visibleLessons) {
      const kEn = normLessonTitle(l.titleEn || l.title);
      const kKn = normLessonTitle(l.titleKn);
      if (kEn) lessonByTitle.set(kEn, l);
      if (kKn) lessonByTitle.set(kKn, l);
    }
    return publishedActivities.map((act) => {
      const matchedLesson =
        lessonById.get(act.lessonId) ||
        lessonByTitle.get(normLessonTitle(act.lessonTitleEn));
      const matchedUnit = matchedLesson ? unitById.get(matchedLesson.unitId) : undefined;
      const uSlug = matchedUnit
        ? matchedUnit.slug ||
          toSlug(matchedUnit.titleEn || matchedUnit.title, `unit-${matchedUnit.unitNumber}`)
        : 'unit-1';
      const uNum = matchedUnit?.unitNumber ?? 1;
      const targetLessonId = matchedLesson?.id || act.lessonId;
      const extraUrl = `/learn/${classSlug}/${resolvedSubjectSlug}/unit-${uNum}/${uSlug}/lesson/${targetLessonId}?stage=extra`;
      return { activity: act, lesson: matchedLesson, unit: matchedUnit, extraUrl };
    });
  }, [
    publishedActivities,
    visibleUnits,
    visibleLessons,
    classSlug,
    resolvedSubjectSlug,
  ]);

  const textbookTileLabel = isKannada
    ? hasMultipleParts
      ? `ಪಠ್ಯಪುಸ್ತಕಗಳು (ಭಾಗ 1–${annotatedBooks.length})`
      : KN_SUBJECT_UI.textbookSingular
    : hasMultipleParts
      ? preferKn
        ? `ಪಠ್ಯಪುಸ್ತಕಗಳು (ಭಾಗ 1–${annotatedBooks.length})`
        : `Textbooks (Part 1 & ${annotatedBooks.length === 2 ? 'Part 2' : `Part ${annotatedBooks.length}`})`
      : preferKn
        ? 'ಪಠ್ಯಪುಸ್ತಕ'
        : 'Textbook';

  const unitsTileLabel = isKannada
    ? hasMultipleParts
      ? 'ಒಟ್ಟು ಘಟಕಗಳು (ಭಾಗ 1 + 2)'
      : KN_SUBJECT_UI.totalUnits
    : hasMultipleParts
      ? preferKn
        ? 'ಒಟ್ಟು ಘಟಕಗಳು (ಭಾಗ 1 + 2)'
        : 'Total Units (Part 1 + 2)'
      : preferKn
        ? 'ಪ್ರಕಟಿತ ಘಟಕಗಳು'
        : 'Published Units';

  const lessonsTileLabel = isKannada
    ? hasMultipleParts
      ? 'ಒಟ್ಟು ಪಾಠಗಳು (ಭಾಗ 1 + 2)'
      : KN_SUBJECT_UI.totalLessons
    : hasMultipleParts
      ? preferKn
        ? 'ಒಟ್ಟು ಪಾಠಗಳು (ಭಾಗ 1 + 2)'
        : 'Total Lessons (Part 1 + 2)'
      : preferKn
        ? 'ಕಲಿಕೆಗೆ ಸಿದ್ಧ ಪಾಠಗಳು'
        : 'Lessons Ready';

  return (
    <div className={`space-y-7 ${isKannada ? 'kannada-subject-only' : ''}`}>
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm font-bold"
      >
        <Link
          to="/learn"
          className="inline-flex items-center gap-1 text-[#0B3C7D] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isKannada ? KN_SUBJECT_UI.allClasses : t(translations.nav.allClasses)}</span>
        </Link>
        <ChevronRight className="h-4 w-4 text-[#5B6B85]" />
        <Link
          to={`/learn/${classSlug}`}
          className="text-[#0B3C7D] hover:underline"
        >
          {classTitle}
        </Link>
        <ChevronRight className="h-4 w-4 text-[#5B6B85]" />
        <span className="text-[#1D2B45]">{subjectTitle}</span>
      </nav>

      {accessStatus !== 'active' ? (
        <StudentClassLockNotice status={accessStatus} targetClassName={classTitle} />
      ) : loading ? (
        <div className="space-y-4">
          <div className="sh-card h-36 animate-pulse" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="sh-card h-56 animate-pulse" />
            ))}
          </div>
        </div>
      ) : !subject ? (
        <div className="sh-card space-y-3 p-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0B3C7D]">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
            {isKannada ? 'ವಿಷಯ ಲಭ್ಯವಿಲ್ಲ' : 'Subject Not Available'}
          </h1>
          <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
            {isKannada
              ? `${classTitle} ಗೆ ಈ ವಿಷಯವು ಪ್ರಸ್ತುತ ಸಕ್ರಿಯವಾಗಿಲ್ಲ.`
              : `This subject is not currently active for ${classTitle}. Return to the class page to view available subjects.`}
          </p>
          <div className="pt-2">
            <Link
              to={`/learn/${classSlug}`}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isKannada ? `${classTitle} ಗೆ ಹಿಂತಿರುಗಿ` : `Back to ${classTitle}`}</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Explorer Subject Hero */}
          <section className="sh-hero p-6 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFC93C]">
              {classTitle} ·{' '}
              {formatTextbookCountSummary(annotatedBooks.length, isKannada || preferKn)}
            </p>
            <h1 className="sh-display mt-2 text-3xl font-extrabold text-white sm:text-4xl">
              {subjectTitle}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-semibold text-white/90 sm:text-base">
              {isKannada
                ? KN_SUBJECT_UI.subjectSubtitle
                : preferKn
                  ? 'ಕೆಳಗಿನ ಘಟಕ ಮತ್ತು ಪಾಠದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ — ನಿಮ್ಮ ಸ್ವಯಂ ಕಲಿಕೆ, ಆಟಗಳು ಮತ್ತು LBA ಚಟುವಟಿಕೆಗಳು ತಕ್ಷಣ ಆರಂಭವಾಗುತ್ತವೆ!'
                  : 'Pick any lesson picture under its unit below to jump right into interactive scenes, games, and LBA activities!'}
            </p>
          </section>

          {/* Combined Totals Stat Strip (Part 1 + Part 2 Combined) */}
          <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <ExplorerStatTile
              value={annotatedBooks.length}
              label={textbookTileLabel}
              tone="sky"
            />
            <ExplorerStatTile
              value={visibleUnits.length}
              label={unitsTileLabel}
              tone="sun"
            />
            <ExplorerStatTile
              value={visibleLessons.length}
              label={lessonsTileLabel}
              tone="leaf"
            />
          </section>

          {/* Interactive Part Switcher — ONLY shown when 2+ Textbooks exist (Part 1 & Part 2) */}
          {hasMultipleParts && (
            <section
              aria-label={isKannada ? KN_SUBJECT_UI.choosePart : 'Select Textbook Part'}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9E6F5] bg-white px-4 py-3"
            >
              <div className="text-xs font-extrabold text-[#0B3C7D]">
                {isKannada || preferKn
                  ? `ಪಠ್ಯಪುಸ್ತಕ ಭಾಗ ಆಯ್ಕೆ (${annotatedBooks.length} ಪಠ್ಯಪುಸ್ತಕಗಳು · ಒಟ್ಟು ${visibleUnits.length} ಘಟಕಗಳು · ${visibleLessons.length} ಪಾಠಗಳು)`
                  : `Switch Textbook Volume · Combined Total: ${visibleUnits.length} Units & ${visibleLessons.length} Lessons`}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F4F9FF] p-1">
                <button
                  type="button"
                  onClick={() => setSelectedBookId('all')}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    selectedBookId === 'all'
                      ? 'bg-[#0B3C7D] text-white shadow-sm'
                      : 'text-[#0B3C7D] hover:bg-white'
                  }`}
                >
                  {isKannada
                    ? KN_SUBJECT_UI.allParts(annotatedBooks.length)
                    : preferKn
                      ? `ಎಲ್ಲಾ ಭಾಗಗಳು (1 & ${annotatedBooks.length})`
                      : `All Parts (Part 1 & ${annotatedBooks.length})`}
                </button>
                {annotatedBooks.map((item) => {
                  const partUnits = visibleUnits.filter(
                    (u) => u.textbookId === item.book.id
                  );
                  const partUnitIds = new Set(partUnits.map((u) => u.id));
                  const partLessonsCount = visibleLessons.filter((l) =>
                    partUnitIds.has(l.unitId)
                  ).length;
                  const active = selectedBookId === item.book.id;
                  return (
                    <button
                      key={item.book.id}
                      type="button"
                      onClick={() => setSelectedBookId(item.book.id)}
                      className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        active
                          ? 'bg-[#0B3C7D] text-white shadow-sm'
                          : 'text-[#0B3C7D] hover:bg-white'
                      }`}
                    >
                      {isKannada
                        ? `${item.partLabelKn} (${partUnits.length} ಘಟಕ · ${partLessonsCount} ಪಾಠ)`
                        : `${tc(item.partLabelEn, item.partLabelKn)} (${partUnits.length}U · ${partLessonsCount}L)`}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Textbooks → Units → Direct Clickable Lesson Picture Cards */}
          {annotatedBooks.length === 0 ? (
            <div className="sh-card space-y-3 p-10 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0B3C7D]">
                <BookOpen className="h-6 w-6" />
              </div>
              <h2 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                {isKannada ? 'ಪಾಠಗಳು ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿವೆ' : 'Lessons Coming Soon'}
              </h2>
              <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
                {isKannada
                  ? `${classTitle} ${subjectTitle} ವಿಷಯದ ಪಠ್ಯಪುಸ್ತಕಗಳು ಮತ್ತು ಘಟಕಗಳು ಶೀಘ್ರದಲ್ಲೇ ಲಭ್ಯವಾಗುತ್ತವೆ.`
                  : `No published textbooks or units are available yet for ${subjectTitle} in ${classTitle}. Check back soon!`}
              </p>
            </div>
          ) : (
            <div className="space-y-9">
              {displayedBooks.map(({ book, partLabelEn, partLabelKn }) => {
                const bookUnits = visibleUnits.filter(
                  (u) => u.textbookId === book.id
                );
                const bookUnitIds = new Set(bookUnits.map((u) => u.id));
                const bookLessonCount = visibleLessons.filter((l) =>
                  bookUnitIds.has(l.unitId)
                ).length;

                const bookDisplayTitle = isKannada
                  ? toKannadaOnlyText(
                      book.titleKn,
                      book.titleEn,
                      `${classTitle} ${KN_SUBJECT_UI.subjectTitle} ${KN_SUBJECT_UI.textbookSingular}`
                    )
                  : tc(book.titleEn, book.titleKn);

                return (
                  <section
                    key={book.id}
                    aria-label={bookDisplayTitle}
                    className="space-y-5"
                  >
                    {/* Textbook Header Card (Clean hairline border — Part label shown ONLY if 2+ books) */}
                    <div className="sh-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                      {book.coverImageUrl ? (
                        <SafeImage
                          src={book.coverImageUrl}
                          alt={bookDisplayTitle}
                          className="h-20 w-16 shrink-0 rounded-xl border border-[#D9E6F5] object-cover"
                        />
                      ) : (
                        <div className="grid h-16 w-14 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
                          <BookOpen className="h-7 w-7" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-xs font-extrabold text-[#1B5FB0]">
                          {isKannada ? (
                            <>
                              {partLabelKn ? `${partLabelKn} · ` : ''}
                              {KN_SUBJECT_UI.textbookSingular}
                            </>
                          ) : (
                            <>
                              {partLabelEn ? `${tc(partLabelEn, partLabelKn)} · ` : ''}
                              {preferKn ? 'ಪಠ್ಯಪುಸ್ತಕ' : 'Textbook'}
                              {book.board ? ` · ${book.board}` : ''}
                              {book.medium ? ` · ${book.medium}` : ''}
                            </>
                          )}
                        </p>
                        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                          {bookDisplayTitle}
                        </h2>
                        {!isKannada && book.description && (
                          <p className="text-sm font-semibold text-[#5B6B85]">
                            {book.description}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-xs font-bold text-[#5B6B85] tabular-nums sm:text-right">
                        <p className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                          {isKannada
                            ? `${bookUnits.length} ಘಟಕಗಳು · ${bookLessonCount} ಪಾಠಗಳು`
                            : `${bookUnits.length} ${bookUnits.length === 1 ? 'Unit' : 'Units'} · ${bookLessonCount} ${bookLessonCount === 1 ? 'Lesson' : 'Lessons'}`}
                        </p>
                        {book.totalPages && (
                          <p>
                            {isKannada
                              ? `${book.totalPages} ಪುಟಗಳು`
                              : `${book.totalPages} pages`}
                          </p>
                        )}
                      </div>
                    </div>

                    {bookUnits.length === 0 ? (
                      <div className="sh-card flex flex-wrap items-center justify-between gap-3 p-5 text-sm font-semibold text-[#5B6B85]">
                        <div className="flex items-center gap-3">
                          <Layers className="h-4 w-4 shrink-0 text-[#0B3C7D]" />
                          <span>
                            {isKannada
                              ? KN_SUBJECT_UI.noUnitsYet
                              : preferKn
                                ? 'ಈ ಪಠ್ಯಪುಸ್ತಕದ ಘಟಕಗಳು ಮತ್ತು ಪಾಠಗಳ ಪಟ್ಟಿಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ನಂತರ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.'
                                : 'Units and lesson names for this textbook will appear here once scanned from the uploaded PDF.'}
                          </span>
                        </div>
                        {isSuperAdmin && !isKannada && (
                          <Link
                            to="/teacher/textbooks"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] whitespace-nowrap"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Scan Units in Textbook Manager →</span>
                          </Link>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {bookUnits.map((unit, uIdx) => {
                          const unitLessons = visibleLessons
                            .filter((l) => l.unitId === unit.id)
                            .sort((a, b) => a.lessonSequence - b.lessonSequence);

                          const unitSlug =
                            unit.slug ||
                            toSlug(
                              unit.titleEn || unit.title,
                              `unit-${unit.unitNumber}`
                            );
                          const unitUrl = `/learn/${classSlug}/${resolvedSubjectSlug}/unit-${unit.unitNumber}/${unitSlug}`;

                          const unitDisplayTitle = isKannada
                            ? toKannadaOnlyText(
                                unit.titleKn,
                                unit.titleEn || unit.title,
                                KN_SUBJECT_UI.unitLabel(unit.unitNumber)
                              )
                            : tc(unit.titleEn || unit.title, unit.titleKn);

                          return (
                            <div
                              key={unit.id}
                              className="space-y-4 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-5"
                            >
                              {/* Unit Header Row */}
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3EEF9] pb-3.5">
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <ExplorerTileBadge
                                    label={unit.unitNumber}
                                    tone={TONE_CYCLE[uIdx % TONE_CYCLE.length]}
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-extrabold text-[#1B5FB0] tabular-nums">
                                      {isKannada ? (
                                        <>
                                          {partLabelKn ? `${partLabelKn} · ` : ''}
                                          {KN_SUBJECT_UI.unitLabel(unit.unitNumber)}
                                          {unit.startPage
                                            ? ` · ${KN_SUBJECT_UI.pagesRange(unit.startPage, unit.endPage)}`
                                            : ''}
                                          {` · ${unitLessons.length} ಪಾಠಗಳು`}
                                        </>
                                      ) : (
                                        <>
                                          {partLabelEn ? `${tc(partLabelEn, partLabelKn)} · ` : ''}
                                          Unit {unit.unitNumber}
                                          {unit.startPage
                                            ? ` · Pages ${unit.startPage}${
                                                unit.endPage ? `–${unit.endPage}` : ''
                                              }`
                                            : ''}
                                          {' · '}
                                          {unitLessons.length}{' '}
                                          {unitLessons.length === 1 ? 'Lesson' : 'Lessons'}
                                        </>
                                      )}
                                    </p>
                                    <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
                                      {unitDisplayTitle}
                                    </h3>
                                  </div>
                                </div>

                                <Link
                                  to={unitUrl}
                                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B3C7D] hover:text-[#1B5FB0] hover:underline whitespace-nowrap shrink-0"
                                >
                                  <span>
                                    {isKannada
                                      ? KN_SUBJECT_UI.unitDetails
                                      : preferKn
                                        ? 'ಘಟಕ ವಿವರ'
                                        : 'Unit Details'}
                                  </span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>

                              {/* Direct Clickable Lesson Picture Cards */}
                              {unitLessons.length === 0 ? (
                                <p className="py-2 text-sm font-semibold text-[#5B6B85]">
                                  {isKannada
                                    ? KN_SUBJECT_UI.noLessonsYet
                                    : preferKn
                                      ? 'ಈ ಘಟಕದ ಪಾಠಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.'
                                      : 'Lessons for this unit will appear here as soon as your teacher publishes them.'}
                                </p>
                              ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                  {unitLessons.map((lesson, lIdx) => {
                                    const teacherAiPkg = packagesByLessonId.get(lesson.id);
                                    const strictCuratedOnly = isClass1Kannada
                                      ? Boolean(teacherAiPkg) ||
                                        !isGenericKannadaTitle(lesson.titleKn || lesson.titleEn || lesson.title)
                                      : Boolean(teacherAiPkg) ||
                                        !isGenericCuratedTitle(lesson.titleEn || lesson.title);
                                    const curatedPkg = isClass1English
                                      ? buildCuratedClass1EnglishPackage({
                                          lesson: {
                                            ...lesson,
                                            classId: classSlug,
                                            subjectId: subject?.slug || subjectSlug,
                                          },
                                          unitNumber: unit.unitNumber,
                                          strictKeywordOnly: strictCuratedOnly,
                                        })
                                      : isClass1Kannada
                                        ? buildCuratedClass1KannadaPackage({
                                            lesson: {
                                              ...lesson,
                                              classId: classSlug,
                                              subjectId: subject?.slug || subjectSlug,
                                            },
                                            unitNumber: unit.unitNumber,
                                            strictKeywordOnly: strictCuratedOnly,
                                          })
                                        : null;
                                    const primaryPkg = curatedPkg ?? teacherAiPkg;

                                    const curatedThumb = isClass1English
                                      ? getCuratedClass1EnglishThumbnail({
                                          classId: classSlug,
                                          subjectId: subject?.slug || subjectSlug,
                                          titleEn: lesson.titleEn,
                                          title: lesson.title,
                                          unitNumber: unit.unitNumber,
                                          lessonSequence: lesson.lessonSequence || lIdx + 1,
                                          strictKeywordOnly: strictCuratedOnly,
                                        })
                                      : isClass1Kannada
                                        ? getCuratedClass1KannadaThumbnail({
                                            classId: classSlug,
                                            subjectId: subject?.slug || subjectSlug,
                                            titleEn: lesson.titleEn,
                                            titleKn: lesson.titleKn,
                                            title: lesson.title,
                                            unitNumber: unit.unitNumber,
                                            lessonSequence: lesson.lessonSequence || lIdx + 1,
                                            strictKeywordOnly: strictCuratedOnly,
                                          })
                                        : null;

                                    const prog = progressByLessonId.get(lesson.id);
                                    const thumbUrl = resolveLessonThumbnail(
                                      lesson,
                                      primaryPkg,
                                      unit,
                                      curatedThumb
                                    );
                                    const lessonUrl = `${unitUrl}/lesson/${lesson.id}`;
                                    const pct = prog?.overallPercent ?? 0;
                                    const isDone = Boolean(prog?.unitTestSubmitted);

                                    const sceneCount = primaryPkg?.scenes.length ?? 0;
                                    const gameCount = primaryPkg?.interactiveGames.length ?? 0;
                                    const lbaCount = primaryPkg?.lbaItems.length ?? 0;

                                    const lessonSeq = lesson.lessonSequence || lIdx + 1;
                                    const lessonDisplayTitle = isKannada
                                      ? toKannadaOnlyText(
                                          lesson.titleKn,
                                          lesson.titleEn || lesson.title,
                                          KN_SUBJECT_UI.lessonLabel(lessonSeq)
                                        )
                                      : tc(
                                          lesson.titleEn || lesson.title,
                                          lesson.titleKn
                                        );

                                    const lessonDesc = isKannada
                                      ? toKannadaOnlyText(lesson.summaryKn, '', '')
                                      : tc(
                                          lesson.description || lesson.summaryEn || '',
                                          lesson.summaryKn
                                        );

                                    return (
                                      <Link
                                        key={lesson.id}
                                        to={lessonUrl}
                                        className="sh-card group flex flex-col overflow-hidden bg-white transition duration-150 hover:-translate-y-0.5 hover:border-[#0B3C7D]"
                                      >
                                        {/* Lesson Picture Thumbnail (Direct Pick!) */}
                                        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E6EFF9] bg-gradient-to-br from-[#EAF4FF] via-[#FFF8E1] to-[#E9F9EE]">
                                          {thumbUrl ? (
                                            <SafeImage
                                              src={thumbUrl}
                                              alt={lessonDisplayTitle}
                                              fallbackTitle={lessonDisplayTitle}
                                              className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                                            />
                                          ) : (
                                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                                              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/90 text-[#0B3C7D] shadow-sm">
                                                <BookOpen className="h-6 w-6" />
                                              </div>
                                              <span className="sh-display line-clamp-2 text-sm font-extrabold text-[#0B3C7D]">
                                                {lessonDisplayTitle}
                                              </span>
                                            </div>
                                          )}

                                          {/* Top-left lesson number + Top-right completion indicator */}
                                          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                                            <span className="rounded-lg bg-[#0B3C7D]/90 px-2.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-xs tabular-nums">
                                              {isKannada || preferKn
                                                ? KN_SUBJECT_UI.lessonLabel(lessonSeq)
                                                : `Lesson ${lessonSeq}`}
                                            </span>
                                            {isDone ? (
                                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#2E9E4A] px-2.5 py-1 text-[11px] font-extrabold text-white">
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                <span>
                                                  {isKannada
                                                    ? KN_SUBJECT_UI.completed
                                                    : preferKn
                                                      ? 'ಪೂರ್ಣ'
                                                      : 'Completed'}
                                                </span>
                                              </span>
                                            ) : pct > 0 ? (
                                              <span className="rounded-lg bg-[#FFC93C] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] tabular-nums">
                                                {pct}%
                                              </span>
                                            ) : null}
                                          </div>
                                        </div>

                                        {/* Lesson Info & Direct Start CTA */}
                                        <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                                          <div className="space-y-1.5">
                                            <p className="text-xs font-bold text-[#5B6B85] tabular-nums">
                                              {isKannada ? (
                                                <>
                                                  {KN_SUBJECT_UI.unitLabel(unit.unitNumber)}
                                                  {lesson.startPage
                                                    ? ` · ${KN_SUBJECT_UI.pagesRange(lesson.startPage, lesson.endPage)}`
                                                    : ''}
                                                </>
                                              ) : (
                                                <>
                                                  Unit {unit.unitNumber}
                                                  {lesson.startPage
                                                    ? ` · Pages ${lesson.startPage}${
                                                        lesson.endPage
                                                          ? `–${lesson.endPage}`
                                                          : ''
                                                      }`
                                                    : ''}
                                                </>
                                              )}
                                            </p>
                                            <h4 className="sh-display text-lg font-extrabold leading-snug text-[#0B3C7D] group-hover:text-[#1B5FB0]">
                                              {lessonDisplayTitle}
                                            </h4>
                                            {lessonDesc && (
                                              <p className="line-clamp-2 text-xs font-semibold text-[#5B6B85]">
                                                {lessonDesc}
                                              </p>
                                            )}
                                          </div>

                                          <div className="space-y-2.5 border-t border-[#E6EFF9] pt-3">
                                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold text-[#5B6B85] tabular-nums">
                                              {primaryPkg ? (
                                                <>
                                                  <span>
                                                    {isKannada
                                                      ? KN_SUBJECT_UI.scenesCount(sceneCount)
                                                      : `${sceneCount} Scenes`}
                                                  </span>
                                                  <span aria-hidden="true">·</span>
                                                  <span className="inline-flex items-center gap-1 text-[#0B3C7D]">
                                                    <Gamepad2 className="h-3 w-3" />
                                                    {isKannada
                                                      ? KN_SUBJECT_UI.gamesCount(gameCount)
                                                      : `${gameCount} Games`}
                                                  </span>
                                                  <span aria-hidden="true">·</span>
                                                  <span className="text-[#8A5A00]">
                                                    {isKannada ? '1. ಪ್ರಶ್ನೆ ಕೋಶ' : '1. Question Bank'}
                                                  </span>
                                                  {lbaCount > 0 && (
                                                    <>
                                                      <span aria-hidden="true">·</span>
                                                      <span className="inline-flex items-center gap-1 text-[#2E9E4A]">
                                                        <Sparkles className="h-3 w-3" />
                                                        {isKannada
                                                          ? `2. ${KN_SUBJECT_UI.lbaCount(lbaCount)}`
                                                          : `2. ${lbaCount} LBA`}
                                                      </span>
                                                    </>
                                                  )}
                                                  <span aria-hidden="true">·</span>
                                                  <span>{isKannada ? '3. ಘಟಕ ಪರೀಕ್ಷೆ' : '3. Unit Test'}</span>
                                                </>
                                              ) : (
                                                <span>
                                                  {isKannada
                                                    ? `ಪಠ್ಯಪುಸ್ತಕ ಪಾಠ · ${KN_SUBJECT_UI.unitLabel(unit.unitNumber)}`
                                                    : preferKn
                                                      ? `ಪಠ್ಯಪುಸ್ತಕ ಪಾಠ · ಘಟಕ ${unit.unitNumber}`
                                                      : `Textbook Lesson · Unit ${unit.unitNumber}`}
                                                </span>
                                              )}
                                            </div>

                                            {pct > 0 && (
                                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6EFF9]">
                                                <div
                                                  className="h-full rounded-full bg-[#2E9E4A] transition-all"
                                                  style={{ width: `${Math.min(100, pct)}%` }}
                                                />
                                              </div>
                                            )}

                                            <div
                                              className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                                                primaryPkg
                                                  ? 'bg-[#FFC93C] text-[#0B3C7D] group-hover:bg-[#ffd562]'
                                                  : 'bg-[#EAF4FF] text-[#0B3C7D] group-hover:bg-[#d8ebff]'
                                              }`}
                                            >
                                              <span className="inline-flex items-center gap-1.5">
                                                <Play className="h-3.5 w-3.5 fill-current" />
                                                <span>
                                                  {primaryPkg
                                                    ? pct > 0
                                                      ? isKannada
                                                        ? KN_SUBJECT_UI.continueLearning
                                                        : preferKn
                                                          ? 'ಮುಂದುವರಿಸಿ'
                                                          : 'Continue Learning'
                                                      : isKannada
                                                        ? KN_SUBJECT_UI.startSelfLearning
                                                        : preferKn
                                                          ? 'ಸ್ವಯಂ ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ'
                                                          : 'Start Self-Learning'
                                                    : isKannada
                                                      ? KN_SUBJECT_UI.openLesson
                                                      : preferKn
                                                        ? 'ಪಾಠ ತೆರೆಯಿರಿ'
                                                        : 'Open Textbook Lesson'}
                                                </span>
                                              </span>
                                              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                                            </div>
                                          </div>
                                        </div>
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}

              {/* Published Homework & 5E Session Activities from Teacher Studio */}
              {homeworkActivityEntries.length > 0 && (
                <section
                  aria-labelledby="homework-session-activities-heading"
                  className="space-y-4 rounded-2xl border-2 border-[#C7DCFA] bg-[#F4F9FF] p-5 sm:p-6"
                >
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      {isKannada || preferKn
                        ? 'ಶಿಕ್ಷಕರು ನೀಡಿದ ಹೋಮ್‌ವರ್ಕ್ · 5E ಅವಧಿವಾರು'
                        : 'Teacher Assigned · 5E Period-wise Homework'}
                    </p>
                    <h2
                      id="homework-session-activities-heading"
                      className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]"
                    >
                      {isKannada || preferKn
                        ? 'ಹೋಮ್‌ವರ್ಕ್ ಮತ್ತು ಪ್ರಾಜೆಕ್ಟ್‌ಗಳು'
                        : 'Homework & Assignments'}
                    </h2>
                    <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
                      {isKannada || preferKn
                        ? 'ಆಯಾ ದಿನಾಂಕದ 5E ಅವಧಿಯ ಹೋಮ್‌ವರ್ಕ್, ಪ್ರಾಜೆಕ್ಟ್ ಅಥವಾ ಅಸೈನ್‌ಮೆಂಟ್ ತೆರೆದು ಉತ್ತರಿಸಿ ಸಲ್ಲಿಸಿ.'
                        : 'Open the Homework tab for each lesson to solve and submit today’s teacher-assigned homework, project, or assignment.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {homeworkActivityEntries.map(({ activity, unit, extraUrl }) => {
                      const typeMeta = getActivityTypeMeta(activity.activityType);
                      const unitDisplay =
                        activity.unitTitle ||
                        (unit ? `Unit ${unit.unitNumber}` : '');
                      return (
                        <Link
                          key={activity.id}
                          to={extraUrl}
                          className="sh-card group flex flex-col justify-between gap-3 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#0B3C7D]"
                        >
                          <div className="space-y-1.5">
                            <p className="text-xs font-extrabold text-[#1B5FB0]">
                              {activity.assignedDate ? `${activity.assignedDate} · ` : ''}
                              {isKannada || preferKn
                                ? `ಅವಧಿ ${activity.sessionNumber} · ${typeMeta.labelKn}`
                                : `Period ${activity.sessionNumber} · ${typeMeta.labelEn}`}
                            </p>
                            <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D] group-hover:text-[#1B5FB0]">
                              {isKannada
                                ? activity.titleKn || activity.title
                                : tc(activity.title, activity.titleKn)}
                            </h3>
                            <p className="text-xs font-bold text-[#5B6B85]">
                              {unitDisplay ? `${unitDisplay} · ` : ''}
                              {activity.lessonTitleEn}
                              {activity.dueDate ? ` · Due ${activity.dueDate}` : ''}
                            </p>
                            <p className="text-xs font-semibold text-[#5B6B85] tabular-nums">
                              {isKannada
                                ? `${activity.items.length} ಪ್ರಶ್ನೆ/ಕಾರ್ಯ · ${activity.estimatedMinutes} ನಿಮಿಷ`
                                : `${activity.items.length} tasks · ~${activity.estimatedMinutes} min`}
                            </p>
                          </div>

                          <div className="flex items-center justify-between rounded-xl bg-[#FFC93C] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] transition group-hover:bg-[#ffd562]">
                            <span className="inline-flex items-center gap-1.5">
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>
                                {isKannada || preferKn ? 'ಹೋಮ್‌ವರ್ಕ್ ತೆರೆದು ಸಲ್ಲಿಸಿ' : 'Open & Submit Homework'}
                              </span>
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Teacher Hub AI-Created Packs live cleanly in the "Homework" tab */}
              {teacherExtraEntries.length > 0 && (
                <section
                  aria-labelledby="teacher-extra-activities-heading"
                  className="space-y-4 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        {isKannada || preferKn
                          ? 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ · ಹೋಮ್‌ವರ್ಕ್ ಪ್ಯಾಕ್'
                          : 'Teacher Studio · Homework Pack'}
                      </p>
                      <h2
                        id="teacher-extra-activities-heading"
                        className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D]"
                      >
                        {isKannada
                          ? 'ಶಿಕ್ಷಕರ ಹೋಮ್‌ವರ್ಕ್ ಪ್ಯಾಕ್‌ಗಳು'
                          : preferKn
                            ? 'ಶಿಕ್ಷಕರ ಹೋಮ್‌ವರ್ಕ್ ಪ್ಯಾಕ್‌ಗಳು (Homework)'
                            : 'Teacher Homework Packs'}
                      </h2>
                      <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
                        {isKannada || preferKn
                          ? 'ಶಿಕ್ಷಕರು AI ಸ್ಟುಡಿಯೋ ಮೂಲಕ ಸಿದ್ಧಪಡಿಸಿದ ಹೋಮ್‌ವರ್ಕ್, ಆಟಗಳು ಮತ್ತು LBA ಅಭ್ಯಾಸಗಳು ಇಲ್ಲಿ ಲಭ್ಯವಿವೆ.'
                          : 'Teacher-published AI practice packs, games, and LBA questions under each lesson’s Homework tab.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {teacherExtraEntries.map(({ lesson, unit, teacherPkg, extraUrl }) => (
                      <Link
                        key={`extra-${lesson.id}`}
                        to={extraUrl}
                        className="sh-card group flex flex-col justify-between gap-3 bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#0B3C7D]"
                      >
                        <div className="space-y-1.5">
                          <p className="text-xs font-extrabold text-[#1B5FB0]">
                            {isKannada
                              ? `${KN_SUBJECT_UI.unitLabel(unit.unitNumber)} · ಹೋಮ್‌ವರ್ಕ್ ಪ್ಯಾಕ್`
                              : `Unit ${unit.unitNumber} · Homework Pack`}
                          </p>
                          <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D] group-hover:text-[#1B5FB0]">
                            {isKannada
                              ? toKannadaOnlyText(
                                  lesson.titleKn,
                                  lesson.titleEn || lesson.title,
                                  KN_SUBJECT_UI.lessonLabel(lesson.lessonSequence || 1)
                                )
                              : tc(lesson.titleEn || lesson.title, lesson.titleKn)}
                          </h3>
                          <p className="text-xs font-bold text-[#5B6B85] tabular-nums">
                            {isKannada
                              ? `${teacherPkg.scenes.length} ಟಿಪ್ಪಣಿ · ${teacherPkg.interactiveGames.length} ಆಟಗಳು · ${teacherPkg.lbaItems.length} ಎಲ್.ಬಿ.ಎ ಪ್ರಶ್ನೆ`
                              : `${teacherPkg.scenes.length} Notes · ${teacherPkg.interactiveGames.length} Games · ${teacherPkg.lbaItems.length} LBA Items`}
                          </p>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-[#EAF4FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] transition group-hover:bg-[#d8ebff]">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>
                              {isKannada || preferKn ? 'ಹೋಮ್‌ವರ್ಕ್ ತೆರೆಯಿರಿ' : 'Open Homework'}
                            </span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
