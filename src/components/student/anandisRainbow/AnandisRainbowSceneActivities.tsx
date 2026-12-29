import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Paintbrush,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { ArActivityKind } from '../../../data/anandisRainbowClassroomData';
import { speakEnglishText } from '../tlh/TlhAudioControls';

interface Props {
  kind: ArActivityKind;
  onComplete?: () => void;
}

export function AnandisRainbowSceneActivities({ kind, onComplete }: Props) {
  switch (kind) {
    case 'story_recall_rainbow':
      return <StoryRecallRainbow onComplete={onComplete} />;
    case 'paint_seven_colours':
      return <PaintSevenColours onComplete={onComplete} />;
    case 'cloud_sky_draw':
      return <CloudSkyDraw onComplete={onComplete} />;
    case 'about_me_indian_flag':
      return <AboutMeIndianFlag onComplete={onComplete} />;
  }
}

// ===========================================================================
// 1. STORY RECALL — ANANDI & MILLI (P. 115)
// ===========================================================================
const RECALL_ITEMS = [
  {
    q: 'What was the weather outside?',
    emoji: '🌧️',
    options: ['Raining', 'Snowing', 'Storming'],
    ans: 'Raining',
  },
  {
    q: 'What was Anandi dreaming of?',
    emoji: '💭',
    options: ['Rainbows', 'Boats', 'Toys'],
    ans: 'Rainbows',
  },
  {
    q: 'Who ran out to the garden with Anandi?',
    emoji: '🐱',
    options: ['Milli, her cat', 'A sparrow', 'A horse'],
    ans: 'Milli, her cat',
  },
  {
    q: 'What did Anandi want to paint?',
    emoji: '🖌️',
    options: ['Garden flowers', 'A car', 'Her bed'],
    ans: 'Garden flowers',
  },
];

function StoryRecallRainbow({ onComplete }: { onComplete?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);
  const cur = RECALL_ITEMS[idx];

  const pick = (opt: string) => {
    if (done) return;
    if (opt === cur.ans) {
      setScore((s) => s + 1);
      setMsg(`Wonderful! "${cur.ans}" is right!`);
      window.setTimeout(() => {
        setMsg('');
        if (idx + 1 >= RECALL_ITEMS.length) {
          setDone(true);
          onComplete?.();
        } else {
          setIdx((i) => i + 1);
        }
      }, 850);
    } else {
      setMsg('Try again! Think about page 115.');
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Anandi’s Dream Recall ({Math.min(idx + 1, RECALL_ITEMS.length)} / {RECALL_ITEMS.length})
        </h4>
        <span className="rounded-full bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D]">
          Stars: {score}
        </span>
      </div>
      {done ? (
        <div className="rounded-2xl bg-[#E3F6E7] p-6 text-center space-y-3">
          <p className="sh-display text-2xl font-extrabold text-[#14532D]">
            Hooray! You remembered Anandi’s whole morning!
          </p>
          <button
            type="button"
            onClick={() => { setIdx(0); setScore(0); setDone(false); setMsg(''); }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-sm font-extrabold text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-[#F4F9FF] p-5 text-center space-y-2">
            <span className="text-5xl">{cur.emoji}</span>
            <p className="sh-display text-xl font-extrabold text-[#0B3C7D]">{cur.q}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {cur.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => pick(opt)}
                className="rounded-2xl border-2 border-[#C9DCF3] bg-white px-4 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#FFC93C] cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
          {msg && <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{msg}</p>}
        </>
      )}
    </div>
  );
}

// ===========================================================================
// 2. PAINT ANANDI'S GARDEN WITH THE 7 RAINBOW COLOURS (P. 116)
// ===========================================================================
const RAINBOW_SWATCHES = [
  { name: 'Violet', hex: '#7C3AED' },
  { name: 'Indigo', hex: '#3730A3' },
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Yellow', hex: '#FACC15' },
  { name: 'Orange', hex: '#F97316' },
  { name: 'Red', hex: '#DC2626' },
];
const GARDEN_TARGETS = [
  { id: 'f1', label: 'Flower 1', expected: 'Violet', emoji: '🌸' },
  { id: 'f2', label: 'Flower 2', expected: 'Indigo', emoji: '🌺' },
  { id: 'f3', label: 'Flower 3', expected: 'Blue', emoji: '🌼' },
  { id: 'leaf', label: 'Leaves', expected: 'Green', emoji: '🍃' },
  { id: 'f4', label: 'Flower 4', expected: 'Orange', emoji: '🌻' },
  { id: 'f5', label: 'Flower 5', expected: 'Red', emoji: '🌹' },
  { id: 'sun', label: 'Shining Sun', expected: 'Yellow', emoji: '🌞' },
];

function PaintSevenColours({ onComplete }: { onComplete?: () => void }) {
  const [brush, setBrush] = useState(RAINBOW_SWATCHES[0]);
  const [painted, setPainted] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('Pick a colour swatch above, then tap the matching flower, leaves, or Sun!');

  const doneCount = Object.keys(painted).length;

  const paintTarget = (target: typeof GARDEN_TARGETS[number]) => {
    if (painted[target.id]) return;
    if (brush.name === target.expected) {
      const next = { ...painted, [target.id]: brush.hex };
      setPainted(next);
      setMsg(`Lovely! ${target.label} is painted ${brush.name}!`);
      if (Object.keys(next).length === GARDEN_TARGETS.length) {
        onComplete?.();
      }
    } else {
      setMsg(`Oops! Check page 116 — ${target.label} wants ${target.expected}!`);
    }
  };

  return (
    <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Paint with VIBGYOR ({doneCount} / {GARDEN_TARGETS.length})
        </h4>
        <button
          type="button"
          onClick={() => { setPainted({}); setMsg('Pick a colour swatch above, then tap each garden item!'); }}
          className="inline-flex items-center gap-1 rounded-xl bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {RAINBOW_SWATCHES.map((sw) => (
          <button
            key={sw.name}
            type="button"
            onClick={() => {
              setBrush(sw);
            }}
            className={`inline-flex items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
              brush.name === sw.name ? 'border-[#0B3C7D] scale-105 shadow-sm bg-[#F4F9FF]' : 'border-[#D9E6F5] bg-white'
            }`}
          >
            <span className="h-4 w-4 rounded-full border border-white shadow" style={{ backgroundColor: sw.hex }} />
            <span className="text-[#0B3C7D]">{sw.name}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {GARDEN_TARGETS.map((t) => {
          const hex = painted[t.id];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => paintTarget(t)}
              className="rounded-2xl border-2 p-4 text-center transition cursor-pointer"
              style={{
                borderColor: hex || '#C9DCF3',
                backgroundColor: hex ? `${hex}22` : '#F9FCFF',
              }}
            >
              <div className="text-3xl">{t.emoji}</div>
              <p className="mt-1 text-xs font-extrabold text-[#0B3C7D]">{t.label}</p>
              <p className="text-[11px] font-bold text-[#5B6B85]">
                {hex ? `✓ ${t.expected}` : `Tap: ${t.expected}`}
              </p>
            </button>
          );
        })}
      </div>

      <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{msg}</p>
      {doneCount === GARDEN_TARGETS.length && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#E3F6E7] px-4 py-3 text-sm font-extrabold text-[#14532D]">
          <CheckCircle2 className="h-5 w-5" />
          Beautiful! You painted the garden and left bright yellow for the Sun!
        </div>
      )}
    </div>
  );
}

// ===========================================================================
// 3. SKY COLOURS MATCH & CLOUD SHAPE DRAWING PAD (P. 117)
// ===========================================================================
const SKY_TIMES = [
  { label: 'Sunrise', emoji: '🌅', desc: 'Orange & pink morning sky' },
  { label: 'Midday', emoji: '☀️', desc: 'Bright clear blue sky' },
  { label: 'Sunset', emoji: '🌇', desc: 'Warm red, orange & gold sky' },
  { label: 'Night', emoji: '🌙', desc: 'Dark sky with moon & stars' },
];

function CloudSkyDraw({ onComplete }: { onComplete?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#3B82F6');
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Light cloud guide
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#93C5FD';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(210, 115, 42, 0, Math.PI * 2);
    ctx.arc(260, 95, 52, 0, Math.PI * 2);
    ctx.arc(315, 115, 40, 0, Math.PI * 2);
    ctx.fill();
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

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    if (!hasDrawn) {
      setHasDrawn(true);
      onComplete?.();
    }
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineWidth = isEraser ? Math.max(brushSize * 2.5, 16) : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#EFF6FF' : brushColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const up = () => { drawingRef.current = false; };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.fillStyle = '#EFF6FF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const COLORS = ['#FFFFFF', '#3B82F6', '#7C3AED', '#F97316', '#EC4899', '#FACC15', '#16A34A'];

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Tap to Hear Sky Colours Through the Day (Page 117)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SKY_TIMES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => void speakEnglishText(`${s.label}. ${s.desc}`)}
              className="rounded-2xl border border-[#C9DCF3] bg-[#F4F9FF] p-3 text-center hover:bg-[#FFC93C] cursor-pointer"
            >
              <span className="text-2xl">{s.emoji}</span>
              <p className="text-xs font-extrabold text-[#0B3C7D] mt-1">{s.label}</p>
              <p className="text-[10px] font-bold text-[#5B6B85]">{s.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          Draw What You See in the Clouds! (Page 117)
        </h4>
        <div className="flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setBrushColor(c); setIsEraser(false); }}
              className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                !isEraser && brushColor === c ? 'border-[#0B3C7D] scale-110' : 'border-slate-300 shadow'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Color ${c}`}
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
            onClick={clear}
            className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Clear
          </button>
        </div>
        <canvas
          ref={canvasRef}
          width={520}
          height={210}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="w-full touch-none rounded-2xl border-2 border-[#C9DCF3] cursor-crosshair"
        />
      </div>
    </div>
  );
}

// ===========================================================================
// 4. ALL ABOUT ME CARD + COLOUR THE INDIAN FLAG (P. 118)
// ===========================================================================
const FLAG_PALETTE = [
  { name: 'Saffron', hex: '#FF9933' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Green', hex: '#138808' },
];

function AboutMeIndianFlag({ onComplete }: { onComplete?: () => void }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [school, setSchool] = useState('');
  const [colour, setColour] = useState('');
  const [like, setLike] = useState('');

  const [brush, setBrush] = useState(FLAG_PALETTE[0]);
  const [stripes, setStripes] = useState<{ top?: string; mid?: string; bot?: string }>({});
  const [flagMsg, setFlagMsg] = useState('Tap Saffron, White, or Green, then tap the matching stripe of our Indian Flag!');

  const flagDone = stripes.top === '#FF9933' && stripes.mid === '#FFFFFF' && stripes.bot === '#138808';

  const paintStripe = (pos: 'top' | 'mid' | 'bot', expected: string, label: string) => {
    if (brush.hex === expected) {
      const next = { ...stripes, [pos]: brush.hex };
      setStripes(next);
      setFlagMsg(`Yes! The ${label} stripe is ${brush.name}!`);
      if (next.top === '#FF9933' && next.mid === '#FFFFFF' && next.bot === '#138808') {
        onComplete?.();
      }
    } else {
      setFlagMsg(`Try again! Which colour goes in the ${label} stripe?`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
            A. Write About Yourself (Page 118)
          </h4>
          <button
            type="button"
            onClick={() =>
              void speakEnglishText(
                `My name is ${name || 'a happy student'}. I am ${age || '6'} years old. I study in ${school || 'my'} school. My favourite colour is ${colour || 'blue'}. I like ${like || 'painting rainbows'}.`
              )
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#FFC93C]" /> Read Aloud
          </button>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <label className="text-xs font-bold text-[#1D2B45]">
            My name is:
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" className="mt-1 w-full rounded-xl border-2 border-[#D9E6F5] px-3 py-2 text-sm font-bold text-[#0B3C7D]" />
          </label>
          <label className="text-xs font-bold text-[#1D2B45]">
            I am ___ years old:
            <input value={age} onChange={(e) => setAge(e.target.value)} placeholder="6" className="mt-1 w-full rounded-xl border-2 border-[#D9E6F5] px-3 py-2 text-sm font-bold text-[#0B3C7D]" />
          </label>
          <label className="text-xs font-bold text-[#1D2B45]">
            I study in ___ school:
            <input value={school} onChange={(e) => setSchool(e.target.value)} placeholder="Your school name" className="mt-1 w-full rounded-xl border-2 border-[#D9E6F5] px-3 py-2 text-sm font-bold text-[#0B3C7D]" />
          </label>
          <label className="text-xs font-bold text-[#1D2B45]">
            My favourite colour is:
            <input value={colour} onChange={(e) => setColour(e.target.value)} placeholder="Blue / Red / Yellow" className="mt-1 w-full rounded-xl border-2 border-[#D9E6F5] px-3 py-2 text-sm font-bold text-[#0B3C7D]" />
          </label>
          <label className="text-xs font-bold text-[#1D2B45] sm:col-span-2">
            I like:
            <input value={like} onChange={(e) => setLike(e.target.value)} placeholder="painting rainbows, playing with friends..." className="mt-1 w-full rounded-xl border-2 border-[#D9E6F5] px-3 py-2 text-sm font-bold text-[#0B3C7D]" />
          </label>
        </div>
      </div>

      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 space-y-4">
        <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
          B. Colour the Indian Flag (Page 118)
        </h4>
        <div className="flex flex-wrap gap-2">
          {FLAG_PALETTE.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setBrush(c)}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-1.5 text-xs font-extrabold cursor-pointer ${
                brush.name === c.name ? 'border-[#0B3C7D] bg-[#F4F9FF]' : 'border-[#D9E6F5] bg-white'
              }`}
            >
              <span className="h-4 w-4 rounded-full border border-slate-400" style={{ backgroundColor: c.hex }} />
              <span className="text-[#0B3C7D]">{c.name}</span>
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-sm rounded-2xl border-2 border-[#0B3C7D] overflow-hidden shadow-sm">
          <button
            type="button"
            onClick={() => paintStripe('top', '#FF9933', 'top')}
            className="block h-16 w-full border-b border-slate-300 text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: stripes.top || '#F8FAFC', color: stripes.top ? '#FFFFFF' : '#64748B' }}
          >
            {stripes.top ? 'Saffron' : 'Tap to colour Top Stripe'}
          </button>
          <button
            type="button"
            onClick={() => paintStripe('mid', '#FFFFFF', 'middle')}
            className="flex h-16 w-full items-center justify-center border-b border-slate-300 text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: stripes.mid || '#F8FAFC', color: '#000080' }}
          >
            {stripes.mid ? '✦ Ashoka Chakra (White Stripe)' : 'Tap to colour Middle Stripe'}
          </button>
          <button
            type="button"
            onClick={() => paintStripe('bot', '#138808', 'bottom')}
            className="block h-16 w-full text-xs font-extrabold cursor-pointer"
            style={{ backgroundColor: stripes.bot || '#F8FAFC', color: stripes.bot ? '#FFFFFF' : '#64748B' }}
          >
            {stripes.bot ? 'Green' : 'Tap to colour Bottom Stripe'}
          </button>
        </div>

        <p className="rounded-xl bg-[#F4F9FF] px-4 py-2 text-sm font-bold text-[#0B3C7D]">{flagMsg}</p>
        {flagDone && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#E3F6E7] px-4 py-3 text-sm font-extrabold text-[#14532D]">
            <CheckCircle2 className="h-5 w-5" />
            Jai Hind! Our Indian Flag looks proud and bright!
          </div>
        )}
      </div>
    </div>
  );
}
