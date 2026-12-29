import { CAP_SELLER_SCENES, type CapSceneData } from './capSellerClassroomData';
import type { AiTeacherStep, FiveEStageId, SceneFiveEPlan } from './twoLittleHands5EPlanData';

export function getCapFiveEPlanForScene(scene: CapSceneData): SceneFiveEPlan {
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
    exploreFocusKn: `ಚಟುವಟಿಕೆಯ ಮೂಲಕ "${scene.keyWords.slice(0, 4).join(', ')}" ಕಲ್ಪನೆಗೆ ಮಕ್ಕಳನ್ನು ಕರೆತನ್ನಿ.`,
    exploreFocusHi: `Help children discover ${scene.keyWords.slice(0, 4).join(', ')} through the Explore activity.`,
    explainFocusKn: scene.teachingSteps.map((t) => t.teacherInstructionKn).join(' '),
    explainFocusHi: scene.teachingSteps.map((t) => t.englishContent).join(' '),
    elaborateFocusKn: `ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆಯಲ್ಲಿ "${scene.title}" ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.`,
    elaborateFocusHi: `Practice "${scene.title}" through the interactive hands-on activity.`,
    evaluateFocusKn: scene.revisionSummaryKn,
    evaluateFocusHi: scene.revisionSummary,
    demoStepsKn: scene.teachingSteps.map((t) => `${t.label}: ${t.teacherInstructionKn}`),
    demoStepsHi: scene.teachingSteps.map((t) => `${t.label}: ${t.action}`),
    aiTeachingSteps: buildCapAiSteps(scene),
  };
}

function buildCapAiSteps(scene: CapSceneData): AiTeacherStep[] {
  const steps: AiTeacherStep[] = [];
  const lastSlide = Math.max(0, scene.bigBookSlides.length - 1);

  steps.push({
    id: `${scene.id}-ai-engage`,
    eStage: 'engage',
    title: `Warm-Up: ${scene.warmUp.title}`,
    slideIdx: 0,
    voiceTextEn: `Good morning, children! ${scene.warmUp.prompt}`,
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
    voiceTextEn: `Now it is your turn to practice ${scene.title}! Speak clearly and enjoy learning.`,
    explanationKn: 'ಮಕ್ಕಳಿಗೆ ಚಟುವಟಿಕೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ ಮಾತನಾಡಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
    explanationHi: 'Let children practice using the interactive activity.',
    actionInstruction: 'Invite pairs to try happily in front of the class.',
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

export function getCapStageEnglishScript(
  stageId: FiveEStageId,
  scene: CapSceneData
): string {
  switch (stageId) {
    case 'engage':
      return `Good morning, my dear children! Sit nicely, eyes on me, big smile! ${scene.warmUp.prompt}`;
    case 'explore':
      return `Before we open the Big Book, let us play this quick game to discover what we are learning today!`;
    case 'explain':
      return scene.contentMode === 'poem'
        ? `Listen carefully while I sing "${scene.title}"! Copy my actions and sing happily together!`
        : `Listen carefully while I read "${scene.title}" with expression! Watch the Big Book picture on the right and repeat with me!`;
    case 'elaborate':
      return `Awesome listening! Now let us practice "${scene.title}" in our fun interactive activity.`;
    case 'evaluate':
      return `You all did wonderfully! Let us try a quick check to see what we remember from "${scene.title}".`;
  }
}

export function getCapPlanById(sceneId: string): SceneFiveEPlan {
  const scene = CAP_SELLER_SCENES.find((s) => s.id === sceneId) || CAP_SELLER_SCENES[0];
  return getCapFiveEPlanForScene(scene);
}
