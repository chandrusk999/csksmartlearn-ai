import { GREETINGS_15_SCENES, type GrtSceneData } from './greetingsClassroomData';
import type { AiTeacherStep, FiveEStageId, SceneFiveEPlan } from './twoLittleHands5EPlanData';

export function getGrtFiveEPlanForScene(scene: GrtSceneData): SceneFiveEPlan {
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
    exploreFocusKn: `ಚಟುವಟಿಕೆ ಮತ್ತು ಸುಳಿವುಗಳ ಮೂಲಕ "${scene.keyWords.slice(0, 4).join(', ')}" ಕಲ್ಪನೆಗೆ ಮಕ್ಕಳನ್ನು ಕರೆತನ್ನಿ.`,
    exploreFocusHi: `Use clues and activities to discover ${scene.keyWords.slice(0, 4).join(', ')}.`,
    explainFocusKn: scene.teachingSteps.map((t) => t.teacherInstructionKn).join(' '),
    explainFocusHi: scene.teachingSteps.map((t) => t.englishContent).join(' '),
    elaborateFocusKn: `ಸಂವಾದಾತ್ಮಕ ಚಟುವಟಿಕೆ ಮತ್ತು ಜೋಡಿ ಮಾತುಕತೆಯಲ್ಲಿ "${scene.title}" ಅಭ್ಯಾಸ ಮಾಡಿಸಿ.`,
    elaborateFocusHi: `Practice "${scene.title}" through interactive classroom activities and pair speaking.`,
    evaluateFocusKn: scene.revisionSummaryKn,
    evaluateFocusHi: scene.revisionSummary,
    demoStepsKn: scene.teachingSteps.map((t) => `${t.label}: ${t.teacherInstructionKn}`),
    demoStepsHi: scene.teachingSteps.map((t) => `${t.label}: ${t.action}`),
    aiTeachingSteps: buildGrtAiSteps(scene),
  };
}

function buildGrtAiSteps(scene: GrtSceneData): AiTeacherStep[] {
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
    title: 'Look at the Big Book',
    slideIdx: Math.min(1, lastSlide),
    voiceTextEn: `Children, look carefully at the picture. What do you see? ${scene.bigBookSlides[0]?.question || ''}`,
    explanationKn: scene.bigBookSlides[0]?.teacherNoteKn || scene.revisionSummaryKn,
    explanationHi: scene.bigBookSlides[0]?.sentence || scene.revisionSummary,
    actionInstruction: 'Point gently to the picture and ask children to look.',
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
    voiceTextEn: `Now it is your turn to play and practice ${scene.title}! Speak clearly and help your partner.`,
    explanationKn: 'ಮಕ್ಕಳಿಗೆ ಚಟುವಟಿಕೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ ಮಾತನಾಡಲು ಪ್ರೋತ್ಸಾಹಿಸಿ.',
    explanationHi: 'Let children practice in pairs using the interactive activity.',
    actionInstruction: 'Invite one pair to demonstrate in front of the class.',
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

export function getGrtStageEnglishScript(
  stageId: FiveEStageId,
  scene: GrtSceneData
): string {
  switch (stageId) {
    case 'engage':
      return `Good morning, my dear children! Come on, sit nicely, keep your eyes on me, and show me a big happy smile! Today we are going to learn "${scene.title}". Are you ready for a fun warm-up? ${scene.warmUp.prompt} ${scene.warmUp.actionCue ? `Let us do it together: ${scene.warmUp.actionCue}` : 'Let us begin happily together!'}`;
    case 'explore':
      return `Before we open the lesson, let us sit nicely with our hands on our lap and look at this picture together! Point gently and raise your hand quietly to tell me what you notice. Let us tap the clue cards and guess what we are going to learn today in "${scene.title}"!`;
    case 'explain':
      return scene.contentMode === 'poem'
        ? `Now listen carefully while I sing "${scene.title}" for you! Watch my face, my hands, and the Big Book picture on the right. First, just listen and enjoy. Next, copy my actions slowly and sing each line loudly and clearly with me. Let us begin!`
        : scene.contentMode === 'story'
          ? `It is story time, children! Sit comfortably and keep your eyes on the Big Book picture on the right. Listen carefully as I read "${scene.title}" slowly with expression. Watch my actions and repeat the key words happily with me!`
          : `Now listen carefully while I teach "${scene.title}" slowly and clearly! Keep your eyes on the words and match them with the Big Book picture on the right. First I will say the line with an action, then you will repeat it happily after me. Remember, speak slowly and clearly — you can do it!`;
    case 'elaborate':
      return `Awesome listening, children! Now it is your turn to practice "${scene.title}". First, let us try the interactive activity together on the screen. Then turn to the friend sitting next to you — take turns gently, listen when your partner speaks, smile, and say the English words aloud. I will walk around and clap for every great try!`;
    case 'evaluate':
      return `You all did wonderfully today! Now let us play a quick question round to check what we remember from "${scene.title}". Listen to each question carefully, take a moment to think, and raise your hand quietly when you know the answer. Even if you make a mistake, we will learn it together with a smile!`;
  }
}

export function getGrtPlanById(sceneId: string): SceneFiveEPlan {
  const scene = GREETINGS_15_SCENES.find((s) => s.id === sceneId) || GREETINGS_15_SCENES[0];
  return getGrtFiveEPlanForScene(scene);
}
