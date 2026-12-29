import {
  ALL_LO_CATEGORIES,
  CLASS_1_ENGLISH_LESSONS,
  CLASS_1_ENGLISH_PDF_ID,
  getClass1EnglishLessonPackage,
  SCHOOL_HEADER_DEFAULT,
  type Class1EnglishLessonMeta,
  type LearningOutcomeCategory,
} from '../data/class1EnglishIndex';
import { getPictureReadingScenesForLesson } from '../data/pictureReadingScenes';
import type { ImageFocusCrop } from './tieredUnitTestBuilder';

export type PaperKind =
  | 'worksheet'
  | 'paper_20_easy'
  | 'paper_20_medium'
  | 'paper_20_difficult'
  | 'unit_test_30'
  | 'fa_exam'
  | 'sa_exam';

export type WorksheetMode =
  | 'Easy'
  | 'Medium'
  | 'Difficult'
  | 'Mixed Practice'
  | 'Revision'
  | 'Homework'
  | 'Remedial Practice'
  | 'Enrichment Activities';

export const WORKSHEET_MODES: WorksheetMode[] = [
  'Easy',
  'Medium',
  'Difficult',
  'Mixed Practice',
  'Revision',
  'Homework',
  'Remedial Practice',
  'Enrichment Activities',
];

export type SubQuestionType =
  | 'mcq'
  | 'picture_identify'
  | 'fill_blank'
  | 'missing_letters'
  | 'unscramble'
  | 'rhyming'
  | 'beginning_sound'
  | 'capital_small_match'
  | 'match_pairs'
  | 'opposites'
  | 'true_false'
  | 'passage_comprehension'
  | 'short_answer'
  | 'word_meaning'
  | 'drawing';

export interface PaperMatchPair {
  left: string;
  right: string;
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
}

export interface GeneratedSubQuestion {
  id: string;
  questionNumber: number; // Continuous Arabic 1, 2, 3, ... NEVER restarts!
  qNoGroupIndex: number; // 0-based index into groups (I, II, III...)
  questionType: SubQuestionType;
  typeLabel: string;
  prompt: string;
  passageText?: string;
  options?: string[];
  wordBank?: string[];
  matchPairs?: PaperMatchPair[];
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
  imageCaption?: string;
  correctAnswer: string;
  sampleAnswer?: string;
  answerExplanation?: string;
  marks: number;
  learningOutcome: LearningOutcomeCategory;
  lessonKey: string;
  lessonTitle: string;
  unitTitle: string;
  sourcePage: number;
  difficulty: 'Easy' | 'Medium' | 'Difficult';
  linesForAnswer?: number;
  dedupeKey: string;
}

export interface GeneratedQuestionGroup {
  romanNumeral: string; // I, II, III, IV, V, ...
  heading: string; // e.g., "Q.NO I"
  instruction: string; // e.g., "Choose the correct answer."
  totalMarks: number;
  items: GeneratedSubQuestion[];
}

export interface BlueprintRow {
  mainQNo: string;
  subQuestionNumbers: string;
  questionType: string;
  learningOutcome: LearningOutcomeCategory;
  lessonUnit: string;
  difficulty: string;
  marks: number;
  weightagePercent: number;
}

export interface LoSummaryRow {
  learningOutcome: LearningOutcomeCategory;
  questionCount: number;
  maxMarks: number;
  weightagePercent: number;
}

export interface ValidationRuleResult {
  ruleNumber: number;
  label: string;
  passed: boolean;
  detail: string;
}

export interface PaperValidationReport {
  allPassed: boolean;
  calculatedTotalMarks: number;
  targetMarks: number;
  totalQuestions: number;
  rules: ValidationRuleResult[];
}

export interface GeneratedEnglishPaper {
  id: string;
  pdfId: string;
  schoolName: string;
  schoolAddress?: string;
  className: string; // Always "1"
  subjectName: string; // Always "ENGLISH"
  academicYear: string; // "2026–27"
  paperKind: PaperKind;
  worksheetMode?: WorksheetMode;
  title: string;
  subtitle: string;
  targetMarks: number;
  totalMarks: number; // Always computed in TypeScript!
  durationMinutes: number;
  timeLabel: string;
  paperDate: string; // YYYY-MM-DD
  selectedUnitNumbers: number[];
  selectedLessonKeys: string[];
  selectedLessonTitles: string[];
  useAlphaSubLabels: boolean; // default FALSE (strict Arabic 1, 2, 3...)
  groups: GeneratedQuestionGroup[];
  blueprint: BlueprintRow[];
  loSummary: LoSummaryRow[];
  validation: PaperValidationReport;
  createdAtIso: string;
}

const ROMAN_NUMERALS = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
  'XIII',
  'XIV',
  'XV',
];

export function toRoman(idx1Based: number): string {
  return ROMAN_NUMERALS[idx1Based - 1] || String(idx1Based);
}

const HAS_KANNADA = /[\u0C80-\u0CFF]/;

function isCleanEnglish(text: string): boolean {
  const clean = (text || '').trim();
  if (!clean) return false;
  if (HAS_KANNADA.test(clean)) return false;
  return /[A-Za-z]/.test(clean);
}

function stripKannadaAndTrim(text: string): string {
  return (text || '')
    .replace(/[\u0C80-\u0CFF]+/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normKey(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedStr) || 1337;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function uniqueStrings(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const clean = stripKannadaAndTrim(raw);
    if (!clean) continue;
    const k = clean.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      out.push(clean);
    }
  }
  return out;
}

function makeMissingLettersWord(word: string, seedIdx: number): { masked: string; answer: string } | null {
  const lettersOnly = word.replace(/[^A-Za-z]/g, '');
  if (lettersOnly.length < 3 || lettersOnly.length > 10) return null;
  const chars = lettersOnly.split('');
  const positions: number[] = [];
  if (chars.length <= 4) {
    positions.push(Math.min(chars.length - 2, 1 + (seedIdx % Math.max(1, chars.length - 2))));
  } else {
    positions.push(1);
    positions.push(Math.min(chars.length - 2, chars.length - 2));
  }
  const uniquePos = Array.from(new Set(positions));
  const masked = chars
    .map((c, idx) => (uniquePos.includes(idx) ? '_' : c))
    .join(' ');
  return { masked, answer: lettersOnly.toUpperCase() };
}

function makeScrambledWord(word: string, seed: string): string | null {
  const clean = word.replace(/[^A-Za-z]/g, '').toUpperCase();
  if (clean.length < 3 || clean.length > 8) return null;
  const chars = clean.split('');
  let shuffled = seededShuffle(chars, seed);
  if (shuffled.join('') === clean) {
    shuffled = [...chars].reverse();
  }
  if (shuffled.join('') === clean) {
    shuffled = [...chars.slice(1), chars[0]];
  }
  return shuffled.join(' ');
}

function classifyLoFromText(text: string, type: SubQuestionType): LearningOutcomeCategory {
  if (type === 'beginning_sound' || type === 'rhyming' || type === 'capital_small_match' || type === 'missing_letters') {
    return 'Phonics';
  }
  if (type === 'picture_identify') return 'Speaking';
  if (type === 'word_meaning' || type === 'opposites' || type === 'unscramble') return 'Vocabulary';
  if (type === 'passage_comprehension') return 'Comprehension';
  if (type === 'short_answer' || type === 'drawing') return 'Writing';
  const low = text.toLowerCase();
  if (/listen|sound|hear|clap|rhyme|song|sing/.test(low)) return 'Listening';
  if (/speak|say|greet|namaste|hello|thank|please/.test(low)) return 'Speaking';
  if (/verb|noun|pronoun|is |are |has |have |in |on |under |plural|singular|opposite|action|grammar|sentence/.test(low)) {
    return 'Language Use';
  }
  if (/who |what |where |why |how |story|poem|passage|stanza/.test(low)) return 'Comprehension';
  if (/meaning|word|spell|colour|color|fruit|animal|food|season|body/.test(low)) return 'Vocabulary';
  if (/write|fill|complete/.test(low)) return 'Writing';
  return 'Reading';
}

interface CandidatePool {
  mcqs: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  tfs: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  fills: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  pictures: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  phonics: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  rhymes: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  capSmall: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  missing: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  unscrambles: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  opposites: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  meanings: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  passages: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  shorts: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  drawings: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  matchPairItems: Array<{
    left: string;
    right: string;
    imageUrl?: string;
    imageFocus?: ImageFocusCrop;
    lessonKey: string;
    lessonTitle: string;
    unitTitle: string;
    sourcePage: number;
    caption?: string;
  }>;
  vocabWords: Array<{
    word: string;
    meaning: string;
    example: string;
    lessonKey: string;
    lessonTitle: string;
    unitTitle: string;
    sourcePage: number;
  }>;
}

function createEmptyPool(): CandidatePool {
  return {
    mcqs: [],
    tfs: [],
    fills: [],
    pictures: [],
    phonics: [],
    rhymes: [],
    capSmall: [],
    missing: [],
    unscrambles: [],
    opposites: [],
    meanings: [],
    passages: [],
    shorts: [],
    drawings: [],
    matchPairItems: [],
    vocabWords: [],
  };
}

/**
 * Extracts strictly authentic, clean English candidate questions from the
 * selected Class 1 English (Mridang Part 1) lesson packages.
 */
function buildCandidatePool(selectedLessons: Class1EnglishLessonMeta[]): CandidatePool {
  const pool = createEmptyPool();
  const seenDedupe = new Set<string>();

  const pushIfUnique = (
    target: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>,
    item: Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>
  ) => {
    const cleanPrompt = stripKannadaAndTrim(item.prompt);
    const cleanAns = stripKannadaAndTrim(item.correctAnswer);
    if (!cleanPrompt || !cleanAns) return;
    if (!isCleanEnglish(cleanPrompt)) return;
    if (cleanPrompt.replace(/[_\s.,!?:;"'—–\-()]+/g, '').length < 4) return;
    if (seenDedupe.has(item.dedupeKey)) return;
    seenDedupe.add(item.dedupeKey);
    target.push({
      ...item,
      prompt: cleanPrompt,
      correctAnswer: cleanAns,
      options: item.options?.map(stripKannadaAndTrim).filter(isCleanEnglish),
    });
  };

  for (const meta of selectedLessons) {
    const pkg = getClass1EnglishLessonPackage(meta.lessonKey);
    if (!pkg) continue;
    const defaultPage = meta.sourcePages[0] || 1;

    // Gather clean lesson words for distractors
    const vocabList = (pkg.vocabulary || []).filter((v) => isCleanEnglish(v.word));
    for (const v of vocabList) {
      const cleanWord = stripKannadaAndTrim(v.word);
      const cleanMeaning = stripKannadaAndTrim(v.meaning || v.simpleExplanation || '');
      const cleanExample = stripKannadaAndTrim(v.exampleFromSource || '');
      const pg = v.sourcePage || defaultPage;
      pool.vocabWords.push({
        word: cleanWord,
        meaning: cleanMeaning,
        example: cleanExample,
        lessonKey: meta.lessonKey,
        lessonTitle: meta.titleEn,
        unitTitle: meta.unitTitle,
        sourcePage: pg,
      });

      // Word Meaning item
      if (cleanMeaning && cleanMeaning.toLowerCase() !== cleanWord.toLowerCase() && cleanMeaning.length <= 64) {
        pushIfUnique(pool.meanings, {
          questionType: 'word_meaning',
          typeLabel: 'Word Meaning',
          prompt: `Write the meaning of the word "${cleanWord}".`,
          correctAnswer: cleanMeaning,
          sampleAnswer: `${cleanWord}: ${cleanMeaning}`,
          answerExplanation: cleanExample || `From ${meta.titleEn} (Page ${pg}).`,
          marks: 1,
          learningOutcome: 'Vocabulary',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `meaning:${meta.lessonKey}:${normKey(cleanWord)}`,
        });

        pool.matchPairItems.push({
          left: cleanWord,
          right: cleanMeaning.length > 36 ? cleanMeaning.slice(0, 34).trim() + '…' : cleanMeaning,
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
        });
      }

      // Missing Letters item
      const ml = makeMissingLettersWord(cleanWord, hashSeed(cleanWord));
      if (ml) {
        pushIfUnique(pool.missing, {
          questionType: 'missing_letters',
          typeLabel: 'Missing Letters',
          prompt: `Fill in the missing letter(s): ${ml.masked}`,
          answerExplanation: cleanMeaning ? `Hint: ${cleanMeaning}` : `Word from ${meta.titleEn}.`,
          correctAnswer: ml.answer,
          marks: 1,
          learningOutcome: 'Phonics',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `missing:${meta.lessonKey}:${normKey(cleanWord)}`,
        });
      }

      // Unscramble item
      const scrambled = makeScrambledWord(cleanWord, `${meta.lessonKey}-${cleanWord}`);
      if (scrambled) {
        pushIfUnique(pool.unscrambles, {
          questionType: 'unscramble',
          typeLabel: 'Rearrange Letters',
          prompt: `Rearrange the letters to make a lesson word: ${scrambled}`,
          answerExplanation: cleanMeaning ? `Clue: ${cleanMeaning}` : `From ${meta.titleEn}.`,
          correctAnswer: cleanWord.replace(/[^A-Za-z]/g, '').toUpperCase(),
          marks: 1,
          learningOutcome: 'Vocabulary',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: `unscr:${meta.lessonKey}:${normKey(cleanWord)}`,
        });
      }

      // Vocabulary practice MCQ
      if (v.practiceQuestion && isCleanEnglish(v.practiceQuestion.prompt) && v.practiceQuestion.options?.length >= 3) {
        const cleanOpts = v.practiceQuestion.options.map(stripKannadaAndTrim).filter(isCleanEnglish);
        const cleanAns = stripKannadaAndTrim(v.practiceQuestion.correctAnswer);
        if (cleanOpts.length >= 3 && cleanAns) {
          pushIfUnique(pool.mcqs, {
            questionType: 'mcq',
            typeLabel: 'Choose the Correct Answer',
            prompt: v.practiceQuestion.prompt,
            options: cleanOpts.slice(0, 4),
            correctAnswer: cleanAns,
            answerExplanation: stripKannadaAndTrim(v.practiceQuestion.explanation || ''),
            marks: 1,
            learningOutcome: 'Vocabulary',
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: pg,
            difficulty: 'Easy',
            dedupeKey: `vocabmcq:${normKey(v.practiceQuestion.prompt)}`,
          });
        }
      }
    }

    // Beginning Sound & Capital/Small Letter items from lesson alphabet focus + vocab words
    const usedLetters = new Set<string>();
    for (const v of vocabList) {
      const clean = stripKannadaAndTrim(v.word).replace(/[^A-Za-z]/g, '');
      if (clean.length < 2) continue;
      const first = clean[0].toUpperCase();
      if (usedLetters.has(first)) continue;
      usedLetters.add(first);
      const otherLetters = uniqueStrings(
        meta.alphabetFocus.filter((l) => l.toUpperCase() !== first)
      );
      const distractors = seededShuffle(otherLetters.length >= 3 ? otherLetters : ['A', 'B', 'C', 'D', 'M', 'S', 'T'].filter((l) => l !== first), `${meta.lessonKey}-bs-${first}`).slice(0, 3);
      const opts = seededShuffle([first, ...distractors], `${meta.lessonKey}-bso-${first}`);
      pushIfUnique(pool.phonics, {
        questionType: 'beginning_sound',
        typeLabel: 'Beginning Sound',
        prompt: `Circle the beginning letter sound of the word "${clean.toLowerCase()}".`,
        options: opts,
        correctAnswer: first,
        answerExplanation: `"${clean}" begins with the letter "${first}" (${first.toLowerCase()}).`,
        marks: 1,
        learningOutcome: 'Phonics',
        lessonKey: meta.lessonKey,
        lessonTitle: meta.titleEn,
        unitTitle: meta.unitTitle,
        sourcePage: v.sourcePage || defaultPage,
        difficulty: 'Easy',
        dedupeKey: `beg:${meta.lessonKey}:${first}:${normKey(clean)}`,
      });
    }

    // Capital & Small letter match items (from alphabet focus taught in this lesson)
    const capLetters = meta.alphabetFocus.slice(0, 6);
    for (let i = 0; i < capLetters.length; i++) {
      const upper = capLetters[i].toUpperCase();
      const lower = upper.toLowerCase();
      const otherLowers = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'm', 'n', 'p', 'r', 's', 't'].filter((x) => x !== lower);
      const opts = seededShuffle([lower, ...seededShuffle(otherLowers, `${meta.lessonKey}-cs-${upper}`).slice(0, 3)], `${meta.lessonKey}-cso-${upper}`);
      pushIfUnique(pool.capSmall, {
        questionType: 'capital_small_match',
        typeLabel: 'Capital & Small Letters',
        prompt: `Choose the small letter for the capital letter "${upper}".`,
        options: opts,
        correctAnswer: lower,
        answerExplanation: `Capital "${upper}" matches small "${lower}".`,
        marks: 1,
        learningOutcome: 'Phonics',
        lessonKey: meta.lessonKey,
        lessonTitle: meta.titleEn,
        unitTitle: meta.unitTitle,
        sourcePage: defaultPage,
        difficulty: 'Easy',
        dedupeKey: `capsmall:${upper}`,
      });
    }

    // Rhyming words strictly from this lesson's rhyme sets
    const allLessonRhymeWords = uniqueStrings(meta.rhymingSets.flatMap((pair) => pair));
    for (const [w1, w2] of meta.rhymingSets) {
      const nonRhymes = uniqueStrings(
        allLessonRhymeWords
          .concat(vocabList.map((v) => v.word.toLowerCase()))
          .filter((w) => w.toLowerCase() !== w1.toLowerCase() && w.toLowerCase() !== w2.toLowerCase() && w.slice(-2) !== w1.slice(-2))
      );
      const opts = seededShuffle([w2, ...seededShuffle(nonRhymes, `${meta.lessonKey}-rh-${w1}`).slice(0, 3)], `${meta.lessonKey}-rho-${w1}`);
      if (opts.length >= 3) {
        pushIfUnique(pool.rhymes, {
          questionType: 'rhyming',
          typeLabel: 'Rhyming Words',
          prompt: `Choose the word that rhymes with "${w1}".`,
          options: opts,
          correctAnswer: w2,
          answerExplanation: `"${w1}" and "${w2}" end with the same sound.`,
          marks: 1,
          learningOutcome: 'Phonics',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: defaultPage,
          difficulty: 'Medium',
          dedupeKey: `rhyme:${normKey(w1)}:${normKey(w2)}`,
        });
      }
    }

    // Opposite words taught in this lesson
    for (const [o1, o2] of meta.oppositePairs) {
      pushIfUnique(pool.opposites, {
        questionType: 'opposites',
        typeLabel: 'Opposite Words',
        prompt: `Write the opposite of "${o1}".`,
        correctAnswer: o2,
        answerExplanation: `The opposite of "${o1}" is "${o2}".`,
        marks: 1,
        learningOutcome: 'Vocabulary',
        lessonKey: meta.lessonKey,
        lessonTitle: meta.titleEn,
        unitTitle: meta.unitTitle,
        sourcePage: defaultPage,
        difficulty: 'Medium',
        linesForAnswer: 1,
        dedupeKey: `opp:${normKey(o1)}:${normKey(o2)}`,
      });
    }

    // Picture Reading Hotspots (zoomed single-object focus crops with non-spoiler highlight ring when crowded!)
    const prScenes = getPictureReadingScenesForLesson({
      subjectId: 'english',
      titleEn: meta.titleEn,
      lessonId: meta.lessonId,
    });
    for (const sc of prScenes) {
      for (const h of sc.hotspots) {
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

        pushIfUnique(pool.pictures, {
          questionType: 'picture_identify',
          typeLabel: 'Picture Identification',
          prompt: isCrowded
            ? 'Look at the circled picture and write its name in English:'
            : 'Look at the picture and write its name in English:',
          imageUrl: sc.imageUrl,
          imageFocus: focus,
          imageCaption: `${meta.titleEn} textbook illustration — ${h.labelEn}`,
          correctAnswer: h.labelEn,
          sampleAnswer: `${h.labelEn}. ${h.sentenceEn}`,
          answerExplanation: h.sentenceEn,
          marks: 1,
          learningOutcome: 'Speaking',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: defaultPage,
          difficulty: 'Easy',
          linesForAnswer: 1,
          dedupeKey: `pic:${meta.lessonKey}:${h.id}`,
        });

        // Picture + Missing Letters (super helpful for Class 1 & 2!)
        const rawLabel = stripKannadaAndTrim(h.labelEn || '');
        const singleWord = /^[A-Za-z]{3,10}$/.test(rawLabel)
          ? rawLabel
          : rawLabel.split(/\s+/).find((w) => /^[A-Za-z]{3,10}$/.test(w)) || '';
        const picMl = singleWord ? makeMissingLettersWord(singleWord, hashSeed(singleWord) + 1) : null;
        if (picMl) {
          pushIfUnique(pool.missing, {
            questionType: 'missing_letters',
            typeLabel: 'Picture Missing Letters',
            prompt: `Look at the picture and fill in the missing letter(s): ${picMl.masked}`,
            imageUrl: sc.imageUrl,
            imageFocus: focus,
            imageCaption: `${meta.titleEn} picture clue — ${singleWord}`,
            correctAnswer: picMl.answer,
            sampleAnswer: picMl.answer,
            answerExplanation: h.sentenceEn || `English word: ${picMl.answer}`,
            marks: 1,
            learningOutcome: 'Phonics',
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: defaultPage,
            difficulty: 'Easy',
            linesForAnswer: 1,
            dedupeKey: `picmissing:${meta.lessonKey}:${h.id}`,
          });
        }

        pool.matchPairItems.push({
          left: h.labelEn,
          right: h.sentenceEn.length > 42 ? h.sentenceEn.slice(0, 40).trim() + '…' : h.sentenceEn,
          imageUrl: sc.imageUrl,
          imageFocus: focus,
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: defaultPage,
          caption: `${h.labelEn} (${meta.titleEn})`,
        });
      }
    }

    // Extract Passage Comprehension directly from real scenes!
    for (const sc of pkg.scenes || []) {
      const text = stripKannadaAndTrim(sc.originalSourceText || sc.simpleExplanation || '');
      if (text.length >= 28 && sc.questions?.length) {
        const cleanMcq = sc.questions.find(
          (q) =>
            q.format === 'multiple_choice' &&
            (q.options?.length ?? 0) >= 3 &&
            isCleanEnglish(q.prompt)
        );
        if (cleanMcq) {
          pushIfUnique(pool.passages, {
            questionType: 'passage_comprehension',
            typeLabel: 'Read & Answer',
            passageText: text.length > 260 ? text.slice(0, 255).trim() + '…' : text,
            prompt: cleanMcq.prompt,
            options: cleanMcq.options?.map(stripKannadaAndTrim).filter(isCleanEnglish).slice(0, 4),
            correctAnswer: cleanMcq.correctAnswer,
            sampleAnswer: cleanMcq.correctAnswer,
            answerExplanation: stripKannadaAndTrim(cleanMcq.explanation || cleanMcq.correctAnswer),
            marks: 2,
            learningOutcome: 'Comprehension',
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: sc.sourcePage || defaultPage,
            difficulty: 'Difficult',
            linesForAnswer: 2,
            dedupeKey: `pass:${sc.id}:${normKey(cleanMcq.prompt)}`,
          });
        }
      }
      // Regular scene questions
      for (const q of sc.questions || []) {
        if (!isCleanEnglish(q.prompt) || !isCleanEnglish(q.correctAnswer || '')) continue;
        const pg = q.sourcePage || sc.sourcePage || defaultPage;
        if (q.format === 'true_false' || /^(true|false)$/i.test(q.correctAnswer || '')) {
          pushIfUnique(pool.tfs, {
            questionType: 'true_false',
            typeLabel: 'True or False',
            prompt: q.prompt,
            options: ['True', 'False'],
            correctAnswer: /^t/i.test(q.correctAnswer || '') ? 'True' : 'False',
            answerExplanation: stripKannadaAndTrim(q.explanation || ''),
            marks: 1,
            learningOutcome: classifyLoFromText(q.prompt, 'true_false'),
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: pg,
            difficulty: 'Easy',
            dedupeKey: `tf:${normKey(q.prompt)}`,
          });
        } else if (q.format === 'fill_in_blanks') {
          pushIfUnique(pool.fills, {
            questionType: 'fill_blank',
            typeLabel: 'Fill in the Blanks',
            prompt: q.prompt,
            correctAnswer: q.correctAnswer || '',
            answerExplanation: stripKannadaAndTrim(q.explanation || ''),
            marks: 1,
            learningOutcome: classifyLoFromText(q.prompt, 'fill_blank'),
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: pg,
            difficulty: 'Medium',
            linesForAnswer: 1,
            dedupeKey: `fill:${normKey(q.prompt)}`,
          });
        } else if (q.format === 'multiple_choice' && (q.options?.length ?? 0) >= 3) {
          pushIfUnique(pool.mcqs, {
            questionType: 'mcq',
            typeLabel: 'Choose the Correct Answer',
            prompt: q.prompt,
            options: (q.options ?? []).slice(0, 4),
            correctAnswer: q.correctAnswer || '',
            answerExplanation: stripKannadaAndTrim(q.explanation || ''),
            marks: 1,
            learningOutcome: classifyLoFromText(q.prompt, 'mcq'),
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: pg,
            difficulty: 'Easy',
            dedupeKey: `mcq:${normKey(q.prompt)}`,
          });
        }
      }
    }

    // Textbook exercises
    for (const ex of pkg.textbookExercises || []) {
      if (ex.interactionType === 'speaking') continue;
      if (ex.interactionType === 'drawing') {
        const rawPrompt = stripKannadaAndTrim(ex.originalQuestion || ex.originalInstructions || '');
        if (isCleanEnglish(rawPrompt)) {
          const cleanDrawPrompt = rawPrompt
            .replace(/\bon\s+(the\s+)?(canvas|sketchpad|drawing\s+pad|pad)\b/gi, 'in the box below')
            .replace(/\s{2,}/g, ' ')
            .trim();
          pushIfUnique(pool.drawings, {
            questionType: 'drawing',
            typeLabel: 'Draw & Colour',
            prompt: cleanDrawPrompt.endsWith('.') || cleanDrawPrompt.endsWith('!')
              ? cleanDrawPrompt
              : `${cleanDrawPrompt}.`,
            correctAnswer: 'Neat drawing and colouring related to the lesson.',
            sampleAnswer: stripKannadaAndTrim(ex.explanation || 'Teacher checks neatness, shape, and colours.'),
            answerExplanation: stripKannadaAndTrim(ex.originalInstructions || ex.explanation || ''),
            marks: 3,
            learningOutcome: 'Writing',
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: ex.sourcePage || defaultPage,
            difficulty: 'Easy',
            linesForAnswer: 0,
            dedupeKey: `draw:${meta.lessonKey}:${normKey(cleanDrawPrompt)}`,
          });
        }
        continue;
      }
      if (!isCleanEnglish(ex.originalQuestion)) continue;
      const pg = ex.sourcePage || defaultPage;
      const ans = stripKannadaAndTrim(ex.correctAnswer || '');
      if (ex.matchPairs?.length) {
        for (const p of ex.matchPairs) {
          if (isCleanEnglish(p.left) && isCleanEnglish(p.right)) {
            pool.matchPairItems.push({
              left: stripKannadaAndTrim(p.left),
              right: stripKannadaAndTrim(p.right),
              lessonKey: meta.lessonKey,
              lessonTitle: meta.titleEn,
              unitTitle: meta.unitTitle,
              sourcePage: pg,
            });
          }
        }
      } else if (/^(true|false)$/i.test(ans)) {
        pushIfUnique(pool.tfs, {
          questionType: 'true_false',
          typeLabel: 'True or False',
          prompt: ex.originalQuestion,
          options: ['True', 'False'],
          correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
          answerExplanation: stripKannadaAndTrim(ex.explanation || ''),
          marks: 1,
          learningOutcome: classifyLoFromText(ex.originalQuestion, 'true_false'),
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Easy',
          dedupeKey: `tf:${normKey(ex.originalQuestion)}`,
        });
      } else if (ex.interactionType === 'fill_in_blanks' && ans) {
        pushIfUnique(pool.fills, {
          questionType: 'fill_blank',
          typeLabel: 'Fill in the Blanks',
          prompt: ex.originalQuestion,
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(ex.explanation || ''),
          marks: 1,
          learningOutcome: 'Writing',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: `fill:${normKey(ex.originalQuestion)}`,
        });
      } else if (ex.options && ex.options.length >= 3 && ans) {
        pushIfUnique(pool.mcqs, {
          questionType: 'mcq',
          typeLabel: 'Choose the Correct Answer',
          prompt: ex.originalQuestion,
          options: ex.options.slice(0, 4),
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(ex.explanation || ''),
          marks: 1,
          learningOutcome: classifyLoFromText(ex.originalQuestion, 'mcq'),
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          dedupeKey: `mcq:${normKey(ex.originalQuestion)}`,
        });
      } else if (ans) {
        pushIfUnique(pool.shorts, {
          questionType: 'short_answer',
          typeLabel: 'Short Answer',
          prompt: ex.originalQuestion,
          correctAnswer: ans,
          sampleAnswer: ans,
          answerExplanation: stripKannadaAndTrim(ex.explanation || ''),
          marks: 2,
          learningOutcome: 'Writing',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Difficult',
          linesForAnswer: 2,
          dedupeKey: `sh:${normKey(ex.originalQuestion)}`,
        });
      }
    }

    // LBA items
    for (const lba of pkg.lbaItems || []) {
      if (lba.interactionType === 'speaking' || lba.interactionType === 'matching') continue;
      if (lba.interactionType === 'drawing') {
        const rawPrompt = stripKannadaAndTrim(lba.originalQuestionText || lba.instructions || '');
        if (isCleanEnglish(rawPrompt)) {
          const cleanDrawPrompt = rawPrompt
            .replace(/^Drawing Mission:\s*/i, '')
            .replace(/\bon\s+(the\s+)?(canvas|sketchpad|drawing\s+pad|pad)\b/gi, 'in the box below')
            .replace(/\s{2,}/g, ' ')
            .trim();
          pushIfUnique(pool.drawings, {
            questionType: 'drawing',
            typeLabel: 'Draw & Colour',
            prompt: cleanDrawPrompt.endsWith('.') || cleanDrawPrompt.endsWith('!')
              ? cleanDrawPrompt
              : `${cleanDrawPrompt}.`,
            correctAnswer: 'Neat drawing and colouring related to the lesson.',
            sampleAnswer: stripKannadaAndTrim(lba.explanation || 'Teacher checks neatness, shape, and colours.'),
            answerExplanation: stripKannadaAndTrim(lba.instructions || lba.explanation || ''),
            marks: 3,
            learningOutcome: 'Writing',
            lessonKey: meta.lessonKey,
            lessonTitle: meta.titleEn,
            unitTitle: meta.unitTitle,
            sourcePage: lba.sourcePage || defaultPage,
            difficulty: 'Easy',
            linesForAnswer: 0,
            dedupeKey: `lbadraw:${meta.lessonKey}:${normKey(cleanDrawPrompt)}`,
          });
        }
        continue;
      }
      if (!isCleanEnglish(lba.originalQuestionText)) continue;
      const ans = stripKannadaAndTrim(lba.verifiedAnswer || '');
      const pg = lba.sourcePage || defaultPage;
      if (lba.interactionType === 'true_false' || /^(true|false)$/i.test(ans)) {
        pushIfUnique(pool.tfs, {
          questionType: 'true_false',
          typeLabel: 'True or False',
          prompt: lba.originalQuestionText,
          options: ['True', 'False'],
          correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
          answerExplanation: stripKannadaAndTrim(lba.explanation || ''),
          marks: 1,
          learningOutcome: 'Comprehension',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Easy',
          dedupeKey: `tf:${normKey(lba.originalQuestionText)}`,
        });
      } else if (lba.interactionType === 'fill_in_blanks' && ans) {
        pushIfUnique(pool.fills, {
          questionType: 'fill_blank',
          typeLabel: 'Fill in the Blanks',
          prompt: lba.originalQuestionText,
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(lba.explanation || ''),
          marks: 1,
          learningOutcome: 'Writing',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: `fill:${normKey(lba.originalQuestionText)}`,
        });
      } else if (lba.options && lba.options.length >= 3 && ans) {
        pushIfUnique(pool.mcqs, {
          questionType: 'mcq',
          typeLabel: 'Choose the Correct Answer',
          prompt: lba.originalQuestionText,
          options: lba.options.slice(0, 4),
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(lba.explanation || ''),
          marks: 1,
          learningOutcome: classifyLoFromText(lba.originalQuestionText, 'mcq'),
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          dedupeKey: `mcq:${normKey(lba.originalQuestionText)}`,
        });
      }
    }

    // Unit test short answers / MCQs / fills / TFs from package (never leak T/F into short answers!)
    for (const q of pkg.unitTest?.questions || []) {
      if (!isCleanEnglish(q.prompt)) continue;
      const ans = stripKannadaAndTrim(q.correctAnswer || q.rubricHint || '');
      const pg = q.sourcePage || defaultPage;
      if (!ans) continue;
      if (q.questionType === 'true_false' || /^(true|false)$/i.test(ans)) {
        pushIfUnique(pool.tfs, {
          questionType: 'true_false',
          typeLabel: 'True or False',
          prompt: q.prompt,
          options: ['True', 'False'],
          correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
          answerExplanation: stripKannadaAndTrim(q.rubricHint || ''),
          marks: 1,
          learningOutcome: 'Comprehension',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Easy',
          dedupeKey: `tf:${normKey(q.prompt)}`,
        });
      } else if (q.questionType === 'fill_in_blanks') {
        pushIfUnique(pool.fills, {
          questionType: 'fill_blank',
          typeLabel: 'Fill in the Blanks',
          prompt: q.prompt,
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(q.rubricHint || ''),
          marks: 1,
          learningOutcome: 'Writing',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          linesForAnswer: 1,
          dedupeKey: `fill:${normKey(q.prompt)}`,
        });
      } else if (q.questionType === 'multiple_choice' && q.options && q.options.length >= 3) {
        pushIfUnique(pool.mcqs, {
          questionType: 'mcq',
          typeLabel: 'Choose the Correct Answer',
          prompt: q.prompt,
          options: q.options.slice(0, 4),
          correctAnswer: ans,
          marks: 1,
          learningOutcome: classifyLoFromText(q.prompt, 'mcq'),
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Medium',
          dedupeKey: `mcq:${normKey(q.prompt)}`,
        });
      } else if (q.questionType === 'short_answer') {
        pushIfUnique(pool.shorts, {
          questionType: 'short_answer',
          typeLabel: 'Short Answer',
          prompt: q.prompt,
          correctAnswer: ans,
          sampleAnswer: ans,
          marks: 2,
          learningOutcome: 'Writing',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: pg,
          difficulty: 'Difficult',
          linesForAnswer: 2,
          dedupeKey: `sh:${normKey(q.prompt)}`,
        });
      }
    }

    // Grammar practice questions
    for (const g of pkg.grammarTopics || []) {
      for (const gq of g.practiceQuestions || []) {
        if (!isCleanEnglish(gq.prompt) || !gq.options || gq.options.length < 3) continue;
        const ans = stripKannadaAndTrim(gq.correctAnswer || '');
        if (!ans) continue;
        pushIfUnique(pool.mcqs, {
          questionType: 'mcq',
          typeLabel: 'Language Use',
          prompt: gq.prompt,
          options: gq.options.slice(0, 4),
          correctAnswer: ans,
          answerExplanation: stripKannadaAndTrim(gq.explanation || ''),
          marks: 1,
          learningOutcome: 'Language Use',
          lessonKey: meta.lessonKey,
          lessonTitle: meta.titleEn,
          unitTitle: meta.unitTitle,
          sourcePage: g.sourcePage || defaultPage,
          difficulty: 'Medium',
          dedupeKey: `gmcq:${normKey(gq.prompt)}`,
        });
      }
    }
  }

  return pool;
}

function getItemContentSignature(item: {
  questionType?: string;
  prompt?: string;
  imageUrl?: string;
  imageFocus?: { x: number; y: number; zoom: number };
  dedupeKey?: string;
}): string {
  if ((item.questionType === 'picture_identify' || item.questionType === 'missing_letters') && item.imageUrl) {
    const f = item.imageFocus
      ? `${Math.round(item.imageFocus.x)}-${Math.round(item.imageFocus.y)}-${Math.round(item.imageFocus.zoom * 10)}`
      : 'full';
    return `${item.questionType}:${item.imageUrl}:${f}`;
  }
  const np = normKey(item.prompt || '');
  return np ? `txt:${np}` : item.dedupeKey || '';
}

function takeItems<
  T extends {
    dedupeKey: string;
    questionType?: string;
    prompt?: string;
    imageUrl?: string;
    imageFocus?: { x: number; y: number; zoom: number };
  },
>(
  source: T[],
  count: number,
  usedKeys: Set<string>,
  seed: string,
  allowReuseIfExhausted = true
): T[] {
  const shuffled = seededShuffle(source, seed);
  const picked: T[] = [];
  for (const item of shuffled) {
    if (picked.length >= count) break;
    const sig = getItemContentSignature(item);
    if (!usedKeys.has(item.dedupeKey) && (!sig || !usedKeys.has(sig))) {
      usedKeys.add(item.dedupeKey);
      if (sig) usedKeys.add(sig);
      picked.push(item);
    }
  }
  if (allowReuseIfExhausted && picked.length < count) {
    for (const item of shuffled) {
      if (picked.length >= count) break;
      const sig = getItemContentSignature(item);
      if (
        !picked.some(
          (p) => p.dedupeKey === item.dedupeKey || (sig && getItemContentSignature(p) === sig)
        )
      ) {
        picked.push(item);
      }
    }
  }
  return picked;
}

/**
 * Pure TypeScript recalculation of continuous numbering, group totals,
 * blueprint table, LO summary, and 10-point automated validation report.
 */
export function recalculateAndValidatePaper(
  paper: Omit<GeneratedEnglishPaper, 'totalMarks' | 'blueprint' | 'loSummary' | 'validation'>
): GeneratedEnglishPaper {
  let continuousNo = 1;
  let runningTotal = 0;

  const groups: GeneratedQuestionGroup[] = paper.groups
    .filter((g) => g.items.length > 0)
    .map((g, gIdx) => {
      const roman = toRoman(gIdx + 1);
      let groupMarks = 0;
      const items = g.items.map((item) => {
        const cleanMarks = Math.max(1, Math.round(Number(item.marks) || 1));
        const numbered: GeneratedSubQuestion = {
          ...item,
          questionNumber: continuousNo++,
          qNoGroupIndex: gIdx,
          marks: cleanMarks,
        };
        groupMarks += cleanMarks;
        return numbered;
      });
      runningTotal += groupMarks;
      return {
        romanNumeral: roman,
        heading: `Q.NO ${roman}`,
        instruction: g.instruction.replace(/\bsection\s+[a-d]\b/gi, '').trim() || 'Answer the following.',
        totalMarks: groupMarks,
        items,
      };
    });

  // Blueprint rows (1 row per Q.NO group — pure JS arithmetic!)
  const blueprint: BlueprintRow[] = groups.map((g) => {
    const firstNo = g.items[0].questionNumber;
    const lastNo = g.items[g.items.length - 1].questionNumber;
    const subRange = firstNo === lastNo ? `${firstNo}` : `${firstNo}–${lastNo}`;
    const loSet = uniqueStrings(g.items.map((i) => i.learningOutcome));
    const unitLessonSet = uniqueStrings(g.items.map((i) => i.lessonTitle));
    const diffSet = uniqueStrings(g.items.map((i) => i.difficulty));
    return {
      mainQNo: g.heading,
      subQuestionNumbers: subRange,
      questionType: uniqueStrings(g.items.map((i) => i.typeLabel)).slice(0, 2).join(', '),
      learningOutcome: (loSet[0] as LearningOutcomeCategory) || 'Reading',
      lessonUnit: unitLessonSet.slice(0, 2).join(', ') + (unitLessonSet.length > 2 ? ` +${unitLessonSet.length - 2}` : ''),
      difficulty: diffSet.join(' / '),
      marks: g.totalMarks,
      weightagePercent: runningTotal > 0 ? Math.round((g.totalMarks / runningTotal) * 1000) / 10 : 0,
    };
  });

  // Learning Outcome Summary (pure JS arithmetic!)
  const loTotals = new Map<LearningOutcomeCategory, { count: number; marks: number }>();
  for (const lo of ALL_LO_CATEGORIES) {
    loTotals.set(lo, { count: 0, marks: 0 });
  }
  const allItems = groups.flatMap((g) => g.items);
  for (const item of allItems) {
    const cur = loTotals.get(item.learningOutcome) || { count: 0, marks: 0 };
    loTotals.set(item.learningOutcome, {
      count: cur.count + 1,
      marks: cur.marks + item.marks,
    });
  }
  const loSummary: LoSummaryRow[] = ALL_LO_CATEGORIES.map((lo) => {
    const data = loTotals.get(lo)!;
    return {
      learningOutcome: lo,
      questionCount: data.count,
      maxMarks: data.marks,
      weightagePercent: runningTotal > 0 ? Math.round((data.marks / runningTotal) * 1000) / 10 : 0,
    };
  }).filter((r) => r.questionCount > 0);

  // 10-Point Automated Validation
  const isExamTarget = paper.paperKind !== 'worksheet';
  const expectedMarks = isExamTarget ? paper.targetMarks : runningTotal;
  const totalMatches = runningTotal === expectedMarks && runningTotal > 0;
  const allValidMarks = allItems.every((i) => Number.isInteger(i.marks) && i.marks >= 1);
  const nums = allItems.map((i) => i.questionNumber);
  const noMissingOrRepeat = nums.every((n, idx) => n === idx + 1) && new Set(nums).size === nums.length;
  const noSectionHeadings = !groups.some((g) =>
    /\bsection\s*[a-z]\b/i.test(`${g.heading} ${g.instruction}`)
  );
  const answerKeyMatched = allItems.every((i) => Boolean((i.correctAnswer || i.sampleAnswer || '').trim()));
  const strictClass1English =
    paper.className === '1' &&
    paper.subjectName === 'ENGLISH' &&
    !allItems.some((i) => HAS_KANNADA.test(i.prompt) || HAS_KANNADA.test(i.correctAnswer));
  const selectedKeySet = new Set(paper.selectedLessonKeys);
  const groundedInSelected = allItems.every(
    (i) => selectedKeySet.has(i.lessonKey) && i.sourcePage >= 1
  );
  const seenPrompts = new Set<string>();
  let dupCount = 0;
  for (const i of allItems) {
    const k = getItemContentSignature(i);
    if (seenPrompts.has(k)) dupCount += 1;
    seenPrompts.add(k);
  }
  const cleanFormatting = allItems.every(
    (i) => i.prompt.replace(/[_\s.,!?:;"'—–\-()]+/g, '').length >= 4
  );

  const rules: ValidationRuleResult[] = [
    {
      ruleNumber: 1,
      label: 'Total Marks Exact Match',
      passed: totalMatches,
      detail: `Calculated ${runningTotal} / Target ${expectedMarks} marks`,
    },
    {
      ruleNumber: 2,
      label: 'Valid Mark Values',
      passed: allValidMarks,
      detail: allValidMarks ? 'Every sub-question has a positive integer mark' : 'Invalid mark found',
    },
    {
      ruleNumber: 3,
      label: 'No Missing or Repeated Numbers',
      passed: noMissingOrRepeat,
      detail: `Sub-questions numbered 1 to ${allItems.length}`,
    },
    {
      ruleNumber: 4,
      label: 'Continuous Numbering Across Q.NO',
      passed: noMissingOrRepeat && groups.length >= 1,
      detail: `${groups.length} Q.NO headings (${groups.map((g) => g.romanNumeral).join(', ')})`,
    },
    {
      ruleNumber: 5,
      label: 'No Section A/B/C Headings',
      passed: noSectionHeadings,
      detail: noSectionHeadings ? 'Strictly Q.NO Roman numeral format' : 'Found section heading',
    },
    {
      ruleNumber: 6,
      label: 'Answer Key 1:1 Match',
      passed: answerKeyMatched,
      detail: `${allItems.filter((i) => i.correctAnswer).length} / ${allItems.length} answers mapped`,
    },
    {
      ruleNumber: 7,
      label: 'Strictly Class 1 English',
      passed: strictClass1English,
      detail: strictClass1English ? 'Zero non-English script leaked' : 'Non-English text detected',
    },
    {
      ruleNumber: 8,
      label: 'Grounded in Selected Textbook Lessons',
      passed: groundedInSelected,
      detail: `${paper.selectedLessonKeys.length} selected Mridang Part 1 lesson(s)`,
    },
    {
      ruleNumber: 9,
      label: 'Zero Duplicate Questions',
      passed: dupCount === 0,
      detail: dupCount === 0 ? 'All prompts are unique' : `${dupCount} duplicate prompt(s) found`,
    },
    {
      ruleNumber: 10,
      label: 'Clean Prompt & Blank Grammar',
      passed: cleanFormatting,
      detail: cleanFormatting ? 'No bare blanks or truncated text' : 'Short/blank prompt found',
    },
  ];

  return {
    ...paper,
    totalMarks: runningTotal,
    groups,
    blueprint,
    loSummary,
    validation: {
      allPassed: rules.every((r) => r.passed),
      calculatedTotalMarks: runningTotal,
      targetMarks: expectedMarks,
      totalQuestions: allItems.length,
      rules,
    },
  };
}

function buildMatchGroupQuestion(
  pool: CandidatePool,
  pairCount: number,
  markPerPair: number,
  seed: string,
  metaFallback: Class1EnglishLessonMeta
): Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'> | null {
  const uniqueLeft = new Set<string>();
  const uniquePairs: PaperMatchPair[] = [];
  const shuffled = seededShuffle(pool.matchPairItems, seed);
  for (const p of shuffled) {
    if (uniquePairs.length >= pairCount) break;
    const key = p.left.toLowerCase();
    if (!uniqueLeft.has(key) && isCleanEnglish(p.left) && isCleanEnglish(p.right)) {
      uniqueLeft.add(key);
      uniquePairs.push({
        left: p.left,
        right: p.right,
        imageUrl: p.imageUrl,
        imageFocus: p.imageFocus,
      });
    }
  }
  if (uniquePairs.length < 2) return null;
  const totalMarks = uniquePairs.length * markPerPair;
  return {
    questionType: 'match_pairs',
    typeLabel: 'Match the Following',
    prompt: `Match the following (${uniquePairs.length} pairs, ${markPerPair} mark each).`,
    matchPairs: uniquePairs,
    correctAnswer: uniquePairs.map((p) => `${p.left} -> ${p.right}`).join(' | '),
    marks: totalMarks,
    learningOutcome: 'Vocabulary',
    lessonKey: shuffled[0]?.lessonKey || metaFallback.lessonKey,
    lessonTitle: shuffled[0]?.lessonTitle || metaFallback.titleEn,
    unitTitle: shuffled[0]?.unitTitle || metaFallback.unitTitle,
    sourcePage: shuffled[0]?.sourcePage || metaFallback.sourcePages[0] || 1,
    difficulty: 'Easy',
    dedupeKey: `match:${seed}:${uniquePairs.map((p) => p.left).join(',')}`,
  };
}

function buildInternalPaper(params: {
  paperKind: PaperKind;
  worksheetMode?: WorksheetMode;
  selectedLessons: Class1EnglishLessonMeta[];
  paperDate: string;
  useAlphaSubLabels: boolean;
  sharedUsedKeys?: Set<string>;
  seedSuffix?: string;
}): GeneratedEnglishPaper {
  const {
    paperKind,
    worksheetMode = 'Mixed Practice',
    selectedLessons,
    paperDate,
    useAlphaSubLabels,
    sharedUsedKeys,
    seedSuffix = '',
  } = params;

  const lessons = selectedLessons.length ? selectedLessons : [CLASS_1_ENGLISH_LESSONS[0]];
  const fallback = lessons[0];
  const pool = buildCandidatePool(lessons);
  const used = sharedUsedKeys || new Set<string>();
  const baseSeed = `${lessons.map((l) => l.lessonKey).join('|')}:${paperKind}:${worksheetMode}:${seedSuffix}`;

  const addGroup = (
    groups: Array<{ instruction: string; items: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>> }>,
    instruction: string,
    rawItems: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>,
    marksEach: number
  ) => {
    if (!rawItems.length) return;
    groups.push({
      instruction,
      items: rawItems.map((it) => ({
        ...it,
        marks: marksEach,
      })),
    });
  };

  const rawGroups: Array<{
    instruction: string;
    items: Array<Omit<GeneratedSubQuestion, 'id' | 'questionNumber' | 'qNoGroupIndex'>>;
  }> = [];

  let targetMarks = 20;
  let title = '';
  let subtitle = '';
  let durationMinutes = 45;

  // Ensure exact 20 or 30 marks with rich, age-appropriate Class 1 formats!
  if (paperKind === 'paper_20_easy') {
    targetMarks = 20;
    durationMinutes = 45;
    title = '20-Marks Question Paper — Easy (Paper 1)';
    subtitle = 'Recall, Identification, Phonics & Picture Activities';

    // Q.NO I: 4 × 1 = 4 (Choose the correct word / MCQ)
    const g1 = takeItems(pool.mcqs, 4, used, `${baseSeed}-g1`);
    addGroup(rawGroups, 'Choose the correct answer and tick (✓) it.', g1, 1);

    // Q.NO II: 3 × 1 = 3 (Beginning sounds + Capital/Small letters)
    const g2a = takeItems(pool.phonics, 2, used, `${baseSeed}-g2a`);
    const g2b = takeItems(pool.capSmall, 1, used, `${baseSeed}-g2b`);
    addGroup(rawGroups, 'Identify the beginning sound and match capital–small letters.', [...g2a, ...g2b], 1);

    // Q.NO III: 3 × 1 = 3 (Missing letters)
    const g3 = takeItems(pool.missing, 3, used, `${baseSeed}-g3`);
    addGroup(rawGroups, 'Write the missing letter(s) to complete each word.', g3, 1);

    // Q.NO IV: 4 × 1 = 4 (True or False — or fills fallback)
    const g4 = takeItems(pool.tfs, 4, used, `${baseSeed}-g4`);
    addGroup(rawGroups, 'Write True or False.', g4, 1);

    // Q.NO V: 1 match question of 2 pairs = 2 marks OR 2 picture ID × 2 = 4 + 1 match × 2 = 2
    const g5Pics = takeItems(pool.pictures, 2, used, `${baseSeed}-g5p`);
    addGroup(rawGroups, 'Look at the picture and write its name.', g5Pics, 2);

    const remaining = targetMarks - rawGroups.reduce((s, g) => s + g.items.reduce((a, b) => a + b.marks, 0), 0);
    if (remaining > 0) {
      const m = buildMatchGroupQuestion(pool, Math.min(remaining, 4), 1, `${baseSeed}-m`, fallback);
      if (m && m.marks === remaining) {
        rawGroups.push({ instruction: 'Match Column A with Column B.', items: [m] });
      } else {
        const extra = takeItems([...pool.meanings, ...pool.fills, ...pool.mcqs], remaining, used, `${baseSeed}-ex`);
        addGroup(rawGroups, 'Write the correct word or answer.', extra, 1);
      }
    }
  } else if (paperKind === 'paper_20_medium') {
    targetMarks = 20;
    durationMinutes = 45;
    title = '20-Marks Question Paper — Medium (Paper 2)';
    subtitle = 'Understanding, Vocabulary, Rhyming & Sentence Completion';

    // Q.NO I: 4 × 1 = 4 (MCQs)
    addGroup(rawGroups, 'Choose the correct answer from the options given.', takeItems(pool.mcqs, 4, used, `${baseSeed}-g1`), 1);

    // Q.NO II: 3 × 1 = 3 (Fill in the blanks with Word Bank)
    const fills = takeItems(pool.fills, 3, used, `${baseSeed}-g2`);
    const wb = seededShuffle(uniqueStrings(fills.map((f) => f.correctAnswer).concat(pool.vocabWords.slice(0, 2).map((v) => v.word))), `${baseSeed}-wb`);
    addGroup(
      rawGroups,
      'Fill in the blanks using words from the lesson.',
      fills.map((f) => ({ ...f, wordBank: wb })),
      1
    );

    // Q.NO III: 3 × 1 = 3 (Rhyming words)
    addGroup(rawGroups, 'Choose the correct rhyming word.', takeItems(pool.rhymes, 3, used, `${baseSeed}-g3`), 1);

    // Q.NO IV: 2 × 1 = 2 (Opposites) + 2 × 1 = 2 (Rearrange letters)
    addGroup(rawGroups, 'Write the opposite words.', takeItems(pool.opposites, 2, used, `${baseSeed}-g4`), 1);
    addGroup(rawGroups, 'Rearrange the letters to make meaningful words.', takeItems(pool.unscrambles, 2, used, `${baseSeed}-g5`), 1);

    // Q.NO V: 1 match of 2 or 2 short/picture (balance to exactly 20!)
    const rem = targetMarks - rawGroups.reduce((s, g) => s + g.items.reduce((a, b) => a + b.marks, 0), 0);
    if (rem >= 4) {
      const picAndPass = [...takeItems(pool.pictures, 1, used, `${baseSeed}-p1`), ...takeItems(pool.passages, 1, used, `${baseSeed}-pass`)];
      if (picAndPass.length >= 2) {
        addGroup(rawGroups, 'Answer the picture and reading comprehension questions.', picAndPass.slice(0, 2), 2);
      } else {
        const s = takeItems([...pool.shorts, ...pool.pictures], 2, used, `${baseSeed}-sh`);
        addGroup(rawGroups, 'Answer in one short sentence.', s, 2);
      }
    }
  } else if (paperKind === 'paper_20_difficult') {
    targetMarks = 20;
    durationMinutes = 45;
    title = '20-Marks Question Paper — Difficult (Paper 3)';
    subtitle = 'Application, Comprehension, Mixed Language & Writing';

    // Q.NO I: 3 × 1 = 3 (Rearrange letters)
    addGroup(rawGroups, 'Rearrange the jumbled letters to form correct lesson words.', takeItems(pool.unscrambles, 3, used, `${baseSeed}-g1`), 1);

    // Q.NO II: 3 × 1 = 3 (Word Meanings)
    addGroup(rawGroups, 'Write the meaning of each word.', takeItems(pool.meanings, 3, used, `${baseSeed}-g2`), 1);

    // Q.NO III: 2 × 1 = 2 (Opposites) + 2 × 1 = 2 (Rhyming words)
    const mix = [
      ...takeItems(pool.opposites, 2, used, `${baseSeed}-g3o`),
      ...takeItems(pool.rhymes, 2, used, `${baseSeed}-g3r`),
    ];
    addGroup(rawGroups, 'Write opposite words and identify rhyming words.', mix, 1);

    // Q.NO IV: 2 × 2 = 4 (Passage comprehension)
    const passes = takeItems(pool.passages, 2, used, `${baseSeed}-g4p`);
    if (passes.length >= 2) {
      addGroup(rawGroups, 'Read the textbook lines carefully and answer.', passes, 2);
    } else {
      addGroup(rawGroups, 'Answer from the lesson in one sentence.', takeItems([...pool.passages, ...pool.shorts, ...pool.mcqs], 2, used, `${baseSeed}-g4f`), 2);
    }

    // Q.NO V: 1 Picture identification (2 marks) + 2 Short Answer (2 marks each) = 6 marks!
    const finalItems = [
      ...takeItems(pool.pictures, 1, used, `${baseSeed}-g5p`),
      ...takeItems([...pool.shorts, ...pool.fills], 2, used, `${baseSeed}-g5s`),
    ];
    addGroup(rawGroups, 'Identify the picture and write short answers.', finalItems.slice(0, 3), 2);
  } else if (paperKind === 'unit_test_30') {
    targetMarks = 30;
    durationMinutes = 60;
    title = 'FINAL UNIT TEST EXAMINATION — 30 MARKS';
    subtitle = 'Official School Assessment · Pictures, Missing Letters, Phonics, Vocabulary & Drawing';

    // Q.NO I: 4 × 1 = 4 (Choose the correct answer)
    addGroup(rawGroups, 'Choose the correct answer.', takeItems(pool.mcqs, 4, used, `${baseSeed}-g1`), 1);

    // Q.NO II: 3 × 1 = 3 (Look at the picture and write its name in English!)
    const picItems = takeItems(pool.pictures, 3, used, `${baseSeed}-g2pic`);
    const usedPicSpots = new Set(
      picItems.map((p) => {
        const f = p.imageFocus
          ? `${Math.round(p.imageFocus.x)}-${Math.round(p.imageFocus.y)}`
          : 'full';
        return `${p.imageUrl || ''}:${f}`;
      })
    );
    if (picItems.length > 0) {
      addGroup(rawGroups, 'Look at the picture and write its name in English.', picItems, 1);
    }

    // Q.NO III: 4 × 1 = 4 (Missing Letters — mix of picture+missing letters on fresh spots & vocab words!)
    const picMissingFresh = pool.missing.filter((m) => {
      if (!m.imageUrl) return false;
      const f = m.imageFocus
        ? `${Math.round(m.imageFocus.x)}-${Math.round(m.imageFocus.y)}`
        : 'full';
      return !usedPicSpots.has(`${m.imageUrl}:${f}`);
    });
    const textMissing = pool.missing.filter((m) => !m.imageUrl);
    const chosenMissing = [
      ...takeItems(picMissingFresh, 2, used, `${baseSeed}-g3pm`),
      ...takeItems(textMissing, 2, used, `${baseSeed}-g3tm`),
    ];
    if (chosenMissing.length < 4) {
      chosenMissing.push(
        ...takeItems([...textMissing, ...picMissingFresh, ...pool.missing], 4 - chosenMissing.length, used, `${baseSeed}-g3fill`)
      );
    }
    addGroup(rawGroups, 'Fill in the missing letters to complete each English word.', chosenMissing.slice(0, 4), 1);

    // Q.NO IV: 4 × 1 = 4 (Match Column A with Column B — 4 pairs × 1 mark each!)
    const matchQ = buildMatchGroupQuestion(pool, 4, 1, `${baseSeed}-g4m`, fallback);
    if (matchQ) {
      rawGroups.push({ instruction: 'Match Column A with Column B.', items: [matchQ] });
    } else {
      addGroup(rawGroups, 'Write the word meanings.', takeItems(pool.meanings, 4, used, `${baseSeed}-g4f`), 1);
    }

    // Q.NO V: 4 × 1 = 4 (True or False)
    addGroup(rawGroups, 'Write True or False.', takeItems(pool.tfs, 4, used, `${baseSeed}-g5`), 1);

    // Q.NO VI: 4 × 1 = 4 (Beginning sound + Rhyming + Opposite + Fill in the blank)
    const viItems = [
      ...takeItems(pool.phonics, 1, used, `${baseSeed}-g6p`),
      ...takeItems(pool.rhymes, 1, used, `${baseSeed}-g6r`),
      ...takeItems(pool.opposites, 1, used, `${baseSeed}-g6o`),
      ...takeItems(pool.fills, 1, used, `${baseSeed}-g6f`),
    ];
    addGroup(rawGroups, 'Complete the phonics, rhyming, opposite, and fill-in-the-blank tasks.', viItems, 1);

    // Q.NO VII: 2 × 2 = 4 (1 Read & Answer + 1 Short Sentence)
    const viiItems = [
      ...takeItems(pool.passages, 1, used, `${baseSeed}-g7c`),
      ...takeItems(pool.shorts, 1, used, `${baseSeed}-g7s`),
    ];
    addGroup(rawGroups, 'Read carefully and answer in one short sentence.', viiItems, 2);

    // Q.NO VIII: 1 × 3 = 3 (Draw and colour in the box below — ONLY drawing gets 3 marks!)
    const drawItems = takeItems(pool.drawings, 1, used, `${baseSeed}-g8d`);
    if (drawItems.length > 0) {
      addGroup(rawGroups, 'Draw and colour neatly in the box below.', drawItems, 3);
    } else {
      const lessonTitle = lessons[0]?.titleEn || 'this lesson';
      addGroup(
        rawGroups,
        'Draw and colour neatly in the box below.',
        [
          {
            questionType: 'drawing',
            typeLabel: 'Draw & Colour',
            prompt: `Draw and colour one picture you learned in "${lessonTitle}" in the box below.`,
            correctAnswer: 'Neat drawing and colouring related to the lesson.',
            sampleAnswer: 'Teacher awards 3 marks for neat drawing and colours.',
            answerExplanation: 'Lesson drawing activity.',
            marks: 3,
            learningOutcome: 'Writing',
            lessonKey: fallback.lessonKey,
            lessonTitle: fallback.titleEn,
            unitTitle: fallback.unitTitle,
            sourcePage: fallback.sourcePages[0] || 1,
            difficulty: 'Easy',
            linesForAnswer: 0,
            dedupeKey: `draw-fb:${fallback.lessonKey}`,
          },
        ],
        3
      );
    }
  } else {
    // WORKSHEET — all 8 modes!
    durationMinutes = 35;
    title = `Lesson-Wise Worksheet — ${worksheetMode}`;
    subtitle = lessons.map((l) => l.titleEn).join(' · ');

    if (worksheetMode === 'Easy' || worksheetMode === 'Remedial Practice') {
      addGroup(rawGroups, 'Match capital and small letters and identify beginning sounds.', [
        ...takeItems(pool.capSmall, 2, used, `${baseSeed}-ws1c`),
        ...takeItems(pool.phonics, 2, used, `${baseSeed}-ws1p`),
      ], 1);
      addGroup(rawGroups, 'Fill in the missing letters.', takeItems(pool.missing, 4, used, `${baseSeed}-ws2`), 1);
      addGroup(rawGroups, 'Look at the picture and write its name.', takeItems(pool.pictures, 2, used, `${baseSeed}-ws3`), 2);
      const m = buildMatchGroupQuestion(pool, 3, 1, `${baseSeed}-ws4`, fallback);
      if (m) rawGroups.push({ instruction: 'Match the words with their pictures or meanings.', items: [m] });
    } else if (worksheetMode === 'Difficult' || worksheetMode === 'Enrichment Activities') {
      addGroup(rawGroups, 'Rearrange the letters to form correct words.', takeItems(pool.unscrambles, 3, used, `${baseSeed}-ws1`), 1);
      addGroup(rawGroups, 'Write rhyming words and opposite words.', [
        ...takeItems(pool.rhymes, 2, used, `${baseSeed}-ws2r`),
        ...takeItems(pool.opposites, 2, used, `${baseSeed}-ws2o`),
      ], 1);
      addGroup(rawGroups, 'Read the textbook lines and answer.', takeItems(pool.passages, 2, used, `${baseSeed}-ws3`), 2);
      addGroup(rawGroups, 'Answer in one neat sentence.', takeItems([...pool.shorts, ...pool.pictures], 2, used, `${baseSeed}-ws4`), 2);
    } else {
      // Medium / Mixed Practice / Revision / Homework
      addGroup(rawGroups, 'Choose the correct word.', takeItems(pool.mcqs, 3, used, `${baseSeed}-ws1`), 1);
      addGroup(rawGroups, 'Complete the missing letters and beginning sounds.', [
        ...takeItems(pool.missing, 2, used, `${baseSeed}-ws2m`),
        ...takeItems(pool.phonics, 2, used, `${baseSeed}-ws2p`),
      ], 1);
      addGroup(rawGroups, 'Fill in the blanks using lesson words.', takeItems(pool.fills, 2, used, `${baseSeed}-ws3`), 1);
      addGroup(rawGroups, 'Identify rhyming words and opposites.', [
        ...takeItems(pool.rhymes, 1, used, `${baseSeed}-ws4r`),
        ...takeItems(pool.opposites, 1, used, `${baseSeed}-ws4o`),
      ], 1);
      addGroup(rawGroups, 'Identify the picture and answer the comprehension question.', [
        ...takeItems(pool.pictures, 1, used, `${baseSeed}-ws5p`),
        ...takeItems(pool.passages, 1, used, `${baseSeed}-ws5c`),
      ], 2);
    }
    targetMarks = rawGroups.reduce((s, g) => s + g.items.reduce((a, b) => a + b.marks, 0), 0);
  }

  const backupPool = [
    ...pool.mcqs,
    ...pool.fills,
    ...pool.tfs,
    ...pool.meanings,
    ...pool.missing,
    ...pool.unscrambles,
    ...pool.phonics,
    ...pool.capSmall,
    ...pool.rhymes,
    ...pool.opposites,
    ...pool.shorts,
  ];
  // Guarantee zero duplicate prompts within the same paper (even across MCQ vs Passage fallback)
  const localPaperSigs = new Set<string>();
  const shuffledBackup = seededShuffle(backupPool, `${baseSeed}-dedupe`);
  for (const g of rawGroups) {
    for (let i = 0; i < g.items.length; i += 1) {
      const it = g.items[i];
      const sig = getItemContentSignature(it);
      if (localPaperSigs.has(sig)) {
        const replacement =
          shuffledBackup.find(
            (c) =>
              !localPaperSigs.has(getItemContentSignature(c)) &&
              !used.has(getItemContentSignature(c))
          ) ||
          shuffledBackup.find((c) => !localPaperSigs.has(getItemContentSignature(c)));
        if (replacement) {
          const rSig = getItemContentSignature(replacement);
          g.items[i] = { ...replacement, marks: it.marks };
          localPaperSigs.add(rSig);
          used.add(replacement.dedupeKey);
          used.add(rSig);
        } else {
          localPaperSigs.add(sig);
        }
      } else {
        localPaperSigs.add(sig);
      }
    }
  }

  // Exact target marks balancing for 20-mark and 30-mark papers (pure JS arithmetic!)
  if (paperKind !== 'worksheet') {
    const currentSum = () =>
      rawGroups.reduce((s, g) => s + g.items.reduce((a, b) => a + b.marks, 0), 0);

    // If short, add fresh unique 1-mark items from remaining pools
    let safety = 0;
    while (currentSum() < targetMarks && safety < 20) {
      safety += 1;
      const diff = targetMarks - currentSum();
      let extra = takeItems(backupPool, 1, used, `${baseSeed}-bal-${safety}`, false);
      if (!extra.length) {
        // Pick from backupPool avoiding duplicates within THIS paper!
        const candidate = seededShuffle(backupPool, `${baseSeed}-bal2-${safety}`).find(
          (c) => !localPaperSigs.has(getItemContentSignature(c))
        );
        extra = candidate ? [candidate] : [];
      }
      if (!extra.length) break;
      localPaperSigs.add(getItemContentSignature(extra[0]));
      const addMark = diff >= 2 ? Math.min(1, diff) : 1;
      if (rawGroups.length > 0 && rawGroups[0].items.length < 6) {
        rawGroups[0].items.push({ ...extra[0], marks: addMark });
      } else {
        rawGroups.push({
          instruction: 'Answer the following question.',
          items: [{ ...extra[0], marks: addMark }],
        });
      }
    }

    // If over, trim from last group or adjust trailing item down to exact targetMarks
    safety = 0;
    while (currentSum() > targetMarks && safety < 20) {
      safety += 1;
      const lastGroup = rawGroups[rawGroups.length - 1];
      if (!lastGroup || lastGroup.items.length === 0) break;
      const lastItem = lastGroup.items[lastGroup.items.length - 1];
      const over = currentSum() - targetMarks;
      if (lastItem.marks > over) {
        lastItem.marks -= over;
        break;
      } else {
        lastGroup.items.pop();
        if (lastGroup.items.length === 0) rawGroups.pop();
      }
    }
  }

  const finalGroups: GeneratedQuestionGroup[] = rawGroups.map((g, gIdx) => ({
    romanNumeral: toRoman(gIdx + 1),
    heading: `Q.NO ${toRoman(gIdx + 1)}`,
    instruction: g.instruction,
    totalMarks: g.items.reduce((s, i) => s + i.marks, 0),
    items: g.items.map((it, iIdx) => ({
      ...it,
      id: `${paperKind}-g${gIdx + 1}-q${iIdx + 1}-${hashSeed(it.dedupeKey).toString(36).slice(0, 5)}`,
      questionNumber: 1, // recalculated below
      qNoGroupIndex: gIdx,
    })),
  }));

  const unitNumbers = Array.from(new Set(lessons.map((l) => l.unitNumber))).sort((a, b) => a - b);

  return recalculateAndValidatePaper({
    id: `c1eng-${paperKind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    pdfId: CLASS_1_ENGLISH_PDF_ID,
    schoolName: SCHOOL_HEADER_DEFAULT.schoolName,
    className: SCHOOL_HEADER_DEFAULT.className,
    subjectName: SCHOOL_HEADER_DEFAULT.subjectName,
    academicYear: SCHOOL_HEADER_DEFAULT.academicYear,
    paperKind,
    worksheetMode: paperKind === 'worksheet' ? worksheetMode : undefined,
    title,
    subtitle,
    targetMarks,
    durationMinutes,
    timeLabel: durationMinutes === 60 ? '1 Hour' : `${durationMinutes} Minutes`,
    paperDate,
    selectedUnitNumbers: unitNumbers,
    selectedLessonKeys: lessons.map((l) => l.lessonKey),
    selectedLessonTitles: lessons.map((l) => l.titleEn),
    useAlphaSubLabels,
    groups: finalGroups,
    createdAtIso: new Date().toISOString(),
  });
}

export function generateClass1EnglishPaper(params: {
  paperKind: PaperKind;
  worksheetMode?: WorksheetMode;
  selectedLessonKeys: string[];
  paperDate: string;
  useAlphaSubLabels?: boolean;
  seedSuffix?: string;
}): GeneratedEnglishPaper {
  const lessons = CLASS_1_ENGLISH_LESSONS.filter((l) =>
    params.selectedLessonKeys.includes(l.lessonKey)
  );
  return buildInternalPaper({
    paperKind: params.paperKind,
    worksheetMode: params.worksheetMode,
    selectedLessons: lessons.length ? lessons : [CLASS_1_ENGLISH_LESSONS[0]],
    paperDate: params.paperDate,
    useAlphaSubLabels: Boolean(params.useAlphaSubLabels),
    seedSuffix: params.seedSuffix,
  });
}

/**
 * Generates Paper 1 (Easy), Paper 2 (Medium), and Paper 3 (Difficult) — each exactly 20 Marks
 * and guaranteed to share distinct, non-overlapping questions as far as textbook content allows!
 */
export function generateThreeIndependent20MarkPapers(params: {
  selectedLessonKeys: string[];
  paperDate: string;
  useAlphaSubLabels?: boolean;
  seedSuffix?: string;
}): {
  easy: GeneratedEnglishPaper;
  medium: GeneratedEnglishPaper;
  difficult: GeneratedEnglishPaper;
} {
  const lessons = CLASS_1_ENGLISH_LESSONS.filter((l) =>
    params.selectedLessonKeys.includes(l.lessonKey)
  );
  const targetLessons = lessons.length ? lessons : [CLASS_1_ENGLISH_LESSONS[0]];
  const sharedUsed = new Set<string>();

  const easy = buildInternalPaper({
    paperKind: 'paper_20_easy',
    selectedLessons: targetLessons,
    paperDate: params.paperDate,
    useAlphaSubLabels: Boolean(params.useAlphaSubLabels),
    sharedUsedKeys: sharedUsed,
    seedSuffix: `${params.seedSuffix || ''}-p1`,
  });
  const medium = buildInternalPaper({
    paperKind: 'paper_20_medium',
    selectedLessons: targetLessons,
    paperDate: params.paperDate,
    useAlphaSubLabels: Boolean(params.useAlphaSubLabels),
    sharedUsedKeys: sharedUsed,
    seedSuffix: `${params.seedSuffix || ''}-p2`,
  });
  const difficult = buildInternalPaper({
    paperKind: 'paper_20_difficult',
    selectedLessons: targetLessons,
    paperDate: params.paperDate,
    useAlphaSubLabels: Boolean(params.useAlphaSubLabels),
    sharedUsedKeys: sharedUsed,
    seedSuffix: `${params.seedSuffix || ''}-p3`,
  });

  return { easy, medium, difficult };
}

/** Pure TypeScript LO-wise post-evaluation performance analysis! */
export function calculateLoPerformanceAnalysis(
  paper: GeneratedEnglishPaper,
  scoredMarksByQId: Record<string, number>
): Array<{
  learningOutcome: LearningOutcomeCategory;
  maxMarks: number;
  scoredMarks: number;
  percentage: number;
  level: 'Strong' | 'Developing' | 'Needs Support';
}> {
  const agg = new Map<LearningOutcomeCategory, { max: number; scored: number }>();
  for (const g of paper.groups) {
    for (const q of g.items) {
      const rawScore = Number(scoredMarksByQId[q.id]);
      const clamped = Number.isFinite(rawScore)
        ? Math.min(q.marks, Math.max(0, rawScore))
        : 0;
      const prev = agg.get(q.learningOutcome) || { max: 0, scored: 0 };
      agg.set(q.learningOutcome, {
        max: prev.max + q.marks,
        scored: prev.scored + clamped,
      });
    }
  }
  return ALL_LO_CATEGORIES.filter((lo) => agg.has(lo)).map((lo) => {
    const { max, scored } = agg.get(lo)!;
    const pct = max > 0 ? Math.round((scored / max) * 1000) / 10 : 0;
    return {
      learningOutcome: lo,
      maxMarks: max,
      scoredMarks: scored,
      percentage: pct,
      level: pct >= 75 ? 'Strong' : pct >= 50 ? 'Developing' : 'Needs Support',
    };
  });
}

/**
 * Formats exact Indian school exam-paper marks formula for a Main Q.NO group,
 * e.g. "5 × 1 = 5", "4 × 1 = 4", "3 × 2 = 6", or mixed "2 × 1 + 1 × 2 = 4".
 */
export function formatGroupMarksFormula(group: GeneratedQuestionGroup): string {
  if (
    group.items.length === 1 &&
    group.items[0].questionType === 'match_pairs' &&
    group.items[0].matchPairs &&
    group.items[0].matchPairs.length > 0
  ) {
    const pairCount = group.items[0].matchPairs.length;
    if (group.totalMarks === pairCount) {
      return `${pairCount} × 1 = ${group.totalMarks}`;
    }
    const perPair = group.totalMarks / pairCount;
    if (Number.isInteger(perPair)) {
      return `${pairCount} × ${perPair} = ${group.totalMarks}`;
    }
  }

  const byMark = new Map<number, number>();
  for (const item of group.items) {
    byMark.set(item.marks, (byMark.get(item.marks) || 0) + 1);
  }
  const entries = Array.from(byMark.entries()).sort((a, b) => a[0] - b[0]);
  if (entries.length === 1) {
    const [markVal, count] = entries[0];
    return `${count} × ${markVal} = ${group.totalMarks}`;
  }
  const lhs = entries.map(([markVal, count]) => `${count} × ${markVal}`).join(' + ');
  return `${lhs} = ${group.totalMarks}`;
}

function estimateGroupVisualHeight(group: GeneratedQuestionGroup): number {
  let h = 34; // Q.NO header bar
  for (const q of group.items) {
    if (q.questionType === 'match_pairs' && q.matchPairs?.length) {
      const hasImg = q.matchPairs.some((p) => Boolean(p.imageUrl));
      h += 28 + q.matchPairs.length * (hasImg ? 48 : 26);
    } else if (q.questionType === 'drawing') {
      h += 120;
    } else if (q.imageUrl) {
      h += 76;
    } else {
      let qh = 26;
      if (q.passageText) qh += 44;
      if (q.wordBank?.length) qh += 20;
      if (q.options?.length) {
        qh += q.options.length > 2 ? 32 : 18;
      } else {
        qh += (q.linesForAnswer || (q.marks >= 2 ? 2 : 1)) * 22;
      }
      h += qh;
    }
  }
  return h;
}

/**
 * Splits a paper's Q.NO groups cleanly across 2 A4 pages without ever breaking
 * inside a Main Q.NO group. Accounts for the taller official school header &
 * marks evaluation box on Page 1.
 */
export function splitGroupsForTwoPages(
  groups: GeneratedQuestionGroup[]
): { page1: GeneratedQuestionGroup[]; page2: GeneratedQuestionGroup[] } {
  if (groups.length <= 1) {
    return { page1: groups, page2: [] };
  }
  const headerOverhead = 185; // Official school header + metadata + marks grid
  const footerReserve = 75; // Signatures + All the best strip on Page 2
  const heights = groups.map(estimateGroupVisualHeight);
  const totalContent = heights.reduce((s, h) => s + h, 0);

  let bestIdx = Math.ceil(groups.length / 2);
  let bestDiff = Infinity;
  let running = 0;

  for (let i = 0; i < groups.length - 1; i += 1) {
    running += heights[i];
    const p1Load = headerOverhead + running;
    const p2Load = 44 + (totalContent - running) + footerReserve;
    const diff = Math.abs(p1Load - p2Load);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i + 1;
    }
  }

  return {
    page1: groups.slice(0, bestIdx),
    page2: groups.slice(bestIdx),
  };
}

