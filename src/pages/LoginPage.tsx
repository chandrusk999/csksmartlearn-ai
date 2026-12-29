import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { firebaseConfigStatus, isFirebaseConfigured } from '../firebase/config';
import { translations } from '../i18n/translations';

type AuthView = 'login' | 'forgot';
type LoginMethod = 'google' | 'email' | 'teacher_code';

export function LoginPage() {
  const { t, language } = useLanguage();
  const isKn = language === 'kn';
  const {
    isAuthorizedTeacher,
    authReady,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    signInWithTeacherCode,
    sendPasswordReset,
    isDevModeFallback,
    enterDevPreviewSession,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath =
    (location.state as { from?: string } | null)?.from || '/teacher/dashboard';

  const [view, setView] = useState<AuthView>('login');
  const [method, setMethod] = useState<LoginMethod>('google');
  const [udiseCode, setUdiseCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teacherCode, setTeacherCode] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && isAuthorizedTeacher) {
      navigate(redirectPath, { replace: true });
    }
  }, [authReady, isAuthorizedTeacher, navigate, redirectPath]);

  const handleGoogleLogin = async () => {
    clearAuthError();
    setSubmitting(true);
    try {
      const ok = await signInWithGoogle(udiseCode);
      if (ok) {
        navigate(redirectPath, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    try {
      const ok = await signInWithEmail(email, password, udiseCode);
      if (ok) {
        navigate(redirectPath, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleTeacherCodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    if (!teacherCode.trim()) return;
    setSubmitting(true);
    try {
      const ok = await signInWithTeacherCode(teacherCode);
      if (ok) {
        navigate(redirectPath, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);
    if (!resetEmail.trim()) return;
    setSubmitting(true);
    try {
      await sendPasswordReset(resetEmail);
      setResetMessage(
        'If an authorised educator account exists for this email, a password reset link has been sent.'
      );
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'Unable to send password reset email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Minimal Header */}
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="rounded-lg focus-visible:outline-2 focus-visible:outline-blue-600">
            <BrandLogo size="sm" />
          </Link>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t(translations.nav.backToHome)}</span>
            </Link>
            <LanguageSelector compact />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          {/* Left Navy Security Context Panel */}
          <div className="lg:col-span-5 bg-[#0B1F3A] text-white p-8 sm:p-10 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/25 text-sky-300 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>

              <div className="space-y-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  {t(translations.login.title)}
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t(translations.login.subtitle)}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10 text-sm text-slate-300">
                <p className="leading-relaxed">
                  {t(translations.login.restrictedNotice)}
                </p>
                <div className="pt-2 space-y-1.5 text-xs text-sky-200/90">
                  <p>Role-Based Access Control · Super Admin &amp; Teacher</p>
                  <p>Student accounts are strictly separated from Teacher Studio.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-400 space-y-1">
              <p className="font-medium text-slate-300">
                {isFirebaseConfigured
                  ? `Firebase Auth Connected · ${firebaseConfigStatus.projectId}`
                  : 'Firebase Not Configured · Development Mode'}
              </p>
              <p>
                Looking for lessons?{' '}
                <Link to="/learn" className="text-sky-300 hover:text-white underline">
                  Open Student Learning Hub
                </Link>
              </p>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
            {view === 'login' ? (
              <div className="space-y-6">
                {/* Method Switcher */}
                <div
                  className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 border border-slate-200/80 gap-1"
                  role="tablist"
                  aria-label="Sign-in method"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === 'google'}
                    onClick={() => {
                      setMethod('google');
                      clearAuthError();
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      method === 'google'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {t(translations.login.googleTab)}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === 'email'}
                    onClick={() => {
                      setMethod('email');
                      clearAuthError();
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      method === 'email'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {t(translations.login.emailTab)}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === 'teacher_code'}
                    onClick={() => {
                      setMethod('teacher_code');
                      clearAuthError();
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      method === 'teacher_code'
                        ? 'bg-white text-[#0B1F3A] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {isKn ? 'ಶಿಕ್ಷಕ ಕೋಡ್' : 'Teacher Code'}
                  </button>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{authError}</p>
                  </div>
                )}

                {method === 'google' ? (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                        {isKn ? 'ಶಿಕ್ಷಕ ಲಾಗಿನ್ (UDISE ಕೋಡ್ + Gmail)' : 'Authorised Educator Sign-In'}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {isKn
                          ? 'ಸೂಪರ್ ಅಡ್ಮಿನ್ ಅನುಮತಿ ನೀಡಿದ ನಿಮ್ಮ ಶಾಲೆಯ UDISE ಕೋಡ್ ನಮೂದಿಸಿ, ನಂತರ ನಿಮ್ಮ ಅನುಮತಿಸಿದ Gmail ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ.'
                          : 'Enter your approved School UDISE Code and sign in with your permitted Google account to access Teacher Studio & Student Hub.'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 space-y-2">
                      <label
                        htmlFor="teacher-udise-google"
                        className="block text-xs font-extrabold uppercase tracking-wide text-[#0B1F3A]"
                      >
                        {isKn ? 'ಶಾಲೆಯ UDISE ಕೋಡ್' : 'School UDISE Code'}
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-blue-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="teacher-udise-google"
                          type="text"
                          value={udiseCode}
                          onChange={(e) => setUdiseCode(e.target.value.toUpperCase())}
                          placeholder="e.g. 29150101201"
                          autoComplete="off"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-blue-300 bg-white font-mono text-base font-bold tracking-wider text-[#0B1F3A] uppercase focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-slate-600">
                        {isKn
                          ? 'ಶಿಕ್ಷಕರಿಗೆ ಕಡ್ಡಾಯ: ನಿಮ್ಮ ಶಾಲೆಯ UDISE ಕೋಡ್ ಹಾಕಿ. (ಸೂಪರ್ ಅಡ್ಮಿನ್ ನೇರವಾಗಿ ಲಾಗಿನ್ ಆಗಬಹುದು.)'
                          : 'Required for school teachers. Super Admin can sign in directly.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={submitting || !isFirebaseConfigured}
                      onClick={handleGoogleLogin}
                      className="w-full inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.48-1.74 4.35-5.27 4.35-3.17 0-5.76-2.63-5.76-5.88s2.59-5.88 5.76-5.88c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.78 4.14 14.68 3.2 12.17 3.2 7.21 3.2 3.2 7.21 3.2 12.17s4.01 8.97 8.97 8.97c5.18 0 8.62-3.64 8.62-8.77 0-.59-.06-1.04-.14-1.27z"
                          />
                        </svg>
                      )}
                      <span>{t(translations.login.googleBtn)}</span>
                    </button>

                    <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
                      <span>Verified Firebase Authentication</span>
                      <button
                        type="button"
                        onClick={() => {
                          setView('forgot');
                          clearAuthError();
                        }}
                        className="font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        {t(translations.login.forgotPassword)}
                      </button>
                    </div>
                  </div>
                ) : method === 'email' ? (
                  <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div>
                      <label
                        htmlFor="teacher-udise-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {isKn ? 'ಶಾಲೆಯ UDISE ಕೋಡ್' : 'School UDISE Code'}
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="teacher-udise-email"
                          type="text"
                          value={udiseCode}
                          onChange={(e) => setUdiseCode(e.target.value.toUpperCase())}
                          placeholder="e.g. 29150101201"
                          autoComplete="off"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 font-mono text-sm font-bold tracking-wider text-slate-900 uppercase focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Required for school teachers. Super Admin can sign in directly.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="teacher-email"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t(translations.login.emailLabel)}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="teacher-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="teacher@school.edu"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="teacher-password"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          {t(translations.login.passwordLabel)}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setView('forgot');
                            setResetEmail(email);
                            clearAuthError();
                          }}
                          className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                        >
                          {t(translations.login.forgotPassword)}
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="teacher-password"
                          type="password"
                          required
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !isFirebaseConfigured}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{t(translations.login.signInBtn)}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleTeacherCodeLogin} className="space-y-5">
                    <div className="space-y-2">
                      <h2 className="font-display text-xl font-bold text-[#0B1F3A] flex items-center gap-2">
                        <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                        <span>
                          {isKn
                            ? 'ಶಿಕ್ಷಕರ ಕೋಡ್ ಮೂಲಕ ಲಾಗಿನ್'
                            : 'Staff Teacher Sign-In (Access Code)'}
                        </span>
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {isKn
                          ? 'ನಿಮ್ಮ ಶಾಲೆಯ ಅಡ್ಮಿನ್ / ಮುಖ್ಯ ಶಿಕ್ಷಕರು ನೀಡಿರುವ ಶಿಕ್ಷಕ ಕೋಡ್ (TR-XXXX-XXXX-XXXX) ನಮೂದಿಸಿ. ನಿಮಗೆ ನಿಗದಿಪಡಿಸಿದ ತರಗತಿ ಮತ್ತು ವಿಷಯಗಳು ಮಾತ್ರ ತೆರೆಯುತ್ತವೆ.'
                          : 'Enter the Teacher Access Code (TR-XXXX-XXXX-XXXX) issued by your School Admin. Only the classes and subjects assigned to you will be enabled.'}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2">
                      <label
                        htmlFor="staff-teacher-code"
                        className="block text-xs font-extrabold uppercase tracking-wide text-[#0B1F3A]"
                      >
                        {isKn ? 'ಶಿಕ್ಷಕರ ಪ್ರವೇಶ ಕೋಡ್' : 'Teacher Access Code'}
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-indigo-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="staff-teacher-code"
                          type="text"
                          required
                          autoComplete="off"
                          value={teacherCode}
                          onChange={(e) => setTeacherCode(e.target.value.toUpperCase())}
                          placeholder="TR-XXXX-XXXX-XXXX"
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-indigo-300 bg-white font-mono text-base font-bold tracking-wider text-[#0B1F3A] uppercase focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-slate-600">
                        {isKn
                          ? 'ನಿಮ್ಮ HM ಶಾಲಾ Gmail & ಪಾಸ್‌ವರ್ಡ್ ನೀಡಿದ್ದರೆ ಮೇಲಿನ Google ಅಥವಾ Email ಟ್ಯಾಬ್ ಬಳಸಿ.'
                          : 'For full Student Roster & Certificates access, use the Gmail/Email tab with your HM-approved school account.'}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !isFirebaseConfigured}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>
                        {isKn ? 'ಕೋಡ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪ್ರವೇಶಿಸಿ' : 'Verify Code & Enter Studio'}
                      </span>
                    </button>
                  </form>
                )}

                {/* Clearly Labelled Development Fallback — Shown ONLY if Firebase is not configured */}
                {isDevModeFallback && (
                  <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
                    <p className="text-xs font-semibold text-amber-900">
                      Development Mode Active — Firebase Not Configured
                    </p>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      No Firebase credentials were detected. Preview Teacher Studio locally without database persistence. Data will not be saved to Firebase until credentials are configured.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          enterDevPreviewSession('super_admin');
                          navigate('/teacher/dashboard');
                        }}
                        className="px-4 py-2 rounded-lg bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors cursor-pointer"
                      >
                        Enter Dev Preview (Super Admin)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Forgot Password View */
              <form onSubmit={handlePasswordReset} className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setView('login');
                    setResetError(null);
                    setResetMessage(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t(translations.login.backToLogin)}</span>
                </button>

                <div className="space-y-1.5">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-3">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
                    {t(translations.login.resetTitle)}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Enter your registered educator email address to receive a password reset email from Firebase Authentication.
                  </p>
                </div>

                {resetMessage && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p>{resetMessage}</p>
                  </div>
                )}

                {resetError && (
                  <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p>{resetError}</p>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {t(translations.login.emailLabel)}
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="teacher@school.edu"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !isFirebaseConfigured}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{t(translations.login.resetBtn)}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
