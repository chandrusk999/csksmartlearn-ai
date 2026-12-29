import type { LessonLearningPackage, LessonScene, SceneQuestion } from '../types/step4';
import type {
  Class1QBQuestion,
  TLHSessionMeta,
} from '../data/twoLittleHandsQuestionBankData';
import type {
  UT20Difficulty,
  UT20Paper,
  UT20Question,
} from '../data/twoLittleHandsUnitTest20Data';
import {
  EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID,
  matchImageToLine,
} from '../data/universalBigBookImageMap';

export interface UniversalTeachingStep {
  id: string;
  stepNumber: number;
  label: string;
  teacherInstructionKn: string;
  explainScriptEn: string;
  englishContent: string;
  action: string;
  expectedResponse: string;
  audioText: string;
  emoji?: string;
}

export interface UniversalBigBookSlide {
  id: string;
  title: string;
  word?: string;
  sentence: string;
  question: string;
  teacherNoteKn: string;
  teacherScriptEn: string;
  imageUrl?: string;
}

export interface UniversalCheckQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface UniversalSessionData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn: string;
  pagesLabel: string;
  coverImage: string;
  contentMode: 'poem' | 'story' | 'lesson';
  warmUpTitle: string;
  warmUpTitleKn: string;
  warmUpPrompt: string;
  warmUpPromptKn: string;
  warmUpActionCue: string;
  objectives: string[];
  keyWords: string[];
  sightWords: string[];
  newWords: string[];
  importantSentences: string[];
  teachingSteps: UniversalTeachingStep[];
  bigBookSlides: UniversalBigBookSlide[];
  activityTitle: string;
  activityInstructions: string;
  activityInstructionsKn: string;
  activityPrompts: string[];
  conversationPrompts: Array<{
    id: string;
    questionEn: string;
    questionKn?: string;
    sampleAnswerEn: string;
    sampleAnswerKn?: string;
    actionCueEn?: string;
  }>;
  checkQuestions: UniversalCheckQuestion[];
  revisionSummary: string;
  revisionSummaryKn: string;
}

function cleanText(raw?: string): string {
  return String(raw || '').replace(/\s+/g, ' ').trim();
}

function stripPageRef(raw: string): string {
  return raw
    .replace(/\bfrom\s+page\s+\d+(\s*[-–to]+\s*\d+)?\b/gi, '')
    .replace(/\bon\s+page\s+\d+(\s*[-–to]+\s*\d+)?\b/gi, '')
    .replace(/\(?\bpage\s*\d+(\s*[-–to]+\s*\d+)?\)?/gi, '')
    .replace(/\bp\.\s*\d+\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isTextbookScanUrl(url?: string): boolean {
  return Boolean(url && url.includes('/textbook_pages/'));
}

function inferCoverImage(scene: LessonScene, pkg: LessonLearningPackage): string {
  const exactFirst = EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID[scene.id]?.[0]?.imageUrl;
  if (exactFirst) return exactFirst;
  if (scene.image?.publicUrl && !isTextbookScanUrl(scene.image.publicUrl)) {
    return scene.image.publicUrl;
  }
  const fromImages = scene.images?.find(
    (i) => i.publicUrl && !isTextbookScanUrl(i.publicUrl)
  )?.publicUrl;
  if (fromImages) return fromImages;
  if (scene.image?.publicUrl) return scene.image.publicUrl;
  const anySceneImg = pkg.scenes.find(
    (s) => s.image?.publicUrl && !isTextbookScanUrl(s.image.publicUrl)
  )?.image?.publicUrl;
  if (anySceneImg) return anySceneImg;
  const anyVocabImg = pkg.vocabulary.find((v) => v.imageUrl)?.imageUrl;
  if (anyVocabImg) return anyVocabImg;
  const anyExerciseImg = pkg.textbookExercises.find((e) => e.imageUrl)?.imageUrl;
  return anyExerciseImg || '';
}

function buildStepsForScene(
  scene: LessonScene,
  isPoem: boolean
): UniversalTeachingStep[] {
  const steps: UniversalTeachingStep[] = [];

  if (scene.singAlongLines && scene.singAlongLines.length > 0) {
    scene.singAlongLines.forEach((line, idx) => {
      const text = cleanText(line.lineEn);
      if (!text) return;
      steps.push({
        id: `${scene.id}-st-${idx}`,
        stepNumber: idx + 1,
        label: `Line ${idx + 1}`,
        teacherInstructionKn: cleanText(line.actionCueKn) || 'ಈ ಸಾಲನ್ನು ಅಭಿನಯದೊಂದಿಗೆ ಮಕ್ಕಳಿಗೆ ಹೇಳಿಸಿ.',
        explainScriptEn: `Children, listen and sing with me: "${text}" ${cleanText(line.actionCueEn) || 'Do the happy action together!'}`,
        englishContent: text,
        action: cleanText(line.actionCueEn) || 'Repeat clearly with gentle actions.',
        expectedResponse: `Children repeat: "${text}"`,
        audioText: text,
        emoji: isPoem ? '🎵' : '📘',
      });
    });
  }

  if (steps.length === 0 && scene.stepByStepExplanation && scene.stepByStepExplanation.length > 0) {
    scene.stepByStepExplanation.forEach((line, idx) => {
      const text = cleanText(line);
      if (!text) return;
      steps.push({
        id: `${scene.id}-st-${idx}`,
        stepNumber: idx + 1,
        label: `Step ${idx + 1}`,
        teacherInstructionKn: cleanText(scene.kannadaSupport) || 'ಸರಳವಾಗಿ ವಿವರಿಸಿ ಮಕ್ಕಳಿಂದ ಪುನರಾವರ್ತನೆ ಮಾಡಿಸಿ.',
        explainScriptEn: `Look and listen carefully, children! ${text} Let us say this together!`,
        englishContent: text,
        action: 'Point to the matching picture and repeat slowly.',
        expectedResponse: 'Children listen, point, and repeat.',
        audioText: text,
        emoji: idx === 0 ? '👀' : '✨',
      });
    });
  }

  if (steps.length === 0) {
    const rawLines = (scene.originalSourceText || scene.simpleExplanation || '')
      .split(/\n+/)
      .map((s) => cleanText(s))
      .filter(Boolean)
      .slice(0, 6);
    rawLines.forEach((text, idx) => {
      steps.push({
        id: `${scene.id}-st-${idx}`,
        stepNumber: idx + 1,
        label: isPoem ? `Line ${idx + 1}` : `Part ${idx + 1}`,
        teacherInstructionKn: cleanText(scene.kannadaSupport) || 'ಮಕ್ಕಳಿಗೆ ಅರ್ಥವಾಗುವಂತೆ ನಿಧಾನವಾಗಿ ಓದಿಸಿ.',
        explainScriptEn: `Listen carefully: "${text}" Now smile and say it softly with me!`,
        englishContent: text,
        action: 'Read aloud slowly and trace with finger.',
        expectedResponse: `Children repeat: "${text}"`,
        audioText: text,
        emoji: isPoem ? '🎶' : '📖',
      });
    });
  }

  if (steps.length === 0) {
    const fallback = cleanText(scene.simpleExplanation || scene.introduction || scene.title);
    steps.push({
      id: `${scene.id}-st-0`,
      stepNumber: 1,
      label: scene.title,
      teacherInstructionKn: cleanText(scene.kannadaSupport) || 'ಚಿತ್ರ ತೋರಿಸಿ ಸರಳವಾಗಿ ವಿವರಿಸಿ.',
      explainScriptEn: `Today we are learning "${scene.title}". ${fallback}`,
      englishContent: fallback,
      action: 'Point to the picture and talk together.',
      expectedResponse: 'Children answer happily.',
      audioText: fallback,
      emoji: '📘',
    });
  }

  return steps;
}

function buildSlidesForScene(
  scene: LessonScene,
  pkg: LessonLearningPackage,
  coverImage: string,
  steps: UniversalTeachingStep[]
): UniversalBigBookSlide[] {
  // 1. Prefer exact hand-authored line-by-line Big Book slides (matches Lessons 1 & 2 quality!)
  const exactSpecs = EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID[scene.id];
  if (exactSpecs && exactSpecs.length > 0) {
    return exactSpecs.map((spec, idx) => ({
      id: `${scene.id}-bb-exact-${idx}`,
      title: spec.title,
      word: spec.word,
      sentence: spec.sentence,
      question: spec.question,
      teacherNoteKn: spec.teacherNoteKn,
      teacherScriptEn: spec.teacherScriptEn,
      imageUrl: spec.imageUrl,
    }));
  }

  // 2. Build topic- and sentence-matched slides using non-scan illustration assets
  const slides: UniversalBigBookSlide[] = [];
  const allImages: Array<{ url: string; caption?: string }> = [];

  if (scene.image?.publicUrl && !isTextbookScanUrl(scene.image.publicUrl)) {
    allImages.push({ url: scene.image.publicUrl, caption: scene.image.caption });
  }
  for (const im of scene.images || []) {
    if (
      im.publicUrl &&
      !isTextbookScanUrl(im.publicUrl) &&
      !allImages.some((x) => x.url === im.publicUrl)
    ) {
      allImages.push({ url: im.publicUrl, caption: im.caption });
    }
  }
  if (allImages.length === 0 && coverImage) {
    allImages.push({ url: coverImage, caption: scene.title });
  }

  const baseFallback = allImages[0]?.url || coverImage;

  // Primary scene image slide
  slides.push({
    id: `${scene.id}-bb-0`,
    title: scene.title,
    word: (scene.keyTerms?.[0] || scene.title).slice(0, 22),
    sentence: cleanText(scene.simpleExplanation || scene.introduction),
    question:
      cleanText(scene.conversationPrompts?.[0]?.questionEn) ||
      `What do you see in "${scene.title}"?`,
    teacherNoteKn: cleanText(scene.kannadaSupport || scene.introductionKn) || 'ಚಿತ್ರವನ್ನು ತೋರಿಸಿ ಮಕ್ಕಳಿಗೆ ಕೇಳಿ.',
    teacherScriptEn: `Children, look at this big picture of "${scene.title}". ${cleanText(scene.introduction)} Point and tell me what you see!`,
    imageUrl: matchImageToLine(
      scene.id,
      `${scene.title} ${scene.simpleExplanation || ''}`,
      baseFallback
    ),
  });

  // Extra gallery images from the scene (avoiding raw textbook scan duplicates)
  allImages.slice(1).forEach((im, i) => {
    const matchedStep = steps[i + 1];
    slides.push({
      id: `${scene.id}-bb-img-${i + 1}`,
      title: cleanText(im.caption) || `${scene.title} — View ${i + 2}`,
      word: scene.keyTerms?.[i + 1] || `Picture ${i + 2}`,
      sentence: cleanText(matchedStep?.englishContent || im.caption || scene.simpleExplanation),
      question:
        cleanText(scene.conversationPrompts?.[i + 1]?.questionEn) ||
        'Look closely! Can you name one thing you see here?',
      teacherNoteKn: cleanText(scene.kannadaSupport) || 'ಚಿತ್ರದಲ್ಲಿರುವ ಹೊಸ ಪದಗಳನ್ನು ಗುರುತಿಸಲು ಹೇಳಿ.',
      teacherScriptEn: `Look at this next picture! ${cleanText(matchedStep?.explainScriptEn || im.caption || scene.simpleExplanation)}`,
      imageUrl: im.url,
    });
  });

  // Match remaining key teaching steps by line meaning so image & sentence stay aligned
  if (slides.length < 4) {
    steps.slice(0, Math.min(3, steps.length)).forEach((st, i) => {
      if (slides.length >= 5) return;
      const vocab = pkg.vocabulary.find((v) =>
        st.englishContent.toLowerCase().includes(v.word.toLowerCase())
      );
      const matchedUrl =
        vocab?.imageUrl ||
        matchImageToLine(scene.id, st.englishContent, allImages[i % Math.max(1, allImages.length)]?.url || baseFallback);
      slides.push({
        id: `${scene.id}-bb-st-${i}`,
        title: `${st.label}${vocab ? ` — ${vocab.word}` : ''}`,
        word: vocab?.word || st.label,
        sentence: st.englishContent,
        question: vocab
          ? `Can you say the word "${vocab.word}" aloud?`
          : `Can you repeat: "${st.englishContent.slice(0, 60)}"?`,
        teacherNoteKn: st.teacherInstructionKn,
        teacherScriptEn: st.explainScriptEn,
        imageUrl: matchedUrl,
      });
    });
  }

  return slides;
}

function mapSceneQuestions(questions: SceneQuestion[]): UniversalCheckQuestion[] {
  const mapped: UniversalCheckQuestion[] = [];
  for (const q of questions || []) {
    const prompt = stripPageRef(cleanText(q.prompt));
    if (!prompt) continue;
    let options = Array.isArray(q.options) ? q.options.map((o) => cleanText(o)).filter(Boolean) : [];
    const correct = cleanText(q.correctAnswer);
    if (options.length === 0 && /^(true|false)$/i.test(correct)) {
      options = ['True', 'False'];
    }
    if (options.length >= 2 && correct) {
      mapped.push({
        id: q.id,
        prompt,
        options,
        correctAnswer: correct,
        explanation: cleanText(q.explanation) || `The correct answer is ${correct}.`,
      });
    }
  }
  return mapped.slice(0, 4);
}

export function buildUniversalSessions(pkg: LessonLearningPackage): UniversalSessionData[] {
  const isPoemPkg = pkg.lessonFormat === 'poem';
  const isStoryPkg = pkg.lessonFormat === 'prose_story';

  return (pkg.scenes || []).map((scene, idx) => {
    const coverImage = inferCoverImage(scene, pkg);
    const contentMode: 'poem' | 'story' | 'lesson' =
      scene.sceneKind === 'stanza' || isPoemPkg
        ? 'poem'
        : scene.sceneKind === 'story_event' || isStoryPkg
          ? 'story'
          : 'lesson';
    const teachingSteps = buildStepsForScene(scene, contentMode === 'poem');
    const bigBookSlides = buildSlidesForScene(scene, pkg, coverImage, teachingSteps);
    const checkQuestions = mapSceneQuestions(scene.questions);

    return {
      id: scene.id,
      sceneNumber: scene.sceneNumber || idx + 1,
      title: scene.title,
      titleKn: cleanText(scene.titleKn) || scene.title,
      pagesLabel: scene.sourcePage ? `p.${scene.sourcePage}` : `Part ${idx + 1}`,
      coverImage,
      contentMode,
      warmUpTitle: cleanText(scene.preparatoryActivity?.title) || `Let's Start: ${scene.title}`,
      warmUpTitleKn: cleanText(scene.preparatoryActivity?.titleKn || scene.introductionKn) || 'ಸಿದ್ಧತಾ ಚಟುವಟಿಕೆ',
      warmUpPrompt:
        cleanText(scene.preparatoryActivity?.instructions || scene.introduction) ||
        `Smile and get ready to explore "${scene.title}"!`,
      warmUpPromptKn:
        cleanText(scene.preparatoryActivity?.instructionsKn || scene.introductionKn || scene.kannadaSupport) ||
        'ಚಿತ್ರವನ್ನು ನೋಡಿ ಸಂತೋಷದಿಂದ ಪಾಠ ಪ್ರಾರಂಭಿಸಿ!',
      warmUpActionCue:
        cleanText(scene.preparatoryActivity?.prompts?.[0]) ||
        'Look at the picture, smile, and raise your hand when you know an answer!',
      objectives: [
        `Understand and enjoy "${scene.title}".`,
        scene.keyTerms?.length
          ? `Learn key words: ${scene.keyTerms.slice(0, 4).join(', ')}.`
          : `Listen carefully and repeat simple English lines.`,
        scene.conversationPrompts?.length
          ? 'Speak short, confident answers with friends.'
          : 'Answer quick oral and picture-based questions.',
      ],
      keyWords: (scene.keyTerms || []).slice(0, 12),
      sightWords: (scene.sightWordsList || []).map((w) => w.word).filter(Boolean),
      newWords: (scene.newWordsList || []).map((w) => w.word).filter(Boolean),
      importantSentences: teachingSteps.map((t) => t.englishContent).slice(0, 8),
      teachingSteps,
      bigBookSlides,
      activityTitle: cleanText(scene.interactiveActivity?.title) || `${scene.title} — Practice Together`,
      activityInstructions:
        cleanText(scene.interactiveActivity?.instructions) ||
        'Tap each card to listen, repeat clearly, and act it out with your partner!',
      activityInstructionsKn:
        cleanText(scene.interactiveActivity?.instructionsKn) ||
        'ಪ್ರತಿ ಕಾರ್ಡ್ ಟ್ಯಾಪ್ ಮಾಡಿ ಕೇಳಿ ಮತ್ತು ಗೆಳೆಯರೊಂದಿಗೆ ಹೇಳಿ ಅಭ್ಯಾಸ ಮಾಡಿ!',
      activityPrompts:
        (scene.interactiveActivity?.prompts || []).length > 0
          ? scene.interactiveActivity.prompts
          : (scene.keyTerms || []).slice(0, 6),
      conversationPrompts: (scene.conversationPrompts || []).map((cp) => ({
        id: cp.id,
        questionEn: cp.questionEn,
        questionKn: cp.questionKn,
        sampleAnswerEn: cp.sampleAnswerEn,
        sampleAnswerKn: cp.sampleAnswerKn,
        actionCueEn: cp.actionCueEn,
      })),
      checkQuestions,
      revisionSummary:
        cleanText(scene.simpleExplanation) ||
        `We learned "${scene.title}" and practiced key words and speaking.`,
      revisionSummaryKn:
        cleanText(scene.kannadaSupport) ||
        `ನಾವು "${scene.title}" ಪಾಠದ ಮುಖ್ಯ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿದೆವು.`,
    };
  });
}

export function buildUniversalQuestionBankData(
  pkg: LessonLearningPackage,
  unitTitle = 'Mridang'
): {
  lessonMeta: {
    classNumber: number;
    classLabel: string;
    subject: string;
    textbook: string;
    unit: string;
    chapter: string;
    totalPages: string;
  };
  sessions: TLHSessionMeta[];
  baseQuestions: Class1QBQuestion[];
} {
  const pages = (pkg.sourcePages || []).filter((p) => Number.isFinite(p));
  const totalPages =
    pages.length > 0 ? `${Math.min(...pages)}–${Math.max(...pages)}` : '1';

  const lessonMeta = {
    classNumber: 1,
    classLabel: 'Class 1',
    subject: 'English',
    textbook: 'Mridang',
    unit: unitTitle,
    chapter: pkg.titleEn,
    totalPages,
  };

  const sessions: TLHSessionMeta[] = (pkg.scenes || []).map((s, idx) => ({
    sceneId: s.id,
    sessionNumber: s.sceneNumber || idx + 1,
    title: s.title,
    pages: String(s.sourcePage || idx + 1),
  }));

  const baseQuestions: Class1QBQuestion[] = [];
  const seen = new Set<string>();

  const pushUnique = (q: Class1QBQuestion) => {
    const key = q.questionText.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!key || seen.has(key)) return;
    seen.add(key);
    baseQuestions.push(q);
  };

  // 1. Oral questions from conversation prompts & read-aloud activities
  (pkg.scenes || []).forEach((s, idx) => {
    const sNum = s.sceneNumber || idx + 1;
    (s.conversationPrompts || []).slice(0, 2).forEach((cp, ci) => {
      pushUnique({
        id: `${pkg.lessonId}-qb-o-${sNum}-${ci}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'oral',
        questionType: 'oral_response',
        questionText: stripPageRef(cp.questionEn),
        correctAnswer: cp.sampleAnswerEn,
        teacherGuidance: cp.actionCueEn || 'Encourage a short, cheerful spoken answer.',
        marks: 0,
        textbookPage: String(s.sourcePage || sNum),
      });
    });

    if (s.interactiveActivity?.title) {
      pushUnique({
        id: `${pkg.lessonId}-qb-oa-${sNum}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'oral',
        questionType: s.sceneKind === 'stanza' ? 'oral_recitation' : 'oral_action',
        questionText: stripPageRef(`${s.interactiveActivity.title}: ${s.interactiveActivity.instructions}`),
        correctAnswer: s.interactiveActivity.expectedTakeaway || 'Student participates happily.',
        marks: 0,
        textbookPage: String(s.sourcePage || sNum),
      });
    }
  });

  // 2. 1-Mark questions from scenes + vocabulary practice
  (pkg.scenes || []).forEach((s, idx) => {
    const sNum = s.sceneNumber || idx + 1;
    (s.questions || []).forEach((q, qi) => {
      const text = stripPageRef(cleanText(q.prompt));
      const ans = cleanText(q.correctAnswer);
      if (!text || !ans) return;
      const isTf = q.format === 'true_false' || /^(true|false)$/i.test(ans);
      pushUnique({
        id: `${pkg.lessonId}-qb-1m-s${sNum}-${qi}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'one_mark',
        questionType: isTf ? 'true_false' : q.options?.length ? 'mcq' : 'fill_blank',
        questionText: text,
        options: isTf ? ['True', 'False'] : q.options?.filter(Boolean),
        correctAnswer: ans,
        markingScheme: '1 mark for the correct answer.',
        marks: 1,
        textbookPage: String(s.sourcePage || sNum),
      });
    });
  });

  (pkg.vocabulary || []).forEach((v, vi) => {
    const text = stripPageRef(cleanText(v.practiceQuestion?.prompt));
    const ans = cleanText(v.practiceQuestion?.correctAnswer);
    if (!text || !ans) return;
    const firstSess = sessions[0] || { sceneId: 's1', sessionNumber: 1, title: pkg.titleEn, pages: '1' };
    pushUnique({
      id: `${pkg.lessonId}-qb-1m-v${vi}`,
      classNumber: 1,
      subject: 'English',
      textbook: 'Mridang',
      unit: unitTitle,
      chapter: pkg.titleEn,
      sceneId: firstSess.sceneId,
      sessionNumber: firstSess.sessionNumber,
      sessionTitle: firstSess.title,
      category: 'one_mark',
      questionType: 'mcq',
      questionText: text,
      options: v.practiceQuestion?.options?.filter(Boolean),
      correctAnswer: ans,
      markingScheme: '1 mark for choosing the right word.',
      marks: 1,
      textbookPage: String(v.sourcePage || firstSess.pages),
    });
  });

  // 3. 2-Mark questions (max 2 marks for Class 1!) from key words, speaking prompts & pairs
  (pkg.scenes || []).forEach((s, idx) => {
    const sNum = s.sceneNumber || idx + 1;
    if ((s.keyTerms || []).length >= 2) {
      pushUnique({
        id: `${pkg.lessonId}-qb-2m-kw-${sNum}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'two_marks',
        questionType: 'two_words',
        questionText: `Write any two key words from "${s.title}".`,
        correctAnswer: s.keyTerms.slice(0, 2).join(', '),
        markingScheme: '1 mark for each relevant word from the lesson.',
        marks: 2,
        textbookPage: String(s.sourcePage || sNum),
      });
    }
    const prompt = s.conversationPrompts?.[0];
    if (prompt) {
      pushUnique({
        id: `${pkg.lessonId}-qb-2m-ss-${sNum}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'two_marks',
        questionType: 'short_sentence',
        questionText: `${stripPageRef(prompt.questionEn)} Answer in one short sentence.`,
        correctAnswer: prompt.sampleAnswerEn,
        markingScheme: '2 marks for any clear short sentence.',
        marks: 2,
        textbookPage: String(s.sourcePage || sNum),
      });
    }
  });

  // Ensure matching & word-pair 2-mark questions from vocabulary
  if (pkg.vocabulary.length >= 2) {
    const firstSess = sessions[0] || { sceneId: 's1', sessionNumber: 1, title: pkg.titleEn, pages: '1' };
    for (let vi = 0; vi + 1 < Math.min(pkg.vocabulary.length, 6); vi += 2) {
      pushUnique({
        id: `${pkg.lessonId}-qb-2m-match-${vi}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: firstSess.sceneId,
        sessionNumber: firstSess.sessionNumber,
        sessionTitle: firstSess.title,
        category: 'two_marks',
        questionType: 'match_two',
        questionText: `Match the word with its meaning: (1) ${pkg.vocabulary[vi].word} (2) ${pkg.vocabulary[vi + 1].word}`,
        correctAnswer: `1 – ${pkg.vocabulary[vi].meaning}, 2 – ${pkg.vocabulary[vi + 1].meaning}`,
        markingScheme: '1 mark for each correct match.',
        marks: 2,
        textbookPage: String(pkg.vocabulary[vi].sourcePage || firstSess.pages),
      });
    }
    pushUnique({
      id: `${pkg.lessonId}-qb-o-vocab-read`,
      classNumber: 1,
      subject: 'English',
      textbook: 'Mridang',
      unit: unitTitle,
      chapter: pkg.titleEn,
      sceneId: firstSess.sceneId,
      sessionNumber: firstSess.sessionNumber,
      sessionTitle: firstSess.title,
      category: 'oral',
      questionType: 'oral_recitation',
      questionText: `Read aloud any 4 new words from "${pkg.titleEn}" clearly and clap once for each word.`,
      correctAnswer: pkg.vocabulary.slice(0, 4).map((v) => v.word).join(', '),
      teacherGuidance: 'Celebrate clear loud voices and gentle self-correction.',
      marks: 0,
      textbookPage: String(firstSess.pages),
    });
  }

  // Add extra 1-mark true/false recap from each scene's key terms
  (pkg.scenes || []).slice(0, 4).forEach((s, idx) => {
    const sNum = s.sceneNumber || idx + 1;
    const kw = (s.keyTerms || [])[0];
    if (kw) {
      pushUnique({
        id: `${pkg.lessonId}-qb-1m-kw-tf-${sNum}`,
        classNumber: 1,
        subject: 'English',
        textbook: 'Mridang',
        unit: unitTitle,
        chapter: pkg.titleEn,
        sceneId: s.id,
        sessionNumber: sNum,
        sessionTitle: s.title,
        category: 'one_mark',
        questionType: 'true_false',
        questionText: `True or False: "${kw}" is an important word in "${s.title}".`,
        options: ['True', 'False'],
        correctAnswer: 'True',
        markingScheme: '1 mark for True.',
        marks: 1,
        textbookPage: String(s.sourcePage || sNum),
      });
    }
  });

  return { lessonMeta, sessions, baseQuestions };
}

export function buildUniversalUnitTest20Papers(
  pkg: LessonLearningPackage,
  unitTitle = 'Mridang'
): {
  lessonMeta: {
    classLabel: string;
    subject: string;
    textbook: string;
    unit: string;
    chapter: string;
    examination: string;
    maxMarks: number;
    durationMinutes: number;
  };
  papers: Record<UT20Difficulty, UT20Paper>;
} {
  const lessonMeta = {
    classLabel: 'Class 1',
    subject: 'English',
    textbook: 'Mridang',
    unit: unitTitle,
    chapter: pkg.titleEn,
    examination: 'Unit Test',
    maxMarks: 20,
    durationMinutes: 40,
  };

  const oneMarkPool: UT20Question[] = [];
  const twoMarkPool: UT20Question[] = [];
  const usedPrompts = new Set<string>();

  const defaultImg = pkg.scenes.find((s) => s.image?.publicUrl)?.image?.publicUrl || undefined;

  const pushOne = (q: Omit<UT20Question, 'questionNumber' | 'difficulty' | 'marks'>) => {
    const key = q.questionText.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!key || usedPrompts.has(key)) return;
    usedPrompts.add(key);
    oneMarkPool.push({ ...q, questionNumber: 0, difficulty: 'easy', marks: 1 });
  };

  // Harvest all MCQ / TF questions from scenes + vocab + unitTest
  (pkg.scenes || []).forEach((s, si) => {
    const sImg = s.image?.publicUrl || defaultImg;
    (s.questions || []).forEach((q, qi) => {
      const prompt = stripPageRef(cleanText(q.prompt));
      const ans = cleanText(q.correctAnswer);
      if (!prompt || !ans) return;
      const isTf = q.format === 'true_false' || /^(true|false)$/i.test(ans);
      const opts = isTf ? ['True', 'False'] : (q.options || []).map(cleanText).filter(Boolean);
      if (opts.length < 2) {
        pushOne({
          id: `${pkg.lessonId}-u1-s${si}-${qi}`,
          questionText: prompt,
          questionType: 'fill_blank',
          correctAnswer: ans,
          acceptedAnswers: [ans.toLowerCase()],
          markingScheme: `1 mark for writing "${ans}".`,
          lessonTopic: s.title,
          sceneId: s.id,
          textbookPage: String(s.sourcePage || si + 1),
          imageUrl: qi === 0 ? sImg : undefined,
        });
        return;
      }
      pushOne({
        id: `${pkg.lessonId}-u1-s${si}-${qi}`,
        questionText: prompt,
        questionType: isTf ? 'true_false' : qi === 0 && sImg ? 'picture_mcq' : 'mcq',
        correctAnswer: ans,
        acceptedAnswers: [ans.toLowerCase()],
        markingScheme: `1 mark for choosing "${ans}".`,
        lessonTopic: s.title,
        sceneId: s.id,
        textbookPage: String(s.sourcePage || si + 1),
        imageUrl: !isTf && qi === 0 ? sImg : undefined,
        imageAlt: s.title,
        options: opts,
      });
    });
  });

  (pkg.vocabulary || []).forEach((v, vi) => {
    const prompt = stripPageRef(cleanText(v.practiceQuestion?.prompt));
    const ans = cleanText(v.practiceQuestion?.correctAnswer);
    const opts = (v.practiceQuestion?.options || []).map(cleanText).filter(Boolean);
    if (!prompt || !ans || opts.length < 2) return;
    pushOne({
      id: `${pkg.lessonId}-u1-v${vi}`,
      questionText: prompt,
      questionType: 'mcq',
      correctAnswer: ans,
      acceptedAnswers: [ans.toLowerCase()],
      markingScheme: `1 mark for choosing "${ans}".`,
      lessonTopic: 'Vocabulary',
      sceneId: pkg.scenes[0]?.id || 's1',
      textbookPage: String(v.sourcePage || 1),
      options: opts,
    });
  });

  // Top up 1-mark pool from key vocabulary if needed so all 3 modes stay rich
  const vocabAll = pkg.vocabulary || [];
  let padIdx = 0;
  while (oneMarkPool.length < 24 && vocabAll.length >= 2) {
    const v = vocabAll[padIdx % vocabAll.length];
    const other = vocabAll[(padIdx + 1) % vocabAll.length];
    const third = vocabAll[(padIdx + 2) % vocabAll.length];
    pushOne({
      id: `${pkg.lessonId}-u1-pad-${padIdx}`,
      questionText: `Which word means "${cleanText(v.meaning)}"?`,
      questionType: 'mcq',
      correctAnswer: v.word,
      acceptedAnswers: [v.word.toLowerCase()],
      markingScheme: `1 mark for choosing "${v.word}".`,
      lessonTopic: 'Word Meaning',
      sceneId: pkg.scenes[0]?.id || 's1',
      textbookPage: String(v.sourcePage || 1),
      options: Array.from(new Set([v.word, other.word, third.word])),
    });
    padIdx += 1;
    if (padIdx > 30) break;
  }

  // Final safety fallback if a custom uploaded lesson had very few items
  while (oneMarkPool.length < 24) {
    const n = oneMarkPool.length + 1;
    oneMarkPool.push({
      id: `${pkg.lessonId}-u1-safe-${n}`,
      questionNumber: 0,
      questionText: `Write a simple word you learned from "${pkg.titleEn}" (Item ${n}).`,
      questionType: 'fill_blank',
      marks: 1,
      difficulty: 'easy',
      correctAnswer: pkg.titleEn.split(' ')[0] || 'word',
      acceptedAnswers: (pkg.vocabulary.map((v) => v.word.toLowerCase())).concat([pkg.titleEn.toLowerCase()]),
      markingScheme: '1 mark for any relevant word from the chapter.',
      lessonTopic: pkg.titleEn,
      sceneId: pkg.scenes[0]?.id || 's1',
      textbookPage: '1',
    });
  }

  // Build 2-mark pool: Match the Following + Two Words + Short Sentences
  for (let i = 0; i + 1 < vocabAll.length && twoMarkPool.length < 8; i += 2) {
    const a = vocabAll[i];
    const b = vocabAll[i + 1];
    twoMarkPool.push({
      id: `${pkg.lessonId}-u2-match-${i}`,
      questionNumber: 0,
      questionText: `Match the word from "${pkg.titleEn}" with its meaning.`,
      questionType: 'match_two',
      marks: 2,
      difficulty: 'easy',
      correctAnswer: `${a.word} → ${a.meaning}, ${b.word} → ${b.meaning}`,
      acceptedAnswers: [a.meaning.toLowerCase(), b.meaning.toLowerCase()],
      markingScheme: '1 mark for each correct pair.',
      lessonTopic: 'Match the Following',
      sceneId: pkg.scenes[0]?.id || 's1',
      textbookPage: String(a.sourcePage || 1),
      matchPairs: [
        { left: a.word, right: a.meaning },
        { left: b.word, right: b.meaning },
      ],
      matchChoices: [b.meaning, a.meaning],
    });
  }

  (pkg.scenes || []).forEach((s, si) => {
    if ((s.keyTerms || []).length >= 2) {
      twoMarkPool.push({
        id: `${pkg.lessonId}-u2-kw-${si}`,
        questionNumber: 0,
        questionText: `Write two key words you learned in "${s.title}".`,
        questionType: 'two_words',
        marks: 2,
        difficulty: 'average',
        correctAnswer: s.keyTerms.slice(0, 2).join(', '),
        acceptedAnswers: s.keyTerms.map((k) => k.toLowerCase()),
        keywords: s.keyTerms.map((k) => k.toLowerCase()),
        markingScheme: '1 mark for each relevant word.',
        lessonTopic: s.title,
        sceneId: s.id,
        textbookPage: String(s.sourcePage || si + 1),
        imageUrl: s.image?.publicUrl || undefined,
        blankLabels: ['Word 1', 'Word 2'],
      });
    }
    const cp = s.conversationPrompts?.[0];
    if (cp) {
      const kws = cp.sampleAnswerEn
        .toLowerCase()
        .replace(/[^a-z\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3)
        .slice(0, 5);
      twoMarkPool.push({
        id: `${pkg.lessonId}-u2-ss-${si}`,
        questionNumber: 0,
        questionText: `${stripPageRef(cp.questionEn)} Write one short sentence.`,
        questionType: 'short_sentence',
        marks: 2,
        difficulty: 'difficult',
        correctAnswer: cp.sampleAnswerEn,
        acceptedAnswers: kws,
        keywords: kws,
        markingScheme: '2 marks for a clear short sentence.',
        lessonTopic: s.title,
        sceneId: s.id,
        textbookPage: String(s.sourcePage || si + 1),
      });
    }
  });

  while (twoMarkPool.length < 18) {
    const k = twoMarkPool.length + 1;
    const allTerms = Array.from(new Set(pkg.scenes.flatMap((s) => s.keyTerms || []).concat(vocabAll.map((v) => v.word)))).filter(Boolean);
    const sample = allTerms.slice(0, 4);
    twoMarkPool.push({
      id: `${pkg.lessonId}-u2-pad-${k}`,
      questionNumber: 0,
      questionText: `Write two words you remember from "${pkg.titleEn}" (Set ${k}).`,
      questionType: 'two_words',
      marks: 2,
      difficulty: 'average',
      correctAnswer: sample.slice(0, 2).join(', ') || pkg.titleEn,
      acceptedAnswers: allTerms.map((t) => t.toLowerCase()),
      keywords: allTerms.map((t) => t.toLowerCase()),
      markingScheme: '1 mark for each relevant word.',
      lessonTopic: pkg.titleEn,
      sceneId: pkg.scenes[0]?.id || 's1',
      textbookPage: '1',
      blankLabels: ['Word 1', 'Word 2'],
    });
  }

  const pickPaper = (
    mode: UT20Difficulty,
    label: string,
    badgeText: string,
    description: string,
    oneCount: number,
    twoCount: number,
    oneStart: number,
    twoStart: number
  ): UT20Paper => {
    const pickedOne: UT20Question[] = [];
    const usedIds = new Set<string>();
    for (let i = 0; i < oneCount; i++) {
      const base = oneMarkPool[(oneStart + i) % oneMarkPool.length];
      const id = `${mode}-${base.id}-${i}`;
      if (!usedIds.has(id)) {
        usedIds.add(id);
        pickedOne.push({ ...base, id, difficulty: mode, questionNumber: i + 1, marks: 1 });
      }
    }
    const pickedTwo: UT20Question[] = [];
    // Always guarantee at least one Match the Following question per paper if available
    const matchTwoItems = twoMarkPool.filter((q) => q.questionType === 'match_two');
    let chosenTwo: UT20Question[] = [];
    if (matchTwoItems.length > 0) {
      const offset = mode === 'average' ? 1 : mode === 'difficult' ? 2 : 0;
      chosenTwo.push(matchTwoItems[offset % matchTwoItems.length]);
    }
    for (let i = 0; chosenTwo.length < twoCount && i < twoMarkPool.length; i++) {
      const cand = twoMarkPool[(twoStart + i) % twoMarkPool.length];
      if (!chosenTwo.some((x) => x.id === cand.id)) {
        chosenTwo.push(cand);
      }
    }
    chosenTwo = chosenTwo.slice(0, twoCount);
    chosenTwo.forEach((base, i) => {
      pickedTwo.push({
        ...base,
        id: `${mode}-${base.id}-${i}`,
        difficulty: mode,
        questionNumber: oneCount + i + 1,
        marks: 2,
      });
    });

    return {
      mode,
      label,
      badgeText,
      title: `Unit Test – ${label} (20 Marks)`,
      description,
      durationMinutes: 40,
      totalMarks: 20,
      oneMarkCount: oneCount,
      twoMarkCount: twoCount,
      questions: [...pickedOne, ...pickedTwo],
    };
  };

  return {
    lessonMeta,
    papers: {
      easy: pickPaper(
        'easy',
        'Easy Mode',
        'EASY · 20 MARKS',
        `12 × 1 Mark + 4 × 2 Marks = 20 Marks · Basic recall, picture recognition & matching from ${pkg.titleEn}.`,
        12,
        4,
        0,
        0
      ),
      average: pickPaper(
        'average',
        'Average Mode',
        'AVERAGE · 20 MARKS',
        `8 × 1 Mark + 6 × 2 Marks = 20 Marks · Understanding, matching & vocabulary from ${pkg.titleEn}.`,
        8,
        6,
        6,
        3
      ),
      difficult: pickPaper(
        'difficult',
        'Difficult Mode',
        'DIFFICULT · 20 MARKS',
        `4 × 1 Mark + 8 × 2 Marks = 20 Marks · Deeper recall, word writing & short sentences from ${pkg.titleEn}.`,
        4,
        8,
        12,
        6
      ),
    },
  };
}
