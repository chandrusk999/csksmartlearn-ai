import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Gamepad2, Play, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { listAllClasses, listAllSubjects, listAllUnits } from '../../services/database';
import { listLessonLearningPackages } from '../../services/step4Database';
import type { AcademicClass, Subject, Unit } from '../../types/models';
import type { LessonLearningPackage } from '../../types/step4';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

export function TeacherActivitiesCatalogPage() {
  const { profile, isStaffTeacher } = useAuth();
  const { language } = useLanguage();
  const isKn = language === 'kn';

  const [packages, setPackages] = useState<LessonLearningPackage[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listLessonLearningPackages(false).catch(() => []),
      listAllClasses().catch(() => []),
      listAllSubjects().catch(() => []),
      listAllUnits().catch(() => []),
    ])
      .then(([pkgs, cls, subs, uList]) => {
        const scopedPkgs = isStaffTeacher
          ? pkgs.filter(
              (p) =>
                isClassAllowedForTeacher(profile, p.classId) &&
                isSubjectAllowedForTeacher(profile, p.subjectId, p.classId)
            )
          : pkgs;
        setPackages(scopedPkgs);
        setClasses(cls);
        setSubjects(subs);
        setUnits(uList);
      })
      .finally(() => setLoading(false));
  }, [isStaffTeacher, profile]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);

  const totalGames = packages.reduce((s, p) => s + p.interactiveGames.length, 0);
  const totalExercises = packages.reduce((s, p) => s + p.textbookExercises.length, 0);

  const buildPreviewHref = (pkg: LessonLearningPackage) => {
    const cls = classMap.get(pkg.classId);
    const sub = subjectMap.get(pkg.subjectId);
    const unit = unitMap.get(pkg.unitId);
    const classSlug = cls?.slug || 'class-1';
    const subjectSlug = sub?.slug || sub?.id || 'subject';
    const unitSegment = `unit-${unit?.unitNumber || 1}`;
    const unitSlug = unit?.slug || 'unit-1';
    return `/learn/${classSlug}/${subjectSlug}/${unitSegment}/${unitSlug}/lesson/${pkg.lessonId}?preview=1`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A]">
            {isKn ? 'ಆಟಗಳ ಪಟ್ಟಿ & ಪಠ್ಯಪುಸ್ತಕ ಚಟುವಟಿಕೆಗಳು' : 'Games & Activities Overview'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {isKn
              ? 'AI ಪಾಠ ಸ್ಟುಡಿಯೋದಲ್ಲಿ ಈಗಾಗಲೇ ತಯಾರಾದ ಎಲ್ಲಾ ಆಟಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳ ಸಂಕ್ಷಿಪ್ತ ಪಟ್ಟಿ. ತಿದ್ದುಪಡಿ ಮಾಡಲು "AI ಪಾಠ ಸ್ಟುಡಿಯೋ" ತೆರೆಯಿರಿ.'
              : 'Quick summary of all games and textbook exercises created inside AI Lesson Studio. Preview them here or edit inside AI Lesson Studio.'}
          </p>
        </div>
        <Link
          to="/teacher/ai-curriculum-studio"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
        >
          <Sparkles className="h-4 w-4" />
          {isKn ? 'AI ಪಾಠ ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ' : 'Open AI Lesson Studio'}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">
            {isKn ? 'ಸಿದ್ಧವಿರುವ ಆಟಗಳು' : 'Interactive Games Ready'}
          </p>
          <p className="mt-1 text-3xl font-black text-indigo-700">{totalGames}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">
            {isKn ? 'ಪಠ್ಯಪುಸ್ತಕ ಅಭ್ಯಾಸಗಳು' : 'Textbook Exercises Ready'}
          </p>
          <p className="mt-1 text-3xl font-black text-blue-700">{totalExercises}</p>
        </div>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      ) : packages.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Gamepad2 className="mx-auto h-10 w-10 text-indigo-500" />
          <p className="mt-3 text-sm font-bold text-slate-800">
            {isKn
              ? 'ಇನ್ನೂ ಯಾವುದೇ ಆಟಗಳು ಅಥವಾ ಚಟುವಟಿಕೆಗಳು ತಯಾರಾಗಿಲ್ಲ.'
              : 'No games or textbook exercises generated yet.'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isKn
              ? 'ಪಠ್ಯಪುಸ್ತಕದಿಂದ ಆಟಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳನ್ನು ತಯಾರಿಸಲು AI ಪಾಠ ಸ್ಟುಡಿಯೋ ತೆರೆಯಿರಿ.'
              : 'Open AI Lesson Studio to analyse a textbook PDF and generate games and exercises.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {packages.map((pkg) => {
            const cls = classMap.get(pkg.classId);
            const sub = subjectMap.get(pkg.subjectId);
            return (
              <div key={pkg.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {cls?.nameEn || pkg.classId} · {sub?.nameEn || pkg.subjectId}
                    </p>
                    <h2 className="text-base font-extrabold text-slate-900">{pkg.titleEn}</h2>
                    <p className="text-xs text-slate-500">
                      {pkg.interactiveGames.length} {isKn ? 'ಆಟಗಳು' : 'games'} ·{' '}
                      {pkg.textbookExercises.length} {isKn ? 'ಅಭ್ಯಾಸಗಳು' : 'exercises'} ·{' '}
                      <span className="capitalize font-bold">{pkg.publicationStatus}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={buildPreviewHref(pkg)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {isKn ? 'ಆಡಿ ನೋಡಿ (Preview)' : 'Preview & Play'}
                    </Link>
                    <Link
                      to="/teacher/ai-curriculum-studio"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-slate-50"
                    >
                      {isKn ? 'AI ಸ್ಟುಡಿಯೋದಲ್ಲಿ ಬದಲಿಸಿ' : 'Edit in AI Studio'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
                {(pkg.interactiveGames.length > 0 || pkg.textbookExercises.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {pkg.interactiveGames.map((g) => (
                      <span
                        key={g.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900"
                      >
                        <Gamepad2 className="h-3.5 w-3.5" />
                        {g.title}
                      </span>
                    ))}
                    {pkg.textbookExercises.length > 0 && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900">
                        <FileText className="h-3.5 w-3.5" />
                        {pkg.textbookExercises.length}{' '}
                        {isKn ? 'ಪಠ್ಯಪುಸ್ತಕ ಅಭ್ಯಾಸಗಳು' : 'Textbook Exercises'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
