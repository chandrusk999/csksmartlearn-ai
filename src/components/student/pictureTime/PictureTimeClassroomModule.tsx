import React, { useMemo } from 'react';
import {
  PICTURE_TIME_SCENES,
  PT_TEXTBOOK_PDF_URL,
  type PtSceneData,
} from '../../../data/pictureTimeClassroomData';
import { getPtFiveEPlanForScene } from '../../../data/pictureTime5EPlanData';
import { getPtSessionTheme } from '../../../utils/sessionThemeHelper';
import { PictureTimeSceneActivities } from './PictureTimeSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function PictureTimeClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(
    () => new Map<string, PtSceneData>(PICTURE_TIME_SCENES.map((s) => [s.id, s])),
    []
  );

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        PICTURE_TIME_SCENES.map((sc) => {
        const plan = getPtFiveEPlanForScene(sc);
        return {
          id: sc.id,
          sceneNumber: sc.sceneNumber,
          title: sc.title,
          titleKn: sc.titleKn,
          pagesLabel: sc.pagesLabel,
          contentMode: sc.contentMode,
          contentModeLabel: plan.contentModeLabel,
          coverImageUrl: sc.coverImage,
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
      })
      ),
    []
  );

  return (
    <Unit1Style5EShell
      eyebrow="Class 1 · English · Mridang · Unit 2 · Chapter 1"
      title="Picture Time — 5E Classroom Teaching Guide"
      subtitle="8 focused 40-minute sessions covering Textbook pp. 47–53 · Official NCERT PDF Pages, Big Book, Simple English + Kannada Scripts & Interactive Activities"
      chapterTitle="Unit 2 · Chapter 1: Picture Time"
      pdfUrl={PT_TEXTBOOK_PDF_URL}
      storageKey="pt_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getPtSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <PictureTimeSceneActivities scene={raw} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
