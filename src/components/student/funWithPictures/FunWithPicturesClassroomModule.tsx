import React, { useMemo } from 'react';
import {
  FWP_SCENES,
  FWP_TEXTBOOK_PDF_URL,
  type FwpSceneData,
} from '../../../data/funWithPicturesClassroomData';
import { getFwpFiveEPlanForScene } from '../../../data/funWithPictures5EPlanData';
import { getFwpSessionTheme } from '../../../utils/sessionThemeHelper';
import { FunWithPicturesSceneActivities } from './FunWithPicturesSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function FunWithPicturesClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(() => new Map<string, FwpSceneData>(FWP_SCENES.map((s) => [s.id, s])), []);

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        FWP_SCENES.map((sc) => {
        const plan = getFwpFiveEPlanForScene(sc);
        return {
          id: sc.id,
          sceneNumber: sc.sceneNumber,
          title: sc.title,
          titleKn: sc.titleKn,
          pagesLabel: sc.pagesLabel,
          durationMinutes: sc.durationMinutes,
          contentMode: sc.contentMode,
          contentModeLabel: plan.contentModeLabel,
          coverImageUrl: sc.coverImageUrl,
          keyWords: sc.keyWords,
          readingLines: sc.importantSentences,
          teachingSteps: sc.teachingSteps,
          bigBookSlides: sc.bigBookSlides,
          checkQuestions: sc.checkQuestions,
          revisionSummary: sc.revisionSummary,
          revisionSummaryKn: sc.revisionSummaryKn,
          accentColor: '#0B3C7D',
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
      eyebrow="Class 1 · English · Mridang · Unit 3 · Chapter 1"
      title="Fun with Pictures — 5E Classroom Teaching Guide"
      subtitle="7 focused 40-minute sessions covering Textbook pp. 84–97 · Big Book, Simple English + Kannada Scripts & Interactive Activities"
      chapterTitle="Unit 3 · Chapter 1: Fun with Pictures"
      pdfUrl={FWP_TEXTBOOK_PDF_URL}
      storageKey="fwp_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getFwpSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <FunWithPicturesSceneActivities activityKind={raw.activityKind} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
