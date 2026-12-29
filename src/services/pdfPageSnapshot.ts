import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { auth } from '../firebase/config';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Renders a specific page of a teacher's uploaded textbook PDF into a crisp JPEG data URL
 * so scenes can display the real textbook page illustration when standalone embedded images
 * were not present in the PDF stream.
 */
export async function captureTextbookPdfPageSnapshot(
  documentId: string,
  pageNumber: number
): Promise<string> {
  const user = auth?.currentUser;
  if (!user) {
    throw new Error('Teacher authentication is required to read textbook PDFs.');
  }
  const token = await user.getIdToken();
  const resp = await fetch(`/api/storage/pdf/${encodeURIComponent(documentId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!resp.ok) {
    throw new Error('Uploaded textbook PDF could not be fetched for page capture.');
  }
  const arrayBuf = await resp.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuf) });
  const pdf = await loadingTask.promise;

  try {
    const safePage = Math.max(1, Math.min(pdf.numPages, Math.round(pageNumber)));
    const page = await pdf.getPage(safePage);
    const baseViewport = page.getViewport({ scale: 1 });
    const targetWidth = 960;
    const scale = Math.max(0.9, Math.min(2.0, targetWidth / Math.max(300, baseViewport.width)));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas rendering context unavailable.');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport, canvas } as unknown as Parameters<
      typeof page.render
    >[0]).promise;

    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    await loadingTask.destroy().catch(() => undefined);
  }
}
