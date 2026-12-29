import type { LearningOutcomeCategory } from '../data/class1EnglishIndex';
import { SCHOOL_HEADER_DEFAULT } from '../data/class1EnglishIndex';
import { getPictureReadingScenesForLesson } from '../data/pictureReadingScenes';
import type { LessonLearningPackage } from '../types/step4';
import type { ImageFocusCrop } from './tieredUnitTestBuilder';
import {
  recalculateAndValidatePaper,
  toRoman,
  type GeneratedEnglishPaper,
  type GeneratedQuestionGroup,
  type GeneratedSubQuestion,
  type PaperMatchPair,
  type SubQuestionType,
} from './class1EnglishPaperEngine';

export type ExamAssessmentType = 'FA' | 'SA';

export const FA_MARK_OPTIONS = [10, 15, 20, 30] as const;
export const SA_MARK_OPTIONS = [30, 40, 50] as const;

export interface ExamSourceLessonPackage {
  lessonId: string;
  lessonTitle: string;
  unitNumber: number;
  unitTitle: string;
  pkg: LessonLearningPackage;
}

export interface BuildFaSaExamParams {
  examType: ExamAssessmentType;
  targetMarks: number;
  classId: string;
  className: string; // e.g., "1", "2", "Class 1"
  subjectId?: string;
  subjectName: string; // e.g., "ENGLISH", "KANNADA", "MATHEMATICS"
  schoolName?: string;
  schoolAddress?: string;
  examTitle?: string;
  academicYear?: string;
  paperDate?: string;
  durationLabel?: string;
  isKannada?: boolean;
  includePictures?: boolean;
  selectedLessons: ExamSourceLessonPackage[];
  seed?: number;
}

/** Auto-detects lower classes (Pre-primary / LKG / UKG / Nursery / Classes 1–4). */
export function isLowerClassName(className: string): boolean {
  const raw = (className || '').toLowerCase().trim();
  if (!raw) return false;
  if (/\b(pre[- ]?primary|nursery|lkg|ukg|kg|balvatika|kindergarten)\b/.test(raw)) return true;
  if (/[೧೨೩೪]/.test(raw)) return true;
  const m = /(\d+)/.exec(raw);
  if (m) {
    const grade = Number(m[1]);
    return grade >= 1 && grade <= 4;
  }
  return /\b(one|two|three|four|first|second|third|fourth|1st|2nd|3rd|4th)\b/.test(raw);
}

type BucketKey = 'mcq' | 'picture' | 'tf' | 'fill' | 'match' | 'short' | 'long';

interface CandidatePoolItem {
  bucket: BucketKey;
  questionType: SubQuestionType;
  prompt: string;
  options?: string[];
  matchPairs?: PaperMatchPair[];
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
  imageCaption?: string;
  correctAnswer: string;
  sampleAnswer?: string;
  answerExplanation?: string;
  defaultMarks: number;
  learningOutcome: LearningOutcomeCategory;
  lessonKey: string;
  lessonTitle: string;
  unitTitle: string;
  sourcePage: number;
  difficulty: 'Easy' | 'Medium' | 'Difficult';
  linesForAnswer?: number;
  dedupeKey: string;
}

interface SectionPlanSlot {
  bucket: BucketKey;
  count: number;
  marksEach: number;
  instructionEn: string;
  instructionKn: string;
  typeLabelEn: string;
  typeLabelKn: string;
}

export function getSuggestedDuration(marks: number): { minutes: number; label: string } {
  if (marks <= 10) return { minutes: 30, label: '30 Minutes' };
  if (marks <= 15) return { minutes: 40, label: '40 Minutes' };
  if (marks <= 20) return { minutes: 45, label: '45 Minutes' };
  if (marks <= 30) return { minutes: 60, label: '1 Hour' };
  if (marks <= 40) return { minutes: 90, label: '1 Hour 30 Minutes' };
  return { minutes: 120, label: '2 Hours' };
}

function normalizeClassShort(raw: string): string {
  const m = /(\d+)/.exec(raw || '');
  return m ? m[1] : (raw || '1').trim();
}

function cleanKey(s: string): string {
  return (s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, '')
    .slice(0, 80);
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed || 17) >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getBlueprintPlan(
  examType: ExamAssessmentType,
  targetMarks: number,
  includePictures: boolean
): SectionPlanSlot[] {
  const picSlot = (count: number): SectionPlanSlot => ({
    bucket: 'picture',
    count,
    marksEach: 1,
    instructionEn: 'Look at the picture and write its name / answer.',
    instructionKn: 'ಚಿತ್ರವನ್ನು ನೋಡಿ ಅದರ ಹೆಸರು / ಉತ್ತರವನ್ನು ಬರೆಯಿರಿ.',
    typeLabelEn: 'Picture Based',
    typeLabelKn: 'ಚಿತ್ರ ಆಧಾರಿತ',
  });

  if (includePictures) {
    if (examType === 'FA' && targetMarks === 10) {
      return [
        {
          bucket: 'mcq',
          count: 3,
          marksEach: 1,
          instructionEn: 'Choose the correct answer.',
          instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'MCQ',
          typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
        },
        picSlot(3),
        {
          bucket: 'fill',
          count: 2,
          marksEach: 1,
          instructionEn: 'Fill in the blanks with suitable words.',
          instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ಸರಿಯಾದ ಪದಗಳಿಂದ ತುಂಬಿರಿ.',
          typeLabelEn: 'Fill in the Blank',
          typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
        },
        {
          bucket: 'short',
          count: 1,
          marksEach: 2,
          instructionEn: 'Answer the following question in one short sentence.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗೆ ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Short Answer',
          typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
        },
      ];
    }
    if (examType === 'FA' && targetMarks === 15) {
      return [
        {
          bucket: 'mcq',
          count: 4,
          marksEach: 1,
          instructionEn: 'Choose the correct answer.',
          instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'MCQ',
          typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
        },
        picSlot(3),
        {
          bucket: 'tf',
          count: 2,
          marksEach: 1,
          instructionEn: 'Write True or False.',
          instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
          typeLabelEn: 'True / False',
          typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
        },
        {
          bucket: 'fill',
          count: 2,
          marksEach: 1,
          instructionEn: 'Fill in the blanks.',
          instructionKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿರಿ.',
          typeLabelEn: 'Fill in the Blank',
          typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
        },
        {
          bucket: 'short',
          count: 2,
          marksEach: 2,
          instructionEn: 'Answer the following questions in one short sentence.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Short Answer',
          typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
        },
      ];
    }
    if (targetMarks === 20) {
      return [
        {
          bucket: 'mcq',
          count: 4,
          marksEach: 1,
          instructionEn: 'Choose the correct answer.',
          instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'MCQ',
          typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
        },
        picSlot(4),
        {
          bucket: 'tf',
          count: 2,
          marksEach: 1,
          instructionEn: 'Write True or False.',
          instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
          typeLabelEn: 'True / False',
          typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
        },
        {
          bucket: 'fill',
          count: 4,
          marksEach: 1,
          instructionEn: 'Fill in the blanks.',
          instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
          typeLabelEn: 'Fill in the Blank',
          typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
        },
        {
          bucket: 'short',
          count: 3,
          marksEach: 2,
          instructionEn: 'Answer the following questions briefly.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Short Answer',
          typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
        },
      ];
    }
    if (targetMarks === 30) {
      return [
        {
          bucket: 'mcq',
          count: 5,
          marksEach: 1,
          instructionEn: 'Choose the correct answer.',
          instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'MCQ',
          typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
        },
        picSlot(4),
        {
          bucket: 'tf',
          count: 3,
          marksEach: 1,
          instructionEn: 'Write True or False.',
          instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
          typeLabelEn: 'True / False',
          typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
        },
        {
          bucket: 'fill',
          count: 4,
          marksEach: 1,
          instructionEn: 'Fill in the blanks.',
          instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
          typeLabelEn: 'Fill in the Blank',
          typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
        },
        {
          bucket: 'match',
          count: 1,
          marksEach: 4,
          instructionEn: 'Match Column A with Column B.',
          instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'Match',
          typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
        },
        {
          bucket: 'short',
          count: 2,
          marksEach: 2,
          instructionEn: 'Answer the following questions in one or two sentences.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ಅಥವಾ ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Short Answer',
          typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
        },
        {
          bucket: 'long',
          count: 2,
          marksEach: 3,
          instructionEn: 'Answer the following questions neatly.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಎರಡು-ಮೂರು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Descriptive Answer',
          typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
        },
      ];
    }
    if (targetMarks === 40) {
      return [
        {
          bucket: 'mcq',
          count: 6,
          marksEach: 1,
          instructionEn: 'Choose the correct answer.',
          instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'MCQ',
          typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
        },
        picSlot(5),
        {
          bucket: 'tf',
          count: 4,
          marksEach: 1,
          instructionEn: 'Write True or False.',
          instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
          typeLabelEn: 'True / False',
          typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
        },
        {
          bucket: 'fill',
          count: 5,
          marksEach: 1,
          instructionEn: 'Fill in the blanks.',
          instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
          typeLabelEn: 'Fill in the Blank',
          typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
        },
        {
          bucket: 'match',
          count: 1,
          marksEach: 4,
          instructionEn: 'Match Column A with Column B.',
          instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
          typeLabelEn: 'Match',
          typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
        },
        {
          bucket: 'short',
          count: 5,
          marksEach: 2,
          instructionEn: 'Answer the following questions briefly.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Short Answer',
          typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
        },
        {
          bucket: 'long',
          count: 2,
          marksEach: 3,
          instructionEn: 'Answer the following questions neatly.',
          instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ವಿವರವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
          typeLabelEn: 'Descriptive Answer',
          typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
        },
      ];
    }
    // SA 50 marks with picture section
    return [
      {
        bucket: 'mcq',
        count: 8,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      picSlot(6),
      {
        bucket: 'tf',
        count: 4,
        marksEach: 1,
        instructionEn: 'Write True or False.',
        instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
        typeLabelEn: 'True / False',
        typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
      },
      {
        bucket: 'fill',
        count: 6,
        marksEach: 1,
        instructionEn: 'Fill in the blanks.',
        instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'match',
        count: 2,
        marksEach: 4,
        instructionEn: 'Match Column A with Column B.',
        instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'Match',
        typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
      },
      {
        bucket: 'short',
        count: 6,
        marksEach: 2,
        instructionEn: 'Answer the following questions in one or two sentences.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ಅಥವಾ ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
      {
        bucket: 'long',
        count: 2,
        marksEach: 3,
        instructionEn: 'Answer the following questions in detail.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ವಿವರವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Descriptive Answer',
        typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
      },
    ];
  }

  if (examType === 'FA' && targetMarks === 10) {
    return [
      {
        bucket: 'mcq',
        count: 4,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      {
        bucket: 'fill',
        count: 2,
        marksEach: 1,
        instructionEn: 'Fill in the blanks with suitable words.',
        instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ಸರಿಯಾದ ಪದಗಳಿಂದ ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'short',
        count: 2,
        marksEach: 2,
        instructionEn: 'Answer the following questions in one or two sentences.',
        instructionKn: 'ಈ ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ಅಥವಾ ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
    ];
  }
  if (examType === 'FA' && targetMarks === 15) {
    return [
      {
        bucket: 'mcq',
        count: 5,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      {
        bucket: 'tf',
        count: 3,
        marksEach: 1,
        instructionEn: 'Write True or False.',
        instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
        typeLabelEn: 'True / False',
        typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
      },
      {
        bucket: 'fill',
        count: 3,
        marksEach: 1,
        instructionEn: 'Fill in the blanks.',
        instructionKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'short',
        count: 2,
        marksEach: 2,
        instructionEn: 'Answer the following questions in one short sentence.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ವಾಕ್ಯದಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
    ];
  }
  if (targetMarks === 20) {
    return [
      {
        bucket: 'mcq',
        count: 5,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      {
        bucket: 'tf',
        count: 3,
        marksEach: 1,
        instructionEn: 'Write True or False.',
        instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
        typeLabelEn: 'True / False',
        typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
      },
      {
        bucket: 'fill',
        count: 4,
        marksEach: 1,
        instructionEn: 'Fill in the blanks.',
        instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'short',
        count: 4,
        marksEach: 2,
        instructionEn: 'Answer the following questions briefly.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
    ];
  }
  if (targetMarks === 30) {
    return [
      {
        bucket: 'mcq',
        count: 6,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      {
        bucket: 'tf',
        count: 4,
        marksEach: 1,
        instructionEn: 'Write True or False.',
        instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
        typeLabelEn: 'True / False',
        typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
      },
      {
        bucket: 'fill',
        count: 4,
        marksEach: 1,
        instructionEn: 'Fill in the blanks.',
        instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'match',
        count: 1,
        marksEach: 4,
        instructionEn: 'Match Column A with Column B.',
        instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'Match',
        typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
      },
      {
        bucket: 'short',
        count: 3,
        marksEach: 2,
        instructionEn: 'Answer the following questions in one or two sentences.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ಅಥವಾ ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
      {
        bucket: 'long',
        count: 2,
        marksEach: 3,
        instructionEn: 'Answer the following questions in two to three sentences.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಎರಡು-ಮೂರು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Descriptive Answer',
        typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
      },
    ];
  }
  if (targetMarks === 40) {
    return [
      {
        bucket: 'mcq',
        count: 8,
        marksEach: 1,
        instructionEn: 'Choose the correct answer.',
        instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'MCQ',
        typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
      },
      {
        bucket: 'tf',
        count: 4,
        marksEach: 1,
        instructionEn: 'Write True or False.',
        instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
        typeLabelEn: 'True / False',
        typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
      },
      {
        bucket: 'fill',
        count: 6,
        marksEach: 1,
        instructionEn: 'Fill in the blanks.',
        instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
        typeLabelEn: 'Fill in the Blank',
        typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
      },
      {
        bucket: 'match',
        count: 1,
        marksEach: 4,
        instructionEn: 'Match Column A with Column B.',
        instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
        typeLabelEn: 'Match',
        typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
      },
      {
        bucket: 'short',
        count: 6,
        marksEach: 2,
        instructionEn: 'Answer the following questions briefly.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Short Answer',
        typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
      },
      {
        bucket: 'long',
        count: 2,
        marksEach: 3,
        instructionEn: 'Answer the following questions neatly.',
        instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ವಿವರವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
        typeLabelEn: 'Descriptive Answer',
        typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
      },
    ];
  }
  // SA 50 marks
  return [
    {
      bucket: 'mcq',
      count: 10,
      marksEach: 1,
      instructionEn: 'Choose the correct answer.',
      instructionKn: 'ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಆರಿಸಿ ಬರೆಯಿರಿ.',
      typeLabelEn: 'MCQ',
      typeLabelKn: 'ಬಹುಆಯ್ಕೆ',
    },
    {
      bucket: 'tf',
      count: 5,
      marksEach: 1,
      instructionEn: 'Write True or False.',
      instructionKn: 'ಸರಿ ಅಥವಾ ತಪ್ಪು ಎಂದು ಬರೆಯಿರಿ.',
      typeLabelEn: 'True / False',
      typeLabelKn: 'ಸರಿ / ತಪ್ಪು',
    },
    {
      bucket: 'fill',
      count: 5,
      marksEach: 1,
      instructionEn: 'Fill in the blanks.',
      instructionKn: 'ಖಾಲಿ ಸ್ಥಳಗಳನ್ನು ತುಂಬಿರಿ.',
      typeLabelEn: 'Fill in the Blank',
      typeLabelKn: 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ',
    },
    {
      bucket: 'match',
      count: 2,
      marksEach: 4,
      instructionEn: 'Match Column A with Column B.',
      instructionKn: 'ಪಟ್ಟಿ A ಮತ್ತು ಪಟ್ಟಿ B ಯನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.',
      typeLabelEn: 'Match',
      typeLabelKn: 'ಹೊಂದಿಸಿ ಬರೆಯಿರಿ',
    },
    {
      bucket: 'short',
      count: 5,
      marksEach: 2,
      instructionEn: 'Answer the following questions in one or two sentences.',
      instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಒಂದು ಅಥವಾ ಎರಡು ವಾಕ್ಯಗಳಲ್ಲಿ ಉತ್ತರಿಸಿರಿ.',
      typeLabelEn: 'Short Answer',
      typeLabelKn: 'ಸಂಕ್ಷಿಪ್ತ ಉತ್ತರ',
    },
    {
      bucket: 'long',
      count: 4,
      marksEach: 3,
      instructionEn: 'Answer the following questions in detail.',
      instructionKn: 'ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ವಿವರವಾಗಿ ಉತ್ತರಿಸಿರಿ.',
      typeLabelEn: 'Descriptive Answer',
      typeLabelKn: 'ವಿವರಣಾತ್ಮಕ ಉತ್ತರ',
    },
  ];
}

function makeMaskedWord(word: string): { masked: string; answer: string } | null {
  const letters = (word || '').replace(/[^A-Za-z]/g, '');
  if (letters.length < 3 || letters.length > 10) return null;
  const chars = letters.split('');
  const positions = chars.length <= 4 ? [1] : [1, chars.length - 2];
  const masked = chars.map((c, idx) => (positions.includes(idx) ? '_' : c)).join(' ');
  return { masked, answer: letters.toUpperCase() };
}

function harvestCandidatesFromPackages(
  selectedLessons: ExamSourceLessonPackage[],
  isKannada: boolean,
  subjectId?: string
): CandidatePoolItem[] {
  const pool: CandidatePoolItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: CandidatePoolItem) => {
    const promptTrim = (item.prompt || '').trim();
    if (!promptTrim || promptTrim.length < 4) return;
    const key = item.dedupeKey || cleanKey(promptTrim);
    if (!key || seen.has(key)) return;
    seen.add(key);
    pool.push(item);
  };

  for (const entry of selectedLessons) {
    const { pkg, lessonId, lessonTitle, unitTitle } = entry;

    // 0. Curated Picture Reading Hotspots (zoomed single-object focus crops + red highlight ring for crowded scenes)
    const prScenes = getPictureReadingScenesForLesson({
      subjectId: subjectId || pkg.subjectId || (isKannada ? 'kannada' : 'english'),
      titleEn: pkg.titleEn || lessonTitle,
      titleKn: pkg.titleKn,
      lessonId: pkg.lessonId || lessonId,
    });
    const pictureMatchBuffer: PaperMatchPair[] = [];

    for (const sc of prScenes) {
      const hotspotLabels = sc.hotspots
        .map((h) => (isKannada ? h.labelKn || h.labelEn : h.labelEn))
        .filter((s): s is string => Boolean(s && s.trim()));

      for (let hi = 0; hi < sc.hotspots.length; hi++) {
        const h = sc.hotspots[hi];
        let minDx = 100;
        for (const other of sc.hotspots) {
          if (other.id === h.id) continue;
          const dx = Math.abs(other.x - h.x);
          const dy = Math.abs(other.y - h.y);
          if (dy < 30 && dx > 0 && dx < minDx) minDx = dx;
        }
        const isCrowded = sc.hotspots.length >= 4 && minDx <= 22;
        const zoom = isCrowded
          ? Math.min(4.2, Math.max(2.9, Math.round((46 / Math.max(10, minDx)) * 10) / 10))
          : 2.15;
        const focus: ImageFocusCrop = { x: h.x, y: h.y, zoom, showHighlight: isCrowded };
        const answerLabel = isKannada ? h.labelKn || h.labelEn : h.labelEn;
        const explanation = isKannada ? h.sentenceKn || h.sentenceEn : h.sentenceEn;

        // Primary Picture Identification item
        pushUnique({
          bucket: 'picture',
          questionType: 'picture_identify',
          prompt: isKannada
            ? isCrowded
              ? 'ವೃತ್ತಾಕಾರದ ಚಿತ್ರವನ್ನು ನೋಡಿ ಅದರ ಹೆಸರನ್ನು ಬರೆಯಿರಿ:'
              : 'ಚಿತ್ರವನ್ನು ನೋಡಿ ಅದರ ಹೆಸರನ್ನು ಬರೆಯಿರಿ:'
            : isCrowded
              ? 'Look at the circled picture and write its name:'
              : 'Look at the picture and write its name:',
          imageUrl: sc.imageUrl,
          imageFocus: focus,
          imageCaption: `${lessonTitle} — ${answerLabel}`,
          correctAnswer: answerLabel,
          sampleAnswer: explanation ? `${answerLabel}. ${explanation}` : answerLabel,
          answerExplanation: explanation,
          defaultMarks: 1,
          learningOutcome: 'Speaking',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: pkg.sourcePages?.[0] || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `pic-id:${lessonId}:${h.id}`,
        });

        // Picture + MCQ option variant (great for lower-class FA/SA variety!)
        if (hotspotLabels.length >= 4) {
          const distractors = hotspotLabels
            .filter((lbl) => lbl.toLowerCase() !== answerLabel.toLowerCase())
            .slice(0, 3);
          if (distractors.length >= 3) {
            const opts = seededShuffle([answerLabel, ...distractors], hi + 7);
            pushUnique({
              bucket: 'picture',
              questionType: 'mcq',
              prompt: isKannada
                ? isCrowded
                  ? 'ವೃತ್ತಾಕಾರದ ಚಿತ್ರದಲ್ಲಿ ಏನು ಕಾಣಿಸುತ್ತಿದೆ?'
                  : 'ಚಿತ್ರದಲ್ಲಿ ಏನು ಕಾಣಿಸುತ್ತಿದೆ? ಸರಿಯಾದ ಉತ್ತರ ಆರಿಸಿ.'
                : isCrowded
                  ? 'What is shown in the circled picture?'
                  : 'Look at the picture and choose the correct name:',
              options: opts,
              imageUrl: sc.imageUrl,
              imageFocus: focus,
              imageCaption: `${lessonTitle} — ${answerLabel}`,
              correctAnswer: answerLabel,
              answerExplanation: explanation,
              defaultMarks: 1,
              learningOutcome: 'Comprehension',
              lessonKey: lessonId,
              lessonTitle,
              unitTitle,
              sourcePage: pkg.sourcePages?.[0] || 1,
              difficulty: 'Easy',
              linesForAnswer: 1,
              dedupeKey: `pic-mcq:${lessonId}:${h.id}`,
            });
          }
        }

        // Picture + Missing Letters (English single-word labels)
        if (!isKannada) {
          const singleWord = /^[A-Za-z]{3,10}$/.test(answerLabel.trim())
            ? answerLabel.trim()
            : answerLabel.split(/\s+/).find((w) => /^[A-Za-z]{3,10}$/.test(w)) || '';
          const masked = singleWord ? makeMaskedWord(singleWord) : null;
          if (masked) {
            pushUnique({
              bucket: 'picture',
              questionType: 'missing_letters',
              prompt: `Look at the picture and fill in the missing letter(s): ${masked.masked}`,
              imageUrl: sc.imageUrl,
              imageFocus: focus,
              imageCaption: `${lessonTitle} — ${singleWord}`,
              correctAnswer: masked.answer,
              answerExplanation: explanation,
              defaultMarks: 1,
              learningOutcome: 'Phonics',
              lessonKey: lessonId,
              lessonTitle,
              unitTitle,
              sourcePage: pkg.sourcePages?.[0] || 1,
              difficulty: 'Easy',
              linesForAnswer: 1,
              dedupeKey: `pic-ml:${lessonId}:${h.id}`,
            });
          }
        }

        pictureMatchBuffer.push({
          left: answerLabel,
          right: explanation
            ? explanation.length > 42
              ? `${explanation.slice(0, 40).trim()}…`
              : explanation
            : lessonTitle,
          imageUrl: sc.imageUrl,
          imageFocus: focus,
        });
      }
    }

    // Picture Match Table (adds rich visual Match Column A → Column B for lower classes)
    if (pictureMatchBuffer.length >= 4) {
      const pairs = pictureMatchBuffer.slice(0, 4);
      pushUnique({
        bucket: 'match',
        questionType: 'match_pairs',
        prompt: isKannada
          ? `${lessonTitle}: ಚಿತ್ರಗಳನ್ನು ನೋಡಿ ಸರಿಯಾದ ವಾಕ್ಯದೊಂದಿಗೆ ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.`
          : `Look at the pictures and match Column A with Column B (${lessonTitle}).`,
        matchPairs: pairs,
        correctAnswer: pairs.map((p) => `${p.left} → ${p.right}`).join('; '),
        defaultMarks: 4,
        learningOutcome: 'Vocabulary',
        lessonKey: lessonId,
        lessonTitle,
        unitTitle,
        sourcePage: pkg.sourcePages?.[0] || 1,
        difficulty: 'Easy',
        linesForAnswer: 1,
        dedupeKey: `pic-match:${lessonId}`,
      });
    }

    // 0b. Uploaded Textbook Exercise images & Vocabulary images (for any class / subject!)
    for (const ex of pkg.textbookExercises || []) {
      if (!ex.imageUrl) continue;
      const prompt = (ex.originalQuestion || ex.sectionTitle || '').trim();
      if (!prompt) continue;
      pushUnique({
        bucket: 'picture',
        questionType: ex.options?.length ? 'mcq' : 'picture_identify',
        prompt,
        options: ex.options?.length ? ex.options.slice(0, 4) : undefined,
        imageUrl: ex.imageUrl,
        correctAnswer: ex.correctAnswer || ex.options?.[0] || '',
        answerExplanation: ex.explanation,
        defaultMarks: 1,
        learningOutcome: 'Comprehension',
        lessonKey: lessonId,
        lessonTitle,
        unitTitle,
        sourcePage: ex.sourcePage || pkg.sourcePages?.[0] || 1,
        difficulty: 'Easy',
        linesForAnswer: 1,
        dedupeKey: `ex-pic:${lessonId}:${ex.id}`,
      });
    }

    for (const v of pkg.vocabulary || []) {
      if (!v.imageUrl || !v.word) continue;
      pushUnique({
        bucket: 'picture',
        questionType: 'picture_identify',
        prompt: isKannada
          ? 'ಚಿತ್ರವನ್ನು ನೋಡಿ ಸರಿಯಾದ ಪದವನ್ನು ಬರೆಯಿರಿ:'
          : 'Look at the picture and write its name:',
        imageUrl: v.imageUrl,
        correctAnswer: isKannada ? v.word : v.word,
        answerExplanation: isKannada ? v.kannadaMeaning || v.meaning : v.meaning,
        defaultMarks: 1,
        learningOutcome: 'Vocabulary',
        lessonKey: lessonId,
        lessonTitle,
        unitTitle,
        sourcePage: v.sourcePage || pkg.sourcePages?.[0] || 1,
        difficulty: 'Easy',
        linesForAnswer: 1,
        dedupeKey: `vocab-pic:${lessonId}:${v.id}`,
      });
    }

    // 0c. Scene-level uploaded illustrations fallback (useful for Class 2–4 Firestore packages)
    for (const sc of pkg.scenes || []) {
      const imgs = sc.images?.length ? sc.images : sc.image ? [sc.image] : [];
      for (let ii = 0; ii < Math.min(2, imgs.length); ii++) {
        const img = imgs[ii];
        if (!img?.publicUrl) continue;
        pushUnique({
          bucket: 'picture',
          questionType: 'picture_identify',
          prompt: isKannada
            ? 'ಚಿತ್ರವನ್ನು ನೋಡಿ ಅದರ ಬಗ್ಗೆ ಒಂದು ಪದ ಅಥವಾ ವಾಕ್ಯ ಬರೆಯಿರಿ:'
            : 'Look at the picture and write one word or short sentence about it:',
          imageUrl: img.publicUrl,
          imageCaption: img.caption || sc.title,
          correctAnswer: img.caption || sc.title,
          defaultMarks: 1,
          learningOutcome: 'Speaking',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: sc.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `sc-pic:${lessonId}:${sc.id}:${ii}`,
        });
      }
    }

    // 1. Official Unit Test Questions (highest exam quality)
    for (const q of pkg.unitTest?.questions || []) {
      const prompt = isKannada && q.promptKn ? q.promptKn : q.prompt;
      const fmt = (q.questionType || '').toLowerCase();
      if (q.imageUrl && (Number(q.marks) || 1) === 1 && fmt !== 'matching') {
        pushUnique({
          bucket: 'picture',
          questionType: fmt === 'multiple_choice' && q.options?.length ? 'mcq' : 'picture_identify',
          prompt,
          options: q.options,
          imageUrl: q.imageUrl,
          correctAnswer: q.correctAnswer || q.options?.[0] || q.rubricHint || '',
          answerExplanation: q.rubricHint,
          defaultMarks: 1,
          learningOutcome: 'Comprehension',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `ut-pic:${lessonId}:${q.id}`,
        });
      }
      if (fmt === 'multiple_choice' || (q.options && q.options.length >= 3)) {
        pushUnique({
          bucket: 'mcq',
          questionType: 'mcq',
          prompt,
          options: q.options,
          imageUrl: q.imageUrl,
          correctAnswer: q.correctAnswer || q.options?.[0] || '',
          answerExplanation: q.rubricHint,
          defaultMarks: Number(q.marks) || 1,
          learningOutcome: 'Comprehension',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else if (fmt === 'true_false') {
        pushUnique({
          bucket: 'tf',
          questionType: 'true_false',
          prompt,
          options: isKannada ? ['ಸರಿ', 'ತಪ್ಪು'] : ['True', 'False'],
          imageUrl: q.imageUrl,
          correctAnswer: q.correctAnswer || (isKannada ? 'ಸರಿ' : 'True'),
          defaultMarks: 1,
          learningOutcome: 'Comprehension',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else if (fmt === 'fill_in_blanks') {
        pushUnique({
          bucket: 'fill',
          questionType: 'fill_blank',
          prompt,
          imageUrl: q.imageUrl,
          correctAnswer: q.correctAnswer || q.rubricHint || '',
          defaultMarks: 1,
          learningOutcome: 'Vocabulary',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else if (fmt === 'matching' && q.matchPairs && q.matchPairs.length >= 3) {
        pushUnique({
          bucket: 'match',
          questionType: 'match_pairs',
          prompt,
          matchPairs: q.matchPairs.slice(0, 4).map((p) => ({ left: p.left, right: p.right })),
          correctAnswer: q.matchPairs
            .slice(0, 4)
            .map((p) => `${p.left} → ${p.right}`)
            .join('; '),
          defaultMarks: 4,
          learningOutcome: 'Vocabulary',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else {
        const m = Number(q.marks) || 2;
        pushUnique({
          bucket: m >= 3 ? 'long' : 'short',
          questionType: 'short_answer',
          prompt,
          imageUrl: q.imageUrl,
          correctAnswer: q.correctAnswer || q.rubricHint || '',
          sampleAnswer: q.rubricHint,
          defaultMarks: m,
          learningOutcome: 'Writing',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: q.sourcePage || pkg.sourcePages?.[0] || 1,
          difficulty: m >= 3 ? 'Difficult' : 'Medium',
          linesForAnswer: m >= 3 ? 3 : 2,
          dedupeKey: cleanKey(prompt),
        });
      }
    }

    // 2. Scene Questions
    for (const sc of pkg.scenes || []) {
      for (const q of sc.questions || []) {
        const prompt = isKannada && q.promptKn ? q.promptKn : q.prompt;
        const fmt = (q.format || '').toLowerCase();
        if (fmt === 'multiple_choice' && q.options && q.options.length >= 2) {
          pushUnique({
            bucket: 'mcq',
            questionType: 'mcq',
            prompt,
            options: q.options,
            imageUrl: q.imageUrl,
            correctAnswer: q.correctAnswer || q.options[0],
            answerExplanation: q.explanation,
            defaultMarks: 1,
            learningOutcome: 'Comprehension',
            lessonKey: lessonId,
            lessonTitle,
            unitTitle,
            sourcePage: sc.sourcePage || 1,
            difficulty: 'Easy',
            linesForAnswer: 1,
            dedupeKey: cleanKey(prompt),
          });
        } else if (fmt === 'true_false') {
          pushUnique({
            bucket: 'tf',
            questionType: 'true_false',
            prompt,
            options: isKannada ? ['ಸರಿ', 'ತಪ್ಪು'] : ['True', 'False'],
            correctAnswer: q.correctAnswer || (isKannada ? 'ಸರಿ' : 'True'),
            answerExplanation: q.explanation,
            defaultMarks: 1,
            learningOutcome: 'Comprehension',
            lessonKey: lessonId,
            lessonTitle,
            unitTitle,
            sourcePage: sc.sourcePage || 1,
            difficulty: 'Easy',
            linesForAnswer: 1,
            dedupeKey: cleanKey(prompt),
          });
        } else if (fmt === 'fill_in_blanks') {
          pushUnique({
            bucket: 'fill',
            questionType: 'fill_blank',
            prompt,
            correctAnswer: q.correctAnswer || '',
            answerExplanation: q.explanation,
            defaultMarks: 1,
            learningOutcome: 'Vocabulary',
            lessonKey: lessonId,
            lessonTitle,
            unitTitle,
            sourcePage: sc.sourcePage || 1,
            difficulty: 'Easy',
            linesForAnswer: 1,
            dedupeKey: cleanKey(prompt),
          });
        } else if (fmt === 'match_following' && q.matchPairs && q.matchPairs.length >= 3) {
          pushUnique({
            bucket: 'match',
            questionType: 'match_pairs',
            prompt,
            matchPairs: q.matchPairs.slice(0, 4).map((p) => ({ left: p.left, right: p.right })),
            correctAnswer: q.matchPairs
              .slice(0, 4)
              .map((p) => `${p.left} → ${p.right}`)
              .join('; '),
            defaultMarks: 4,
            learningOutcome: 'Vocabulary',
            lessonKey: lessonId,
            lessonTitle,
            unitTitle,
            sourcePage: sc.sourcePage || 1,
            difficulty: 'Medium',
            linesForAnswer: 1,
            dedupeKey: cleanKey(prompt),
          });
        } else {
          pushUnique({
            bucket: 'short',
            questionType: 'short_answer',
            prompt,
            imageUrl: q.imageUrl,
            correctAnswer: q.correctAnswer || q.explanation || '',
            defaultMarks: 2,
            learningOutcome: 'Writing',
            lessonKey: lessonId,
            lessonTitle,
            unitTitle,
            sourcePage: sc.sourcePage || 1,
            difficulty: 'Medium',
            linesForAnswer: 2,
            dedupeKey: cleanKey(prompt),
          });
        }
      }
    }

    // 3. LBA Practice Bank items
    for (const lba of pkg.lbaItems || []) {
      const prompt = lba.originalQuestionText || '';
      const t = (lba.interactionType || '').toLowerCase();
      if (t === 'multiple_choice' && lba.options && lba.options.length >= 2) {
        pushUnique({
          bucket: 'mcq',
          questionType: 'mcq',
          prompt,
          options: lba.options,
          imageUrl: lba.imageUrl,
          correctAnswer: lba.verifiedAnswer || lba.options[0],
          answerExplanation: lba.explanation,
          defaultMarks: 1,
          learningOutcome: 'Language Use',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: lba.sourcePage || 1,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else if (t === 'true_false') {
        pushUnique({
          bucket: 'tf',
          questionType: 'true_false',
          prompt,
          options: isKannada ? ['ಸರಿ', 'ತಪ್ಪು'] : ['True', 'False'],
          correctAnswer: lba.verifiedAnswer || (isKannada ? 'ಸರಿ' : 'True'),
          defaultMarks: 1,
          learningOutcome: 'Comprehension',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: lba.sourcePage || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else if (t === 'fill_in_blanks' || t === 'one_word' || t === 'missing_letters') {
        pushUnique({
          bucket: 'fill',
          questionType: t === 'missing_letters' ? 'missing_letters' : 'fill_blank',
          prompt,
          imageUrl: lba.imageUrl,
          correctAnswer: lba.verifiedAnswer || '',
          defaultMarks: 1,
          learningOutcome: t === 'missing_letters' ? 'Phonics' : 'Vocabulary',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: lba.sourcePage || 1,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: cleanKey(prompt),
        });
      } else {
        pushUnique({
          bucket: t === 'writing' || t === 'reading_comprehension' ? 'long' : 'short',
          questionType: 'short_answer',
          prompt,
          imageUrl: lba.imageUrl,
          correctAnswer: lba.verifiedAnswer || lba.explanation || '',
          defaultMarks: t === 'writing' ? 3 : 2,
          learningOutcome: 'Writing',
          lessonKey: lessonId,
          lessonTitle,
          unitTitle,
          sourcePage: lba.sourcePage || 1,
          difficulty: t === 'writing' ? 'Difficult' : 'Medium',
          linesForAnswer: t === 'writing' ? 3 : 2,
          dedupeKey: cleanKey(prompt),
        });
      }
    }

    // 4. Vocabulary fallback pool (meanings / fill / synthetic match table)
    const validVocab = (pkg.vocabulary || []).filter((v) => v.word && v.meaning);
    for (const v of validVocab.slice(0, 6)) {
      const prompt = isKannada
        ? `"${v.word}" ಪದದ ಅರ್ಥವನ್ನು ಬರೆಯಿರಿ.`
        : `Write the meaning of "${v.word}".`;
      pushUnique({
        bucket: 'fill',
        questionType: 'word_meaning',
        prompt,
        correctAnswer: isKannada ? v.kannadaMeaning || v.meaning : v.meaning,
        defaultMarks: 1,
        learningOutcome: 'Vocabulary',
        lessonKey: lessonId,
        lessonTitle,
        unitTitle,
        sourcePage: v.sourcePage || 1,
        difficulty: 'Easy',
        linesForAnswer: 1,
        dedupeKey: cleanKey(prompt),
      });
    }
    if (validVocab.length >= 4) {
      const pairs = validVocab.slice(0, 4).map((v) => ({
        left: v.word,
        right: (isKannada ? v.kannadaMeaning || v.meaning : v.meaning).slice(0, 48),
      }));
      const matchPrompt = isKannada
        ? `${lessonTitle}: ಪದಗಳನ್ನು ಅವುಗಳ ಅರ್ಥಗಳೊಂದಿಗೆ ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.`
        : `Match the words with their meanings (${lessonTitle}).`;
      pushUnique({
        bucket: 'match',
        questionType: 'match_pairs',
        prompt: matchPrompt,
        matchPairs: pairs,
        correctAnswer: pairs.map((p) => `${p.left} → ${p.right}`).join('; '),
        defaultMarks: 4,
        learningOutcome: 'Vocabulary',
        lessonKey: lessonId,
        lessonTitle,
        unitTitle,
        sourcePage: pkg.sourcePages?.[0] || 1,
        difficulty: 'Medium',
        linesForAnswer: 1,
        dedupeKey: cleanKey(matchPrompt),
      });
    }
  }

  return pool;
}

function pictureFocusKey(it: CandidatePoolItem): string | null {
  if (!it.imageUrl) return null;
  if (!it.imageFocus) return it.imageUrl;
  return `${it.imageUrl}#${Math.round(it.imageFocus.x)}_${Math.round(it.imageFocus.y)}`;
}

/**
 * Picks items round-robin across selected lessons so every unit/lesson contributes fairly.
 */
function pickRoundRobin(
  items: CandidatePoolItem[],
  needed: number,
  usedKeys: Set<string>,
  usedImageKeys: Set<string>,
  seed: number
): CandidatePoolItem[] {
  if (needed <= 0) return [];
  const shuffled = seededShuffle(items.filter((it) => !usedKeys.has(it.dedupeKey)), seed);
  const byLesson = new Map<string, CandidatePoolItem[]>();
  for (const it of shuffled) {
    const list = byLesson.get(it.lessonKey) || [];
    list.push(it);
    byLesson.set(it.lessonKey, list);
  }
  const lessonQueues = Array.from(byLesson.values());
  const picked: CandidatePoolItem[] = [];
  let round = 0;
  while (picked.length < needed && lessonQueues.some((q) => q.length > round)) {
    for (const q of lessonQueues) {
      if (picked.length >= needed) break;
      if (round < q.length) {
        const cand = q[round];
        const imgK = pictureFocusKey(cand);
        if (!usedKeys.has(cand.dedupeKey) && (!imgK || !usedImageKeys.has(imgK))) {
          usedKeys.add(cand.dedupeKey);
          if (imgK) usedImageKeys.add(imgK);
          picked.push(cand);
        }
      }
    }
    round++;
  }
  return picked;
}

export function buildFaSaExamPaper(params: BuildFaSaExamParams): GeneratedEnglishPaper {
  const {
    examType,
    targetMarks,
    className,
    subjectName,
    selectedLessons,
    seed = Date.now() % 100000,
    isKannada = false,
  } = params;

  const includePictures = params.includePictures ?? isLowerClassName(className);
  const duration = getSuggestedDuration(targetMarks);
  const plan = getBlueprintPlan(examType, targetMarks, includePictures);
  const allCandidates = harvestCandidatesFromPackages(selectedLessons, isKannada, params.subjectId);
  const usedKeys = new Set<string>();
  const usedImageKeys = new Set<string>();

  const buckets: Record<BucketKey, CandidatePoolItem[]> = {
    mcq: allCandidates.filter((c) => c.bucket === 'mcq'),
    picture: includePictures ? allCandidates.filter((c) => c.bucket === 'picture') : [],
    tf: allCandidates.filter((c) => c.bucket === 'tf'),
    fill: allCandidates.filter((c) => c.bucket === 'fill'),
    match: allCandidates.filter((c) => c.bucket === 'match'),
    short: allCandidates.filter((c) => c.bucket === 'short'),
    long: allCandidates.filter((c) => c.bucket === 'long'),
  };

  const groups: GeneratedQuestionGroup[] = [];
  let runningQNo = 1;
  let totalAssignedMarks = 0;

  const fallbackOrderForBucket: Record<BucketKey, BucketKey[]> = {
    mcq: includePictures ? ['mcq', 'tf', 'fill', 'short', 'long'] : ['mcq', 'tf', 'fill', 'short', 'long'],
    picture: ['picture', 'mcq', 'fill', 'tf', 'short'],
    tf: ['tf', 'mcq', 'fill', 'short'],
    fill: includePictures ? ['fill', 'mcq', 'tf', 'short'] : ['fill', 'mcq', 'tf', 'short'],
    match: ['match', 'short', 'mcq', 'fill'],
    short: ['short', 'long', 'fill', 'mcq'],
    long: ['long', 'short', 'mcq', 'fill'],
  };

  plan.forEach((slot, gIdx) => {
    const selectedForSlot: CandidatePoolItem[] = [];
    for (const altBucket of fallbackOrderForBucket[slot.bucket]) {
      const stillNeed = slot.count - selectedForSlot.length;
      if (stillNeed <= 0) break;
      const got = pickRoundRobin(
        buckets[altBucket],
        stillNeed,
        usedKeys,
        usedImageKeys,
        seed + gIdx * 31
      );
      selectedForSlot.push(...got);
    }

    // If a tiny lesson selection still runs short, synthesize clean curriculum-linked fallback prompts
    while (selectedForSlot.length < slot.count) {
      const src = selectedLessons[selectedForSlot.length % Math.max(1, selectedLessons.length)];
      const fallbackIdx = selectedForSlot.length + 1;
      const isMatch = slot.bucket === 'match';
      const prompt = isMatch
        ? isKannada
          ? `${src?.lessonTitle || 'ಪಾಠ'} ದ ಮುಖ್ಯ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ ಬರೆಯಿರಿ.`
          : `Match the key terms from "${src?.lessonTitle || 'Lesson'}".`
        : isKannada
          ? `${src?.lessonTitle || 'ಪಾಠ'} ದ ಆಧಾರದ ಮೇಲೆ ಉತ್ತರಿಸಿ (${fallbackIdx}).`
          : `Based on "${src?.lessonTitle || 'Lesson'}", write a clear answer (${fallbackIdx}).`;
      selectedForSlot.push({
        bucket: slot.bucket,
        questionType: isMatch ? 'match_pairs' : slot.marksEach >= 2 ? 'short_answer' : 'fill_blank',
        prompt,
        matchPairs: isMatch
          ? [
              { left: src?.lessonTitle || 'Lesson', right: src?.unitTitle || 'Unit' },
              { left: isKannada ? 'ಮುಖ್ಯ ಪದ 1' : 'Key Term 1', right: isKannada ? 'ವಿವರಣೆ 1' : 'Concept 1' },
              { left: isKannada ? 'ಮುಖ್ಯ ಪದ 2' : 'Key Term 2', right: isKannada ? 'ವಿವರಣೆ 2' : 'Concept 2' },
              { left: isKannada ? 'ಮುಖ್ಯ ಪದ 3' : 'Key Term 3', right: isKannada ? 'ವಿವರಣೆ 3' : 'Concept 3' },
            ]
          : undefined,
        correctAnswer: isKannada ? 'ಶಿಕ್ಷಕರ ಮೌಲ್ಯಮಾಪನ / ಪಠ್ಯಪುಸ್ತಕದ ಆಧಾರ' : 'Refer textbook / Teacher evaluation',
        defaultMarks: slot.marksEach,
        learningOutcome: 'Writing',
        lessonKey: src?.lessonId || 'lesson',
        lessonTitle: src?.lessonTitle || 'Lesson',
        unitTitle: src?.unitTitle || 'Unit',
        sourcePage: src?.pkg.sourcePages?.[0] || 1,
        difficulty: slot.marksEach >= 3 ? 'Difficult' : slot.marksEach === 2 ? 'Medium' : 'Easy',
        linesForAnswer: slot.marksEach >= 3 ? 3 : slot.marksEach === 2 ? 2 : 1,
        dedupeKey: `synth-${gIdx}-${fallbackIdx}-${Date.now()}`,
      });
    }

    const qItems: GeneratedSubQuestion[] = selectedForSlot.map((cand) => {
      const item: GeneratedSubQuestion = {
        id: `${examType.toLowerCase()}-${targetMarks}-${runningQNo}-${cand.dedupeKey.slice(0, 14)}`,
        questionNumber: runningQNo,
        qNoGroupIndex: gIdx,
        questionType: cand.questionType,
        typeLabel: isKannada ? slot.typeLabelKn : slot.typeLabelEn,
        prompt: cand.prompt,
        options: cand.options,
        matchPairs: cand.matchPairs,
        imageUrl: cand.imageUrl,
        imageFocus: cand.imageFocus,
        imageCaption: cand.imageCaption,
        correctAnswer: cand.correctAnswer,
        sampleAnswer: cand.sampleAnswer,
        answerExplanation: cand.answerExplanation,
        marks: slot.marksEach,
        learningOutcome: cand.learningOutcome,
        lessonKey: cand.lessonKey,
        lessonTitle: cand.lessonTitle,
        unitTitle: cand.unitTitle,
        sourcePage: cand.sourcePage,
        difficulty: cand.difficulty,
        linesForAnswer: cand.linesForAnswer ?? (slot.marksEach >= 3 ? 3 : slot.marksEach === 2 ? 2 : 1),
        dedupeKey: cand.dedupeKey,
      };
      runningQNo++;
      totalAssignedMarks += slot.marksEach;
      return item;
    });

    groups.push({
      romanNumeral: toRoman(gIdx + 1),
      heading: `Q.NO ${toRoman(gIdx + 1)}`,
      instruction: isKannada ? slot.instructionKn : slot.instructionEn,
      totalMarks: slot.count * slot.marksEach,
      items: qItems,
    });
  });

  const uniqueUnitNumbers = Array.from(
    new Set(selectedLessons.map((l) => l.unitNumber).filter((n) => Number.isFinite(n)))
  ).sort((a, b) => a - b);

  const defaultTitle =
    examType === 'FA'
      ? `FORMATIVE ASSESSMENT (FA) — ${targetMarks} MARKS`
      : `SUMMATIVE ASSESSMENT (SA) — ${targetMarks} MARKS`;

  const paper: GeneratedEnglishPaper = {
    id: `${examType.toLowerCase()}-${params.classId}-${targetMarks}m-${Date.now()}`,
    pdfId: `${examType}-${targetMarks}M-${selectedLessons.length}L`,
    schoolName: (params.schoolName || SCHOOL_HEADER_DEFAULT.schoolName).trim() || SCHOOL_HEADER_DEFAULT.schoolName,
    schoolAddress: (params.schoolAddress || '').trim() || undefined,
    className: normalizeClassShort(className),
    subjectName: (subjectName || 'SUBJECT').toUpperCase(),
    academicYear: params.academicYear || '2026–27',
    paperKind: examType === 'FA' ? 'fa_exam' : 'sa_exam',
    title: (params.examTitle || defaultTitle).trim() || defaultTitle,
    subtitle: `${examType === 'FA' ? 'Formative Assessment' : 'Summative Assessment'} · ${targetMarks} Marks`,
    targetMarks,
    totalMarks: totalAssignedMarks,
    durationMinutes: duration.minutes,
    timeLabel: params.durationLabel || duration.label,
    paperDate: params.paperDate || new Date().toISOString().slice(0, 10),
    selectedUnitNumbers: uniqueUnitNumbers.length > 0 ? uniqueUnitNumbers : [1],
    selectedLessonKeys: selectedLessons.map((l) => l.lessonId),
    selectedLessonTitles: selectedLessons.map((l) => l.lessonTitle),
    useAlphaSubLabels: false,
    groups,
    blueprint: [],
    loSummary: [],
    validation: {
      allPassed: true,
      calculatedTotalMarks: totalAssignedMarks,
      targetMarks,
      totalQuestions: runningQNo - 1,
      rules: [],
    },
    createdAtIso: new Date().toISOString(),
  };

  return recalculateAndValidatePaper(paper);
}
