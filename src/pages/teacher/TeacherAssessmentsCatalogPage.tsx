import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, ClipboardCheck, FileText, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { TieredUnitTestStudio } from '../../components/student/TieredUnitTestStudio';
import {
  listAllUnitTestAttemptsForTeacher,
  listLessonLearningPackages,
} from '../../services/step4Database';
import type { LessonLearningPackage, StudentUnitTestAttemptRecord } from '../../types/step4';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

export function TeacherAssessmentsCatalogPage() {
  const { profile, isStaffTeacher } = useAuth();
  const [packages, setPackages] = useState<LessonLearningPackage[]>([]);
  const [attempts, setAttempts] = useState<StudentUnitTestAttemptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPaperPkg, setSelectedPaperPkg] = useState<LessonLearningPackage | null>(null);

  useEffect(() => {
    Promise.all([
      listLessonLearningPackages(false).catch(() => []),
      listAllUnitTestAttemptsForTeacher().catch(() => []),
    ])
      .then(([pkgs, atts]) => {
        const scopedPkgs = isStaffTeacher
          ? pkgs.filter(
              (p) =>
                isClassAllowedForTeacher(profile, p.classId) &&
                isSubjectAllowedForTeacher(profile, p.subjectId, p.classId)
            )
          : pkgs;
        const allowedLessonIds = new Set(scopedPkgs.map((p) => p.lessonId));
        const scopedAttempts = isStaffTeacher
          ? atts.filter(
              (a) =>
                allowedLessonIds.has(a.lessonId) ||
                (isClassAllowedForTeacher(profile, a.classId) &&
                  isSubjectAllowedForTeacher(profile, a.subjectId, a.classId))
            )
          : atts;
        setPackages(scopedPkgs);
        setAttempts(scopedAttempts);
      })
      .finally(() => setLoading(false));
  }, [isStaffTeacher, profile]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            LBA &amp; Grading Check
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Check LBA practice banks, verify 30-mark Unit Tests, and grade pending student answers. For all printable exam papers (20m, FA, SA), open <strong>Question Papers</strong>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/teacher/student-progress"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
          >
            <Award className="h-4 w-4" />
            Grade Submissions ({attempts.filter((a) => a.evaluationStatus === 'pending_teacher_review').length} pending)
          </Link>
          <Link
            to="/teacher/question-papers"
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-bold text-teal-800 hover:bg-teal-100"
          >
            <FileText className="h-4 w-4" />
            Print Question Papers
          </Link>
          <Link
            to="/teacher/ai-curriculum-studio"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-4 w-4" />
            Open AI Lesson Studio
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <ClipboardCheck className="mx-auto h-10 w-10 text-teal-600" />
          <p className="mt-3 text-sm font-bold text-slate-800">
            No LBA banks or 30-Mark Unit Tests created yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {packages.map((pkg) => {
            const totalMarks = pkg.unitTest.questions.reduce(
              (s, q) => s + (Number(q.marks) || 0),
              0
            );
            const subCount = attempts.filter((a) => a.lessonId === pkg.lessonId).length;
            const unapprovedLba = pkg.lbaItems.filter(
              (i) => i.needsTeacherReview && !i.teacherApproved
            ).length;

            return (
              <div
                key={pkg.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">{pkg.titleEn}</h2>
                    <p className="text-xs text-slate-500">
                      Status: <span className="capitalize font-bold">{pkg.publicationStatus}</span>
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                      totalMarks === 30
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {totalMarks} / 30 Marks
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-teal-50/70 p-3">
                    <p className="font-bold text-teal-800">LBA Practice Items</p>
                    <p className="mt-0.5 text-lg font-black text-teal-950">{pkg.lbaItems.length}</p>
                    {unapprovedLba > 0 && (
                      <p className="text-[11px] font-semibold text-amber-700">
                        {unapprovedLba} awaiting teacher approval
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl bg-blue-50/70 p-3">
                    <p className="font-bold text-blue-800">Unit Test Questions</p>
                    <p className="mt-0.5 text-lg font-black text-blue-950">
                      {pkg.unitTest.questions.length}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600">
                      {subCount} student submission(s)
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedPaperPkg(pkg)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 font-extrabold text-[#0B3C7D] hover:bg-blue-100"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    3-Level Papers (20m)
                  </button>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      30 Marks
                    </span>
                    <Link
                      to="/teacher/ai-curriculum-studio"
                      className="font-bold text-blue-700 hover:underline"
                    >
                      Edit in Studio →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedPaperPkg && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/60 p-4 print:static print:bg-white print:p-0">
          <div className="my-4 w-full max-w-5xl rounded-2xl bg-[#F4F9FF] p-4 shadow-2xl sm:p-6 print:my-0 print:max-w-full print:bg-white print:p-0 print:shadow-none">
            <div className="print:hidden mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B3C7D]">
                  {selectedPaperPkg.titleEn}
                </h2>
                <p className="text-xs font-semibold text-slate-600">
                  Preview, print, or download Easy, Medium, and Difficult image papers & answer keys.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaperPkg(null)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <TieredUnitTestStudio
              pkg={selectedPaperPkg}
              student={null}
              defaultMode="paper"
            />
          </div>
        </div>
      )}
    </div>
  );
}
