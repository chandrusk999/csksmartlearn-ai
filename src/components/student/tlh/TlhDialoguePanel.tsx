import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type {
  DialogueTurn,
  ResponseSituationId,
  StageConversationBundle,
} from '../../../data/twoLittleHandsDialoguesData';
import {
  speakEnglishText,
  TlhExplanationAudioBtn,
  useTlhVoicePrefs,
} from './TlhAudioControls';

interface TlhDialoguePanelProps {
  bundle: StageConversationBundle;
  showChildResponses: boolean;
  showExplanations: boolean;
  largeScriptMode?: boolean;
}

function speakerBadge(speaker: DialogueTurn['speaker']): { label: string; cls: string; wrap: string } {
  switch (speaker) {
    case 'teacher':
      return {
        label: 'Teacher',
        cls: 'bg-[#0B3C7D] text-[#FFC93C]',
        wrap: 'border-[#B9D5F7] bg-[#F4F9FF]',
      };
    case 'childA':
      return {
        label: 'Child A',
        cls: 'bg-[#7C3AED] text-white',
        wrap: 'border-[#DDD6FE] bg-[#F5F3FF]',
      };
    case 'childB':
      return {
        label: 'Child B',
        cls: 'bg-[#047857] text-white',
        wrap: 'border-[#A7F3D0] bg-[#ECFDF5]',
      };
    default:
      return {
        label: 'Children',
        cls: 'bg-[#047857] text-white',
        wrap: 'border-[#BBF7D0] bg-[#F0FDF4]',
      };
  }
}

export function TlhDialoguePanel({
  bundle,
  showChildResponses,
  showExplanations,
  largeScriptMode = false,
}: TlhDialoguePanelProps) {
  const [prefs] = useTlhVoicePrefs();
  const [activeSit, setActiveSit] = useState<ResponseSituationId | 'main'>('main');

  const situationOrder: ResponseSituationId[] = [
    'correct',
    'wrong',
    'no_response',
    'few_participate',
    'pair_group',
  ];

  const turnsToDisplay =
    activeSit === 'main' ? bundle.turns : bundle.situations[activeSit].turns;

  const visibleTurns = showChildResponses
    ? turnsToDisplay
    : turnsToDisplay.filter((t) => t.speaker === 'teacher');

  return (
    <div className="space-y-3">
      {/* Main Dialogue + 5 Classroom Response Situations Switcher */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveSit('main')}
          className={`rounded-lg px-3 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
            activeSit === 'main'
              ? 'bg-[#0B3C7D] text-[#FFC93C]'
              : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
          }`}
        >
          Main Dialogue
        </button>
        {situationOrder.map((id) => {
          const sit = bundle.situations[id];
          const isCur = activeSit === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSit(id)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                isCur
                  ? 'bg-[#0B3C7D] text-white'
                  : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              {sit.label}
            </button>
          );
        })}
      </div>

      {activeSit !== 'main' && (
        <div
          className={`rounded-xl border px-3 py-2 text-xs font-extrabold ${bundle.situations[activeSit].toneClass}`}
        >
          Situation: {bundle.situations[activeSit].label} —{' '}
          <span className="student-kn">
            {prefs.explanationLang === 'hi'
              ? bundle.situations[activeSit].labelHi
              : bundle.situations[activeSit].labelKn}
          </span>
        </div>
      )}

      {/* Dialogue Turns */}
      <div className="space-y-2">
        {visibleTurns.map((turn, idx) => {
          const style = speakerBadge(turn.speaker);
          const expl = prefs.explanationLang === 'hi' ? turn.hi : turn.kn;
          return (
            <div
              key={`${activeSit}-${idx}-${turn.en}`}
              className={`rounded-2xl border p-3 ${style.wrap}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${style.cls}`}>
                      {style.label}
                    </span>
                    {turn.action && (
                      <span className="text-[11px] font-bold text-[#5B6B85]">
                        Action: {turn.action}
                      </span>
                    )}
                  </div>
                  <p
                    className={`font-extrabold text-[#0B3C7D] ${
                      largeScriptMode ? 'text-lg sm:text-xl leading-snug' : 'text-sm'
                    }`}
                  >
                    &ldquo;{turn.en}&rdquo;
                  </p>
                  {showExplanations && expl && (
                    <p
                      className={`student-kn font-semibold text-[#5B6B85] ${
                        largeScriptMode ? 'text-sm' : 'text-xs'
                      }`}
                    >
                      {prefs.explanationLang === 'hi' ? 'हिन्दी: ' : 'ಕನ್ನಡ: '}
                      {expl}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => speakEnglishText(turn.en, 0.9)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#B9D5F7] bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" /> EN
                  </button>
                  {showExplanations && (
                    <TlhExplanationAudioBtn
                      knText={turn.kn}
                      hiText={turn.hi}
                      label={prefs.explanationLang === 'hi' ? 'हि' : 'ಕ'}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
