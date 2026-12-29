import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Compass,
  Sparkles,
} from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import {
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
  listActiveClasses,
  listActiveSubjectsForClass,
  listPublishedLessonsByClass,
  listPublishedTextbooksByClassSubject,
  listPublishedUnitsByClassSubject,
  toSlug,
} from '../../services/database';
import { listLessonLearningPackages } from '../../services/step4Database';
import { listTeacherActivities } from '../../services/teacherActivityDatabase';
import type {
  AcademicClass,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';
import type { LessonLearningPackage } from '../../types/step4';
import type { TeacherActivityRecord } from '../../types/teacherActivity';
import {
  formatKannadaClassLabel,
  isKannadaSubject,
  KN_SUBJECT_UI,
  toKannadaOnlyText,
} from '../../utils/kannadaSubject';
import { dedupeSubjectCatalog } from '../../utils/textbookParts';

const TONE_CYCLE: ExplorerTileTone[] = ['sky', 'yellow', 'green', 'blue'];

export function StudentUnitPage() {
  const {
    classSlug = 'class-1',
    subjectSlug = '',
    unitSegment = '',
    unitSlug = '',
  } = useParams<{
    classSlug: string;
    subjectSlug: string;
    unitSegment: string;
    unitSlug: string;
  }>();

  const { t, tc } = useLanguage();
  const { isAuthorizedTeacher } = useAuth();
  const { student } = useStudentIdentity();
  const accessStatus = isAuthorizedTeacher
    ? 'active'
    : getStudentClassAccessStatus(student, classSlug);
  const fallbackClass =
    DEFAULT_CLASS_DEFINITIONS.find((c) => c.slug === classSlug) ??
    DEFAULT_CLASS_DEFINITIONS[0];

  const [classRecord, setClassRecord] = useState<AcademicClass | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [textbook, setTextbook] = useState<Textbook | null>(null);
  const [unit, setUnit] = useState<Unit | null>(null);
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const matchNum = /^unit-(\d+)$/i.exec(unitSegment);
    const parsedUnitNumber = matchNum ? Number(matchNum[1]) : null;

    Promise.all([
      listActiveClasses().catch(() => [] as AcademicClass[]),
      listActiveSubjectsForClass(classSlug).catch(() => [] as Subject[]),
    ])
      .then(async ([activeClasses, assignedSubjects]) => {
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
          setUnit(null);
          setLessons([]);
          setLoading(false);
          return;
        }

        const [pubBooks, pubUnits, pubLessons, pubPackages, pubActs] =
          await Promise.all([
            listPublishedTextbooksByClassSubject(classSlug, matchedSubject.id).catch(
              () => [] as Textbook[]
            ),
            listPublishedUnitsByClassSubject(classSlug, matchedSubject.id).catch(
              () => [] as Unit[]
            ),
            listPublishedLessonsByClass(classSlug, matchedSubject.id).catch(
              () => [] as Lesson[]
            ),
            listLessonLearningPackages(true).catch(
              () => [] as LessonLearningPackage[]
            ),
            listTeacherActivities(true).catch(() => [] as TeacherActivityRecord[]),
          ]);

        if (!active) return;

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
        const normT = (v?: string) =>
          (v || '')
            .toLowerCase()
            .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
            .trim();

        const pkgMap = new Map<string, LessonLearningPackage>();
        const pkgTitleMap = new Map<string, LessonLearningPackage>();
        for (const p of pubPackages) {
          if (matchesClass(p.classId) && matchesSubject(p.subjectId)) {
            pkgMap.set(p.lessonId, p);
            const tEn = normT(p.titleEn);
            const tKn = normT(p.titleKn);
            if (tEn) pkgTitleMap.set(tEn, p);
            if (tKn) pkgTitleMap.set(tKn, p);
          }
        }
        setPackagesByTitleKey(pkgTitleMap);
        setPublishedActivities(
          pubActs.filter(
            (a) => matchesClass(a.classId) && matchesSubject(a.subjectId)
          )
        );

        const deduped = dedupeSubjectCatalog(
          pubBooks,
          pubUnits,
          pubLessons,
          new Set(pkgMap.keys())
        );
        const pubBookMap = new Map(deduped.books.map((b) => [b.id, b]));
        const validUnits = deduped.units;

        const matchedUnit =
          validUnits.find(
            (u) =>
              (u.slug || toSlug(u.titleEn || u.title)).toLowerCase() ===
                unitSlug.toLowerCase() &&
              (parsedUnitNumber === null || u.unitNumber === parsedUnitNumber)
          ) ??
          validUnits.find(
            (u) =>
              (u.slug || toSlug(u.titleEn || u.title)).toLowerCase() ===
              unitSlug.toLowerCase()
          ) ??
          (parsedUnitNumber !== null
            ? validUnits.find((u) => u.unitNumber === parsedUnitNumber) ?? null
            : null);

        setUnit(matchedUnit);
        setTextbook(matchedUnit ? pubBookMap.get(matchedUnit.textbookId) ?? null : null);

        if (!matchedUnit) {
          setLessons([]);
          setPackagesByLessonId(new Map());
          setLoading(false);
          return;
        }

        const isC1Eng = isClass1EnglishContext(
          classSlug,
          matchedSubject.slug || matchedSubject.nameEn || subjectSlug
        );
        const restoredLessons = isC1Eng
          ? ensureClass1EnglishUnit1Lessons(validUnits, deduped.lessons)
          : deduped.lessons;
        const unitLessons = restoredLessons
          .filter((l) => l.unitId === matchedUnit.id)
          .sort((a, b) => a.lessonSequence - b.lessonSequence);

        setLessons(unitLessons);
        setPackagesByLessonId(pkgMap);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [classSlug, subjectSlug, unitSegment, unitSlug]);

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
  const unitTitle = unit
    ? isKannada
      ? toKannadaOnlyText(
          unit.titleKn,
          unit.titleEn || unit.title,
          KN_SUBJECT_UI.unitLabel(unit.unitNumber)
        )
      : tc(unit.titleEn || unit.title, unit.titleKn)
    : unitSlug;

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
        <Link to={`/learn/${classSlug}`} className="text-[#0B3C7D] hover:underline">
          {classTitle}
        </Link>
        <ChevronRight className="h-4 w-4 text-[#5B6B85]" />
        <Link
          to={`/learn/${classSlug}/${subjectSlug}`}
          className="text-[#0B3C7D] hover:underline"
        >
          {subjectTitle}
        </Link>
        <ChevronRight className="h-4 w-4 text-[#5B6B85]" />
        <span className="text-[#1D2B45]">
          {unit
            ? isKannada
              ? `${KN_SUBJECT_UI.unitLabel(unit.unitNumber)} – ${unitTitle}`
              : `Unit ${unit.unitNumber} – ${unitTitle}`
            : unitTitle}
        </span>
      </nav>

      {accessStatus !== 'active' ? (
        <StudentClassLockNotice status={accessStatus} targetClassName={classTitle} />
      ) : loading ? (
        <div className="space-y-4">
          <div className="sh-card h-40 animate-pulse" />
          <div className="sh-card h-32 animate-pulse" />
        </div>
      ) : !unit ? (
        <div className="sh-card space-y-3 p-10 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0B3C7D]">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
            {isKannada ? 'ಘಟಕ ಲಭ್ಯವಿಲ್ಲ' : 'Unit Not Available'}
          </h1>
          <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
            {isKannada
              ? `${subjectTitle} ವಿಷಯದಲ್ಲಿ ಈ ಘಟಕವು ಇನ್ನೂ ಪ್ರಕಟವಾಗಿಲ್ಲ.`
              : `This unit is either not yet published or could not be found in ${subjectTitle}.`}
          </p>
          <div className="pt-2">
            <Link
              to={`/learn/${classSlug}/${subjectSlug}`}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{isKannada ? KN_SUBJECT_UI.backToSubject : `Back to ${subjectTitle}`}</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Explorer Unit Hero */}
          <section className="sh-hero p-6 sm:p-8">
            <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              {classTitle} · {subjectTitle}
              {textbook
                ? ` · ${
                    isKannada
                      ? toKannadaOnlyText(
                          textbook.titleKn,
                          textbook.titleEn,
                          KN_SUBJECT_UI.textbookSingular
                        )
                      : tc(textbook.titleEn, textbook.titleKn)
                  }`
                : ''}
            </span>
            <h1 className="sh-display mt-2.5 text-3xl font-extrabold text-white sm:text-4xl">
              {isKannada
                ? `${KN_SUBJECT_UI.unitLabel(unit.unitNumber)}: ${unitTitle}`
                : `Unit ${unit.unitNumber}: ${unitTitle}`}
            </h1>
            {!isKannada && unit.description && (
              <p className="mt-1.5 max-w-2xl text-sm font-semibold text-white/90 sm:text-base">
                {unit.description}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-5 text-xs font-bold text-sky-100 tabular-nums">
              {unit.startPage && (
                <span>
                  {isKannada ? 'ಪಠ್ಯಪುಸ್ತಕದ ಪುಟಗಳು: ' : 'Textbook Pages: '}
                  <strong className="text-white">
                    {unit.startPage}
                    {unit.endPage ? `–${unit.endPage}` : ''}
                  </strong>
                </span>
              )}
              <span>
                {isKannada ? 'ಪಾಠಗಳು: ' : 'Published Lessons: '}
                <strong className="text-white">{lessons.length}</strong>
              </span>
            </div>
          </section>

          {unit.coverImageUrl && (
            <div className="sh-card p-4">
              <SafeImage
                src={unit.coverImageUrl}
                alt={unitTitle}
                className="max-h-72 w-full rounded-2xl object-cover"
              />
            </div>
          )}

          {/* Published Lessons */}
          <section aria-labelledby="unit-lessons-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="unit-lessons-heading"
                className="sh-display text-2xl font-extrabold text-[#0B3C7D]"
              >
                {isKannada
                  ? `${KN_SUBJECT_UI.unitLabel(unit.unitNumber)} ರ ಪಾಠಗಳು`
                  : `Lessons in Unit ${unit.unitNumber}`}
              </h2>
              <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
                {isKannada
                  ? `${lessons.length} ಪಾಠಗಳು`
                  : `${lessons.length} ${lessons.length === 1 ? 'lesson' : 'lessons'}`}
              </span>
            </div>

            {lessons.length === 0 ? (
              <div className="sh-card space-y-2.5 p-9 text-center">
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0B3C7D]">
                  <BookMarked className="h-5 w-5" />
                </div>
                <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                  {isKannada ? 'ಪಾಠಗಳು ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿವೆ' : t(translations.student.noLessonsTitle)}
                </h3>
                <p className="mx-auto max-w-md text-sm font-semibold text-[#5B6B85]">
                  {isKannada
                    ? KN_SUBJECT_UI.noLessonsYet
                    : `Published lessons for Unit ${unit.unitNumber} will appear here as soon as your teacher publishes them.`}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {lessons.map((lesson, idx) => {
                  const normKey = (v?: string) =>
                    (v || '')
                      .toLowerCase()
                      .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, ' ')
                      .trim();
                  const lessonTitleKeys = [lesson.titleEn, lesson.title, lesson.titleKn]
                    .map(normKey)
                    .filter(Boolean);
                  const teacherAiPkg =
                    packagesByLessonId.get(lesson.id) ||
                    lessonTitleKeys
                      .map((k) => packagesByTitleKey.get(k))
                      .find(Boolean);
                  const lessonHwCount = publishedActivities.filter(
                    (a) =>
                      a.lessonId === lesson.id ||
                      lessonTitleKeys.includes(normKey(a.lessonTitleEn))
                  ).length;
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
                        lessonSequence: lesson.lessonSequence || idx + 1,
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
                          lessonSequence: lesson.lessonSequence || idx + 1,
                          strictKeywordOnly: strictCuratedOnly,
                        })
                      : null;

                  const lessonSeq = lesson.lessonSequence || idx + 1;
                  const lessonTitle = isKannada
                    ? toKannadaOnlyText(
                        lesson.titleKn,
                        lesson.titleEn || lesson.title,
                        KN_SUBJECT_UI.lessonLabel(lessonSeq)
                      )
                    : tc(lesson.titleEn || lesson.title, lesson.titleKn);
                  const lessonUrl = `/learn/${classSlug}/${subjectSlug}/${unitSegment}/${unitSlug}/lesson/${lesson.id}`;

                  return (
                    <article
                      key={lesson.id}
                      className="sh-card space-y-4 p-5 transition hover:border-[#0B3C7D] sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <ExplorerTileBadge
                            label={lessonSeq}
                            tone={TONE_CYCLE[idx % TONE_CYCLE.length]}
                          />
                          <div className="space-y-1">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                              {isKannada
                                ? `${KN_SUBJECT_UI.lessonLabel(lessonSeq)}${
                                    lesson.startPage
                                      ? ` · ${KN_SUBJECT_UI.pagesRange(lesson.startPage, lesson.endPage)}`
                                      : ''
                                  }`
                                : `Lesson ${lessonSeq}${
                                    lesson.startPage
                                      ? ` · Pages ${lesson.startPage}${
                                          lesson.endPage ? `–${lesson.endPage}` : ''
                                        }`
                                      : ''
                                  }`}
                            </p>
                            <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                              {lessonTitle}
                            </h3>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={lessonUrl}
                            className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#ffd562]"
                          >
                            <span>
                              {isKannada
                                ? KN_SUBJECT_UI.startSelfLearning
                                : 'Start / Resume Lesson'}
                            </span>
                            <ArrowRight className="h-4 w-4" />
                          </Link>

                          {(teacherAiPkg || lessonHwCount > 0) && (
                            <Link
                              to={`${lessonUrl}?stage=extra`}
                              className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#D9E6F5] bg-[#F4F9FF] px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] transition hover:border-[#0B3C7D]"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-[#1B5FB0]" />
                              <span>
                                {lessonHwCount > 0
                                  ? isKannada
                                    ? `ಹೋಮ್‌ವರ್ಕ್ (${lessonHwCount})`
                                    : `Homework (${lessonHwCount})`
                                  : isKannada
                                    ? KN_SUBJECT_UI.stageExtra
                                    : 'Homework'}
                              </span>
                            </Link>
                          )}
                        </div>
                      </div>

                      {!isKannada &&
                        (lesson.description || lesson.summaryEn || lesson.summaryKn) && (
                          <p className="text-sm font-semibold leading-relaxed text-[#5B6B85]">
                            {tc(
                              lesson.description ?? lesson.summaryEn ?? '',
                              lesson.summaryKn
                            )}
                          </p>
                        )}

                      {!isKannada &&
                        lesson.learningObjectives &&
                        lesson.learningObjectives.length > 0 && (
                          <div className="space-y-2 border-t border-[#E6EFF9] pt-3">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                              What You Will Learn
                            </p>
                            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {lesson.learningObjectives.map((obj, oIdx) => (
                                <li
                                  key={`${lesson.id}-obj-${oIdx}`}
                                  className="flex items-start gap-2 text-xs font-semibold text-[#1D2B45]"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E9E4A]" />
                                  <span>{obj}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                      {(() => {
                        const sceneThumbs = primaryPkg
                          ? primaryPkg.scenes
                              .map((sc) => sc.image?.publicUrl)
                              .filter((u): u is string => Boolean(u))
                          : [];
                        const safeOrigImgs = (lesson.originalImages ?? []).filter(
                          (u) => Boolean(u) && !u.startsWith('extracted-images/')
                        );
                        const gallery = Array.from(
                          new Set([
                            ...(curatedThumb ? [curatedThumb] : []),
                            ...sceneThumbs,
                            ...safeOrigImgs,
                          ])
                        ).slice(0, 4);
                        if (gallery.length === 0) return null;
                        return (
                          <div className="grid grid-cols-2 gap-3 border-t border-[#E6EFF9] pt-3 sm:grid-cols-4">
                            {gallery.map((imgUrl, iIdx) => (
                              <SafeImage
                                key={`${lesson.id}-img-${iIdx}`}
                                src={imgUrl}
                                alt={`${lessonTitle} ${iIdx + 1}`}
                                className="h-24 w-full rounded-xl border border-[#D9E6F5] object-cover"
                              />
                            ))}
                          </div>
                        );
                      })()}

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3 text-xs font-bold text-[#5B6B85]">
                        <span>
                          {isKannada
                            ? 'ಸಂವಾದಾತ್ಮಕ ದೃಶ್ಯಗಳು · ಹೊಸ ಪದಗಳು · ಧ್ವನಿ ವಾಚನ · ಕಲಿಕಾ ಆಟಗಳು · 1. ಪ್ರಶ್ನೆ ಕೋಶ · 2. ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ · 3. 30 ಅಂಕಗಳ ಘಟಕ ಪರೀಕ್ಷೆ'
                            : 'Interactive Scenes · Vocabulary · Voice Reader · Games · 1. Question Bank · 2. LBA Practice · 3. 30-Mark Unit Test'}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
