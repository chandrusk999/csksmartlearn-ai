import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, KeyRound, Lock, PauseCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { formatDateDisplay } from '../../utils/schoolSubscription';
import type { StudentClassAccessStatus } from '../../utils/studentAccess';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';

export type LockNoticeStatus =
  | Exclude<StudentClassAccessStatus, 'active'>
  | 'school_disabled'
  | 'school_revoked'
  | 'school_expired';

interface StudentClassLockNoticeProps {
  status: LockNoticeStatus;
  targetClassName?: string;
}

export function StudentClassLockNotice({
  status,
  targetClassName,
}: StudentClassLockNoticeProps) {
  const { language } = useLanguage();
  const { student, schoolStatus, setEntryModalOpen, signOutStudent } = useStudentIdentity();
  const isKn = language === 'kn';

  const assignedClassLabel = student?.className || student?.classId || '';
  const assignedClassLink = student?.classId ? `/learn/${student.classId}` : '/learn';

  if (status === 'school_disabled' || status === 'school_revoked' || status === 'school_expired') {
    const schoolLabel = schoolStatus?.name || student?.schoolName || (isKn ? 'ನಿಮ್ಮ ಶಾಲೆ' : 'Your school');
    const isExpired = status === 'school_expired';
    const isRevoked = status === 'school_revoked';
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <SchoolDocumentHeader
          variant="compact"
          schoolName={schoolLabel}
          schoolAddress={schoolStatus?.address || student?.schoolAddress}
        />
        <div
          className={`mx-auto grid h-12 w-12 place-items-center rounded-2xl ${
            isExpired || isRevoked ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
          }`}
        >
          <Building2 className="h-6 w-6" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isRevoked
            ? isKn
              ? 'ಶಾಲೆಯ ಅಡ್ಮಿನ್ ಅಧಿಕಾರ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ'
              : 'School Access Revoked by Super Admin'
            : isExpired
              ? isKn
                ? 'ಶಾಲೆಯ ಚಂದಾದಾರಿಕೆ ಅವಧಿ ಮುಗಿದಿದೆ'
                : 'School Subscription Expired'
              : isKn
                ? 'ಶಾಲೆಯ ಪ್ರವೇಶ ನಿಷ್ಕ್ರಿಯಗೊಂಡಿದೆ'
                : 'School Access Disabled'}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isRevoked
            ? isKn
              ? `"${schoolLabel}" ಶಾಲೆಗೆ ನೀಡಿದ ಅಡ್ಮಿನ್ ಅಧಿಕಾರವನ್ನು ಸೂಪರ್ ಅಡ್ಮಿನ್ ರದ್ದುಗೊಳಿಸಿದ್ದಾರೆ. ಆದ್ದರಿಂದ ಈ ಶಾಲೆಯ ವಿದ್ಯಾರ್ಥಿಗಳು, ಶಿಕ್ಷಕರು ಮತ್ತು ಅಡ್ಮಿನ್‌ಗಳಿಗೆ ವೆಬ್ ಪೋರ್ಟಲ್ ಪ್ರವೇಶ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ.`
              : `Admin power for "${schoolLabel}" has been removed by the Super Admin. Access to this web portal is now blocked for all students, staff teachers, and admins of this school.`
            : isExpired
              ? isKn
                ? `"${schoolLabel}" ಶಾಲೆಯ SMART LEARN AI ಯೋಜನೆ ${formatDateDisplay(schoolStatus?.subscriptionEnd)} ರಂದು ಮುಗಿದಿದೆ. ಪಾಠಗಳನ್ನು ಮುಂದುವರಿಸಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರನ್ನು ಅಥವಾ ಆಡಳಿತಾಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.`
                : `The SMART LEARN AI license for "${schoolLabel}" expired on ${formatDateDisplay(schoolStatus?.subscriptionEnd)}. Please ask your school teacher or administrator to renew the school plan to continue learning.`
              : isKn
                ? `"${schoolLabel}" ಶಾಲೆಯ ಪ್ರವೇಶವನ್ನು ಸೂಪರ್ ಅಡ್ಮಿನ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದ್ದಾರೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.`
                : `Access for "${schoolLabel}" has been temporarily disabled by the platform administrator. Please contact your school teacher to reactivate it.`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              signOutStudent();
              setEntryModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            <span>{isKn ? 'ಬೇರೆ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಬಳಸಿ' : 'Switch Student Code'}</span>
          </button>
          <Link
            to="/learn/my-progress"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#0B3C7D] hover:bg-[#F4F9FF]"
          >
            {isKn ? 'ನನ್ನ ಪ್ರಗತಿ ನೋಡಿ' : 'View Past Progress'}
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'requires_login') {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#EEF5FF] text-[#0B3C7D]">
          <KeyRound className="h-7 w-7" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKn
            ? 'ಶಿಕ್ಷಕರು ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್‌ನೊಂದಿಗೆ ಪ್ರವೇಶಿಸಿ'
            : 'Enter Your Teacher-Issued Resume Code'}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isKn
            ? 'ವಿದ್ಯಾರ್ಥಿಗಳು ತಾವೇ ನೋಂದಣಿ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸೃಷ್ಟಿಸಿ ನೀಡಿದ ರೆಸ್ಯೂಮ್ ಕೋಡ್ (SL-XXXX-XXXX-XXXX) ಬಳಸಿ ನಿಮ್ಮ ತರಗತಿಯ ಪಾಠಗಳನ್ನು ತೆರೆಯಿರಿ.'
            : 'Only authorised school teachers can create student profiles. Enter the personal Resume Code (SL-XXXX-XXXX-XXXX) given by your school teacher to open your assigned class.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setEntryModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
          >
            <KeyRound className="h-4 w-4" />
            <span>{isKn ? 'ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಹಾಕಿ' : 'Enter Resume Code'}</span>
          </button>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#0B3C7D] hover:bg-[#F4F9FF]"
          >
            {isKn ? 'ಮುಖಪುಟಕ್ಕೆ' : 'Back to Hub'}
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'graduated') {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-700">
          <GraduationCap className="h-7 w-7" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKn ? 'ತರಗತಿ 8 ಪೂರ್ಣಗೊಂಡಿದೆ (Graduated)' : 'Class 8 Completed — Graduated'}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isKn
            ? 'ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ನಿಮ್ಮನ್ನು ಉತ್ತೀರ್ಣರಾಗಿ ಗುರುತಿಸಿದ್ದಾರೆ. ಹಿಂದಿನ ತರಗತಿಗಳ ಪಾಠಗಳು ಈಗ ನಿಷ್ಕ್ರಿಯಗೊಂಡಿವೆ. ನಿಮ್ಮ ಹಿಂದಿನ ಫಲಿತಾಂಶಗಳನ್ನು ನನ್ನ ಪ್ರಗತಿಯಲ್ಲಿ ನೋಡಬಹುದು.'
            : 'Congratulations! Your school teacher has marked your profile as Graduated. Previous class lessons are now disabled, and you can still review your completed history in My Progress.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/learn/my-progress"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0]"
          >
            <span>{isKn ? 'ನನ್ನ ಪ್ರಗತಿ ನೋಡಿ' : 'View My Progress History'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'left_with_tc') {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-50 text-rose-700">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKn ? 'ವಿದ್ಯಾರ್ಥಿ TC ಯೊಂದಿಗೆ ಶಾಲೆ ಬಿಟ್ಟಿದ್ದಾರೆ' : 'Left School with Transfer Certificate (TC)'}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isKn
            ? 'ಈ ವಿದ್ಯಾರ್ಥಿ TC ಪಡೆದು ಶಾಲೆಯನ್ನು ಬಿಟ್ಟಿರುವುದರಿಂದ ಮುಂದಿನ ತರಗತಿಗಳ ಕಲಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ಹಿಂದಿನ ಅಂಕಗಳು ಮತ್ತು ಪ್ರಮಾಣಪತ್ರಗಳು ನನ್ನ ಪ್ರಗತಿಯಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿವೆ.'
            : 'This student has been marked Left with TC and is no longer enrolled in this school for the next academic year. Past progress and certificates remain safely available in My Progress.'}
        </p>
        {(student?.tcNumber || student?.tcDate) && (
          <p className="inline-block rounded-lg bg-rose-50 border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-800">
            {student.tcNumber ? `TC No: ${student.tcNumber}` : ''}
            {student.tcNumber && student.tcDate ? ' · ' : ''}
            {student.tcDate ? `Date: ${student.tcDate}` : ''}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/learn/my-progress"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0]"
          >
            <span>{isKn ? 'ನನ್ನ ಪ್ರಗತಿ & ಪ್ರಮಾಣಪತ್ರಗಳು' : 'View History & Certificates'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setEntryModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-bold text-[#0B3C7D] hover:bg-[#F4F9FF] cursor-pointer"
          >
            {isKn ? 'ಬೇರೆ ಕೋಡ್ ಬಳಸಿ' : 'Switch Student Code'}
          </button>
        </div>
      </div>
    );
  }

  if (status === 'inactive') {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700">
          <PauseCircle className="h-7 w-7" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಪ್ರೊಫೈಲ್ ವಿರಾಮದಲ್ಲಿದೆ' : 'Student Access Paused'}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isKn
            ? 'ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ಈ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಅನ್ನು ತಾತ್ಕಾಲಿಕವಾಗಿ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದ್ದಾರೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಶಿಕ್ಷಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
            : 'Your school teacher has temporarily paused access for this Resume Code. Please contact your class teacher to reactivate it.'}
        </p>
        <button
          type="button"
          onClick={() => setEntryModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-5 py-2.5 text-sm font-bold text-[#0B3C7D] hover:bg-[#F4F9FF] cursor-pointer"
        >
          {isKn ? 'ಬೇರೆ ಕೋಡ್ ಬಳಸಿ' : 'Switch Student Code'}
        </button>
      </div>
    );
  }

  if (status === 'disabled_promoted') {
    return (
      <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-600">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
          {isKn
            ? `${targetClassName || 'ಈ ತರಗತಿ'} — ಪೂರ್ಣಗೊಂಡು ನಿಷ್ಕ್ರಿಯಗೊಂಡಿದೆ`
            : `${targetClassName || 'This Class'} — Completed & Disabled`}
        </h2>
        <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
          {isKn
            ? `ನೀವು ಈಗ ${assignedClassLabel} ಗೆ ಬಡ್ತಿ ಪಡೆದಿದ್ದೀರಿ. ಹಿಂದಿನ ತರಗತಿ ನಿಷ್ಕ್ರಿಯಗೊಂಡಿದೆ. ನಿಮ್ಮ ಹಿಂದಿನ ಪ್ರಗತಿ ನನ್ನ ಪ್ರಗತಿಯಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿದೆ.`
            : `You have been promoted to ${assignedClassLabel}. Access to your previous class has been disabled. Your old marks and lesson history remain safely saved in My Progress.`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={assignedClassLink}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0]"
          >
            <span>{isKn ? `${assignedClassLabel} ತೆರೆಯಿರಿ` : `Go to ${assignedClassLabel}`}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/learn/my-progress"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#0B3C7D] hover:bg-[#F4F9FF]"
          >
            {isKn ? 'ಹಿಂದಿನ ಇತಿಹಾಸ' : 'Past History'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="sh-card mx-auto max-w-xl p-8 text-center space-y-4">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700">
        <Lock className="h-7 w-7" />
      </div>
      <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
        {isKn ? 'ಈ ತರಗತಿಗೆ ಪ್ರವೇಶ ಲಾಕ್ ಆಗಿದೆ' : 'This Class Is Locked'}
      </h2>
      <p className="text-sm font-semibold text-[#5B6B85] leading-relaxed">
        {isKn
          ? `ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಕೋಡ್ ಕೇವಲ ${assignedClassLabel} ಗೆ ಮಾತ್ರ ಅನುಮತಿಸಲಾಗಿದೆ. ಬೇರೆ ತರಗತಿಗಳನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ.`
          : `Your Resume Code is strictly assigned to ${assignedClassLabel}. You can only learn lessons from your currently assigned class.`}
      </p>
      <Link
        to={assignedClassLink}
        className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0]"
      >
        <span>{isKn ? `${assignedClassLabel} ತೆರೆಯಿರಿ` : `Open ${assignedClassLabel}`}</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
