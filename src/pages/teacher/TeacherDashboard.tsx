import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookCheck,
  BookOpen,
  Building2,
  Calendar,
  Clock,
  FileEdit,
  FolderKanban,
  GraduationCap,
  Layers,
  RefreshCw,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { firebaseConfigStatus, isFirebaseConfigured } from '../../firebase/config';
import { translations } from '../../i18n/translations';
import {
  fetchDashboardStats,
  getSchoolStatusById,
  listAllClasses,
  listAllLessons,
  listAllSubjects,
  listAllTextbooks,
  listAllUnits,
  listSchools,
} from '../../services/database';
import { listAllStudentProfilesForTeacher } from '../../services/step4Database';
import type {
  AcademicClass,
  DashboardStats,
  Lesson,
  School,
  SchoolStatusRecord,
  Subject,
  Textbook,
  Unit,
} from '../../types/models';
import type { StudentIdentityProfile } from '../../types/step4';
import {
  formatDateDisplay,
  formatPlanLabel,
  getDaysRemaining,
  getSchoolSubscriptionState,
  getSubscriptionBadgeMeta,
} from '../../utils/schoolSubscription';
import { schoolNameToId } from '../../utils/studentAccess';
import {
  getClassDisplayLabel,
  getSubjectDisplayLabel,
  isClassAllowedForTeacher,
  isSubjectAllowedForTeacher,
} from '../../utils/teacherScope';
import {
  annotateSubjectTextbooks,
  formatTextbookCountSummary,
} from '../../utils/textbookParts';

const EMPTY_STATS: DashboardStats = {
  totalAcademicYears: 0,
  totalClasses: 0,
  totalSubjects: 0,
  totalTextbooks: 0,
  totalUnits: 0,
  totalLessons: 0,
  publishedLessons: 0,
  draftLessons: 0,
  totalStudents: 0,
  totalDocuments: 0,
  totalActivities: 0,
  totalAssessments: 0,
};

export function TeacherDashboard() {
  const { profile, isSuperAdmin, isStaffTeacher, isCodeOnlyTeacher } = useAuth();
  const { t, tc, language } = useLanguage();
  const preferKn = language === 'kn';
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [allStudents, setAllStudents] = useState<StudentIdentityProfile[]>([]);
  const [ownSchoolStatus, setOwnSchoolStatus] = useState<SchoolStatusRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, clsRows, subRows, tbRows, unitRows, lessonRows, schoolRows, studentRows, ownStatus] =
        await Promise.all([
          isCodeOnlyTeacher
            ? Promise.resolve(EMPTY_STATS)
            : fetchDashboardStats().catch(() => EMPTY_STATS),
          listAllClasses().catch(() => [] as AcademicClass[]),
          listAllSubjects().catch(() => [] as Subject[]),
          listAllTextbooks().catch(() => [] as Textbook[]),
          listAllUnits().catch(() => [] as Unit[]),
          listAllLessons().catch(() => [] as Lesson[]),
          isSuperAdmin ? listSchools().catch(() => [] as School[]) : Promise.resolve([] as School[]),
          isSuperAdmin
            ? listAllStudentProfilesForTeacher().catch(() => [] as StudentIdentityProfile[])
            : Promise.resolve([] as StudentIdentityProfile[]),
          !isSuperAdmin && profile?.schoolId
            ? getSchoolStatusById(profile.schoolId).catch(() => null)
            : Promise.resolve(null),
        ]);
      setStats(data);
      setClasses(clsRows);
      setSubjects(subRows);
      setTextbooks(tbRows);
      setUnits(unitRows);
      setLessons(lessonRows);
      setSchools(schoolRows);
      setAllStudents(studentRows);
      setOwnSchoolStatus(ownStatus);
    } catch (err) {
      setError(
        err instanceof Error
          ? 'Could not load live Firestore counts. Please check your permissions or connection.'
          : 'Unable to load dashboard counts.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin, isCodeOnlyTeacher, profile?.schoolId]);

  const schoolWiseSummary = useMemo(() => {
    if (!isSuperAdmin) return [];
    return schools.map((school) => {
      const matched = allStudents.filter(
        (s) =>
          (s.schoolId && s.schoolId === school.id) ||
          (s.schoolName && schoolNameToId(s.schoolName) === school.id)
      );
      const byGrade: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
      for (const s of matched) {
        const m = /(\d+)/.exec(s.classId || '') || /(\d+)/.exec(s.className || '');
        const g = m ? Number(m[1]) : 0;
        if (g >= 1 && g <= 8) byGrade[g] = (byGrade[g] || 0) + 1;
      }
      return {
        school,
        state: getSchoolSubscriptionState(school),
        daysRemaining: getDaysRemaining(school.subscriptionEnd),
        totalStudents: matched.length,
        byGrade,
      };
    });
  }, [isSuperAdmin, schools, allStudents]);

  // Subject-wise combined Part 1 + Part 2 summary for Dashboard
  const subjectCombinedSummary = useMemo(() => {
    const classMap = new Map(classes.map((c) => [c.id, c]));
    const subjectMap = new Map(subjects.map((s) => [s.id, s]));

    const activeBooks = textbooks.filter((tb) => tb.status !== 'archived');
    const grouped = new Map<
      string,
      {
        key: string;
        classId: string;
        subjectId: string;
        gradeNumber: number;
        classLabel: string;
        subjectLabel: string;
        books: Textbook[];
      }
    >();

    for (const tb of activeBooks) {
      const key = `${tb.classId}__${tb.subjectId}`;
      const cls = classMap.get(tb.classId);
      const sub = subjectMap.get(tb.subjectId);
      if (!grouped.has(key)) {
        grouped.set(key, {
          key,
          classId: tb.classId,
          subjectId: tb.subjectId,
          gradeNumber: cls?.gradeNumber ?? 99,
          classLabel: cls ? tc(cls.nameEn, cls.nameKn) : tb.classId,
          subjectLabel: sub ? tc(sub.nameEn, sub.nameKn) : tb.subjectId,
          books: [],
        });
      }
      grouped.get(key)!.books.push(tb);
    }

      return Array.from(grouped.values())
      .filter((g) => {
        if (!isStaffTeacher) return true;
        const cls = classMap.get(g.classId);
        const sub = subjectMap.get(g.subjectId);
        return (
          isClassAllowedForTeacher(profile, cls || g.classId) &&
          isSubjectAllowedForTeacher(profile, sub || g.subjectId, cls || g.classId)
        );
      })
      .map((g) => {
        const annotated = annotateSubjectTextbooks(g.books);
        const bookIds = new Set(g.books.map((b) => b.id));
        const combinedUnits = units.filter((u) => bookIds.has(u.textbookId));
        const combinedUnitIds = new Set(combinedUnits.map((u) => u.id));
        const combinedLessons = lessons.filter(
          (l) =>
            (l.textbookId && bookIds.has(l.textbookId)) ||
            combinedUnitIds.has(l.unitId)
        );
        const publishedLessonsCount = combinedLessons.filter(
          (l) => l.publicationStatus === 'published'
        ).length;

        const partBreakdown =
          annotated.length > 1
            ? annotated.map((item) => {
                const pUnits = combinedUnits.filter(
                  (u) => u.textbookId === item.book.id
                );
                const pUnitIds = new Set(pUnits.map((u) => u.id));
                const pLessons = combinedLessons.filter(
                  (l) =>
                    l.textbookId === item.book.id || pUnitIds.has(l.unitId)
                );
                return {
                  partLabel: tc(item.partLabelEn, item.partLabelKn),
                  unitsCount: pUnits.length,
                  lessonsCount: pLessons.length,
                };
              })
            : [];

        return {
          ...g,
          textbookCount: annotated.length,
          textbookSummary: formatTextbookCountSummary(annotated.length, preferKn),
          totalUnits: combinedUnits.length,
          totalLessons: combinedLessons.length,
          publishedLessons: publishedLessonsCount,
          partBreakdown,
        };
      })
      .sort((a, b) => {
        if (a.gradeNumber !== b.gradeNumber) return a.gradeNumber - b.gradeNumber;
        return a.subjectLabel.localeCompare(b.subjectLabel);
      });
  }, [classes, subjects, textbooks, units, lessons, tc, preferKn, isStaffTeacher, profile]);

  const kpiCards = [
    {
      label: t(translations.dashboard.cards.totalClasses),
      value: stats.totalClasses,
      icon: GraduationCap,
      to: '/teacher/academic',
      hint: 'Classes 1–8 configured',
    },
    {
      label: t(translations.dashboard.cards.totalSubjects),
      value: stats.totalSubjects,
      icon: FolderKanban,
      to: '/teacher/academic',
      hint: 'Active class subjects',
    },
    {
      label: t(translations.dashboard.cards.totalTextbooks),
      value: stats.totalTextbooks,
      icon: BookOpen,
      to: isSuperAdmin ? '/teacher/textbooks' : '/teacher/lessons',
      hint: 'Part 1 & Part 2 included',
    },
    {
      label: t(translations.dashboard.cards.totalUnits),
      value: stats.totalUnits,
      icon: Layers,
      to: '/teacher/lessons',
      hint: 'Combined across all textbooks',
    },
    {
      label: preferKn ? 'ಒಟ್ಟು ಪಾಠಗಳು' : 'Total Lessons',
      value: stats.totalLessons,
      icon: BookCheck,
      to: '/teacher/lessons',
      hint: `${stats.publishedLessons} published · ${stats.draftLessons} draft`,
    },
    {
      label: t(translations.dashboard.cards.publishedLessons),
      value: stats.publishedLessons,
      icon: BookCheck,
      to: '/teacher/published',
      hint: 'Live in Student Hub',
    },
    {
      label: t(translations.dashboard.cards.draftLessons),
      value: stats.draftLessons,
      icon: FileEdit,
      to: '/teacher/lessons',
      hint: 'Teacher Studio only',
    },
    {
      label: t(translations.dashboard.cards.totalStudents),
      value: stats.totalStudents,
      icon: Users,
      to: '/teacher/students',
      hint: 'Enrolled student profiles',
    },
  ];

  const isAllEmpty =
    stats.totalClasses === 0 &&
    stats.totalSubjects === 0 &&
    stats.totalTextbooks === 0 &&
    stats.publishedLessons === 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
            {t(translations.dashboard.welcome)}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {t(translations.dashboard.subtitle)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => void loadStats()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Counts</span>
          </button>
          {!isCodeOnlyTeacher && (
            <Link
              to="/teacher/ai-curriculum-studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Open AI Curriculum Studio</span>
            </Link>
          )}
          {isCodeOnlyTeacher && (
            <Link
              to="/teacher/question-papers"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>Open Question Paper</span>
            </Link>
          )}
        </div>
      </section>

      {isStaffTeacher && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-indigo-950">
          <div className="space-y-1">
            <p className="font-bold text-sm">
              {preferKn
                ? 'ನಿಮಗೆ ನಿಗದಿಪಡಿಸಿದ ತರಗತಿ ಮತ್ತು ವಿಷಯಗಳು (Staff Teacher Scope)'
                : 'Your Assigned Classes & Subjects (Staff Teacher)'}
            </p>
            <p className="text-indigo-900">
              <strong>{preferKn ? 'ತರಗತಿಗಳು' : 'Classes'}:</strong>{' '}
              {(profile?.assignedClassIds || []).map((id) => getClassDisplayLabel(id, preferKn)).join(', ') || 'None'}{' '}
              · <strong>{preferKn ? 'ವಿಷಯಗಳು' : 'Subjects'}:</strong>{' '}
              {(profile?.assignedSubjectKeys || []).map((k) => getSubjectDisplayLabel(k, preferKn)).join(', ') || 'None'}
            </p>
            {isCodeOnlyTeacher && (
              <p className="text-indigo-800">
                {preferKn
                  ? 'ನೀವು Teacher Code ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ. Question Paper ಮತ್ತು ನಿಗದಿತ ತರಗತಿಗಳ ಪಾಠಗಳು ಲಭ್ಯವಿವೆ. ವಿದ್ಯಾರ್ಥಿ ಪಟ್ಟಿ & ಪ್ರಮಾಣಪತ್ರಗಳಿಗಾಗಿ ನಿಮ್ಮ HM ಅನುಮತಿಸಿದ Gmail ಬಳಸಿ.'
                  : 'Signed in via Teacher Code — Question Paper & assigned classes in Student Hub are enabled. Sign in with your HM-approved school Gmail for Student Roster & Certificates.'}
              </p>
            )}
          </div>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 font-bold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <span>{preferKn ? 'Student Hub ತೆರೆಯಿರಿ' : 'Open Student Hub'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* 8 Live KPI Cards */}
      <section aria-label="Platform metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 transition-colors flex flex-col justify-between min-h-[132px]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600 leading-snug">
                    {card.label}
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="mt-4">
                  {loading ? (
                    <div className="h-8 w-16 rounded-lg bg-slate-100 animate-pulse" />
                  ) : (
                    <p className="font-mono text-3xl font-bold text-[#0B1F3A] tabular-nums">
                      {card.value}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 mt-1">{card.hint}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Regular School Teacher License Card */}
      {!isSuperAdmin && ownSchoolStatus && (
        <section className="bg-white border border-blue-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-700" />
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                {ownSchoolStatus.name}
              </h2>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold ${getSubscriptionBadgeMeta(getSchoolSubscriptionState(ownSchoolStatus)).className}`}
              >
                {preferKn
                  ? getSubscriptionBadgeMeta(getSchoolSubscriptionState(ownSchoolStatus)).labelKn
                  : getSubscriptionBadgeMeta(getSchoolSubscriptionState(ownSchoolStatus)).labelEn}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span>{formatPlanLabel(ownSchoolStatus.planYears)}</span>
              {ownSchoolStatus.subscriptionEnd && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Valid until <strong className="text-[#0B1F3A]">{formatDateDisplay(ownSchoolStatus.subscriptionEnd)}</strong>
                </span>
              )}
              {getDaysRemaining(ownSchoolStatus.subscriptionEnd) !== null && (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <Clock className="w-3.5 h-3.5" />
                  {getDaysRemaining(ownSchoolStatus.subscriptionEnd)} day(s) left
                </span>
              )}
            </div>
          </div>
          <Link
            to="/teacher/student-progress"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
          >
            <span>Manage School Students</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      )}

      {/* Super Admin School-Wise Dashboard (School Name + Plan + Expiry + Class 1–8 Student Counts) */}
      {isSuperAdmin && !loading && (
        <section
          aria-labelledby="schools-dashboard-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2
                id="schools-dashboard-heading"
                className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2"
              >
                <Building2 className="w-5 h-5 text-blue-600" />
                <span>
                  {preferKn
                    ? 'ಶಾಲಾವಾರು ಪರವಾನಗಿ ಮತ್ತು ತರಗತಿ 1–8 ವಿದ್ಯಾರ್ಥಿಗಳ ವಿವರ'
                    : 'Licensed Schools & Class-Wise Students (Classes 1–8)'}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {preferKn
                  ? 'ಪ್ರತಿ ಶಾಲೆಯ ಯೋಜನೆ (1 / 2 / 5 ವರ್ಷ), ಮುಕ್ತಾಯ ದಿನಾಂಕ ಮತ್ತು ತರಗತಿವಾರು ವಿದ್ಯಾರ್ಥಿಗಳ ಸಂಖ್ಯೆ.'
                  : 'Overview of every purchasing school by name, plan duration, expiry date, and students enrolled in Classes 1–8.'}
              </p>
            </div>
            <Link
              to="/teacher/schools"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap"
            >
              <span>Manage Schools &amp; Plans</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {schoolWiseSummary.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-center text-sm text-slate-600">
              No licensed schools added yet.{' '}
              <Link to="/teacher/schools" className="font-semibold text-blue-700 hover:underline">
                Add your first school license →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                    <th className="py-2.5 pr-4">School Name &amp; Gmail</th>
                    <th className="py-2.5 px-2">Plan</th>
                    <th className="py-2.5 px-2">Expiry</th>
                    <th className="py-2.5 px-2">Status</th>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => (
                      <th key={g} className="py-2.5 px-1.5 text-center">C{g}</th>
                    ))}
                    <th className="py-2.5 pl-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schoolWiseSummary.map(({ school, state, daysRemaining, totalStudents, byGrade }) => {
                    const badge = getSubscriptionBadgeMeta(state);
                    return (
                      <tr key={school.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4 min-w-[200px]">
                          <p className="font-bold text-[#0B1F3A] text-sm">{school.name}</p>
                          <p className="text-[11px] text-slate-500">{school.adminEmail || '—'}</p>
                        </td>
                        <td className="py-3 px-2 font-semibold text-slate-700 whitespace-nowrap">
                          {formatPlanLabel(school.planYears).replace(' Plan', '')}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <p className="font-semibold text-slate-800">{formatDateDisplay(school.subscriptionEnd)}</p>
                          {daysRemaining !== null && (
                            <p className={`text-[11px] ${daysRemaining < 0 ? 'text-red-600 font-semibold' : daysRemaining <= 30 ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}>
                              {daysRemaining < 0 ? `${Math.abs(daysRemaining)}d overdue` : `${daysRemaining}d left`}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold ${badge.className}`}>
                            {preferKn ? badge.labelKn : badge.labelEn}
                          </span>
                        </td>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((g) => (
                          <td
                            key={g}
                            className={`py-3 px-1.5 text-center font-mono tabular-nums ${
                              byGrade[g] > 0 ? 'font-bold text-[#0B1F3A]' : 'text-slate-300'
                            }`}
                          >
                            {byGrade[g] || 0}
                          </td>
                        ))}
                        <td className="py-3 pl-3 text-right font-mono font-bold text-sm text-blue-700 tabular-nums">
                          {totalStudents}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Subject-Wise Combined Totals (Part 1 & Part 2 Combined Units + Lessons) */}
      {!loading && subjectCombinedSummary.length > 0 && (
        <section
          aria-labelledby="subject-totals-heading"
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2
                id="subject-totals-heading"
                className="font-display text-lg font-bold text-[#0B1F3A]"
              >
                {preferKn
                  ? 'ವಿಷಯವಾರು ಪಠ್ಯಪುಸ್ತಕ, ಘಟಕ ಮತ್ತು ಪಾಠಗಳ ಒಟ್ಟು ವಿವರ'
                  : 'Subject-Wise Textbook, Unit & Lesson Totals'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {preferKn
                  ? 'ಭಾಗ 1 ಮತ್ತು ಭಾಗ 2 ಪಠ್ಯಪುಸ್ತಕಗಳ ಒಟ್ಟು ಘಟಕಗಳು ಮತ್ತು ಪಾಠಗಳನ್ನು ಒಟ್ಟಿಗೆ ತೋರಿಸಲಾಗಿದೆ.'
                  : 'Automatically combines Part 1 and Part 2 units & lessons when a subject has 2 textbooks; shows a single textbook cleanly without part labels when there is 1.'}
              </p>
            </div>
            {isSuperAdmin && (
              <Link
                to="/teacher/textbooks"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
              >
                <span>Manage Textbooks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Class &amp; Subject</th>
                  <th className="py-2.5 px-4">Textbooks</th>
                  <th className="py-2.5 px-4 text-right">Total Units</th>
                  <th className="py-2.5 px-4 text-right">Total Lessons</th>
                  <th className="py-2.5 px-4 text-right">Published</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjectCombinedSummary.map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#0B1F3A]">
                        {row.classLabel} · {row.subjectLabel}
                      </p>
                      {row.partBreakdown.length > 0 && (
                        <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {row.partBreakdown
                            .map(
                              (p) =>
                                `${p.partLabel}: ${p.unitsCount}U · ${p.lessonsCount}L`
                            )
                            .join('  /  ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                      {row.textbookSummary}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#0B1F3A] tabular-nums">
                      {row.totalUnits}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#0B1F3A] tabular-nums">
                      {row.totalLessons}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700 tabular-nums">
                      {row.publishedLessons}/{row.totalLessons}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <Link
                        to={`/teacher/ai-curriculum-studio?classId=${encodeURIComponent(row.classId)}&subjectId=${encodeURIComponent(row.subjectId)}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
                      >
                        <span>AI Studio</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Honest Empty-State Onboarding & Next Steps */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            {isAllEmpty ? 'Get Started with Your School Setup' : 'Quick Studio Actions'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAllEmpty
              ? 'Your Firestore database is live and currently empty — no fabricated numbers are displayed. Begin by initializing Classes 1 to 8 and adding configurable subjects in Academic Management.'
              : 'Your academic foundation is connected to Cloud Firestore. Continue configuring classes, subjects, textbooks, and AI self-learning lessons below.'}
          </p>

          <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
            <Link
              to="/teacher/academic"
              className="py-3.5 flex items-center justify-between gap-4 hover:text-blue-700 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  1. Academic Management
                </p>
                <p className="text-xs text-slate-500">
                  Initialize Classes 1–8 and configure Kannada/English subjects for Student Learning Hub.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>

            {isSuperAdmin && (
              <Link
                to="/teacher/settings"
                className="py-3.5 flex items-center justify-between gap-4 hover:text-blue-700 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    2. Authorise School Teachers
                  </p>
                  <p className="text-xs text-slate-500">
                    Add approved teacher emails in Settings so they can sign in securely.
                  </p>
                </div>
                <Settings className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            )}

            {isSuperAdmin && (
              <Link
                to="/teacher/textbooks"
                className="py-3.5 flex items-center justify-between gap-4 hover:text-blue-700 transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    3. Textbooks, Units &amp; Lessons Manager
                  </p>
                  <p className="text-xs text-slate-500">
                    Add Part 1 &amp; Part 2 textbooks per class and subject, structure units, and publish lessons to Student Hub.
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            )}
            <Link
              to="/teacher/english-paper-generator"
              className="py-3.5 flex items-center justify-between gap-4 hover:text-blue-700 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-[#0B1F3A]">
                  {isSuperAdmin ? '4. ' : '2. '}Class 1 English Paper Generator
                </p>
                <p className="text-xs text-slate-500">
                  Generate worksheets, 3 independent 20-mark papers, and 30-mark Unit Tests with Roman Q.NO numbering, blueprints, and PDF/Word exports.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Foundation Architecture Summary */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
            Platform Security &amp; Storage
          </h2>
          <dl className="space-y-3 text-sm divide-y divide-slate-100">
            <div className="pt-1 flex items-center justify-between gap-3">
              <dt className="text-slate-500">Firebase Project</dt>
              <dd className="font-mono text-xs font-medium text-slate-800 truncate">
                {isFirebaseConfigured ? firebaseConfigStatus.projectId : 'Not configured'}
              </dd>
            </div>
            <div className="pt-3 flex items-center justify-between gap-3">
              <dt className="text-slate-500">Firestore Security</dt>
              <dd className="text-xs font-semibold text-emerald-700">
                RBAC &amp; Published-Only Enforced
              </dd>
            </div>
            <div className="pt-3 flex items-center justify-between gap-3">
              <dt className="text-slate-500">Public Teacher Sign-Up</dt>
              <dd className="text-xs font-semibold text-slate-800">Disabled (Admin Only)</dd>
            </div>
            <div className="pt-3 flex items-center justify-between gap-3">
              <dt className="text-slate-500">Student Hub Isolation</dt>
              <dd className="text-xs font-semibold text-slate-800">Active (/learn)</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
