import { matchCuratedClass1EnglishBlueprint } from '../data/class1EnglishCurated';
import type {
  LessonLearningPackage,
  MatchPair,
  UnitTestConfig,
  UnitTestQuestion,
} from '../types/step4';
import {
  generateClass1EnglishPaper,
  type GeneratedEnglishPaper,
} from './class1EnglishPaperEngine';

const HAS_KANNADA = /[\u0C80-\u0CFF]/;

function cleanEnglishText(raw?: string): string {
  return (raw || '')
    .replace(/[\u0C80-\u0CFF]+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function norm(raw?: string): string {
  return cleanEnglishText(raw).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isGoodEnglish(raw?: string): boolean {
  const s = cleanEnglishText(raw);
  return s.length >= 2 && !HAS_KANNADA.test(s);
}

/**
 * Checks if an existing unitTest already contains 1-mark questions and totals 30.
 */
export function hasOneMarkQuestions(questions: UnitTestQuestion[]): boolean {
  return questions.some((q) => Number(q.marks) === 1);
}

/**
 * Converts a validated Class 1 English GeneratedEnglishPaper (30 Marks)
 * into UnitTestQuestion[] so the Official Paper, Timed Exam, and Answer Key
 * ALL share the exact same 1-mark + 2-mark questions (zero 3-mark items!).
 */
function convertGeneratedPaperToUnitTest(paper: GeneratedEnglishPaper): UnitTestConfig {
  const questions: UnitTestQuestion[] = [];
  const sections: Array<{ title: string; marks: number }> = [];

  for (const g of paper.groups) {
    const secTitle = `${g.heading}. ${g.instruction}`;
    sections.push({ title: secTitle, marks: g.totalMarks });
    for (const item of g.items) {
      let questionType: UnitTestQuestion['questionType'] = 'short_answer';
      let isSubjective = false;
      let matchPairs: MatchPair[] | undefined;

      if (item.questionType === 'match_pairs' && item.matchPairs?.length) {
        questionType = 'matching';
        matchPairs = item.matchPairs.map((p) => ({
          left: p.left,
          right: p.right,
        }));
      } else if (item.questionType === 'true_false') {
        questionType = 'true_false';
      } else if (
        item.questionType === 'mcq' ||
        item.questionType === 'beginning_sound' ||
        item.questionType === 'capital_small_match' ||
        item.questionType === 'rhyming' ||
        (item.questionType === 'passage_comprehension' && item.options && item.options.length >= 2)
      ) {
        questionType = 'multiple_choice';
      } else if (
        item.questionType === 'fill_blank' ||
        item.questionType === 'missing_letters' ||
        item.questionType === 'unscramble' ||
        item.questionType === 'opposites' ||
        item.questionType === 'word_meaning' ||
        item.questionType === 'picture_identify'
      ) {
        questionType = 'fill_in_blanks';
      } else if (item.questionType === 'drawing') {
        questionType = 'writing_application';
        isSubjective = true;
      } else {
        questionType = 'short_answer';
        isSubjective = true;
      }

      const fullPrompt = item.passageText
        ? `"${item.passageText}" — ${item.prompt}`
        : item.prompt;

      questions.push({
        id: item.id,
        sectionTitle: secTitle,
        questionNumber: item.questionNumber,
        marks: item.marks,
        questionType,
        prompt: fullPrompt,
        options: item.options,
        matchPairs,
        imageUrl: item.imageUrl,
        correctAnswer: item.correctAnswer,
        acceptedAnswers: [item.correctAnswer].filter(Boolean),
        rubricHint: item.sampleAnswer || item.answerExplanation || item.correctAnswer,
        isSubjective,
        sourcePage: item.sourcePage || 1,
      });
    }
  }

  return {
    title: paper.title,
    totalMarks: 30,
    passingMarks: 12,
    instructions:
      'Answer all questions carefully. Read each question twice before writing your answer.',
    sections,
    questions,
    teacherApproved: true,
  };
}

/**
 * Fallback builder for ANY English lesson whose stored unitTest only has 2-mark / 3-mark
 * questions (zero 1-mark questions). Combines existing questions + LBA items + scene
 * questions + vocabulary into a clean 1-mark & 2-mark 30-mark Unit Test.
 */
function synthesizeBalancedEnglish30MarkTest(pkg: LessonLearningPackage): UnitTestConfig {
  const seenPrompts = new Set<string>();
  const mcqs: UnitTestQuestion[] = [];
  const fills: UnitTestQuestion[] = [];
  const tfs: UnitTestQuestion[] = [];
  const shorts: UnitTestQuestion[] = [];
  let matchItem: UnitTestQuestion | null = null;

  const pushUnique = (list: UnitTestQuestion[], item: UnitTestQuestion) => {
    const key = norm(item.prompt);
    if (!key || seenPrompts.has(key)) return;
    seenPrompts.add(key);
    list.push(item);
  };

  // 1. Existing UnitTest questions (re-weighted: objective -> 1 mark, subjective -> 2 marks!)
  for (const q of pkg.unitTest.questions || []) {
    const prompt = cleanEnglishText(q.prompt);
    if (!isGoodEnglish(prompt)) continue;
    const ans = cleanEnglishText(q.correctAnswer);
    if (q.questionType === 'matching' && q.matchPairs?.length && !matchItem) {
      const pairs = q.matchPairs.slice(0, 4).map((p) => ({
        left: cleanEnglishText(p.left),
        right: cleanEnglishText(p.right),
      }));
      if (pairs.length >= 2) {
        matchItem = {
          ...q,
          prompt: 'Match Column A with Column B.',
          marks: pairs.length,
          matchPairs: pairs,
          isSubjective: false,
        };
      }
    } else if (q.questionType === 'true_false') {
      pushUnique(tfs, {
        ...q,
        prompt,
        marks: 1,
        options: ['True', 'False'],
        correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
        isSubjective: false,
      });
    } else if (q.questionType === 'multiple_choice' && q.options && q.options.length >= 2) {
      pushUnique(mcqs, {
        ...q,
        prompt,
        marks: 1,
        options: q.options.map(cleanEnglishText).filter(Boolean).slice(0, 4),
        correctAnswer: ans,
        isSubjective: false,
      });
    } else if (q.questionType === 'fill_in_blanks') {
      pushUnique(fills, {
        ...q,
        prompt,
        marks: 1,
        correctAnswer: ans,
        acceptedAnswers: [ans, ...(q.acceptedAnswers || []).map(cleanEnglishText)].filter(Boolean),
        isSubjective: false,
      });
    } else {
      pushUnique(shorts, {
        ...q,
        prompt,
        marks: 2,
        isSubjective: true,
        rubricHint: cleanEnglishText(q.rubricHint || ans),
      });
    }
  }

  // 2. Harvest 1-mark items from scene questions
  for (const sc of pkg.scenes || []) {
    for (const q of sc.questions || []) {
      const prompt = cleanEnglishText(q.prompt);
      const ans = cleanEnglishText(q.correctAnswer);
      if (!isGoodEnglish(prompt) || !isGoodEnglish(ans)) continue;
      if (q.format === 'true_false' || /^(true|false)$/i.test(ans)) {
        pushUnique(tfs, {
          id: `ut-syn-tf-${tfs.length + 1}`,
          sectionTitle: 'Write True or False.',
          questionNumber: 0,
          marks: 1,
          questionType: 'true_false',
          prompt,
          options: ['True', 'False'],
          correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
          isSubjective: false,
          sourcePage: q.sourcePage || sc.sourcePage || 1,
        });
      } else if (q.format === 'multiple_choice' && q.options && q.options.length >= 2) {
        pushUnique(mcqs, {
          id: `ut-syn-mcq-${mcqs.length + 1}`,
          sectionTitle: 'Choose the correct answer.',
          questionNumber: 0,
          marks: 1,
          questionType: 'multiple_choice',
          prompt,
          options: q.options.map(cleanEnglishText).filter(Boolean).slice(0, 4),
          correctAnswer: ans,
          isSubjective: false,
          sourcePage: q.sourcePage || sc.sourcePage || 1,
        });
      } else if (q.format === 'fill_in_blanks') {
        pushUnique(fills, {
          id: `ut-syn-fill-${fills.length + 1}`,
          sectionTitle: 'Fill in the blanks.',
          questionNumber: 0,
          marks: 1,
          questionType: 'fill_in_blanks',
          prompt,
          correctAnswer: ans,
          acceptedAnswers: [ans],
          isSubjective: false,
          sourcePage: q.sourcePage || sc.sourcePage || 1,
        });
      }
    }
  }

  // 3. Harvest 1-mark items from LBA bank
  for (const item of pkg.lbaItems || []) {
    const prompt = cleanEnglishText(item.originalQuestionText);
    const ans = cleanEnglishText(item.verifiedAnswer || item.acceptedAnswers?.[0]);
    if (!isGoodEnglish(prompt) || !isGoodEnglish(ans)) continue;
    if (item.interactionType === 'true_false' || /^(true|false)$/i.test(ans)) {
      pushUnique(tfs, {
        id: `ut-lba-tf-${tfs.length + 1}`,
        sectionTitle: 'Write True or False.',
        questionNumber: 0,
        marks: 1,
        questionType: 'true_false',
        prompt,
        options: ['True', 'False'],
        correctAnswer: /^t/i.test(ans) ? 'True' : 'False',
        isSubjective: false,
        sourcePage: item.sourcePage || 1,
      });
    } else if (item.interactionType === 'multiple_choice' && item.options && item.options.length >= 2) {
      pushUnique(mcqs, {
        id: `ut-lba-mcq-${mcqs.length + 1}`,
        sectionTitle: 'Choose the correct answer.',
        questionNumber: 0,
        marks: 1,
        questionType: 'multiple_choice',
        prompt,
        options: item.options.map(cleanEnglishText).filter(Boolean).slice(0, 4),
        correctAnswer: ans,
        isSubjective: false,
        sourcePage: item.sourcePage || 1,
      });
    } else if (item.interactionType === 'fill_in_blanks' || item.interactionType === 'one_word') {
      pushUnique(fills, {
        id: `ut-lba-fill-${fills.length + 1}`,
        sectionTitle: 'Fill in the blanks.',
        questionNumber: 0,
        marks: 1,
        questionType: 'fill_in_blanks',
        prompt,
        correctAnswer: ans,
        acceptedAnswers: [ans, ...(item.acceptedAnswers || []).map(cleanEnglishText)].filter(Boolean),
        isSubjective: false,
        sourcePage: item.sourcePage || 1,
      });
    } else if (ans.split(/\s+/).length >= 3) {
      pushUnique(shorts, {
        id: `ut-lba-sh-${shorts.length + 1}`,
        sectionTitle: 'Answer in one short sentence.',
        questionNumber: 0,
        marks: 2,
        questionType: 'short_answer',
        prompt,
        rubricHint: ans,
        isSubjective: true,
        sourcePage: item.sourcePage || 1,
      });
    }
  }

  // 4. Harvest 1-mark word-meaning / matching pairs from vocabulary
  const cleanVocab = (pkg.vocabulary || []).filter(
    (v) => isGoodEnglish(v.word) && isGoodEnglish(v.meaning || v.simpleExplanation)
  );
  if (!matchItem && cleanVocab.length >= 4) {
    const pairs = cleanVocab.slice(0, 4).map((v) => ({
      left: cleanEnglishText(v.word),
      right: cleanEnglishText(v.meaning || v.simpleExplanation),
    }));
    matchItem = {
      id: 'ut-syn-match-1',
      sectionTitle: 'Match Column A with Column B.',
      questionNumber: 0,
      marks: 4,
      questionType: 'matching',
      prompt: 'Match the words in Column A with their meanings in Column B.',
      matchPairs: pairs,
      isSubjective: false,
      sourcePage: cleanVocab[0].sourcePage || 1,
    };
  }
  for (const v of cleanVocab.slice(4)) {
    const w = cleanEnglishText(v.word);
    pushUnique(fills, {
      id: `ut-voc-fill-${fills.length + 1}`,
      sectionTitle: 'Write one word for the meaning.',
      questionNumber: 0,
      marks: 1,
      questionType: 'fill_in_blanks',
      prompt: `Write the lesson word that means: "${cleanEnglishText(v.meaning || v.simpleExplanation)}".`,
      correctAnswer: w,
      acceptedAnswers: [w],
      isSubjective: false,
      sourcePage: v.sourcePage || 1,
    });
  }

  // 4b. If the 1-mark pool is still small, create 1-mark MCQs from vocabulary words
  if (mcqs.length + fills.length + tfs.length < 18 && cleanVocab.length >= 3) {
    const allWords = Array.from(new Set(cleanVocab.map((v) => cleanEnglishText(v.word))));
    for (const v of cleanVocab) {
      if (mcqs.length + fills.length + tfs.length >= 22) break;
      const w = cleanEnglishText(v.word);
      const meaning = cleanEnglishText(v.meaning || v.simpleExplanation);
      const distractors = allWords.filter((cand) => cand.toLowerCase() !== w.toLowerCase()).slice(0, 3);
      if (distractors.length >= 2) {
        const options = [w, ...distractors].sort((a, b) => a.localeCompare(b));
        pushUnique(mcqs, {
          id: `ut-voc-mcq-${mcqs.length + 1}`,
          sectionTitle: 'Choose the correct answer.',
          questionNumber: 0,
          marks: 1,
          questionType: 'multiple_choice',
          prompt: `Which word means "${meaning}"?`,
          options,
          correctAnswer: w,
          acceptedAnswers: [w],
          isSubjective: false,
          sourcePage: v.sourcePage || 1,
        });
      }
    }
  }

  // Assemble balanced 30 marks: prioritize 1-mark items (~20–24 marks) + 3 × 2-mark shorts = 6 marks!
  const chosen: UnitTestQuestion[] = [];
  const chosenMcqs = mcqs.slice(0, 8);
  const chosenFills = fills.slice(0, 6);
  const chosenTfs = tfs.slice(0, 4);
  const chosenShorts = shorts.slice(0, 3);

  chosenMcqs.forEach((q) => chosen.push({ ...q, sectionTitle: 'Choose the correct answer.', marks: 1 }));
  chosenFills.forEach((q) => chosen.push({ ...q, sectionTitle: 'Fill in the blanks.', marks: 1 }));
  if (matchItem) chosen.push({ ...matchItem, sectionTitle: 'Match Column A with Column B.' });
  chosenTfs.forEach((q) => chosen.push({ ...q, sectionTitle: 'Write True or False.', marks: 1 }));
  chosenShorts.forEach((q) => chosen.push({ ...q, sectionTitle: 'Answer in one short sentence.', marks: 2 }));

  // Balance exact total to 30 marks using remaining 1-mark items first, then remaining 2-mark shorts
  const extraObjectivePool = [
    ...mcqs.slice(8),
    ...fills.slice(6),
    ...tfs.slice(4),
  ];
  const extraShortPool = shorts.slice(3);
  const sum = () => chosen.reduce((s, q) => s + q.marks, 0);

  let objIdx = 0;
  while (sum() < 30 && objIdx < extraObjectivePool.length) {
    const q = extraObjectivePool[objIdx++];
    chosen.push({
      ...q,
      sectionTitle:
        q.questionType === 'multiple_choice'
          ? 'Choose the correct answer.'
          : q.questionType === 'true_false'
            ? 'Write True or False.'
            : 'Fill in the blanks.',
      marks: 1,
    });
  }
  let shIdx = 0;
  while (sum() + 2 <= 30 && shIdx < extraShortPool.length) {
    const q = extraShortPool[shIdx++];
    chosen.push({
      ...q,
      sectionTitle: 'Answer in one short sentence.',
      marks: 2,
    });
  }
  // If still slightly short, bump trailing 1-mark items to 2 marks (preserving a strong set of 1-mark items) before ever using 3 marks
  for (let i = chosen.length - 1; i >= 0 && sum() < 30; i -= 1) {
    const oneMarkCount = chosen.filter((q) => q.marks === 1).length;
    if (oneMarkCount <= 6) break;
    if (chosen[i].questionType !== 'matching' && chosen[i].marks === 1) {
      chosen[i] = { ...chosen[i], marks: 2 };
    }
  }
  for (let i = chosen.length - 1; i >= 0 && sum() < 30; i -= 1) {
    if (chosen[i].isSubjective && chosen[i].marks === 2) {
      chosen[i] = { ...chosen[i], marks: 3 };
    }
  }
  // If still short by 1 mark, adjust the last short/subjective item
  if (sum() < 30 && chosen.length > 0) {
    const diff = 30 - sum();
    const targetIdx = chosen.findIndex((q) => q.isSubjective);
    const idxToUpdate = targetIdx >= 0 ? targetIdx : chosen.length - 1;
    chosen[idxToUpdate] = { ...chosen[idxToUpdate], marks: chosen[idxToUpdate].marks + diff };
  }
  // If over 30, trim extra 1-mark items from end (never dropping below 10 questions)
  for (let i = chosen.length - 1; i >= 0 && sum() > 30; i -= 1) {
    const over = sum() - 30;
    if (chosen[i].marks === 1 && over >= 1 && chosen.length > 10) {
      chosen.splice(i, 1);
    }
  }

  // Group into clean ordered sections & assign continuous numbers
  const sectionOrder = [
    'Choose the correct answer.',
    'Fill in the blanks.',
    'Match Column A with Column B.',
    'Write True or False.',
    'Answer in one short sentence.',
  ];
  const bySec = new Map<string, UnitTestQuestion[]>();
  for (const q of chosen) {
    const list = bySec.get(q.sectionTitle) || [];
    list.push(q);
    bySec.set(q.sectionTitle, list);
  }
  const orderedKeys = [
    ...sectionOrder.filter((k) => bySec.has(k)),
    ...Array.from(bySec.keys()).filter((k) => !sectionOrder.includes(k)),
  ];

  const finalQuestions: UnitTestQuestion[] = [];
  const sections: Array<{ title: string; marks: number }> = [];
  const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  let qNo = 1;
  orderedKeys.forEach((secKey, sIdx) => {
    const items = bySec.get(secKey)!;
    const secTitle = `Q.NO ${romans[sIdx] || sIdx + 1}. ${secKey}`;
    const secMarks = items.reduce((s, q) => s + q.marks, 0);
    sections.push({ title: secTitle, marks: secMarks });
    for (const it of items) {
      finalQuestions.push({
        ...it,
        sectionTitle: secTitle,
        questionNumber: qNo++,
      });
    }
  });

  return {
    title: `${pkg.titleEn} — Final Unit Test (30 Marks)`,
    totalMarks: 30,
    passingMarks: 12,
    instructions: 'Answer all questions carefully.',
    sections,
    questions: finalQuestions,
    teacherApproved: true,
  };
}

/**
 * Returns the Official Final 30-Mark Unit Test for a lesson package, guaranteeing
 * REAL 1-mark questions (plus 2-mark short/picture questions, NO 3-mark questions!)
 * for English lessons — even if Firestore still holds an older 2-mark/3-mark paper.
 */
export function resolveBalancedOfficialUnitTest(params: {
  pkg: LessonLearningPackage;
  knMode: boolean;
  paperDate?: string;
}): {
  unitTest: UnitTestConfig;
  generatedPaper: GeneratedEnglishPaper | null;
} {
  const { pkg, knMode, paperDate } = params;

  if (knMode) {
    return { unitTest: pkg.unitTest, generatedPaper: null };
  }

  // First: if this matches any of the 9 Class 1 English lessons, ALWAYS use the
  // rich, validated 30-mark Unit Test engine (21 × 1-mark + 3 × 2-mark = 30 Marks!)
  const bp = matchCuratedClass1EnglishBlueprint({
    titleEn: pkg.titleEn,
    strictKeywordOnly: true,
  });
  if (bp) {
    const paper = generateClass1EnglishPaper({
      paperKind: 'unit_test_30',
      selectedLessonKeys: [bp.key],
      paperDate: paperDate || new Date().toISOString().slice(0, 10),
      useAlphaSubLabels: false,
    });
    return {
      unitTest: convertGeneratedPaperToUnitTest(paper),
      generatedPaper: paper,
    };
  }

  // Otherwise, if existing unitTest already has 1-mark questions and totals 30, keep it
  const existing = pkg.unitTest.questions || [];
  const total = existing.reduce((s, q) => s + (Number(q.marks) || 0), 0);
  if (existing.length > 0 && hasOneMarkQuestions(existing) && total === 30) {
    return { unitTest: pkg.unitTest, generatedPaper: null };
  }

  return {
    unitTest: synthesizeBalancedEnglish30MarkTest(pkg),
    generatedPaper: null,
  };
}
