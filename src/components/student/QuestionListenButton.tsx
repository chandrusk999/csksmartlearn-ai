import React, { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import {
  discoverAvailableVoices,
  getStoredVoicePreferences,
  resolvePreferredVoiceForSlot,
  speakTextWithVoice,
  stopAllVoicePlayback,
  type VoiceServiceStatus,
} from '../../services/voiceService';

let sharedVoicePromise: Promise<VoiceServiceStatus> | null = null;

function getSharedVoices(): Promise<VoiceServiceStatus> {
  if (!sharedVoicePromise) {
    sharedVoicePromise = discoverAvailableVoices();
  }
  return sharedVoicePromise;
}

interface QuestionListenButtonProps {
  text: string;
  textKn?: string;
  preferKannada?: boolean;
  label?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Kid-friendly Listen button placed in front of questions and prompts.
 * Respects the student's saved Common Voice preferences (Kannada / Indian English, Male / Female, Speed, Volume).
 */
export function QuestionListenButton({
  text,
  textKn,
  preferKannada = false,
  label,
  compact = false,
  className = '',
}: QuestionListenButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (speaking) {
        stopAllVoicePlayback();
      }
    };
  }, [speaking]);

  const cleanText = (preferKannada && textKn?.trim() ? textKn : text || textKn || '').trim();
  if (!cleanText) return null;

  const hasKannadaScript = /[\u0C80-\u0CFF]/.test(cleanText);
  const useKannadaVoice = preferKannada || hasKannadaScript;
  const resolvedLabel = label ?? (preferKannada ? 'ಕೇಳಿ' : 'Listen');
  const stopLabel = preferKannada ? 'ನಿಲ್ಲಿಸಿ' : 'Stop';

  const handleToggleSpeak = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopAllVoicePlayback();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    try {
      const status = await getSharedVoices();
      const prefs = getStoredVoicePreferences(useKannadaVoice);
      const targetLang = useKannadaVoice ? 'kn' : 'en';
      const resolved = resolvePreferredVoiceForSlot(
        status,
        targetLang,
        prefs.gender,
        prefs.selectedVoiceId
      );

      const indianVoice =
        resolved.voice ||
        status.voices.find((v) =>
          targetLang === 'kn'
            ? v.lang.toLowerCase().replace(/_/g, '-').startsWith('kn')
            : v.lang.toLowerCase().replace(/_/g, '-').startsWith('en-in')
        ) ||
        null;

      if (indianVoice) {
        await speakTextWithVoice({
          text: cleanText,
          voice: indianVoice,
          speed: prefs.speed || 'slow',
          volume: prefs.volume ?? 1,
          onStart: () => setSpeaking(true),
          onEnd: () => setSpeaking(false),
          onError: () => setSpeaking(false),
        });
        return;
      }
    } catch {
      // Never fall back to a non-Indian browser voice
    }
    setSpeaking(false);
  };

  return (
    <button
      type="button"
      onClick={(e) => void handleToggleSpeak(e)}
      aria-label={
        speaking
          ? preferKannada
            ? 'ಓದುವುದನ್ನು ನಿಲ್ಲಿಸಿ'
            : 'Stop reading question'
          : preferKannada
            ? `ಪ್ರಶ್ನೆ ಕೇಳಿ: ${cleanText.slice(0, 60)}`
            : `Listen to question: ${cleanText.slice(0, 60)}`
      }
      title={speaking ? stopLabel : preferKannada ? 'ಕೇಳಲು ಒತ್ತಿ' : 'Tap to hear'}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3C7D] ${
        compact ? 'min-h-[36px] px-2.5 py-1 text-xs' : 'min-h-[40px] px-3 py-1.5 text-xs'
      } font-extrabold whitespace-nowrap ${
        speaking
          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
          : 'border-[#B9D5F7] bg-[#EEF5FF] text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#FFC93C]/25'
      } ${className}`}
    >
      {speaking ? (
        <>
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>{stopLabel}</span>
        </>
      ) : (
        <>
          <Volume2 className="h-3.5 w-3.5 text-[#1B5FB0]" />
          <span>{resolvedLabel}</span>
        </>
      )}
    </button>
  );
}
