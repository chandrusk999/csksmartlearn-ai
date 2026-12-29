import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Paintbrush,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { TfsActivityKind } from '../../../data/fourSeasonsClassroomData';
import { speakEnglishText } from '../tlh/TlhAudioControls';

interface Props {
  kind: TfsActivityKind;
  onComplete?: () => void;
}

export function FourSeasonsSceneActivities({ kind, onComplete }: Props) {
  switch (kind) {
    case 'four_seasons_song_sort':
      return <FourSeasonsSongSort onComplete={onComplete} />;
    case 'umbrella_story_order':
      return <UmbrellaStoryOrder onComplete={onComplete} />;
    case 'summer_winter_clothes':
      return <SummerWinterClothes onComplete={onComplete} />;
    case 'monsoon_word_hunt':
      return <MonsoonWordHunt onComplete={onComplete} />;
    case 'paper_hat_and_clothes':
      return <PaperHatAndClothes onComplete={onComplete} />;
    case 'season_word_bank':
      return <SeasonWordBank onComplete={onComplete} />;
  }
}

// ===========================================================================
// 1. FOUR SEASONS SONG SORT (PP. 106–107)
// ===========================================================================
const SEASON_CLUES = [
  { id: 'c1', text: 'Flowers bloom every day', emoji: '🌸', season: 'Spring' },
  { id: 'c2', text: 'Everyone wants a dip in the pool', emoji: '🏊', season: 'Summer' },
  { id: 'c3', text: 'Clouds are filled with rain', emoji: '🌧️', season: 'Monsoon' },
  { id: 'c4', text: 'People enjoy the sun’s rays', emoji: '❄️', season: 'Winter' },
  { id: 'c5', text: 'Children play in the blooming garden', emoji: '🌼', season: 'Spring' },
  { id: 'c6', text: 'Rain makes us feel cool again', emoji: '☂️', season: 'Monsoon' },
];
const SEASONS = ['Spring', 'Summer', 'Monsoon', 'Winter'] as const;

function FourSeasonsSongSort({ onComplete }: { onComplete?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [done, setDone] = useState(false);

  const cur = SEASON_CLUES[idx];

  const handlePick = (season: string) => {
    if (done) return;
    const ok = season === cur.season;
    if (ok) {
      setScore((s) => s + 1);
      setFeedback({ ok: true, msg: `Yay! "${cur.text}" belongs to ${cur.season}!` });
      window.setTimeout(() => {
        setFeedback(null);
        if (idx + 1 >= SEASON_CLUES.length) {
          setDone(true);
          onComplete?.();
        } else {
          setIdx((i) => i + 1);
        }
      }, 900);
    } else {
      setFeedback({ ok: false, msg: `Try again! Think about the poem line: "${cur.text}".` });
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Match the Poem Clue to Its Season ({idx + 1} / {SEASON_CLUES.length})
        </h4>
        <span className="rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
          Stars: {score}
        </span>
      </div>

      {done ? (
        <div className="rounded-2xl bg-[#E3F6E7] p-6 text-center space-y-3">
          <p className="sh-display text-2xl font-extrabold text-[#14532D]">
            Superstar! You matched all 4 seasons!
          </p>
          <button
            type="button"
            onClick={() => { setIdx(0); setScore(0); setDone(false); setFeedback(null); }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-sm font-extrabold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-[#F4F9FF] p-5 text-center space-y-2">
            <span className="text-5xl">{cur.emoji}</span>
            <p className="sh-display text-xl font-extrabold text-[#0B3C7D]">{cur.text}</p>
            <button
              type="button"
              onClick={() => void speakEnglishText(cur.text)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] border border-[#C9DCF3] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> Listen
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SEASONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handlePick(s)}
                className="rounded-2xl border-2 border-[#C9DCF3] bg-white px-3 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C] hover:border-[#0B3C7D] transition cursor-pointer"
              >
                {s === 'Spring' ? '🌸 ' : s === 'Summer' ? '☀️ ' : s === 'Monsoon' ? '🌧️ ' : '❄️ '}
                {s}
              </button>
            ))}
          </div>
          {feedback && (
            <div className={`rounded-xl px-4 py-2.5 text-sm font-extrabold ${feedback.ok ? 'bg-[#E3F6E7] text-[#14532D]' : 'bg-[#FFF3CF] text-[#8A5A00]'}`}>
              {feedback.msg}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ===========================================================================
// 2. UMBRELLA PICTURE STORY SEQUENCING (P. 108)
// ===========================================================================
const STORY_PANELS = [
  { step: 1, emoji: '👧☂️', label: 'A happy girl walks in the rain with her purple umbrella.' },
  { step: 2, emoji: '💨🐦‍⬛', label: 'A crow grabs her purple umbrella from a tree branch!' },
  { step: 3, emoji: '🛫☂️', label: 'The crow flies up holding the upside-down umbrella.' },
  { step: 4, emoji: '🪺🐤🐤🐤', label: 'The crow hangs it as a cozy nest for 3 baby crows!' },
];
const SHUFFLED_STORY_PANELS = [STORY_PANELS[2], STORY_PANELS[0], STORY_PANELS[3], STORY_PANELS[1]];

function UmbrellaStoryOrder({ onComplete }: { onComplete?: () => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [msg, setMsg] = useState('Tap Picture 1 first to begin the story!');

  const nextStep = picked.length + 1;
  const isDone = picked.length === 4;

  const handleTap = (step: number, label: string) => {
    if (picked.includes(step)) return;
    if (step === nextStep) {
      const next = [...picked, step];
      setPicked(next);
      if (next.length === 4) {
        setMsg('Hooray! You put the whole umbrella story in order (1 → 2 → 3 → 4)!');
        onComplete?.();
      } else {
        setMsg(`Great! Now find Picture ${next.length + 1}!`);
      }
    } else {
      setMsg(`Not yet! Look for what happens in step ${nextStep}.`);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Order the 4 Umbrella Story Pictures (Page 108)
        </h4>
        <button
          type="button"
          onClick={() => { setPicked([]); setMsg('Tap Picture 1 first to begin the story!'); }}
          className="inline-flex items-center gap-1 rounded-xl bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{msg}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SHUFFLED_STORY_PANELS.map((p) => {
          const placed = picked.includes(p.step);
          return (
            <button
              key={p.step}
              type="button"
              onClick={() => handleTap(p.step, p.label)}
              disabled={placed}
              className={`rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                placed
                  ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#C9DCF3] bg-white hover:bg-[#FFF9E6] text-[#1D2B45]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{p.emoji}</span>
                {placed && (
                  <span className="rounded-full bg-[#15803D] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    Step {p.step}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm font-bold">{p.label}</p>
            </button>
          );
        })}
      </div>

      {isDone && (
        <div className="flex items-center gap-2 rounded-xl bg-[#E3F6E7] px-4 py-3 text-sm font-extrabold text-[#14532D]">
          <CheckCircle2 className="h-5 w-5" />
          Now try telling the whole story aloud to your friend!
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 3. SUMMER (HYDERABAD) VS WINTER (SHIMLA) CLOTHES SORT (PP. 109–110)
// ===========================================================================
const CLOTHES_ITEMS = [
  { id: 'sw1', label: 'Cotton frock', emoji: '👗', bucket: 'Summer' },
  { id: 'sw2', label: 'Woollen cap', emoji: '🧢', bucket: 'Winter' },
  { id: 'sw3', label: 'Warm scarf / muffler', emoji: '🧣', bucket: 'Winter' },
  { id: 'sw4', label: 'Light t-shirt', emoji: '👕', bucket: 'Summer' },
  { id: 'sw5', label: 'Heavy jacket / coat', emoji: '🧥', bucket: 'Winter' },
  { id: 'sw6', label: 'Sun cap', emoji: '👒', bucket: 'Summer' },
];

function SummerWinterClothes({ onComplete }: { onComplete?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);

  const cur = CLOTHES_ITEMS[idx];

  const handleSort = (bucket: 'Summer' | 'Winter') => {
    if (done) return;
    if (bucket === cur.bucket) {
      setMsg(`Correct! ${cur.label} is great for ${bucket}!`);
      window.setTimeout(() => {
        if (idx + 1 >= CLOTHES_ITEMS.length) {
          setDone(true);
          onComplete?.();
        } else {
          setIdx((i) => i + 1);
          setMsg('');
        }
      }, 850);
    } else {
      setMsg(`Oops! Is ${cur.label} for hot Hyderabad or cold Shimla? Try again!`);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
        Pack Clothes: Hot Hyderabad (Summer) vs Cold Shimla (Winter)
      </h4>
      {done ? (
        <div className="rounded-2xl bg-[#E3F6E7] p-6 text-center space-y-3">
          <p className="sh-display text-2xl font-extrabold text-[#14532D]">
            Bags packed! Brinda and Prithvi are ready!
          </p>
          <button
            type="button"
            onClick={() => { setIdx(0); setDone(false); setMsg(''); }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-sm font-extrabold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Pack Again
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-[#F4F9FF] p-5 text-center space-y-1">
            <span className="text-5xl">{cur.emoji}</span>
            <p className="sh-display text-2xl font-extrabold text-[#0B3C7D]">{cur.label}</p>
            <p className="text-xs font-bold text-[#5B6B85]">Item {idx + 1} of {CLOTHES_ITEMS.length}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSort('Summer')}
              className="rounded-2xl border-2 border-[#F59E0B] bg-[#FFFBEB] p-4 text-center font-extrabold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
            >
              ☀️ Summer · Hot Hyderabad
            </button>
            <button
              type="button"
              onClick={() => handleSort('Winter')}
              className="rounded-2xl border-2 border-[#3B82F6] bg-[#EFF6FF] p-4 text-center font-extrabold text-[#1E3A8A] hover:bg-[#DBEAFE] cursor-pointer"
            >
              ❄️ Winter · Cold Shimla
            </button>
          </div>
          {msg && <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{msg}</p>}
        </>
      )}
    </div>
  );
}

// ===========================================================================
// 4. MONSOON PICTURE WORD HUNT — EXACT 11 WORDS FROM PAGE 110
// ===========================================================================
const MONSOON_WORDS: { word: string; inPic: boolean; emoji: string }[] = [
  { word: 'pot', inPic: false, emoji: '🪴' },
  { word: 'puddle', inPic: true, emoji: '💧' },
  { word: 'mud', inPic: true, emoji: '🟫' },
  { word: 'house', inPic: true, emoji: '🏠' },
  { word: 'roses', inPic: false, emoji: '🌹' },
  { word: 'raindrops', inPic: true, emoji: '🌧️' },
  { word: 'cat', inPic: true, emoji: '🐱' },
  { word: 'umbrella', inPic: true, emoji: '☂️' },
  { word: 'boat', inPic: true, emoji: '⛵' },
  { word: 'mat', inPic: false, emoji: '🧶' },
  { word: 'sun', inPic: true, emoji: '☀️' },
];

function MonsoonWordHunt({ onComplete }: { onComplete?: () => void }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState('');

  const foundCount = selected.length;
  const totalInPic = 8;

  const toggleWord = (item: typeof MONSOON_WORDS[number]) => {
    if (selected.includes(item.word)) return;
    if (item.inPic) {
      const next = [...selected, item.word];
      setSelected(next);
      setWrongMsg(`Yes! You can see "${item.word}" in the monsoon picture!`);
      if (next.length === totalInPic) onComplete?.();
    } else {
      setWrongMsg(`Look closely! Is "${item.word}" in the monsoon picture on page 110? No!`);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Monsoon Picture Hunt — Circle the 8 Seen Words (Page 110)
        </h4>
        <span className="rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
          Found: {foundCount} / {totalInPic}
        </span>
      </div>

      <p className="text-xs font-bold text-[#5B6B85]">
        Hint: 8 words are hiding in the monsoon picture (check the top-left corner too!). 3 words are NOT in the picture.
      </p>

      <div className="flex flex-wrap gap-2.5">
        {MONSOON_WORDS.map((item) => {
          const isFound = selected.includes(item.word);
          return (
            <button
              key={item.word}
              type="button"
              onClick={() => toggleWord(item)}
              className={`rounded-full border-2 px-4 py-2 text-sm font-extrabold transition cursor-pointer ${
                isFound
                  ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#C9DCF3] bg-[#FFF8EB] text-[#0B3C7D] hover:bg-[#FFC93C]'
              }`}
            >
              {isFound ? '⭕ ' : ''}{item.emoji} {item.word}
            </button>
          );
        })}
      </div>

      {wrongMsg && (
        <div className="rounded-xl bg-[#F4F9FF] px-4 py-2.5 text-sm font-bold text-[#0B3C7D]">
          {wrongMsg}
        </div>
      )}

      {foundCount === totalInPic && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#E3F6E7] px-4 py-3 text-sm font-extrabold text-[#14532D]">
          <span>Awesome detective! The 3 words NOT in the picture are: pot, roses, and mat!</span>
          <button
            type="button"
            onClick={() => { setSelected([]); setWrongMsg(''); }}
            className="rounded-lg bg-white px-3 py-1 text-xs text-[#14532D] cursor-pointer"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 5. CLOTHES + PAPER HAT STEPS + DRAWING PAD (THIN/MED/THICK + ERASER)
// ===========================================================================
const PAPER_HAT_STEPS = [
  { id: 1, label: 'a. Take an A4 size paper & fold lengthwise.' },
  { id: 2, label: 'b. Fold it again to find the centre line.' },
  { id: 3, label: 'c. Open it and bring both corners to the centre.' },
  { id: 4, label: 'd. Fold one lower flap upward.' },
  { id: 5, label: 'e. Fold the other lower flap on the opposite side.' },
  { id: 6, label: 'f. Put on your paper hat and have fun!' },
];
const CLOTHES_CHIPS = [
  'sari', 'dhoti-kurta', 'shirt', 'cap', 'frock', 'pants', 'salwar suit', 't-shirt', 'lungi-angavastram',
];

function PaperHatAndClothes({ onComplete }: { onComplete?: () => void }) {
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#0B3C7D');
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);

  const toggleStep = (id: number) => {
    setCheckedSteps((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      if (next.length === PAPER_HAT_STEPS.length) onComplete?.();
      return next;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Light dotted triangle guide for a paper hat
    ctx.strokeStyle = '#CBD5E1';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 28);
    ctx.lineTo(130, 178);
    ctx.lineTo(390, 178);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (e.currentTarget.width / rect.width),
      y: (e.clientY - rect.top) * (e.currentTarget.height / rect.height),
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineWidth = isEraser ? Math.max(brushSize * 2.5, 16) : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#FFFFFF' : brushColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => { drawingRef.current = false; };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const COLORS = ['#0B3C7D', '#DC2626', '#15803D', '#F59E0B', '#7C3AED', '#EC4899'];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Tap to Hear All 9 Clothes (Page 111)
        </h4>
        <div className="flex flex-wrap gap-2">
          {CLOTHES_CHIPS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => void speakEnglishText(w)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C9DCF3] bg-[#F4F9FF] px-3.5 py-1.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C] cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" /> {w}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Paper Hat Checklist (Page 112 · {checkedSteps.length}/6 done)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PAPER_HAT_STEPS.map((st) => {
            const done = checkedSteps.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => toggleStep(st.id)}
                className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-xs font-extrabold transition cursor-pointer ${
                  done
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-[#F9FCFF] text-[#1D2B45]'
                }`}
              >
                <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-[#15803D]' : 'text-[#CBD5E1]'}`} />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Decorate Your Paper Hat! (Drawing Pad)
        </h4>
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setBrushColor(c); setIsEraser(false); }}
              className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                !isEraser && brushColor === c ? 'border-[#0B3C7D] scale-110' : 'border-white shadow'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
          <span className="mx-1 h-5 w-px bg-[#D9E6F5]" />
          {[
            { label: 'Thin', size: 3 },
            { label: 'Medium', size: 7 },
            { label: 'Thick', size: 13 },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => { setBrushSize(b.size); setIsEraser(false); }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                !isEraser && brushSize === b.size ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'bg-[#F4F9FF] text-[#0B3C7D]'
              }`}
            >
              <Paintbrush className="h-3 w-3" /> {b.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsEraser((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
              isEraser ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'bg-[#FDE4DC] text-[#7A2410]'
            }`}
          >
            <Eraser className="h-3 w-3" /> Eraser
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Clear
          </button>
        </div>
        <canvas
          ref={canvasRef}
          width={520}
          height={210}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          className="w-full touch-none rounded-2xl border-2 border-[#C9DCF3] bg-white cursor-crosshair"
        />
      </div>
    </div>
  );
}

// ===========================================================================
// 6. SEASON WORD BANK SORTER (PP. 113–114)
// ===========================================================================
const WORD_BANK_CARDS = [
  { word: 'holidays', season: 'Summer', emoji: '🏖️' },
  { word: 'woolen cap', season: 'Winter', emoji: '🧢' },
  { word: 'new leaves', season: 'Spring', emoji: '🌱' },
  { word: 'umbrella', season: 'Monsoon', emoji: '☂️' },
  { word: 'hot', season: 'Summer', emoji: '☀️' },
  { word: 'cold', season: 'Winter', emoji: '❄️' },
  { word: 'colourful', season: 'Spring', emoji: '🦋' },
  { word: 'clouds', season: 'Monsoon', emoji: '🌧️' },
];

function SeasonWordBank({ onComplete }: { onComplete?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);

  const cur = WORD_BANK_CARDS[idx];

  const handlePick = (season: string) => {
    if (done) return;
    if (season === cur.season) {
      setMsg(`Yay! "${cur.word}" goes in the ${cur.season} box!`);
      window.setTimeout(() => {
        setMsg('');
        if (idx + 1 >= WORD_BANK_CARDS.length) {
          setDone(true);
          onComplete?.();
        } else {
          setIdx((i) => i + 1);
        }
      }, 800);
    } else {
      setMsg(`Check page 114! Does "${cur.word}" belong in ${season}? Try again!`);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
        Season Word Bank Challenge (Page 114 · {Math.min(idx + 1, WORD_BANK_CARDS.length)}/{WORD_BANK_CARDS.length})
      </h4>

      {done ? (
        <div className="rounded-2xl bg-[#E3F6E7] p-6 text-center space-y-3">
          <p className="sh-display text-2xl font-extrabold text-[#14532D]">
            Brilliant! All 4 season word boxes are complete!
          </p>
          <button
            type="button"
            onClick={() => { setIdx(0); setDone(false); setMsg(''); }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-sm font-extrabold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Sort Again
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-[#F4F9FF] p-5 text-center space-y-2">
            <span className="text-5xl">{cur.emoji}</span>
            <p className="sh-display text-2xl font-extrabold text-[#0B3C7D]">{cur.word}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SEASONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handlePick(s)}
                className="rounded-2xl border-2 border-[#C9DCF3] bg-white px-3 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
          {msg && <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{msg}</p>}
        </>
      )}
    </div>
  );
}
