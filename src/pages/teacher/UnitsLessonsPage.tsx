import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers } from 'lucide-react';
import { TextbookUnitsWorkspace } from './TextbookUnitsPage';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  listAllClasses,
  listAllSubjects,
  listAllTextbooks,
} from '../../services/database';
import type { AcademicClass, Subject, Textbook } from '../../types/models';
import {
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';

export function UnitsLessonsPage() {
  const { profile, isSuperAdmin, isStaffTeacher } = useAuth();
  const { tc } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedTextbookId, setSelectedTextbookId] = useState('');

  useEffect(() => {
    Promise.all([listAllTextbooks(), listAllClasses(), listAllSubjects()])
      .then(([tb, cls, sub]) => {
        const scopedTextbooks = isStaffTeacher
          ? tb.filter(
              (book) =>
                isClassAllowedForTeacher(profile, book.classId) &&
                isSubjectAllowedForTeacher(profile, book.subjectId, book.classId)
            )
          : tb;
        setTextbooks(scopedTextbooks);
        setClasses(cls);
        setSubjects(sub);
        if (scopedTextbooks.length > 0) {
          setSelectedTextbookId(scopedTextbooks[0].id);
        } else {
          setSelectedTextbookId('');
        }
      })
      .finally(() => setLoading(false));
  }, [isStaffTeacher, profile]);

  const classMap = new Map(classes.map((c) => [c.id, c]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
            Units &amp; Lessons (Manual Edit)
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Use this page to manually add, rename, reorder, fix page numbers, or publish units and lessons without re-running AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isStaffTeacher && (
            <>
              <Link
                to="/learn"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0B1F3A] hover:bg-slate-100 whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Inspect All Lessons</span>
              </Link>
              <Link
                to="/teacher/staff"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Assign to School Staff</span>
              </Link>
            </>
          )}
          {textbooks.length > 0 && (
            <div className="min-w-[240px]">
            <label htmlFor="ul-book" className="sr-only">
              Select Textbook
            </label>
            <select
              id="ul-book"
              value={selectedTextbookId}
              onChange={(e) => setSelectedTextbookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white font-medium"
            >
              {textbooks.map((tb) => {
                const c = classMap.get(tb.classId);
                const s = subjectMap.get(tb.subjectId);
                return (
                  <option key={tb.id} value={tb.id}>
                    {c ? c.nameEn : tb.classId} · {s ? s.nameEn : tb.subjectId} — {tc(tb.titleEn, tb.titleKn)}
                  </option>
                );
              })}
            </select>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      ) : textbooks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Create a Textbook First
          </h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Units and lessons live under a textbook. Open Textbook Manager to create your first textbook (for example, Class 1 English).
          </p>
          {isSuperAdmin ? (
            <Link
              to="/teacher/textbooks"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              <BookOpen className="w-4 h-4" />
              <span>Open Textbook Manager</span>
            </Link>
          ) : (
            <p className="text-xs font-semibold text-slate-600">
              Please ask the Super Admin to add textbooks first.
            </p>
          )}
        </div>
      ) : (
        <TextbookUnitsWorkspace textbookIdProp={selectedTextbookId} />
      )}
    </div>
  );
}
