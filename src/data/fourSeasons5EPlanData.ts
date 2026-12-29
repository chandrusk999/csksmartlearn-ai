import { TFS_SCENES, type TfsSceneData } from './fourSeasonsClassroomData';
import type { AiTeacherStep, FiveEStageId, SceneFiveEPlan } from './twoLittleHands5EPlanData';

export function getTfsFiveEPlanForScene(scene: TfsSceneData): SceneFiveEPlan {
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
    aiTeachingSteps: buildTfsAiSteps(scene),
  };
}

function buildTfsAiSteps(scene: TfsSceneData): AiTeacherStep[] {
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
    praiseEn: 'Wonderful! You are ready to explore the four seasons!',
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
    id: `${scene.id}-ai-elab`,
    eStage: 'elaborate',
    title: `Hands-On Practice: ${scene.title}`,
    slideIdx: lastSlide,
    voiceTextEn: `Great listening, children! Now let us practice ${scene.title} together with our fun activity!`,
    explanationKn: `ಮಕ್ಕಳಿಂದ "${scene.title}" ಚಟುವಟಿಕೆಯನ್ನು ನಗುಮುಖದಿಂದ ಮಾಡಿಸಿ.`,
    explanationHi: `Practice key words: ${scene.keyWords.slice(0, 5).join(', ')}`,
    actionInstruction: 'Invite pairs to try and applaud every cheerful attempt!',
    hasQuestionPause: true,
    questionEn: scene.bigBookSlides[0]?.question || `What did you enjoy in ${scene.title}?`,
    expectedAnswerEn: scene.warmUp.quickAnswer || scene.keyWords[0],
    praiseEn: 'Fantastic effort, little weather explorers!',
  });

  steps.push({
    id: `${scene.id}-ai-eval`,
    eStage: 'evaluate',
    title: 'Quick Check & Recap',
    slideIdx: lastSlide,
    voiceTextEn: `Let us check what we learned today! ${scene.revisionSummary}`,
    explanationKn: scene.revisionSummaryKn,
    explanationHi: scene.revisionSummary,
    actionInstruction: 'Encourage hands raised and celebrate every joyful try!',
  });

  return steps;
}

export const TFS_STAGE_ORDER: FiveEStageId[] = [
  'engage',
  'explore',
  'explain',
  'elaborate',
  'evaluate',
];

export const TFS_FIVE_E_PLANS: Record<string, SceneFiveEPlan> = Object.fromEntries(
  TFS_SCENES.map((s) => [s.id, getTfsFiveEPlanForScene(s)])
);
