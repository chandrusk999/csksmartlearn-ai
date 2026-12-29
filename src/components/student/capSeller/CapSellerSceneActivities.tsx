import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  Paintbrush,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CAP_ACTION_WORDS_P71,
  CAP_ANIMAL_HOMES_P74,
  CAP_AT_FAMILY,
  CAP_AZ_WORDS,
  CAP_FIRST_SOUND_ROWS,
  CAP_INITIAL_MATCH_PAIRS,
  CAP_MATCH_LETTER_ROWS,
  CAP_P_WORDS_GRID,
  CAP_SAME_SOUND_ROWS,
  CAP_SEQUENCE_CARDS,
  CAP_TWO_SYLLABLE_WORDS,
  type CapSceneData,
} from '../../../data/capSellerClassroomData';
import { CAP_SELLER_IMAGES } from '../../../data/universalBigBookImageMap';
import { SafeImage } from '../../SafeImage';
import {
  singPoemText,
  speakEnglishText,
  unlockTlhAudio,
} from '../tlh/TlhAudioControls';

interface Props {
  scene: CapSceneData;
}

const say = (text: string) => {
  unlockTlhAudio();
  speakEnglishText(text, 0.86);
};

// ── Reusable Drawing/Colouring Canvas (Thin / Medium / Thick + Eraser!) ──────
const PAINT_COLOURS = [
  '#EF4444', '#F97316', '#FACC15', '#22C55E',
  '#0EA5E9', '#6366F1', '#EC4899', '#78350F',
];

function MiniPaintStudio({ heading, prompt }: { heading: string; prompt: string }) {
  const [color, setColor] = useState(PAINT_COLOURS[3]);
  const [brushSize, setBrushSize] = useState<'thin' | 'medium' | 'thick'>('medium');
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  const width = brushSize === 'thin' ? 4 : brushSize === 'medium' ? 10 : 18;

  function pt(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    lastRef.current = pt(e);
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !canvasRef.current || !lastRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const p = pt(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = width * 2;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
    }
    ctx.beginPath();
    ctx.moveTo(lastRef.current.x, lastRef.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
    lastRef.current = p;
  }

  function up() {
    drawingRef.current = false;
    lastRef.current = null;
  }

  function clear() {
    const c = canvasRef.current;
    c?.getContext('2d')?.clearRect(0, 0, c.width, c.height);
  }

  return (
    <div className="space-y-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
      <div>
        <p className="text-xs font-extrabold text-[#0B3C7D]">{heading}</p>
        <p className="text-[11px] font-bold text-[#5B6B85]">{prompt}</p>
      </div>
      <div className="overflow-hidden rounded-2xl border-2 border-[#0B3C7D]/20 bg-white">
        <canvas
          ref={canvasRef}
          width={640}
          height={240}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="block h-[220px] w-full touch-none cursor-crosshair"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {PAINT_COLOURS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setColor(c); setTool('brush'); }}
              className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                tool === 'brush' && color === c
                  ? 'scale-110 border-[#0B3C7D] ring-2 ring-[#FFC93C]'
                  : 'border-white shadow-sm'
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Select colour ${c}`}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['thin', 'medium', 'thick'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => { setBrushSize(sz); setTool('brush'); }}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold capitalize cursor-pointer ${
                tool === 'brush' && brushSize === sz
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
              }`}
            >
              <Paintbrush className="h-3 w-3" /> {sz}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTool('eraser')}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
              tool === 'eraser'
                ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" /> Eraser
          </button>
          <button
            type="button"
            onClick={clear}
            className="rounded-xl border border-[#FCA5A5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#B91C1C] cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 1 & 2. Story Frame Explorer (Part 1 & Part 2) ────────────────────────────
function StoryFramesActivity({ frames }: { frames: Array<{ title: string; line: string; image: string; cue: string }> }) {
  const [idx, setIdx] = useState(0);
  const f = frames[idx];
  return (
    <div className="space-y-3">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_280px] items-center rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
        <div className="overflow-hidden rounded-xl border border-[#D9E6F5] bg-white">
          <SafeImage src={f.image} alt={f.title} className="h-[240px] w-full object-contain" />
        </div>
        <div className="space-y-2.5">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
            Scene Frame {idx + 1} of {frames.length}
          </p>
          <h4 className="text-base font-extrabold text-[#0B3C7D]">{f.title}</h4>
          <p className="text-sm font-bold text-[#334155]">&ldquo;{f.line}&rdquo;</p>
          <p className="text-xs font-bold text-[#15803D]">Act it out: {f.cue}</p>
          <button
            type="button"
            onClick={() => say(f.line)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Read Frame
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {frames.map((fr, i) => (
          <button
            key={fr.title}
            type="button"
            onClick={() => { setIdx(i); say(fr.line); }}
            className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
              i === idx
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {i + 1}. {fr.title}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── 3. First Sounds & Circle Same Starting Sound (p. 57) ─────────────────────
function CapSoundsCircleActivity() {
  const [circled, setCircled] = useState<Record<string, string[]>>({ 'row-c': [], 'row-m': [] });

  function toggleWord(rowId: string, word: string, isCorrect: boolean) {
    setCircled((prev) => {
      const list = prev[rowId] || [];
      if (list.includes(word)) return prev;
      if (isCorrect) {
        say(`${word}! Yes!`);
        return { ...prev, [rowId]: [...list, word] };
      }
      say(`Try again! Listen to the first sound of ${word}.`);
      return prev;
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-3">
        {CAP_FIRST_SOUND_ROWS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => say(`${r.words.join(', ')}`)}
            className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-3 text-left hover:border-[#0B3C7D] cursor-pointer"
          >
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Row {r.id} · {r.sound}
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#0B3C7D]">{r.words.join(' · ')}</p>
          </button>
        ))}
      </div>

      {CAP_SAME_SOUND_ROWS.map((row) => {
        const picked = circled[row.id] || [];
        const allDone = picked.length === row.answers.length;
        return (
          <div key={row.id} className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[#0B3C7D]">{row.prompt} ({picked.length}/{row.answers.length})</p>
              {allDone && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-extrabold text-[#15803D]">
                  <Sparkles className="h-3.5 w-3.5" /> All Found!
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {row.words.map((w) => {
                const hit = picked.includes(w);
                const isOk = (row.answers as readonly string[]).includes(w);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => toggleWord(row.id, w, isOk)}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-extrabold cursor-pointer ${
                      hit
                        ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                        : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#7C3AED]'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── 4. Story Sequencing 1–4 (p. 58) ──────────────────────────────────────────
function CapSequenceActivity() {
  const [picks, setPicks] = useState<string[]>([]);
  const nextNum = picks.length + 1;
  const done = picks.length === 4;

  function tapCard(card: (typeof CAP_SEQUENCE_CARDS)[number]) {
    if (picks.includes(card.id)) return;
    if (card.order === nextNum) {
      setPicks((p) => [...p, card.id]);
      say(`Number ${card.order}! ${card.caption}`);
    } else {
      say(`That is not number ${nextNum}. Try another picture!`);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#D9E6F5] bg-[#F0FDF4] p-3">
        <p className="text-xs font-extrabold text-[#166534]">
          {done
            ? 'Awesome! You put all 4 story pictures in order (1 → 2 → 3 → 4)!'
            : `Tap the picture for Story Step #${nextNum}!`}
        </p>
        <button
          type="button"
          onClick={() => setPicks([])}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {CAP_SEQUENCE_CARDS.map((card) => {
          const orderPos = picks.indexOf(card.id);
          const placed = orderPos >= 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => tapCard(card)}
              className={`relative overflow-hidden rounded-2xl border-2 bg-white text-left transition cursor-pointer ${
                placed ? 'border-[#15803D]' : 'border-[#D9E6F5] hover:border-[#0B3C7D]'
              }`}
            >
              <SafeImage src={card.image} alt={card.caption} className="h-[150px] w-full object-cover" />
              {placed && (
                <span className="absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-[#15803D] text-sm font-extrabold text-white shadow">
                  {orderPos + 1}
                </span>
              )}
              <p className="p-3 text-xs font-bold text-[#0B3C7D]">{card.caption}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── 5. Colour & Write + Aa–Zz Strip + Write Your Name (pp. 59–62) ───────────
function CapColourAzActivity() {
  const [name, setName] = useState('');
  return (
    <div className="space-y-4">
      <MiniPaintStudio
        heading="C. Colour & Sketch: a tree · a monkey · a cap · a basket (Page 59)"
        prompt="Use the thin, medium, or thick brush and eraser to draw and colour any story picture!"
      />
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
          D. Aa–Zz Picture Alphabet (Tap any card to hear!)
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-9">
          {CAP_AZ_WORDS.map((item) => (
            <button
              key={item.letter}
              type="button"
              onClick={() => say(`${item.letter[0]} for ${item.word}`)}
              className="flex flex-col items-center rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-2 hover:border-[#0B3C7D] cursor-pointer"
            >
              <span className="text-2xl">{item.emoji}</span>
              <span className="text-[11px] font-extrabold text-[#1B5FB0]">{item.letter}</span>
              <span className="text-[10px] font-bold text-[#0B3C7D]">{item.word}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-4 flex flex-wrap items-center gap-3">
        <label className="text-xs font-extrabold text-[#92400E]" htmlFor="cap-my-name">
          Now write your name here (Page 62):
        </label>
        <input
          id="cap-my-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Type your name..."
          className="min-w-[200px] flex-1 rounded-xl border-2 border-[#F59E0B] bg-white px-3 py-2 text-sm font-extrabold text-[#0B3C7D] outline-none"
        />
        {name.trim() && (
          <button
            type="button"
            onClick={() => say(`Hello ${name.trim()}! Nice writing!`)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Say My Name
          </button>
        )}
      </div>
    </div>
  );
}

// ── 6. Butterflies Clap Board & Tree/Ground/Sky (pp. 63–65) ──────────────────
function CapButterfliesClapActivity() {
  const [claps, setClaps] = useState(0);
  const [treeChoice, setTreeChoice] = useState('a monkey');
  const [groundChoice, setGroundChoice] = useState('a cow');
  const [skyChoice, setSkyChoice] = useState('an aeroplane');

  const lineWords = ['Butterflies,', 'butterflies,', 'up,', 'up,', 'up.'];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#F9A8D4] bg-[#FDF2F8] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#9D174D]">
            Say and Clap! Tap each word to clap once (Page 65): {claps}/5 claps
          </p>
          <button
            type="button"
            onClick={() => {
              unlockTlhAudio();
              singPoemText('Butterflies, butterflies, up, up, up. Down, down, down. In, in, in. Out, out, out.');
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-[#FFC93C] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Sing Butterflies
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {lineWords.map((w, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setClaps((c) => Math.max(c, i + 1));
                say(w);
              }}
              className={`rounded-2xl border-2 px-4 py-2 text-sm font-extrabold cursor-pointer ${
                claps > i
                  ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                  : 'border-[#F472B6] bg-white text-[#9D174D]'
              }`}
            >
              👏 {w}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
        {[
          { label: 'On the tree (p. 64)', val: treeChoice, set: setTreeChoice, opts: ['a monkey', 'a nest', 'a kite', 'mangoes'], tpl: `I see ${treeChoice} on the tree.` },
          { label: 'On the ground (p. 64)', val: groundChoice, set: setGroundChoice, opts: ['a cow', 'a squirrel', 'flowers'], tpl: `I see ${groundChoice} on the ground.` },
          { label: 'In the sky (p. 64)', val: skyChoice, set: setSkyChoice, opts: ['an aeroplane', 'two birds'], tpl: `I see ${skyChoice} in the sky.` },
        ].map((g) => (
          <div key={g.label} className="space-y-2 rounded-xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-[11px] font-extrabold text-[#1B5FB0]">{g.label}</p>
            <div className="flex flex-wrap gap-1.5">
              {g.opts.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => g.set(o)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-extrabold cursor-pointer ${
                    g.val === o ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'bg-[#EEF5FF] text-[#0B3C7D]'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => say(g.tpl)}
              className="w-full rounded-xl bg-[#ECFDF5] px-2.5 py-1.5 text-left text-xs font-extrabold text-[#14532D] cursor-pointer"
            >
              🔊 {g.tpl}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── 7. Letter 'p', Matching Letters, Initial Sounds & Syllables (pp. 66–67) ──
function CapPMatchSyllablesActivity() {
  const [pFound, setPFound] = useState<string[]>([]);
  const [matchedRows, setMatchedRows] = useState<number[]>([]);
  const [sylDone, setSylDone] = useState<string[]>([]);

  const pTargets = CAP_P_WORDS_GRID.filter((w) => w.includes('p'));

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2.5">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          A. Tap words that have the letter &lsquo;p&rsquo; (Page 66): {pFound.length}/{pTargets.length}
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {CAP_P_WORDS_GRID.map((w) => {
            const hit = pFound.includes(w);
            return (
              <button
                key={w}
                type="button"
                onClick={() => {
                  if (w.includes('p')) {
                    setPFound((prev) => (prev.includes(w) ? prev : [...prev, w]));
                    say(`${w}! Has p!`);
                  } else {
                    say(`${w} has no p. Try again!`);
                  }
                }}
                className={`rounded-xl border-2 py-2 text-sm font-extrabold cursor-pointer ${
                  hit
                    ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                    : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">B. Tap matching letters in each row (Page 66):</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {CAP_MATCH_LETTER_ROWS.map((r) => {
            const done = matchedRows.includes(r.row);
            return (
              <div key={r.row} className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                <span className="text-xs font-extrabold text-[#5B6B85]">{r.row}.</span>
                <div className="flex gap-1.5">
                  {r.letters.map((lt, idx) => (
                    <button
                      key={`${r.row}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (lt === r.match) {
                          setMatchedRows((prev) => (prev.includes(r.row) ? prev : [...prev, r.row]));
                          say(`Matched ${lt}!`);
                        } else {
                          say(`Try finding the letter that repeats in row ${r.row}.`);
                        }
                      }}
                      className={`h-8 w-8 rounded-lg border font-extrabold cursor-pointer ${
                        done && lt === r.match
                          ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                      }`}
                    >
                      {lt}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">C. Same Initial Sound Pairs (Page 67):</p>
          {CAP_INITIAL_MATCH_PAIRS.map((p) => (
            <button
              key={p.left}
              type="button"
              onClick={() => say(`${p.left} and ${p.right}! Both start with ${p.sound}`)}
              className="flex w-full items-center justify-between rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
            >
              <span>{p.left} → {p.right}</span>
              <span className="text-[#6D28D9]">{p.sound}</span>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-4 space-y-2">
          <p className="text-xs font-extrabold text-[#92400E]">Two-Syllable Clap Words (Page 67):</p>
          {CAP_TWO_SYLLABLE_WORDS.map((s) => (
            <button
              key={s.word}
              type="button"
              onClick={() => {
                setSylDone((prev) => (prev.includes(s.word) ? prev : [...prev, s.word]));
                say(`${s.part1}, ${s.part2}! ${s.word}!`);
              }}
              className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-extrabold cursor-pointer ${
                sylDone.includes(s.word)
                  ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                  : 'border-[#F59E0B] bg-white text-[#0B3C7D]'
              }`}
            >
              <span>{s.word} ({s.kn})</span>
              <span>👏 {s.part1} + 👏 {s.part2}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── 8. Catch Me If You Can + Interactive Mouse Path (pp. 68–70) ──────────────
function CapCatRatMazeActivity() {
  const [step, setStep] = useState(0);
  const stops = [
    { label: 'Start: Mr. Mouse', emoji: '🐭', note: 'Ready to run safely home!' },
    { label: 'Past the Hat', emoji: '🎩', note: 'Hides quietly from the fat cat.' },
    { label: 'Around the Mat', emoji: '🧶', note: 'Tiptoes super fast!' },
    { label: 'Through the Box', emoji: '📦', note: 'The lid stays shut!' },
    { label: 'Home: Mr. Mouse!', emoji: '🏡', note: 'Hurray! Safe at home!' },
  ];
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#FED7AA] bg-[#FFF7ED] p-4 space-y-3">
        <p className="text-xs font-extrabold text-[#9A3412]">
          Help Mr. Mouse reach his home (Page 70)! Tap each stepping stone in order:
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {stops.map((st, i) => {
            const reached = i <= step;
            return (
              <button
                key={st.label}
                type="button"
                onClick={() => {
                  if (i <= step + 1) {
                    setStep(i);
                    say(st.note);
                  }
                }}
                className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                  reached
                    ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                    : i === step + 1
                      ? 'border-[#EA580C] bg-white text-[#9A3412] animate-pulse'
                      : 'border-[#D9E6F5] bg-white text-[#64748B]'
                }`}
              >
                <span className="text-xl">{st.emoji}</span>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-xs font-bold text-[#9A3412]">
          <span>{stops[step].note}</span>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] border border-[#FDBA74] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Restart
          </button>
        </div>
      </div>
    </div>
  );
}

// ── 9. '-at' Words, Actions & Cat Mask Steps (pp. 71–72) ─────────────────────
function CapAtActionsMaskActivity() {
  const [built, setBuilt] = useState<string[]>([]);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4 space-y-2.5">
        <p className="text-xs font-extrabold text-[#0B3C7D]">
          Build &ldquo;-at&rdquo; Words (Page 71): Tap each letter tile! ({built.length}/6)
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {CAP_AT_FAMILY.map((item) => {
            const done = built.includes(item.word);
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => {
                  setBuilt((prev) => (prev.includes(item.word) ? prev : [...prev, item.word]));
                  say(`${item.letter}, at, ${item.word}!`);
                }}
                className={`rounded-2xl border-2 p-3 text-center cursor-pointer ${
                  done ? 'border-[#15803D] bg-[#ECFDF5]' : 'border-[#D9E6F5] bg-white'
                }`}
              >
                <span className="text-2xl">{item.emoji}</span>
                <p className="mt-1 text-base font-extrabold text-[#0B3C7D]">
                  {done ? item.word : `${item.letter} + at`}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2">
        <p className="text-xs font-extrabold text-[#0B3C7D]">Listen &amp; Do Actions (Pages 71–72):</p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {CAP_ACTION_WORDS_P71.map((a) => (
            <button
              key={a.word}
              type="button"
              onClick={() => say(a.cmd)}
              className="flex items-center gap-3 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3 text-left hover:border-[#9333EA] cursor-pointer"
            >
              <span className="text-2xl">{a.emoji}</span>
              <div>
                <p className="text-sm font-extrabold text-[#0B3C7D]">{a.word} <span className="text-[10px] text-[#5B6B85]">({a.kn})</span></p>
                <p className="text-[11px] font-bold text-[#6D28D9]">{a.cmd}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FFFBEB] p-4 grid gap-2 sm:grid-cols-4 text-xs font-extrabold text-[#92400E]">
        <div className="rounded-xl bg-white p-3">1. Cut out mask (with teacher’s help)</div>
        <div className="rounded-xl bg-white p-3">2. Make holes on the sides</div>
        <div className="rounded-xl bg-white p-3">3. Tie strings in the holes</div>
        <div className="rounded-xl bg-white p-3">4. Wear &amp; enact the story!</div>
      </div>
    </div>
  );
}

// ── 10. Explore Nature Drawing + Animal Homes Match (pp. 73–74) ──────────────
const HOME_RIGHT_ORDER = ['beehive', 'burrow', 'web', 'cave', 'anthill'];

function CapHomesExploreActivity() {
  const [selected, setSelected] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [msg, setMsg] = useState('');

  const rightHomes = HOME_RIGHT_ORDER.map((label) =>
    CAP_ANIMAL_HOMES_P74.find((x) => x.home.toLowerCase().includes(label))!
  );

  function pickHome(id: string) {
    if (!selected) {
      setMsg('First tap an animal on the left!');
      return;
    }
    if (selected === id) {
      const a = CAP_ANIMAL_HOMES_P74.find((x) => x.id === id)!;
      setMatched((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setSelected(null);
      setMsg(`Yes! A ${a.animal} lives in a ${a.home}!`);
      say(`Yes! A ${a.animal} lives in a ${a.home}!`);
    } else {
      setMsg('Try again! Where does that animal live?');
      say('Try again!');
    }
  }

  return (
    <div className="space-y-4">
      <MiniPaintStudio
        heading="Let Us Explore: Draw Nature Around Your Home (Page 73)"
        prompt="Draw insects, flowers, birds, animals, or trees using our thin/medium/thick brushes and eraser!"
      />

      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-[#0B3C7D]">
            Help These Animals Find Their Homes (Page 74): ({matched.length}/{CAP_ANIMAL_HOMES_P74.length})
          </p>
          <button
            type="button"
            onClick={() => { setMatched([]); setSelected(null); setMsg(''); }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
        {msg && <p className="rounded-xl bg-[#EEF5FF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D]">{msg}</p>}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            {CAP_ANIMAL_HOMES_P74.map((a) => {
              const done = matched.includes(a.id);
              const active = selected === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  disabled={done}
                  onClick={() => { setSelected(a.id); say(a.animal); }}
                  className={`flex w-full items-center justify-between rounded-2xl border-2 px-3 py-2.5 text-sm font-extrabold cursor-pointer ${
                    done
                      ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                      : active
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                        : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D]'
                  }`}
                >
                  <span>{a.animalEmoji} {a.animal}</span>
                  {done && <CheckCircle2 className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            {rightHomes.map((h) => {
              const done = matched.includes(h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  disabled={done}
                  onClick={() => pickHome(h.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2.5 text-sm font-extrabold cursor-pointer ${
                    done
                      ? 'border-[#15803D] bg-[#ECFDF5] text-[#15803D]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#F59E0B]'
                  }`}
                >
                  <span>{h.homeEmoji} {h.home}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CapSellerSceneActivities({ scene }: Props) {
  switch (scene.activityKind) {
    case 'cap_story_part1':
      return (
        <StoryFramesActivity
          frames={[
            { title: 'Carrying Caps', line: 'Once there was a man who sold caps. He carried many caps in a basket on his head.', image: CAP_SELLER_IMAGES.carryingBasket, cue: 'Balance a basket on your head!' },
            { title: 'Sleeping Under Tree', line: 'One day, he slept under a tree.', image: CAP_SELLER_IMAGES.sleepingTree, cue: 'Close your eyes softly under the shady tree.' },
            { title: 'Monkeys Took Caps', line: 'There were monkeys on the tree. They came down and took away all the caps.', image: CAP_SELLER_IMAGES.monkeysStealing, cue: 'Tiptoe and scoop imaginary caps!' },
          ]}
        />
      );
    case 'cap_story_part2':
      return (
        <StoryFramesActivity
          frames={[
            { title: 'Empty Basket', line: 'He saw the basket was empty!', image: CAP_SELLER_IMAGES.emptyBasket, cue: 'Open hands wide in surprise!' },
            { title: 'Monkeys Wearing Caps', line: 'He looked around and above. The monkeys were wearing his caps.', image: CAP_SELLER_IMAGES.monkeysWearing, cue: 'Look high above!' },
            { title: 'Shaking & Scratching', line: 'He shook his fists and scratched his head. The monkeys did the same.', image: CAP_SELLER_IMAGES.scratchingHead, cue: 'Shake fists and scratch head!' },
            { title: 'Clever Idea!', line: 'He threw his cap into the empty basket. The monkeys also did the same.', image: CAP_SELLER_IMAGES.throwingCap, cue: 'Toss a cap into the basket!' },
            { title: 'Happy Ending', line: 'The cap-seller got all his caps back and went away happily.', image: CAP_SELLER_IMAGES.happyWalking, cue: 'Walk happily with a big smile!' },
          ]}
        />
      );
    case 'cap_sounds_circle':
      return <CapSoundsCircleActivity />;
    case 'cap_sequence_1_4':
      return <CapSequenceActivity />;
    case 'cap_colour_az':
      return <CapColourAzActivity />;
    case 'cap_butterflies_clap':
      return <CapButterfliesClapActivity />;
    case 'cap_p_match_syllables':
      return <CapPMatchSyllablesActivity />;
    case 'cap_cat_rat_story_maze':
      return <CapCatRatMazeActivity />;
    case 'cap_at_actions_mask':
      return <CapAtActionsMaskActivity />;
    case 'cap_homes_explore':
      return <CapHomesExploreActivity />;
  }
}
