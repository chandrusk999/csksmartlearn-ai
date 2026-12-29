import type {
  LessonLearningPackage,
  QuestionBankMarks,
  QuestionBankQuestion,
} from '../types/step4';
import { getPictureReadingScenesForLesson } from '../data/pictureReadingScenes';
import { resolveVisualKey } from '../components/student/PictureVisuals';
import { isStrictLessonVocabImage } from './studentTextbookMedia';
import { isKannadaPackage } from './kannadaSubject';

function inferExerciseMarks(
  interactionType: string,
  prompt: string,
  hasExpectedShortAnswer: boolean
): QuestionBankMarks {
  if (interactionType === 'speaking') return 0;
  if (interactionType === 'drawing') return 4;
  if (
    interactionType === 'multiple_choice' ||
    interactionType === 'picture_identification' ||
    interactionType === 'true_false'
  ) {
    return 1;
  }
  if (
    interactionType === 'fill_in_blanks' ||
    (interactionType === 'text_entry' && hasExpectedShortAnswer && prompt.length < 110)
  ) {
    return 1;
  }
  if (
    interactionType === 'matching' ||
    interactionType === 'drag_and_drop' ||
    interactionType === 'sequencing'
  ) {
    return prompt.length > 150 ? 3 : 2;
  }
  if (interactionType === 'open_response') {
    if (prompt.length >= 160) return 4;
    if (prompt.length >= 95) return 3;
    return 2;
  }
  return prompt.length >= 120 ? 3 : 2;
}

function inferUnitTestMarks(rawMarks: number): QuestionBankMarks {
  if (rawMarks <= 1) return 1;
  if (rawMarks === 2) return 2;
  if (rawMarks === 3) return 3;
  return 4;
}

function normalizeKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s.,!?;:'"()]+/g, ' ');
}

/**
 * Builds a comprehensive, joyful, lesson-scoped Question Bank grounded in ALL
 * parts of the selected LessonLearningPackage:
 * - Oral Questions (marks: 0) — speak-aloud, picture-talk, recite, and teacher prompts
 * - 1-Mark Questions (marks: 1) — MCQs, True/False, Fill-in-the-blanks, Picture reading,
 *   Vocabulary meanings, Game quizzes, and LBA objective questions (MAXIMUM coverage!)
 * - 2-Marks Questions (marks: 2) — short answers, matching, sequencing, grammar & 2-line checks
 * - 3-Mark & 4-Mark Questions — deeper reasoning, scene explanations & summaries
 */
export function buildLessonQuestionBank(
  pkg: LessonLearningPackage
): QuestionBankQuestion[] {
  const items: QuestionBankQuestion[] = [];
  const seenPrompts = new Set<string>();
  // STRICT: Use subject language ONLY (never trigger Kannada from pkg.titleKn on English lessons!)
  const isKn = isKannadaPackage(pkg);
  const strictImg = (url?: string): string | undefined =>
    url && isStrictLessonVocabImage(url, pkg) ? url : undefined;

  const rawPrimary =
    pkg.scenes.find((s) => s.image?.publicUrl)?.image?.publicUrl ||
    pkg.scenes[0]?.images?.[0]?.publicUrl;
  const primaryImage = strictImg(rawPrimary);

  const prScenes = getPictureReadingScenesForLesson({
    lessonId: pkg.lessonId,
    titleEn: pkg.titleEn,
    titleKn: pkg.titleKn,
    subjectId: pkg.subjectId,
  });

  const pushUnique = (item: QuestionBankQuestion) => {
    const key = `${item.marks}:${normalizeKey(item.prompt)}`;
    if (!item.prompt.trim() || seenPrompts.has(key)) return;
    seenPrompts.add(key);
    items.push(item);
  };

  // ===========================================================================
  // 0. ORAL QUESTIONS (marks: 0) — Fun Speaking, Picture-Talk & Recitation!
  // ===========================================================================
  for (const sc of pkg.scenes) {
    const scImg = sc.image?.publicUrl || sc.images?.[0]?.publicUrl || primaryImage;

    // Preparatory warm-up speaking prompts
    if (sc.preparatoryActivity?.prompts?.length) {
      sc.preparatoryActivity.prompts.slice(0, 3).forEach((p, idx) => {
        pushUnique({
          id: `qb-oral-prep-${sc.id}-${idx}`,
          lessonId: pkg.lessonId,
          unitId: pkg.unitId,
          classId: pkg.classId,
          subjectId: pkg.subjectId,
          lessonTitleEn: pkg.titleEn,
          lessonTitleKn: pkg.titleKn,
          marks: 0,
          origin: 'original_textbook',
          isOral: true,
          categoryLabel: 'Oral Warm-Up · Speak Aloud',
          categoryLabelKn: isKn ? 'ಮೌಖಿಕ ಅಭ್ಯಾಸ · ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ' : undefined,
          prompt: p,
          promptKn: isKn ? p : undefined,
          instructions: isKn
            ? 'ಚಿತ್ರವನ್ನು ನೋಡಿ, ಶಿಕ್ಷಕರು ಅಥವಾ ಪೋಷಕರೊಂದಿಗೆ ಗಟ್ಟಿಯಾಗಿ ಉತ್ತರ ಹೇಳಿ!'
            : 'Look at the picture and say your answer out loud with a big smile!',
          sourcePage: sc.sourcePage,
          imageUrl: strictImg(scImg),
          expectedAnswer: sc.simpleExplanation,
          expectedAnswerKn: isKn ? sc.kannadaSupport : undefined,
          teacherTip: isKn
            ? 'ಮಕ್ಕಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸಿ ಸ್ವಂತ ವಾಕ್ಯದಲ್ಲಿ ಮಾತನಾಡಲು ಬಿಡಿ.'
            : 'Encourage children to speak in full, cheerful sentences and clap for every try!',
        });
      });
    }

    // Scene interactive read-aloud / speaking prompts
    if (sc.interactiveActivity?.prompts?.length) {
      sc.interactiveActivity.prompts.slice(0, 2).forEach((p, idx) => {
        pushUnique({
          id: `qb-oral-act-${sc.id}-${idx}`,
          lessonId: pkg.lessonId,
          unitId: pkg.unitId,
          classId: pkg.classId,
          subjectId: pkg.subjectId,
          lessonTitleEn: pkg.titleEn,
          lessonTitleKn: pkg.titleKn,
          marks: 0,
          origin: 'additional_practice',
          isOral: true,
          categoryLabel: sc.interactiveActivity.title || 'Action & Speak',
          categoryLabelKn: isKn ? 'ಅಭಿನಯ ಮತ್ತು ಮಾತು' : undefined,
          prompt: p,
          promptKn: isKn ? p : undefined,
          instructions: sc.interactiveActivity.instructions,
          sourcePage: sc.sourcePage,
          imageUrl: strictImg(scImg),
          expectedAnswer: sc.interactiveActivity.expectedTakeaway,
          expectedAnswerKn: isKn ? sc.kannadaSupport : undefined,
          teacherTip: sc.interactiveActivity.instructions,
        });
      });
    }

    // Poem recitation / Story retell oral question per scene
    if (sc.originalSourceText) {
      pushUnique({
        id: `qb-oral-recite-${sc.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 0,
        origin: 'original_textbook',
        isOral: true,
        categoryLabel: pkg.lessonFormat === 'poem' ? 'Recite with Actions' : 'Tell the Story',
        categoryLabelKn: isKn
          ? pkg.lessonFormat === 'poem'
            ? 'ಅಭಿನಯದೊಂದಿಗೆ ಪದ್ಯ ಹಾಡಿ'
            : 'ಕಥೆಯನ್ನು ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಹೇಳಿ'
          : undefined,
        prompt:
          pkg.lessonFormat === 'poem'
            ? isKn
              ? `“${sc.titleKn || sc.title}” ಚರಣವನ್ನು ರಾಗವಾಗಿ ಮತ್ತು ಅಭಿನಯದೊಂದಿಗೆ ಹಾಡಿ.`
              : `Sing or recite “${sc.title}” aloud with happy actions!`
            : isKn
              ? `“${sc.titleKn || sc.title}” ದೃಶ್ಯದಲ್ಲಿ ಏನಾಯಿತು ಎಂದು 2 ವಾಕ್ಯಗಳಲ್ಲಿ ಹೇಳಿ.`
              : `Look at the picture and tell what happened in “${sc.title}” in 2 sentences!`,
        promptKn: isKn
          ? pkg.lessonFormat === 'poem'
            ? `“${sc.titleKn || sc.title}” ಚರಣವನ್ನು ರಾಗವಾಗಿ ಮತ್ತು ಅಭಿನಯದೊಂದಿಗೆ ಹಾಡಿ.`
            : `“${sc.titleKn || sc.title}” ದೃಶ್ಯದಲ್ಲಿ ಏನಾಯಿತು ಎಂದು 2 ವಾಕ್ಯಗಳಲ್ಲಿ ಹೇಳಿ.`
          : undefined,
        sourcePage: sc.sourcePage,
        imageUrl: strictImg(scImg),
        expectedAnswer: sc.simpleExplanation,
        expectedAnswerKn: isKn ? sc.kannadaSupport : undefined,
        teacherTip: isKn
          ? 'ಗುಂಪಾಗಿ ಹಾಡಿಸಿ ಅಥವಾ ಹೇಳಿಸಿ; ಉತ್ತರಿಸಿದ ಮೇಲೆ ಸ್ಟಾರ್ ನೀಡಿ.'
          : 'Let students recite together first, then celebrate volunteers with a star!',
      });
    }
  }

  // Oral Picture Reading teacher prompts & "Point and say" questions
  for (const pr of prScenes) {
    for (const hs of pr.hotspots.slice(0, 6)) {
      if (hs.teacherPromptEn || hs.teacherPromptKn) {
        pushUnique({
          id: `qb-oral-pr-tp-${hs.id}`,
          lessonId: pkg.lessonId,
          unitId: pkg.unitId,
          classId: pkg.classId,
          subjectId: pkg.subjectId,
          lessonTitleEn: pkg.titleEn,
          lessonTitleKn: pkg.titleKn,
          marks: 0,
          origin: 'additional_practice',
          isOral: true,
          categoryLabel: 'Picture Talk · Oral',
          categoryLabelKn: isKn ? 'ಚಿತ್ರ ನೋಡಿ ಮಾತನಾಡಿ' : undefined,
          prompt: isKn
            ? hs.teacherPromptKn || hs.teacherPromptEn || `ಚಿತ್ರದಲ್ಲಿ ${hs.labelKn} ತೋರಿಸಿ ಒಂದು ವಾಕ್ಯ ಹೇಳಿ.`
            : hs.teacherPromptEn || `Point to the ${hs.labelEn} and say a sentence about it!`,
          promptKn: isKn ? hs.teacherPromptKn || hs.sentenceKn : undefined,
          imageUrl: strictImg(pr.imageUrl),
          expectedAnswer: isKn ? hs.sentenceKn : hs.sentenceEn,
          expectedAnswerKn: isKn ? hs.sentenceKn : undefined,
          teacherTip: isKn ? hs.explanationKn : hs.explanationEn,
        });
      }
    }
    if (pr.hotspots.length >= 2) {
      const sample = pr.hotspots.slice(0, 3);
      pushUnique({
        id: `qb-oral-pr-spot-${pr.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 0,
        origin: 'additional_practice',
        isOral: true,
        categoryLabel: 'Spot & Name Game (Oral)',
        categoryLabelKn: isKn ? 'ಚಿತ್ರದಲ್ಲಿ ಹುಡುಕಿ ಹೆಸರಿಸಿ' : undefined,
        prompt: isKn
          ? `ಚಿತ್ರದಲ್ಲಿ ${sample.map((s) => s.labelKn).join(', ')} ಎಲ್ಲಿದೆ ಎಂದು ಬೆರಳು ತೋರಿಸಿ ಹೆಸರು ಹೇಳಿ!`
          : `Find and point to the ${sample.map((s) => s.labelEn).join(', ')} in the picture and name them aloud!`,
        promptKn: isKn
          ? `ಚಿತ್ರದಲ್ಲಿ ${sample.map((s) => s.labelKn).join(', ')} ಎಲ್ಲಿದೆ ಎಂದು ಬೆರಳು ತೋರಿಸಿ ಹೆಸರು ಹೇಳಿ!`
          : undefined,
        imageUrl: strictImg(pr.imageUrl),
        expectedAnswer: sample.map((s) => (isKn ? s.labelKn : s.labelEn)).join(', '),
        expectedAnswerKn: isKn ? sample.map((s) => s.labelKn).join(', ') : undefined,
      });
    }
  }

  // Speaking LBA items -> Oral Questions (marks: 0)
  for (const lba of pkg.lbaItems || []) {
    if (lba.interactionType === 'speaking') {
      pushUnique({
        id: `qb-oral-lba-${lba.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 0,
        origin: 'original_textbook',
        isOral: true,
        categoryLabel: lba.sectionTitle || 'LBA Oral Check',
        categoryLabelKn: isKn ? lba.sectionTitle || 'ಮೌಖಿಕ LBA ಪ್ರಶ್ನೆ' : undefined,
        prompt: lba.originalQuestionText,
        promptKn: isKn ? lba.originalQuestionText : undefined,
        sourcePage: lba.sourcePage,
        imageUrl: strictImg(lba.imageUrl),
        expectedAnswer: lba.verifiedAnswer,
        expectedAnswerKn: isKn ? lba.explanationKn : undefined,
        guidanceTip: lba.explanation,
        guidanceTipKn: isKn ? lba.explanationKn : undefined,
      });
    }
  }

  // ===========================================================================
  // 1. ORIGINAL TEXTBOOK EXERCISES (1, 2, 3, or 4 Marks)
  // ===========================================================================
  for (const ex of pkg.textbookExercises) {
    const prompt = ex.originalQuestion?.trim();
    if (!prompt) continue;
    const expectedFromPairs = ex.matchPairs?.length
      ? ex.matchPairs.map((p) => `${p.left} -> ${p.right}`).join('; ')
      : undefined;
    const expectedFromSeq = ex.sequenceItems?.length
      ? ex.sequenceItems.join(' -> ')
      : undefined;
    const expectedAnswer = ex.correctAnswer || expectedFromPairs || expectedFromSeq;
    const marks = inferExerciseMarks(
      ex.interactionType,
      prompt,
      Boolean(ex.correctAnswer && ex.correctAnswer.split(/\s+/).length <= 4)
    );

    pushUnique({
      id: `qb-ex-${ex.id}`,
      lessonId: pkg.lessonId,
      unitId: pkg.unitId,
      classId: pkg.classId,
      subjectId: pkg.subjectId,
      lessonTitleEn: pkg.titleEn,
      lessonTitleKn: pkg.titleKn,
      marks,
      origin: 'original_textbook',
      isOral: marks === 0,
      categoryLabel: ex.sectionTitle || 'Textbook Exercise',
      categoryLabelKn: isKn ? ex.sectionTitle || 'ಪಠ್ಯಪುಸ್ತಕ ಅಭ್ಯಾಸ' : undefined,
      prompt,
      promptKn: isKn ? prompt : undefined,
      instructions: ex.originalInstructions || undefined,
      instructionsKn: isKn ? ex.originalInstructions : undefined,
      sourcePage: ex.sourcePage || undefined,
      imageUrl: strictImg(ex.imageUrl),
      visualKey: ex.visualKey,
      options: ex.options,
      expectedAnswer,
      expectedAnswerKn: isKn ? expectedAnswer : undefined,
      acceptedAnswers: ex.acceptedAnswers,
      guidanceTip: ex.explanation || undefined,
      guidanceTipKn: isKn ? ex.explanationKn || undefined : undefined,
    });
  }

  // ===========================================================================
  // 2. VOCABULARY — BOTH Quiz MCQ AND Word-Meaning / Recall (1 Mark)
  // ===========================================================================
  for (const v of pkg.vocabulary) {
    if (v.practiceQuestion?.prompt) {
      pushUnique({
        id: `qb-vocab-q-${v.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 1,
        origin: 'additional_practice',
        categoryLabel: 'Vocabulary Fun',
        categoryLabelKn: isKn ? 'ಹೊಸ ಪದಗಳ ಮೋಜು' : undefined,
        prompt: v.practiceQuestion.prompt,
        promptKn: isKn ? v.practiceQuestion.prompt : undefined,
        sourcePage: v.sourcePage || undefined,
        imageUrl: strictImg(v.imageUrl),
        visualKey: resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning}`) || undefined,
        options: v.practiceQuestion.options,
        expectedAnswer: v.practiceQuestion.correctAnswer,
        expectedAnswerKn: isKn ? v.practiceQuestion.correctAnswer : undefined,
        guidanceTip: v.practiceQuestion.explanation,
      });
    }
    if (v.word && v.meaning) {
      pushUnique({
        id: `qb-vocab-m-${v.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 1,
        origin: 'additional_practice',
        categoryLabel: 'Word Meaning',
        categoryLabelKn: isKn ? 'ಪದದ ಅರ್ಥ' : undefined,
        prompt: isKn
          ? `“${v.word}” ಪದದ ಅರ್ಥವನ್ನು ಬರೆಯಿರಿ.`
          : `What is the meaning of the word “${v.word}”?`,
        promptKn: isKn ? `“${v.word}” ಪದದ ಅರ್ಥವನ್ನು ಬರೆಯಿರಿ.` : undefined,
        sourcePage: v.sourcePage || undefined,
        imageUrl: strictImg(v.imageUrl),
        visualKey: resolveVisualKey(undefined, `${v.word} ${v.kannadaMeaning || ''} ${v.meaning}`) || undefined,
        expectedAnswer: v.meaning,
        expectedAnswerKn: isKn ? v.kannadaMeaning || v.meaning : undefined,
        acceptedAnswers: isKn ? [v.meaning, v.kannadaMeaning || ''].filter(Boolean) : [v.meaning],
        guidanceTip: v.simpleExplanation || v.exampleFromSource,
      });
    }
  }

  // ===========================================================================
  // 3. PICTURE READING HOTSPOT 1-MARK QUESTIONS (Super visual & fun!)
  // ===========================================================================
  for (const pr of prScenes) {
    if (pr.hotspots.length >= 3) {
      pr.hotspots.slice(0, 6).forEach((hs, idx) => {
        const distractors = pr.hotspots
          .filter((other) => other.id !== hs.id)
          .slice(idx % Math.max(1, pr.hotspots.length - 3), (idx % Math.max(1, pr.hotspots.length - 3)) + 3)
          .map((d) => (isKn ? d.labelKn : d.labelEn));
        const answer = isKn ? hs.labelKn : hs.labelEn;
        const options = Array.from(new Set([answer, ...distractors])).slice(0, 4);
        if (options.length < 2) return;
        pushUnique({
          id: `qb-pr-1m-${hs.id}`,
          lessonId: pkg.lessonId,
          unitId: pkg.unitId,
          classId: pkg.classId,
          subjectId: pkg.subjectId,
          lessonTitleEn: pkg.titleEn,
          lessonTitleKn: pkg.titleKn,
          marks: 1,
          origin: 'additional_practice',
          categoryLabel: 'Picture Quiz',
          categoryLabelKn: isKn ? 'ಚಿತ್ರ ನೋಡಿ ಆರಿಸಿ' : undefined,
          prompt: isKn
            ? `ಚಿತ್ರವನ್ನು ನೋಡಿ ಗುರುತಿಸಿ: “${hs.explanationKn || hs.sentenceKn}”`
            : `Look at the picture! Which one matches: “${hs.explanationEn}”?`,
          promptKn: isKn ? hs.explanationKn || hs.sentenceKn : undefined,
          imageUrl: strictImg(pr.imageUrl),
          options,
          expectedAnswer: answer,
          expectedAnswerKn: isKn ? hs.labelKn : undefined,
          guidanceTip: isKn ? hs.sentenceKn : hs.sentenceEn,
        });
      });
    }
  }

  // ===========================================================================
  // 4. GRAMMAR TOPICS (1-Mark MCQs + 2-Mark Examples)
  // ===========================================================================
  for (const g of pkg.grammarTopics) {
    for (const gq of g.practiceQuestions || []) {
      pushUnique({
        id: `qb-gram-${g.id}-${gq.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: gq.options?.length ? 1 : 2,
        origin: 'additional_practice',
        categoryLabel: `Grammar: ${g.topicName}`,
        categoryLabelKn: isKn ? g.topicNameKn || `ವ್ಯಾಕರಣ: ${g.topicName}` : undefined,
        prompt: gq.prompt,
        promptKn: isKn ? gq.prompt : undefined,
        sourcePage: g.sourcePage || undefined,
        options: gq.options,
        expectedAnswer: gq.correctAnswer,
        guidanceTip: gq.explanation,
      });
    }
    if (g.sourceExamples?.length > 0) {
      pushUnique({
        id: `qb-gram-exp-${g.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 2,
        origin: 'additional_practice',
        categoryLabel: `Grammar Practice: ${g.topicName}`,
        categoryLabelKn: isKn ? g.topicNameKn || `ವ್ಯಾಕರಣ ಅಭ್ಯಾಸ: ${g.topicName}` : undefined,
        prompt: isKn
          ? `“${g.topicNameKn || g.topicName}” ಕುರಿತು ಪಾಠದಿಂದ ಎರಡು ಉದಾಹರಣೆಗಳನ್ನು ಬರೆಯಿರಿ.`
          : `Write two examples for “${g.topicName}” from this lesson.`,
        promptKn: isKn
          ? `“${g.topicNameKn || g.topicName}” ಕುರಿತು ಪಾಠದಿಂದ ಎರಡು ಉದಾಹರಣೆಗಳನ್ನು ಬರೆಯಿರಿ.`
          : undefined,
        sourcePage: g.sourcePage || undefined,
        expectedAnswer: `${g.sourceExamples.slice(0, 2).join(', ')} — ${g.simpleExplanation}`,
        expectedAnswerKn: isKn ? g.kannadaSupport : undefined,
        guidanceTip: g.simpleExplanation,
        guidanceTipKn: isKn ? g.kannadaSupport : undefined,
      });
    }
  }

  // ===========================================================================
  // 5. SCENE CHECK QUESTIONS & 2-MARK / 3-MARK UNDERSTANDING
  // ===========================================================================
  for (const sc of pkg.scenes) {
    const scImg = sc.image?.publicUrl || sc.images?.[0]?.publicUrl || primaryImage;
    for (const q of sc.questions || []) {
      const marks: QuestionBankMarks =
        q.format === 'numerical_problem' || q.format === 'label_diagram'
          ? 3
          : q.isSubjective ||
              q.format === 'short_answer' ||
              q.format === 'read_and_respond' ||
              q.format === 'listen_and_answer' ||
              q.format === 'match_following' ||
              q.format === 'drag_and_drop' ||
              q.format === 'arrange_order' ||
              q.format === 'find_error' ||
              q.format === 'identify_concept'
            ? 2
            : 1;

      const expected =
        q.correctAnswer ||
        (q.matchPairs?.length
          ? q.matchPairs.map((p) => `${p.left} -> ${p.right}`).join('; ')
          : undefined) ||
        (q.sequenceItems?.length ? q.sequenceItems.join(' -> ') : undefined);

      pushUnique({
        id: `qb-scene-${sc.id}-${q.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks,
        origin: 'additional_practice',
        categoryLabel: q.conceptTag || `Scene ${sc.sceneNumber} Quiz`,
        categoryLabelKn: isKn ? `ದೃಶ್ಯ ${sc.sceneNumber} ಪ್ರಶ್ನೆ` : undefined,
        prompt: q.prompt,
        promptKn: isKn ? q.promptKn : undefined,
        instructions: q.instructions || undefined,
        sourcePage: q.sourcePage || sc.sourcePage || undefined,
        imageUrl: strictImg(q.imageUrl || scImg),
        visualKey: sc.image?.visualSceneKey,
        options: q.options,
        expectedAnswer: expected,
        acceptedAnswers: q.acceptedAnswers,
        guidanceTip: q.explanation || undefined,
        guidanceTipKn: isKn ? q.explanationKn || undefined : undefined,
      });
    }

    // 2-Mark Kid-Friendly "Answer in 1–2 short lines" prompt per scene!
    if (sc.simpleExplanation) {
      pushUnique({
        id: `qb-scene-2m-${sc.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 2,
        origin: 'additional_practice',
        categoryLabel: '2-Mark Short Answer',
        categoryLabelKn: isKn ? '2 ಅಂಕಗಳ ಚಿಕ್ಕ ಉತ್ತರ' : undefined,
        prompt: isKn
          ? `“${sc.titleKn || sc.title}” ಭಾಗದಲ್ಲಿ ನೀವು ಕಲಿತ 2 ಮುಖ್ಯ ವಿಷಯಗಳನ್ನು ಬರೆಯಿರಿ.`
          : `Write 1 or 2 short lines about what happens in “${sc.title}”.`,
        promptKn: isKn
          ? `“${sc.titleKn || sc.title}” ಭಾಗದಲ್ಲಿ ನೀವು ಕಲಿತ 2 ಮುಖ್ಯ ವಿಷಯಗಳನ್ನು ಬರೆಯಿರಿ.`
          : undefined,
        sourcePage: sc.sourcePage || undefined,
        imageUrl: strictImg(scImg),
        expectedAnswer: sc.simpleExplanation,
        expectedAnswerKn: isKn ? sc.kannadaSupport : undefined,
        guidanceTip: sc.stepByStepExplanation?.slice(0, 2).join(' • '),
        guidanceTipKn: isKn ? sc.kannadaSupport : undefined,
      });
    }

    // Structured 3-Mark explanation
    if (sc.simpleExplanation && sc.stepByStepExplanation?.length > 0) {
      pushUnique({
        id: `qb-scene-3m-${sc.id}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 3,
        origin: 'additional_practice',
        categoryLabel: 'Scene Explanation (3 Marks)',
        categoryLabelKn: isKn ? 'ದೃಶ್ಯದ ವಿವರಣೆ (3 ಅಂಕ)' : undefined,
        prompt: isKn
          ? `“${sc.titleKn || sc.title}” ಭಾಗದ ಮುಖ್ಯ ಅಂಶಗಳನ್ನು 3–4 ವಾಕ್ಯಗಳಲ್ಲಿ ವಿವರಿಸಿ.`
          : `Explain the main idea of “${sc.title}” in 3 to 4 sentences.`,
        promptKn: isKn
          ? `“${sc.titleKn || sc.title}” ಭಾಗದ ಮುಖ್ಯ ಅಂಶಗಳನ್ನು 3–4 ವಾಕ್ಯಗಳಲ್ಲಿ ವಿವರಿಸಿ.`
          : undefined,
        sourcePage: sc.sourcePage || undefined,
        imageUrl: strictImg(scImg),
        visualKey: sc.image?.visualSceneKey,
        expectedAnswer: `${sc.simpleExplanation} ${sc.stepByStepExplanation.slice(0, 2).join(' ')}`,
        expectedAnswerKn: isKn ? sc.kannadaSupport : undefined,
        guidanceTip: sc.stepByStepExplanation.slice(0, 3).join(' • '),
        guidanceTipKn: isKn ? sc.kannadaSupport : undefined,
      });
    }

    // 1-Mark Key-Term Fill-in-the-Blank directly from scene text (covers Maths/Science/EVS/Class 2+ PDFs!)
    const baseSentence = (sc.simpleExplanation || sc.originalSourceText || '').split(/[.!?]/)[0]?.trim() || '';
    if (baseSentence.length >= 16 && (sc.keyTerms || []).length > 0) {
      for (const term of (sc.keyTerms || []).slice(0, 2)) {
        const cleanTerm = term.trim();
        if (cleanTerm.length < 3 || cleanTerm.length > 28) continue;
        const escaped = cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const rx = new RegExp(escaped, 'i');
        if (!rx.test(baseSentence)) continue;
        pushUnique({
          id: `qb-scene-kt-${sc.id}-${normalizeKey(cleanTerm)}`,
          lessonId: pkg.lessonId,
          unitId: pkg.unitId,
          classId: pkg.classId,
          subjectId: pkg.subjectId,
          lessonTitleEn: pkg.titleEn,
          lessonTitleKn: pkg.titleKn,
          marks: 1,
          origin: 'additional_practice',
          categoryLabel: 'Fill in the Blank',
          categoryLabelKn: isKn ? 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ' : undefined,
          prompt: baseSentence.replace(rx, '________'),
          promptKn: isKn ? baseSentence.replace(rx, '________') : undefined,
          sourcePage: sc.sourcePage || undefined,
          imageUrl: strictImg(sc.image?.publicUrl || sc.images?.[0]?.publicUrl),
          expectedAnswer: cleanTerm,
          expectedAnswerKn: isKn ? cleanTerm : undefined,
          acceptedAnswers: [cleanTerm],
          guidanceTip: baseSentence,
          guidanceTipKn: isKn ? sc.kannadaSupport : undefined,
        });
      }
    }
  }

  // ===========================================================================
  // 6. INTERACTIVE GAMES QUIZ QUESTIONS (1 Mark — fun & visual!)
  // ===========================================================================
  for (const gm of pkg.interactiveGames || []) {
    (gm.quizQuestions || []).forEach((qq, qIdx) => {
      pushUnique({
        id: `qb-game-${gm.id}-${qIdx}`,
        lessonId: pkg.lessonId,
        unitId: pkg.unitId,
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        lessonTitleEn: pkg.titleEn,
        lessonTitleKn: pkg.titleKn,
        marks: 1,
        origin: 'additional_practice',
        categoryLabel: gm.title || 'Game Quiz',
        categoryLabelKn: isKn ? gm.titleKn || 'ಆಟದ ರಸಪ್ರಶ್ನೆ' : undefined,
        prompt: qq.prompt,
        promptKn: isKn ? qq.prompt : undefined,
        sourcePage: gm.sourcePages?.[0],
        imageUrl: strictImg(qq.imageUrl || gm.imageUrl),
        options: qq.options,
        expectedAnswer: qq.correctAnswer,
        guidanceTip: qq.explanation,
      });
    });
  }

  // ===========================================================================
  // 7. LBA ITEMS — Objective (1 Mark), Matching/Jumbled (2 Marks)
  // ===========================================================================
  for (const lba of pkg.lbaItems || []) {
    if (lba.interactionType === 'speaking' || lba.interactionType === 'drawing') continue;
    const isTwoMark = lba.interactionType === 'matching' || lba.interactionType === 'sequencing';
    const expectedFromPairs = lba.matchPairs?.length
      ? lba.matchPairs.map((p) => `${p.left} -> ${p.right}`).join('; ')
      : undefined;
    pushUnique({
      id: `qb-lba-${lba.id}`,
      lessonId: pkg.lessonId,
      unitId: pkg.unitId,
      classId: pkg.classId,
      subjectId: pkg.subjectId,
      lessonTitleEn: pkg.titleEn,
      lessonTitleKn: pkg.titleKn,
      marks: isTwoMark ? 2 : 1,
      origin: 'original_textbook',
      categoryLabel: lba.sectionTitle || 'LBA Practice',
      categoryLabelKn: isKn ? lba.sectionTitle || 'LBA ಅಭ್ಯಾಸ' : undefined,
      prompt: lba.originalQuestionText,
      promptKn: isKn ? lba.originalQuestionText : undefined,
      sourcePage: lba.sourcePage,
      imageUrl: strictImg(lba.imageUrl),
      visualKey: lba.visualKey,
      options: lba.options,
      expectedAnswer: lba.verifiedAnswer || expectedFromPairs,
      acceptedAnswers: lba.acceptedAnswers,
      guidanceTip: lba.explanation,
      guidanceTipKn: isKn ? lba.explanationKn : undefined,
    });
  }

  // ===========================================================================
  // 8. UNIT TEST QUESTIONS (1, 2, 3 & 4 Marks)
  // ===========================================================================
  for (const uq of pkg.unitTest?.questions || []) {
    const marks = inferUnitTestMarks(uq.marks || 1);
    pushUnique({
      id: `qb-ut-${uq.id}`,
      lessonId: pkg.lessonId,
      unitId: pkg.unitId,
      classId: pkg.classId,
      subjectId: pkg.subjectId,
      lessonTitleEn: pkg.titleEn,
      lessonTitleKn: pkg.titleKn,
      marks,
      origin: 'additional_practice',
      categoryLabel: uq.sectionTitle || `${marks}-Mark Practice`,
      categoryLabelKn: isKn ? `${marks} ಅಂಕದ ಅಭ್ಯಾಸ` : undefined,
      prompt: uq.prompt,
      promptKn: isKn ? uq.promptKn || uq.prompt : undefined,
      sourcePage: uq.sourcePage || undefined,
      imageUrl: strictImg(uq.imageUrl),
      options: uq.options,
      expectedAnswer: uq.correctAnswer,
      acceptedAnswers: uq.acceptedAnswers,
      guidanceTip: uq.rubricHint,
    });
  }

  // ===========================================================================
  // 9. Guarantee at least one 4-Mark comprehensive lesson summary
  // ===========================================================================
  const hasFourMark = items.some((q) => q.marks === 4);
  if (!hasFourMark && pkg.scenes.length > 0) {
    const primaryScene = pkg.scenes[0];
    const summaryPoints = pkg.scenes
      .slice(0, 3)
      .map((s) => `${s.title}: ${s.simpleExplanation}`)
      .join(' ');
    const summaryKnPoints = pkg.scenes
      .slice(0, 3)
      .map((s) => s.kannadaSupport || s.simpleExplanation)
      .filter(Boolean)
      .join(' ');

    pushUnique({
      id: `qb-lesson-4m-${pkg.lessonId}`,
      lessonId: pkg.lessonId,
      unitId: pkg.unitId,
      classId: pkg.classId,
      subjectId: pkg.subjectId,
      lessonTitleEn: pkg.titleEn,
      lessonTitleKn: pkg.titleKn,
      marks: 4,
      origin: 'additional_practice',
      categoryLabel: 'Long Answer & Lesson Reflection',
      categoryLabelKn: isKn ? 'ದೀರ್ಘ ಉತ್ತರ ಮತ್ತು ಪಾಠದ ಸಾರಾಂಶ' : undefined,
      prompt: isKn
        ? `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ಸಂಪೂರ್ಣ ಸಾರಾಂಶವನ್ನು 5–6 ವಾಕ್ಯಗಳಲ್ಲಿ ಬರೆಯಿರಿ.`
        : `Write a complete 5 to 6 sentence summary of “${pkg.titleEn}”.`,
      promptKn: isKn
        ? `“${pkg.titleKn || pkg.titleEn}” ಪಾಠದ ಸಂಪೂರ್ಣ ಸಾರಾಂಶವನ್ನು 5–6 ವಾಕ್ಯಗಳಲ್ಲಿ ಬರೆಯಿರಿ.`
        : undefined,
      sourcePage: primaryScene.sourcePage || undefined,
      imageUrl: strictImg(primaryScene.image?.publicUrl),
      visualKey: primaryScene.image?.visualSceneKey,
      expectedAnswer: summaryPoints,
      expectedAnswerKn: isKn ? summaryKnPoints : undefined,
      guidanceTip: pkg.scenes
        .slice(0, 3)
        .map((s) => s.title)
        .join(' → '),
    });
  }

  return items.sort((a, b) => {
    if (a.marks !== b.marks) return a.marks - b.marks;
    if (a.origin !== b.origin) {
      return a.origin === 'original_textbook' ? -1 : 1;
    }
    return (a.sourcePage || 999) - (b.sourcePage || 999);
  });
}
