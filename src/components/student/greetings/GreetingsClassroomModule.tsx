import React, { useMemo } from 'react';
import {
  GREETINGS_15_SCENES,
  GRT_TEXTBOOK_PDF_URL,
  type GrtSceneData,
} from '../../../data/greetingsClassroomData';
import { getGrtFiveEPlanForScene } from '../../../data/greetings5EPlanData';
import { getGrtSessionTheme } from '../../../utils/sessionThemeHelper';
import { GreetingsSceneActivities } from './GreetingsSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import imgGrtE2Explore from '../../../assets/images/grt_e2_explore_concept_1798047286622.jpg';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function GreetingsClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(
    () => new Map<string, GrtSceneData>(GREETINGS_15_SCENES.map((s) => [s.id, s])),
    []
  );

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      GREETINGS_15_SCENES.map((sc, idx) => {
        const plan = getGrtFiveEPlanForScene(sc);
        return {
          id: sc.id,
          sceneNumber: sc.sceneNumber,
          title: sc.title,
          titleKn: sc.titleKn,
          pagesLabel: sc.pagesLabel,
          contentMode: sc.contentMode,
          contentModeLabel: plan.contentModeLabel,
          coverImageUrl: sc.coverImage,
          exploreConceptImageUrl: idx === 0 ? imgGrtE2Explore : sc.coverImage,
          accentColor: sc.accentColor,
          objectives: sc.objectives,
          keyWords: sc.keyWords,
          readingLines: sc.importantSentences,
          teachingSteps: sc.teachingSteps,
          bigBookSlides: sc.bigBookSlides,
          listenItems: sc.listenItems,
          checkQuestions: sc.checkQuestions,
          revisionSummary: sc.revisionSummary,
          revisionSummaryKn: sc.revisionSummaryKn,
          stageFocusKn: {
            engage: plan.engageFocusKn,
            explore: plan.exploreFocusKn,
            explain: plan.explainFocusKn,
            elaborate: plan.elaborateFocusKn,
            evaluate: plan.evaluateFocusKn,
          },
          stageFocusHi: {
            engage: plan.engageFocusHi,
            explore: plan.exploreFocusHi,
            explain: plan.explainFocusHi,
            elaborate: plan.elaborateFocusHi,
            evaluate: plan.evaluateFocusHi,
          },
        };
      }),
    []
  );

  return (
    <Unit1Style5EShell
      eyebrow="Class 1 · English · Mridang · Unit 1 · Chapter 2"
      title="Greetings — 5E Classroom Teaching Guide"
      subtitle="15 focused 40-minute sessions · Big Book, Simple English + Kannada Scripts & Interactive Activities"
      chapterTitle="Chapter 2: Greetings"
      pdfUrl={GRT_TEXTBOOK_PDF_URL}
      storageKey="grt_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getGrtSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <GreetingsSceneActivities scene={raw} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
