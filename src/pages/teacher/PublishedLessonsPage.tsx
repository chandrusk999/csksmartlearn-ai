import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCheck, ExternalLink, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  listAllClasses,
  listAllPublishedLessons,
  listAllSubjects,
  listAllUnits,
} from '../../services/database';
import type { AcademicClass, Lesson, Subject, Unit } from '../../types/models';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

export function PublishedLessonsPage() {
  const { profile, isSuperAdmin, isStaffTeacher } = useAuth();
  const { tc } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  useEffect(() => {
    Promise.all([
      listAllPublishedLessons(),
      listAllClasses(),
      listAllSubjects(),
      listAllUnits(),
    ])
      .then(([l, c, s, u]) => {
        const scopedLessons = isStaffTeacher
          ? l.filter(
              (les) =>
                isClassAllowedForTeacher(profile, les.classId) &&
                isSubjectAllowedForTeacher(profile, les.subjectId, les.classId)
            )
          : l;
        setLessons(scopedLessons);
        setClasses(c);
        setSubjects(s);
        setUnits(u);
      })
      .finally(() => setLoading(false));
  }, [isStaffTeacher, profile]);

  const classMap = new Map(classes.map((c) => [c.id, c]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const unitMap = new Map(units.map((u) => [u.id, u]));

  const filtered = lessons.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.titleEn.toLowerCase().includes(q) ||
      (l.titleKn ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
            Published Lessons
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Only lessons published here (inside published units) are visible to students inside the Student Learning Hub.
          </p>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search published lessons..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <BookCheck className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              No published lessons yet
            </h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Create units and lessons in Unit &amp; Lesson Manager and mark them Published to make them accessible to students.
            </p>
            <Link
              to="/teacher/lessons"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              Open Unit &amp; Lesson Manager
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((les) => {
              const cls = classMap.get(les.classId);
              const sub = subjectMap.get(les.subjectId);
              const unit = unitMap.get(les.unitId);
              const studentUrl =
                cls && sub?.slug && unit
                  ? `/learn/${cls.slug}/${sub.slug}/unit-${unit.unitNumber}/${unit.slug}`
                  : cls
                    ? `/learn/${cls.slug}`
                    : '/learn';

              return (
                <div
                  key={les.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs text-slate-500">
                      {cls ? cls.nameEn : les.classId} · {sub ? sub.nameEn : les.subjectId}
                      {unit ? ` · Unit ${unit.unitNumber} – ${unit.titleEn}` : ''}
                    </p>
                    <p className="text-sm font-bold text-[#0B1F3A]">
                      Lesson {les.lessonSequence}: {tc(les.titleEn, les.titleKn)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isSuperAdmin && les.textbookId && (
                      <Link
                        to={`/teacher/textbooks/${les.textbookId}`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Manage
                      </Link>
                    )}
                    <Link
                      to={studentUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold"
                    >
                      <span>View in Student Hub</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
