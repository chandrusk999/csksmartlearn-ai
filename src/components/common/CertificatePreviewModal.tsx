import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  buildCertificateWhatsAppUrl,
  downloadCertificatePdf,
  downloadCertificatePng,
  hasValidWhatsAppNumber,
  renderCertificateToCanvas,
  shareCertificateToWhatsApp,
  type CertificateData,
} from '../../utils/certificateGenerator';

interface CertificatePreviewModalProps {
  certificate: CertificateData | null;
  onClose: () => void;
  isKn?: boolean;
}

export function CertificatePreviewModal({
  certificate,
  onClose,
  isKn = false,
}: CertificatePreviewModalProps) {
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [busy, setBusy] = useState<'pdf' | 'png' | 'wa' | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [waFallbackUrl, setWaFallbackUrl] = useState<string>('');

  useEffect(() => {
    if (!certificate) {
      setPreviewDataUrl('');
      setStatusNote(null);
      setWaFallbackUrl('');
      return;
    }
    let alive = true;
    setRendering(true);
    setStatusNote(null);
    setWaFallbackUrl('');
    renderCertificateToCanvas(certificate)
      .then((canvas) => {
        if (!alive) return;
        setPreviewDataUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        if (!alive) return;
        setStatusNote('Could not preview certificate frame.');
      })
      .finally(() => {
        if (alive) setRendering(false);
      });
    return () => {
      alive = false;
    };
  }, [certificate]);

  if (!certificate) return null;

  const handleDownloadPdf = async () => {
    setBusy('pdf');
    try {
      await downloadCertificatePdf(certificate);
      setStatusNote(
        isKn ? 'PDF ಪ್ರಮಾಣಪತ್ರ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.' : 'PDF certificate downloaded.'
      );
    } finally {
      setBusy(null);
    }
  };

  const handleDownloadPng = async () => {
    setBusy('png');
    try {
      await downloadCertificatePng(certificate);
      setStatusNote(
        isKn ? 'PNG ಚಿತ್ರ ಪ್ರಮಾಣಪತ್ರ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.' : 'PNG image certificate downloaded.'
      );
    } finally {
      setBusy(null);
    }
  };

  const handleWhatsAppShare = async () => {
    setBusy('wa');
    setStatusNote(null);
    try {
      const res = await shareCertificateToWhatsApp(certificate);
      if (res.mode === 'native_share') {
        setStatusNote(
          isKn ? 'WhatsApp ಗೆ PDF ಹಂಚಿಕೊಳ್ಳಲಾಗಿದೆ!' : 'Shared certificate PDF via device share menu!'
        );
      } else {
        setWaFallbackUrl(res.waUrl);
        setStatusNote(
          isKn
            ? 'PDF ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ! ಕೆಳಗಿನ WhatsApp ಬಟನ್ ಒತ್ತಿ ಸಂದೇಶ ತೆರೆಯಿರಿ ಮತ್ತು ಆ PDF ಅನ್ನು attach ಮಾಡಿ ಕಳುಹಿಸಿ.'
            : 'PDF downloaded! Click "Open WhatsApp Chat" below and attach the downloaded PDF to send.'
        );
      }
    } finally {
      setBusy(null);
    }
  };

  const hasWa = hasValidWhatsAppNumber(certificate.whatsappNumber);
  const directWaUrl = hasWa ? waFallbackUrl || buildCertificateWhatsAppUrl(certificate) : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate font-display text-base font-extrabold text-[#0B1F3A] sm:text-lg">
              {certificate.studentName} — {certificate.lessonTitle}
            </h3>
            <p className="truncate text-xs font-semibold text-slate-500">
              {certificate.schoolName} · {certificate.className} · {certificate.subjectName} · {certificate.metrics.gradeLabel}
              {hasWa ? ` · WhatsApp: ${certificate.whatsappNumber}` : ' · No WhatsApp number'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            aria-label="Close certificate preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Rendered Certificate Canvas Preview */}
        <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
          {rendering ? (
            <div className="flex flex-col items-center gap-2 py-16 text-xs font-bold text-slate-600">
              <Loader2 className="h-8 w-8 animate-spin text-[#0B3C7D]" />
              <span>
                {isKn
                  ? 'ಪ್ರಮಾಣಪತ್ರವನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ…'
                  : 'Preparing professional certificate…'}
              </span>
            </div>
          ) : previewDataUrl ? (
            <img
              src={previewDataUrl}
              alt={`Achievement Certificate for ${certificate.studentName}`}
              className="w-full max-w-4xl rounded-xl border border-slate-300 shadow-lg"
            />
          ) : (
            <p className="py-12 text-xs font-semibold text-slate-500">
              Certificate preview unavailable.
            </p>
          )}
        </div>

        {/* Actions Footer */}
        <div className="space-y-2.5 border-t border-slate-200 bg-white px-5 py-3.5">
          {statusNote && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {statusNote}
              </span>
              {waFallbackUrl && (
                <a
                  href={waFallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open WhatsApp Chat
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={busy !== null || rendering}
              onClick={() => void handleDownloadPdf()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-60"
            >
              {busy === 'pdf' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>{isKn ? 'PDF ಡೌನ್‌ಲೋಡ್' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              disabled={busy !== null || rendering}
              onClick={() => void handleDownloadPng()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-blue-100 disabled:opacity-60"
            >
              {busy === 'png' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImageIcon className="h-4 w-4" />
              )}
              <span>{isKn ? 'Image (PNG) ಡೌನ್‌ಲೋಡ್' : 'Download Image (PNG)'}</span>
            </button>

            {hasWa ? (
              <>
                <button
                  type="button"
                  disabled={busy !== null || rendering}
                  onClick={() => void handleWhatsAppShare()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  {busy === 'wa' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageCircle className="h-4 w-4" />
                  )}
                  <span>
                    {isKn ? 'WhatsApp ಗೆ ಹಂಚಿಕೊಳ್ಳಿ (PDF)' : 'Share on WhatsApp (PDF)'}
                  </span>
                </button>

                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{isKn ? 'WhatsApp ಚಾಟ್ ತೆರೆಯಿರಿ' : 'Open WhatsApp'}</span>
                </a>
              </>
            ) : (
              <span className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
                <MessageCircle className="h-3.5 w-3.5" />
                <span>
                  {isKn
                    ? 'WhatsApp ಸಂಖ್ಯೆ ಸೇರಿಸಲಾಗಿಲ್ಲ — ಕಳುಹಿಸುವಂತಿಲ್ಲ'
                    : 'No WhatsApp number registered for this student'}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
