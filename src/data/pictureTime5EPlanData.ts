import { PICTURE_TIME_SCENES, type PtSceneData } from './pictureTimeClassroomData';
import type { AiTeacherStep, FiveEStageId, SceneFiveEPlan } from './twoLittleHands5EPlanData';

export function getPtFiveEPlanForScene(scene: PtSceneData): SceneFiveEPlan {
  const modeLabel =
    scene.contentMode === 'poem'
      ? 'Action Poem Session'
      : scene.contentMode === 'story'
        ? 'Storytelling Session'
        : 'Guided Language Session';

  return {
    sceneId: scene.id,
    titleHi: scene.title,
    contentMode: scene.contentMode === 'poem' ? 'poem' : 'lesson',
    contentModeLabel: modeLabel,
    periodTitle: `Period ${scene.sceneNumber} · ${scene.title} (${scene.pagesLabel})`,
    poemOrReadingLines: scene.importantSentences,
    engageFocusKn: scene.warmUp.promptKn,
    engageFocusHi: scene.warmUp.prompt,
    exploreFocusKn: `ಚಟುವಟಿಕೆಯ ಮೂಲಕ "${scene.keyWords.slice(0, 4).join(', ')}" ಪದಗಳ ಕಡೆಗೆ ಮಕ್ಕಳ ಗಮನ ಸೆಳೆಯಿರಿ.`,
    exploreFocusHi: `Help children discover ${scene.keyWords.slice(0, 4).join(', ')} through the Explore activity.`,
    explainFocusKn: scene.teachingSteps.map((t) => t.teacherInstructionKn).join(' '),
    explainFocusHi: scene.teachingSteps.map((t) => t.englishContent).join(' '),
    elaborateFocusKn: `ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆಯಲ್ಲಿ "${scene.title}" ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.`,
    elaborateFocusHi: `Practice "${scene.title}" through the interactive hands-on activity.`,
    evaluateFocusKn: scene.revisionSummaryKn,
    evaluateFocusHi: scene.revisionSummary,
    demoStepsKn: scene.teachingSteps.map((t) => `${t.label}: ${t.teacherInstructionKn}`),
    demoStepsHi: scene.teachingSteps.map((t) => `${t.label}: ${t.action}`),
    aiTeachingSteps: buildPtAiSteps(scene),
  };
}

function buildPtAiSteps(scene: PtSceneData): AiTeacherStep[] {
  const steps: AiTeacherStep[] = [];
  const lastSlide = Math.max(0, scene.bigBookSlides.length - 1);

  steps.push({
    id: `${scene.id}-ai-engage`,
    eStage: 'engage',
    title: `Warm-Up: ${scene.warmUp.title}`,
    slideIdx: 0,
    voiceTextEn: `Good morning, children! Today we are learning ${scene.title}. ${scene.warmUp.prompt}`,
    explanationKn: scene.warmUp.promptKn,
    explanationHi: scene.warmUp.prompt,
    actionInstruction: scene.warmUp.actionCue,
    hasQuestionPause: Boolean(scene.warmUp.quickQuestion),
    questionEn: scene.warmUp.quickQuestion,
    expectedAnswerEn: scene.warmUp.quickAnswer,
    praiseEn: 'Wonderful! You are ready to learn!',
  });

  steps.push({
    id: `${scene.id}-ai-explore`,
    eStage: 'explore',
    title: 'Discover Today’s Main Theme',
    slideIdx: Math.min(1, lastSlide),
    voiceTextEn: `Children, look carefully and play this quick game! ${scene.bigBookSlides[0]?.question || ''}`,
    explanationKn: scene.bigBookSlides[0]?.teacherNoteKn || scene.revisionSummaryKn,
    explanationHi: scene.bigBookSlides[0]?.sentence || scene.revisionSummary,
    actionInstruction: 'Invite children to guess together with hands raised.',
  });

  scene.teachingSteps.forEach((st, idx) => {
    steps.push({
      id: `${scene.id}-ai-exp-${idx}`,
      eStage: 'explain',
      title: st.label,
      slideIdx: Math.min(idx, lastSlide),
      voiceTextEn: st.explainScriptEn,
      explanationKn: st.teacherInstructionKn,
      explanationHi: st.englishContent,
      actionInstruction: st.action,
      isPoem: scene.contentMode === 'poem',
      isDemonstration: true,
    });
  });

  steps.push({
    id: `${scene.id}-ai-elaborate`,
    eStage: 'elaborate',
    title: 'Interactive Practice Time',
    slideIdx: lastSlide,
    voiceTextEn: `Now it is your turn to play and practice ${scene.title}! Speak clearly and enjoy learning.`,
    explanationKn: 'ಮಕ್ಕಳಿಗೆ ಚಟುವಟಿಕೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ ಮಾತನಾಡಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
    explanationHi: 'Let children practice using the interactive activity.',
    actionInstruction: 'Invite one child or pair to try in front of the class.',
  });

  const firstQ = scene.checkQuestions[0];
  steps.push({
    id: `${scene.id}-ai-eval`,
    eStage: 'evaluate',
    title: 'Quick Check & Wrap-Up',
    slideIdx: lastSlide,
    voiceTextEn: firstQ
      ? `Great job today! Let me ask one quick question: ${firstQ.prompt}`
      : `Great job today! ${scene.revisionSummary}`,
    explanationKn: scene.revisionSummaryKn,
    explanationHi: scene.revisionSummary,
    actionInstruction: 'Clap together to celebrate learning!',
    hasQuestionPause: Boolean(firstQ),
    questionEn: firstQ?.prompt,
    expectedAnswerEn: firstQ?.correctAnswer,
    praiseEn: 'Super stars! Give yourselves a big clap!',
  });

  return steps;
}

export function getPtStageEnglishScript(
  stageId: FiveEStageId,
  scene: PtSceneData
): string {
  switch (stageId) {
    case 'engage':
      return `Good morning, my dear children! Sit nicely, keep your eyes on me, and show a big happy smile! Are you ready for a fun warm-up? ${scene.warmUp.prompt} ${scene.warmUp.actionCue}`;
    case 'explore':
      return `Before we open the Big Book, let us play a short discovery game together to find out what we are going to learn today!`;
    case 'explain':
      return scene.contentMode === 'poem'
        ? `Listen carefully while I sing "${scene.title}" for you! Watch my hands and the Big Book picture on the right. First just listen, then sing happily with actions!`
        : `Listen carefully while I teach "${scene.title}" slowly and clearly! Watch the Big Book picture on the right and repeat each English word happily with me!`;
    case 'elaborate':
      return `Awesome listening, children! Now it is your turn to practice "${scene.title}" in our fun interactive activity. Take turns kindly and say the English words aloud!`;
    case 'evaluate':
      return `You all did wonderfully today! Let us try a quick question round to see what we remember from "${scene.title}". Listen carefully, think, and answer with a smile!`;
  }
}

export function getPtPlanById(sceneId: string): SceneFiveEPlan {
  const scene = PICTURE_TIME_SCENES.find((s) => s.id === sceneId) || PICTURE_TIME_SCENES[0];
  return getPtFiveEPlanForScene(scene);
}
