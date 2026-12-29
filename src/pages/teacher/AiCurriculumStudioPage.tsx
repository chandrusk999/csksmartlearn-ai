import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { SessionActivityHomeworkStudio } from '../../components/curriculum/SessionActivityHomeworkStudio';
import { useAuth } from '../../context/AuthContext';
import {
  listActiveClasses,
  listAllClassSubjects,
  listAllLessons,
  listAllSubjects,
  listAllUnits,
} from '../../services/database';
import { listLessonLearningPackages } from '../../services/step4Database';
import type {
  AcademicClass,
  ClassSubject,
  Lesson,
  Subject,
  Unit,
} from '../../types/models';
import type { LessonLearningPackage } from '../../types/step4';
import {
  filterClassesForTeacher,
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

export function AiCurriculumStudioPage() {
  const { firebaseUser: user, profile, isStaffTeacher, isSuperAdmin } = useAuth();

  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [packages, setPackages] = useState<LessonLearningPackage[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);

  const loadAll = async () => {
    setLoadingInit(true);
    try {
      const [cls, subs, cs, uList, lList, pkgList] = await Promise.all([
        listActiveClasses().catch(() => [] as AcademicClass[]),
        listAllSubjects().catch(() => [] as Subject[]),
        listAllClassSubjects().catch(() => [] as ClassSubject[]),
        listAllUnits().catch(() => [] as Unit[]),
        listAllLessons().catch(() => [] as Lesson[]),
        listLessonLearningPackages(false).catch(() => [] as LessonLearningPackage[]),
      ]);
      const scopedCls = isStaffTeacher ? filterClassesForTeacher(profile, cls) : cls;
      const scopedPkgs = isStaffTeacher
        ? pkgList.filter(
            (p) =>
              isClassAllowedForTeacher(profile, p.classId) &&
              isSubjectAllowedForTeacher(profile, p.subjectId, p.classId)
          )
        : pkgList;
      setClasses(scopedCls);
      setSubjects(subs);
      setClassSubjects(cs);
      setUnits(uList);
      setLessons(lList);
      setPackages(scopedPkgs);
    } finally {
      setLoadingInit(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-700">
            5E Activity &amp; Homework Studio · Classes 1 to 8 · All Subjects
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight mt-1">
            AI Lesson Studio
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Generate period-wise 5E homework, projects, and learning activities, publish directly to the Student Hub Homework tab, message parents, and track date-wise student submissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingInit ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <SessionActivityHomeworkStudio
        classes={classes}
        subjects={subjects}
        classSubjects={classSubjects}
        units={units}
        lessons={lessons}
        packages={packages}
        userUid={user?.uid || ''}
        userName={profile?.displayName || user?.displayName || user?.email || 'Teacher'}
        schoolId={profile?.schoolId}
        profile={profile}
        isStaffTeacher={isStaffTeacher}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}
