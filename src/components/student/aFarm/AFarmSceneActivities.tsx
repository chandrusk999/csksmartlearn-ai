import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import type { FarmActivityKind } from '../../../data/aFarmClassroomData';
import { speakEnglishText } from '../tlh/TlhAudioControls';

interface Props {
  activityKind: FarmActivityKind;
}

const BRUSH_SIZES = [
  { id: 'thin', label: 'Thin', px: 4 },
  { id: 'medium', label: 'Medium', px: 10 },
  { id: 'thick', label: 'Thick', px: 20 },
] as const;

const PALETTE = ['#15803D', '#EAB308', '#DC2626', '#2563EB', '#EA580C', '#7C2D12', '#1F2937', '#EC4899'];

function FarmColourCanvas({ title }: { title: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState(PALETTE[0]);
  const [brushPx, setBrushPx] = useState<number>(BRUSH_SIZES[1].px);
  const [isEraser, setIsEraser] = useState(false);

  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Gentle farm guide sketch lines
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 120, 484, 2); // ground line
    // little barn
    ctx.strokeRect(42, 68, 86, 52);
    ctx.beginPath();
    ctx.moveTo(32, 68);
    ctx.lineTo(85, 36);
    ctx.lineTo(138, 68);
    ctx.closePath();
    ctx.stroke();
    // sun
    ctx.beginPath();
    ctx.arc(452, 46, 22, 0, Math.PI * 2);
    ctx.stroke();
    // pond oval
    ctx.beginPath();
    ctx.ellipse(320, 178, 82, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    // tree trunk & canopy
    ctx.strokeRect(200, 74, 16, 46);
    ctx.beginPath();
    ctx.arc(208, 60, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('Barn', 68, 100);
    ctx.fillText('Pond', 304, 182);
    ctx.fillText('Grass & Animals', 54, 178);
  };

  useEffect(() => {
    resetCanvas();
  }, []);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = e.currentTarget.width / rect.width;
    const scaleY = e.currentTarget.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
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
    ctx.strokeStyle = isEraser ? '#FFFFFF' : color;
    ctx.lineWidth = isEraser ? Math.max(brushPx * 1.8, 16) : brushPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <div className="space-y-3 rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-extrabold text-[#0B3C7D]">{title}</p>
        <button
          type="button"
          onClick={resetCanvas}
          className="inline-flex items-center gap-1 rounded-xl border border-[#CBD5E1] bg-slate-50 px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setIsEraser(false);
              setColor(c);
            }}
            aria-label={`Select colour ${c}`}
            className={`h-7 w-7 rounded-full border-2 transition ${
              !isEraser && color === c ? 'scale-110 border-[#0B3C7D] ring-2 ring-[#FFC93C]' : 'border-white shadow'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
        <span className="mx-1 h-6 w-px bg-slate-200" />
        {BRUSH_SIZES.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setIsEraser(false);
              setBrushPx(b.px);
            }}
            className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold transition ${
              !isEraser && brushPx === b.px
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D]'
            }`}
          >
            {b.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsEraser((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-extrabold transition ${
            isEraser
              ? 'border-[#DC2626] bg-[#DC2626] text-white'
              : 'border-[#D9E6F5] bg-white text-[#7A2410]'
          }`}
        >
          <Eraser className="h-3.5 w-3.5" />
          Eraser
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={230}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerLeave={handleUp}
        className="w-full touch-none rounded-2xl border-2 border-dashed border-[#93C5FD] bg-white cursor-crosshair"
      />
    </div>
  );
}

// 1. Session 1: Grandpa's Farm Sound Board + Verse Builder
function FarmSoundSongActivity() {
  const animals = [
    { name: 'cow', emoji: '🐄', soundEn: 'moo-moo', soundKn: 'ಅಂಬಾ / ಮೂ-ಮೂ' },
    { name: 'hen', emoji: '🐔', soundEn: 'cluck-cluck', soundKn: 'ಕ್ಲಕ್-ಕ್ಲಕ್' },
    { name: 'cat', emoji: '🐱', soundEn: 'miaon-miaon', soundKn: 'ಮ್ಯಾವ್-ಮ್ಯಾವ್' },
    { name: 'dog', emoji: '🐶', soundEn: 'bow-wow', soundKn: 'ಭೌ-ಭೌ' },
    { name: 'horse', emoji: '🐴', soundEn: 'neigh-neigh', soundKn: 'ನೈ-ನೈ' },
    { name: 'goat', emoji: '🐐', soundEn: 'baa-baa', soundKn: 'ಮೇ-ಮೇ' },
  ];
  const [selected, setSelected] = useState(animals[0]);

  const singVerse = (item: (typeof animals)[number]) => {
    setSelected(item);
    void speakEnglishText(
      `My dear grandpa had a farm, E-I-E-I-O! And on that farm he had a ${item.name}, with a ${item.soundEn} here, and a ${item.soundEn} there!`
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {animals.map((a) => (
          <button
            key={a.name}
            type="button"
            onClick={() => singVerse(a)}
            className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-4 transition ${
              selected.name === a.name
                ? 'border-[#0B3C7D] bg-[#EEF5FF] shadow-md'
                : 'border-[#D9E6F5] bg-white hover:border-[#93C5FD]'
            }`}
          >
            <span className="text-4xl">{a.emoji}</span>
            <span className="text-base font-extrabold capitalize text-[#0B3C7D]">{a.name}</span>
            <span className="text-xs font-bold text-[#1B5FB0]">“{a.soundEn}”</span>
            <span className="student-kn text-[11px] font-bold text-[#5B6B85]">{a.soundKn}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4">
        <div className="space-y-0.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
            Your New Verse ({selected.name})
          </p>
          <p className="text-sm font-bold text-[#0B3C7D]">
            “And on that farm he had a <strong>{selected.name}</strong> — with a{' '}
            <strong>{selected.soundEn}</strong> here, and a <strong>{selected.soundEn}</strong> there!”
          </p>
        </div>
        <button
          type="button"
          onClick={() => singVerse(selected)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
        >
          <Volume2 className="h-4 w-4 text-[#FFC93C]" />
          Sing Verse
        </button>
      </div>
    </div>
  );
}

// 2. Session 2: Help Box Spotter + Farm Colouring Studio
function FarmColourNameActivity() {
  const helpBox = [
    { word: 'Cat', emoji: '🐱', kind: 'Animal' },
    { word: 'Cow', emoji: '🐄', kind: 'Animal' },
    { word: 'Goat', emoji: '🐐', kind: 'Animal' },
    { word: 'Pig', emoji: '🐖', kind: 'Animal' },
    { word: 'Hen', emoji: '🐔', kind: 'Bird' },
    { word: 'Cock', emoji: '🐓', kind: 'Bird' },
    { word: 'Sparrow', emoji: '🐦', kind: 'Bird' },
  ];
  const [found, setFound] = useState<string[]>([]);

  const toggleFound = (w: string) => {
    void speakEnglishText(w);
    setFound((cur) => (cur.includes(w) ? cur : [...cur, w]));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-4">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          Help Box — Tap to Read & Tick ({found.length} / {helpBox.length})
        </p>
        <div className="flex flex-wrap gap-2">
          {helpBox.map((item) => {
            const done = found.includes(item.word);
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => toggleFound(item.word)}
                className={`inline-flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition ${
                  done
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#93C5FD]'
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.word}</span>
                {done && <CheckCircle2 className="h-4 w-4 text-[#15803D]" />}
              </button>
            );
          })}
        </div>
      </div>
      <FarmColourCanvas title="Colour Grandpa’s Farm (Thin, Medium, Thick Brushes & Eraser)" />
    </div>
  );
}

// 3. Session 3: This is vs These are Sentence Builder
function JagguAnimalsActivity() {
  const items = [
    { id: 'dog', label: '🐶 one dog (near the gate)', answer: 'This is', full: 'This is a dog.' },
    { id: 'cats', label: '🐱🐱 two cats (in the verandah)', answer: 'These are', full: 'These are cats.' },
    { id: 'cow', label: '🐄 one cow (eats grass)', answer: 'This is', full: 'This is a cow.' },
    { id: 'rat', label: '🐭 one small rat', answer: 'This is', full: 'This is a rat.' },
    { id: 'monkeys', label: '🐒🐒🐒 monkeys (in the trees)', answer: 'These are', full: 'These are monkeys.' },
    { id: 'snakes', label: '🐍🐍 a few snakes (in the field)', answer: 'These are', full: 'These are snakes.' },
  ];
  const [picks, setPicks] = useState<Record<string, string>>({});

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-[#5B6B85]">
        Pick <strong className="text-[#0B3C7D]">This is</strong> (for ONE) or{' '}
        <strong className="text-[#0B3C7D]">These are</strong> (for MANY)!
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => {
          const picked = picks[it.id];
          const ok = picked === it.answer;
          return (
            <div
              key={it.id}
              className={`rounded-2xl border-2 p-3.5 transition ${
                ok ? 'border-[#15803D] bg-[#E3F6E7]' : 'border-[#D9E6F5] bg-white'
              }`}
            >
              <p className="text-sm font-extrabold text-[#0B3C7D]">{it.label}</p>
              <div className="mt-2 flex gap-2">
                {['This is', 'These are'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setPicks((cur) => ({ ...cur, [it.id]: opt }));
                    }}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold ${
                      picked === opt
                        ? opt === it.answer
                          ? 'border-[#15803D] bg-[#15803D] text-white'
                          : 'border-[#DC2626] bg-[#FEE2E2] text-[#7A2410]'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0B3C7D]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {ok && (
                <p className="mt-2 text-xs font-extrabold text-[#14532D]">✅ {it.full}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 4. Session 4: Bird Colour Flashcards + 10 New Words Lab
function BirdsColourActivity() {
  const birds = [
    { name: 'Crow', emoji: '🐦‍⬛', fact: 'It is black in colour.', bg: 'bg-slate-100 border-slate-300' },
    { name: 'Pigeon', emoji: '🕊️', fact: 'It is grey in colour.', bg: 'bg-gray-50 border-gray-300' },
    { name: 'Sparrow', emoji: '🐦', fact: 'It is a small bird.', bg: 'bg-amber-50 border-amber-300' },
    { name: 'Parrot', emoji: '🦜', fact: 'It is green and has a red beak.', bg: 'bg-emerald-50 border-emerald-300' },
    { name: 'Peacock', emoji: '🦚', fact: 'It has many colours!', bg: 'bg-sky-50 border-sky-300' },
  ];
  const newWords = [
    'verandah', 'cow', 'rat', 'sparrow', 'crow',
    'pigeon', 'snake', 'fields', 'peacock', 'beak',
  ];
  const [heard, setHeard] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {birds.map((b) => (
          <button
            key={b.name}
            type="button"
            onClick={() => void speakEnglishText(`This is a ${b.name}. ${b.fact}`)}
            className={`rounded-2xl border-2 p-4 text-left transition hover:shadow-md ${b.bg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-4xl">{b.emoji}</span>
              <Volume2 className="h-4 w-4 text-[#1B5FB0]" />
            </div>
            <p className="mt-2 text-base font-extrabold text-[#0B3C7D]">{b.name}</p>
            <p className="text-xs font-bold text-[#334155]">{b.fact}</p>
          </button>
        ))}
      </div>
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-4">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          10 New Words — Tap to Listen ({heard.length}/10)
        </p>
        <div className="flex flex-wrap gap-2">
          {newWords.map((w) => {
            const ok = heard.includes(w);
            return (
              <button
                key={w}
                type="button"
                onClick={() => {
                  void speakEnglishText(w);
                  setHeard((cur) => (cur.includes(w) ? cur : [...cur, w]));
                }}
                className={`rounded-xl border-2 px-3 py-1.5 text-sm font-extrabold transition ${
                  ok
                    ? 'border-[#15803D] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#CBD5E1] bg-white text-[#0B3C7D]'
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// 5. Session 5: Domestic vs Wild + Final Sounds + Pair Talk
function WildFinalPairTalkActivity() {
  const sortItems = [
    { name: 'Cow', emoji: '🐄', bucket: 'domestic' },
    { name: 'Tiger', emoji: '🐅', bucket: 'wild' },
    { name: 'Dog', emoji: '🐶', bucket: 'domestic' },
    { name: 'Lion', emoji: '🦁', bucket: 'wild' },
    { name: 'Goat', emoji: '🐐', bucket: 'domestic' },
    { name: 'Elephant', emoji: '🐘', bucket: 'wild' },
  ];
  const [sorted, setSorted] = useState<Record<string, string>>({});

  const soundWords = [
    { word: 'rat', end: 't', opts: ['t', 'r', 'p'] },
    { word: 'cap', end: 'p', opts: ['c', 'p', 'm'] },
    { word: 'jam', end: 'm', opts: ['j', 'm', 'n'] },
    { word: 'pen', end: 'n', opts: ['p', 'l', 'n'] },
    { word: 'bell', end: 'l', opts: ['b', 'l', 't'] },
  ];
  const [soundPicks, setSoundPicks] = useState<Record<string, string>>({});

  const pairs = [
    { q: 'What is the colour of a parrot?', a: 'A parrot is green.' },
    { q: 'What is the colour of a crow?', a: 'A crow is black.' },
    { q: 'What is the colour of a rat?', a: 'A rat is grey.' },
    { q: 'What is the colour of a peacock?', a: 'Oh! It has many colours.' },
  ];

  return (
    <div className="space-y-4">
      {/* Domestic vs Wild */}
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          1. Domestic (Home/Farm) vs Wild (Jungle)
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {sortItems.map((it) => {
            const pick = sorted[it.name];
            const ok = pick === it.bucket;
            return (
              <div
                key={it.name}
                className={`rounded-xl border-2 p-2.5 text-center ${
                  ok ? 'border-[#15803D] bg-[#E3F6E7]' : 'border-[#D9E6F5] bg-[#F8FAFC]'
                }`}
              >
                <div className="text-2xl">{it.emoji}</div>
                <div className="text-sm font-extrabold text-[#0B3C7D]">{it.name}</div>
                <div className="mt-1.5 flex justify-center gap-1.5">
                  {(['domestic', 'wild'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => {
                        setSorted((cur) => ({ ...cur, [it.name]: b }));
                      }}
                      className={`rounded-lg px-2 py-1 text-[11px] font-extrabold capitalize ${
                        pick === b
                          ? b === it.bucket
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#DC2626] text-white'
                          : 'border border-[#CBD5E1] bg-white text-[#0B3C7D]'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Sounds */}
      <div className="rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-4 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          2. Tap the LAST Sound Letter (Page 81)
        </p>
        <div className="grid gap-2 sm:grid-cols-5">
          {soundWords.map((sw) => {
            const pick = soundPicks[sw.word];
            const ok = pick === sw.end;
            return (
              <div
                key={sw.word}
                className={`rounded-xl border-2 p-2.5 text-center ${
                  ok ? 'border-[#15803D] bg-[#E3F6E7]' : 'border-[#D9E6F5] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => void speakEnglishText(sw.word)}
                  className="text-sm font-extrabold text-[#0B3C7D] underline decoration-dotted"
                >
                  {sw.word}
                </button>
                <div className="mt-2 flex justify-center gap-1">
                  {sw.opts.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => {
                        setSoundPicks((cur) => ({ ...cur, [sw.word]: o }));
                      }}
                      className={`h-7 w-7 rounded-lg text-xs font-extrabold ${
                        pick === o
                          ? o === sw.end
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#DC2626] text-white'
                          : 'border border-[#CBD5E1] bg-slate-50 text-[#0B3C7D]'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pair Talk */}
      <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFFDF4] p-4 space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
          3. Talking in Pairs (Page 82) — Tap to Listen & Repeat!
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {pairs.map((p) => (
            <button
              key={p.q}
              type="button"
              onClick={() => void speakEnglishText(`${p.q} ${p.a}`)}
              className="rounded-xl border border-[#F5CF6A] bg-white p-3 text-left transition hover:bg-[#FEFCE8]"
            >
              <p className="text-xs font-extrabold text-[#1B5FB0]">Child 1: {p.q}</p>
              <p className="mt-0.5 text-sm font-extrabold text-[#0B3C7D]">Child 2: {p.a}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 6. Session 6: Spot the Elephants & Prepositions (in, on, behind)
function SpotElephantsActivity() {
  const spots = [
    { id: 'frame', label: 'Framed Picture on Wall', prep: 'in', sentence: 'There is an orange elephant IN the picture frame!' },
    { id: 'bag', label: 'Cloth Bag on Wall', prep: 'on', sentence: 'There is a colourful elephant ON the cloth bag!' },
    { id: 'window', label: 'Open Window', prep: 'behind', sentence: 'A big real elephant is looking in BEHIND the window!' },
    { id: 'pillows', label: 'Blue Pillows', prep: 'on', sentence: 'Small elephants are printed ON the blue pillows!' },
    { id: 'bedsheet', label: 'Yellow Bedsheet', prep: 'on', sentence: 'Many grey elephants are ON the yellow bedsheet!' },
    { id: 'pot', label: 'Red Flower Pot on Table', prep: 'on', sentence: 'The red flower pot ON the table is shaped like an elephant!' },
  ];
  const [found, setFound] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#D9E6F5] bg-[#EEF5FF] px-4 py-3">
        <p className="text-sm font-extrabold text-[#0B3C7D]">
          🐘 Tap every hiding place you spot in the Page 83 Fun Time picture!
        </p>
        <span className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1 text-xs font-extrabold text-[#FFC93C]">
          <Sparkles className="h-3.5 w-3.5" />
          {found.length} / {spots.length} Found
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {spots.map((s) => {
          const ok = found.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setFound((cur) => (cur.includes(s.id) ? cur : [...cur, s.id]));
              }}
              className={`rounded-2xl border-2 p-4 text-left transition ${
                ok
                  ? 'border-[#15803D] bg-[#E3F6E7]'
                  : 'border-[#D9E6F5] bg-white hover:border-[#93C5FD]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-[#FFC93C] px-2 py-0.5 text-[11px] font-extrabold uppercase text-[#0B3C7D]">
                  {s.prep}
                </span>
                {ok && <CheckCircle2 className="h-4 w-4 text-[#15803D]" />}
              </div>
              <p className="mt-2 text-sm font-extrabold text-[#0B3C7D]">{s.label}</p>
              <p className="mt-1 text-xs font-semibold text-[#334155]">
                {ok ? s.sentence : 'Tap after spotting it on page 83!'}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AFarmSceneActivities({ activityKind }: Props) {
  switch (activityKind) {
    case 'farm_sound_song':
      return <FarmSoundSongActivity />;
    case 'farm_colour_name':
      return <FarmColourNameActivity />;
    case 'jaggu_animals_reader':
      return <JagguAnimalsActivity />;
    case 'birds_colour_words':
      return <BirdsColourActivity />;
    case 'wild_final_pairtalk':
      return <WildFinalPairTalkActivity />;
    case 'spot_elephants_prepositions':
    default:
      return <SpotElephantsActivity />;
  }
}
