import React, { useMemo } from 'react';
import {
  TFS_SCENES,
  TFS_TEXTBOOK_PDF_URL,
  type TfsSceneData,
} from '../../../data/fourSeasonsClassroomData';
import { getTfsFiveEPlanForScene } from '../../../data/fourSeasons5EPlanData';
import { getTfsSessionTheme } from '../../../utils/sessionThemeHelper';
import { FourSeasonsSceneActivities } from './FourSeasonsSceneActivities';
import { Unit1Style5EShell, type SharedSessionItem } from '../Unit1Style5EShell';
import { applyUnit2to4BigBookSync } from '../../../data/unit2to4BigBookEnricher';

interface Props {
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function FourSeasonsClassroomModule({
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const byId = useMemo(() => new Map<string, TfsSceneData>(TFS_SCENES.map((s) => [s.id, s])), []);

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      applyUnit2to4BigBookSync(
        TFS_SCENES.map((sc) => {
        const plan = getTfsFiveEPlanForScene(sc);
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
      eyebrow="Class 1 · English · Mridang · Unit 4 · Chapter 1"
      title="The Four Seasons — 5E Classroom Teaching Guide"
      subtitle="6 focused 40-minute sessions covering Textbook pp. 106–114 · Big Book, Monsoon Word Hunt, Paper Hat Craft & Simple English + Kannada Scripts"
      chapterTitle="Unit 4 · Chapter 1: The Four Seasons"
      pdfUrl={TFS_TEXTBOOK_PDF_URL}
      storageKey="tfs_classroom_progress_v1"
      sessions={sessions}
      getTheme={(s) => getTfsSessionTheme(s.sceneNumber, s.title, s.keyWords)}
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        return raw ? <FourSeasonsSceneActivities kind={raw.activityKind} /> : null;
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
      enableBigBookTracing
    />
  );
}
