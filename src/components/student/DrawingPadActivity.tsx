import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Eraser, Palette, RotateCcw, Sparkles, Undo2 } from 'lucide-react';

export type GuideTemplateKind = 'hands' | 'face' | 'greeting_card' | 'rainbow' | 'apple' | 'free';

interface DrawingPadActivityProps {
  storageKey: string;
  prompt: string;
  guideTemplate?: GuideTemplateKind;
  initialValue?: string;
  onSave: (summary: string) => Promise<void> | void;
  saving?: boolean;
  isKannada?: boolean;
}

const CRAYON_COLORS = [
  { name: 'Blue', hex: '#0B3C7D' },
  { name: 'Red', hex: '#E4572E' },
  { name: 'Yellow', hex: '#F59E0B' },
  { name: 'Green', hex: '#2E9E4A' },
  { name: 'Sky', hex: '#0284C7' },
  { name: 'Purple', hex: '#7C3AED' },
  { name: 'Pink', hex: '#EC4899' },
  { name: 'Black', hex: '#1E293B' },
];

const BRUSH_SIZES = [
  { label: 'Thin', labelKn: 'ತೆಳು', size: 4 },
  { label: 'Medium', labelKn: 'ಮಧ್ಯಮ', size: 9 },
  { label: 'Thick', labelKn: 'ದಪ್ಪ', size: 16 },
];

function drawGuideTemplate(ctx: CanvasRenderingContext2D, width: number, height: number, template: GuideTemplateKind) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#CBD5E1';
  ctx.fillStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);

  const cx = width / 2;
  const cy = height / 2;

  if (template === 'hands') {
    // Two traceable hand outlines side-by-side
    const drawHand = (ox: number, flip: number) => {
      ctx.save();
      ctx.translate(ox, cy + 20);
      ctx.scale(flip, 1);
      ctx.beginPath();
      ctx.moveTo(-36, 65);
      ctx.lineTo(-38, 12);
      ctx.quadraticCurveTo(-48, -10, -34, -22);
      ctx.lineTo(-28, -5);
      ctx.lineTo(-26, -58);
      ctx.quadraticCurveTo(-18, -66, -12, -56);
      ctx.lineTo(-10, -12);
      ctx.lineTo(-4, -72);
      ctx.quadraticCurveTo(4, -80, 10, -70);
      ctx.lineTo(10, -12);
      ctx.lineTo(18, -64);
      ctx.quadraticCurveTo(26, -70, 30, -58);
      ctx.lineTo(26, -8);
      ctx.lineTo(38, -42);
      ctx.quadraticCurveTo(46, -46, 46, -34);
      ctx.lineTo(34, 18);
      ctx.quadraticCurveTo(32, 60, 16, 65);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };
    drawHand(cx - 105, 1);
    drawHand(cx + 105, -1);
  } else if (template === 'face') {
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 32, cy - 22, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 32, cy - 22, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx - 8, cy + 12);
    ctx.lineTo(cx + 8, cy + 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 18, 34, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (template === 'greeting_card') {
    ctx.strokeRect(48, 28, width - 96, height - 56);
    ctx.setLineDash([]);
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Thank You / Happy Day!', cx, 66);
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy + 25, 42, 0, Math.PI * 2);
    ctx.stroke();
  } else if (template === 'rainbow') {
    const radii = [125, 105, 85, 65, 45];
    radii.forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, height - 36, r, Math.PI, 0);
      ctx.stroke();
    });
  } else if (template === 'apple') {
    // Classic smooth plump apple outline (ready to trace & colour)
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#94A3B8';
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    // Top center dimple
    ctx.moveTo(cx, cy - 38);
    // Left lobe down to bottom dimple
    ctx.bezierCurveTo(cx - 28, cy - 68, cx - 98, cy - 42, cx - 90, cy + 26);
    ctx.bezierCurveTo(cx - 84, cy + 78, cx - 34, cy + 104, cx - 10, cy + 92);
    ctx.quadraticCurveTo(cx, cy + 86, cx + 10, cy + 92);
    // Right lobe back up to top center dimple
    ctx.bezierCurveTo(cx + 34, cy + 104, cx + 84, cy + 78, cx + 90, cy + 26);
    ctx.bezierCurveTo(cx + 98, cy - 42, cx + 28, cy - 68, cx, cy - 38);
    ctx.closePath();
    ctx.stroke();

    // Gently curved apple stem
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 36);
    ctx.quadraticCurveTo(cx - 4, cy - 68, cx + 12, cy - 86);
    ctx.lineWidth = 4;
    ctx.stroke();

    // Softly curved leaf with central vein
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(cx + 2, cy - 58);
    ctx.bezierCurveTo(cx + 16, cy - 92, cx + 58, cy - 96, cx + 70, cy - 64);
    ctx.bezierCurveTo(cx + 46, cy - 44, cx + 18, cy - 44, cx + 2, cy - 58);
    ctx.closePath();
    ctx.stroke();

    // Leaf vein
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 60);
    ctx.quadraticCurveTo(cx + 34, cy - 70, cx + 62, cy - 64);
    ctx.stroke();
  }
  ctx.restore();
}

export function DrawingPadActivity({
  storageKey,
  prompt,
  guideTemplate = 'free',
  initialValue,
  onSave,
  saving,
  isKannada = false,
}: DrawingPadActivityProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const historyRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [color, setColor] = useState(CRAYON_COLORS[0].hex);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [eraser, setEraser] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(Boolean(initialValue));
  const [savedNotice, setSavedNotice] = useState('');

  const fullKey = `c1_drawing_${storageKey}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const existing = window.localStorage.getItem(fullKey);
    if (existing) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
        setHasDrawn(true);
      };
      img.src = existing;
    } else {
      drawGuideTemplate(ctx, canvas.width, canvas.height, guideTemplate);
      historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    }
  }, [fullKey, guideTemplate]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getCoords(e);
    drawingRef.current = true;
    lastPosRef.current = pos;
    setHasDrawn(true);
    setSavedNotice('');

    ctx.beginPath();
    ctx.arc(pos.x, pos.y, (eraser ? 18 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = eraser ? '#FFFFFF' : color;
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = eraser ? '#FFFFFF' : color;
    ctx.lineWidth = eraser ? 18 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPosRef.current = pos;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPosRef.current = null;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      historyRef.current = [...historyRef.current.slice(-14), snap];
      try {
        window.localStorage.setItem(fullKey, canvas.toDataURL('image/png'));
      } catch {
        // Ignore storage quota errors cleanly
      }
    }
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyRef.current.length <= 1) return;
    const nextHistory = historyRef.current.slice(0, -1);
    historyRef.current = nextHistory;
    ctx.putImageData(nextHistory[nextHistory.length - 1], 0, 0);
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawGuideTemplate(ctx, canvas.width, canvas.height, guideTemplate);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    setHasDrawn(false);
    setSavedNotice('');
    try {
      window.localStorage.removeItem(fullKey);
    } catch {
      // Ignore
    }
  };

  const handleSaveDrawing = async () => {
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        window.localStorage.setItem(fullKey, canvas.toDataURL('image/png'));
      } catch {
        // Ignore
      }
    }
    setSavedNotice(isKannada ? 'ಚಿತ್ರವನ್ನು ಉಳಿಸಲಾಗಿದೆ! ⭐' : 'Beautiful artwork saved! ⭐');
    await onSave(
      isKannada
        ? `ಚಿತ್ರ ಪೂರ್ಣಗೊಂಡಿದೆ: ${prompt.slice(0, 60)}`
        : `Completed drawing: ${prompt.slice(0, 60)}`
    );
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
          <Palette className="h-4 w-4 text-[#E4572E]" />
          <span>{isKannada ? 'ಚಿತ್ರ ಬಿಡಿಸಿ ಮತ್ತು ಬಣ್ಣ ತುಂಬಿ' : 'Interactive Drawing & Colouring Pad'}</span>
        </div>
        {guideTemplate !== 'free' && (
          <span className="text-xs font-bold text-[#5B6B85]">
            {isKannada
              ? 'ಚುಕ್ಕೆ ಗೆರೆ ಮೇಲೆ ತಿದ್ದಿ ಬಣ್ಣ ತುಂಬಿ!'
              : 'Trace the dotted guide & colour with crayons!'}
          </span>
        )}
      </div>

      {/* Crayon & Brush Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-white p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {CRAYON_COLORS.map((c) => {
            const active = !eraser && color === c.hex;
            return (
              <button
                key={c.hex}
                type="button"
                aria-label={isKannada ? `ಬಣ್ಣ ${c.name}` : `Color ${c.name}`}
                onClick={() => {
                  setEraser(false);
                  setColor(c.hex);
                }}
                className={`h-8 w-8 rounded-full border-2 transition ${
                  active ? 'scale-110 border-[#0B3C7D] ring-2 ring-[#FFC93C]' : 'border-white shadow-sm'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
          <button
            type="button"
            onClick={() => setEraser((e) => !e)}
            className={`ml-1 inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-extrabold transition ${
              eraser
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            {isKannada ? 'ಅಳಿಸು' : 'Eraser'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {BRUSH_SIZES.map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => {
                setEraser(false);
                setBrushSize(b.size);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold ${
                !eraser && brushSize === b.size
                  ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D]'
                  : 'border-[#D9E6F5] bg-white text-[#5B6B85]'
              }`}
            >
              {isKannada ? b.labelKn : b.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
          >
            <Undo2 className="h-3.5 w-3.5" />
            {isKannada ? 'ಹಿಂದೆ' : 'Undo'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-white px-2.5 py-1 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isKannada ? 'ಮತ್ತೆ ಆರಂಭಿಸಿ' : 'Reset'}
          </button>
        </div>
      </div>

      {/* Drawing Surface */}
      <div className="overflow-hidden rounded-2xl border-2 border-[#D9E6F5] bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          width={560}
          height={290}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-[240px] w-full cursor-crosshair touch-none sm:h-[280px]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold text-[#14532D]">
          {savedNotice && (
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
              {savedNotice}
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={saving || !hasDrawn}
          onClick={() => void handleSaveDrawing()}
          className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#2E9E4A] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#25853d] disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4 text-[#FFC93C]" />
          {saving
            ? isKannada
              ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
              : 'Saving Drawing...'
            : isKannada
              ? 'ನನ್ನ ಚಿತ್ರ ಉಳಿಸಿ ⭐'
              : 'Save My Drawing ⭐'}
        </button>
      </div>
    </div>
  );
}
