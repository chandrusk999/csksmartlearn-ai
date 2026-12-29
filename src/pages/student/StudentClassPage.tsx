import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Layers, Lock } from 'lucide-react';
import {
  ExplorerNavLinkCard,
  ExplorerStatTile,
  type ExplorerTileTone,
} from '../../components/student/ExplorerPrimitives';
import { StudentClassLockNotice } from '../../components/student/StudentClassLockNotice';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { getStudentClassAccessStatus } from '../../utils/studentAccess';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';
import { translations } from '../../i18n/translations';
import {
  DEFAULT_CLASS_DEFINITIONS,
  ensureActiveTextbooksPublishedOnce,
  listActiveClasses,
  listActiveSubjectsForClass,
  listPublishedLessonsByClass,
  listPublishedTextbooksByClass,
  listPublishedUnitsByClass,
  toSlug,
} from '../../services/database';
import type {
  AcademicClass,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';
import {
  dedupeSubjectCatalog,
  formatTextbookCountSummary,
} from '../../utils/textbookParts';
import {
  isKannadaSubject,
  KN_SUBJECT_UI,
  toKannadaOnlyText,
} from '../../utils/kannadaSubject';

const TONE_CYCLE: ExplorerTileTone[] = ['sky', 'yellow', 'green', 'blue'];

interface StudentClassPageProps {
  gradeNumber: number;
}

export function StudentClassPage({ gradeNumber }: StudentClassPageProps) {
  const { t, tc, language } = useLanguage();
  const { isAuthorizedTeacher, isStaffTeacher, profile, firebaseUser } = useAuth();
  const { student } = useStudentIdentity();
  const preferKn = language === 'kn';
  const fallbackDef =
    DEFAULT_CLASS_DEFINITIONS.find((c) => c.gradeNumber === gradeNumber) ??
    DEFAULT_CLASS_DEFINITIONS[0];
  const staffClassAllowed =
    !isStaffTeacher || isClassAllowedForTeacher(profile, fallbackDef.slug);
  const accessStatus = isAuthorizedTeacher
    ? staffClassAllowed
      ? 'active'
      : 'locked_other'
    : getStudentClassAccessStatus(student, fallbackDef.slug);

  const [classRecord, setClassRecord] = useState<AcademicClass | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (accessStatus !== 'active') {
      setClassRecord(null);
      setSubjects([]);
      setTextbooks([]);
      setUnits([]);
      setLessons([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    const run = async () => {
      if (isAuthorizedTeacher && firebaseUser?.uid) {
        await ensureActiveTextbooksPublishedOnce(firebaseUser.uid);
      }
      const [activeClasses, subRows, bookRows, unitRows, lessonRows] = await Promise.all([
        listActiveClasses().catch(() => [] as AcademicClass[]),
        listActiveSubjectsForClass(fallbackDef.slug).catch(() => [] as Subject[]),
        listPublishedTextbooksByClass(fallbackDef.slug).catch(() => [] as Textbook[]),
        listPublishedUnitsByClass(fallbackDef.slug).catch(() => [] as Unit[]),
        listPublishedLessonsByClass(fallbackDef.slug).catch(() => [] as Lesson[]),
      ]);
      if (!active) return;
      const matched =
        activeClasses.find((c) => c.slug === fallbackDef.slug) ?? null;
      setClassRecord(matched);
      setSubjects(subRows);
      setTextbooks(bookRows);
      setUnits(unitRows);
      setLessons(lessonRows);
      setLoading(false);
    };

    void run();

    return () => {
      active = false;
    };
  }, [accessStatus, fallbackDef.slug, isAuthorizedTeacher, firebaseUser?.uid]);

  const classTitle = tc(
    classRecord?.nameEn ?? fallbackDef.nameEn,
    classRecord?.nameKn ?? fallbackDef.nameKn
  );
  const classDesc = tc(
    classRecord?.descriptionEn || fallbackDef.descriptionEn,
    classRecord?.descriptionKn || fallbackDef.descriptionKn
  );

  // Deduplicate textbooks, repeating Part 1 units, and lessons per subject so totals stay clean
  const catalogBySubjectId = useMemo(() => {
    const map = new Map<
      string,
      { books: Textbook[]; units: Unit[]; lessons: Lesson[] }
    >();
    for (const sub of subjects) {
      const subBooks = textbooks.filter((tb) => tb.subjectId === sub.id);
      const subUnits = units.filter((u) => u.subjectId === sub.id);
      const subLessons = lessons.filter((l) => l.subjectId === sub.id);
      const deduped = dedupeSubjectCatalog(subBooks, subUnits, subLessons);
      map.set(sub.id, {
        books: deduped.books,
        units: deduped.units,
        lessons: deduped.lessons,
      });
    }
    return map;
  }, [subjects, textbooks, units, lessons]);

  const totals = useMemo(() => {
    let bookCount = 0;
    let unitCount = 0;
    let lessonCount = 0;
    for (const entry of catalogBySubjectId.values()) {
      bookCount += entry.books.length;
      unitCount += entry.units.length;
      lessonCount += entry.lessons.length;
    }
    return { bookCount, unitCount, lessonCount };
  }, [catalogBySubjectId]);

  return (
    <div className="space-y-7">
      {/* Breadcrumb + Quick Class Switcher (1–8) */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-bold">
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 text-[#0B3C7D] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t(translations.nav.allClasses)}</span>
          </Link>
          <span className="text-[#5B6B85]">/</span>
          <span className="text-[#1D2B45]">{classTitle}</span>
        </nav>

        <nav
          aria-label="Switch class"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {DEFAULT_CLASS_DEFINITIONS.map((c) => {
            const isCurrent = c.gradeNumber === gradeNumber;
            const tabStaffAllowed =
              !isStaffTeacher || isClassAllowedForTeacher(profile, c.slug);
            const tabAccess = isAuthorizedTeacher
              ? tabStaffAllowed
                ? 'active'
                : 'locked_other'
              : getStudentClassAccessStatus(student, c.slug);
            const tabAllowed = tabAccess === 'active';
            if (!tabAllowed) {
              return (
                <span
                  key={c.slug}
                  title={
                    tabAccess === 'disabled_promoted'
                      ? 'Completed & disabled after promotion'
                      : 'Locked to your assigned class'
                  }
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-400 cursor-not-allowed"
                >
                  <Lock className="h-3 w-3" />
                  <span>{c.nameEn}</span>
                </span>
              );
            }
            return (
              <Link
                key={c.slug}
                to={`/learn/${c.slug}`}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  isCurrent
                    ? 'bg-[#0B3C7D] text-white'
                    : 'border border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D]'
                }`}
              >
                {c.nameEn}
              </Link>
            );
          })}
        </nav>
      </div>

      {accessStatus !== 'active' ? (
        <StudentClassLockNotice status={accessStatus} targetClassName={classTitle} />
      ) : (
        <>

      {/* Explorer Class Hero Banner */}
      <section className="sh-hero p-6 sm:p-8">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFC93C]">
          Grade {fallbackDef.gradeNumber} · {t(translations.student.hubTitle)}
        </p>
        <h1 className="sh-display mt-2 text-3xl font-extrabold text-white sm:text-4xl">
          {classTitle}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm font-semibold text-white/90 sm:text-base">
          {classDesc}
        </p>
      </section>

      {/* Class Summary Stat Tiles (Combined Part 1 & Part 2 Totals) */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <ExplorerStatTile
          value={subjects.length}
          label={preferKn ? 'ವಿಷಯಗಳು' : 'Subjects'}
          tone="sky"
        />
        <ExplorerStatTile
          value={totals.bookCount}
          label={preferKn ? 'ಪಠ್ಯಪುಸ್ತಕಗಳು' : 'Textbooks'}
          tone="sun"
        />
        <ExplorerStatTile
          value={totals.unitCount}
          label={preferKn ? 'ಒಟ್ಟು ಘಟಕಗಳು' : 'Total Units'}
          tone="sky"
        />
        <ExplorerStatTile
          value={totals.lessonCount}
          label={preferKn ? 'ಒಟ್ಟು ಪಾಠಗಳು' : 'Total Lessons'}
          tone="leaf"
        />
      </section>

      {/* Subjects Grid — Select a Subject to see its Part 1 & Part 2 Textbooks, Units, and Lessons */}
      <section aria-labelledby="subjects-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="subjects-heading"
              className="sh-display text-2xl font-extrabold text-[#0B3C7D]"
            >
              {t(translations.student.chooseSubject)}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {preferKn
                ? 'ವಿಷಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ — ಆ ವಿಷಯದ ಭಾಗ 1 & ಭಾಗ 2 ಪಠ್ಯಪುಸ್ತಕಗಳು, ಘಟಕಗಳು ಮತ್ತು ಪಾಠಗಳು ಕಾಣಿಸುತ್ತವೆ.'
                : 'Select a subject below to view its Part 1 & Part 2 textbooks, units, and lesson names.'}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="sh-card h-24 animate-pulse" />
            ))}
          </div>
        ) : subjects.length === 0 ? (
          <div className="sh-card space-y-2.5 p-8 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#F4F9FF] text-[#0B3C7D]">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
              {t(translations.student.noSubjectsTitle)}
            </h3>
            <p className="mx-auto max-w-lg text-sm font-semibold text-[#5B6B85]">
              {t(translations.student.noSubjectsDesc)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject, idx) => {
              const subjectSlug = subject.slug || toSlug(subject.nameEn, 'subject');
              const isKnSubject = isKannadaSubject(subject);
              const entry = catalogBySubjectId.get(subject.id) ?? {
                books: [],
                units: [],
                lessons: [],
              };

              const subjectBooks = entry.books;
              const subjectUnits = entry.units;
              const subjectLessonCount = entry.lessons.length;

              const bookSummary = formatTextbookCountSummary(
                subjectBooks.length,
                isKnSubject || preferKn
              );

              const metaLine = isKnSubject
                ? subjectBooks.length > 0
                  ? `${bookSummary} · ${subjectUnits.length} ಘಟಕಗಳು · ${subjectLessonCount} ಪಾಠಗಳು →`
                  : 'ಕನ್ನಡ ಪಠ್ಯಪುಸ್ತಕ ಮತ್ತು ಪಾಠಗಳನ್ನು ತೆರೆಯಿರಿ →'
                : subjectBooks.length > 0
                  ? `${bookSummary} · ${subjectUnits.length} ${subjectUnits.length === 1 ? 'Unit' : 'Units'} · ${subjectLessonCount} ${subjectLessonCount === 1 ? 'Lesson' : 'Lessons'} →`
                  : preferKn
                    ? 'ಪಠ್ಯಪುಸ್ತಕಗಳು ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿವೆ →'
                    : 'Open subject textbooks & lessons →';

              const cardTitle = isKnSubject
                ? toKannadaOnlyText(subject.nameKn, subject.nameEn, KN_SUBJECT_UI.subjectTitle)
                : tc(subject.nameEn, subject.nameKn);

              const cardSubtitle = isKnSubject
                ? toKannadaOnlyText(
                    subject.descriptionKn,
                    '',
                    KN_SUBJECT_UI.subjectSubtitle
                  )
                : tc(
                    subject.descriptionEn ||
                      'Open to explore Part 1 & Part 2 textbooks, units, and lesson cards.',
                    subject.descriptionKn
                  );

              const staffSubjectAllowed =
                !isStaffTeacher || isSubjectAllowedForTeacher(profile, subject, classRecord || fallbackDef.slug);

              if (!staffSubjectAllowed) {
                return (
                  <div
                    key={subject.id}
                    className="sh-card flex items-start gap-4 p-5 bg-slate-50/80 opacity-70 cursor-not-allowed"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-200 text-slate-500">
                      <Lock className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="sh-display text-lg font-extrabold text-slate-600">
                        {cardTitle}
                      </h3>
                      <p className="mt-1 inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-600">
                        <Lock className="h-3 w-3" />
                        <span>{preferKn ? 'ನಿಗದಿಯಾಗಿಲ್ಲ' : 'Not Assigned'}</span>
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={subject.id} className={isKnSubject ? 'kannada-subject-only' : undefined}>
                  <ExplorerNavLinkCard
                    to={`/learn/${fallbackDef.slug}/${subjectSlug}`}
                    number={idx + 1}
                    title={cardTitle}
                    subtitle={cardSubtitle}
                    tone={TONE_CYCLE[idx % TONE_CYCLE.length]}
                    meta={metaLine}
                  />
                </div>
              );
            })}
          </div>
        )}

        {!loading && subjects.length > 0 && (
          <div className="sh-card flex flex-wrap items-center gap-3 bg-[#F8FBFF] px-5 py-3.5 text-xs font-bold text-[#0B3C7D]">
            <BookOpen className="h-4 w-4 shrink-0 text-[#1B5FB0]" />
            <span>
              {preferKn
                ? 'ಪ್ರತಿ ವಿಷಯದ ಪಾಠಗಳು ಮತ್ತು ಘಟಕಗಳನ್ನು ನೋಡಲು ಮೇಲಿನ ವಿಷಯದ ಕಾರ್ಡ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.'
                : 'Click any subject card above to browse that subject’s textbook units and lessons.'}
            </span>
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}

