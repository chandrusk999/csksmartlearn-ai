import {
  buildCuratedClass1EnglishPackage,
  CLASS_1_ENGLISH_CURATED_LESSONS,
} from './class1EnglishCurated';
import { CLASS_1_TEXTBOOK_PAGES } from './class1TextbookPages';
import type { LessonLearningPackage } from '../types/step4';

export const CLASS_1_ENGLISH_PDF_ID =
  '1st_Eng_Mridang_Part_-1_2025-26__Mrudang__0f3d6568.pdf';

export const SCHOOL_HEADER_DEFAULT = {
  schoolName: 'GOVERNMENT HIGHER PRIMARY SCHOOL, DEHALLI',
  className: '1',
  subjectName: 'ENGLISH',
  academicYear: '2026–27',
} as const;

export type LearningOutcomeCategory =
  | 'Listening'
  | 'Speaking'
  | 'Reading'
  | 'Writing'
  | 'Vocabulary'
  | 'Phonics'
  | 'Language Use'
  | 'Comprehension';

export const ALL_LO_CATEGORIES: LearningOutcomeCategory[] = [
  'Listening',
  'Speaking',
  'Reading',
  'Writing',
  'Vocabulary',
  'Phonics',
  'Language Use',
  'Comprehension',
];

export type ContentTypeTag =
  | 'Poem'
  | 'Prose / Story'
  | 'Vocabulary'
  | 'Grammar'
  | 'Phonics'
  | 'Textbook Exercise'
  | 'Picture Activity'
  | 'LBA Assessment';

export interface Class1EnglishUnitMeta {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
}

export interface Class1EnglishLessonMeta {
  lessonKey: string;
  lessonId: string;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  lessonOrder: number;
  titleEn: string;
  lessonFormat: LessonLearningPackage['lessonFormat'];
  sourcePages: number[];
  pageRangeLabel: string;
  pdfPageRangeLabel: string;
  defaultTargetDate: string; // YYYY-MM-DD syllabus pacing date (teacher editable)
  defaultCompleted: boolean;
  learningOutcomes: LearningOutcomeCategory[];
  contentTypes: ContentTypeTag[];
  rhymingSets: Array<[string, string]>;
  alphabetFocus: string[]; // Letters actually practiced/taught in this lesson
  oppositePairs: Array<[string, string]>; // Only pairs genuinely present in lesson concepts
}

export interface StructuredTextbookIndexRow {
  id: string;
  pdfId: string;
  classLabel: 'Class 1';
  subjectLabel: 'English';
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  lessonId: string;
  lessonName: string;
  pageNumber: number;
  contentType: ContentTypeTag;
  learningOutcome: LearningOutcomeCategory;
  summary: string;
}

export const CLASS_1_ENGLISH_UNITS: Class1EnglishUnitMeta[] = [
  { unitId: 'unit-1', unitNumber: 1, unitTitle: 'Unit 1: My Family and Me' },
  { unitId: 'unit-2', unitNumber: 2, unitTitle: 'Unit 2: Life Around Us' },
  { unitId: 'unit-3', unitNumber: 3, unitTitle: 'Unit 3: Food' },
  { unitId: 'unit-4', unitNumber: 4, unitTitle: 'Unit 4: Seasons' },
];

const UNIT_TITLE_MAP = new Map<number, Class1EnglishUnitMeta>(
  CLASS_1_ENGLISH_UNITS.map((u) => [u.unitNumber, u])
);

/**
 * Grounded lesson-level phonics, rhymes, opposites (only when taught in Mridang Part 1),
 * and curriculum pacing dates for Class 1 English.
 */
const LESSON_PEDAGOGY_META: Record<
  string,
  {
    pageRangeLabel: string;
    pdfPageRangeLabel: string;
    defaultTargetDate: string;
    defaultCompleted: boolean;
    learningOutcomes: LearningOutcomeCategory[];
    contentTypes: ContentTypeTag[];
    rhymingSets: Array<[string, string]>;
    alphabetFocus: string[];
    oppositePairs: Array<[string, string]>;
  }
> = {
  'two-little-hands': {
    pageRangeLabel: 'pp. 1–14',
    pdfPageRangeLabel: 'PDF pp. 13–26',
    defaultTargetDate: '2026-06-25',
    defaultCompleted: true,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Language Use', 'Comprehension'],
    contentTypes: ['Poem', 'Vocabulary', 'Grammar', 'Phonics', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['clap', 'tap'],
      ['wide', 'side'],
      ['toes', 'nose'],
      ['hear', 'ear'],
    ],
    alphabetFocus: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'],
    oppositePairs: [
      ['one', 'two'],
      ['open', 'close'],
      ['big', 'little'],
      ['clean', 'dirty'],
    ],
  },
  greetings: {
    pageRangeLabel: 'pp. 15–46',
    pdfPageRangeLabel: 'PDF pp. 27–58',
    defaultTargetDate: '2026-07-20',
    defaultCompleted: true,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Language Use', 'Comprehension'],
    contentTypes: ['Prose / Story', 'Poem', 'Vocabulary', 'Grammar', 'Phonics', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['hop', 'stop'],
      ['jump', 'bump'],
      ['nest', 'rest'],
      ['day', 'play'],
    ],
    alphabetFocus: ['N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'],
    oppositePairs: [
      ['morning', 'night'],
      ['happy', 'sad'],
      ['good', 'bad'],
      ['in', 'out'],
    ],
  },
  'picture-time': {
    pageRangeLabel: 'pp. 47–53',
    pdfPageRangeLabel: 'PDF pp. 59–65',
    defaultTargetDate: '2026-08-10',
    defaultCompleted: true,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Comprehension'],
    contentTypes: ['Poem', 'Vocabulary', 'Phonics', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['ten', 'then'],
      ['bed', 'head'],
      ['five', 'alive'],
      ['bit', 'it'],
    ],
    alphabetFocus: ['F', 'M', 'D', 'C', 'B', 'T'],
    oppositePairs: [
      ['big', 'small'],
      ['tall', 'short'],
      ['more', 'less'],
    ],
  },
  'cap-seller-and-the-monkeys': {
    pageRangeLabel: 'pp. 54–76',
    pdfPageRangeLabel: 'PDF pp. 66–88',
    defaultTargetDate: '2026-09-05',
    defaultCompleted: true,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Language Use', 'Comprehension'],
    contentTypes: ['Prose / Story', 'Poem', 'Vocabulary', 'Grammar', 'Phonics', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['cap', 'nap'],
      ['cat', 'rat'],
      ['hat', 'mat'],
      ['tree', 'free'],
    ],
    alphabetFocus: ['C', 'R', 'H', 'M', 'B', 'P'],
    oppositePairs: [
      ['up', 'down'],
      ['in', 'out'],
      ['on', 'under'],
      ['happy', 'angry'],
    ],
  },
  'a-farm': {
    pageRangeLabel: 'pp. 41–46',
    pdfPageRangeLabel: 'Part II · Unit 2 · Lesson 3',
    defaultTargetDate: '2026-09-25',
    defaultCompleted: false,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Vocabulary', 'Phonics', 'Language Use', 'Comprehension'],
    contentTypes: ['Poem', 'Vocabulary', 'Grammar', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['farm', 'arm'],
      ['cow', 'now'],
      ['hen', 'pen'],
      ['duck', 'luck'],
    ],
    alphabetFocus: ['C', 'H', 'D', 'P', 'G', 'F'],
    oppositePairs: [
      ['big', 'little'],
      ['loud', 'soft'],
      ['old', 'new'],
    ],
  },
  'fun-with-pictures': {
    pageRangeLabel: 'pp. 54–59',
    pdfPageRangeLabel: 'Unit 3 Lesson 1',
    defaultTargetDate: '2026-10-15',
    defaultCompleted: false,
    learningOutcomes: ['Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Comprehension'],
    contentTypes: ['Poem', 'Vocabulary', 'Phonics', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['eat', 'sweet'],
      ['pea', 'tea'],
      ['red', 'bed'],
      ['pot', 'hot'],
    ],
    alphabetFocus: ['A', 'B', 'G', 'M', 'O', 'P'],
    oppositePairs: [
      ['sweet', 'sour'],
      ['hot', 'cold'],
      ['big', 'small'],
    ],
  },
  'the-food-we-eat': {
    pageRangeLabel: 'pp. 60–65',
    pdfPageRangeLabel: 'Unit 3 Lesson 2',
    defaultTargetDate: '2026-11-05',
    defaultCompleted: false,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Language Use', 'Comprehension'],
    contentTypes: ['Prose / Story', 'Vocabulary', 'Grammar', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['eat', 'meat'],
      ['rice', 'nice'],
      ['milk', 'silk'],
      ['plate', 'date'],
    ],
    alphabetFocus: ['F', 'R', 'M', 'W', 'V', 'S'],
    oppositePairs: [
      ['healthy', 'junk'],
      ['fresh', 'stale'],
      ['hot', 'cold'],
    ],
  },
  'the-four-seasons': {
    pageRangeLabel: 'pp. 78–83',
    pdfPageRangeLabel: 'Unit 4 Lesson 1',
    defaultTargetDate: '2026-11-28',
    defaultCompleted: false,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Phonics', 'Language Use', 'Comprehension'],
    contentTypes: ['Poem', 'Vocabulary', 'Grammar', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['sun', 'fun'],
      ['rain', 'train'],
      ['cold', 'gold'],
      ['sky', 'dry'],
    ],
    alphabetFocus: ['S', 'M', 'W', 'R', 'C', 'H'],
    oppositePairs: [
      ['hot', 'cold'],
      ['wet', 'dry'],
      ['bright', 'dark'],
    ],
  },
  'anandis-rainbow': {
    pageRangeLabel: 'pp. 84–89',
    pdfPageRangeLabel: 'Unit 4 Lesson 2',
    defaultTargetDate: '2026-12-18',
    defaultCompleted: false,
    learningOutcomes: ['Listening', 'Speaking', 'Reading', 'Writing', 'Vocabulary', 'Language Use', 'Comprehension'],
    contentTypes: ['Prose / Story', 'Vocabulary', 'Grammar', 'Textbook Exercise', 'Picture Activity', 'LBA Assessment'],
    rhymingSets: [
      ['sky', 'high'],
      ['red', 'bed'],
      ['blue', 'true'],
      ['cat', 'hat'],
    ],
    alphabetFocus: ['R', 'O', 'Y', 'G', 'B', 'I', 'V'],
    oppositePairs: [
      ['inside', 'outside'],
      ['bright', 'dull'],
      ['up', 'down'],
    ],
  },
};

export const CLASS_1_ENGLISH_LESSONS: Class1EnglishLessonMeta[] = CLASS_1_ENGLISH_CURATED_LESSONS.map(
  (bp) => {
    const unit = UNIT_TITLE_MAP.get(bp.unitNumber) || CLASS_1_ENGLISH_UNITS[0];
    const meta = LESSON_PEDAGOGY_META[bp.key];
    return {
      lessonKey: bp.key,
      lessonId: `c1-eng-${bp.key}`,
      unitId: unit.unitId,
      unitNumber: unit.unitNumber,
      unitTitle: unit.unitTitle,
      lessonOrder: bp.lessonOrder,
      titleEn: bp.titleEn,
      lessonFormat: bp.lessonFormat,
      sourcePages: [...bp.sourcePages],
      pageRangeLabel:
        meta?.pageRangeLabel ||
        `pp. ${Math.min(...bp.sourcePages)}–${Math.max(...bp.sourcePages)}`,
      pdfPageRangeLabel:
        meta?.pdfPageRangeLabel ||
        `pp. ${Math.min(...bp.sourcePages)}–${Math.max(...bp.sourcePages)}`,
      defaultTargetDate: meta?.defaultTargetDate || '2026-12-01',
      defaultCompleted: Boolean(meta?.defaultCompleted),
      learningOutcomes: meta?.learningOutcomes || ['Reading', 'Writing', 'Vocabulary', 'Comprehension'],
      contentTypes: meta?.contentTypes || ['Poem', 'Vocabulary', 'Textbook Exercise'],
      rhymingSets: meta?.rhymingSets || [],
      alphabetFocus: meta?.alphabetFocus || ['A', 'B', 'C', 'D'],
      oppositePairs: meta?.oppositePairs || [],
    };
  }
);

const packageCache = new Map<string, LessonLearningPackage>();

export function getClass1EnglishLessonPackage(lessonKey: string): LessonLearningPackage | null {
  if (packageCache.has(lessonKey)) {
    return packageCache.get(lessonKey)!;
  }
  const meta = CLASS_1_ENGLISH_LESSONS.find((l) => l.lessonKey === lessonKey);
  if (!meta) return null;

  const pkg = buildCuratedClass1EnglishPackage({
    lesson: {
      id: meta.lessonId,
      classId: 'class-1',
      subjectId: 'english',
      textbookId: 'class-1-english',
      unitId: meta.unitId,
      title: meta.titleEn,
      titleEn: meta.titleEn,
      titleKn: meta.titleEn,
      lessonSequence: meta.lessonOrder,
      startPage: Math.min(...meta.sourcePages),
      endPage: Math.max(...meta.sourcePages),
    },
    unitNumber: meta.unitNumber,
    strictKeywordOnly: false,
  });

  if (pkg) {
    packageCache.set(lessonKey, pkg);
  }
  return pkg;
}

export function getStructuredClass1EnglishIndex(
  lessonKeys?: string[]
): StructuredTextbookIndexRow[] {
  const targets = lessonKeys?.length
    ? CLASS_1_ENGLISH_LESSONS.filter((l) => lessonKeys.includes(l.lessonKey))
    : CLASS_1_ENGLISH_LESSONS;

  const rows: StructuredTextbookIndexRow[] = [];

  for (const lesson of targets) {
    const pkg = getClass1EnglishLessonPackage(lesson.lessonKey);
    if (!pkg) continue;

    // Scenes (Prose/Poem + Picture Activity)
    for (const sc of pkg.scenes || []) {
      rows.push({
        id: `${lesson.lessonId}-sc-${sc.id}`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: sc.sourcePage || lesson.sourcePages[0] || 1,
        contentType: lesson.lessonFormat === 'poem' ? 'Poem' : 'Prose / Story',
        learningOutcome: sc.questions.length > 0 ? 'Comprehension' : 'Reading',
        summary: sc.title,
      });
    }

    // Uploaded textbook page snapshots (Picture Activity)
    const pdfPages = CLASS_1_TEXTBOOK_PAGES[lesson.lessonKey] || [];
    for (const pg of pdfPages) {
      rows.push({
        id: `${lesson.lessonId}-pdf-${pg.pdfPageNumber}`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: pg.printedPageNumber,
        contentType: 'Picture Activity',
        learningOutcome: 'Speaking',
        summary: pg.caption,
      });
    }

    // Vocabulary
    if (pkg.vocabulary?.length) {
      const vocabPages = Array.from(
        new Set(pkg.vocabulary.map((v) => v.sourcePage || lesson.sourcePages[0] || 1))
      ).sort((a, b) => a - b);
      rows.push({
        id: `${lesson.lessonId}-vocab`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: vocabPages[0],
        contentType: 'Vocabulary',
        learningOutcome: 'Vocabulary',
        summary: `${pkg.vocabulary.length} keywords: ${pkg.vocabulary.slice(0, 6).map((v) => v.word).join(', ')}`,
      });
    }

    // Grammar & Phonics
    for (const g of pkg.grammarTopics || []) {
      const isPhonics = /phonics|alphabet|letter|sound|rhyme|rhyming/i.test(g.topicName);
      rows.push({
        id: `${lesson.lessonId}-gram-${g.id}`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: g.sourcePage || lesson.sourcePages[0] || 1,
        contentType: isPhonics ? 'Phonics' : 'Grammar',
        learningOutcome: isPhonics ? 'Phonics' : 'Language Use',
        summary: g.topicName,
      });
    }

    // Textbook exercises
    for (const ex of pkg.textbookExercises || []) {
      rows.push({
        id: `${lesson.lessonId}-ex-${ex.id}`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: ex.sourcePage || lesson.sourcePages[0] || 1,
        contentType: 'Textbook Exercise',
        learningOutcome:
          ex.interactionType === 'speaking'
            ? 'Speaking'
            : ex.interactionType === 'fill_in_blanks'
              ? 'Writing'
              : 'Reading',
        summary: ex.sectionTitle || ex.originalQuestion.slice(0, 72),
      });
    }

    // LBA items
    if (pkg.lbaItems?.length) {
      const firstPage = pkg.lbaItems[0]?.sourcePage || lesson.sourcePages[0] || 1;
      rows.push({
        id: `${lesson.lessonId}-lba`,
        pdfId: CLASS_1_ENGLISH_PDF_ID,
        classLabel: 'Class 1',
        subjectLabel: 'English',
        unitId: lesson.unitId,
        unitNumber: lesson.unitNumber,
        unitTitle: lesson.unitTitle,
        lessonId: lesson.lessonId,
        lessonName: lesson.titleEn,
        pageNumber: firstPage,
        contentType: 'LBA Assessment',
        learningOutcome: 'Comprehension',
        summary: `${pkg.lbaItems.length} textbook-verified LBA items`,
      });
    }
  }

  return rows;
}
