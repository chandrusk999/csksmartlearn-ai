import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  fetchOriginalPdfBytes,
  isPdfBinaryMissingError,
} from '../../services/documentStorage';
import type { DocumentRecord } from '../../types/models';

if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

interface PdfCanvasViewerProps {
  documentRecord: DocumentRecord;
  currentPage: number;
  onPageChange: (page: number) => void;
  reloadKey?: number;
  onReattachFile?: (file: File) => void;
  reattaching?: boolean;
}

export function PdfCanvasViewer({
  documentRecord,
  currentPage,
  onPageChange,
  reloadKey = 0,
  onReattachFile,
  reattaching = false,
}: PdfCanvasViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reattachInputRef = useRef<HTMLInputElement | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const rawBytesRef = useRef<ArrayBuffer | null>(null);

  const [numPages, setNumPages] = useState<number>(documentRecord.totalPages || 0);
  const [scale, setScale] = useState<number>(1.1);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(true);
  const [renderingPage, setRenderingPage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [missingBinary, setMissingBinary] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setLoadingPdf(true);
    setError(null);
    setMissingBinary(false);

    fetchOriginalPdfBytes(documentRecord)
      .then(async (bytes) => {
        if (!active) return;
        rawBytesRef.current = bytes;
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(bytes.slice(0)),
          useSystemFonts: true,
        });
        loadingTaskRef.current = loadingTask;
        const pdf = await loadingTask.promise;
        if (!active) {
          await loadingTask.destroy().catch(() => undefined);
          return;
        }
        pdfDocRef.current = pdf;
        setNumPages(pdf.numPages);
        setLoadingPdf(false);
      })
      .catch((err) => {
        if (!active) return;
        if (isPdfBinaryMissingError(err)) {
          setMissingBinary(true);
          setError(
            'The temporary server copy of this PDF was cleared during a server restart. All extracted text is safely stored in Firestore.'
          );
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load the original PDF file.'
          );
        }
        setLoadingPdf(false);
      });

    return () => {
      active = false;
      pdfDocRef.current = null;
      if (loadingTaskRef.current) {
        void loadingTaskRef.current.destroy().catch(() => undefined);
        loadingTaskRef.current = null;
      }
    };
  }, [
    documentRecord.id,
    documentRecord.storagePath,
    documentRecord.storageBackend,
    reloadKey,
  ]);

  useEffect(() => {
    let cancelled = false;
    const pdf = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!pdf || !canvas || loadingPdf) return;

    const clampedPage = Math.max(1, Math.min(pdf.numPages, currentPage));
    setRenderingPage(true);

    pdf
      .getPage(clampedPage)
      .then(async (page) => {
        if (cancelled) return;
        const viewport = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        await page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        }).promise;
        page.cleanup();
      })
      .catch(() => {
        if (!cancelled) {
          setError(`Failed to render PDF page ${clampedPage}.`);
        }
      })
      .finally(() => {
        if (!cancelled) setRenderingPage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, scale, loadingPdf, numPages]);

  const handleDownloadPdf = () => {
    if (!rawBytesRef.current) return;
    const blob = new Blob([rawBytesRef.current], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = documentRecord.originalFileName || `${documentRecord.title}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1 || loadingPdf}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] tabular-nums">
            <span>Page</span>
            <input
              type="number"
              min={1}
              max={Math.max(1, numPages)}
              value={currentPage}
              onChange={(e) => {
                const n = Number(e.target.value);
                if (!Number.isNaN(n) && n >= 1 && n <= numPages) {
                  onPageChange(n);
                }
              }}
              aria-label="Current PDF page"
              className="w-14 px-2 py-1 text-center rounded-lg border border-slate-300 bg-white font-mono text-xs"
            />
            <span className="text-slate-500">of {numPages || '—'}</span>
          </div>

          <button
            type="button"
            disabled={currentPage >= numPages || loadingPdf}
            onClick={() => onPageChange(Math.min(numPages, currentPage + 1))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={scale <= 0.6}
            onClick={() => setScale((s) => Math.max(0.6, Number((s - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-semibold text-slate-700 w-11 text-center tabular-nums">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            disabled={scale >= 2.2}
            onClick={() => setScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            aria-label="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            type="button"
            disabled={!rawBytesRef.current}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0B1F3A] hover:border-blue-400 hover:text-blue-700 transition-colors cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Original PDF</span>
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="bg-slate-100/90 min-h-[480px] max-h-[760px] overflow-auto p-4 flex items-start justify-center relative">
        {loadingPdf ? (
          <div className="py-24 flex flex-col items-center gap-3 text-slate-600">
            <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            <p className="text-xs font-medium">Loading unmodified original PDF...</p>
          </div>
        ) : error ? (
          <div className="py-16 max-w-md text-center space-y-3">
            <AlertCircle
              className={`w-8 h-8 mx-auto ${
                missingBinary ? 'text-amber-600' : 'text-red-600'
              }`}
            />
            <p className="text-sm font-semibold text-[#0B1F3A]">
              {missingBinary
                ? 'Original PDF Needs Re-Attachment'
                : 'PDF Preview Unavailable'}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{error}</p>
            {missingBinary && onReattachFile && (
              <div className="pt-1">
                <input
                  ref={reattachInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    if (picked) onReattachFile(picked);
                  }}
                />
                <button
                  type="button"
                  disabled={reattaching}
                  onClick={() => reattachInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {reattaching
                      ? 'Re-attaching PDF...'
                      : `Re-attach ${documentRecord.originalFileName || 'Original PDF'}`}
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="relative">
            <canvas
              ref={canvasRef}
              className="bg-white shadow-sm border border-slate-200 rounded-sm block"
            />
            {renderingPage && (
              <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
