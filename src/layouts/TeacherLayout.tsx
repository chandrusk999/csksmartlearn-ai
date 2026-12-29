import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookCheck,
  BookMarked,
  BookOpen,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Gamepad2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SecurityWatermarkOverlay } from '../components/common/ContentProtectionShield';
import { LanguageSelector } from '../components/LanguageSelector';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { translations, type BilingualText } from '../i18n/translations';
import { formatClassSubjectSummary } from '../utils/teacherScope';

interface NavItem {
  to: string;
  label: BilingualText;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
  schoolAdminOnly?: boolean;
  requiresVerifiedAuth?: boolean;
}

const TEACHER_NAV_ITEMS: NavItem[] = [
  { to: '/teacher/dashboard', label: translations.sidebar.dashboard, icon: LayoutDashboard },
  {
    to: '/teacher/add-student',
    label: { en: 'Add Student & Code', kn: 'ವಿದ್ಯಾರ್ಥಿ & ಕೋಡ್' },
    icon: UserPlus,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/staff',
    label: { en: 'Teachers & Codes', kn: 'ಶಿಕ್ಷಕರು & ಕೋಡ್' },
    icon: UserCheck,
    schoolAdminOnly: true,
  },
  {
    to: '/teacher/academic',
    label: translations.sidebar.academic,
    icon: GraduationCap,
    superAdminOnly: true,
  },
  {
    to: '/teacher/documents',
    label: translations.sidebar.documents,
    icon: FileText,
    superAdminOnly: true,
  },
  {
    to: '/teacher/textbooks',
    label: translations.sidebar.textbooks,
    icon: BookOpen,
    superAdminOnly: true,
  },
  {
    to: '/teacher/lba',
    label: translations.sidebar.lba,
    icon: FileSpreadsheet,
    superAdminOnly: true,
  },
  {
    to: '/teacher/ai-curriculum-studio',
    label: translations.sidebar.aiStudio,
    icon: Sparkles,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/lessons',
    label: translations.sidebar.lessons,
    icon: BookMarked,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/activities',
    label: translations.sidebar.activities,
    icon: Gamepad2,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/assessments',
    label: translations.sidebar.assessments,
    icon: ClipboardCheck,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/question-papers',
    label: { en: 'Question Papers', kn: 'ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳು' },
    icon: FileText,
  },
  {
    to: '/teacher/published',
    label: translations.sidebar.published,
    icon: BookCheck,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/student-progress',
    label: translations.sidebar.students,
    icon: Users,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/reports',
    label: translations.sidebar.reports,
    icon: BarChart3,
    requiresVerifiedAuth: true,
  },
  {
    to: '/teacher/schools',
    label: { en: 'Schools & Plans', kn: 'ಶಾಲೆಗಳು ಮತ್ತು ಯೋಜನೆಗಳು' },
    icon: Building2,
    superAdminOnly: true,
  },
  {
    to: '/teacher/settings',
    label: translations.sidebar.settings,
    icon: Settings,
    superAdminOnly: true,
  },
];

export function TeacherLayout() {
  const {
    profile,
    isSuperAdmin,
    isStaffTeacher,
    isCodeOnlyTeacher,
    logout,
    isDevModeFallback,
  } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNavItems = TEACHER_NAV_ITEMS.filter((item) => {
    if (item.superAdminOnly && !isSuperAdmin) return false;
    if (item.schoolAdminOnly && isStaffTeacher) return false;
    return true;
  });

  const currentNavItem =
    visibleNavItems.find(
      (item) =>
        location.pathname === item.to ||
        location.pathname.startsWith(`${item.to}/`)
    ) ?? visibleNavItems[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const roleLabel =
    profile?.role === 'super_admin'
      ? 'Super Admin'
      : isStaffTeacher
        ? isCodeOnlyTeacher
          ? 'Staff Teacher (Code)'
          : 'Staff Teacher'
        : 'School Admin';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1F3A] text-slate-200">
      {/* Sidebar Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link
          to="/teacher/dashboard"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links (1–13) */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        aria-label="Teacher Studio navigation"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t(item.label)}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Item 14: Logout */}
      <div className="p-3 border-t border-white/10 shrink-0 space-y-2">
        <div className="px-3 py-2 text-xs text-slate-400">
          <p className="font-semibold text-white truncate">
            {profile?.displayName ?? 'Educator'}
          </p>
          <p className="truncate">
            {roleLabel}
          </p>
          {profile?.schoolName && (
            <p className="truncate text-[11px] text-sky-300 mt-0.5">
              {profile.schoolName}
            </p>
          )}
          {profile?.udiseCode && (
            <p className="truncate font-mono text-[10px] text-slate-400 mt-0.5">
              UDISE: {profile.udiseCode}
            </p>
          )}
          {isStaffTeacher && (
            <div className="mt-1.5 rounded-lg bg-white/10 px-2 py-1.5 text-[10px] text-sky-100 space-y-1">
              <p className="font-semibold text-white">Assigned Scope</p>
              {formatClassSubjectSummary(
                profile?.assignedClassSubjectPairs,
                profile?.assignedClassIds,
                profile?.assignedSubjectKeys
              ).map((row) => (
                <p key={row.classId} className="leading-tight">
                  <span className="font-bold text-white">{row.classLabel}:</span>{' '}
                  <span className="text-sky-200">{row.subjectLabels.join(', ')}</span>
                </p>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-200 hover:text-white hover:bg-red-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t(translations.sidebar.logout)}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <SecurityWatermarkOverlay />
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200">
        <div className="fixed inset-y-0 left-0 w-64 z-30">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Open Teacher Studio menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[#053b87] truncate">
                Teacher Studio · {t(currentNavItem.label)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <LanguageSelector compact />
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">Student Hub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        {isDevModeFallback && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 lg:px-8 py-2.5 text-xs text-amber-900">
            Development Preview Mode — Firebase is not configured. Database writes are disabled until Firebase credentials are connected.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
