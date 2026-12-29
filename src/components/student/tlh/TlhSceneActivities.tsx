import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Eye, EyeOff, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  ALPHABET_PHONICS_AZ,
  BODY_PART_MATCH_ITEMS,
  BODY_PART_PAGE6_HOTSPOTS,
  LETTER_SOUNDS_AE,
  ODD_ONE_OUT_ROWS,
  SENSE_ORGAN_CARDS,
  WASHING_HANDS_STEPS,
  type BodyPartPage6Hotspot,
  type TlhSceneData,
} from '../../../data/twoLittleHandsClassroomData';
import { speakEnglishText, TlhAudioControls } from './TlhAudioControls';

interface TlhSceneActivitiesProps {
  scene: TlhSceneData;
  isTeacherMode: boolean;
  onActivityAttempt?: (isCorrect: boolean) => void;
}

export function TlhSceneActivities({
  scene,
  isTeacherMode,
  onActivityAttempt,
}: TlhSceneActivitiesProps) {
  switch (scene.activityKind) {
    case 'body_explorer':
      return <BodyExplorerActivity />;
    case 'pair_speak':
      return <PairSpeakActivity />;
    case 'match_11_parts':
      return <Match11PartsActivity isTeacherMode={isTeacherMode} onAttempt={onActivityAttempt} />;
    case 'sense_read_along':
      return <SenseReadAlongActivity />;
    case 'hand_canvas':
      return <MyHandCanvasActivity />;
    case 'wash_sequence':
      return <WashHandsSequenceActivity isTeacherMode={isTeacherMode} onAttempt={onActivityAttempt} />;
    case 'alphabet_af':
      return <AlphabetAfActivity isTeacherMode={isTeacherMode} onAttempt={onActivityAttempt} />;
    case 'phonics_az':
      return <PhonicsAzActivity onAttempt={onActivityAttempt} />;
    case 'letter_sounds_ae':
      return <LetterSoundsAeActivity onAttempt={onActivityAttempt} />;
    case 'odd_one_out':
      return <OddOneOutActivity isTeacherMode={isTeacherMode} onAttempt={onActivityAttempt} />;
    case 'song_actions':
    default:
      return <ActionSongBoard scene={scene} />;
  }
}

/* ---------------- Scene 1: Action Song Interactive Cards ---------------- */
function ActionSongBoard({ scene }: { scene: TlhSceneData }) {
  const actions = [
    { label: 'Two little hands', verb: 'clap, clap, clap!', emoji: '👏' },
    { label: 'Two little legs', verb: 'tap, tap, tap!', emoji: '🦵' },
    { label: 'Two little eyes', verb: 'open wide!', emoji: '👀' },
    { label: 'One little head', verb: 'side to side!', emoji: '🙂' },
    { label: 'Two little ears', verb: 'hear any sound!', emoji: '👂' },
    { label: 'One little nose', verb: 'smell and breathe!', emoji: '👃' },
    { label: 'One little mouth', verb: 'likes to eat!', emoji: '👄' },
  ];
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {actions.map((a, idx) => (
          <button
            key={a.label}
            type="button"
            onClick={() => {
              setActiveIdx(idx);
              speakEnglishText(`${a.label} ${a.verb}`, 0.88);
            }}
            className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center transition cursor-pointer ${
              activeIdx === idx
                ? 'border-[#0B3C7D] bg-[#EEF5FF] ring-2 ring-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
            }`}
          >
            <span className="text-3xl">{a.emoji}</span>
            <span className="text-xs font-extrabold text-[#0B3C7D]">{a.label}</span>
            <span className="text-[11px] font-bold text-[#1B5FB0]">{a.verb}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-[#FFF8E1] p-3">
        <p className="text-sm font-extrabold text-[#0B3C7D]">
          Tap each card to sing &amp; do the action! ({scene.keyWords.length} new words · Sight words: one, to)
        </p>
        <TlhAudioControls text={scene.importantSentences.join(' ')} compact />
      </div>
    </div>
  );
}

/* ---------------- Shared Live Page 6 PDF Hotspot Overlay ---------------- */
export function Page6HotspotOverlay() {
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [active, setActive] = useState<BodyPartPage6Hotspot | null>(null);

  const openPart = (spot: BodyPartPage6Hotspot, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpened((prev) => ({ ...prev, [spot.word]: true }));
    setActive(spot);
    speakEnglishText(spot.word, 0.85);
  };

  const openedCount = Object.keys(opened).length;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10"
      aria-label="Interactive Page 6 Body Part Touch Overlay"
    >
      {/* Subtle top status chip */}
      <div className="pointer-events-auto absolute top-2 right-2 flex items-center gap-1.5 rounded-full border border-[#B9D5F7] bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-[#0B3C7D] shadow-sm">
        <span>Touch parts: {openedCount}/11</span>
        {openedCount > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpened({});
              setActive(null);
            }}
            className="rounded-full bg-[#EEF5FF] px-1.5 py-0.5 text-[9px] text-[#1B5FB0] hover:bg-[#DCEBFF] cursor-pointer"
          >
            Hide
          </button>
        )}
      </div>

      {/* 11 circular hotspots aligned directly over the Page 6 textbook pictures */}
      {BODY_PART_PAGE6_HOTSPOTS.map((spot) => {
        const isOpen = Boolean(opened[spot.word]);
        const isActive = active?.word === spot.word;
        return (
          <React.Fragment key={spot.word}>
            <button
              type="button"
              onClick={(e) => openPart(spot, e)}
              aria-label={`Touch to open ${spot.word}`}
              style={{
                left: `${spot.cx}%`,
                top: `${spot.cy}%`,
                width: '12.5%',
                height: '9.5%',
              }}
              className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition cursor-pointer ${
                isActive
                  ? 'border-[#0B3C7D] bg-[#FFC93C]/25 ring-2 ring-[#FFC93C]'
                  : isOpen
                    ? 'border-[#16A34A] bg-[#DCFCE7]/25'
                    : 'border-dashed border-[#1B5FB0]/70 bg-[#EEF5FF]/20 hover:bg-[#FFC93C]/25 hover:border-[#0B3C7D]'
              }`}
            >
              <span className="sr-only">{spot.word}</span>
            </button>

            {isOpen && (
              <div
                onClick={(e) => openPart(spot, e)}
                style={{
                  left: spot.side === 'left' ? `${spot.cx + 7.2}%` : undefined,
                  right: spot.side === 'right' ? `${100 - spot.cx + 7.2}%` : undefined,
                  top: `${spot.cy}%`,
                }}
                className={`pointer-events-auto absolute -translate-y-1/2 rounded-lg border px-1.5 py-0.5 text-[10px] font-extrabold leading-tight shadow-md transition cursor-pointer sm:text-xs ${
                  isActive
                    ? 'z-20 border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                    : 'z-10 border-[#7BD389] bg-white/95 text-[#0B3C7D]'
                }`}
              >
                {spot.word}
                <span className="ml-1 font-bold opacity-85">· {spot.kn}</span>
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* Floating active spotlight pill at bottom */}
      {active && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-[#0B3C7D] bg-white/98 px-3 py-1.5 shadow-lg"
        >
          <span className="text-xl leading-none">{active.emoji}</span>
          <div className="leading-tight">
            <p className="sh-display text-xs font-extrabold text-[#0B3C7D] sm:text-sm">
              {active.word}{' '}
              <span className="font-bold text-[#8A5A00]">({active.kn})</span>
            </p>
            <p className="text-[10px] font-bold text-[#475569]">{active.clue}</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              speakEnglishText(`${active.word}. ${active.clue}`, 0.85);
            }}
            aria-label={`Listen to ${active.word}`}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Scene 2: Touch & Identify All 11 Body Parts ---------------- */
function BodyExplorerActivity() {
  const elevenParts = BODY_PART_MATCH_ITEMS.map((item) => ({
    name: item.word,
    kn: item.kn,
    emoji: item.emoji,
    cue: item.clue,
  }));
  const songExtras = [
    { name: 'Shoulders', kn: 'ಭುಜಗಳು', emoji: '🤷', cue: 'Shrug both shoulders up!' },
    { name: 'Knees', kn: 'ಮಂಡಿಗಳು', emoji: '🦵', cue: 'Bend and tap your knees!' },
    { name: 'Toes', kn: 'ಕಾಲ್ಬೆರಳುಗಳು', emoji: '🦶', cue: 'Wiggle your little toes!' },
  ];
  const [selected, setSelected] = useState(elevenParts[0]);
  const [touched, setTouched] = useState<Record<string, boolean>>({ [elevenParts[0].name]: true });

  const handleTouch = (part: { name: string; kn: string; emoji: string; cue: string }) => {
    setSelected(part);
    setTouched((prev) => ({ ...prev, [part.name]: true }));
    speakEnglishText(`${part.name}. ${part.cue}`, 0.86);
  };

  const explored11 = elevenParts.filter((p) => touched[p.name]).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Touch each body part to show &amp; hear all 11 words!
        </p>
        <span className="rounded-xl bg-[#EEF5FF] px-3 py-1 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
          Explored: {explored11} / 11
        </span>
      </div>

      {/* All 11 Textbook Body Part Words */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
        {elevenParts.map((p) => {
          const isSelected = selected.name === p.name;
          const isExplored = Boolean(touched[p.name]);
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => handleTouch(p)}
              className={`relative flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition cursor-pointer ${
                isSelected
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                  : isExplored
                    ? 'border-[#7BD389] bg-[#F0FDF4] text-[#0B3C7D] hover:border-[#0B3C7D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              {isExplored && !isSelected && (
                <CheckCircle2 className="absolute top-1.5 right-1.5 h-3.5 w-3.5 text-[#16A34A]" />
              )}
              <span className="text-3xl">{p.emoji}</span>
              <span className="text-sm font-extrabold">{p.name}</span>
              <span className={`text-[11px] font-bold ${isSelected ? 'text-[#FFC93C]' : 'opacity-80'}`}>
                {p.kn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Word Spotlight */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#B9D5F7] bg-[#EEF5FF] p-4">
        <div className="flex items-center gap-3">
          <span className="text-5xl leading-none">{selected.emoji}</span>
          <div>
            <p className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
              {selected.name}{' '}
              <span className="text-base font-bold text-[#8A5A00]">({selected.kn})</span>
            </p>
            <p className="text-sm font-bold text-[#1E3A5F]">{selected.cue}</p>
          </div>
        </div>
        <TlhAudioControls text={`${selected.name}. ${selected.cue}`} compact />
      </div>

      {/* Song Extra Words Row (Page 3 Rhyme) */}
      <div className="rounded-2xl border border-[#E6EFF9] bg-[#FFFDF5] p-3">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A5A00]">
          Also in the Page 3 Song (Head, Shoulders, Knees and Toes)
        </p>
        <div className="flex flex-wrap gap-2">
          {songExtras.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handleTouch(p)}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                selected.name === p.name
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#FDE68A] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <span>{p.emoji}</span>
              <span>{p.name}</span>
              <span className="opacity-75">({p.kn})</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Scene 3: Pair Speak & Singular/Plural ---------------- */
function PairSpeakActivity() {
  const [mode, setMode] = useState<'one' | 'many'>('one');
  const lines =
    mode === 'one'
      ? [
          { q: 'What is this?', a: 'This is my nose.', emoji: '👃' },
          { q: 'What is this?', a: 'This is my mouth.', emoji: '👄' },
          { q: 'What is this?', a: 'This is my head.', emoji: '🙂' },
        ]
      : [
          { q: 'What are these?', a: 'These are my shoulders.', emoji: '🤷' },
          { q: 'What are these?', a: 'These are my ears.', emoji: '👂' },
          { q: 'What are these?', a: 'These are my hands.', emoji: '🙌' },
          { q: 'What are these?', a: 'These are my legs.', emoji: '🦵' },
        ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('one')}
          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
            mode === 'one'
              ? 'bg-[#0B3C7D] text-white'
              : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
          }`}
        >
          ☝️ ONE (This is my...)
        </button>
        <button
          type="button"
          onClick={() => setMode('many')}
          className={`rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
            mode === 'many'
              ? 'bg-[#0B3C7D] text-white'
              : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
          }`}
        >
          ✌️ TWO / MANY (These are my...)
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {lines.map((l) => (
          <div key={l.a} className="flex items-start justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-white p-4">
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#1B5FB0]">Nitin: {l.q}</p>
              <p className="text-base font-extrabold text-[#0B3C7D]">
                {l.emoji} Neha: {l.a}
              </p>
            </div>
            <button
              type="button"
              onClick={() => speakEnglishText(`${l.q} ${l.a}`, 0.86)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
              aria-label={`Listen to ${l.a}`}
            >
              <Volume2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Scene 4: Page 6 — Touch Part to Open Word + Match 11 Body Parts ---------------- */
function Match11PartsActivity({
  isTeacherMode,
  onAttempt,
}: {
  isTeacherMode: boolean;
  onAttempt?: (isCorrect: boolean) => void;
}) {
  const [mode, setMode] = useState<'touch_reveal' | 'match_game'>('touch_reveal');
  const [openedParts, setOpenedParts] = useState<Record<string, boolean>>({});
  const [activeSpot, setActiveSpot] = useState<BodyPartPage6Hotspot | null>(null);

  // Matching game state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showKey, setShowKey] = useState(false);

  const leftColumn = BODY_PART_PAGE6_HOTSPOTS.filter((h) => h.side === 'left');
  const rightColumn = BODY_PART_PAGE6_HOTSPOTS.filter((h) => h.side === 'right');

  const shuffledClues = React.useMemo(
    () => [...BODY_PART_MATCH_ITEMS].sort((a, b) => a.clue.localeCompare(b.clue)),
    []
  );

  const handleTouchPart = (spot: BodyPartPage6Hotspot) => {
    setOpenedParts((prev) => ({ ...prev, [spot.word]: true }));
    setActiveSpot(spot);
    speakEnglishText(`${spot.word}. ${spot.clue}`, 0.85);
  };

  const handleOpenAll = () => {
    const all: Record<string, boolean> = {};
    BODY_PART_PAGE6_HOTSPOTS.forEach((h) => {
      all[h.word] = true;
    });
    setOpenedParts(all);
  };

  const handleClueTap = (clueWord: string) => {
    if (!selectedWord) {
      const found = BODY_PART_MATCH_ITEMS.find((b) => b.word === clueWord);
      if (found) {
        speakEnglishText(`${found.word}. ${found.clue}`, 0.86);
        setFeedback({
          ok: true,
          msg: `Word opened: ${found.word} (${found.kn}) — Now tap a word on the left to match!`,
        });
      }
      return;
    }
    if (selectedWord === clueWord) {
      setMatched((m) => ({ ...m, [clueWord]: true }));
      setFeedback({ ok: true, msg: `Excellent! Very good! ${clueWord} matched!` });
      setSelectedWord(null);
      onAttempt?.(true);
    } else {
      setFeedback({ ok: false, msg: "Good try! Let's try again." });
      onAttempt?.(false);
    }
  };

  const openedCount = Object.keys(openedParts).length;
  const doneCount = Object.keys(matched).length;

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('touch_reveal')}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'touch_reveal'
                ? 'bg-[#0B3C7D] text-white'
                : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
            }`}
          >
            👆 Touch Part → Open Word (Page 6)
          </button>
          <button
            type="button"
            onClick={() => setMode('match_game')}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'match_game'
                ? 'bg-[#0B3C7D] text-white'
                : 'border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
            }`}
          >
            🧩 Match the 11 Words Game
          </button>
        </div>
        <span className="rounded-xl bg-[#EEF5FF] px-3 py-1 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
          {mode === 'touch_reveal'
            ? `Opened: ${openedCount} / ${BODY_PART_PAGE6_HOTSPOTS.length}`
            : `Matched: ${doneCount} / ${BODY_PART_MATCH_ITEMS.length}`}
        </span>
      </div>

      {mode === 'touch_reveal' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1E3A5F]">
              Tap any body part picture from Page 6 to open its English word, Kannada meaning, and sound!
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleOpenAll}
                className="inline-flex items-center gap-1 rounded-xl border border-[#7BD389] bg-[#DCFCE7] px-3 py-1 text-xs font-extrabold text-[#166534] cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" /> Open All 11 Words
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenedParts({});
                  setActiveSpot(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" /> Hide All
              </button>
            </div>
          </div>

          {/* Interactive Page 6 Layout (Left 6 · Right 5) */}
          <div className="grid grid-cols-1 gap-4 rounded-3xl border-2 border-[#D9E6F5] bg-[#F7FBFF] p-4 sm:grid-cols-2">
            <div className="grid gap-2">
              {leftColumn.map((spot) => {
                const isOpen = Boolean(openedParts[spot.word]);
                const isActive = activeSpot?.word === spot.word;
                return (
                  <button
                    key={spot.word}
                    type="button"
                    onClick={() => handleTouchPart(spot)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-2.5 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : isOpen
                          ? 'border-[#7BD389] bg-white text-[#0B3C7D]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-pink-200 bg-white text-3xl shadow-sm">
                      {spot.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      {isOpen ? (
                        <>
                          <p className="sh-display text-lg font-extrabold leading-tight">
                            {spot.word}
                          </p>
                          <p
                            className={`text-xs font-bold ${
                              isActive ? 'text-[#FFC93C]' : 'text-[#8A5A00]'
                            }`}
                          >
                            {spot.kn}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs font-extrabold text-[#1B5FB0]">
                          👆 Tap to open word
                        </p>
                      )}
                    </div>
                    <Volume2
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#FFC93C]' : 'text-[#1B5FB0] opacity-70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="grid gap-2 content-start">
              {rightColumn.map((spot) => {
                const isOpen = Boolean(openedParts[spot.word]);
                const isActive = activeSpot?.word === spot.word;
                return (
                  <button
                    key={spot.word}
                    type="button"
                    onClick={() => handleTouchPart(spot)}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-2.5 text-left transition cursor-pointer ${
                      isActive
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : isOpen
                          ? 'border-[#7BD389] bg-white text-[#0B3C7D]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <Volume2
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#FFC93C]' : 'text-[#1B5FB0] opacity-70'
                      }`}
                    />
                    <div className="min-w-0 flex-1 text-right">
                      {isOpen ? (
                        <>
                          <p className="sh-display text-lg font-extrabold leading-tight">
                            {spot.word}
                          </p>
                          <p
                            className={`text-xs font-bold ${
                              isActive ? 'text-[#FFC93C]' : 'text-[#8A5A00]'
                            }`}
                          >
                            {spot.kn}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs font-extrabold text-[#1B5FB0]">
                          Tap to open word 👆
                        </p>
                      )}
                    </div>
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-pink-200 bg-white text-3xl shadow-sm">
                      {spot.emoji}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spotlight Card for Active Opened Body Part */}
          {activeSpot && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#0B3C7D] bg-[#FFF8E1] p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-[#FFC93C] bg-white text-4xl">
                  {activeSpot.emoji}
                </span>
                <div>
                  <p className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                    {activeSpot.word}{' '}
                    <span className="text-base font-bold text-[#8A5A00]">
                      ({activeSpot.kn})
                    </span>
                  </p>
                  <p className="text-sm font-bold text-[#1E3A5F]">{activeSpot.clue}</p>
                </div>
              </div>
              <TlhAudioControls
                text={`${activeSpot.word}. ${activeSpot.clue}`}
                compact
                showWordByWord
              />
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#1E3A5F]">
              Tap a word on the left, then tap its matching picture clue. (Tap any picture alone to peek its word!)
            </p>
            <div className="flex gap-2">
              {isTeacherMode && (
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="rounded-xl border border-amber-300 bg-[#FFF8E1] px-3 py-1 text-xs font-extrabold text-[#92400E] cursor-pointer"
                >
                  {showKey ? 'Hide Answer Key' : 'Show Answer Key'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMatched({});
                  setSelectedWord(null);
                  setFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`rounded-xl px-3 py-2 text-xs font-extrabold ${
                feedback.ok ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {feedback.msg}
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex flex-wrap gap-2 content-start">
              {BODY_PART_MATCH_ITEMS.map((item) => {
                const isMatched = Boolean(matched[item.word]);
                const isSelected = selectedWord === item.word;
                return (
                  <button
                    key={item.word}
                    type="button"
                    disabled={isMatched}
                    onClick={() => {
                      setSelectedWord(item.word);
                    }}
                    className={`rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition cursor-pointer ${
                      isMatched
                        ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534] opacity-75'
                        : isSelected
                          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {item.word} {isMatched && '✓'}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-1.5">
              {shuffledClues.map((item) => {
                const isMatched = Boolean(matched[item.word]);
                return (
                  <button
                    key={item.word}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleClueTap(item.word)}
                    className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                      isMatched
                        ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                        : 'border-[#D9E6F5] bg-[#F7FBFF] text-[#1E3A5F] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <span>
                      <span className="mr-2 text-base">{item.emoji}</span>
                      {item.clue}
                    </span>
                    {(isMatched || showKey) && (
                      <span className="rounded bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#0B3C7D]">
                        {item.word}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Scene 5: Sense Organs Read Along ---------------- */
function SenseReadAlongActivity() {
  const [idx, setIdx] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const card = SENSE_ORGAN_CARDS[idx];
  const words = card.sentence.split(/\s+/);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {SENSE_ORGAN_CARDS.map((c, i) => (
          <button
            key={c.word}
            type="button"
            onClick={() => {
              setIdx(i);
              setActiveWordIdx(-1);
            }}
            className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              idx === i
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {c.emoji} {c.word}
          </button>
        ))}
      </div>

      <div
        className="flex flex-col items-center gap-3 rounded-3xl border-2 border-[#D9E6F5] p-6 text-center"
        style={{ backgroundColor: card.color }}
      >
        <span className="text-6xl">{card.emoji}</span>
        <p className="sh-display text-3xl font-extrabold text-[#0B3C7D]">{card.word}</p>
        <p className="text-xl font-extrabold text-[#1E3A5F]">
          {words.map((w, i) => (
            <span
              key={`${w}-${i}`}
              className={`inline-block rounded px-1 transition ${
                i === activeWordIdx ? 'bg-[#FFC93C] text-[#0B3C7D]' : ''
              }`}
            >
              {w}{' '}
            </span>
          ))}
        </p>
        <p className="text-xs font-bold text-[#475569]">{card.kn}</p>
        <TlhAudioControls
          text={card.sentence}
          showWordByWord
          onWordHighlight={setActiveWordIdx}
        />
      </div>
    </div>
  );
}

/* ---------------- Scene 6: My Hand Drawing & Bindi Canvas ---------------- */
function MyHandCanvasActivity() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState('#E11D48');
  const [tool, setTool] = useState<'draw' | 'bindi' | 'eraser'>('draw');
  const [brushSize, setBrushSize] = useState(7);
  const brushSizes = [
    { label: 'Thin', size: 3 },
    { label: 'Medium', size: 7 },
    { label: 'Thick', size: 14 },
  ];
  const palette = ['#E11D48', '#2563EB', '#16A34A', '#F59E0B', '#7C3AED', '#0B3C7D'];

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const applyStrokeAt = (ctx: CanvasRenderingContext2D, x: number, y: number, moveOnly: boolean) => {
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = Math.max(16, brushSize * 2.5);
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = brushSize;
      ctx.strokeStyle = color;
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (moveOnly) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.1, y + 0.1);
      ctx.stroke();
    } else {
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    if (tool === 'bindi') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(7, brushSize + 3), 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      return;
    }
    drawingRef.current = true;
    applyStrokeAt(ctx, x, y, true);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || tool === 'bindi') return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    applyStrokeAt(ctx, x, y, false);
  };

  const handleUp = () => {
    drawingRef.current = false;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.globalCompositeOperation = 'source-over';
  };

  const clearPad = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, c.width, c.height);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {palette.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => {
                setColor(hex);
                if (tool === 'eraser') setTool('draw');
              }}
              style={{ backgroundColor: hex }}
              aria-label={`Color ${hex}`}
              className={`h-7 w-7 rounded-full border-2 cursor-pointer transition ${
                color === hex && tool !== 'eraser'
                  ? 'border-[#0B3C7D] scale-110 ring-2 ring-[#FFC93C]'
                  : 'border-white shadow-xs'
              }`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTool('draw')}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              tool === 'draw' ? 'bg-[#0B3C7D] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            ✏️ Brush
          </button>
          <button
            type="button"
            onClick={() => setTool('bindi')}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              tool === 'bindi' ? 'bg-[#DB2777] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            ● Bindi
          </button>
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              tool === 'eraser' ? 'bg-[#DC2626] text-white' : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" /> Eraser
          </button>
          <div className="mx-0.5 hidden h-5 w-px bg-[#D9E6F5] sm:block" />
          {brushSizes.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => setBrushSize(b.size)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
                brushSize === b.size
                  ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                  : 'border-[#D9E6F5] bg-white text-[#5B6B85]'
              }`}
            >
              <span
                className="rounded-full bg-current"
                style={{ width: b.size + 2, height: b.size + 2 }}
              />
              <span>{b.label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearPad}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D] cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#93C5FD] bg-white">
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15">
          <span className="text-[180px] select-none">✋</span>
        </div>
        <canvas
          ref={canvasRef}
          width={680}
          height={280}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          onPointerCancel={handleUp}
          className={`relative z-10 block h-64 w-full touch-none ${
            tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
          }`}
        />
      </div>
      <p className="text-xs font-bold text-[#475569]">
        Pick Thin, Medium, or Thick brush to colour around the palm guide, use the Eraser to fix small spots, or add bindis!
      </p>
    </div>
  );
}

/* ---------------- Scene 7: Washing Hands 1-4 Sequencer ---------------- */
function WashHandsSequenceActivity({
  isTeacherMode,
  onAttempt,
}: {
  isTeacherMode: boolean;
  onAttempt?: (isCorrect: boolean) => void;
}) {
  const displayOrder = React.useMemo(
    () => [WASHING_HANDS_STEPS[2], WASHING_HANDS_STEPS[0], WASHING_HANDS_STEPS[3], WASHING_HANDS_STEPS[1]],
    []
  );
  const [picked, setPicked] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  const handleTap = (id: string, correctOrder: number) => {
    if (picked.includes(id)) return;
    const expectedOrder = picked.length + 1;
    if (correctOrder === expectedOrder) {
      const next = [...picked, id];
      setPicked(next);
      setFeedback(
        next.length === 4
          ? 'Excellent! Very good! All 4 handwashing steps are in the right order!'
          : `Great! Step ${expectedOrder} is correct!`
      );
      onAttempt?.(true);
    } else {
      setFeedback("Good try! Let's try again. Think: what comes next?");
      onAttempt?.(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Tap the 4 steps in exact order (1 → 2 → 3 → 4)
        </p>
        <div className="flex gap-2">
          {isTeacherMode && (
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="rounded-xl border border-amber-300 bg-[#FFF8E1] px-3 py-1 text-xs font-extrabold text-[#92400E] cursor-pointer"
            >
              {showKey ? 'Hide Order' : 'Show Answer Key'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPicked([]);
              setFeedback(null);
            }}
            className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-extrabold ${
            feedback.startsWith('Good try')
              ? 'bg-[#FEF3C7] text-[#92400E]'
              : 'bg-[#DCFCE7] text-[#166534]'
          }`}
        >
          {feedback}
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {displayOrder.map((st) => {
          const orderChosen = picked.indexOf(st.id) + 1;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleTap(st.id, st.correctOrder)}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                orderChosen > 0
                  ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <span className="text-2xl">{st.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold">{st.text}</p>
                <p className="text-[11px] font-bold opacity-80">{st.kn}</p>
              </div>
              {(orderChosen > 0 || showKey) && (
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0B3C7D] text-xs font-extrabold text-[#FFC93C]">
                  {orderChosen > 0 ? orderChosen : st.correctOrder}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Scene 8: Aa–Ff Match + Tracing Canvas ---------------- */
function AlphabetAfActivity({
  isTeacherMode,
  onAttempt,
}: {
  isTeacherMode: boolean;
  onAttempt?: (isCorrect: boolean) => void;
}) {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const [traceLetter, setTraceLetter] = useState('A');
  const [selectedCap, setSelectedCap] = useState<string | null>(null);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('');
  const [traceBrushSize, setTraceBrushSize] = useState(7);
  const [traceEraser, setTraceEraser] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const smalls = ['d', 'a', 'f', 'b', 'e', 'c'];

  useEffect(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (c && ctx) ctx.clearRect(0, 0, c.width, c.height);
  }, [traceLetter]);

  const handleMatchSmall = (sm: string) => {
    if (!selectedCap) {
      setMsg('First tap a BIG letter above!');
      return;
    }
    if (selectedCap.toLowerCase() === sm) {
      setMatched((m) => ({ ...m, [selectedCap]: true }));
      setMsg(`Excellent! ${selectedCap} matches ${sm}!`);
      setSelectedCap(null);
      onAttempt?.(true);
    } else {
      setMsg("Good try! Let's try again.");
      onAttempt?.(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Part 1: Match BIG and small letters (Aa – Ff)
        </p>
        <div className="flex flex-wrap gap-2">
          {letters.map((L) => (
            <button
              key={L}
              type="button"
              disabled={matched[L]}
              onClick={() => {
                setSelectedCap(L);
              }}
              className={`h-11 w-11 rounded-xl border-2 text-lg font-extrabold cursor-pointer ${
                matched[L]
                  ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                  : selectedCap === L
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
              }`}
            >
              {L}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {smalls.map((s) => (
            <button
              key={s}
              type="button"
              disabled={matched[s.toUpperCase()]}
              onClick={() => handleMatchSmall(s)}
              className={`h-11 w-11 rounded-xl border-2 text-lg font-extrabold cursor-pointer ${
                matched[s.toUpperCase()]
                  ? 'border-[#7BD389] bg-[#DCFCE7] text-[#166534]'
                  : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        {msg && <p className="text-xs font-extrabold text-[#0B3C7D]">{msg}</p>}
        {isTeacherMode && (
          <p className="text-[11px] font-bold text-[#92400E]">
            Answer Key: A-a · B-b · C-c · D-d · E-e · F-f
          </p>
        )}
      </div>

      <div className="space-y-2 border-t border-[#E6EFF9] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Part 2: Trace the Letter
          </p>
          <div className="flex flex-wrap gap-1.5">
            {letters.map((L) => (
              <button
                key={L}
                type="button"
                onClick={() => setTraceLetter(L)}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                  traceLetter === L
                    ? 'bg-[#EA580C] text-white'
                    : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
                }`}
              >
                {L}{L.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Thin', size: 4 },
              { label: 'Medium', size: 8 },
            ].map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => {
                  setTraceEraser(false);
                  setTraceBrushSize(b.size);
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                  !traceEraser && traceBrushSize === b.size
                    ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85]'
                }`}
              >
                <span
                  className="rounded-full bg-current"
                  style={{ width: b.size + 2, height: b.size + 2 }}
                />
                <span>{b.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTraceEraser((e) => !e)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                traceEraser
                  ? 'bg-[#DC2626] text-white'
                  : 'border border-[#D9E6F5] bg-white text-[#0B3C7D]'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" /> Eraser
            </button>
            <button
              type="button"
              onClick={() => {
                const c = canvasRef.current;
                const ctx = c?.getContext('2d');
                if (c && ctx) {
                  ctx.globalCompositeOperation = 'source-over';
                  ctx.clearRect(0, 0, c.width, c.height);
                }
              }}
              className="rounded-lg border border-[#D9E6F5] bg-white px-2.5 py-1 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#FED7AA] bg-[#FFF7ED]">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-serif text-[130px] font-bold text-[#EA580C]/20 tracking-widest select-none">
              {traceLetter} {traceLetter.toLowerCase()}
            </span>
          </div>
          <canvas
            ref={canvasRef}
            width={620}
            height={190}
            onPointerDown={(e) => {
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const r = e.currentTarget.getBoundingClientRect();
              drawingRef.current = true;
              ctx.globalCompositeOperation = traceEraser ? 'destination-out' : 'source-over';
              ctx.beginPath();
              ctx.moveTo(
                ((e.clientX - r.left) / r.width) * e.currentTarget.width,
                ((e.clientY - r.top) / r.height) * e.currentTarget.height
              );
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const r = e.currentTarget.getBoundingClientRect();
              ctx.globalCompositeOperation = traceEraser ? 'destination-out' : 'source-over';
              ctx.lineTo(
                ((e.clientX - r.left) / r.width) * e.currentTarget.width,
                ((e.clientY - r.top) / r.height) * e.currentTarget.height
              );
              ctx.strokeStyle = traceEraser ? 'rgba(0,0,0,1)' : '#0B3C7D';
              ctx.lineWidth = traceEraser ? 18 : traceBrushSize;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.stroke();
            }}
            onPointerUp={() => {
              drawingRef.current = false;
              const ctx = canvasRef.current?.getContext('2d');
              if (ctx) ctx.globalCompositeOperation = 'source-over';
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
              const ctx = canvasRef.current?.getContext('2d');
              if (ctx) ctx.globalCompositeOperation = 'source-over';
            }}
            className={`relative z-10 block h-48 w-full touch-none ${
              traceEraser ? 'cursor-cell' : 'cursor-crosshair'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

/* ---------------- Scene 9: Complete A–Z Phonics Board ---------------- */
function PhonicsAzActivity({ onAttempt }: { onAttempt?: (isCorrect: boolean) => void }) {
  const [selected, setSelected] = useState(ALPHABET_PHONICS_AZ[0]);
  const [quizTarget, setQuizTarget] = useState<typeof ALPHABET_PHONICS_AZ[number] | null>(null);
  const [quizResult, setQuizResult] = useState('');

  const startQuiz = () => {
    const pick = ALPHABET_PHONICS_AZ[Math.floor(Math.random() * ALPHABET_PHONICS_AZ.length)];
    setQuizTarget(pick);
    setQuizResult('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C7D2FE] bg-[#EEF2FF] p-3">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{selected.emoji}</span>
          <div>
            <p className="sh-display text-xl font-extrabold text-[#3730A3]">
              {selected.letter}{selected.lower} — {selected.word}
            </p>
            <p className="text-xs font-bold text-[#4338CA]">{selected.sound}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <TlhAudioControls text={`${selected.lower} is for ${selected.word}. ${selected.sound}`} compact />
          <button
            type="button"
            onClick={startQuiz}
            className="inline-flex items-center gap-1 rounded-xl bg-[#4F46E5] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" /> Sound Quiz
          </button>
        </div>
      </div>

      {quizTarget && (
        <div className="rounded-2xl border-2 border-[#4F46E5] bg-white p-3 text-sm font-extrabold text-[#0B3C7D]">
          Tap the letter for <span className="text-[#4F46E5]">{quizTarget.emoji} {quizTarget.word}</span>!
          {quizResult && <span className="ml-2 text-xs font-bold text-[#047857]">{quizResult}</span>}
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-7 lg:grid-cols-9">
        {ALPHABET_PHONICS_AZ.map((item) => (
          <button
            key={item.letter}
            type="button"
            onClick={() => {
              setSelected(item);
              if (quizTarget) {
                if (item.letter === quizTarget.letter) {
                  setQuizResult(`Excellent! Very good! ${item.lower} is for ${item.word}!`);
                  onAttempt?.(true);
                } else {
                  setQuizResult("Good try! Let's try again.");
                  onAttempt?.(false);
                }
              }
            }}
            className={`flex flex-col items-center gap-0.5 rounded-xl border-2 p-2 transition cursor-pointer ${
              selected.letter === item.letter
                ? 'border-[#4F46E5] bg-[#EEF2FF] ring-2 ring-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white hover:border-[#4F46E5]'
            }`}
          >
            <span className="text-base font-extrabold text-[#0B3C7D]">
              {item.letter}{item.lower}
            </span>
            <span className="text-xl">{item.emoji}</span>
            <span className="truncate text-[10px] font-bold text-[#475569]">{item.word}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Scene 10: Letter Sounds a–e ---------------- */
function LetterSoundsAeActivity({ onAttempt }: { onAttempt?: (isCorrect: boolean) => void }) {
  const [active, setActive] = useState(LETTER_SOUNDS_AE[0]);
  const [quizMsg, setQuizMsg] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {LETTER_SOUNDS_AE.map((g) => (
          <button
            key={g.letter}
            type="button"
            onClick={() => {
              setActive(g);
              setQuizMsg('');
              speakEnglishText(
                `${g.letter}. ${g.words.map((w) => w.word).join(', ')}`,
                0.85
              );
            }}
            className={`h-11 min-w-[52px] rounded-xl border-2 text-lg font-extrabold cursor-pointer ${
              active.letter === g.letter
                ? 'border-[#B45309] bg-[#B45309] text-white'
                : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
            }`}
          >
            {g.letter}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {active.words.map((w) => (
          <button
            key={w.word}
            type="button"
            onClick={() => {
              speakEnglishText(`${active.letter}... ${w.word}`, 0.8);
              setQuizMsg(`Great! "${w.word}" starts with the "${active.letter}" sound!`);
              onAttempt?.(true);
            }}
            className="flex flex-col items-center gap-2 rounded-2xl border-2 border-[#FDE68A] bg-white p-4 hover:border-[#B45309] cursor-pointer"
          >
            <span className="text-4xl">{w.emoji}</span>
            <span className="text-base font-extrabold text-[#0B3C7D]">
              <span className="text-[#B45309] underline decoration-2">{w.word[0]}</span>
              {w.word.slice(1)}
            </span>
          </button>
        ))}
      </div>
      {quizMsg && <p className="text-xs font-extrabold text-[#065F46]">{quizMsg}</p>}
    </div>
  );
}

/* ---------------- Scene 11: Odd One Out ---------------- */
function OddOneOutActivity({
  isTeacherMode,
  onAttempt,
}: {
  isTeacherMode: boolean;
  onAttempt?: (isCorrect: boolean) => void;
}) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [solved, setSolved] = useState<Record<string, boolean>>({});
  const [showKey, setShowKey] = useState(false);

  const handlePick = (rowId: string, word: string, oddWord: string) => {
    setPicked((p) => ({ ...p, [rowId]: word }));
    if (word === oddWord) {
      setSolved((s) => ({ ...s, [rowId]: true }));
      onAttempt?.(true);
    } else {
      onAttempt?.(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Tap the picture that starts with a DIFFERENT sound!
        </p>
        {isTeacherMode && (
          <button
            type="button"
            onClick={() => setShowKey((s) => !s)}
            className="rounded-xl border border-amber-300 bg-[#FFF8E1] px-3 py-1 text-xs font-extrabold text-[#92400E] cursor-pointer"
          >
            {showKey ? 'Hide Answer Key' : 'Show Answer Key'}
          </button>
        )}
      </div>

      {ODD_ONE_OUT_ROWS.map((row) => {
        const isSolved = Boolean(solved[row.id]);
        const chosen = picked[row.id];
        return (
          <div key={row.id} className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0B3C7D]">Row {row.number}</span>
              <TlhAudioControls text={row.items.map((x) => x.word).join(', ')} compact />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {row.items.map((it) => {
                const isThisChosen = chosen === it.word;
                const isOdd = it.word === row.oddWord;
                return (
                  <button
                    key={it.word}
                    type="button"
                    onClick={() => handlePick(row.id, it.word, row.oddWord)}
                    className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition cursor-pointer ${
                      isSolved && isOdd
                        ? 'border-[#16A34A] bg-[#DCFCE7] ring-2 ring-[#16A34A]'
                        : isThisChosen && !isOdd
                          ? 'border-[#F59E0B] bg-[#FEF3C7]'
                          : 'border-[#D9E6F5] bg-[#F7FBFF] hover:border-[#BE123C]'
                    }`}
                  >
                    <span className="text-4xl">{it.emoji}</span>
                    <span className="text-sm font-extrabold text-[#0B3C7D]">{it.word}</span>
                    {(isSolved || showKey) && (
                      <span className="text-[11px] font-bold text-[#475569]">
                        starts with &ldquo;{it.initial}&rdquo;
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {isSolved && (
              <p className="flex items-center gap-1.5 rounded-xl bg-[#DCFCE7] px-3 py-1.5 text-xs font-extrabold text-[#166534]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Excellent! Very good! {row.explanation}</span>
              </p>
            )}
            {!isSolved && chosen && (
              <p className="rounded-xl bg-[#FEF3C7] px-3 py-1.5 text-xs font-extrabold text-[#92400E]">
                Good try! Let&apos;s try again. Listen to the first letter sound!
              </p>
            )}
            {showKey && !isSolved && (
              <p className="text-[11px] font-bold text-[#92400E]">
                Teacher Answer: <strong>{row.oddWord}</strong> — {row.explanationKn}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
