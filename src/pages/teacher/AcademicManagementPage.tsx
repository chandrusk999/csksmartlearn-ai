import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Calendar,
  FolderKanban,
  GraduationCap,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { AcademicExplorer } from '../../components/academic/AcademicExplorer';
import { AcademicYearsTab } from '../../components/academic/AcademicYearsTab';
import { ClassesTab } from '../../components/academic/ClassesTab';
import { SubjectsTab } from '../../components/academic/SubjectsTab';
import {
  listAcademicYears,
  listAllClasses,
  listAllClassSubjects,
  listAllLessons,
  listAllSubjects,
  listAllTextbooks,
  listAllUnits,
} from '../../services/database';
import type {
  AcademicClass,
  AcademicYear,
  ClassSubject,
  Lesson,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';

type AcademicTabKey = 'years' | 'classes' | 'subjects' | 'explorer';

export function AcademicManagementPage() {
  const [activeTab, setActiveTab] = useState<AcademicTabKey>('years');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classSubjects, setClassSubjects] = useState<ClassSubject[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [y, c, s, cs, tb, u, l] = await Promise.all([
        listAcademicYears(),
        listAllClasses(),
        listAllSubjects(),
        listAllClassSubjects(),
        listAllTextbooks(),
        listAllUnits(),
        listAllLessons(),
      ]);
      setYears(y);
      setClasses(c);
      setSubjects(s);
      setClassSubjects(cs);
      setTextbooks(tb);
      setUnits(u);
      setLessons(l);
    } catch {
      setError('Unable to load academic hierarchy from Cloud Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const activeYear = years.find((y) => y.isActive) ?? null;

  const summaryCards = [
    { label: 'Total Academic Years', value: years.length, icon: Calendar, tab: 'years' as const },
    { label: 'Total Classes', value: classes.length, icon: GraduationCap, tab: 'classes' as const },
    { label: 'Total Subjects', value: subjects.length, icon: FolderKanban, tab: 'subjects' as const },
    { label: 'Total Textbooks', value: textbooks.length, icon: BookOpen, tab: 'explorer' as const },
    { label: 'Total Units', value: units.length, icon: Layers, tab: 'explorer' as const },
    { label: 'Total Lessons', value: lessons.length, icon: BookMarked, tab: 'explorer' as const },
  ];

  const tabs: { key: AcademicTabKey; label: string }[] = [
    { key: 'years', label: '1. Academic Years' },
    { key: 'classes', label: '2. Classes' },
    { key: 'subjects', label: '3. Subjects' },
    { key: 'explorer', label: '4. Textbooks & Units' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
            Academic Management
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {activeYear
              ? `Active Academic Year: ${activeYear.name} · Manage classes, subjects, textbooks, units, and lessons.`
              : 'Manage Academic Years, Classes 1 to 8, configurable subjects, textbooks, units, and lessons.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* 6 Summary Cards */}
      <section aria-label="Academic summary metrics">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => setActiveTab(card.tab)}
                className="text-left bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-semibold text-slate-500 leading-tight">
                    {card.label}
                  </span>
                  <Icon className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
                {loading ? (
                  <div className="h-7 w-12 rounded bg-slate-100 animate-pulse" />
                ) : (
                  <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                    {card.value}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 4 Main Navigation Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-white border border-slate-200 rounded-2xl"
        role="tablist"
        aria-label="Academic Management tabs"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B1F3A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0B1F3A] hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'years' && (
          <AcademicYearsTab years={years} loading={loading} onRefresh={loadAll} />
        )}
        {activeTab === 'classes' && (
          <ClassesTab
            classes={classes}
            classSubjects={classSubjects}
            loading={loading}
            onRefresh={loadAll}
          />
        )}
        {activeTab === 'subjects' && (
          <SubjectsTab
            classes={classes}
            subjects={subjects}
            classSubjects={classSubjects}
            activeYear={activeYear}
            loading={loading}
            onRefresh={loadAll}
          />
        )}
        {activeTab === 'explorer' && (
          <AcademicExplorer
            years={years}
            classes={classes}
            subjects={subjects}
            classSubjects={classSubjects}
            textbooks={textbooks}
            units={units}
            lessons={lessons}
          />
        )}
      </div>
    </div>
  );
}
