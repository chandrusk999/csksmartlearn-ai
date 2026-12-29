import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Paintbrush,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  PT_FOREST_ANIMALS,
  PT_MATCH_ANIMALS_P53,
  PT_NEW_WORDS,
  PT_RHYMING_EN_WORDS,
  PT_SIGHT_WORDS,
  PT_SPEAK_QUESTIONS_P47,
  type PtSceneData,
} from '../../../data/pictureTimeClassroomData';
import {
  singPoemText,
  speakEnglishText,
  unlockTlhAudio,
} from '../tlh/TlhAudioControls';

interface Props {
  scene: PtSceneData;
}

const say = (text: string) => {
  unlockTlhAudio();
  speakEnglishText(text, 0.86);
};

// ── 1. Picture Time Animal Spotter & 8 Questions (p. 47) ─────────────────────
function PictureTimeSpotterActivity() {
  const [spotted, setSpotted] = useState<string[]>([]);
  const [openQ, setOpenQ] = useState<number | null>(1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Tap each animal or bird from page 47 to hear its name and where it is! ({spotted.length}/{PT_FOREST_ANIMALS.length})
        </p>
        <button
          type="button"
          onClick={() => setSpotted([])}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {PT_FOREST_ANIMALS.map((a) => {
          const isHit = spotted.includes(a.id);
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setSpotted((prev) => (prev.includes(a.id) ? prev : [...prev, a.id]));
                say(`${a.name}! ${a.where}. Sound: ${a.sound}`);
              }}
              className={`flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                isHit
                  ? 'border-[#15803D] bg-[#ECFDF5]'
                  : 'border-[#D9E6F5] bg-[#F8FBFF] hover:border-[#0B3C7D]'
              }`}
            >
              <span className="text-3xl leading-none">{a.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-extrabold text-[#0B3C7D]">{a.name}</p>
                  {a.isBird && (
                    <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 text-[9px] font-extrabold text-[#92400E]">
                      BIRD
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-bold text-[#5B6B85]">{a.kn}</p>
                <p className="mt-0.5 text-[11px] font-bold text-[#1B5FB0]">{a.where}</p>
              </div>
              {isHit && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          Let Us Speak — Textbook 8 Questions (Page 47)
        </p>
        <div className="grid gap-2 md:grid-cols-2">
          {PT_SPEAK_QUESTIONS_P47.map((item) => {
            const expanded = openQ === item.num;
            return (
              <div
                key={item.num}
                className="rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenQ(expanded ? null : item.num);
                      say(item.q);
                    }}
                    className="flex-1 text-left text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
                  >
                    {item.num}. {item.q}
                  </button>
                  <button
                    type="button"
                    onClick={() => say(item.q)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[#0B3C7D] border border-[#D9E6F5] cursor-pointer"
                    aria-label="Listen"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {expanded && (
                  <p className="mt-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#15803D]">
                    Sample: {item.sample}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── 2. Fun with Numbers 1–10 Fish Counting Board (p. 48) ─────────────────────
const NUMBER_WORDS = [
  'One', 'Two', 'Three', 'Four', 'Five',
  'Six', 'Seven', 'Eight', 'Nine', 'Ten',
];

function FishNumbersSongActivity() {
  const [activeNum, setActiveNum] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-4">
        <div>
          <p className="text-sm font-extrabold text-[#0369A1]">Fun with Numbers (1 to 10)</p>
          <p className="text-xs font-bold text-[#0C4A6E]">
            Tap each fish bubble in order to count aloud, then sing the whole song!
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            unlockTlhAudio();
            singPoemText(
              'One, two, three, four, five, Once I caught a fish alive. Six, seven, eight, nine, ten, Then I let it go again.'
            );
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
        >
          <Volume2 className="h-4 w-4" /> Sing Full Song
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {NUMBER_WORDS.map((word, idx) => {
          const n = idx + 1;
          const lit = activeNum >= n;
          return (
            <button
              key={word}
              type="button"
              onClick={() => {
                setActiveNum(n);
                say(word);
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-3 transition cursor-pointer ${
                lit
                  ? 'border-[#0284C7] bg-[#E0F2FE] scale-[1.02]'
                  : 'border-[#D9E6F5] bg-white hover:border-[#0284C7]'
              }`}
            >
              <span className="text-2xl">{lit ? '🐟' : '🫧'}</span>
              <span className="mt-1 text-lg font-extrabold text-[#0B3C7D]">{n}</span>
              <span className="text-xs font-extrabold text-[#0369A1]">{word}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-between gap-2 rounded-2xl border border-[#D9E6F5] bg-[#FFFBEB] p-3.5 text-xs font-bold text-[#92400E]">
        <span>Rhyming pairs: <strong>five – alive</strong> &nbsp;|&nbsp; <strong>ten – again</strong></span>
        <button
          type="button"
          onClick={() => setActiveNum(0)}
          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] border border-[#FDE68A] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset Count
        </button>
      </div>
    </div>
  );
}

// ── 3. Interactive a–z Connect-the-Dots Fish + Colouring Studio (p. 49) ───────
// Smooth, child-friendly cartoon fish outline arranged clockwise a → z (viewBox 0 0 600 320)
const FISH_DOTS: Array<{ letter: string; x: number; y: number }> = [
  // Start at top of face collar (a), curve smoothly up over forehead & back
  { letter: 'a', x: 168, y: 112 },
  { letter: 'b', x: 198, y: 92 },
  { letter: 'c', x: 235, y: 78 },
  { letter: 'd', x: 274, y: 69 },
  // Smooth dorsal fin curve (e–h)
  { letter: 'e', x: 292, y: 42 },
  { letter: 'f', x: 334, y: 42 },
  { letter: 'g', x: 368, y: 62 },
  { letter: 'h', x: 392, y: 80 },
  // Taper cleanly to tail wrist (i–j)
  { letter: 'i', x: 426, y: 102 },
  { letter: 'j', x: 454, y: 128 },
  // Wide rounded tail fin (k–p)
  { letter: 'k', x: 500, y: 94 },
  { letter: 'l', x: 540, y: 98 },
  { letter: 'm', x: 548, y: 136 },
  { letter: 'n', x: 548, y: 184 },
  { letter: 'o', x: 540, y: 222 },
  { letter: 'p', x: 500, y: 226 },
  // Back from tail wrist along smooth belly (q–z)
  { letter: 'q', x: 454, y: 192 },
  { letter: 'r', x: 426, y: 218 },
  { letter: 's', x: 392, y: 240 },
  // Smooth small bottom fin (t–u)
  { letter: 't', x: 358, y: 266 },
  { letter: 'u', x: 320, y: 260 },
  // Round smooth belly returning up to bottom of collar (v–z)
  { letter: 'v', x: 290, y: 250 },
  { letter: 'w', x: 252, y: 245 },
  { letter: 'x', x: 218, y: 234 },
  { letter: 'y', x: 188, y: 218 },
  { letter: 'z', x: 168, y: 198 },
];

// Build a silky-smooth SVG path through dots using Catmull-Rom → cubic Bezier
function buildSmoothPath(pts: Array<{ x: number; y: number }>, closed = false): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

  const tension = 0.22;
  const n = pts.length;
  const get = (i: number) => {
    if (closed) return pts[(i + n) % n];
    return pts[Math.max(0, Math.min(n - 1, i))];
  };

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const segCount = closed ? n : n - 1;
  for (let i = 0; i < segCount; i++) {
    const p0 = get(i - 1);
    const p1 = get(i);
    const p2 = get(i + 1);
    const p3 = get(i + 2);
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  if (closed) d += ' Z';
  return d;
}

const PAINT_COLOURS = [
  '#F97316', '#EF4444', '#EC4899', '#FACC15',
  '#22C55E', '#0EA5E9', '#6366F1', '#8B5CF6',
];

function FishConnectColourActivity() {
  const [nextIdx, setNextIdx] = useState(0);
  const [wrongMsg, setWrongMsg] = useState('');
  const [mode, setMode] = useState<'dots' | 'paint'>('dots');
  const [color, setColor] = useState(PAINT_COLOURS[0]);
  const [brushSize, setBrushSize] = useState<'thin' | 'medium' | 'thick'>('medium');
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [dragPt, setDragPt] = useState<{ x: number; y: number } | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const connectingRef = useRef(false);
  const nextIdxRef = useRef(0);

  useEffect(() => {
    nextIdxRef.current = nextIdx;
  }, [nextIdx]);

  const brushWidth = brushSize === 'thin' ? 6 : brushSize === 'medium' ? 12 : 22;
  const completedDots = nextIdx >= FISH_DOTS.length;
  const isPaintMode = mode === 'paint';

  const connectedPath = completedDots
    ? buildSmoothPath(FISH_DOTS, true)
    : nextIdx > 1
      ? buildSmoothPath(FISH_DOTS.slice(0, nextIdx), false)
      : '';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  function completeDotsAndPaint() {
    setNextIdx(FISH_DOTS.length);
    nextIdxRef.current = FISH_DOTS.length;
    setWrongMsg('');
    setDragPt(null);
    setIsConnecting(false);
    connectingRef.current = false;
    setMode('paint');
    say('Great job! Your fish is ready! Now colour your fish!');
  }

  function advanceToDot(idx: number) {
    const currentNext = nextIdxRef.current;
    if (idx !== currentNext || idx >= FISH_DOTS.length) return false;
    const letter = FISH_DOTS[idx].letter;
    setWrongMsg('');
    const next = idx + 1;
    nextIdxRef.current = next;
    setNextIdx(next);
    if (next >= FISH_DOTS.length) {
      setDragPt(null);
      setIsConnecting(false);
      connectingRef.current = false;
      say('z! Wonderful! Your fish is ready! Now pick a colour to paint!');
      setMode('paint');
    } else {
      say(letter);
    }
    return true;
  }

  function getSvgPos(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 600,
      y: ((e.clientY - rect.top) / rect.height) * 320,
    };
  }

  function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Natural drag-from-dot-to-dot OR single tap-to-connect!
  function handleSvgPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (isPaintMode || completedDots) return;
    const pt = getSvgPos(e);
    const curNext = nextIdxRef.current;
    const targetDot = FISH_DOTS[curNext];
    const prevDot = curNext > 0 ? FISH_DOTS[curNext - 1] : null;

    // Starting on the previous connected dot lets kids drag smoothly to the next letter
    if (prevDot && dist(pt, prevDot) <= 30) {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      connectingRef.current = true;
      setIsConnecting(true);
      setDragPt(pt);
      setWrongMsg('');
      return;
    }

    // Touching or clicking the next dot connects it immediately AND starts dragging to the one after
    if (targetDot && dist(pt, targetDot) <= 30) {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      advanceToDot(curNext);
      if (curNext + 1 < FISH_DOTS.length) {
        connectingRef.current = true;
        setIsConnecting(true);
        setDragPt(pt);
      }
      return;
    }

    // Gently guide if they tapped a later dot out of order
    const wrongHit = FISH_DOTS.findIndex((d, i) => i > curNext && dist(pt, d) <= 22);
    if (wrongHit >= 0) {
      setWrongMsg(`Follow in order! Touch "${targetDot.letter}" next!`);
      say(`Find letter ${targetDot.letter}`);
    }
  }

  function handleSvgPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (isPaintMode || !connectingRef.current || completedDots) return;
    e.preventDefault();
    const pt = getSvgPos(e);
    setDragPt(pt);

    const curNext = nextIdxRef.current;
    const targetDot = FISH_DOTS[curNext];
    if (targetDot && dist(pt, targetDot) <= 26) {
      advanceToDot(curNext);
    }
  }

  function handleSvgPointerUp() {
    connectingRef.current = false;
    setIsConnecting(false);
    setDragPt(null);
  }

  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function paintDot(ctx: CanvasRenderingContext2D, pt: { x: number; y: number }) {
    ctx.save();
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushWidth, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, brushWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPaintMode || !canvasRef.current) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture issues on older browsers
    }
    const ctx = canvasRef.current.getContext('2d');
    const pt = getPos(e);
    drawingRef.current = true;
    lastPtRef.current = pt;
    if (ctx) paintDot(ctx, pt);
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isPaintMode || !drawingRef.current || !canvasRef.current || !lastPtRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getPos(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brushWidth * 2;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = brushWidth;
    }
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastPtRef.current = pt;
  }

  function endDraw() {
    drawingRef.current = false;
    lastPtRef.current = null;
  }

  function clearPainting() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  }

  function resetAll() {
    setNextIdx(0);
    nextIdxRef.current = 0;
    setWrongMsg('');
    setDragPt(null);
    setIsConnecting(false);
    connectingRef.current = false;
    setMode('dots');
    clearPainting();
  }

  function selectPaintColor(c: string) {
    setColor(c);
    setTool('brush');
    if (!completedDots) {
      setNextIdx(FISH_DOTS.length);
      nextIdxRef.current = FISH_DOTS.length;
    }
    setMode('paint');
  }

  function selectBrushSize(sz: 'thin' | 'medium' | 'thick') {
    setBrushSize(sz);
    setTool('brush');
    if (!completedDots) {
      setNextIdx(FISH_DOTS.length);
      nextIdxRef.current = FISH_DOTS.length;
    }
    setMode('paint');
  }

  const prevAnchorDot = nextIdx > 0 && nextIdx < FISH_DOTS.length ? FISH_DOTS[nextIdx - 1] : null;
  const nextTargetDot = nextIdx < FISH_DOTS.length ? FISH_DOTS[nextIdx] : null;

  return (
    <div className="space-y-4">
      {/* Status & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-3">
        <div>
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            {isPaintMode
              ? 'Paint Brush is ON! Drag inside your smooth fish to colour it neatly!'
              : completedDots
                ? 'Yay! Fish outline complete (a to z)! Tap Paint Brush or any colour to paint!'
                : nextIdx === 0
                  ? 'Touch dot "a" and drag smoothly through b, c, d… up to z!'
                  : `Read "${FISH_DOTS[nextIdx - 1].letter}" → drag or tap "${FISH_DOTS[nextIdx].letter}" (${nextIdx}/26)`}
          </p>
          {wrongMsg && !isPaintMode && (
            <p className="text-[11px] font-extrabold text-[#B45309]">{wrongMsg}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-xl border border-[#B9D5F7] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setMode('dots')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                !isPaintMode ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              Join Dots (a–z)
            </button>
            <button
              type="button"
              onClick={() => {
                if (!completedDots) {
                  setNextIdx(FISH_DOTS.length);
                  nextIdxRef.current = FISH_DOTS.length;
                }
                setMode('paint');
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                isPaintMode ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              <Paintbrush className="h-3 w-3" />
              <span>Paint Brush</span>
            </button>
          </div>
          {!completedDots && (
            <button
              type="button"
              onClick={completeDotsAndPaint}
              className="rounded-xl bg-[#0284C7] px-2.5 py-1.5 text-[11px] font-extrabold text-white cursor-pointer"
            >
              Auto-Join a–z
            </button>
          )}
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>

      {/* Interactive Smooth Fish Dot-to-Dot + Colouring Board */}
      <div className="relative mx-auto max-w-[640px] overflow-hidden rounded-2xl border-2 border-[#0B3C7D]/25 bg-white shadow-sm">
        {/* Paint canvas sits under outline SVG in paint mode so crisp fish lines stay sharp */}
        <canvas
          ref={canvasRef}
          width={600}
          height={320}
          onPointerDown={isPaintMode ? startDraw : undefined}
          onPointerMove={isPaintMode ? moveDraw : undefined}
          onPointerUp={endDraw}
          onPointerCancel={endDraw}
          onPointerLeave={endDraw}
          className={`absolute inset-0 h-full w-full touch-none ${
            isPaintMode ? 'z-20 cursor-crosshair' : 'z-0 pointer-events-none'
          }`}
        />

        <svg
          ref={svgRef}
          viewBox="0 0 600 320"
          onPointerDown={!isPaintMode ? handleSvgPointerDown : undefined}
          onPointerMove={!isPaintMode ? handleSvgPointerMove : undefined}
          onPointerUp={!isPaintMode ? handleSvgPointerUp : undefined}
          onPointerCancel={!isPaintMode ? handleSvgPointerUp : undefined}
          className={`relative block h-auto w-full select-none touch-none ${
            isPaintMode ? 'z-30 pointer-events-none' : 'z-10 cursor-crosshair'
          }`}
          aria-label="Connect a to z fish drawing"
        >
          {/* Very soft faint guide contour in dot mode so kids naturally see the smooth fish */}
          {!isPaintMode && (
            <path
              d={buildSmoothPath(FISH_DOTS, true)}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="4"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
          )}

          {/* Smooth fish face & curved gill collar (matching classic textbook fish!) */}
          <path
            d="M 168 112 Q 112 118 68 156 Q 112 194 168 198"
            fill="none"
            stroke="#0B3C7D"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Curved gill line */}
          <path
            d="M 168 112 Q 186 155 168 198"
            fill="none"
            stroke="#0B3C7D"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Cute big fish eye */}
          <circle cx="122" cy="144" r="13" fill="white" stroke="#0B3C7D" strokeWidth="3" />
          <circle cx="117" cy="144" r="6" fill="#0B3C7D" />
          <circle cx="114" cy="141" r="2.2" fill="white" />
          {/* Friendly smile */}
          <path
            d="M 96 172 Q 115 186 135 174"
            fill="none"
            stroke="#0B3C7D"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Delicate inner fin & tail decorative curves visible once drawn */}
          {(completedDots || isPaintMode) && (
            <>
              <path
                d="M 228 164 Q 260 148 286 168 Q 260 188 228 164 Z"
                fill="none"
                stroke="#0B3C7D"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 468 148 Q 505 130 534 128 M 472 160 Q 508 160 538 160 M 468 172 Q 505 190 534 192"
                fill="none"
                stroke="#0B3C7D"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
            </>
          )}

          {/* Smooth Catmull-Rom connected line for completed a..z segments */}
          {connectedPath && (
            <path
              d={connectedPath}
              fill="none"
              stroke={isPaintMode ? '#0B3C7D' : '#0284C7'}
              strokeWidth={isPaintMode ? '4.2' : '3.8'}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Highlighted dashed guide line from last dot to the next letter */}
          {!isPaintMode && prevAnchorDot && nextTargetDot && (
            <line
              x1={prevAnchorDot.x}
              y1={prevAnchorDot.y}
              x2={nextTargetDot.x}
              y2={nextTargetDot.y}
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          )}

          {/* Live natural rubber-band line while child drags finger/mouse */}
          {!isPaintMode && isConnecting && prevAnchorDot && dragPt && (
            <line
              x1={prevAnchorDot.x}
              y1={prevAnchorDot.y}
              x2={dragPt.x}
              y2={dragPt.y}
              stroke="#0EA5E9"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}

          {/* Dots and clean lowercase letters (outside the contour for easy reading) */}
          {!isPaintMode &&
            FISH_DOTS.map((dot, idx) => {
              const done = idx < nextIdx;
              const isNext = idx === nextIdx;
              // Offset label nicely outward from center of fish (360, 155)
              const dx = dot.x - 350;
              const dy = dot.y - 155;
              const len = Math.max(1, Math.hypot(dx, dy));
              const lx = dot.x + (dx / len) * 20;
              const ly = dot.y + (dy / len) * 20 + 5;
              return (
                <g key={dot.letter}>
                  {isNext && (
                    <circle
                      cx={dot.x}
                      cy={dot.y}
                      r={18}
                      fill="#FEF3C7"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={dot.x}
                    cy={dot.y}
                    r={isNext ? 10 : done ? 6.5 : 7}
                    fill={done ? '#15803D' : isNext ? '#FFC93C' : '#FFFFFF'}
                    stroke={done ? '#15803D' : isNext ? '#B45309' : '#0284C7'}
                    strokeWidth={isNext ? 3 : 2.2}
                  />
                  <text
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    fontSize={isNext ? '16' : '13'}
                    fontWeight="800"
                    fill={isNext ? '#B45309' : done ? '#15803D' : '#0B3C7D'}
                  >
                    {dot.letter}
                  </text>
                </g>
              );
            })}
        </svg>
      </div>

      {/* Colouring Toolbar (Thin / Medium / Thick Brush + Eraser + Clear!) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PAINT_COLOURS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => selectPaintColor(c)}
              className={`h-8 w-8 rounded-full border-2 transition cursor-pointer ${
                isPaintMode && tool === 'brush' && color === c
                  ? 'scale-110 border-[#0B3C7D] ring-2 ring-[#FFC93C]'
                  : 'border-white shadow-sm hover:scale-105'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Select colour ${c}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5B6B85]">
            Brush:
          </span>
          {(['thin', 'medium', 'thick'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => selectBrushSize(sz)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold capitalize cursor-pointer ${
                isPaintMode && tool === 'brush' && brushSize === sz
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
              }`}
            >
              <Paintbrush className="h-3 w-3" /> {sz}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setTool('eraser');
              if (!completedDots) setNextIdx(FISH_DOTS.length);
              setMode('paint');
            }}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
              isPaintMode && tool === 'eraser'
                ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" /> Eraser
          </button>
          <button
            type="button"
            onClick={clearPainting}
            className="rounded-xl border border-[#FCA5A5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#B91C1C] cursor-pointer"
          >
            Clear Colour
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 4 & 5. Monkey Countdown Board (pp. 50–51) ────────────────────────────────
function MonkeyCountdownActivity({ mode }: { mode: '5_to_2' | '2_to_0' }) {
  const start = mode === '5_to_2' ? 5 : 2;
  const minLeft = mode === '5_to_2' ? 2 : 0;
  const [count, setCount] = useState(start);
  const word = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][count];

  function dropOne() {
    if (count <= minLeft) return;
    const prev = count;
    const next = count - 1;
    setCount(next);
    const label = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][prev];
    if (next === 0) {
      say('One little monkey jumping on a tree, One fell down and bumped his knee. Now, no more monkeys jumping on a tree! Each of them is holding his knee!');
    } else {
      say(`${label} little monkeys jumping on a tree, One fell down and bumped his knee. Ah! Ah! Ah!`);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-5 text-center space-y-3">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
          Tap to count backwards! ({start} → {minLeft})
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-[#F59E0B] bg-white shadow-sm"
            >
              <span className="text-4xl">🐒</span>
              <span className="text-[10px] font-extrabold text-[#92400E]">Jumping!</span>
            </div>
          ))}
          {count === 0 && (
            <div className="rounded-2xl border-2 border-[#15803D] bg-[#ECFDF5] px-5 py-4">
              <p className="text-2xl">🐒🦵</p>
              <p className="mt-1 text-sm font-extrabold text-[#14532D]">
                No more monkeys jumping on a tree! Each of them is holding his knee!
              </p>
            </div>
          )}
        </div>
        <p className="text-lg font-extrabold text-[#0B3C7D]">
          {count === 0 ? 'Zero (No more) monkeys!' : `${word} little monkey${count > 1 ? 's' : ''} jumping on a tree!`}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={count <= minLeft}
            onClick={dropOne}
            className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-[#FFC93C] disabled:opacity-40 cursor-pointer"
          >
            One Falls Down! (Tap)
          </button>
          <button
            type="button"
            onClick={() => setCount(start)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Start Again
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 6. Sight Words & New Words Lab (p. 51) ───────────────────────────────────
function SightNewWordsLabActivity() {
  const [heard, setHeard] = useState<string[]>([]);

  const mark = (w: string, phrase: string) => {
    setHeard((prev) => (prev.includes(w) ? prev : [...prev, w]));
    say(phrase);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#F9A8D4] bg-[#FDF2F8] p-4 space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#9D174D]">
          Sight Words (Read Fast on Sight!)
        </p>
        <div className="flex flex-wrap gap-2.5">
          {PT_SIGHT_WORDS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => mark(w, `Sight word: ${w}`)}
              className={`inline-flex items-center gap-2 rounded-2xl border-2 px-5 py-3 text-lg font-extrabold cursor-pointer ${
                heard.includes(w)
                  ? 'border-[#15803D] bg-[#ECFDF5] text-[#14532D]'
                  : 'border-[#F472B6] bg-white text-[#9D174D] hover:scale-105'
              }`}
            >
              <Volume2 className="h-4 w-4" /> {w}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#86EFAC] bg-[#F0FDF4] p-4 space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#166534]">
          New Words (Tap to Listen &amp; Act!)
        </p>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {PT_NEW_WORDS.map((nw) => (
            <button
              key={nw.word}
              type="button"
              onClick={() => mark(nw.word, `${nw.word}. ${nw.cue}.`)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition cursor-pointer ${
                heard.includes(nw.word)
                  ? 'border-[#15803D] bg-white'
                  : 'border-[#BBF7D0] bg-white hover:border-[#15803D]'
              }`}
            >
              <span className="text-2xl">{nw.emoji}</span>
              <div>
                <p className="text-sm font-extrabold text-[#0B3C7D]">{nw.word}</p>
                <p className="text-[11px] font-bold text-[#5B6B85]">{nw.kn}</p>
                <p className="text-[10px] font-bold text-[#15803D]">{nw.cue}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── 7. Circle "little" + _en Rhyming Word Builder (p. 52) ────────────────────
const LITTLE_LINES = [
  'Five little monkeys jumping on a tree,',
  'Four little monkeys jumping on a tree,',
  'Three little monkeys jumping on a tree,',
  'Two little monkeys jumping on a tree,',
  'One little monkey jumping on a tree,',
];

function LittleRhymeDoActivity() {
  const [circled, setCircled] = useState<number[]>([]);
  const [builtWords, setBuiltWords] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      {/* 1. Circle "little" */}
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            1. Tap the word &ldquo;little&rdquo; to circle it in each line! ({circled.length}/5 found)
          </p>
          {circled.length === 5 && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-extrabold text-[#15803D]">
              <Sparkles className="h-3.5 w-3.5" /> All 5 Circled!
            </span>
          )}
        </div>
        <div className="space-y-2">
          {LITTLE_LINES.map((line, lineIdx) => (
            <p key={lineIdx} className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-bold text-[#0B3C7D]">
              {line.split(' ').map((tok, wIdx) => {
                const isLittle = tok === 'little';
                const isDone = isLittle && circled.includes(lineIdx);
                if (!isLittle) return <span key={wIdx}>{tok}</span>;
                return (
                  <button
                    key={wIdx}
                    type="button"
                    onClick={() => {
                      setCircled((prev) => (prev.includes(lineIdx) ? prev : [...prev, lineIdx]));
                      say('little!');
                    }}
                    className={`rounded-full px-2.5 py-0.5 font-extrabold transition cursor-pointer ${
                      isDone
                        ? 'border-2 border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                        : 'border-2 border-dashed border-[#F59E0B] bg-[#FFFBEB] text-[#B45309] hover:scale-105'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </p>
          ))}
        </div>
      </div>

      {/* 2. _en Rhyming Word Builder */}
      <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-3">
        <p className="text-xs font-extrabold text-[#92400E]">
          2. Make rhyming words for <strong>TEN</strong> using letters from the help box: <strong>h, p, m, d</strong>
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {PT_RHYMING_EN_WORDS.map((rw) => {
            const unlocked = builtWords.includes(rw.word);
            return (
              <button
                key={rw.word}
                type="button"
                onClick={() => {
                  setBuiltWords((prev) => (prev.includes(rw.word) ? prev : [...prev, rw.word]));
                  say(`${rw.letter}, en, ${rw.word}! ${rw.meaning}`);
                }}
                className={`rounded-2xl border-2 p-3 text-center transition cursor-pointer ${
                  unlocked
                    ? 'border-[#15803D] bg-[#ECFDF5]'
                    : 'border-[#F59E0B] bg-white hover:scale-[1.02]'
                }`}
              >
                <span className="text-3xl">{rw.emoji}</span>
                <p className="mt-1 text-xl font-extrabold text-[#0B3C7D]">
                  {unlocked ? rw.word : `${rw.letter} + en = ?`}
                </p>
                <p className="text-[11px] font-bold text-[#5B6B85]">{rw.meaning}</p>
                <p className="text-[10px] font-bold text-[#15803D]">{rw.kn}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Home Number Rhyme */}
      <div className="rounded-2xl border border-[#D9E6F5] bg-white p-3.5 text-xs font-bold text-[#334155]">
        <strong className="text-[#0B3C7D]">3. Home Connection:</strong> Ask your parents or elders for another number rhyme in English, Kannada, or any language, and share it happily with your class!
      </div>
    </div>
  );
}

// ── 8. Match Animals with Their Names (p. 53) ────────────────────────────────
// Shuffled display order matching NCERT page 53 right column
const RIGHT_PIC_ORDER = ['fish', 'frog', 'rabbit', 'monkey', 'lion', 'elephant'];

function AnimalNameMatchActivity() {
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');

  const rightItems = RIGHT_PIC_ORDER.map(
    (id) => PT_MATCH_ANIMALS_P53.find((a) => a.id === id)!
  );

  function pickPicture(picId: string) {
    if (!selectedName) {
      setFeedback('First tap an animal name on the left!');
      return;
    }
    if (selectedName === picId) {
      const animal = PT_MATCH_ANIMALS_P53.find((a) => a.id === picId)!;
      setMatched((prev) => (prev.includes(picId) ? prev : [...prev, picId]));
      setSelectedName(null);
      setFeedback(`Great match! ${animal.name}!`);
      say(`Great match! ${animal.name}!`);
    } else {
      setFeedback('Try again! Look closely at the animal.');
      say('Try again!');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Tap an animal name on the left, then tap its matching picture on the right! ({matched.length}/{PT_MATCH_ANIMALS_P53.length})
        </p>
        <button
          type="button"
          onClick={() => {
            setMatched([]);
            setSelectedName(null);
            setFeedback('');
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3 py-2 text-xs font-extrabold ${
            matched.length === PT_MATCH_ANIMALS_P53.length
              ? 'bg-[#ECFDF5] text-[#15803D]'
              : 'bg-[#EEF5FF] text-[#0B3C7D]'
          }`}
        >
          {matched.length === PT_MATCH_ANIMALS_P53.length
            ? 'Super job! You matched all 6 animals from page 53!'
            : feedback}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {/* Left: Names */}
        <div className="space-y-2.5">
          {PT_MATCH_ANIMALS_P53.map((a) => {
            const done = matched.includes(a.id);
            const active = selectedName === a.id;
            return (
              <button
                key={a.id}
                type="button"
                disabled={done}
                onClick={() => {
                  setSelectedName(a.id);
                  say(a.name);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition cursor-pointer ${
                  done
                    ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                    : active
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                <span>{a.name}</span>
                {done ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-[10px] opacity-70">{a.kn}</span>}
              </button>
            );
          })}
        </div>

        {/* Right: Pictures (Shuffled!) */}
        <div className="space-y-2.5">
          {rightItems.map((a) => {
            const done = matched.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                disabled={done}
                onClick={() => pickPicture(a.id)}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 transition cursor-pointer ${
                  done
                    ? 'border-[#15803D] bg-[#ECFDF5]'
                    : 'border-[#D9E6F5] bg-[#F8FBFF] hover:border-[#F59E0B]'
                }`}
              >
                <span className="text-3xl leading-none">{a.emoji}</span>
                {done && <span className="text-xs font-extrabold text-[#15803D]">{a.name}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PictureTimeSceneActivities({ scene }: Props) {
  switch (scene.activityKind) {
    case 'picture_time_spotter':
      return <PictureTimeSpotterActivity />;
    case 'fish_numbers_song':
      return <FishNumbersSongActivity />;
    case 'fish_connect_colour':
      return <FishConnectColourActivity />;
    case 'monkeys_5_4_3':
      return <MonkeyCountdownActivity mode="5_to_2" />;
    case 'monkeys_2_1_0':
      return <MonkeyCountdownActivity mode="2_to_0" />;
    case 'sight_new_words_lab':
      return <SightNewWordsLabActivity />;
    case 'little_rhyme_do':
      return <LittleRhymeDoActivity />;
    case 'animal_name_match':
      return <AnimalNameMatchActivity />;
  }
}
