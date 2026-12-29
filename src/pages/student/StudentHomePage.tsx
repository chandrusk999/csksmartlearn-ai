import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import {
  computeExplorerBadges,
  ExplorerBadgesGrid,
  ExplorerNavLinkCard,
  ExplorerProgressBar,
  ExplorerProgressRing,
  ExplorerStatTile,
  type ExplorerTileTone,
} from '../../components/student/ExplorerPrimitives';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { translations } from '../../i18n/translations';
import {
  getStudentClassAccessStatus,
  getStudentStatusLabel,
} from '../../utils/studentAccess';
import { isClassAllowedForTeacher } from '../../utils/teacherScope';
import {
  DEFAULT_CLASS_DEFINITIONS,
  listActiveClasses,
  listAllSubjects,
  listPublishedUnitsByClassSubject,
  toSlug,
} from '../../services/database';
import {
  fetchStudentOwnProgressList,
  getStudentUnitTestAttempt,
} from '../../services/step4Database';
import type { AcademicClass, Subject } from '../../types/models';
import type {
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../../types/step4';
import { computeFirstAttemptScoreSummary } from '../../utils/firstAttemptScoring';

const TILE_TONE_CYCLE: ExplorerTileTone[] = ['sky', 'yellow', 'green', 'blue'];

interface ActiveLessonShortcut {
  progress: StudentLearningProgressRecord;
  lessonPath: string;
  subjectName: string;
  className: string;
}

export function StudentHomePage() {
  const { t, tc, language } = useLanguage();
  const isKn = language === 'kn';
  const { isAuthorizedTeacher, isStaffTeacher, profile } = useAuth();
  const {
    student,
    resumeWithCode,
    signOutStudent,
    setEntryModalOpen,
  } = useStudentIdentity();

  const [firestoreClasses, setFirestoreClasses] = useState<AcademicClass[]>([]);
  const [progressList, setProgressList] = useState<StudentLearningProgressRecord[]>([]);
  const [unitTestAttempts, setUnitTestAttempts] = useState<
    Array<StudentUnitTestAttemptRecord | null>
  >([]);
  const [activeShortcuts, setActiveShortcuts] = useState<ActiveLessonShortcut[]>([]);
  const [copiedCode, setCopiedCode] = useState(false);

  // Resume-only login form state (public self-registration disabled)
  const [resumeCodeInput, setResumeCodeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    void listActiveClasses()
      .then((rows) => {
        if (!active) return;
        setFirestoreClasses(rows);
      })
      .catch(() => {
        // Keep default class definitions available
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!student) {
      setProgressList([]);
      setUnitTestAttempts([]);
      setActiveShortcuts([]);
      return;
    }

    let alive = true;
    Promise.all([
      fetchStudentOwnProgressList(student).catch(() => [] as StudentLearningProgressRecord[]),
      listAllSubjects().catch(() => [] as Subject[]),
      listActiveClasses().catch(() => [] as AcademicClass[]),
    ]).then(async ([progs, subjects, classes]) => {
      if (!alive) return;
      const sortedProgs = [...progs].sort(
        (a, b) =>
          new Date(b.lastActiveAt || 0).getTime() - new Date(a.lastActiveAt || 0).getTime()
      );
      setProgressList(sortedProgs);

      const classMap = new Map(classes.map((c) => [c.id, c]));
      const subjectMap = new Map(subjects.map((s) => [s.id, s]));

      const attempts = await Promise.all(
        sortedProgs.map((p) =>
          p.unitTestAttemptId
            ? getStudentUnitTestAttempt(p.unitTestAttemptId).catch(() => null)
            : Promise.resolve(null)
        )
      );
      if (!alive) return;
      setUnitTestAttempts(attempts);

      const shortcuts = await Promise.all(
        sortedProgs.slice(0, 4).map(async (prog) => {
          const cls = classMap.get(prog.classId);
          const sub = subjectMap.get(prog.subjectId);
          const classSlug = cls?.slug || prog.classId || 'class-1';
          const subjectSlug =
            sub?.slug || toSlug(sub?.nameEn || prog.subjectId, 'subject');
          let unitSegment = 'unit-1';
          let unitSlug = 'unit';
          try {
            const pubUnits = await listPublishedUnitsByClassSubject(
              classSlug,
              prog.subjectId
            );
            const matched = pubUnits.find((u) => u.id === prog.unitId);
            if (matched) {
              unitSegment = `unit-${matched.unitNumber}`;
              unitSlug =
                matched.slug || toSlug(matched.titleEn || matched.title, 'unit');
            }
          } catch {
            // Fallback route
          }
          return {
            progress: prog,
            lessonPath: `/learn/${classSlug}/${subjectSlug}/${unitSegment}/${unitSlug}/lesson/${prog.lessonId}`,
            subjectName: sub?.nameEn || prog.subjectId,
            className: cls?.nameEn || prog.classId,
          };
        })
      );

      if (alive) setActiveShortcuts(shortcuts);
    });

    return () => {
      alive = false;
    };
  }, [student]);

  const classCards = useMemo(
    () =>
      DEFAULT_CLASS_DEFINITIONS.map((def, idx) => {
        const dbMatch = firestoreClasses.find(
          (c) => c.slug === def.slug || c.gradeNumber === def.gradeNumber
        );
        return {
          id: dbMatch?.id ?? def.slug,
          gradeNumber: def.gradeNumber,
          slug: def.slug,
          nameEn: dbMatch?.nameEn ?? def.nameEn,
          nameKn: dbMatch?.nameKn ?? def.nameKn,
          descriptionEn: dbMatch?.descriptionEn ?? def.descriptionEn,
          descriptionKn: dbMatch?.descriptionKn ?? def.descriptionKn,
          tone: TILE_TONE_CYCLE[idx % TILE_TONE_CYCLE.length],
        };
      }),
    [firestoreClasses]
  );

  const studentClassSlug = useMemo(() => {
    if (!student) return 'class-1';
    const match = classCards.find(
      (c) =>
        c.id === student.classId ||
        c.slug === student.classId ||
        c.nameEn.toLowerCase() === (student.className || '').toLowerCase()
    );
    return match?.slug || 'class-1';
  }, [student, classCards]);

  // Dashboard metrics
  const overallPercent = useMemo(() => {
    if (progressList.length === 0) return 0;
    const total = progressList.reduce((sum, p) => sum + (p.overallPercent || 0), 0);
    return Math.round(total / progressList.length);
  }, [progressList]);

  const avgFirstAttemptPercent = useMemo(() => {
    const scored = progressList
      .map((p) => computeFirstAttemptScoreSummary(p))
      .filter((s) => s.hasAttempts);
    if (scored.length === 0) return null;
    const total = scored.reduce((sum, s) => sum + s.firstAttemptPercent, 0);
    return Math.round(total / scored.length);
  }, [progressList]);

  const gamesCompletedCount = useMemo(
    () =>
      progressList.reduce(
        (sum, p) =>
          sum + Object.values(p.gamePlays || {}).filter((g) => g.completed).length,
        0
      ),
    [progressList]
  );

  const lbaMasteredCount = useMemo(
    () =>
      progressList.reduce(
        (sum, p) =>
          sum +
          Object.values(p.lbaAttempts || {}).filter(
            (a) =>
              a.status === 'correct' ||
              a.status === 'pending_teacher_review' ||
              a.status === 'reviewed'
          ).length,
        0
      ),
    [progressList]
  );

  const bestTestLabel = useMemo(() => {
    const valid = unitTestAttempts.filter(Boolean) as StudentUnitTestAttemptRecord[];
    if (valid.length === 0) return 'Not taken';
    const scored = valid
      .map((a) => a.finalMarks ?? a.objectiveMarksAwarded)
      .filter((m): m is number => typeof m === 'number');
    if (scored.length === 0) return `${valid.length} Pending`;
    return `${Math.max(...scored)} / 30`;
  }, [unitTestAttempts]);

  const badges = useMemo(
    () => computeExplorerBadges(progressList, unitTestAttempts),
    [progressList, unitTestAttempts]
  );

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const handleQuickResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!resumeCodeInput.trim()) {
      setFormError('Enter your personal Resume Code (e.g. SL-XXXX-XXXX-XXXX).');
      return;
    }
    setSubmitting(true);
    try {
      const found = await resumeWithCode(resumeCodeInput.trim());
      if (!found) {
        setFormError('No student profile matched that Resume Code. Please check and try again.');
      } else {
        setResumeCodeInput('');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not resume right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const latestShortcut = activeShortcuts[0];

  return (
    <div className="space-y-8">
      {/* SIGNED-IN VIEW: CANVA EXPLORER STUDENT DASHBOARD */}
      {student ? (
        <>
          {/* Explorer Dashboard Hero with Circular Progress Ring */}
          <section className="sh-hero flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                  Welcome back
                </span>
                {student.status === 'graduated' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-200 px-3 py-1 text-xs font-extrabold text-indigo-950">
                    <GraduationCap className="h-3.5 w-3.5" />
                    Graduated
                  </span>
                )}
                {student.status === 'left_with_tc' && (
                  <span className="inline-block rounded-full bg-rose-200 px-3 py-1 text-xs font-extrabold text-rose-950">
                    Left with TC
                  </span>
                )}
                {student.status === 'inactive' && (
                  <span className="inline-block rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
                    Access Paused
                  </span>
                )}
                {(student.status === 'active' || !student.status) &&
                  student.admissionStatus === 'continuous' && (
                    <span className="inline-block rounded-full bg-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-950">
                      Admission Continuous
                    </span>
                  )}
              </div>
              <h1 className="sh-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                {student.displayName}
              </h1>
              {student.schoolName && (
                <p className="text-sm font-extrabold text-[#FFC93C]">
                  {student.schoolName}
                </p>
              )}
              <p className="text-sm font-bold text-white/90 sm:text-base">
                {student.className || student.classId}
                {student.section ? ` · Section ${student.section}` : ''}
                {student.rollNumber ? ` · Roll No. ${student.rollNumber}` : ''}
                {student.academicYearId ? ` · AY ${student.academicYearId}` : ''}
              </p>
              <p className="text-xs font-semibold text-sky-100">
                Status: {getStudentStatusLabel(student.status)}
                {(student.disabledClassIds?.length || 0) > 0
                  ? ` · Previous class(es) disabled: ${(student.disabledClassIds || []).join(', ')}`
                  : ''}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs font-bold text-sky-100">
                <span>Resume Code:</span>
                <span data-allow-copy="true" className="allow-copy rounded-lg bg-white/15 px-2.5 py-1 font-mono text-white">
                  {student.resumeCode}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode(student.resumeCode)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-white transition hover:bg-white/30 cursor-pointer"
                >
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-[#7BD389]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedCode ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {student.status === 'graduated' || student.status === 'inactive' || student.status === 'left_with_tc' ? (
                  <Link
                    to="/learn/my-progress"
                    className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-3 text-sm font-extrabold text-[#0B3C7D] shadow-sm transition hover:bg-[#ffd562]"
                  >
                    <span>View My Progress History</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : latestShortcut && latestShortcut.progress.classId === student.classId ? (
                  <Link
                    to={latestShortcut.lessonPath}
                    className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-3 text-sm font-extrabold text-[#0B3C7D] shadow-sm transition hover:bg-[#ffd562]"
                  >
                    <span>Continue {latestShortcut.progress.lessonTitle}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    to={`/learn/${studentClassSlug}`}
                    className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-3 text-sm font-extrabold text-[#0B3C7D] shadow-sm transition hover:bg-[#ffd562]"
                  >
                    <span>Start Learning ({student.className || studentClassSlug})</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                <Link
                  to="/learn/my-progress"
                  className="inline-flex items-center gap-1.5 rounded-[14px] border border-white/35 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <span>My Progress &amp; Badges</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {avgFirstAttemptPercent !== null && (
                <ExplorerProgressRing percent={avgFirstAttemptPercent} label="1st-Try Marks" />
              )}
              <ExplorerProgressRing percent={overallPercent} label="Total progress" />
            </div>
          </section>

          {/* 4 Colorful Top-Bordered Stat Tiles */}
          <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <ExplorerStatTile
              value={progressList.length}
              label="Lessons started"
              tone="sky"
            />
            <ExplorerStatTile
              value={gamesCompletedCount}
              label="Games completed"
              tone="leaf"
            />
            <ExplorerStatTile
              value={lbaMasteredCount}
              label="LBA answers saved"
              tone="sun"
            />
            <ExplorerStatTile
              value={bestTestLabel}
              label="Best Unit Test"
              tone="navy"
            />
          </section>

          {/* My Active Lessons Progress Bars */}
          {activeShortcuts.length > 0 && (
            <section className="sh-card space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                  My Progress
                </h2>
                <Link
                  to="/learn/my-progress"
                  className="text-xs font-extrabold text-[#1B5FB0] underline hover:text-[#0B3C7D]"
                >
                  View Full Report →
                </Link>
              </div>
              <div className="space-y-4">
                {activeShortcuts.map((item) => (
                  <div key={item.progress.id} className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        to={item.lessonPath}
                        className="font-bold text-[#0B3C7D] hover:underline"
                      >
                        {item.progress.lessonTitle}{' '}
                        <span className="text-xs font-semibold text-[#5B6B85]">
                          ({item.className} · {item.subjectName})
                        </span>
                      </Link>
                      <span className="sh-display text-sm font-extrabold text-[#0B3C7D] tabular-nums">
                        {(() => {
                          const fa = computeFirstAttemptScoreSummary(item.progress);
                          return fa.hasAttempts ? (
                            <>
                              <span className="mr-2 rounded-lg border border-[#FFC93C] bg-[#FFF8E1] px-2 py-0.5 text-xs text-[#8A5A00]">
                                1st-Try: {fa.firstAttemptPercent}%
                              </span>
                              {item.progress.overallPercent}%
                            </>
                          ) : (
                            `${item.progress.overallPercent}%`
                          );
                        })()}
                      </span>
                    </div>
                    <ExplorerProgressBar percent={item.progress.overallPercent} />
                    <p className="text-xs font-semibold text-[#5B6B85]">
                      Last checkpoint: {item.progress.lastCompletedActivity}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        /* GUEST / WELCOME VIEW: CANVA REGISTER + EXPLORER INTRO */
        <section className="space-y-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-[#FFC93C] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              SMART LEARN AI · Student Learning Hub
            </span>
            <h1 className="sh-display mt-3 text-4xl font-extrabold tracking-tight text-[#0B3C7D] sm:text-5xl">
              Learn • Play • Practice • Achieve
            </h1>
            <p className="mt-2 text-base font-semibold text-[#5B6B85] sm:text-lg">
              {t(translations.student.welcomeSub)}
            </p>
          </div>

          {/* 3 Sun-Yellow Top-Bordered Info Cards (Canva .home-info) */}
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div className="sh-card border-t-[6px] border-t-[#FFC93C] p-4 text-left">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-[#5B6B85]">
                Classes
              </span>
              <strong className="sh-display mt-0.5 block text-lg font-extrabold text-[#0B3C7D]">
                Classes 1 to 8 · All Subjects
              </strong>
            </div>
            <div className="sh-card border-t-[6px] border-t-[#FFC93C] p-4 text-left">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-[#5B6B85]">
                Language Support
              </span>
              <strong className="sh-display mt-0.5 block text-lg font-extrabold text-[#0B3C7D]">
                English + ಕನ್ನಡ Bilingual Toggle
              </strong>
            </div>
            <div className="sh-card border-t-[6px] border-t-[#FFC93C] p-4 text-left">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-[#5B6B85]">
                Learning Journey
              </span>
              <strong className="sh-display mt-0.5 block text-lg font-extrabold text-[#0B3C7D]">
                Scenes, Activities, LBA &amp; Test
              </strong>
            </div>
          </div>

          {/* Teacher-Issued Resume Code Card (Public self-registration disabled) */}
          <div className="sh-card mx-auto max-w-xl p-5 sm:p-7 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs font-semibold text-[#0B3C7D]">
              <ShieldCheck className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                {isKn
                  ? 'ಸಾರ್ವಜನಿಕ ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿಯನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ಮಾತ್ರ ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ಸೃಷ್ಟಿಸಿ ನಿಮ್ಮ ತರಗತಿಯ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡುತ್ತಾರೆ.'
                  : 'Only authorised school teachers create student profiles and issue Resume Codes. Enter your teacher-provided Resume Code below to open your assigned class.'}
              </p>
            </div>

            {formError && (
              <p className="rounded-xl bg-[#FDE4DC] px-3.5 py-2 text-xs font-bold text-[#7A2410]">
                {formError}
              </p>
            )}

            <form onSubmit={handleQuickResume} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-sm font-extrabold text-[#0B3C7D]">
                  {isKn ? 'ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಕೋಡ್ (ಶಿಕ್ಷಕರು ನೀಡಿದ್ದು)' : 'Teacher-Issued Resume Code'}
                </label>
                <div className="relative">
                  <KeyRound className="h-5 w-5 text-[#5B6B85] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={resumeCodeInput}
                    onChange={(e) => setResumeCodeInput(e.target.value.toUpperCase())}
                    placeholder="SL-XXXX-XXXX-XXXX"
                    className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white pl-11 pr-3.5 py-3 font-mono text-base font-extrabold uppercase tracking-wider text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-[14px] bg-[#0B3C7D] px-5 py-3.5 text-base font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? isKn
                    ? 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...'
                    : 'Loading Your Profile...'
                  : isKn
                    ? 'ನನ್ನ ತರಗತಿಯನ್ನು ತೆರೆಯಿರಿ'
                    : 'Open My Assigned Class'}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* WHERE WOULD YOU LIKE TO GO? — CLASSES 1 TO 7 NUMBERED TILE GRID */}
      <section aria-labelledby="select-class-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="select-class-heading"
              className="sh-display text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl"
            >
              {student ? 'Where would you like to go?' : t(translations.student.selectClass)}
            </h2>
            <p className="text-sm font-semibold text-[#5B6B85]">
              Choose your class to open textbooks, interactive scenes, activities, and assessments.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {classCards.map((item) => {
            const staffAllowed =
              !isStaffTeacher || isClassAllowedForTeacher(profile, item.slug);
            const access = isAuthorizedTeacher
              ? staffAllowed
                ? 'active'
                : 'locked_other'
              : getStudentClassAccessStatus(student, item.slug);

            if (access === 'active') {
              return (
                <ExplorerNavLinkCard
                  key={item.slug}
                  to={`/learn/${item.slug}`}
                  number={item.gradeNumber}
                  title={tc(item.nameEn, item.nameKn)}
                  subtitle={tc(item.descriptionEn, item.descriptionKn)}
                  tone={item.tone}
                  meta={
                    student && studentClassSlug === item.slug
                      ? 'Your Assigned Class →'
                      : isStaffTeacher
                        ? 'Assigned Class →'
                        : 'Teacher Preview →'
                  }
                />
              );
            }

            if (access === 'requires_login') {
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setEntryModalOpen(true)}
                  className="sh-card flex items-start gap-4 p-5 text-left opacity-90 hover:border-[#0B3C7D] transition cursor-pointer"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-100 text-slate-500">
                    <Lock className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                      {tc(item.nameEn, item.nameKn)}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[#5B6B85]">
                      {tc(item.descriptionEn, item.descriptionKn)}
                    </p>
                    <p className="mt-2 text-xs font-extrabold text-[#1B5FB0]">
                      Enter Resume Code to unlock →
                    </p>
                  </div>
                </button>
              );
            }

            const statusBadge =
              isAuthorizedTeacher && isStaffTeacher
                ? 'Not Assigned'
                : access === 'disabled_promoted'
                  ? 'Completed · Disabled'
                  : access === 'graduated'
                    ? 'Graduated · Disabled'
                    : access === 'left_with_tc'
                      ? 'Left with TC · Closed'
                      : access === 'inactive'
                        ? 'Paused'
                        : 'Locked';

            return (
              <div
                key={item.slug}
                className="sh-card flex items-start gap-4 p-5 bg-slate-50/80 opacity-75 cursor-not-allowed"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-200 text-slate-500">
                  <Lock className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="sh-display text-lg font-extrabold text-slate-600">
                    {tc(item.nameEn, item.nameKn)}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-slate-500">
                    {tc(item.descriptionEn, item.descriptionKn)}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-600">
                    <Lock className="h-3 w-3" />
                    {statusBadge}
                  </p>
                </div>
              </div>
            );
          })}
          <ExplorerNavLinkCard
            to="/learn/my-progress"
            number="★"
            title="My Learning Progress"
            subtitle="Scores, Unit Test results, and achievement badges"
            tone="yellow"
            meta="Open Progress Dashboard →"
          />
        </div>
      </section>

      {/* ACHIEVEMENT BADGES (visible when signed in) */}
      {student && (
        <section className="space-y-3">
          <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
            Achievement Badges
          </h2>
          <ExplorerBadgesGrid badges={badges} />
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={signOutStudent}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B3C7D] underline hover:text-[#1B5FB0]"
            >
              <LogOut className="h-4 w-4" />
              <span>Switch student / log out of this device</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
