import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { getStudentStatusLabel } from '../../utils/studentAccess';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';

export function StudentEntryModal() {
  const { language } = useLanguage();
  const isKn = language === 'kn';
  const navigate = useNavigate();
  const {
    student,
    schoolStatus,
    entryModalOpen,
    setEntryModalOpen,
    resumeWithCode,
    signOutStudent,
  } = useStudentIdentity();

  const [resumeCodeInput, setResumeCodeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!entryModalOpen) return;
    setError('');
  }, [entryModalOpen]);

  if (!entryModalOpen) return null;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleResume = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!resumeCodeInput.trim()) {
      setError(
        isKn
          ? 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಿಕ್ಷಕರು ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಹಾಕಿ (ಉದಾ: SL-XXXX-XXXX-XXXX).'
          : 'Please enter the Resume Code given by your school teacher (example: SL-XXXX-XXXX-XXXX).'
      );
      return;
    }
    setSubmitting(true);
    try {
      const found = await resumeWithCode(resumeCodeInput.trim());
      if (!found) {
        setError(
          isKn
            ? 'ಈ ರೆಸ್ಯೂಮ್ ಕೋಡ್‌ಗೆ ಯಾವುದೇ ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಅಕ್ಷರಗಳನ್ನು ಸರಿಯಾಗಿ ಪರಿಶೀಲಿಸಿ.'
            : 'No student profile matched that Resume Code. Please check the letters with your teacher and try again.'
        );
        return;
      }
      setResumeCodeInput('');
      setEntryModalOpen(false);
      if (found.status !== 'graduated' && found.status !== 'inactive' && found.classId) {
        navigate(`/learn/${found.classId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
          <div>
            <h2 className="text-base font-bold">
              {isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಲಾಗಿನ್ (ರೆಸ್ಯೂಮ್ ಕೋಡ್)' : 'Student Learning Profile & Resume'}
            </h2>
            <p className="text-xs text-slate-300">
              {isKn
                ? 'ಶಾಲಾ ಶಿಕ್ಷಕರು ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಬಳಸಿ ನಿಮ್ಮ ತರಗತಿಯ ಪಾಠಗಳನ್ನು ತೆರೆಯಿರಿ.'
                : 'Sign in with your school teacher-issued Resume Code.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEntryModalOpen(false)}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {student ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-2.5">
                <p className="text-center text-[11px] font-bold uppercase tracking-wide text-blue-700">
                  {isKn ? 'ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್' : 'Active Student Profile'}
                </p>
                {(schoolStatus?.name || student.schoolName) && (
                  <SchoolDocumentHeader
                    variant="modal"
                    logoSize={70}
                    schoolName={schoolStatus?.name || student.schoolName}
                    schoolAddress={schoolStatus?.address || student.schoolAddress}
                    className="pb-2 border-b border-blue-200/80"
                  />
                )}
                <p className="text-center text-lg font-bold text-slate-900">{student.displayName}</p>
                <p className="text-center text-xs text-slate-600">
                  {student.className || student.classId} · Roll No: {student.rollNumber || '—'} ·
                  Section {student.section || 'A'}
                  {student.academicYearId ? ` · AY ${student.academicYearId}` : ''}
                </p>
                <p className="text-[11px] font-bold text-slate-700">
                  Status: {getStudentStatusLabel(student.status)}
                </p>
                {(student.disabledClassIds?.length || 0) > 0 && (
                  <p className="inline-flex items-center gap-1 rounded-md bg-slate-200/80 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    <Lock className="h-3 w-3" />
                    Previous class(es) disabled: {(student.disabledClassIds || []).join(', ')}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between rounded-lg border border-blue-200 bg-white px-3 py-2">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {isKn ? 'ವೈಯಕ್ತಿಕ ರೆಸ್ಯೂಮ್ ಕೋಡ್' : 'Personal Resume Code'}
                    </p>
                    <p data-allow-copy="true" className="allow-copy font-mono text-sm font-bold tracking-wider text-slate-900">
                      {student.resumeCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode(student.resumeCode)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => signOutStudent()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  {isKn ? 'ಬೇರೆ ವಿದ್ಯಾರ್ಥಿ' : 'Switch Student'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEntryModalOpen(false);
                    if (student.status !== 'graduated' && student.status !== 'inactive' && student.classId) {
                      navigate(`/learn/${student.classId}`);
                    }
                  }}
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer"
                >
                  {isKn ? 'ಕಲಿಕೆ ಮುಂದುವರಿಸಿ' : 'Continue Learning'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-slate-800">
                <ShieldCheck className="h-4 w-4 text-blue-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {isKn
                    ? 'ಸಾರ್ವಜನಿಕ ವಿದ್ಯಾರ್ಥಿ ನೋಂದಣಿಯನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ಮಾತ್ರ ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ಸೃಷ್ಟಿಸಿ ನಿಮ್ಮ ತರಗತಿಯ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ನೀಡುತ್ತಾರೆ.'
                    : 'Only authorised school teachers can create student profiles and issue Resume Codes. Ask your class teacher for your code to access your assigned class.'}
                </p>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleResume} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {isKn ? 'ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಹಾಕಿ' : 'Enter Your Resume Code'}
                  </label>
                  <div className="relative">
                    <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={resumeCodeInput}
                      onChange={(e) => setResumeCodeInput(e.target.value.toUpperCase())}
                      placeholder="SL-XXXX-XXXX-XXXX"
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 font-mono text-base font-bold tracking-wider text-slate-900 uppercase focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? isKn
                      ? 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...'
                      : 'Loading Your Class...'
                    : isKn
                      ? 'ನನ್ನ ತರಗತಿಯನ್ನು ತೆರೆಯಿರಿ'
                      : 'Open My Assigned Class'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
