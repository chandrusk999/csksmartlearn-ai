import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Home,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  SecurityWatermarkOverlay,
  usePortalSecurity,
} from '../components/common/ContentProtectionShield';
import { StudentClassLockNotice } from '../components/student/StudentClassLockNotice';
import { StudentEntryModal } from '../components/student/StudentEntryModal';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useStudentIdentity } from '../context/StudentIdentityContext';
import { translations } from '../i18n/translations';
import { isSchoolAccessBlocked } from '../utils/schoolSubscription';

export function StudentLayout() {
  const { language, setLanguage, t } = useLanguage();
  const isKn = language === 'kn';
  const { isAuthorizedTeacher, authReady } = useAuth();
  const {
    student,
    loading: studentLoading,
    schoolSubscriptionState,
    resumeWithCode,
    setEntryModalOpen,
  } = useStudentIdentity();
  const { config: securityConfig } = usePortalSecurity();
  const location = useLocation();
  const navigate = useNavigate();

  const [gateCode, setGateCode] = useState('');
  const [gateBusy, setGateBusy] = useState(false);
  const [gateError, setGateError] = useState('');

  const isHubRoot = location.pathname === '/learn' || location.pathname === '/learn/';
  const isProgressPage = location.pathname === '/learn/my-progress';
  const kannadaOn = language !== 'en';
  const schoolBlocked =
    !isAuthorizedTeacher &&
    Boolean(student) &&
    isSchoolAccessBlocked(schoolSubscriptionState) &&
    !isProgressPage;

  const requiresStrictPortalGate =
    securityConfig.strictPortalLock &&
    authReady &&
    !studentLoading &&
    !isAuthorizedTeacher &&
    !student;

  const handleGateLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError('');
    if (!gateCode.trim()) {
      setGateError(
        isKn
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಹಾಕಿ.'
          : 'Please enter the Resume Code issued by your school admin or teacher.'
      );
      return;
    }
    setGateBusy(true);
    try {
      const found = await resumeWithCode(gateCode.trim());
      if (!found) {
        setGateError(
          isKn
            ? 'ಈ ಕೋಡ್‌ಗೆ ನೋಂದಾಯಿತ ವಿದ್ಯಾರ್ಥಿ ಕಂಡುಬಂದಿಲ್ಲ. ಕೇವಲ ನೋಂದಾಯಿತ ವಿದ್ಯಾರ್ಥಿಗಳು ಮಾತ್ರ ಪ್ರವೇಶಿಸಬಹುದು.'
            : 'No registered student matched that Resume Code. Only registered students and authorised school admins may join.'
        );
      } else {
        setGateCode('');
        if (found.status !== 'graduated' && found.status !== 'inactive' && found.status !== 'left_with_tc' && found.classId) {
          navigate(`/learn/${found.classId}`, { replace: true });
        }
      }
    } catch (err) {
      setGateError(
        err instanceof Error ? err.message : 'Unable to verify your Resume Code right now.'
      );
    } finally {
      setGateBusy(false);
    }
  };

  const handleToggleKannada = () => {
    setLanguage(kannadaOn ? 'en' : 'kn-en');
  };

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/learn');
    }
  };

  return (
    <div className="student-explorer flex min-h-screen flex-col">
      <SecurityWatermarkOverlay />
      {/* Explorer Deep-Navy Topbar — Strictly Student-Facing, Zero Teacher/Admin Controls */}
      <header className="sticky top-0 z-30 bg-[#0B3C7D] text-white shadow-md">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Tile + Tagline */}
          <Link
            to="/learn"
            className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-[#FFC93C]"
          >
            <span className="sh-display grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-2xl font-extrabold text-[#0B3C7D]">
              S
            </span>
            <div className="leading-tight">
              <span className="sh-display block text-xl font-extrabold tracking-tight text-white">
                SMART LEARN AI
              </span>
              <span className="block text-[11px] font-bold tracking-wide text-white/80">
                Learn • Play • Practice • Achieve
              </span>
            </div>
          </Link>

          {/* Right Action Controls (Who, Back, Home, Progress, ಕನ್ನಡ On/Off) */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Teacher Studio quick return — only shown to verified teachers / Super Admin */}
            {isAuthorizedTeacher && (
              <Link
                to="/teacher/dashboard"
                className="inline-flex items-center gap-1 rounded-[10px] border border-[#FFC93C]/70 bg-[#FFC93C]/15 px-3 py-1.5 text-xs font-bold text-[#FFE599] transition hover:bg-[#FFC93C]/25 focus-visible:outline-2 focus-visible:outline-[#FFC93C]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Teacher Studio</span>
              </Link>
            )}

            {/* Student Identity Button */}
            <button
              type="button"
              onClick={() => setEntryModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#FFC93C] cursor-pointer"
            >
              {student ? (
                <>
                  <UserCheck className="h-3.5 w-3.5 text-[#7BD389]" />
                  <span className="max-w-[120px] truncate">{student.displayName}</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-3.5 w-3.5 text-[#FFC93C]" />
                  <span>Student Login</span>
                </>
              )}
            </button>

            {!isHubRoot && !requiresStrictPortalGate && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 rounded-[10px] border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-[#FFC93C] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}

            {!requiresStrictPortalGate && (
              <>
                <Link
                  to="/learn"
                  className={`inline-flex items-center gap-1 rounded-[10px] border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-[#FFC93C] ${
                    isHubRoot
                      ? 'border-[#FFC93C] bg-[#FFC93C] text-[#0B3C7D]'
                      : 'border-white/30 bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Home</span>
                </Link>

                <Link
                  to="/learn/my-progress"
                  className={`inline-flex items-center gap-1 rounded-[10px] border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-[#FFC93C] ${
                    isProgressPage
                      ? 'border-[#FFC93C] bg-[#FFC93C] text-[#0B3C7D]'
                      : 'border-white/30 bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">My Progress</span>
                </Link>
              </>
            )}

            {/* One-tap Kannada Support Toggle */}
            <button
              type="button"
              onClick={handleToggleKannada}
              aria-pressed={kannadaOn}
              title="Show or hide Kannada explanations across lessons, words, and activities"
              className={`student-kn inline-flex items-center gap-1 rounded-[10px] border px-3 py-1.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-[#FFC93C] cursor-pointer ${
                kannadaOn
                  ? 'border-[#FFC93C] bg-[#FFC93C] text-[#0B3C7D]'
                  : 'border-white/30 bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <span>ಕನ್ನಡ: {kannadaOn ? 'On' : 'Off'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!authReady || studentLoading ? (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center py-20 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#0B3C7D]" />
            <p className="text-sm font-bold text-[#0B3C7D]">
              {isKn ? 'ಪ್ರವೇಶ ಅನುಮತಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...' : 'Verifying authorised portal access...'}
            </p>
          </div>
        ) : requiresStrictPortalGate ? (
          <div className="mx-auto max-w-xl py-6">
            <div className="sh-card overflow-hidden border border-[#D9E6F5] shadow-lg">
              <div className="bg-[#0B3C7D] px-6 py-6 text-white text-center space-y-2">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FFC93C] text-[#0B3C7D] shadow-sm">
                  <Lock className="h-7 w-7" />
                </div>
                <h1 className="sh-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {isKn ? 'ನೋಂದಾಯಿತ ಪ್ರವೇಶ ಮಾತ್ರ' : 'Registered Access Only'}
                </h1>
                <p className="text-xs font-semibold text-sky-100 sm:text-sm">
                  {isKn
                    ? 'ಈ ವೆಬ್ ಪೋರ್ಟಲ್ ಕೇವಲ ನೋಂದಾಯಿತ ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಅನುಮತಿಸಿದ ಶಾಲಾ ಅಡ್ಮಿನ್‌ಗಳಿಗೆ ಮಾತ್ರ ಲಭ್ಯವಿದೆ.'
                    : 'Only registered students and authorised school admins may enter this learning portal.'}
                </p>
              </div>

              <div className="p-6 sm:p-7 space-y-5 bg-white">
                <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs font-semibold text-[#0B3C7D]">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-blue-700" />
                  <p className="leading-relaxed">
                    {isKn
                      ? 'ಪಾಠಗಳು ಮತ್ತು ವಿಷಯಗಳು ನಕಲು/ಕ್ಲೋನ್ ತಡೆಯುವ ಭದ್ರತೆಯೊಂದಿಗೆ ರಕ್ಷಿಸಲ್ಪಟ್ಟಿವೆ. ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಹಾಕಿ.'
                      : 'Public browsing and self-registration are disabled. All lessons and content are protected against unauthorized copying or cloning.'}
                  </p>
                </div>

                {gateError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700"
                  >
                    {gateError}
                  </p>
                )}

                <form onSubmit={handleGateLogin} className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="portal-gate-code"
                      className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]"
                    >
                      {isKn ? 'ವಿದ್ಯಾರ್ಥಿ ರೆಸ್ಯೂಮ್ ಕೋಡ್' : 'Registered Student Resume Code'}
                    </label>
                    <div className="relative">
                      <KeyRound className="h-5 w-5 text-[#5B6B85] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="portal-gate-code"
                        type="text"
                        required
                        autoComplete="off"
                        value={gateCode}
                        onChange={(e) => setGateCode(e.target.value.toUpperCase())}
                        placeholder="SL-XXXX-XXXX-XXXX"
                        className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white pl-11 pr-3.5 py-3 font-mono text-base font-extrabold uppercase tracking-wider text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={gateBusy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#0B3C7D] px-5 py-3.5 text-sm font-extrabold text-white transition hover:bg-[#1B5FB0] disabled:opacity-60 cursor-pointer"
                  >
                    {gateBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      {gateBusy
                        ? isKn
                          ? 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
                          : 'Verifying...'
                        : isKn
                          ? 'ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ'
                          : 'Verify & Enter Student Hub'}
                    </span>
                  </button>
                </form>

                <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs font-semibold text-slate-600">
                  <span>{isKn ? 'ಶಾಲಾ ಅಡ್ಮಿನ್ ಅಥವಾ ಶಿಕ್ಷಕರೇ?' : 'Are you a School Admin / Teacher?'}</span>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 font-extrabold text-[#0B3C7D] hover:underline"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>{isKn ? 'ಶಾಲಾ ಅಡ್ಮಿನ್ ಲಾಗಿನ್ →' : 'School Admin Sign-In →'}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : schoolBlocked ? (
          <StudentClassLockNotice
            status={
              schoolSubscriptionState === 'revoked'
                ? 'school_revoked'
                : schoolSubscriptionState === 'disabled'
                  ? 'school_disabled'
                  : 'school_expired'
            }
          />
        ) : (
          <Outlet />
        )}
      </main>

      <StudentEntryModal />

      {/* Clean Child-Safe Student Footer */}
      <footer className="border-t border-[#D9E6F5] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs font-semibold text-[#5B6B85] sm:flex-row sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#0B3C7D]" />
            <span>
              SMART LEARN AI · {t(translations.student.hubTitle)} · Protected Content
            </span>
          </span>
          <div className="flex items-center gap-5">
            <Link to="/" className="transition-colors hover:text-[#0B3C7D]">
              {t(translations.nav.home)}
            </Link>
            {!requiresStrictPortalGate && (
              <>
                <Link to="/learn" className="transition-colors hover:text-[#0B3C7D]">
                  {t(translations.nav.allClasses)}
                </Link>
                <Link to="/learn/my-progress" className="transition-colors hover:text-[#0B3C7D]">
                  My Progress
                </Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
