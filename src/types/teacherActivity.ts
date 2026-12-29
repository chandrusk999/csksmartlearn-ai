import type { Timestamp } from 'firebase/firestore';

export type TeacherActivityType =
  | 'homework'
  | 'worksheet'
  | 'quiz'
  | 'vocabulary_flashcards'
  | 'grammar_drill'
  | 'reading_comprehension'
  | 'interactive_game'
  | 'creative_activity'
  | 'group_project'
  | 'revision_notes'
  | 'lba_practice';

export type FiveEStageFocus =
  | 'all'
  | 'engage'
  | 'explore'
  | 'explain'
  | 'elaborate'
  | 'evaluate';

export type TeacherActivityDifficulty = 'easy' | 'medium' | 'challenging';

export type TeacherActivityItemType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'oral'
  | 'matching'
  | 'drawing'
  | 'flashcard'
  | 'task';

export interface TeacherActivityItem {
  id: string;
  itemType: TeacherActivityItemType;
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer?: string;
  hint?: string;
}

export interface TeacherActivityRecord {
  id: string;
  schoolId?: string;
  classId: string;
  className?: string;
  subjectId: string;
  subjectName?: string;
  unitId?: string;
  unitTitle?: string;
  lessonId: string;
  lessonTitleEn: string;
  lessonTitleKn?: string;
  sessionNumber: number; // 0 = full lesson, 1..N = specific 5E period/session
  sessionId?: string;
  sessionTitle?: string;
  fiveEStage: FiveEStageFocus;
  activityType: TeacherActivityType;
  title: string;
  titleKn?: string;
  instructions?: string;
  instructionsKn?: string;
  difficulty: TeacherActivityDifficulty;
  assignedDate?: string; // YYYY-MM-DD date homework/project/assignment was given
  dueDate?: string;
  estimatedMinutes: number;
  teacherNote?: string;
  items: TeacherActivityItem[];
  status: 'draft' | 'published';
  createdBy: string;
  createdByName?: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface HomeworkSubmissionRecord {
  id: string; // deterministic: `${studentProfileId}__${activityId}`
  schoolId?: string;
  activityId: string;
  classId: string;
  subjectId: string;
  lessonId: string;
  assignedDate?: string;
  studentProfileId: string;
  studentName: string;
  rollNumber?: string;
  section?: string;
  answers: Record<string, string>;
  completedItemIds: string[];
  studentNote?: string;
  correctCount: number;
  gradableCount: number;
  scorePercent: number;
  status: 'submitted' | 'reviewed';
  submittedAt: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const TEACHER_ACTIVITY_TYPE_OPTIONS: Array<{
  value: TeacherActivityType;
  labelEn: string;
  labelKn: string;
  description: string;
}> = [
  {
    value: 'homework',
    labelEn: 'Daily Homework (Period HW)',
    labelKn: 'ದೈನಂದಿನ ಮನೆಕೆಲಸ (Homework)',
    description: 'Take-home tasks based on today’s taught 5E period.',
  },
  {
    value: 'worksheet',
    labelEn: 'Practice Worksheet',
    labelKn: 'ಅಭ್ಯಾಸ ಹಾಳೆ (Worksheet)',
    description: 'Mix of fill-in-blanks, short answers, and matching practice.',
  },
  {
    value: 'quiz',
    labelEn: 'Quick Quiz / Oral Check',
    labelKn: 'ತ್ವರಿತ ರಸಪ್ರಶ್ನೆ / ಮೌಖಿಕ ಪರೀಕ್ಷೆ',
    description: 'Fast MCQs, True/False, and classroom oral questions.',
  },
  {
    value: 'vocabulary_flashcards',
    labelEn: 'Vocabulary & Flashcards',
    labelKn: 'ಶಬ್ದಕೋಶ & ಫ್ಲ್ಯಾಶ್‌ಕಾರ್ಡ್',
    description: 'New words, meanings, Kannada support, and usage examples.',
  },
  {
    value: 'grammar_drill',
    labelEn: 'Grammar / Concept Drill',
    labelKn: 'ವ್ಯಾಕರಣ / ಪರಿಕಲ್ಪನೆ ಅಭ್ಯಾಸ',
    description: 'Targeted rule-based exercises or math/science drills.',
  },
  {
    value: 'reading_comprehension',
    labelEn: 'Reading & Comprehension',
    labelKn: 'ಓದು ಮತ್ತು ಅರ್ಥಗ್ರಹಣ',
    description: 'Read-aloud lines with comprehension check questions.',
  },
  {
    value: 'interactive_game',
    labelEn: 'Fun Game / Puzzle Activity',
    labelKn: 'ಆಟ ಮತ್ತು ಒಗಟು ಚಟುವಟಿಕೆ',
    description: 'Riddles, matching pairs, missing letters, and playful challenges.',
  },
  {
    value: 'creative_activity',
    labelEn: 'Drawing / Craft / Creative Task',
    labelKn: 'ಚಿತ್ರಕಲೆ / ಸೃಜನಾತ್ಮಕ ಚಟುವಟಿಕೆ',
    description: 'Hands-on drawing, labeling, coloring, or mini poster task.',
  },
  {
    value: 'group_project',
    labelEn: 'Group Discussion / Mini Project',
    labelKn: 'ಗುಂಪು ಚರ್ಚೆ / ಕಿರು ಯೋಜನೆ',
    description: 'Pair-share, family interview, or simple classroom project.',
  },
  {
    value: 'revision_notes',
    labelEn: 'Quick Revision Summary',
    labelKn: 'ತ್ವರಿತ ಪುನರಾವರ್ತನೆ ಟಿಪ್ಪಣಿ',
    description: 'Key takeaways and memory prompts to review before tests.',
  },
  {
    value: 'lba_practice',
    labelEn: 'LBA Practice Set',
    labelKn: 'LBA ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು',
    description: 'Competency-aligned practice questions for this session.',
  },
];

export const FIVE_E_STAGE_OPTIONS: Array<{
  value: FiveEStageFocus;
  labelEn: string;
  labelKn: string;
}> = [
  { value: 'all', labelEn: 'Full Session (All 5E)', labelKn: 'ಪೂರ್ಣ ಅವಧಿ (ಎಲ್ಲಾ 5E)' },
  { value: 'engage', labelEn: '1. Engage (Warm-Up)', labelKn: '1. Engage (ಆರಂಭ)' },
  { value: 'explore', labelEn: '2. Explore (Discover)', labelKn: '2. Explore (ಅನ್ವೇಷಣೆ)' },
  { value: 'explain', labelEn: '3. Explain (Concept)', labelKn: '3. Explain (ವಿವರಣೆ)' },
  { value: 'elaborate', labelEn: '4. Elaborate (Apply)', labelKn: '4. Elaborate (ವಿಸ್ತರಣೆ)' },
  { value: 'evaluate', labelEn: '5. Evaluate (Check)', labelKn: '5. Evaluate (ಮೌಲ್ಯಮಾಪನ)' },
];

export function getActivityTypeMeta(type: TeacherActivityType) {
  return (
    TEACHER_ACTIVITY_TYPE_OPTIONS.find((o) => o.value === type) ||
    TEACHER_ACTIVITY_TYPE_OPTIONS[0]
  );
}
