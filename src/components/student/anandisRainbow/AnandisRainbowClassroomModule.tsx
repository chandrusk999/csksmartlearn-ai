import React, { useMemo } from 'react';
import {
  AR_SCENES,
  AR_TEXTBOOK_PDF_URL,
  type ArSceneData,
} from '../../../data/anandisRainbowClassroomData';
import { getArFiveEPlanForScene } from '../../../data/anandisRainbow5EPlanData';
import { getArSessionTheme } from '../../../utils/sessionThemeHelper';
import { AnandisRainbowSceneActivities } from './AnandisRainbowSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function AnandisRainbowClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(() => new Map<string, ArSceneData>(AR_SCENES.map((s) => [s.id, s])), []);

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        AR_SCENES.map((sc) => {
        const plan = getArFiveEPlanForScene(sc);
        return {
          id: sc.id,
          sceneNumber: sc.sceneNumber,
          title: sc.title,
          titleKn: sc.titleKn,
          pagesLabel: sc.pagesLabel,
          durationMinutes: sc.durationMinutes,
          contentMode: sc.contentMode,
          contentModeLabel: plan.contentModeLabel,
          coverImageUrl: sc.heroImage,
          coverAlt: sc.heroAlt,
          keyWords: sc.keyWords,
          readingLines: sc.importantSentences,
          teachingSteps: sc.teachingSteps,
          bigBookSlides: sc.bigBookSlides,
          checkQuestions: sc.checkQuestions,
          revisionSummary: sc.revisionSummary,
          revisionSummaryKn: sc.revisionSummaryKn,
          activityTitle: sc.activityTitle,
          activityInstructions: sc.activityInstructions,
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
      eyebrow="Class 1 · English · Mridang · Unit 4 · Chapter 2"
      title="Anandi’s Rainbow — 5E Classroom Teaching Guide"
      subtitle="4 focused 40-minute sessions covering Textbook pp. 115–119 · Big Book, VIBGYOR Painter, Cloud Drawing Pad & Indian Flag Activity"
      chapterTitle="Unit 4 · Chapter 2: Anandi’s Rainbow"
      pdfUrl={AR_TEXTBOOK_PDF_URL}
      storageKey="ar_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getArSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <AnandisRainbowSceneActivities kind={raw.activityKind} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
