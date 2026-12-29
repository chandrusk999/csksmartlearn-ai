import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AlertCircle, Loader2 } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { resolvePublicAssetUrl } from '../../services/firebasePublicStorage';

if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

const pdfDocCache = new Map<string, Promise<pdfjsLib.PDFDocumentProxy>>();

function loadCachedPdf(rawPdfUrl: string): Promise<pdfjsLib.PDFDocumentProxy> {
  const pdfUrl = resolvePublicAssetUrl(rawPdfUrl);
  let existing = pdfDocCache.get(pdfUrl);
  if (!existing) {
    existing = pdfjsLib
      .getDocument({
        url: pdfUrl,
        useSystemFonts: true,
        // Stream only the exact page bytes via HTTP 206 instead of downloading full 50MB PDFs upfront
        disableAutoFetch: true,
        disableStream: false,
        rangeChunkSize: 65536,
      })
      .promise.catch((err) => {
        pdfDocCache.delete(pdfUrl);
        throw err;
      });
    pdfDocCache.set(pdfUrl, existing);
  }
  return existing;
}

export interface PdfCropRect {
  x: number; // 0..1 fraction from left
  y: number; // 0..1 fraction from top
  w: number; // 0..1 width fraction
  h: number; // 0..1 height fraction
}

interface PdfPagePreviewProps {
  pdfUrl: string;
  pageNumber: number;
  alt: string;
  maxWidth?: number;
  crop?: PdfCropRect;
  className?: string;
  fallbackImageUrl?: string;
  overlay?: React.ReactNode;
}

export function PdfPagePreview({
  pdfUrl,
  pageNumber,
  alt,
  maxWidth = 720,
  crop,
  className = '',
  fallbackImageUrl,
  overlay,
}: PdfPagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cropX = crop?.x ?? 0;
  const cropY = crop?.y ?? 0;
  const cropW = crop?.w ?? 1;
  const cropH = crop?.h ?? 1;
  const hasCrop = Boolean(crop && (cropX > 0 || cropY > 0 || cropW < 1 || cropH < 1));

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    loadCachedPdf(pdfUrl)
      .then(async (pdf) => {
        if (cancelled) return;
        const clamped = Math.max(1, Math.min(pdf.numPages, Math.round(pageNumber || 1)));
        const page = await pdf.getPage(clamped);
        if (cancelled) {
          page.cleanup();
          return;
        }
        const baseViewport = page.getViewport({ scale: 1 });
        // Render at higher scale when cropping a small region so the cropped picture stays super crisp
        const effectiveMaxWidth = hasCrop
          ? Math.min(1800, maxWidth / Math.max(0.12, cropW))
          : maxWidth;
        const targetScale = Math.max(
          0.6,
          Math.min(3.0, effectiveMaxWidth / Math.max(1, baseViewport.width))
        );
        const viewport = page.getViewport({ scale: targetScale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const canvas = canvasRef.current;
        if (!canvas) {
          page.cleanup();
          return;
        }

        if (hasCrop) {
          const offscreen = document.createElement('canvas');
          offscreen.width = Math.floor(viewport.width * dpr);
          offscreen.height = Math.floor(viewport.height * dpr);
          const offCtx = offscreen.getContext('2d');
          if (!offCtx) {
            page.cleanup();
            return;
          }
          offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          await page.render({
            canvas: offscreen,
            canvasContext: offCtx,
            viewport,
          }).promise;
          page.cleanup();
          if (cancelled) return;

          const sx = Math.max(0, Math.floor(offscreen.width * cropX));
          const sy = Math.max(0, Math.floor(offscreen.height * cropY));
          const sw = Math.max(1, Math.min(offscreen.width - sx, Math.floor(offscreen.width * cropW)));
          const sh = Math.max(1, Math.min(offscreen.height - sy, Math.floor(offscreen.height * cropH)));

          canvas.width = sw;
          canvas.height = sh;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, sw, sh);
          ctx.drawImage(offscreen, sx, sy, sw, sh, 0, 0, sw, sh);
          offscreen.width = 0;
          offscreen.height = 0;
          if (!cancelled) setLoading(false);
          return;
        }

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          page.cleanup();
          return;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        await page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        }).promise;
        page.cleanup();
        if (!cancelled) setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to display this textbook page.');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pdfUrl, pageNumber, maxWidth, hasCrop, cropX, cropY, cropW, cropH]);

  if (error && fallbackImageUrl) {
    return (
      <div className={`relative flex items-center justify-center bg-white ${className}`}>
        <SafeImage
          src={fallbackImageUrl}
          alt={alt}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-white ${className}`}
      aria-label={alt}
    >
      <div className="relative inline-block w-full max-w-full">
        <canvas
          ref={canvasRef}
          className={`block h-auto w-full object-contain ${loading || error ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
        />
        {!loading && !error && overlay}
      </div>
      {loading && !error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#F7FBFF] text-[#0B3C7D]">
          {fallbackImageUrl ? (
            <SafeImage
              src={fallbackImageUrl}
              alt={alt}
              className="h-full w-full object-contain opacity-90"
            />
          ) : (
            <>
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="text-xs font-bold">Loading Textbook Page {pageNumber}...</span>
            </>
          )}
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#FFF8F6] p-4 text-center text-[#7A2410]">
          <AlertCircle className="h-6 w-6" />
          <span className="text-xs font-bold">{error}</span>
        </div>
      )}
    </div>
  );
}
