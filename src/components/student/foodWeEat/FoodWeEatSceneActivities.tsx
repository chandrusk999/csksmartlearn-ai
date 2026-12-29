import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import type { FweActivityKind } from '../../../data/foodWeEatClassroomData';
import { speakEnglishText } from '../tlh/TlhAudioControls';

interface Props {
  activityKind: FweActivityKind;
}

const BRUSH_SIZES = [
  { id: 'thin', label: 'Thin', px: 4 },
  { id: 'medium', label: 'Medium', px: 10 },
  { id: 'thick', label: 'Thick', px: 20 },
] as const;

const PALETTE = [
  '#DC2626',
  '#EAB308',
  '#15803D',
  '#EA580C',
  '#7C2D12',
  '#7E22CE',
  '#2563EB',
  '#1F2937',
];

// ============================================================================
// 1. Session 1: Lunch Box Sharing Mat (p. 98)
// ============================================================================
const LUNCH_ITEMS = [
  { id: 'poori', child: 'Friend 1', line: 'I have poori with aloo sabzi.', emoji: '🫓' },
  { id: 'roti', child: 'Friend 2', line: 'I have roti with sabzi.', emoji: '🌯' },
  { id: 'fruits', child: 'Friend 3', line: 'I have fruits.', emoji: '🍎' },
  { id: 'godok', child: 'Friend 4', line: 'I got Godok.', emoji: '🥗' },
  { id: 'idli', child: 'Friend 5', line: 'I got idli with chutney.', emoji: '⚪' },
  { id: 'paratha', child: 'Friend 6', line: 'I have brought gobhi paratha.', emoji: '🥘' },
  { id: 'chilla', child: 'Friend 7', line: 'I have chilla in my box.', emoji: '🥞' },
];

function LunchBoxShareActivity() {
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const count = Object.values(opened).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Tap each friend’s lunch box to hear what they brought and share!
        </p>
        <span className="rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
          {count} / {LUNCH_ITEMS.length} opened
        </span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {LUNCH_ITEMS.map((item) => {
          const isOpen = Boolean(opened[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setOpened((o) => ({ ...o, [item.id]: true }));
              }}
              className={`rounded-2xl border-2 p-3 text-left transition ${
                isOpen
                  ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#FFFDF4]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold">
                  {item.emoji} {item.child}
                </span>
                <Volume2 className="h-3.5 w-3.5 opacity-70" />
              </div>
              <p className="mt-1 text-xs font-bold">
                {isOpen ? item.line : 'Tap to open lunch box!'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 2. Session 2: Kindness Dialogue + Sight & New Words (p. 99)
// ============================================================================
const SIGHT_WORDS_P99 = ['from', 'for', 'them', 'their', 'they', 'has', 'she', 'have'];
const NEW_WORDS_P99 = ['have', 'thank you', 'share', 'lunch', 'sick', 'fruits', 'today', 'smiling'];

function KindnessSightWordsActivity() {
  const [step, setStep] = useState(0);
  const DIALOGUE = [
    { speaker: 'Girl', emoji: '👧', line: 'My mother is sick. No lunch for me.' },
    { speaker: 'Friend 1', emoji: '🧒', line: 'Take my chilla!' },
    { speaker: 'Friend 2', emoji: '👦', line: 'Have my Paratha!' },
    { speaker: 'Girl', emoji: '😊', line: 'Thank you!' },
  ];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-3">
        <p className="text-xs font-extrabold text-[#8A5A00]">
          Role-Play Sequence (p. 99) — Tap each bubble in order!
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {DIALOGUE.map((d, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setStep(i + 1);
              }}
              className={`rounded-2xl border-2 p-3 text-left text-xs font-extrabold transition ${
                i < step
                  ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
              }`}
            >
              <div>
                {d.emoji} {d.speaker}
              </div>
              <div className="mt-1 font-bold">“{d.line}”</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#1B5FB0]/20 bg-[#EEF5FF] p-3.5 space-y-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">8 Sight Words — Tap to Listen</p>
          <div className="flex flex-wrap gap-1.5">
            {SIGHT_WORDS_P99.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => void speakEnglishText(w)}
                className="rounded-xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] shadow-sm hover:bg-[#0B3C7D] hover:text-white"
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-[#15803D]/20 bg-[#F0FDF4] p-3.5 space-y-2">
          <p className="text-xs font-extrabold text-[#14532D]">8 New Words — Tap to Listen</p>
          <div className="flex flex-wrap gap-1.5">
            {NEW_WORDS_P99.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => void speakEnglishText(w)}
                className="rounded-xl bg-white px-2.5 py-1 text-xs font-extrabold text-[#14532D] shadow-sm hover:bg-[#15803D] hover:text-white"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. Session 3: Farm to Plate Rebus Reader (p. 100)
// ============================================================================
const REBUS_P100 = [
  { id: 'r1', before: 'We eat ', emoji: '🍎', answer: 'fruits', after: ' and ' },
  { id: 'r2', before: '', emoji: '🥦', answer: 'vegetables', after: ' which farmers grow.' },
  { id: 'r3', before: 'Some farmers keep ', emoji: '🍯', answer: 'beehives', after: '.' },
  { id: 'r4', before: 'We get honey from ', emoji: '🐝', answer: 'honeybees', after: '.' },
  { id: 'r5', before: 'Some ', emoji: '🧑‍🌾', answer: 'farmers', after: ' keep ' },
  { id: 'r6', before: '', emoji: '🐄', answer: 'cows', after: '. We get milk, curds and butter!' },
  { id: 'r7', before: 'We should say thank you to ', emoji: '🙏', answer: 'farmers', after: '.' },
];

function FarmToPlateRebusActivity() {
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [pledged, setPledged] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#8A5A00]">
            Tap each picture badge to reveal its word! (p. 100)
          </p>
          <button
            type="button"
            onClick={() =>
              void speakEnglishText(
                'We eat fruits and vegetables which farmers grow. Some farmers keep beehives. We get honey from honeybees. Some farmers keep cows. We get milk from cows. We make curds and butter from the milk. We should say thank you to farmers.'
              )
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1 text-[11px] font-extrabold text-white"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#FFC93C]" /> Read All
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold leading-relaxed text-[#1E293B]">
          {REBUS_P100.map((item) => {
            const ok = Boolean(shown[item.id]);
            return (
              <React.Fragment key={item.id}>
                <span>{item.before}</span>
                <button
                  type="button"
                  onClick={() => {
                    setShown((s) => ({ ...s, [item.id]: true }));
                  }}
                  className={`rounded-xl border-2 px-2.5 py-0.5 text-xs font-extrabold ${
                    ok
                      ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                      : 'border-[#0B3C7D]/30 bg-white text-[#0B3C7D]'
                  }`}
                >
                  {item.emoji} {ok ? item.answer : '___?'}
                </button>
                <span>{item.after}</span>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setPledged(true);
        }}
        className={`w-full rounded-2xl border-2 px-4 py-3 text-xs font-extrabold transition ${
          pledged
            ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
            : 'border-[#15803D] bg-[#15803D] text-white'
        }`}
      >
        {pledged
          ? '✅ Promise Made: Thank you, farmers! We will NOT waste food!'
          : 'Tap to Pledge: "Thank you, farmers! I will not waste food."'}
      </button>
    </div>
  );
}

// ============================================================================
// 4. Session 4: Indian Foods Gallery & Sweet/Savoury Sort (p. 101)
// ============================================================================
const INDIAN_DISHES = [
  { name: 'Idli', emoji: '⚪', kind: 'savoury' as const },
  { name: 'Soup', emoji: '🥣', kind: 'savoury' as const },
  { name: 'Samosa', emoji: '🥟', kind: 'savoury' as const },
  { name: 'Masala Dosa', emoji: '🥞', kind: 'savoury' as const },
  { name: 'Poori', emoji: '🫓', kind: 'savoury' as const },
  { name: 'Rice & Dal', emoji: '🍚', kind: 'savoury' as const },
  { name: 'Laddoo', emoji: '🟡', kind: 'sweet' as const },
  { name: 'Jalebi', emoji: '🥨', kind: 'sweet' as const },
  { name: 'Gujiya', emoji: '🥟', kind: 'sweet' as const },
  { name: 'Modak', emoji: '🤍', kind: 'sweet' as const },
  { name: 'Muffin', emoji: '🧁', kind: 'sweet' as const },
  { name: 'Chapati', emoji: '🫓', kind: 'savoury' as const },
];

function IndianFoodsTalkActivity() {
  const [filter, setFilter] = useState<'all' | 'sweet' | 'savoury'>('all');
  const [plateDone, setPlateDone] = useState(false);

  const list = INDIAN_DISHES.filter((d) => filter === 'all' || d.kind === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['all', 'savoury', 'sweet'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold capitalize ${
              filter === k
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {k === 'all' ? 'All Dishes (12)' : k === 'sweet' ? 'Sweets' : 'Meals & Savoury'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((dish) => (
          <button
            key={dish.name}
            type="button"
            onClick={() => void speakEnglishText(`${dish.name}!`)}
            className="rounded-2xl border-2 border-[#D9E6F5] bg-white px-3 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C]"
          >
            <div className="text-xl">{dish.emoji}</div>
            <div className="mt-1">{dish.name}</div>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setPlateDone(true);
        }}
        className={`w-full rounded-2xl border-2 px-4 py-3 text-xs font-extrabold ${
          plateDone
            ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
            : 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
        }`}
      >
        {plateDone
          ? '🍽️ Great Habit! I pick up my plate after every meal!'
          : 'Tap if you pick up your plate after eating!'}
      </button>
    </div>
  );
}

// ============================================================================
// 5. Session 5: Shapes Match + Draw Canvas + Syllables (pp. 102–103)
// ============================================================================
const SHAPE_QUIZ = [
  { food: 'Roti / Chapati', emoji: '🫓', answer: 'Circle' },
  { food: 'Bread slice', emoji: '🍞', answer: 'Square' },
  { food: 'Samosa', emoji: '🥟', answer: 'Triangle' },
];

const SYLLABLE_WORDS = [
  { word: 'man', claps: 1 }, { word: 'food', claps: 1 }, { word: 'cat', claps: 1 },
  { word: 'hut', claps: 1 }, { word: 'eat', claps: 1 }, { word: 'sit', claps: 1 },
  { word: 'far-mer', claps: 2 }, { word: 'car-rot', claps: 2 }, { word: 'mar-ket', claps: 2 },
  { word: 'brin-jal', claps: 2 }, { word: 'man-go', claps: 2 }, { word: 'break-fast', claps: 2 },
  { word: 'din-ner', claps: 2 },
];

function ShapeDrawSyllablesActivity() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState(PALETTE[0]);
  const [brushPx, setBrushPx] = useState<number>(BRUSH_SIZES[1].px);
  const [isEraser, setIsEraser] = useState(false);
  const [shapeAnswers, setShapeAnswers] = useState<Record<string, string>>({});
  const [syllAnswers, setSyllAnswers] = useState<Record<string, number>>({});

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(260, 95, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#94A3B8';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText('Draw your special dish on this plate!', 152, 185);
  };

  useEffect(() => {
    resetCanvas();
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * e.currentTarget.width) / rect.width,
      y: ((e.clientY - rect.top) * e.currentTarget.height) / rect.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const p = getPos(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushPx;
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  return (
    <div className="space-y-4">
      {/* Shapes Match */}
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Part A (p. 102): Match each food item to its shape!
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {SHAPE_QUIZ.map((sq) => {
            const val = shapeAnswers[sq.food];
            return (
              <div key={sq.food} className="rounded-2xl border border-[#D9E6F5] bg-white p-2.5 space-y-1.5">
                <p className="text-xs font-extrabold text-[#0B3C7D]">
                  {sq.emoji} {sq.food}
                </p>
                <div className="flex flex-wrap gap-1">
                  {(['Circle', 'Square', 'Triangle'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setShapeAnswers((s) => ({ ...s, [sq.food]: opt }));
                      }}
                      className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold ${
                        val === opt && opt === sq.answer
                          ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                          : val === opt && opt !== sq.answer
                            ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                            : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Draw & Colour Canvas */}
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Part B (p. 102): Draw & Colour Your Special Home Dish!
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {BRUSH_SIZES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setIsEraser(false);
                  setBrushPx(b.px);
                }}
                className={`rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                  !isEraser && brushPx === b.px
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIsEraser((e) => !e)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold ${
                isEraser
                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]'
                  : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
              }`}
            >
              <Eraser className="h-3 w-3" /> Eraser
            </button>
            <button
              type="button"
              onClick={resetCanvas}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 text-[11px] font-extrabold text-[#0B3C7D]"
            >
              <RotateCcw className="h-3 w-3" /> Clear
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Color ${c}`}
              onClick={() => {
                setIsEraser(false);
                setColor(c);
              }}
              className={`h-6 w-6 rounded-full border-2 ${
                !isEraser && color === c ? 'scale-110 border-[#0B3C7D]' : 'border-white shadow'
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <canvas
          ref={canvasRef}
          width={520}
          height={195}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={() => { drawingRef.current = false; }}
          onPointerCancel={() => { drawingRef.current = false; }}
          className="w-full touch-none rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-white cursor-crosshair"
        />
      </div>

      {/* Syllables Clapper */}
      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#8A5A00]">
          Part C (p. 103): Tap 1 Clap or 2 Claps for each word!
        </p>
        <div className="flex flex-wrap gap-2">
          {SYLLABLE_WORDS.map((sw) => {
            const val = syllAnswers[sw.word];
            const ok = val === sw.claps;
            return (
              <div key={sw.word} className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5">
                <button
                  type="button"
                  onClick={() => void speakEnglishText(sw.word.replace('-', ''))}
                  className="text-xs font-extrabold text-[#0B3C7D]"
                >
                  {sw.word}
                </button>
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setSyllAnswers((m) => ({ ...m, [sw.word]: n }));
                    }}
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                      val === n && ok
                        ? 'bg-[#15803D] text-white'
                        : val === n && !ok
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-[#EEF5FF] text-[#0B3C7D]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Session 6: Sentence Match (p. 104) & 4 Food Riddles (p. 105)
// ============================================================================
const MATCH_P104 = [
  { emoji: '🧢', label: 'Purple cap', sentence: 'This is a purple cap.' },
  { emoji: '🐄', label: 'Brown cow', sentence: 'This cow is brown.' },
  { emoji: '🍽️', label: 'Lunch plate', sentence: 'This is my lunch.' },
  { emoji: '🚙', label: 'Green jeep', sentence: 'This is a green jeep.' },
  { emoji: '🍊🍊🍊🍊', label: 'Four oranges', sentence: 'These are four oranges.' },
];

const RIDDLES_P105 = [
  { q: '1. I am a fruit. My name is my colour. Who am I?', ans: 'Orange', emoji: '🍊' },
  { q: '2. I am hard and brown on the outside. Soft and white inside. Who am I?', ans: 'Coconut', emoji: '🥥' },
  { q: '3. I am a vegetable. Pink or white. If you cut me, I make you cry. Who am I?', ans: 'Onion', emoji: '🧅' },
  { q: '4. I am a fruit. Green or purple. I come in a bunch. Who am I?', ans: 'Grapes', emoji: '🍇' },
];

function MatchAndRiddlesActivity() {
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Part A (p. 104): Tap each picture card to hear & reveal its matching sentence!
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {MATCH_P104.map((m) => {
            const ok = Boolean(matched[m.label]);
            return (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  setMatched((x) => ({ ...x, [m.label]: true }));
                }}
                className={`rounded-2xl border-2 p-3 text-left transition ${
                  ok
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                }`}
              >
                <div className="text-sm font-extrabold">
                  {m.emoji} {m.label}
                </div>
                <p className="mt-1 text-xs font-bold">
                  {ok ? m.sentence : 'Tap to match sentence'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-2.5">
        <p className="text-xs font-extrabold text-[#8A5A00]">
          Part B (p. 105): Tap each riddle to reveal its answer!
        </p>
        {RIDDLES_P105.map((r, i) => {
          const ok = Boolean(revealed[i]);
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                setRevealed((x) => ({ ...x, [i]: true }));
              }}
              className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-white p-3 text-left hover:border-[#0B3C7D]"
            >
              <span className="text-xs font-bold text-[#1E293B]">{r.q}</span>
              <span
                className={`shrink-0 rounded-xl px-3 py-1 text-xs font-extrabold ${
                  ok ? 'bg-[#E3F6E7] text-[#14532D]' : 'bg-[#EEF5FF] text-[#0B3C7D]'
                }`}
              >
                {ok ? `${r.emoji} ${r.ans}` : 'Reveal'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// DISPATCHER
// ============================================================================
export function FoodWeEatSceneActivities({ activityKind }: Props) {
  switch (activityKind) {
    case 'lunch_box_share':
      return <LunchBoxShareActivity />;
    case 'kindness_sight_words':
      return <KindnessSightWordsActivity />;
    case 'farm_to_plate_rebus':
      return <FarmToPlateRebusActivity />;
    case 'indian_foods_talk':
      return <IndianFoodsTalkActivity />;
    case 'shape_draw_syllables':
      return <ShapeDrawSyllablesActivity />;
    case 'match_and_riddles':
      return <MatchAndRiddlesActivity />;
    default:
      return <LunchBoxShareActivity />;
  }
}
