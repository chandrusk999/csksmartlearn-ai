import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Class1WritingPracticePanel } from '../../components/student/Class1WritingPracticePanel';
import { StudentClassLockNotice } from '../../components/student/StudentClassLockNotice';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { getStudentClassAccessStatus } from '../../utils/studentAccess';

export function StudentClass1WritingPage() {
  const { language } = useLanguage();
  const { isAuthorizedTeacher } = useAuth();
  const { student } = useStudentIdentity();
  const isKannada = language === 'kn';
  const accessStatus = isAuthorizedTeacher
    ? 'active'
    : getStudentClassAccessStatus(student, 'class-1');

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-bold">
        <Link to="/learn/class-1" className="inline-flex items-center gap-1.5 text-[#0B3C7D] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          <span>{isKannada ? '೧ನೇ ತರಗತಿಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Class 1'}</span>
        </Link>
        <span className="text-[#5B6B85]">/</span>
        <span className="text-[#1D2B45]">
          {isKannada ? 'ಬರವಣಿಗೆ ಅಭ್ಯಾಸ' : 'Writing Practice / ಬರವಣಿಗೆ ಅಭ್ಯಾಸ'}
        </span>
      </nav>

      {accessStatus !== 'active' ? (
        <StudentClassLockNotice
          status={accessStatus}
          targetClassName={isKannada ? 'ತರಗತಿ 1' : 'Class 1'}
        />
      ) : (
        <Class1WritingPracticePanel isKannada={isKannada} />
      )}
    </div>
  );
}
