import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import type {
  AcademicClass,
  AcademicYear,
  ClassSubject,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';

interface AcademicExplorerProps {
  years: AcademicYear[];
  classes: AcademicClass[];
  subjects: Subject[];
  classSubjects: ClassSubject[];
  textbooks: Textbook[];
  units: Unit[];
  lessons: Lesson[];
}

interface SelectionPath {
  classId?: string;
  subjectId?: string;
  textbookId?: string;
  unitId?: string;
}

export function AcademicExplorer({
  years,
  classes,
  subjects,
  classSubjects,
  textbooks,
  units,
  lessons,
}: AcademicExplorerProps) {
  const { isSuperAdmin } = useAuth();
  const { tc } = useLanguage();

  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<SelectionPath>({});

  const toggleNode = (key: string) => {
    setExpandedNodes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filteredTextbooks = useMemo(() => {
    return textbooks.filter((tb) => {
      if (yearFilter !== 'all' && tb.academicYearId !== yearFilter) return false;
      return true;
    });
  }, [textbooks, yearFilter]);

  const queryText = search.trim().toLowerCase();

  // Build Breadcrumbs from SelectionPath
  const selectedClass = classes.find((c) => c.id === selected.classId);
  const selectedSubject = subjects.find((s) => s.id === selected.subjectId);
  const selectedTextbook = textbooks.find((tb) => tb.id === selected.textbookId);
  const selectedUnit = units.find((u) => u.id === selected.unitId);

  const getSubjectsForClass = (classId: string): Subject[] => {
    const mapped = classSubjects
      .filter((cs) => cs.classId === classId && cs.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((cs) => subjectMap.get(cs.subjectId))
      .filter((s): s is Subject => Boolean(s));
    return mapped;
  };

  return (
    <div className="space-y-5">
      {/* Explorer Controls & Breadcrumb Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search classes, subjects, textbooks, units, lessons..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-600"
              />
            </div>

            <select
              aria-label="Filter explorer by academic year"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="all">All Academic Years</option>
              {years.map((yr) => (
                <option key={yr.id} value={yr.id}>
                  {yr.name} {yr.isActive ? '(Active)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isSuperAdmin && (
              <Link
                to="/teacher/textbooks"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Textbook Manager</span>
              </Link>
            )}
            <Link
              to="/teacher/lessons"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Units &amp; Lessons</span>
            </Link>
          </div>
        </div>

        {/* Interactive Breadcrumbs */}
        <nav
          aria-label="Academic hierarchy breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100"
        >
          <button
            type="button"
            onClick={() => setSelected({})}
            className="font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Academic Explorer
          </button>
          {selectedClass && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => setSelected({ classId: selectedClass.id })}
                className="font-medium text-slate-700 hover:text-blue-700 cursor-pointer"
              >
                {tc(selectedClass.nameEn, selectedClass.nameKn)}
              </button>
            </>
          )}
          {selectedSubject && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() =>
                  setSelected({
                    classId: selected.classId,
                    subjectId: selectedSubject.id,
                  })
                }
                className="font-medium text-slate-700 hover:text-blue-700 cursor-pointer"
              >
                {tc(selectedSubject.nameEn, selectedSubject.nameKn)}
              </button>
            </>
          )}
          {selectedTextbook && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() =>
                  setSelected({
                    classId: selected.classId,
                    subjectId: selected.subjectId,
                    textbookId: selectedTextbook.id,
                  })
                }
                className="font-medium text-slate-700 hover:text-blue-700 cursor-pointer"
              >
                {tc(selectedTextbook.titleEn, selectedTextbook.titleKn)}
              </button>
            </>
          )}
          {selectedUnit && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-[#0B1F3A]">
                Unit {selectedUnit.unitNumber} – {tc(selectedUnit.titleEn, selectedUnit.titleKn)}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Two-Column Expandable Tree + Detail Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Expandable Academic Tree */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
          <p className="text-xs font-semibold text-slate-500 px-2 pb-1">
            Expandable Hierarchy: Class → Subject → Textbook → Unit → Lessons
          </p>

          {classes.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No classes initialized yet. Create Classes 1 to 8 in the Classes tab to explore your academic tree.
            </div>
          ) : (
            <div className="space-y-1">
              {classes.map((cls) => {
                const classSubjectsList = getSubjectsForClass(cls.id);
                const classKey = `cls:${cls.id}`;
                const classOpen = Boolean(expandedNodes[classKey] || queryText);

                return (
                  <div key={cls.id} className="rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        toggleNode(classKey);
                        setSelected({ classId: cls.id });
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-sm font-semibold transition-colors cursor-pointer ${
                        selected.classId === cls.id && !selected.subjectId
                          ? 'bg-blue-50 text-blue-800'
                          : 'text-[#0B1F3A] hover:bg-slate-50'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 min-w-0">
                        {classOpen ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                        <span className="truncate">{tc(cls.nameEn, cls.nameKn)}</span>
                      </span>
                      <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                        {classSubjectsList.length} subj
                      </span>
                    </button>

                    {classOpen && (
                      <div className="pl-6 mt-1 space-y-1">
                        {classSubjectsList.length === 0 ? (
                          <p className="text-xs text-slate-400 py-1.5 pl-4">
                            No subjects assigned to {cls.nameEn}
                          </p>
                        ) : (
                          classSubjectsList.map((sub) => {
                            const subBooks = filteredTextbooks.filter(
                              (tb) => tb.classId === cls.id && tb.subjectId === sub.id
                            );
                            const subKey = `sub:${cls.id}:${sub.id}`;
                            const subOpen = Boolean(expandedNodes[subKey] || queryText);

                            return (
                              <div key={sub.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    toggleNode(subKey);
                                    setSelected({ classId: cls.id, subjectId: sub.id });
                                  }}
                                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-sm font-medium transition-colors cursor-pointer ${
                                    selected.classId === cls.id &&
                                    selected.subjectId === sub.id &&
                                    !selected.textbookId
                                      ? 'bg-blue-50 text-blue-800'
                                      : 'text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-2 min-w-0">
                                    {subOpen ? (
                                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    ) : (
                                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    )}
                                    <Layers className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                    <span className="truncate">{tc(sub.nameEn, sub.nameKn)}</span>
                                  </span>
                                  <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
                                    {subBooks.length} {subBooks.length === 1 ? 'book' : 'books'}
                                  </span>
                                </button>

                                {subOpen && (
                                  <div className="pl-6 mt-1 space-y-1">
                                    {subBooks.length === 0 ? (
                                      <p className="text-xs text-slate-400 py-1 pl-4">
                                        No textbooks added for this subject
                                      </p>
                                    ) : (
                                      subBooks.map((tb) => {
                                        const tbUnits = units
                                          .filter((u) => u.textbookId === tb.id)
                                          .sort((a, b) => a.displayOrder - b.displayOrder);
                                        const tbKey = `tb:${tb.id}`;
                                        const tbOpen = Boolean(
                                          expandedNodes[tbKey] || queryText
                                        );

                                        return (
                                          <div key={tb.id}>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                toggleNode(tbKey);
                                                setSelected({
                                                  classId: cls.id,
                                                  subjectId: sub.id,
                                                  textbookId: tb.id,
                                                });
                                              }}
                                              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs font-semibold transition-colors cursor-pointer ${
                                                selected.textbookId === tb.id && !selected.unitId
                                                  ? 'bg-blue-50 text-blue-800'
                                                  : 'text-slate-700 hover:bg-slate-50'
                                              }`}
                                            >
                                              <span className="inline-flex items-center gap-2 min-w-0">
                                                {tbOpen ? (
                                                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                ) : (
                                                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                )}
                                                <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                                <span className="truncate">
                                                  {tc(tb.titleEn, tb.titleKn)}
                                                </span>
                                              </span>
                                              <span className="font-mono text-slate-400 tabular-nums shrink-0">
                                                {tbUnits.length} units
                                              </span>
                                            </button>

                                            {tbOpen && (
                                              <div className="pl-6 mt-1 space-y-1">
                                                {tbUnits.length === 0 ? (
                                                  <p className="text-xs text-slate-400 py-1 pl-4">
                                                    No units created yet
                                                  </p>
                                                ) : (
                                                  tbUnits
                                                    .filter((u) => {
                                                      if (!queryText) return true;
                                                      return (
                                                        u.titleEn.toLowerCase().includes(queryText) ||
                                                        (u.titleKn ?? '').toLowerCase().includes(queryText)
                                                      );
                                                    })
                                                    .map((u) => {
                                                      const unitLessons = lessons
                                                        .filter((l) => l.unitId === u.id)
                                                        .sort(
                                                          (a, b) =>
                                                            a.lessonSequence - b.lessonSequence
                                                        );
                                                      const uKey = `unit:${u.id}`;
                                                      const uOpen = Boolean(
                                                        expandedNodes[uKey] || queryText
                                                      );
                                                      return (
                                                        <div key={u.id}>
                                                          <button
                                                            type="button"
                                                            onClick={() => {
                                                              toggleNode(uKey);
                                                              setSelected({
                                                                classId: cls.id,
                                                                subjectId: sub.id,
                                                                textbookId: tb.id,
                                                                unitId: u.id,
                                                              });
                                                            }}
                                                            className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg text-left text-xs font-medium transition-colors cursor-pointer ${
                                                              selected.unitId === u.id
                                                                ? 'bg-blue-50 text-blue-800 font-semibold'
                                                                : 'text-slate-700 hover:bg-slate-50'
                                                            }`}
                                                          >
                                                            <span className="inline-flex items-center gap-1.5 min-w-0">
                                                              {uOpen ? (
                                                                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                                                              ) : (
                                                                <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                                                              )}
                                                              <span className="truncate">
                                                                Unit {u.unitNumber} – {tc(u.titleEn, u.titleKn)}
                                                              </span>
                                                            </span>
                                                            <span className="font-mono text-slate-400 tabular-nums shrink-0">
                                                              {unitLessons.length} lessons
                                                            </span>
                                                          </button>

                                                          {uOpen && unitLessons.length > 0 && (
                                                            <div className="pl-7 py-1 space-y-1">
                                                              {unitLessons.map((les) => (
                                                                <div
                                                                  key={les.id}
                                                                  className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-lg text-xs text-slate-600 bg-slate-50/70"
                                                                >
                                                                  <span className="inline-flex items-center gap-1.5 truncate">
                                                                    <FileText className="w-3 h-3 text-blue-500 shrink-0" />
                                                                    <span className="truncate">
                                                                      L{les.lessonSequence}: {tc(les.titleEn, les.titleKn)}
                                                                    </span>
                                                                  </span>
                                                                  <span
                                                                    className={`text-[11px] font-semibold shrink-0 ${
                                                                      les.publicationStatus === 'published'
                                                                        ? 'text-emerald-700'
                                                                        : 'text-slate-400'
                                                                    }`}
                                                                  >
                                                                    {les.publicationStatus}
                                                                  </span>
                                                                </div>
                                                              ))}
                                                            </div>
                                                          )}
                                                        </div>
                                                      );
                                                    })
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Contextual Inspector Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit">
          {selectedUnit ? (
            <>
              <p className="text-xs font-semibold text-blue-700">
                Unit {selectedUnit.unitNumber} · {selectedUnit.status} · {selectedUnit.origin === 'ai_generated' ? 'AI Generated' : 'Manual'}
              </p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                {tc(selectedUnit.titleEn, selectedUnit.titleKn)}
              </h3>
              {selectedUnit.description && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {selectedUnit.description}
                </p>
              )}
              {(selectedUnit.startPage || selectedUnit.endPage) && (
                <p className="text-xs font-mono text-slate-500">
                  Pages: {selectedUnit.startPage ?? '—'} to {selectedUnit.endPage ?? '—'}
                </p>
              )}
              {isSuperAdmin && (
                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <Link
                    to={`/teacher/textbooks/${selectedUnit.textbookId}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <span>Manage Unit &amp; Lessons</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </>
          ) : selectedTextbook ? (
            <>
              <p className="text-xs font-semibold text-blue-700">
                Textbook · {selectedTextbook.status} · {selectedTextbook.medium ?? 'English'}
              </p>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                {tc(selectedTextbook.titleEn, selectedTextbook.titleKn)}
              </h3>
              <dl className="text-xs space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Publisher</dt>
                  <dd className="font-medium text-slate-800">{selectedTextbook.publisher || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Board / Curriculum</dt>
                  <dd className="font-medium text-slate-800">{selectedTextbook.board || '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Total Pages</dt>
                  <dd className="font-mono text-slate-800">{selectedTextbook.totalPages ?? '—'}</dd>
                </div>
              </dl>
              {isSuperAdmin && (
                <div className="pt-3 border-t border-slate-100">
                  <Link
                    to={`/teacher/textbooks/${selectedTextbook.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    <span>Open Unit &amp; Lesson Manager</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-2.5">
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                Interactive Academic Navigator
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Click any Class, Subject, Textbook, or Unit on the left to inspect its details, follow breadcrumbs, or jump directly into Textbook, Unit, and Lesson editing.
              </p>
              {isSuperAdmin && (
                <div className="pt-3 flex flex-wrap gap-2">
                  <Link
                    to="/teacher/textbooks"
                    className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700"
                  >
                    Add or Manage Textbooks
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
