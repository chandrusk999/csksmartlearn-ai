import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Paintbrush,
  Palette,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Undo2,
  FileText,
} from 'lucide-react';
import type { ClassroomPackData } from '../../utils/classroomPackBuilder';
import {
  buildCompletedProjectPrintHtml,
  buildProjectPrintHtml,
  downloadPdfFromHtml,
  printHtmlViaIframe,
  type PrintHeaderMeta,
} from '../../utils/classroomPackPrintHtml';
import { PictureBadge } from './PictureVisuals';
import { VoiceTypingButton } from './VoiceTypingButton';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';

interface LessonProjectStudioProps {
  pack: ClassroomPackData;
  isKn: boolean;
  printMeta: PrintHeaderMeta;
  defaultStudentName?: string;
}

export interface CompletedProjectPayload {
  studentName: string;
  rollNo: string;
  section: string;
  dateStr: string;
  projectTitle: string;
  wordLabels: Array<{ label: string; meaning: string }>;
  studentNote: string;
  checkedStepIds: string[];
  selectedStars: number;
  drawingDataUrl?: string;
}

const CRAYONS = [
  '#0B3C7D',
  '#E63946',
  '#1D4ED8',
  '#F59E0B',
  '#9333EA',
  '#EC4899',
  '#0EA5E9',
  '#78350F',
  '#1F2937',
];

function readSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function LessonProjectStudio({
  pack,
  isKn,
  printMeta,
  defaultStudentName = '',
}: LessonProjectStudioProps) {
  const storageKey = `smartlearn_project_studio_v2_${pack.lessonId}`;
  const pr = pack.project;

  const [mode, setMode] = useState<'online' | 'offline'>('online');
  const [state, setState] = useState<CompletedProjectPayload>(() => {
    const today = new Date().toLocaleDateString('en-IN');
    const saved = readSaved<CompletedProjectPayload | null>(storageKey, null);
    if (saved) return saved;
    return {
      studentName: defaultStudentName,
      rollNo: '',
      section: '',
      dateStr: today,
      projectTitle: isKn ? pr.titleKn : pr.titleEn,
      wordLabels: Array.from({ length: pr.posterSlotCount || 3 }).map((_, i) => ({
        label: pr.stickerWords[i]?.labelEn || '',
        meaning: pr.stickerWords[i]?.labelKn || '',
      })),
      studentNote: '',
      checkedStepIds: [],
      selectedStars: 0,
      drawingDataUrl: '',
    };
  });

  useEffect(() => {
    const today = new Date().toLocaleDateString('en-IN');
    const saved = readSaved<CompletedProjectPayload | null>(storageKey, null);
    if (saved) {
      setState(saved);
    } else {
      setState({
        studentName: defaultStudentName,
        rollNo: '',
        section: '',
        dateStr: today,
        projectTitle: isKn ? pr.titleKn : pr.titleEn,
        wordLabels: Array.from({ length: pr.posterSlotCount || 3 }).map((_, i) => ({
          label: pr.stickerWords[i]?.labelEn || '',
          meaning: pr.stickerWords[i]?.labelKn || '',
        })),
        studentNote: '',
        checkedStepIds: [],
        selectedStars: 0,
        drawingDataUrl: '',
      });
    }
  }, [storageKey, pr.titleEn, pr.titleKn, pr.posterSlotCount, isKn, defaultStudentName]);

  const persist = (next: CompletedProjectPayload) => {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore quota exceeded on large canvases
    }
  };

  // Interactive Drawing Canvas State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const undoStackRef = useRef<string[]>([]);

  const [brushColor, setBrushColor] = useState('#0B3C7D');
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  // Hydrate canvas when opening online mode or switching lessons
  useEffect(() => {
    if (mode !== 'online') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (state.drawingDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = state.drawingDataUrl;
    }
  }, [mode, storageKey]);

  const snapshotCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    persist({ ...state, drawingDataUrl: dataUrl });
  };

  const pushUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    undoStackRef.current = [...undoStackRef.current.slice(-10), canvas.toDataURL('image/png')];
  };

  const getCanvasPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPt(e);

    if (selectedSticker) {
      pushUndo();
      ctx.save();
      ctx.font = '46px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedSticker, pt.x, pt.y);
      ctx.restore();
      snapshotCanvas();
      return;
    }

    pushUndo();
    drawingRef.current = true;
    lastPtRef.current = pt;
    canvas.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (isEraser ? brushSize * 2.4 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = isEraser ? '#FFFFFF' : brushColor;
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || selectedSticker) return;
    const canvas = canvasRef.current;
    const last = lastPtRef.current;
    if (!canvas || !last) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPt(e);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = isEraser ? '#FFFFFF' : brushColor;
    ctx.lineWidth = isEraser ? brushSize * 2.4 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    lastPtRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPtRef.current = null;
    snapshotCanvas();
  };

  const handleUndo = () => {
    const prev = undoStackRef.current.pop();
    const canvas = canvasRef.current;
    if (!prev || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      persist({ ...state, drawingDataUrl: prev });
    };
    img.src = prev;
  };

  const handleClearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    pushUndo();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    persist({ ...state, drawingDataUrl: canvas.toDataURL('image/png') });
  };

  const handleSaveToast = () => {
    if (mode === 'online' && canvasRef.current) {
      snapshotCanvas();
    } else {
      persist({ ...state });
    }
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const getCurrentDrawingUrl = (): string | undefined => {
    if (mode === 'online' && canvasRef.current) {
      return canvasRef.current.toDataURL('image/png');
    }
    return state.drawingDataUrl || undefined;
  };

  const handlePrintOnline = () => {
    const payload = { ...state, drawingDataUrl: getCurrentDrawingUrl() };
    printHtmlViaIframe(buildCompletedProjectPrintHtml(pack, payload, printMeta));
  };

  const handleDownloadOnline = async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      const payload = { ...state, drawingDataUrl: getCurrentDrawingUrl() };
      await downloadPdfFromHtml(
        `${pack.lessonId}-my-project-poster.pdf`,
        buildCompletedProjectPrintHtml(pack, payload, printMeta)
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const handleDownloadBlankPdf = async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      await downloadPdfFromHtml(
        `${pack.lessonId}-offline-project-sheet.pdf`,
        buildProjectPrintHtml(pack, printMeta)
      );
    } finally {
      setPdfBusy(false);
    }
  };

  const handleDownloadPng = () => {
    const url = getCurrentDrawingUrl();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pack.lessonId}-my-drawing.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="space-y-5">
      {/* Top Mode Switcher: Online Interactive Studio vs Offline Blank Printable Sheet */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-4 sm:p-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B3C7D] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
            <Palette className="h-3.5 w-3.5 text-[#FFC93C]" />
            {isKn ? 'ಪಾಠ ಆಧಾರಿತ ಯೋಜನಾ ಕಾರ್ಯ' : 'Lesson Project Work'}
          </span>
          <h3 className={`mt-1.5 text-xl font-extrabold text-[#0B3C7D] sm:text-2xl ${isKn ? 'student-kn' : 'sh-display'}`}>
            {isKn ? pr.titleKn : pr.titleEn}
          </h3>
          <p className="text-xs font-bold text-[#5B6B85]">
            {isKn ? pr.goalKn : pr.goalEn}
          </p>
        </div>

        <div className="inline-flex rounded-2xl border-2 border-[#B9D5F7] bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setMode('online')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              mode === 'online'
                ? 'bg-[#0B3C7D] text-white shadow-sm'
                : 'text-[#2B4A73] hover:bg-[#EEF5FF]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isKn ? 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಾಡಿ & Print' : 'Online Studio'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('offline')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              mode === 'offline'
                ? 'bg-[#0B3C7D] text-white shadow-sm'
                : 'text-[#2B4A73] hover:bg-[#EEF5FF]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{isKn ? 'ಆಫ್‌ಲೈನ್ ಖಾಲಿ ಹಾಳೆ' : 'Offline Blank Sheet'}</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* ONLINE INTERACTIVE PROJECT STUDIO (DRAW + STAMP + TYPE + PRINT!)    */}
      {/* =================================================================== */}
      {mode === 'online' ? (
        <div className="space-y-5 rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 shadow-sm sm:p-6">
          {/* Student Details Strip */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-extrabold text-[#0B3C7D]">
                {isKn ? 'ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು' : 'Student Name'}
              </label>
              <input
                type="text"
                value={state.studentName}
                onChange={(e) => persist({ ...state, studentName: e.target.value })}
                placeholder={isKn ? 'ನಿಮ್ಮ ಹೆಸರು ಬರೆಯಿರಿ' : 'Enter your name'}
                className="w-full rounded-xl border border-[#B9D5F7] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold text-[#0B3C7D]">
                {isKn ? 'ತರಗತಿ / ವಿಭಾಗ' : 'Class / Section'}
              </label>
              <input
                type="text"
                value={state.section}
                onChange={(e) => persist({ ...state, section: e.target.value })}
                placeholder={`${pack.classLabel} - A`}
                className="w-full rounded-xl border border-[#B9D5F7] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold text-[#0B3C7D]">
                {isKn ? 'ಕ್ರಮ ಸಂಖ್ಯೆ (Roll No)' : 'Roll No.'}
              </label>
              <input
                type="text"
                value={state.rollNo}
                onChange={(e) => persist({ ...state, rollNo: e.target.value })}
                placeholder="e.g. 12"
                className="w-full rounded-xl border border-[#B9D5F7] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-extrabold text-[#0B3C7D]">
                {isKn ? 'ದಿನಾಂಕ' : 'Date'}
              </label>
              <input
                type="text"
                value={state.dateStr}
                onChange={(e) => persist({ ...state, dateStr: e.target.value })}
                className="w-full rounded-xl border border-[#B9D5F7] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]"
              />
            </div>
          </div>

          {/* 1. Interactive Drawing & Sticker Stamp Canvas */}
          <div className="space-y-3 rounded-2xl border-2 border-dashed border-[#82B476] bg-[#F4F9FF] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-[#0B3C7D]">
                  {isKn
                    ? '1. ನಿಮ್ಮ ಯೋಜನೆಯ ಚಿತ್ರ ಬಿಡಿಸಿ, ಬಣ್ಣ ತುಂಬಿ & ಸ್ಟಿಕ್ಕರ್ ಒತ್ತಿ!'
                    : '1. Draw, Colour & Stamp Lesson Stickers on Your Poster!'}
                </p>
                <p className="text-xs font-semibold text-[#5B6B85]">
                  {isKn ? pr.drawingIdeaKn : pr.drawingIdeaEn}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF]"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>{isKn ? 'ಹಿಂದೆ' : 'Undo'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#E6B8B8] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#991B1B] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{isKn ? 'ಸ್ವಚ್ಛಗೊಳಿಸಿ' : 'Clear'}</span>
                </button>
              </div>
            </div>

            {/* Crayon Colours + Brush + Eraser + Lesson Stickers */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-2.5 border border-[#D9E6F5]">
              <button
                type="button"
                onClick={() => {
                  setIsEraser(false);
                  setSelectedSticker(null);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold ${
                  !isEraser && !selectedSticker
                    ? 'bg-[#0B3C7D] text-white'
                    : 'bg-[#F1F6F0] text-[#0B3C7D]'
                }`}
              >
                <Paintbrush className="h-3.5 w-3.5" />
                <span>{isKn ? 'ಬಣ್ಣ' : 'Draw'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEraser(true);
                  setSelectedSticker(null);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-extrabold ${
                  isEraser ? 'bg-[#0B3C7D] text-white' : 'bg-[#F1F6F0] text-[#0B3C7D]'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>{isKn ? 'ರಬ್ಬರ್' : 'Erase'}</span>
              </button>

              <div className="mx-1 h-5 w-px bg-[#D9E6F5]" />

              {CRAYONS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Colour ${hex}`}
                  onClick={() => {
                    setBrushColor(hex);
                    setIsEraser(false);
                    setSelectedSticker(null);
                  }}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    brushColor === hex && !isEraser && !selectedSticker
                      ? 'scale-115 border-[#0B3C7D] ring-2 ring-[#FFC93C]'
                      : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}

              <div className="mx-1 h-5 w-px bg-[#D9E6F5]" />

              {[
                { label: isKn ? 'ತೆಳು' : 'Thin', size: 3 },
                { label: isKn ? 'ಮಧ್ಯಮ' : 'Medium', size: 6 },
                { label: isKn ? 'ದಪ್ಪ' : 'Thick', size: 11 },
              ].map((b) => (
                <button
                  key={b.size}
                  type="button"
                  onClick={() => {
                    setBrushSize(b.size);
                    setIsEraser(false);
                    setSelectedSticker(null);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-extrabold cursor-pointer ${
                    !isEraser && !selectedSticker && brushSize === b.size
                      ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                      : 'border-[#D9E6F5] bg-white text-[#5B6B85]'
                  }`}
                >
                  <span
                    className="rounded-full bg-current"
                    style={{ width: Math.min(10, b.size + 2), height: Math.min(10, b.size + 2) }}
                  />
                  <span>{b.label}</span>
                </button>
              ))}
            </div>

            {/* Lesson Clipart Sticker Stamps */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold text-[#0B3C7D]">
                {isKn ? 'ಪಾಠದ ಸ್ಟಿಕ್ಕರ್ ಒತ್ತಿ:' : 'Tap a sticker & click canvas:'}
              </span>
              {pr.stickerWords.map((stk) => {
                const active = selectedSticker === stk.emoji;
                return (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => {
                      setSelectedSticker(active ? null : stk.emoji);
                      setIsEraser(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold transition ${
                      active
                        ? 'border-[#0B3C7D] bg-[#FFC93C] text-[#0B3C7D] shadow-sm'
                        : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <span className="text-base">{stk.emoji}</span>
                    <span>{isKn ? stk.labelKn || stk.labelEn : stk.labelEn}</span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-2xl border-2 border-[#B9D5F7] bg-white shadow-inner">
              <canvas
                ref={canvasRef}
                width={760}
                height={340}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className={`block h-64 w-full touch-none sm:h-80 ${
                  selectedSticker ? 'cursor-copy' : isEraser ? 'cursor-cell' : 'cursor-crosshair'
                }`}
              />
            </div>
          </div>

          {/* 2. Fill-In Lesson Word Label Cards */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold text-[#0B3C7D]">
              {isKn
                ? '2. ನಿಮ್ಮ ಪೋಸ್ಟರ್‌ನಲ್ಲಿ ಸೇರಿಸುವ ಹೊಸ ಪದಗಳು (English & ಕನ್ನಡ)'
                : '2. My Lesson Word Labels (English & Kannada)'}
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {state.wordLabels.map((slot, i) => (
                <div
                  key={i}
                  className="space-y-2 rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-3"
                >
                  <div className="flex items-center gap-2">
                    <PictureBadge
                      textHint={`${slot.label} ${slot.meaning}`}
                      size="sm"
                    />
                    <span className="text-xs font-extrabold text-[#0B3C7D]">
                      {isKn ? `ಪದ ${i + 1}` : `Word ${i + 1}`}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={slot.label}
                    onChange={(e) => {
                      const next = [...state.wordLabels];
                      next[i] = { ...next[i], label: e.target.value };
                      persist({ ...state, wordLabels: next });
                    }}
                    placeholder={isKn ? 'English word' : 'English word'}
                    className="w-full rounded-lg border border-[#B9D5F7] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1D2B45]"
                  />
                  <input
                    type="text"
                    value={slot.meaning}
                    onChange={(e) => {
                      const next = [...state.wordLabels];
                      next[i] = { ...next[i], meaning: e.target.value };
                      persist({ ...state, wordLabels: next });
                    }}
                    placeholder={isKn ? 'ಕನ್ನಡ ಪದ/ಅರ್ಥ' : 'ಕನ್ನಡ ಅರ್ಥ'}
                    className="student-kn w-full rounded-lg border border-[#B9D5F7] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1D2B45]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 3. My Project Sentence / Reflection + Voice Typing */}
          <div className="space-y-2 rounded-2xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-4">
            <label className="block text-sm font-extrabold text-[#0B3C7D]">
              3. {isKn ? pr.reflectionPromptKn : pr.reflectionPromptEn}
            </label>
            <textarea
              rows={2}
              value={state.studentNote}
              onChange={(e) => persist({ ...state, studentNote: e.target.value })}
              placeholder={
                isKn
                  ? 'ನಿಮ್ಮ ಸ್ವಂತ ವಾಕ್ಯವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬಳಸಿ...'
                  : 'Write or speak your own sentence about your project...'
              }
              className="w-full rounded-xl border border-[#B9D5F7] bg-white px-3.5 py-2.5 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
            />
            <VoiceTypingButton
              currentValue={state.studentNote}
              onChange={(nextVal) => persist({ ...state, studentNote: nextVal })}
              defaultLang={isKn ? 'kn-IN' : 'en-IN'}
              isKannada={isKn}
              compact
            />
          </div>

          {/* 4. 5-Step Checklist + Self Star Rubric */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-[#0B3C7D]">
                {isKn
                  ? `4. ಹಂತಗಳ ಪಟ್ಟಿ (${state.checkedStepIds.length}/${pr.steps.length})`
                  : `4. Project Checklist (${state.checkedStepIds.length}/${pr.steps.length})`}
              </h4>
              {pr.steps.map((step) => {
                const done = state.checkedStepIds.includes(step.id);
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      const nextIds = done
                        ? state.checkedStepIds.filter((id) => id !== step.id)
                        : [...state.checkedStepIds, step.id];
                      persist({ ...state, checkedStepIds: nextIds });
                    }}
                    className={`flex w-full items-start gap-2.5 rounded-xl border-2 p-2.5 text-left transition ${
                      done
                        ? 'border-[#2E9E4A] bg-[#EEF5FF]'
                        : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? 'text-[#2E9E4A]' : 'text-[#9BB595]'
                      }`}
                    />
                    <span className={`text-xs font-bold ${done ? 'text-[#0B3C7D] line-through' : 'text-[#1D2B45]'}`}>
                      {step.stepNumber}. {isKn ? step.titleKn : step.titleEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-[#0B3C7D]">
                {isKn ? '5. ನನ್ನ ಸ್ವಯಂ ಮೌಲ್ಯಮಾಪನ (Star Check)' : '5. Give Yourself Stars!'}
              </h4>
              <div className="space-y-2">
                {pr.rubric.map((r) => {
                  const active = state.selectedStars === r.stars;
                  return (
                    <button
                      key={r.stars}
                      type="button"
                      onClick={() => persist({ ...state, selectedStars: r.stars })}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left transition ${
                        active
                          ? 'border-[#FFC93C] bg-[#FFFBEB] shadow-xs'
                          : 'border-[#D9E6F5] bg-white hover:border-[#FFC93C]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-extrabold text-[#0B3C7D]">
                          {isKn ? r.labelKn : r.labelEn}
                        </p>
                        <p className="text-[11px] font-semibold text-[#5B6B85]">
                          {isKn ? r.tipKn : r.tipEn}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        {Array.from({ length: r.stars }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-4 w-4 fill-[#F59E0B] text-[#B45309]"
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Bar: Save / Print My Completed A4 Poster / Download PNG / Download HTML */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#E6EFE3] pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveToast}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {savedToast
                    ? isKn
                      ? 'ಉಳಿಸಲಾಗಿದೆ! ✓'
                      : 'Saved! ✓'
                    : isKn
                      ? 'ಉಳಿಸಿ'
                      : 'Save Work'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isKn ? 'ಚಿತ್ರ PNG' : 'Save Drawing PNG'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleClearCanvas()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#5B6B85]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isKn ? 'ಮರುಪ್ರಾರಂಭ' : 'Reset'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={pdfBusy}
                onClick={() => void handleDownloadOnline()}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#0B3C7D] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {pdfBusy
                    ? isKn
                      ? 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ…'
                      : 'Creating PDF…'
                    : isKn
                      ? 'ಪೋಸ್ಟರ್ PDF'
                      : 'Download Poster PDF'}
                </span>
              </button>
              <button
                type="button"
                onClick={handlePrintOnline}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#173c0f]"
              >
                <Printer className="h-4 w-4 text-[#FFC93C]" />
                <span>
                  {isKn ? 'ನನ್ನ ಪೂರ್ಣ ಪ್ರಾಜೆಕ್ಟ್ Print ಮಾಡಿ' : 'Print My Completed Project'}
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* OFFLINE BLANK PRINTABLE A4 PROJECT SHEET PREVIEW                  */
        /* ================================================================= */
        <div className="space-y-4 rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 shadow-sm sm:p-7">
          <SchoolDocumentHeader
            variant="paper"
            schoolName={printMeta.schoolName?.trim() || 'My School'}
            schoolAddress={printMeta.schoolAddress}
            subtitle={isKn ? 'ಯೋಜನಾ ಕಾರ್ಯ ಹಾಳೆ (ಆಫ್‌ಲೈನ್)' : 'Lesson Project Sheet (Offline)'}
            metaLine={`${pack.classLabel} · ${pack.subjectLabel} · ${pack.titleEn}${printMeta.preparedBy ? ` · Prepared by: ${printMeta.preparedBy}` : ''}`}
            logoSize={80}
          />

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#B9D5F7] bg-[#F4F9FF] p-3 text-xs font-extrabold text-[#0B3C7D] sm:grid-cols-3">
            <div>Student Name: ___________________</div>
            <div>Class / Sec: _______________</div>
            <div>Date: _______________</div>
          </div>

          <div className="rounded-2xl border-l-4 border-[#0B3C7D] bg-[#EEF5FF] px-4 py-3">
            <h5 className="text-base font-extrabold text-[#0B3C7D]">{isKn ? pr.titleKn : pr.titleEn}</h5>
            <p className="text-xs font-bold text-[#2B4A73]">{isKn ? pr.goalKn : pr.goalEn}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5">
              <p className="text-xs font-extrabold uppercase text-[#0B3C7D]">
                {isKn ? 'ಬೇಕಾಗುವ ಸಾಮಗ್ರಿಗಳು' : 'Materials Needed'}
              </p>
              <ul className="mt-2 list-disc pl-4 text-xs font-bold text-[#1D2B45]">
                {(isKn ? pr.materialsKn : pr.materialsEn).map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-[#D9E6F5] bg-white p-3.5 sm:col-span-2">
              <p className="text-xs font-extrabold uppercase text-[#0B3C7D]">
                {isKn ? 'ಹಂತಗಳು (✓ ಗುರುತು ಹಾಕಿ)' : 'Steps (Tick ✓ when done)'}
              </p>
              <div className="mt-2 space-y-1.5 text-xs font-bold text-[#1D2B45]">
                {pr.steps.map((s) => (
                  <div key={s.id} className="flex items-start gap-2">
                    <span className="mt-0.5 inline-block h-3.5 w-3.5 shrink-0 rounded border-2 border-[#0B3C7D]" />
                    <span>
                      <strong>{s.stepNumber}. {isKn ? s.titleKn : s.titleEn}:</strong>{' '}
                      {isKn ? s.instructionKn : s.instructionEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid h-44 place-items-center rounded-2xl border-2 border-dashed border-[#0B3C7D] bg-[#F4F9FF] text-xs font-extrabold text-[#5E7C57]">
            {isKn ? 'ಇಲ್ಲಿ ನಿಮ್ಮ ಯೋಜನೆಯ ಚಿತ್ರ ಬಿಡಿಸಿ & ಬಣ್ಣ ತುಂಬಿ' : 'Draw, paste, or colour your project picture inside this box!'}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: pr.posterSlotCount || 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-[#B9D5F7] bg-white p-2.5 text-center text-xs font-bold text-[#5B6B85]">
                <div>{isKn ? `ಪದ ${i + 1}` : `Word ${i + 1}`}</div>
                <div className="mt-4 border-b border-dashed border-[#6E8B67]" />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5">
            <p className="text-xs font-extrabold text-[#0B3C7D]">
              {isKn ? pr.reflectionPromptKn : pr.reflectionPromptEn}
            </p>
            <div className="h-6 border-b border-dashed border-[#6E8B67]" />
            <div className="h-6 border-b border-dashed border-[#6E8B67]" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              disabled={pdfBusy}
              onClick={() => void handleDownloadBlankPdf()}
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#0B3C7D] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>
                {pdfBusy
                  ? isKn
                    ? 'PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ…'
                    : 'Creating PDF…'
                  : isKn
                    ? 'ಖಾಲಿ ಹಾಳೆ PDF'
                    : 'Download Blank PDF'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => printHtmlViaIframe(buildProjectPrintHtml(pack, printMeta))}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#173c0f]"
            >
              <Printer className="h-4 w-4 text-[#FFC93C]" />
              <span>{isKn ? 'ಆಫ್‌ಲೈನ್ ಖಾಲಿ ಹಾಳೆ Print ಮಾಡಿ' : 'Print Blank Sheet (A4)'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
