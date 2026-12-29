import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  PenTool,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  compressSignatureImageToDataUrl,
  DEFAULT_HEADMASTER_TITLE,
  getSchoolBranding,
  saveSchoolBranding,
  type SchoolBranding,
} from '../../services/schoolBrandingService';

interface HeadmasterSettingsModalProps {
  open: boolean;
  onClose: () => void;
  schoolId?: string;
  schoolName?: string;
  teacherUid: string;
  isKn?: boolean;
  onSaved?: (branding: SchoolBranding) => void;
}

export function HeadmasterSettingsModal({
  open,
  onClose,
  schoolId,
  schoolName: initialSchoolName,
  teacherUid,
  isKn = false,
  onSaved,
}: HeadmasterSettingsModalProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [schoolName, setSchoolName] = useState(initialSchoolName || '');
  const [schoolAddress, setSchoolAddress] = useState('');
  const [headmasterName, setHeadmasterName] = useState('');
  const [headmasterTitle, setHeadmasterTitle] = useState(DEFAULT_HEADMASTER_TITLE);
  const [signatureDataUrl, setSignatureDataUrl] = useState('');
  const [sigMode, setSigMode] = useState<'upload' | 'draw'>('upload');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true);
    setNotice(null);
    setError(null);
    getSchoolBranding(schoolId, initialSchoolName)
      .then((b) => {
        if (!alive) return;
        setSchoolName(b.schoolName || initialSchoolName || '');
        setSchoolAddress(b.schoolAddress || '');
        setHeadmasterName(b.headmasterName || '');
        setHeadmasterTitle(b.headmasterTitle || DEFAULT_HEADMASTER_TITLE);
        setSignatureDataUrl(b.headmasterSignatureDataUrl || '');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [open, schoolId, initialSchoolName]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const compressed = await compressSignatureImageToDataUrl(file);
      setSignatureDataUrl(compressed);
      setNotice(
        isKn ? 'ಸಹಿ ಚಿತ್ರ ಸಿದ್ಧವಾಗಿದೆ. ಕೆಳಗೆ ಉಳಿಸಿ.' : 'Signature uploaded & cleaned. Click Save.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process signature image.');
    }
    e.target.value = '';
  };

  const getCanvasPoint = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
      y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    canvas.setPointerCapture(ev.pointerId);
    const { x, y } = getCanvasPoint(ev);
    ctx.strokeStyle = '#0A2E5C';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(ev);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      setSignatureDataUrl(canvas.toDataURL('image/png'));
    }
  };

  const clearPad = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setSignatureDataUrl('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim()) {
      setError('Please enter your School Name.');
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await saveSchoolBranding(
        {
          schoolId,
          schoolName: schoolName.trim(),
          schoolAddress: schoolAddress.trim(),
          headmasterName: headmasterName.trim(),
          headmasterTitle: headmasterTitle.trim() || DEFAULT_HEADMASTER_TITLE,
          headmasterSignatureDataUrl: signatureDataUrl,
        },
        teacherUid
      );
      onSaved?.(saved);
      setNotice(
        isKn
          ? 'ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಹೆಸರು ಮತ್ತು ಸಹಿ ಉಳಿಸಲಾಗಿದೆ!'
          : 'Headmaster name & signature saved for all certificates!'
      );
      window.setTimeout(() => onClose(), 650);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save Headmaster settings.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 print:hidden">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-[#0B1F3A]">
              {isKn
                ? 'ಶಾಲೆ ಮತ್ತು ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಹೆಸರು & ಸಹಿ'
                : 'School & Headmaster Signature Setup'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isKn
                ? 'ಇಲ್ಲಿ ಸೇರಿಸಿದ ಹೆಸರು ಮತ್ತು ಸಹಿ ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳ ಪ್ರಮಾಣಪತ್ರದಲ್ಲಿ (Certificate) ಬರುತ್ತದೆ.'
                : 'Appears automatically on every student achievement certificate.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs font-semibold text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading school settings…
          </div>
        ) : (
          <div className="space-y-4">
            {notice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isKn ? 'ಶಾಲೆಯ ಹೆಸರು *' : 'School Name *'}
              </label>
              <input
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g. Government Higher Primary School, Dehalli"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {isKn ? 'ಶಾಲೆಯ ವಿಳಾಸ' : 'School Address (Shown under School Name)'}
              </label>
              <input
                type="text"
                maxLength={300}
                value={schoolAddress}
                onChange={(e) => setSchoolAddress(e.target.value)}
                placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isKn ? 'ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಹೆಸರು' : 'Headmaster Name'}
                </label>
                <input
                  type="text"
                  value={headmasterName}
                  onChange={(e) => setHeadmasterName(e.target.value)}
                  placeholder="e.g. Sri Ramesh Kulkarni"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {isKn ? 'ಪದನಾಮ' : 'Designation / Title'}
                </label>
                <input
                  type="text"
                  value={headmasterTitle}
                  onChange={(e) => setHeadmasterTitle(e.target.value)}
                  placeholder="Headmaster"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
            </div>

            {/* Signature Mode Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700">
                  {isKn ? 'ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಸಹಿ (Signature)' : 'Headmaster Signature'}
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSigMode('upload')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      sigMode === 'upload'
                        ? 'bg-[#0B3C7D] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Upload className="h-3 w-3" /> Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('draw')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      sigMode === 'draw'
                        ? 'bg-[#0B3C7D] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600'
                    }`}
                  >
                    <PenTool className="h-3 w-3" /> Draw
                  </button>
                </div>
              </div>

              {sigMode === 'upload' ? (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-[#0B3C7D]">
                  <Upload className="h-6 w-6 text-[#0B3C7D]" />
                  <span className="mt-1.5 text-xs font-bold text-[#0B1F3A]">
                    {isKn
                      ? 'ಸಹಿ ಫೋಟೋ / PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'
                      : 'Click to upload signature image (PNG / JPG)'}
                  </span>
                  <span className="mt-0.5 text-[10px] text-slate-500">
                    White background is removed automatically for a clean look.
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="space-y-1.5">
                  <canvas
                    ref={canvasRef}
                    width={460}
                    height={140}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={handlePointerUp}
                    className="w-full touch-none rounded-xl border-2 border-dashed border-[#0B3C7D]/40 bg-white cursor-crosshair"
                  />
                  <p className="text-[10px] text-slate-500">
                    Sign smoothly above using mouse, stylus, or finger.
                  </p>
                </div>
              )}

              {signatureDataUrl && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={signatureDataUrl}
                      alt="Headmaster signature preview"
                      className="h-12 max-w-[200px] object-contain"
                    />
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Ready on certificate
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={clearPad}
                    className="inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {isKn ? 'ರದ್ದುಮಾಡಿ' : 'Cancel'}
          </button>
          <button
            type="submit"
            disabled={saving || loading}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>{saving ? 'Saving…' : isKn ? 'ಉಳಿಸಿ' : 'Save Headmaster Info'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
