import type { LanguageMode } from '../types/models';

export interface BilingualText {
  en: string;
  kn: string;
}

export const translations = {
  brand: {
    name: { en: 'SMART LEARN AI', kn: 'ಸ್ಮಾರ್ಟ್ ಲರ್ನ್ AI' },
    tagline: {
      en: 'Teacher Studio & Student Learning Hub',
      kn: 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕಾ ಕೇಂದ್ರ',
    },
  },
  nav: {
    home: { en: 'Home', kn: 'ಮುಖಪುಟ' },
    about: { en: 'About', kn: 'ನಮ್ಮ ಬಗ್ಗೆ' },
    studentLearning: { en: 'Student Learning', kn: 'ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕೆ' },
    teacherLogin: { en: 'Teacher Login', kn: 'ಶಿಕ್ಷಕರ ಲಾಗಿನ್' },
    allClasses: { en: 'All Classes', kn: 'ಎಲ್ಲಾ ತರಗತಿಗಳು' },
    backToHome: { en: 'Back to Home', kn: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ' },
  },
  hero: {
    title: {
      en: 'Smart Learning for Every Child',
      kn: 'ಪ್ರತಿ ಮಗುವಿಗೂ ಸ್ಮಾರ್ಟ್ ಕಲಿಕೆ',
    },
    subtitle: {
      en: 'AI-Powered Digital Learning Platform for Classes 1 to 8.',
      kn: '1 ರಿಂದ 8ನೇ ತರಗತಿಯವರೆಗೆ AI ಆಧಾರಿತ ಡಿಜಿಟಲ್ ಕಲಿಕಾ ವೇದಿಕೆ.',
    },
    teacherCardTitle: {
      en: 'Teacher Studio',
      kn: 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ',
    },
    teacherCardDesc: {
      en: 'Upload textbooks and LBA documents, create AI-powered lessons and manage student learning.',
      kn: 'ಪಠ್ಯಪುಸ್ತಕಗಳು ಮತ್ತು LBA ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, AI ಪಾಠಗಳನ್ನು ರಚಿಸಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳ ಕಲಿಕೆಯನ್ನು ನಿರ್ವಹಿಸಿ.',
    },
    teacherCardBtn: {
      en: 'Teacher Login',
      kn: 'ಶಿಕ್ಷಕರ ಲಾಗಿನ್',
    },
    studentCardTitle: {
      en: 'Student Learning Hub',
      kn: 'ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕಾ ಕೇಂದ್ರ',
    },
    studentCardDesc: {
      en: 'Explore interactive lessons, activities, games and assessments.',
      kn: 'ಸಂವಾದಾತ್ಮಕ ಪಾಠಗಳು, ಚಟುವಟಿಕೆಗಳು, ಆಟಗಳು ಮತ್ತು ಮೌಲ್ಯಮಾಪನಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.',
    },
    studentCardBtn: {
      en: 'Student Login',
      kn: 'ವಿದ್ಯಾರ್ಥಿ ಲಾಗಿನ್',
    },
  },
  about: {
    heading: {
      en: 'Built for Schools, Teachers, and Young Learners',
      kn: 'ಶಾಲೆಗಳು, ಶಿಕ್ಷಕರು ಮತ್ತು ಕಿರಿಯ ವಿದ್ಯಾರ್ಥಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ',
    },
    lead: {
      en: 'SMART LEARN AI separates educator authoring tools from the public student hub, ensuring safe, structured bilingual digital learning for Classes 1 to 8.',
      kn: 'ಸ್ಮಾರ್ಟ್ ಲರ್ನ್ AI ಶಿಕ್ಷಕರ ರಚನಾ ಸಾಧನಗಳನ್ನು ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕಾ ಕೇಂದ್ರದಿಂದ ಪ್ರತ್ಯೇಕಿಸುತ್ತದೆ, 1 ರಿಂದ 8ನೇ ತರಗತಿಯವರೆಗೆ ಸುರಕ್ಷಿತ ದ್ವಿಭಾಷಾ ಕಲಿಕೆಯನ್ನು ಖಚಿತಪಡಿಸುತ್ತದೆ.',
    },
    pillar1Title: {
      en: 'Strict Portal Separation',
      kn: 'ಪ್ರತ್ಯೇಕ ಸುರಕ್ಷಿತ ವೇದಿಕೆಗಳು',
    },
    pillar1Desc: {
      en: 'Teacher Studio is protected by Firebase Authentication and database-level role checks. Draft content never reaches students.',
      kn: 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ Firebase ದೃಢೀಕರಣ ಮತ್ತು ಡೇಟಾಬೇಸ್ ನಿಯಮಗಳಿಂದ ರಕ್ಷಿಸಲ್ಪಟ್ಟಿದೆ. ಪ್ರಕಟಿಸದ ಪಾಠಗಳು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಕಾಣಿಸುವುದಿಲ್ಲ.',
    },
    pillar2Title: {
      en: 'Kannada, English & Bilingual',
      kn: 'ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಮತ್ತು ದ್ವಿಭಾಷಾ ಬೆಂಬಲ',
    },
    pillar2Desc: {
      en: 'Switch seamlessly between English, Kannada, or side-by-side Kannada + English across every page and classroom subject.',
      kn: 'ಪ್ರತಿ ಪುಟ ಮತ್ತು ವಿಷಯದಲ್ಲಿ ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಅಥವಾ ಕನ್ನಡ + ಇಂಗ್ಲಿಷ್ ನಡುವೆ ಸುಲಭವಾಗಿ ಬದಲಾಯಿಸಿ.',
    },
    pillar3Title: {
      en: 'Structured Academic Foundation',
      kn: 'ವ್ಯವಸ್ಥಿತ ಶೈಕ್ಷಣಿಕ ತಳಹದಿ',
    },
    pillar3Desc: {
      en: 'Designed around Classes 1 to 8, configurable subjects, textbooks, LBA documents, units, lessons, activities, and progress tracking.',
      kn: '1 ರಿಂದ 8ನೇ ತರಗತಿಗಳು, ವಿಷಯಗಳು, ಪಠ್ಯಪುಸ್ತಕಗಳು, LBA ದಾಖಲೆಗಳು, ಘಟಕಗಳು, ಪಾಠಗಳು ಮತ್ತು ಪ್ರಗತಿ ವರದಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.',
    },
  },
  login: {
    title: { en: 'Teacher Studio Login', kn: 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋ ಲಾಗಿನ್' },
    subtitle: {
      en: 'Authorised educators and school administrators only.',
      kn: 'ಅಧಿಕೃತ ಶಿಕ್ಷಕರು ಮತ್ತು ಶಾಲಾ ಆಡಳಿತಗಾರರಿಗೆ ಮಾತ್ರ.',
    },
    googleBtn: { en: 'Sign in with Google', kn: 'Google ಮೂಲಕ ಲಾಗಿನ್ ಆಗಿ' },
    emailTab: { en: 'Email & Password', kn: 'ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್' },
    googleTab: { en: 'Google Account', kn: 'Google ಖಾತೆ' },
    emailLabel: { en: 'Work Email', kn: 'ಇಮೇಲ್ ವಿಳಾಸ' },
    passwordLabel: { en: 'Password', kn: 'ಪಾಸ್‌ವರ್ಡ್' },
    signInBtn: { en: 'Sign In to Teacher Studio', kn: 'ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋಗೆ ಲಾಗಿನ್ ಆಗಿ' },
    forgotPassword: { en: 'Forgot Password?', kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರುವಿರಾ?' },
    resetTitle: { en: 'Reset Teacher Password', kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ' },
    resetBtn: { en: 'Send Password Reset Email', kn: 'ಮರುಹೊಂದಿಸುವ ಇಮೇಲ್ ಕಳುಹಿಸಿ' },
    backToLogin: { en: 'Back to Login', kn: 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ' },
    restrictedNotice: {
      en: 'Public teacher registration is disabled. Only accounts approved by the administrator can enter Teacher Studio.',
      kn: 'ಸಾರ್ವಜನಿಕ ಶಿಕ್ಷಕರ ನೋಂದಣಿ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ. ಆಡಳಿತಗಾರರು ಅನುಮೋದಿಸಿದ ಖಾತೆಗಳಿಗೆ ಮಾತ್ರ ಪ್ರವೇಶವಿದೆ.',
    },
  },
  dashboard: {
    welcome: {
      en: 'Welcome to SMART LEARN AI Teacher Studio',
      kn: 'ಸ್ಮಾರ್ಟ್ ಲರ್ನ್ AI ಶಿಕ್ಷಕರ ಸ್ಟುಡಿಯೋಗೆ ಸ್ವಾಗತ',
    },
    subtitle: {
      en: 'Manage your school classes, subjects, curriculum materials, and published student lessons from one secure workspace.',
      kn: 'ನಿಮ್ಮ ಶಾಲೆಯ ತರಗತಿಗಳು, ವಿಷಯಗಳು, ಪಠ್ಯ ಸಾಮಗ್ರಿಗಳು ಮತ್ತು ಪ್ರಕಟಿತ ಪಾಠಗಳನ್ನು ಒಂದೇ ಸುರಕ್ಷಿತ ವೇದಿಕೆಯಿಂದ ನಿರ್ವಹಿಸಿ.',
    },
    cards: {
      totalClasses: { en: 'Total Classes', kn: 'ಒಟ್ಟು ತರಗತಿಗಳು' },
      totalSubjects: { en: 'Total Subjects', kn: 'ಒಟ್ಟು ವಿಷಯಗಳು' },
      totalTextbooks: { en: 'Total Textbooks', kn: 'ಒಟ್ಟು ಪಠ್ಯಪುಸ್ತಕಗಳು' },
      totalUnits: { en: 'Total Units', kn: 'ಒಟ್ಟು ಘಟಕಗಳು' },
      publishedLessons: { en: 'Published Lessons', kn: 'ಪ್ರಕಟಿತ ಪಾಠಗಳು' },
      draftLessons: { en: 'Draft Lessons', kn: 'ಕರಡು ಪಾಠಗಳು' },
      totalStudents: { en: 'Total Students', kn: 'ಒಟ್ಟು ವಿದ್ಯಾರ್ಥಿಗಳು' },
    },
  },
  sidebar: {
    dashboard: { en: 'Dashboard', kn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್' },
    academic: { en: 'Academic Management', kn: 'ಶೈಕ್ಷಣಿಕ ನಿರ್ವಹಣೆ' },
    documents: { en: 'PDF Library', kn: 'PDF ಗ್ರಂಥಾಲಯ' },
    textbooks: { en: 'Textbook Manager', kn: 'ಪಠ್ಯಪುಸ್ತಕ ನಿರ್ವಹಣೆ' },
    lba: { en: 'LBA Manager', kn: 'LBA ನಿರ್ವಹಣೆ' },
    aiStudio: { en: 'AI Lesson Studio', kn: 'AI ಪಾಠ ಸ್ಟುಡಿಯೋ' },
    lessons: { en: 'Units & Lessons', kn: 'ಘಟಕ & ಪಾಠಗಳು' },
    activities: { en: 'Games Overview', kn: 'ಆಟಗಳ ಪಟ್ಟಿ' },
    assessments: { en: 'LBA & Grading', kn: 'LBA & ಮೌಲ್ಯಮಾಪನ' },
    published: { en: 'Published Lessons', kn: 'ಪ್ರಕಟಿತ ಪಾಠಗಳು' },
    students: { en: 'Student Progress', kn: 'ವಿದ್ಯಾರ್ಥಿ ಪ್ರಗತಿ' },
    reports: { en: 'Reports', kn: 'ವರದಿಗಳು' },
    settings: { en: 'Settings', kn: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು' },
    logout: { en: 'Logout', kn: 'ಲಾಗ್ ಔಟ್' },
  },
  student: {
    hubTitle: { en: 'Student Learning Hub', kn: 'ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕಾ ಕೇಂದ್ರ' },
    welcomeHeading: {
      en: 'Welcome, Young Explorer!',
      kn: 'ಸ್ವಾಗತ, ಪುಟ್ಟ ಕಲಿಕಾರ್ಥಿ!',
    },
    welcomeSub: {
      en: 'Choose your class below to open your subjects, lessons, activities, and fun assessments.',
      kn: 'ನಿಮ್ಮ ವಿಷಯಗಳು, ಪಾಠಗಳು, ಚಟುವಟಿಕೆಗಳು ಮತ್ತು ಮೌಲ್ಯಮಾಪನಗಳನ್ನು ತೆರೆಯಲು ನಿಮ್ಮ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    },
    selectClass: {
      en: 'Select Your Class',
      kn: 'ನಿಮ್ಮ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    },
    openClass: {
      en: 'Open Class',
      kn: 'ತರಗತಿ ತೆರೆಯಿರಿ',
    },
    chooseSubject: {
      en: 'Select a Subject',
      kn: 'ವಿಷಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    },
    publishedLessonsHeading: {
      en: 'Published Lessons',
      kn: 'ಪ್ರಕಟಿತ ಪಾಠಗಳು',
    },
    noSubjectsTitle: {
      en: 'Subjects are being prepared for this class',
      kn: 'ಈ ತರಗತಿಯ ವಿಷಯಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ',
    },
    noSubjectsDesc: {
      en: 'Subjects appear here automatically once configured by your school in SMART LEARN AI.',
      kn: 'ನಿಮ್ಮ ಶಾಲೆಯ ಶಿಕ್ಷಕರು ವಿಷಯಗಳನ್ನು ಸೇರಿಸಿದ ತಕ್ಷಣ ಅವು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    },
    noLessonsTitle: {
      en: 'No published lessons yet',
      kn: 'ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಕಟಿತ ಪಾಠಗಳಿಲ್ಲ',
    },
    noLessonsDesc: {
      en: 'Only teacher-approved published lessons appear in the Student Learning Hub. Check back soon!',
      kn: 'ಶಿಕ್ಷಕರು ಪ್ರಕಟಿಸಿದ ಪಾಠಗಳು ಮಾತ್ರ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. ಶೀಘ್ರದಲ್ಲೇ ಮತ್ತೆ ಭೇಟಿ ನೀಡಿ!',
    },
  },
} as const;

export function formatBilingual(
  text: BilingualText,
  lang: LanguageMode,
  separator = ' / '
): string {
  if (lang === 'en') return text.en;
  if (lang === 'kn') return text.kn;
  return `${text.kn}${separator}${text.en}`;
}

export function formatCustomBilingual(
  en: string,
  kn: string | undefined,
  lang: LanguageMode,
  separator = ' · '
): string {
  const safeEn = (en || '').trim();
  const safeKn = kn?.trim() || safeEn;
  if (lang === 'en') return safeEn || en;
  if (lang === 'kn') return safeKn;
  const norm = (v: string) =>
    v.trim().toLowerCase().replace(/[.,!?;:'"()\-–—।]/g, '').replace(/\s+/g, ' ');
  if (!safeKn || norm(safeKn) === norm(safeEn)) return safeEn || safeKn;
  return `${safeKn}${separator}${safeEn}`;
}
