import React from 'react';
import { BookOpenCheck, MessageSquare, Volume2 } from 'lucide-react';
import { speakEnglishText, unlockTlhAudio } from './tlh/TlhAudioControls';

interface DualTeacherScriptCardProps {
  heading?: string;
  interactText: string;
  explainText: string;
  /** Optional natural Kannada translation shown right beneath Part 1. */
  interactTextKn?: string;
  /** Optional natural Kannada translation shown right beneath Part 2. */
  explainTextKn?: string;
  interactLabel?: string;
  explainLabel?: string;
  compact?: boolean;
}

/**
 * Clean 2-part Simple English Teacher Script card (with Kannada meaning directly underneath each part):
 *   1. How to Interact with Children (classroom warmth, attention, turn-taking)
 *   2. Explain Content About Today's Lesson (simple English explanation & transition)
 */
export function DualTeacherScriptCard({
  heading,
  interactText,
  explainText,
  interactTextKn,
  explainTextKn,
  interactLabel = '1. How to Interact with Children',
  explainLabel = '2. Explain Today’s Content',
  compact = false,
}: DualTeacherScriptCardProps) {
  return (
    <div
      className={`rounded-2xl border border-[#B9D5F7] bg-[#EEF5FF] ${
        compact ? 'space-y-2 p-2.5' : 'space-y-2.5 p-3.5'
      }`}
    >
      {heading && (
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0B3C7D]">
          {heading}
        </p>
      )}
      <div className="grid gap-2 md:grid-cols-2">
        {/* Part 1: Interaction with children */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#CBE0FA] bg-white px-3 py-2.5">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              <MessageSquare className="h-3 w-3 shrink-0" />
              <span>{interactLabel}</span>
            </p>
            <p
              className={`font-bold leading-relaxed text-[#0B3C7D] ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              &ldquo;{interactText}&rdquo;
            </p>
            {interactTextKn && (
              <p
                className={`student-kn rounded-lg border border-[#DCEBFF] bg-[#F5F9FF] px-2.5 py-1.5 font-semibold leading-relaxed text-[#1E3A5F] ${
                  compact ? 'text-[11px]' : 'text-xs'
                }`}
              >
                <span className="mr-1 font-extrabold text-[#1B5FB0]">ಕನ್ನಡ:</span>
                {interactTextKn}
              </p>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                unlockTlhAudio();
                speakEnglishText(interactText, 0.88);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#B9D5F7] bg-[#F4F9FF] px-2.5 py-1 text-[10px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
            >
              <Volume2 className="h-3 w-3" />
              <span>Say</span>
            </button>
          </div>
        </div>

        {/* Part 2: Explain lesson content */}
        <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#C6E8CE] bg-[#F2FBF4] px-3 py-2.5">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#14532D]">
              <BookOpenCheck className="h-3 w-3 shrink-0" />
              <span>{explainLabel}</span>
            </p>
            <p
              className={`font-bold leading-relaxed text-[#14532D] ${
                compact ? 'text-[11px]' : 'text-xs'
              }`}
            >
              &ldquo;{explainText}&rdquo;
            </p>
            {explainTextKn && (
              <p
                className={`student-kn rounded-lg border border-[#CBEAD2] bg-white px-2.5 py-1.5 font-semibold leading-relaxed text-[#164E2E] ${
                  compact ? 'text-[11px]' : 'text-xs'
                }`}
              >
                <span className="mr-1 font-extrabold text-[#15803D]">ಕನ್ನಡ:</span>
                {explainTextKn}
              </p>
            )}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                unlockTlhAudio();
                speakEnglishText(explainText, 0.88);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#B6E2BF] bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
            >
              <Volume2 className="h-3 w-3" />
              <span>Say</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
