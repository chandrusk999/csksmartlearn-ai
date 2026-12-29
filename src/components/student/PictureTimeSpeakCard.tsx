import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageCircle,
  Mic,
  Music2,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import {
  discoverAvailableVoices,
  getStoredVoicePreferences,
  resolvePreferredVoiceForSlot,
  speakTextWithVoice,
} from '../../services/voiceService';
import type { SceneWordCard, SpokenConversationPrompt } from '../../types/step4';

interface PictureTimeSpeakCardProps {
  heading?: string;
  headingKn?: string;
  prompts?: SpokenConversationPrompt[];
  singAlongLines?: Array<{ lineEn: string; actionCueEn?: string; actionCueKn?: string }>;
  sightWords?: SceneWordCard[];
  newWords?: SceneWordCard[];
  isKannada?: boolean;
  showKannadaSupport?: boolean;
}

export function PictureTimeSpeakCard({
  heading,
  headingKn,
  prompts,
  singAlongLines,
  sightWords,
  newWords,
  isKannada = false,
  showKannadaSupport = false,
}: PictureTimeSpeakCardProps) {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [practicedIds, setPracticedIds] = useState<Record<string, boolean>>({});
  const [speakingKey, setSpeakingKey] = useState<string>('');
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [heardText, setHeardText] = useState<Record<string, string>>({});
  const [speed, setSpeed] = useState<'slow' | 'normal'>('slow');

  const hasContent =
    Boolean(prompts?.length) ||
    Boolean(singAlongLines?.length) ||
    Boolean(sightWords?.length) ||
    Boolean(newWords?.length);

  if (!hasContent) return null;

  const hasKannadaScript = (text: string) => /[\u0C80-\u0CFF]/.test(text);

  const speakText = async (
    key: string,
    text: string,
    mode: 'speech' | 'poem' = 'speech',
    forceLang?: 'en' | 'kn'
  ) => {
    setSpeakingKey(key);
    try {
      const lang: 'en' | 'kn' = forceLang || (hasKannadaScript(text) ? 'kn' : 'en');
      const status = await discoverAvailableVoices();
      const prefs = getStoredVoicePreferences(lang === 'kn');
      const resolved = resolvePreferredVoiceForSlot(status, lang, prefs.gender || 'female');
      await speakTextWithVoice({
        text,
        voice: resolved.voice,
        speed,
        volume: prefs.volume ?? 1,
        mode,
        onEnd: () => setSpeakingKey((cur) => (cur === key ? '' : cur)),
        onError: () => setSpeakingKey((cur) => (cur === key ? '' : cur)),
      });
    } catch {
      setSpeakingKey('');
    }
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const markPracticed = (id: string) => {
    setPracticedIds((prev) => ({ ...prev, [id]: true }));
  };

  const startMicPractice = (id: string, promptText = '') => {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    const isPromptKannada = isKannada || hasKannadaScript(promptText);
    if (!SR) {
      markPracticed(id);
      setHeardText((prev) => ({
        ...prev,
        [id]: isPromptKannada
          ? 'ಶಹಭಾಷ್! ಶಿಕ್ಷಕರೊಂದಿಗೆ ಗಟ್ಟಿಯಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿದ್ದೀರಿ!'
          : 'Great job! Practised aloud with your teacher!',
      }));
      return;
    }
    try {
      const rec = new SR();
      rec.lang = isPromptKannada ? 'kn-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListeningId(id);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setHeardText((prev) => ({ ...prev, [id]: transcript }));
          markPracticed(id);
        }
      };
      rec.onerror = () => {
        setListeningId(null);
      };
      rec.onend = () => {
        setListeningId(null);
      };
      rec.start();
    } catch {
      setListeningId(null);
      markPracticed(id);
    }
  };

  const practicedCount = (prompts || []).filter((p) => practicedIds[p.id]).length;

  return (
    <div className="space-y-5">
      {/* Interactive Sing-Along Rhyme Lines with Action Cues */}
      {singAlongLines && singAlongLines.length > 0 && (
        <section className="rounded-3xl border-2 border-[#B9D5F7] bg-gradient-to-br from-[#F2F8FF] to-[#FFFDF4] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#0B3C7D] text-[#FFC93C]">
                <Music2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  {isKannada
                    ? 'ಹಾಡೋಣ ಬನ್ನಿ · ಶಿಕ್ಷಕರೊಂದಿಗೆ ಅಭಿನಯ ಪದ್ಯ'
                    : 'Let Us Sing · Teacher-Led Action Rhyme'}
                </p>
                <h3 className="sh-display text-lg sm:text-xl font-extrabold text-[#0B3C7D]">
                  {isKannada
                    ? 'ಹಾಡೋಣ ಬನ್ನಿ — ಸಾಲಿನಂತೆ ಹಾಡಿ ಮತ್ತು ಅಭಿನಯ ಮಾಡಿ'
                    : 'Sing Line-by-Line with Actions & Claps'}
                </h3>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#B9D5F7] bg-white p-0.5 text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setSpeed('slow')}
                  className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                    speed === 'slow' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                  }`}
                >
                  {isKannada ? 'ನಿಧಾನ' : 'Slow'}
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed('normal')}
                  className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                    speed === 'normal' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                  }`}
                >
                  {isKannada ? 'ಸಾಮಾನ್ಯ' : 'Normal'}
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  void speakText(
                    'sing-all',
                    singAlongLines.map((l) => l.lineEn).join('. '),
                    'poem'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#FFC93C]" />
                <span>
                  {speakingKey === 'sing-all'
                    ? isKannada
                      ? 'ಹಾಡುತ್ತಿದೆ...'
                      : 'Singing...'
                    : isKannada
                      ? 'ಸಂಪೂರ್ಣ ಪದ್ಯ ಕೇಳಿ'
                      : 'Sing Full Rhyme'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {singAlongLines.map((line, idx) => {
              const isActive = activeLineIdx === idx || speakingKey === `line-${idx}`;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setActiveLineIdx(idx);
                    void speakText(`line-${idx}`, line.lineEn, 'poem');
                  }}
                  className={`flex items-start justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                    isActive
                      ? 'border-[#0B3C7D] bg-[#FFF8DC] shadow-sm'
                      : 'border-[#DCE8F8] bg-white hover:border-[#7FB1EC]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="inline-grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-xs font-extrabold text-[#0B3C7D]">
                        {idx + 1}
                      </span>
                      <p className="text-base font-extrabold text-[#0B3C7D] leading-snug">
                        {line.lineEn}
                      </p>
                    </div>
                    {line.actionCueEn && (
                      <p className="pl-8 text-xs font-bold text-[#14532D]">
                        {isKannada ? 'ಅಭಿನಯ:' : 'Action:'} {line.actionCueEn}
                      </p>
                    )}
                    {showKannadaSupport && line.actionCueKn && !isKannada && (
                      <p className="student-kn pl-8 text-xs font-semibold text-[#8A5A00]">
                        {line.actionCueKn}
                      </p>
                    )}
                  </div>
                  <Volume2
                    className={`h-4 w-4 shrink-0 mt-1 ${
                      isActive ? 'text-[#0B3C7D]' : 'text-[#5B6B85]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Teacher-Led Conversation & Fluency Prompts */}
      {prompts && prompts.length > 0 && (
        <section className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF5] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#0B3C7D] text-[#FFC93C]">
                <MessageCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A5A00]">
                  {isKannada
                    ? 'ಮಾತನಾಡೋಣ · ಶಿಕ್ಷಕರೊಂದಿಗೆ ಸಂಭಾಷಣೆ'
                    : 'Teacher Conversation & Spoken English Practice'}
                </p>
                <h3 className="sh-display text-lg sm:text-xl font-extrabold text-[#0B3C7D]">
                  {isKannada
                    ? headingKn || heading || 'ಚಿತ್ರ ನೋಡಿ ಮಾತನಾಡೋಣ — ಪ್ರಶ್ನೋತ್ತರ ಸಂಭಾಷಣೆ'
                    : heading || 'Let Us Speak — Ask & Answer Together'}
                </h3>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0D06B] bg-[#FFF4C2] px-3.5 py-1.5 text-xs font-extrabold text-[#7A4E00]">
              <Star className="h-3.5 w-3.5 fill-[#FFC93C] text-[#B8860B]" />
              <span>
                {practicedCount}/{prompts.length} {isKannada ? 'ಮಾತನಾಡಿದ್ದು' : 'Spoken Aloud'}
              </span>
            </span>
          </div>

          <p className="text-xs sm:text-sm font-semibold text-[#4A5A75]">
            {isKannada
              ? 'ಶಿಕ್ಷಕರು "ಪ್ರಶ್ನೆ ಕೇಳಿ" ಒತ್ತಿ ಕೇಳಿಸಿ. ಮಕ್ಕಳು ಉತ್ತರಿಸಲು ಪ್ರಯತ್ನಿಸಿದ ನಂತರ "ಉತ್ತರ ತೋರಿಸಿ" ಅಥವಾ "ಮಾತನಾಡಿ" ಒತ್ತಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಿ!'
              : 'Tap "Hear Q" so the teacher asks aloud. Let students try answering in English first, then tap "Show Answer" or "Speak" to build fluency!'}
          </p>

          <div className="space-y-3">
            {prompts.map((item, idx) => {
              const revealed = Boolean(revealedIds[item.id]);
              const practiced = Boolean(practicedIds[item.id]);
              const isListening = listeningId === item.id;
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border-2 p-4 transition ${
                    practiced
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : 'border-[#F3E2A6] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                            practiced
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#0B3C7D] text-white'
                          }`}
                        >
                          {practiced ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-base font-extrabold text-[#0B3C7D] leading-snug">
                            {item.questionEn}
                          </p>
                          {showKannadaSupport && item.questionKn && !isKannada && (
                            <p className="student-kn mt-0.5 text-xs font-bold text-[#8A5A00]">
                              {item.questionKn}
                            </p>
                          )}
                          {item.starterEn && (
                            <p className="mt-1 text-xs font-bold text-[#1B5FB0]">
                              {isKannada ? 'ವಾಕ್ಯ ಪ್ರಾರಂಭ:' : 'Sentence starter:'}{' '}
                              <span className="italic">"{item.starterEn}"</span>
                            </p>
                          )}
                          {item.actionCueEn && (
                            <p className="mt-1 text-xs font-bold text-[#14532D]">
                              {isKannada ? 'ಶಿಕ್ಷಕರ ಸೂಚನೆ:' : 'Teacher Tip:'} {item.actionCueEn}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void speakText(`q-${item.id}`, item.questionEn)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>
                          {speakingKey === `q-${item.id}`
                            ? isKannada
                              ? 'ಕೇಳುತ್ತಿದೆ'
                              : 'Playing'
                            : isKannada
                              ? 'ಪ್ರಶ್ನೆ ಕೇಳಿ'
                              : 'Hear Q'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startMicPractice(item.id, item.questionEn)}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                          isListening
                            ? 'border-rose-400 bg-rose-100 text-rose-800 animate-pulse'
                            : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" />
                        <span>
                          {isListening
                            ? isKannada
                              ? 'ಕೇಳುತ್ತಿದೆ...'
                              : 'Listening...'
                            : isKannada
                              ? 'ಮಾತನಾಡಿ'
                              : 'Speak'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#F0D06B] bg-[#FFF4C2] px-2.5 py-1.5 text-xs font-extrabold text-[#7A4E00] hover:bg-[#FFE991] cursor-pointer"
                      >
                        {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        <span>
                          {revealed
                            ? isKannada
                              ? 'ಮರೆಮಾಡಿ'
                              : 'Hide'
                            : isKannada
                              ? 'ಉತ್ತರ ತೋರಿಸಿ'
                              : 'Show Answer'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {heardText[item.id] && (
                    <p className="mt-2.5 ml-9 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
                      {isKannada ? 'ನೀವು ಹೇಳಿದ್ದು:' : 'You said:'} "{heardText[item.id]}"
                    </p>
                  )}

                  {revealed && (
                    <div className="mt-3 ml-9 rounded-xl border border-[#B9D5F7] bg-[#F4F9FF] p-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#1B5FB0]">
                          {isKannada ? 'ಮಾದರಿ ಉತ್ತರ' : 'Model Spoken English Answer'}
                        </p>
                        <p className="text-sm font-extrabold text-[#0B3C7D]">
                          "{item.sampleAnswerEn}"
                        </p>
                        {showKannadaSupport && item.sampleAnswerKn && !isKannada && (
                          <p className="student-kn text-xs font-semibold text-[#8A5A00]">
                            {item.sampleAnswerKn}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void speakText(`a-${item.id}`, item.sampleAnswerEn)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-[#FFC93C]" />
                          <span>{isKannada ? 'ಉತ್ತರ ಕೇಳಿ' : 'Hear Answer'}</span>
                        </button>
                        {!practiced && (
                          <button
                            type="button"
                            onClick={() => markPracticed(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400 bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isKannada ? 'ನಾನು ಹೇಳಿದೆ!' : 'I Said It!'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Sight Words & New Words Showcase right inside Learn & Read */}
      {((sightWords && sightWords.length > 0) || (newWords && newWords.length > 0)) && (
        <section className="rounded-3xl border-2 border-[#D4E3F8] bg-white p-5 sm:p-6 shadow-sm space-y-5">
          {sightWords && sightWords.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#E05396]" />
                <h3 className="sh-display text-lg font-extrabold text-[#B0286B]">
                  {isKannada ? 'ದೃಷ್ಟಿ ಪದಗಳು (ತಕ್ಷಣ ಓದಿ!)' : 'Sight Words (Read at a Glance!)'}
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {sightWords.map((w) => (
                  <button
                    key={w.word}
                    type="button"
                    onClick={() =>
                      void speakText(
                        `sight-${w.word}`,
                        w.sentenceEn ? `${w.word}. ${w.sentenceEn}` : w.word
                      )
                    }
                    className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                      speakingKey === `sight-${w.word}`
                        ? 'border-[#B0286B] bg-[#FFF0F6]'
                        : 'border-[#F5CFE0] bg-[#FFF8FB] hover:border-[#E05396]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="sh-display text-2xl font-black text-[#B0286B]">
                        {w.word}
                      </span>
                      <Volume2 className="h-4 w-4 text-[#B0286B]" />
                    </div>
                    {showKannadaSupport && w.meaningKn && (
                      <p className="student-kn mt-0.5 text-xs font-bold text-[#8A5A00]">
                        {w.meaningKn}
                      </p>
                    )}
                    {w.sentenceEn && (
                      <p className="mt-1.5 text-xs font-semibold text-[#3C4B64]">
                        "{w.sentenceEn}"
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {newWords && newWords.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#14532D]" />
                <h3 className="sh-display text-lg font-extrabold text-[#14532D]">
                  {isKannada ? 'ಹೊಸ ಪದಗಳು (ಪಠ್ಯಪುಸ್ತಕದಿಂದ)' : 'New Words from the Textbook'}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {newWords.map((w) => (
                  <button
                    key={w.word}
                    type="button"
                    onClick={() =>
                      void speakText(
                        `new-${w.word}`,
                        w.sentenceEn ? `${w.word}. ${w.sentenceEn}` : w.word
                      )
                    }
                    className={`rounded-2xl border-2 p-3.5 text-left transition cursor-pointer ${
                      speakingKey === `new-${w.word}`
                        ? 'border-[#14532D] bg-[#EAF8EE]'
                        : 'border-[#C8DEC0] bg-[#F7FCF6] hover:border-[#14532D]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="sh-display text-lg sm:text-xl font-black text-[#14532D]">
                        {w.word}
                      </span>
                      <Volume2 className="h-4 w-4 text-[#14532D] shrink-0" />
                    </div>
                    {showKannadaSupport && w.meaningKn && (
                      <p className="student-kn text-xs font-bold text-[#8A5A00]">
                        {w.meaningKn}
                      </p>
                    )}
                    {w.meaningEn && (
                      <p className="mt-0.5 text-xs font-semibold text-[#35562E]">
                        {w.meaningEn}
                      </p>
                    )}
                    {w.sentenceEn && (
                      <p className="mt-1 text-[11px] font-semibold italic text-[#4F684A]">
                        "{w.sentenceEn}"
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
