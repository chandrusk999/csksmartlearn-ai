import React, { useCallback, useEffect, useRef } from 'react';
import { Eraser, Hand, PenTool, Trash2, Undo2 } from 'lucide-react';

export interface TracingPoint {
  x: number; // normalized 0..1 relative to PDF page width
  y: number; // normalized 0..1 relative to PDF page height
}

export interface TracingStroke {
  points: TracingPoint[];
  color: string;
  /** Stroke width normalized relative to canvas width (e.g. 0.0075) */
  widthRatio: number;
  eraser?: boolean;
}

export const TRACING_COLORS: Array<{ label: string; value: string }> = [
  { label: 'Red', value: '#DC2626' },
  { label: 'Navy', value: '#0B3C7D' },
  { label: 'Blue', value: '#2563EB' },
  { label: 'Green', value: '#16A34A' },
  { label: 'Orange', value: '#EA580C' },
  { label: 'Purple', value: '#9333EA' },
  { label: 'Black', value: '#111827' },
];

export const TRACING_BRUSH_SIZES: Array<{ label: string; widthRatio: number; dotClass: string }> = [
  { label: 'Thin', widthRatio: 0.0045, dotClass: 'h-1.5 w-1.5' },
  { label: 'Med', widthRatio: 0.008, dotClass: 'h-2.5 w-2.5' },
  { label: 'Thick', widthRatio: 0.013, dotClass: 'h-3.5 w-3.5' },
];

/**
 * Returns true when a Big Book textbook PDF slide is meant for writing, tracing,
 * drawing, or colouring so the interactive brush toolbar opens ready to use.
 */
export function isWritingTracingSlide(
  slideTitle?: string,
  sceneTitle?: string,
  slideWord?: string
): boolean {
  const hay = `${slideTitle || ''} ${sceneTitle || ''} ${slideWord || ''}`.toLowerCase();
  return /\b(write|writing|trace|tracing|let us write|alphabet writing|draw|colour|color|flag)\b/.test(
    hay
  );
}

interface BigBookTracingToolbarProps {
  mode: 'draw' | 'scroll';
  onModeChange: (mode: 'draw' | 'scroll') => void;
  color: string;
  onColorChange: (color: string) => void;
  widthRatio: number;
  onWidthChange: (widthRatio: number) => void;
  eraser: boolean;
  onEraserToggle: () => void;
  canUndo: boolean;
  onUndo: () => void;
  canClear: boolean;
  onClear: () => void;
}

export function BigBookTracingToolbar({
  mode,
  onModeChange,
  color,
  onColorChange,
  widthRatio,
  onWidthChange,
  eraser,
  onEraserToggle,
  canUndo,
  onUndo,
  canClear,
  onClear,
}: BigBookTracingToolbarProps) {
  return (
    <div className="space-y-1.5 rounded-2xl border border-[#B9D5F7] bg-white px-2.5 py-2 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="inline-flex rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('draw')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
              mode === 'draw'
                ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-xs'
                : 'text-[#0B3C7D] hover:bg-white'
            }`}
            title="Draw or trace letters directly on the page"
          >
            <PenTool className="h-3 w-3" />
            <span>Write</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange('scroll')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
              mode === 'scroll'
                ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-xs'
                : 'text-[#0B3C7D] hover:bg-white'
            }`}
            title="Scroll the textbook page up or down"
          >
            <Hand className="h-3 w-3" />
            <span>Scroll</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onModeChange('draw');
              onEraserToggle();
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold transition cursor-pointer ${
              eraser && mode === 'draw'
                ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D]'
            }`}
            title="Erase ink strokes"
          >
            <Eraser className="h-3 w-3" />
            <span className="hidden sm:inline">Erase</span>
          </button>
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-35 cursor-pointer"
            title="Undo last stroke"
            aria-label="Undo last stroke"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canClear}
            onClick={onClear}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-35 cursor-pointer"
            title="Clear all strokes on this page"
            aria-label="Clear all strokes on this page"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Brush colors">
          {TRACING_COLORS.map((swatch) => {
            const active = !eraser && color === swatch.value;
            return (
              <button
                key={swatch.value}
                type="button"
                onClick={() => {
                  onColorChange(swatch.value);
                  if (eraser) onEraserToggle();
                  onModeChange('draw');
                }}
                aria-label={`${swatch.label} brush`}
                title={`${swatch.label} brush`}
                className={`h-6 w-6 rounded-full border-2 transition cursor-pointer ${
                  active
                    ? 'scale-110 border-[#0B3C7D] ring-2 ring-[#FFC93C]'
                    : 'border-white shadow-xs hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.value }}
              />
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg bg-[#F4F9FF] p-0.5" role="group" aria-label="Brush size">
          {TRACING_BRUSH_SIZES.map((sz) => {
            const active = Math.abs(widthRatio - sz.widthRatio) < 0.001;
            return (
              <button
                key={sz.label}
                type="button"
                onClick={() => {
                  onWidthChange(sz.widthRatio);
                  onModeChange('draw');
                }}
                title={`${sz.label} brush`}
                aria-label={`${sz.label} brush`}
                className={`flex h-6 w-6 items-center justify-center rounded-md transition cursor-pointer ${
                  active ? 'bg-white shadow-xs ring-1 ring-[#0B3C7D]' : 'hover:bg-white/70'
                }`}
              >
                <span
                  className={`rounded-full ${sz.dotClass}`}
                  style={{ backgroundColor: eraser ? '#64748B' : color }}
                />
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-[10px] font-bold text-[#1B5FB0]">
        {mode === 'draw'
          ? eraser
            ? 'Eraser active — rub over ink to remove it. Switch to Scroll to move down the page.'
            : 'Trace or write directly over the letters on the page! Switch to Scroll to move down.'
          : 'Scroll mode active — slide down to see more letters, then tap Write to trace.'}
      </p>
    </div>
  );
}

interface BigBookTracingCanvasProps {
  strokes: TracingStroke[];
  onStrokesChange: (next: TracingStroke[]) => void;
  active: boolean;
  color: string;
  widthRatio: number;
  eraser: boolean;
}

/**
 * Transparent HTML5 canvas overlay sized directly over the rendered PDF textbook page.
 * All stroke points are stored normalized (0..1) so ink stays aligned with every letter
 * when scrolling or switching between the inline Big Book pane and Fullscreen view.
 */
export function BigBookTracingCanvas({
  strokes,
  onStrokesChange,
  active,
  color,
  widthRatio,
  eraser,
}: BigBookTracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentStrokeRef = useRef<TracingStroke | null>(null);
  const drawingRef = useRef(false);

  const drawSingleStroke = useCallback(
    (ctx: CanvasRenderingContext2D, stroke: TracingStroke, w: number, h: number) => {
      if (stroke.points.length === 0) return;
      const lineWidth = Math.max(2, stroke.widthRatio * w * (stroke.eraser ? 2.4 : 1));
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = lineWidth;
      if (stroke.eraser) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.fillStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
      }

      if (stroke.points.length === 1) {
        const pt = stroke.points[0];
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x * w, stroke.points[0].y * h);
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const midX = ((stroke.points[i].x + stroke.points[i + 1].x) / 2) * w;
        const midY = ((stroke.points[i].y + stroke.points[i + 1].y) / 2) * h;
        ctx.quadraticCurveTo(
          stroke.points[i].x * w,
          stroke.points[i].y * h,
          midX,
          midY
        );
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x * w, last.y * h);
      ctx.stroke();
      ctx.restore();
    },
    []
  );

  const redraw = useCallback(
    (extraStroke?: TracingStroke | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      for (const st of strokes) {
        drawSingleStroke(ctx, st, rect.width, rect.height);
      }
      if (extraStroke) {
        drawSingleStroke(ctx, extraStroke, rect.width, rect.height);
      }
    },
    [strokes, drawSingleStroke]
  );

  useEffect(() => {
    redraw(currentStrokeRef.current);
  }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => redraw(currentStrokeRef.current));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [redraw]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): TracingPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    e.stopPropagation();
    const pt = getNormalizedPoint(e);
    if (!pt) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
    drawingRef.current = true;
    const nextStroke: TracingStroke = {
      points: [pt],
      color,
      widthRatio,
      eraser,
    };
    currentStrokeRef.current = nextStroke;
    redraw(nextStroke);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !currentStrokeRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    const pt = getNormalizedPoint(e);
    if (!pt) return;
    const pts = currentStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 0.0015) return;
    pts.push(pt);
    redraw(currentStrokeRef.current);
  };

  const finishStroke = (e?: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (e) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    const finished = currentStrokeRef.current;
    currentStrokeRef.current = null;
    if (finished && finished.points.length > 0) {
      onStrokesChange([...strokes, finished]);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      onPointerLeave={finishStroke}
      className={`absolute inset-0 z-10 h-full w-full ${
        active
          ? eraser
            ? 'pointer-events-auto cursor-cell touch-none'
            : 'pointer-events-auto cursor-crosshair touch-none'
          : 'pointer-events-none'
      }`}
      aria-label="Interactive textbook writing overlay"
    />
  );
}
