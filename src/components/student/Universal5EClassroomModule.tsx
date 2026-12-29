import React, { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { LessonLearningPackage } from '../../types/step4';
import {
  buildUniversalSessions,
  type UniversalSessionData,
} from '../../utils/universalLesson5EBuilder';
import { getUniversalSessionTheme } from '../../utils/sessionThemeHelper';
import { speakEnglishText, unlockTlhAudio } from './tlh/TlhAudioControls';
import { Unit1Style5EShell, type SharedSessionItem } from './Unit1Style5EShell';

interface Props {
  pkg: LessonLearningPackage;
  chapterLabel?: string;
  enableBigBookTracing?: boolean;
  onContinueToVocabulary?: () => void;
  onTeachingFocusChange?: (focused: boolean) => void;
  finishButtonLabel?: string;
}

export function Universal5EClassroomModule({
  pkg,
  chapterLabel = 'Class 1 · English · Mridang',
  enableBigBookTracing = false,
  onContinueToVocabulary,
  onTeachingFocusChange,
  finishButtonLabel,
}: Props) {
  const [activePromptIdx, setActivePromptIdx] = useState<number | null>(null);
  const rawSessions = useMemo(() => buildUniversalSessions(pkg), [pkg]);
  const byId = useMemo(
    () => new Map<string, UniversalSessionData>(rawSessions.map((s) => [s.id, s])),
    [rawSessions]
  );

  const sessions: SharedSessionItem[] = useMemo(
    () =>
      rawSessions.map((sc) => ({
        id: sc.id,
        sceneNumber: sc.sceneNumber,
        title: sc.title,
        titleKn: sc.titleKn,
        pagesLabel: sc.pagesLabel,
        contentMode: sc.contentMode,
        coverImageUrl: sc.coverImage,
        accentColor: '#0B3C7D',
        objectives: sc.objectives,
        keyWords: sc.keyWords,
        readingLines: sc.importantSentences,
        teachingSteps: sc.teachingSteps,
        bigBookSlides: sc.bigBookSlides,
        checkQuestions: sc.checkQuestions.map((q) => ({
          id: q.id,
          format: 'mcq' as const,
          prompt: q.prompt,
          options: q.options,
          correctAnswer: q.correctAnswer,
          teacherExplanation: q.explanation,
        })),
        revisionSummary: sc.revisionSummary,
        revisionSummaryKn: sc.revisionSummaryKn,
        activityTitle: sc.activityTitle,
        activityInstructions: sc.activityInstructions,
      })),
    [rawSessions]
  );

  return (
    <Unit1Style5EShell
      eyebrow={chapterLabel}
      title={`${pkg.titleEn} — 5E Classroom Teaching Guide`}
      subtitle={`${sessions.length} focused 40-minute sessions · Big Book, Simple English Teacher Scripts & Interactive Activities`}
      chapterTitle={pkg.titleEn}
      storageKey={`universal_5e_progress_v1_${pkg.lessonId}`}
      sessions={sessions}
      enableBigBookTracing={enableBigBookTracing}
      getTheme={(s) =>
        getUniversalSessionTheme(s.sceneNumber, s.title, s.keyWords, s.objectives || [])
      }
      renderElaborateActivity={(s) => {
        const raw = byId.get(s.id);
        if (!raw) return null;
        return (
          <div className="space-y-4">
            {raw.activityInstructionsKn && (
              <p className="student-kn text-xs font-bold text-[#5B6B85]">
                {raw.activityInstructionsKn}
              </p>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {raw.activityPrompts.map((item, i) => (
                <button
                  key={`${item}-${i}`}
                  type="button"
                  onClick={() => {
                    setActivePromptIdx(i);
                    unlockTlhAudio();
                    speakEnglishText(item, 0.88);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-3 text-left transition cursor-pointer ${
                    activePromptIdx === i
                      ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
                  }`}
                >
                  <span className="text-xs font-extrabold text-[#0B3C7D]">{item}</span>
                  <Volume2 className="h-4 w-4 shrink-0 text-[#1B5FB0]" />
                </button>
              ))}
            </div>

            {raw.conversationPrompts.length > 0 && (
              <div className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
                <p className="text-xs font-extrabold uppercase tracking-wide text-[#1B5FB0]">
                  Let Us Speak Together
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {raw.conversationPrompts.map((cp) => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        unlockTlhAudio();
                        speakEnglishText(`${cp.questionEn} ${cp.sampleAnswerEn}`, 0.88);
                      }}
                      className="rounded-xl border border-[#D9E6F5] bg-white p-3 text-left hover:border-[#0B3C7D] cursor-pointer"
                    >
                      <p className="text-xs font-extrabold text-[#0B3C7D]">{cp.questionEn}</p>
                      {cp.questionKn && (
                        <p className="student-kn text-[11px] font-bold text-[#5B6B85]">
                          {cp.questionKn}
                        </p>
                      )}
                      <p className="mt-1 text-[11px] font-bold text-[#14532D]">
                        Sample: {cp.sampleAnswerEn}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
      onContinueToVocabulary={onContinueToVocabulary}
      onTeachingFocusChange={onTeachingFocusChange}
      finishButtonLabel={finishButtonLabel}
    />
  );
}
