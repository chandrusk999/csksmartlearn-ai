import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Feather,
  Gamepad2,
  History,
  KeyRound,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CertificatePreviewModal } from '../../components/common/CertificatePreviewModal';
import {
  computeExplorerBadges,
  ExplorerBadgesGrid,
  ExplorerProgressBar,
  ExplorerProgressRing,
  ExplorerStatTile,
} from '../../components/student/ExplorerPrimitives';
import {
  DEFAULT_HEADMASTER_TITLE,
  getSchoolBranding,
  resolveSchoolBrandingId,
  type SchoolBranding,
} from '../../services/schoolBrandingService';
import {
  buildCertificateDataFromProgress,
  type CertificateData,
} from '../../utils/certificateGenerator';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import {
  listActiveClasses,
  listAllSubjects,
  listPublishedLessonsByUnit,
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
import {
  computeFirstAttemptScoreSummary,
  getOfficialGameScorePercent,
} from '../../utils/firstAttemptScoring';
import {
  getStudentClassAccessStatus,
  getStudentStatusLabel,
} from '../../utils/studentAccess';

interface EnrichedProgressCard {
  progress: StudentLearningProgressRecord;
  unitTestAttempt: StudentUnitTestAttemptRecord | null;
  lessonPath: string;
  classLabel: string;
  subjectLabel: string;
}

export function StudentMyProgressPage() {
  const { student, loading: identityLoading, setEntryModalOpen } = useStudentIdentity();
  const [cards, setCards] = useState<EnrichedProgressCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [branding, setBranding] = useState<SchoolBranding | null>(null);
  const [activeCert, setActiveCert] = useState<CertificateData | null>(null);

  useEffect(() => {
    if (!student) {
      setCards([]);
      return;
    }

    let alive = true;
    setLoading(true);

    Promise.all([
      fetchStudentOwnProgressList(student),
      listActiveClasses().catch(() => [] as AcademicClass[]),
      listAllSubjects().catch(() => [] as Subject[]),
      getSchoolBranding(student.schoolId, student.schoolName).catch(() => null),
    ])
      .then(async ([progressList, classes, subjects, brandingRow]) => {
        if (!alive) return;
        if (brandingRow) setBranding(brandingRow);
        const classMap = new Map(classes.map((c) => [c.id, c]));
        const subjectMap = new Map(subjects.map((s) => [s.id, s]));

        const enriched = await Promise.all(
          progressList.map(async (prog) => {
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
              const matchedUnit = pubUnits.find((u) => u.id === prog.unitId);
              if (matchedUnit) {
                unitSegment = `unit-${matchedUnit.unitNumber}`;
                unitSlug =
                  matchedUnit.slug ||
                  toSlug(matchedUnit.titleEn || matchedUnit.title, 'unit');
              } else {
                const fallbackLessons = await listPublishedLessonsByUnit(prog.unitId);
                if (fallbackLessons.length > 0) {
                  unitSegment = 'unit-1';
                }
              }
            } catch {
              // Keep clean fallback route
            }

            const attempt = prog.unitTestAttemptId
              ? await getStudentUnitTestAttempt(prog.unitTestAttemptId)
              : null;

            return {
              progress: prog,
              unitTestAttempt: attempt,
              lessonPath: `/learn/${classSlug}/${subjectSlug}/${unitSegment}/${unitSlug}/lesson/${prog.lessonId}`,
              classLabel: cls?.nameEn || prog.classId,
              subjectLabel: sub?.nameEn || prog.subjectId,
            };
          })
        );

        if (alive) {
          enriched.sort(
            (a, b) =>
              new Date(b.progress.lastActiveAt || 0).getTime() -
              new Date(a.progress.lastActiveAt || 0).getTime()
          );
          setCards(enriched);
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [student]);

  const handleCopy = async () => {
    if (!student?.resumeCode) return;
    try {
      await navigator.clipboard.writeText(student.resumeCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const overallPercent = useMemo(() => {
    if (cards.length === 0) return 0;
    const sum = cards.reduce((acc, c) => acc + (c.progress.overallPercent || 0), 0);
    return Math.round(sum / cards.length);
  }, [cards]);

  const avgFirstAttemptMarks = useMemo(() => {
    const scored = cards
      .map((c) => computeFirstAttemptScoreSummary(c.progress))
      .filter((s) => s.hasAttempts);
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, s) => acc + s.firstAttemptPercent, 0);
    return Math.round(sum / scored.length);
  }, [cards]);

  const totalScenesDone = useMemo(
    () => cards.reduce((acc, c) => acc + (c.progress.completedSceneIds?.length || 0), 0),
    [cards]
  );

  const gameScoreRows = useMemo(() => {
    const rows: Array<{
      id: string;
      lessonTitle: string;
      gameTitle: string;
      attempts: number;
      completed: boolean;
      firstAttemptScore: number;
      bestScore: number;
      timeSpent: number;
    }> = [];
    for (const c of cards) {
      for (const play of Object.values(c.progress.gamePlays || {})) {
        rows.push({
          id: `${c.progress.id}-${play.gameId}`,
          lessonTitle: c.progress.lessonTitle,
          gameTitle: play.gameTitle,
          attempts: play.attempts || 0,
          completed: Boolean(play.completed),
          firstAttemptScore: getOfficialGameScorePercent(play),
          bestScore: play.bestScorePercent || 0,
          timeSpent: play.timeSpentSeconds || 0,
        });
      }
    }
    return rows;
  }, [cards]);

  const totalQbDone = useMemo(
    () =>
      cards.reduce(
        (acc, c) =>
          acc +
          Object.values(c.progress.questionBankAttempts || {}).filter(
            (a) => a.status !== 'draft'
          ).length,
        0
      ),
    [cards]
  );

  const totalLbaDone = useMemo(
    () =>
      cards.reduce(
        (acc, c) =>
          acc +
          Object.values(c.progress.lbaAttempts || {}).filter(
            (a) =>
              a.status === 'correct' ||
              a.status === 'pending_teacher_review' ||
              a.status === 'reviewed'
          ).length,
        0
      ),
    [cards]
  );

  const submittedTestCount = useMemo(
    () => cards.filter((c) => Boolean(c.unitTestAttempt)).length,
    [cards]
  );

  const badges = useMemo(
    () =>
      computeExplorerBadges(
        cards.map((c) => c.progress),
        cards.map((c) => c.unitTestAttempt)
      ),
    [cards]
  );

  if (identityLoading) {
    return <div className="sh-card h-48 animate-pulse" />;
  }

  if (!student) {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FFC93C] text-[#0B3C7D]">
          <KeyRound className="h-7 w-7" />
        </span>
        <h1 className="sh-display mt-4 text-3xl font-extrabold text-[#0B3C7D]">
          My Learning Progress
        </h1>
        <p className="mt-2 text-sm font-semibold text-[#5B6B85]">
          Enter your Student Profile or Personal Resume Code to view your saved lessons, game
          scores, LBA practice, 30-mark Unit Test results, and achievement badges.
        </p>
        <button
          type="button"
          onClick={() => setEntryModalOpen(true)}
          className="mt-5 inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#093268]"
        >
          <KeyRound className="h-4 w-4 text-[#FFC93C]" />
          Enter Profile / Resume Code
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Explorer Profile Hero with Circular Progress Ring */}
      <section className="sh-hero flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
        <div className="min-w-0 flex-1 space-y-2">
          <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
            My Learning Progress
          </span>
          <h1 className="sh-display text-3xl font-extrabold text-white sm:text-4xl">
            {student.displayName}
          </h1>
          {student.schoolName && (
            <p className="text-sm font-extrabold text-[#FFC93C]">{student.schoolName}</p>
          )}
          <p className="text-sm font-bold text-white/90">
            {student.className || student.classId} · Roll No: {student.rollNumber || '—'} · Section{' '}
            {student.section || 'A'}
            {student.academicYearId ? ` · AY ${student.academicYearId}` : ''}
          </p>
          <p className="text-xs font-semibold text-sky-100">
            Status: {getStudentStatusLabel(student.status)}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-sky-100">
            <span>Cross-Device Resume Code:</span>
            <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono text-sm text-white">
              {student.resumeCode}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FFC93C] px-3 py-1 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {avgFirstAttemptMarks !== null && (
            <ExplorerProgressRing percent={avgFirstAttemptMarks} label="1st-Try Marks" />
          )}
          <ExplorerProgressRing percent={overallPercent} label="Lesson progress" />
        </div>
      </section>

      {/* Colorful Stat Tiles in Assessment Order: Question Bank -> LBA Practice -> Unit Test */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-5">
        <ExplorerStatTile value={totalScenesDone} label="Scenes mastered" tone="sky" />
        <ExplorerStatTile
          value={gameScoreRows.filter((g) => g.completed).length}
          label="Games completed"
          tone="leaf"
        />
        <ExplorerStatTile value={totalQbDone} label="1. Question Bank" tone="sun" />
        <ExplorerStatTile value={totalLbaDone} label="2. LBA Practice" tone="sky" />
        <ExplorerStatTile value={submittedTestCount} label="3. Unit Tests" tone="navy" />
      </section>

      {/* Lessons Progress Cards */}
      <section className="space-y-4">
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          Lessons &amp; Unit Tests
        </h2>

        {loading ? (
          <div className="space-y-3">
            <div className="sh-card h-36 animate-pulse" />
            <div className="sh-card h-36 animate-pulse" />
          </div>
        ) : cards.length === 0 ? (
          <div className="sh-card space-y-3 p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-[#0B3C7D]" />
            <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
              No Lessons Started Yet
            </h3>
            <p className="text-sm font-semibold text-[#5B6B85]">
              Choose your Class and Subject from the Student Hub to begin your first interactive
              lesson.
            </p>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
            >
              Browse Classes &amp; Subjects
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {cards.map(({ progress, unitTestAttempt, lessonPath, classLabel, subjectLabel }) => {
              const gameCount = Object.values(progress.gamePlays || {}).filter(
                (g) => g.completed
              ).length;
              const lbaCount = Object.values(progress.lbaAttempts || {}).filter(
                (a) =>
                  a.status === 'correct' ||
                  a.status === 'pending_teacher_review' ||
                  a.status === 'reviewed'
              ).length;

              return (
                <article key={progress.id} className="sh-card space-y-4 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        {classLabel} · {subjectLabel}
                      </p>
                      <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                        {progress.lessonTitle}
                      </h3>
                      <p className="text-xs font-semibold text-[#5B6B85]">
                        Last checkpoint:{' '}
                        <span className="font-bold text-[#1D2B45]">
                          {progress.lastCompletedActivity}
                        </span>{' '}
                        · {new Date(progress.lastActiveAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {(() => {
                        const fa = computeFirstAttemptScoreSummary(progress);
                        return fa.hasAttempts ? (
                          <span
                            className="sh-display rounded-xl border border-[#FFC93C] bg-[#FFF8E1] px-3 py-1.5 text-sm font-extrabold text-[#8A5A00] tabular-nums"
                            title="Total Marks % counts only your 1st attempt on every activity"
                          >
                            1st-Try Marks: {fa.firstAttemptPercent}%
                          </span>
                        ) : null;
                      })()}
                      <span className="sh-display rounded-xl bg-[#EEF4FF] px-3.5 py-1.5 text-base font-extrabold text-[#0B3C7D] tabular-nums">
                        {progress.overallPercent}% Done
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const effectiveBranding: SchoolBranding = branding || {
                            schoolId: resolveSchoolBrandingId(student.schoolId, student.schoolName),
                            schoolName: student.schoolName || '',
                            headmasterName: '',
                            headmasterTitle: DEFAULT_HEADMASTER_TITLE,
                            headmasterSignatureDataUrl: '',
                          };
                          setActiveCert(
                            buildCertificateDataFromProgress({
                              student,
                              progress,
                              unitTestAttempt,
                              classLabel,
                              subjectLabel,
                              branding: effectiveBranding,
                            })
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-[14px] border border-[#0B3C7D]/20 bg-gradient-to-r from-[#0B3C7D] to-[#1B5FB0] px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:from-[#093268] hover:to-[#154d90] cursor-pointer"
                      >
                        <Award className="h-3.5 w-3.5 text-[#FFC93C]" />
                        Certificate
                      </button>
                      {getStudentClassAccessStatus(student, progress.classId) === 'active' ? (
                        <Link
                          to={lessonPath}
                          className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                        >
                          {progress.overallPercent >= 100 ? (
                            <>
                              <RotateCcw className="h-3.5 w-3.5" />
                              Review Lesson
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              Resume
                            </>
                          )}
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-[14px] bg-slate-200 px-3.5 py-2 text-xs font-extrabold text-slate-600">
                          <Lock className="h-3.5 w-3.5" />
                          Completed Class (Read-Only)
                        </span>
                      )}
                    </div>
                  </div>

                  <ExplorerProgressBar percent={progress.overallPercent} />

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    <div className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                      <p className="text-[11px] font-extrabold text-[#5B6B85]">Scenes Mastered</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D]">
                        <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
                        {progress.completedSceneIds.length}
                        {progress.poetIntroCompleted && (
                          <span title="Poet Intro Read" className="inline-flex">
                            <Feather className="h-3.5 w-3.5 text-[#D97706]" />
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                      <p className="text-[11px] font-extrabold text-[#5B6B85]">Games Completed</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D]">
                        <Gamepad2 className="h-4 w-4 text-[#1B5FB0]" />
                        {gameCount}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#FFD76A] bg-[#FFFDF4] p-3">
                      <p className="text-[11px] font-extrabold text-[#8A5A00]">1. Question Bank</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D]">
                        <BookOpen className="h-4 w-4 text-[#8A5A00]" />
                        {
                          Object.values(progress.questionBankAttempts || {}).filter(
                            (a) => a.status !== 'draft'
                          ).length
                        }
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                      <p className="text-[11px] font-extrabold text-[#5B6B85]">2. LBA Practice</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D]">
                        <ClipboardCheck className="h-4 w-4 text-[#0B3C7D]" />
                        {lbaCount} {progress.lbaCompleted ? '(Done)' : ''}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3">
                      <p className="text-[11px] font-extrabold text-[#5B6B85]">3. Unit Test</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#0B3C7D]">
                        <Award className="h-4 w-4 text-[#8A5A00]" />
                        {unitTestAttempt
                          ? unitTestAttempt.finalMarks !== null
                            ? `${unitTestAttempt.finalMarks} / 30`
                            : `${unitTestAttempt.objectiveMarksAwarded} obj (Reviewing)`
                          : progress.unitTestUnlocked
                            ? 'Unlocked'
                            : 'Locked'}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Game Scores Table (Canva .tbl) */}
      {gameScoreRows.length > 0 && (
        <section className="sh-card space-y-3 p-5 sm:p-6">
          <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">Game Scores</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#F4F9FF] text-[#0B3C7D]">
                  <th className="rounded-l-xl px-4 py-3 font-extrabold">Game</th>
                  <th className="px-4 py-3 font-extrabold">Lesson</th>
                  <th className="px-4 py-3 font-extrabold">Tries</th>
                  <th className="px-4 py-3 font-extrabold">Status</th>
                  <th className="rounded-r-xl px-4 py-3 text-right font-extrabold">1st-Try Marks (Best)</th>
                </tr>
              </thead>
              <tbody>
                {gameScoreRows.map((row) => (
                  <tr key={row.id} className="border-b border-[#E6EFF9]">
                    <td className="px-4 py-3 font-bold text-[#0B3C7D]">{row.gameTitle}</td>
                    <td className="px-4 py-3 font-semibold text-[#5B6B85]">{row.lessonTitle}</td>
                    <td className="px-4 py-3 font-bold text-[#1D2B45] tabular-nums">
                      {row.attempts}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          row.completed
                            ? 'bg-[#E3F6E7] text-[#14532D]'
                            : 'bg-[#FFF3CF] text-[#8A5A00]'
                        }`}
                      >
                        {row.completed ? 'Completed' : 'In progress'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#0B3C7D] tabular-nums">
                      {row.firstAttemptScore}%
                      {row.bestScore > row.firstAttemptScore && (
                        <span className="ml-1 text-xs font-bold text-[#5B6B85]">
                          (Best {row.bestScore}%)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Promotion History (when student has been promoted across academic years) */}
      {(student.promotionHistory?.length || 0) > 0 && (
        <section className="sh-card space-y-3 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 sh-display text-2xl font-extrabold text-[#0B3C7D]">
            <History className="h-5 w-5 text-[#1B5FB0]" />
            Promotion History
          </h2>
          <div className="divide-y divide-[#E6EFF9]">
            {(student.promotionHistory || []).map((entry, idx) => (
              <div key={`${entry.promotedAt}-${idx}`} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-[#0B3C7D]">
                  {entry.fromClassName || entry.fromClassId} → {entry.toClassName || (entry.toClassId === 'graduated' ? 'Graduated (Class 8 Completed)' : entry.toClassId)}
                </span>
                <span className="text-xs font-semibold text-[#5B6B85]">
                  AY {entry.toAcademicYearId || entry.fromAcademicYearId || '—'} · {new Date(entry.promotedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Achievement Badges Grid */}
      <section className="space-y-3">
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">Achievement Badges</h2>
        <ExplorerBadgesGrid badges={badges} />
      </section>

      <CertificatePreviewModal
        certificate={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </div>
  );
}
