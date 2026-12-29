import React, { useEffect, useState } from 'react';
import { Award, BarChart3, Download, Gamepad2, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  listAllStudentProfilesForTeacher,
  listAllStudentProgressForTeacher,
  listAllUnitTestAttemptsForTeacher,
  listLessonLearningPackages,
} from '../../services/step4Database';
import type {
  LessonLearningPackage,
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../../types/step4';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows
    .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function TeacherReportsPage() {
  const { profile, isSuperAdmin, isStaffTeacher } = useAuth();
  const [students, setStudents] = useState<StudentIdentityProfile[]>([]);
  const [progress, setProgress] = useState<StudentLearningProgressRecord[]>([]);
  const [tests, setTests] = useState<StudentUnitTestAttemptRecord[]>([]);
  const [packages, setPackages] = useState<LessonLearningPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const scope = profile
      ? { role: profile.role, uid: profile.uid, schoolId: profile.schoolId }
      : undefined;
    Promise.all([
      listAllStudentProfilesForTeacher(scope).catch(() => []),
      listAllStudentProgressForTeacher().catch(() => []),
      listAllUnitTestAttemptsForTeacher().catch(() => []),
      listLessonLearningPackages(false).catch(() => []),
    ])
      .then(([stu, prog, tst, pkgs]) => {
        const scopedStudents = isStaffTeacher
          ? stu.filter((s) => isClassAllowedForTeacher(profile, s.classId))
          : stu;
        const scopedPkgs = isStaffTeacher
          ? pkgs.filter(
              (p) =>
                isClassAllowedForTeacher(profile, p.classId) &&
                isSubjectAllowedForTeacher(profile, p.subjectId, p.classId)
            )
          : pkgs;
        setStudents(scopedStudents);
        if (isSuperAdmin) {
          setProgress(prog);
          setTests(tst);
        } else {
          const allowedIds = new Set(scopedStudents.map((s) => s.id));
          setProgress(
            prog.filter(
              (p) =>
                allowedIds.has(p.studentProfileId) &&
                (!isStaffTeacher ||
                  (isClassAllowedForTeacher(profile, p.classId) &&
                    isSubjectAllowedForTeacher(profile, p.subjectId, p.classId)))
            )
          );
          setTests(
            tst.filter(
              (t) =>
                allowedIds.has(t.studentProfileId) &&
                (!isStaffTeacher ||
                  (isClassAllowedForTeacher(profile, t.classId) &&
                    isSubjectAllowedForTeacher(profile, t.subjectId, t.classId)))
            )
          );
        }
        setPackages(scopedPkgs);
      })
      .finally(() => setLoading(false));
  }, [profile, isSuperAdmin, isStaffTeacher]);

  const exportProgressCsv = () => {
    const rows: string[][] = [
      [
        'Student Name',
        'Class',
        'Section',
        'Roll Number',
        'Lesson',
        'Current Stage',
        'Overall %',
        'Scenes Mastered',
        'LBA Completed',
        'Unit Test Submitted',
        'Last Active',
      ],
      ...progress.map((p) => [
        p.studentName,
        p.classId,
        p.section,
        p.rollNumber,
        p.lessonTitle,
        p.currentStage,
        String(p.overallPercent),
        String(p.completedSceneIds.length),
        p.lbaCompleted ? 'Yes' : 'No',
        p.unitTestSubmitted ? 'Yes' : 'No',
        p.lastActiveAt,
      ]),
    ];
    downloadCsv('smart-learn-student-progress.csv', rows);
  };

  const exportUnitTestsCsv = () => {
    const rows: string[][] = [
      [
        'Student Name',
        'Class',
        'Roll Number',
        'Lesson',
        'Attempt',
        'Objective Marks',
        'Subjective Marks',
        'Final Marks (/30)',
        'Status',
        'Submitted At',
      ],
      ...tests.map((t) => [
        t.studentName,
        t.classId,
        t.rollNumber,
        t.lessonTitle,
        String(t.attemptNumber),
        String(t.objectiveMarksAwarded),
        String(t.subjectiveMarksAwarded),
        t.finalMarks !== null ? String(t.finalMarks) : 'Pending Review',
        t.evaluationStatus,
        t.submittedAt,
      ]),
    ];
    downloadCsv('smart-learn-unit-test-marks-30.csv', rows);
  };

  const avgCompletion =
    progress.length > 0
      ? Math.round(progress.reduce((sum, p) => sum + p.overallPercent, 0) / progress.length)
      : 0;
  const evaluatedTests = tests.filter((t) => t.finalMarks !== null);
  const avgMarks30 =
    evaluatedTests.length > 0
      ? (
          evaluatedTests.reduce((sum, t) => sum + (t.finalMarks || 0), 0) /
          evaluatedTests.length
        ).toFixed(1)
      : '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            Curriculum & Student Reports
          </h1>
          <p className="text-sm text-slate-600">
            Live school-wide reporting generated strictly from real Firestore student checkpoints,
            game sessions, LBA completions, and 30-mark Unit Tests.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportProgressCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" />
            Export Progress CSV
          </button>
          <button
            type="button"
            onClick={exportUnitTestsCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" />
            Export 30-Mark Tests CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <Users className="h-4 w-4 text-blue-600" />
                Total Enrolled Students
              </div>
              <p className="mt-2 text-3xl font-black text-slate-900">{students.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <BarChart3 className="h-4 w-4 text-emerald-600" />
                Avg Lesson Completion
              </div>
              <p className="mt-2 text-3xl font-black text-emerald-700">{avgCompletion}%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <Award className="h-4 w-4 text-amber-600" />
                Avg Final Unit Test Score
              </div>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {avgMarks30 === '—' ? '—' : `${avgMarks30} / 30`}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <Gamepad2 className="h-4 w-4 text-indigo-600" />
                Published AI Lessons
              </div>
              <p className="mt-2 text-3xl font-black text-indigo-700">
                {packages.filter((p) => p.publicationStatus === 'published').length} /{' '}
                {packages.length}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold text-slate-900">
              Lesson Package Coverage & Publication Readiness
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Lesson Title</th>
                    <th className="px-3 py-2.5">Pedagogy</th>
                    <th className="px-3 py-2.5">Scenes</th>
                    <th className="px-3 py-2.5">Games</th>
                    <th className="px-3 py-2.5">LBA Items</th>
                    <th className="px-3 py-2.5">Unit Test Marks</th>
                    <th className="px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {packages.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-3 py-6 text-center text-slate-500">
                        No AI lesson packages generated yet. Use AI Curriculum Studio to create one.
                      </td>
                    </tr>
                  ) : (
                    packages.map((p) => {
                      const marks = p.unitTest.questions.reduce(
                        (s, q) => s + (Number(q.marks) || 0),
                        0
                      );
                      return (
                        <tr key={p.id}>
                          <td className="px-3 py-2.5 font-bold text-slate-900">{p.titleEn}</td>
                          <td className="px-3 py-2.5 capitalize text-slate-600">
                            {p.pedagogyProfile.pedagogyType.replace(/_/g, ' ')}
                          </td>
                          <td className="px-3 py-2.5">{p.scenes.length}</td>
                          <td className="px-3 py-2.5">{p.interactiveGames.length}</td>
                          <td className="px-3 py-2.5">{p.lbaItems.length}</td>
                          <td className="px-3 py-2.5 font-bold">
                            <span className={marks === 30 ? 'text-emerald-700' : 'text-rose-700'}>
                              {marks} / 30
                            </span>
                          </td>
                          <td className="px-3 py-2.5 capitalize font-semibold">
                            {p.publicationStatus}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
