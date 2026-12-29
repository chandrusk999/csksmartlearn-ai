import React, { useMemo } from 'react';
import {
  CAP_SELLER_SCENES,
  CAP_TEXTBOOK_PDF_URL,
  type CapSceneData,
} from '../../../data/capSellerClassroomData';
import { getCapFiveEPlanForScene } from '../../../data/capSeller5EPlanData';
import { getCapSessionTheme } from '../../../utils/sessionThemeHelper';
import { CapSellerSceneActivities } from './CapSellerSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function CapSellerClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(
    () => new Map<string, CapSceneData>(CAP_SELLER_SCENES.map((s) => [s.id, s])),
    []
  );

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        CAP_SELLER_SCENES.map((sc) => {
        const plan = getCapFiveEPlanForScene(sc);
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
      eyebrow="Class 1 · English · Mridang · Unit 2 · Chapter 2"
      title="The Cap-seller and the Monkeys — 5E Teaching Guide"
      subtitle="10 focused 40-minute sessions covering Textbook pp. 54–74 · All 21 PDF Pages, Synced Story Big Book, Simple English + Kannada Scripts & Interactive Activities"
      chapterTitle="Unit 2 · Chapter 2: The Cap-seller and the Monkeys"
      pdfUrl={CAP_TEXTBOOK_PDF_URL}
      storageKey="cap_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getCapSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <CapSellerSceneActivities scene={raw} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
