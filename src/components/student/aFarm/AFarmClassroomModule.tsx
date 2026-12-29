import React, { useMemo } from 'react';
import {
  FARM_SCENES,
  FARM_TEXTBOOK_PDF_URL,
  type FarmSceneData,
} from '../../../data/aFarmClassroomData';
import { getFarmFiveEPlanForScene } from '../../../data/aFarm5EPlanData';
import { getFarmSessionTheme } from '../../../utils/sessionThemeHelper';
import { AFarmSceneActivities } from './AFarmSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function AFarmClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(() => new Map<string, FarmSceneData>(FARM_SCENES.map((s) => [s.id, s])), []);

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        FARM_SCENES.map((sc) => {
        const plan = getFarmFiveEPlanForScene(sc);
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
      eyebrow="Class 1 · English · Mridang Part II · Unit 2 · Lesson 3"
      title="A Farm — 5E Classroom Teaching Guide"
      subtitle="6 focused 40-minute sessions covering Textbook pp. 75–83 · Big Book, Simple English + Kannada Scripts & Interactive Activities"
      chapterTitle="Part II · Unit 2 · Lesson 3: A Farm"
      pdfUrl={FARM_TEXTBOOK_PDF_URL}
      storageKey="farm_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getFarmSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <AFarmSceneActivities activityKind={raw.activityKind} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
