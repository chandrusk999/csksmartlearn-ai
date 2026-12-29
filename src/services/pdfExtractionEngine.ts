import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type {
  DetectedScript,
  DocumentProcessingStatus,
  DocumentRecord,
  ExtractedTextBlock,
  OcrStatus,
  PageType,
  PdfContentType,
  StorageBackend,
  TextBlockType,
} from '../types/models';
import { auth } from '../firebase/config';
import { sanitizeId } from './database';
import {
  addDocumentReviewLog,
  createProcessingJob,
  listDocumentPages,
  listProcessingJobsByDocument,
  updateDocumentProcessingFields,
  updateProcessingJob,
  upsertDocumentPage,
  upsertExtractedImage,
} from './documentDatabase';
import {
  fetchExternalOcrStatus,
  fetchOriginalPdfBytes,
  requestExternalOcrForPage,
  uploadExtractedImagesBatch,
} from './documentStorage';

// Configure bundled local PDF.js worker (no external CDN dependency)
if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
}

export const PDF_MAX_SIZE_BYTES = 200 * 1024 * 1024; // 200 MB
export const DEFAULT_BATCH_SIZE = 6;

export interface PdfValidationResult {
  valid: boolean;
  error?: string;
}

export async function validatePdfFile(file: File): Promise<PdfValidationResult> {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith('.pdf') && file.type !== 'application/pdf') {
    return {
      valid: false,
      error: `"${file.name}" is not a PDF file. Only .pdf documents are accepted.`,
    };
  }
  if (file.size === 0) {
    return { valid: false, error: `"${file.name}" is empty (0 bytes).` };
  }
  if (file.size > PDF_MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" exceeds the 200 MB upload limit.`,
    };
  }

  try {
    const headerSlice = await file.slice(0, 8).arrayBuffer();
    const bytes = new Uint8Array(headerSlice);
    const isPdfHeader =
      bytes.length >= 5 &&
      bytes[0] === 0x25 && // %
      bytes[1] === 0x50 && // P
      bytes[2] === 0x44 && // D
      bytes[3] === 0x46 && // F
      bytes[4] === 0x2d; // -
    if (!isPdfHeader) {
      return {
        valid: false,
        error: `"${file.name}" does not have a valid PDF file header (%PDF-).`,
      };
    }
  } catch {
    return { valid: false, error: `Could not read "${file.name}" for validation.` };
  }

  return { valid: true };
}

// =============================================================================
// PAGE-WISE STRUCTURED TEXT ANALYSIS (English + Kannada + Reading Order)
// =============================================================================

export interface RawPdfTextItem {
  str: string;
  x: number;
  y: number;
  height: number;
  width: number;
}

export interface PageTextAnalysis {
  rawText: string;
  blocks: ExtractedTextBlock[];
  characterCount: number;
  wordCount: number;
  detectedScript: DetectedScript;
  tablesCount: number;
  questionsCount: number;
}

export function detectScript(text: string): DetectedScript {
  const hasKannada = /[\u0C80-\u0CFF]/.test(text);
  const hasLatin = /[A-Za-z]/.test(text);
  if (hasKannada && hasLatin) return 'bilingual';
  if (hasKannada) return 'kannada';
  if (hasLatin) return 'english';
  return 'none';
}

interface TextLine {
  y: number;
  maxHeight: number;
  text: string;
  columnGaps: number;
}

export function analyzePageTextItems(
  documentId: string,
  pageNumber: number,
  items: RawPdfTextItem[]
): PageTextAnalysis {
  const nonEmpty = items
    .map((it) => ({
      ...it,
      str: it.str.replace(/\s+/g, ' '),
    }))
    .filter((it) => it.str.trim().length > 0);

  if (nonEmpty.length === 0) {
    return {
      rawText: '',
      blocks: [],
      characterCount: 0,
      wordCount: 0,
      detectedScript: 'none',
      tablesCount: 0,
      questionsCount: 0,
    };
  }

  // Sort in reading order: top-to-bottom (descending PDF y), then left-to-right (ascending x)
  const sorted = [...nonEmpty].sort((a, b) => {
    const tol = Math.max(3, Math.min(a.height, b.height) * 0.45);
    if (Math.abs(a.y - b.y) > tol) {
      return b.y - a.y;
    }
    return a.x - b.x;
  });

  // Group into lines
  const lines: TextLine[] = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    const yTol = Math.max(4, item.height * 0.55);
    if (last && Math.abs(last.y - item.y) <= yTol) {
      last.text = `${last.text} ${item.str.trim()}`.replace(/\s+/g, ' ').trim();
      last.maxHeight = Math.max(last.maxHeight, item.height);
    } else {
      lines.push({
        y: item.y,
        maxHeight: item.height || 11,
        text: item.str.trim(),
        columnGaps: 0,
      });
    }
  }

  // Re-evaluate multi-column gaps per grouped line for table detection
  const lineBuckets: RawPdfTextItem[][] = [];
  for (const item of sorted) {
    const bucket = lineBuckets[lineBuckets.length - 1];
    const yTol = Math.max(4, item.height * 0.55);
    if (bucket && Math.abs(bucket[0].y - item.y) <= yTol) {
      bucket.push(item);
    } else {
      lineBuckets.push([item]);
    }
  }
  lineBuckets.forEach((bucket, idx) => {
    if (!lines[idx]) return;
    bucket.sort((a, b) => a.x - b.x);
    let bigGaps = 0;
    for (let i = 1; i < bucket.length; i++) {
      const prevEnd = bucket[i - 1].x + (bucket[i - 1].width || 0);
      const gap = bucket[i].x - prevEnd;
      if (gap > 28) bigGaps++;
    }
    lines[idx].columnGaps = bigGaps;
  });

  // Compute median line height to identify headings & subheadings
  const heights = lines.map((l) => l.maxHeight).sort((a, b) => a - b);
  const medianHeight = heights[Math.floor(heights.length / 2)] || 11;

  const blocks: ExtractedTextBlock[] = [];
  let tablesCount = 0;
  let questionsCount = 0;
  let paragraphBuf: string[] = [];
  let tableBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length === 0) return;
    const text = paragraphBuf.join(' ').trim();
    if (text) {
      blocks.push({
        blockId: sanitizeId(`${documentId}_p${pageNumber}_b${blocks.length + 1}`),
        documentId,
        pageNumber,
        type: 'paragraph',
        text: text.slice(0, 3900),
        order: blocks.length + 1,
      });
    }
    paragraphBuf = [];
  };

  const flushTable = () => {
    if (tableBuf.length === 0) return;
    tablesCount++;
    blocks.push({
      blockId: sanitizeId(`${documentId}_p${pageNumber}_b${blocks.length + 1}`),
      documentId,
      pageNumber,
      type: 'table',
      text: tableBuf.join('\n').slice(0, 3900),
      order: blocks.length + 1,
    });
    tableBuf = [];
  };

  const questionPattern =
    /(\?$|^(Q\.?\s*\d+|Question\s*\d+|Exercise|Exercises|Activity|Fill in the blanks|Match the following|Answer the following|Choose the correct|ಪ್ರಶ್ನೆ|ಅಭ್ಯಾಸ|ಉತ್ತರಿಸಿ))/i;
  const numberedListPattern =
    /^(\d+[\.\)]|\([a-z0-9]+\)|[a-z][\.\)]|[•\-–]|[\u0CE6-\u0CEF]+[\.\)])\s+/i;

  for (const line of lines) {
    const txt = line.text.trim();
    if (!txt) continue;

    // Multi-column table row detection
    if (line.columnGaps >= 2) {
      flushParagraph();
      tableBuf.push(txt);
      continue;
    } else if (tableBuf.length > 0) {
      flushTable();
    }

    let blockType: TextBlockType | null = null;

    if (line.maxHeight >= medianHeight * 1.38 && txt.length <= 160) {
      blockType = 'heading';
    } else if (line.maxHeight >= medianHeight * 1.18 && txt.length <= 180) {
      blockType = 'subheading';
    } else if (questionPattern.test(txt)) {
      blockType = 'question';
      questionsCount++;
    } else if (numberedListPattern.test(txt)) {
      blockType = 'numbered_list';
    }

    if (blockType) {
      flushParagraph();
      blocks.push({
        blockId: sanitizeId(`${documentId}_p${pageNumber}_b${blocks.length + 1}`),
        documentId,
        pageNumber,
        type: blockType,
        text: txt.slice(0, 3900),
        order: blocks.length + 1,
      });
    } else {
      paragraphBuf.push(txt);
      if (paragraphBuf.join(' ').length > 520 || /[.!?।]$/.test(txt)) {
        flushParagraph();
      }
    }
  }

  flushTable();
  flushParagraph();

  const rawText = lines
    .map((l) => l.text)
    .join('\n')
    .slice(0, 40000);
  const trimmedChars = rawText.replace(/\s+/g, '');
  const words = rawText
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    rawText,
    blocks: blocks.slice(0, 120),
    characterCount: trimmedChars.length,
    wordCount: words.length,
    detectedScript: detectScript(rawText),
    tablesCount,
    questionsCount,
  };
}

// =============================================================================
// REAL EMBEDDED IMAGE EXTRACTION FROM PDF PAGES (NO AI SUBSTITUTION)
// =============================================================================

export interface ExtractedRawPageImage {
  imageIndex: number;
  width: number;
  height: number;
  format: 'png' | 'jpeg';
  blob: Blob;
  coverageRatio: number;
}

interface PdfImageObjectLike {
  width: number;
  height: number;
  data?: Uint8ClampedArray | Uint8Array;
  kind?: number; // 1 = GRAYSCALE_1BPP, 2 = RGB_24BPP, 3 = RGBA_32BPP
  bitmap?: ImageBitmap;
}

function resolvePdfObjAsync(
  store: { has: (name: string) => boolean; get: (name: string, cb?: (obj: unknown) => void) => unknown },
  name: string,
  timeoutMs = 1800
): Promise<unknown | null> {
  return new Promise((resolve) => {
    let done = false;
    const timer = window.setTimeout(() => {
      if (!done) {
        done = true;
        resolve(null);
      }
    }, timeoutMs);

    try {
      if (store.has(name)) {
        const direct = store.get(name);
        if (direct) {
          done = true;
          window.clearTimeout(timer);
          resolve(direct);
          return;
        }
      }
      store.get(name, (obj: unknown) => {
        if (!done) {
          done = true;
          window.clearTimeout(timer);
          resolve(obj ?? null);
        }
      });
    } catch {
      if (!done) {
        done = true;
        window.clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

const MAX_EXTRACTED_IMAGE_DIM = 1400; // Crisp textbook diagrams while cutting upload weight 10-15x
const MAX_IMAGES_PER_PAGE = 24;

async function pdfImageObjectToBlob(
  imgObj: PdfImageObjectLike
): Promise<{ blob: Blob; format: 'png' | 'jpeg'; width: number; height: number } | null> {
  if (typeof document === 'undefined') return null;
  const { width, height } = imgObj;
  if (!width || !height || width < 64 || height < 64 || width * height < 6400) {
    return null; // Filter out 1px spacers, decorative bullets, and tiny masks
  }
  const aspect = width / height;
  if (aspect > 10 || aspect < 0.1) {
    return null; // Filter out thin horizontal/vertical PDF scan-strip slices
  }

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = width;
  srcCanvas.height = height;
  const srcCtx = srcCanvas.getContext('2d');
  if (!srcCtx) {
    srcCanvas.width = 0;
    srcCanvas.height = 0;
    return null;
  }

  let outCanvas: HTMLCanvasElement = srcCanvas;
  try {
    if (imgObj.bitmap) {
      srcCtx.drawImage(imgObj.bitmap, 0, 0, width, height);
    } else if (imgObj.data) {
      const imageData = srcCtx.createImageData(width, height);
      const dest = imageData.data;
      const src = imgObj.data;
      const pixelCount = width * height;

      if (src.length === pixelCount * 4) {
        // RGBA_32BPP
        dest.set(src);
      } else if (src.length === pixelCount * 3) {
        // RGB_24BPP
        for (let s = 0, d = 0; s < src.length; s += 3, d += 4) {
          dest[d] = src[s];
          dest[d + 1] = src[s + 1];
          dest[d + 2] = src[s + 2];
          dest[d + 3] = 255;
        }
      } else if (src.length === pixelCount) {
        // 8-bit grayscale
        for (let s = 0, d = 0; s < src.length; s++, d += 4) {
          const v = src[s];
          dest[d] = v;
          dest[d + 1] = v;
          dest[d + 2] = v;
          dest[d + 3] = 255;
        }
      } else if (imgObj.kind === 1) {
        // 1-bit monochrome mask
        let destIdx = 0;
        for (let i = 0; i < src.length && destIdx < dest.length; i++) {
          const byte = src[i];
          for (let bit = 7; bit >= 0 && destIdx < dest.length; bit--) {
            const val = (byte >> bit) & 1 ? 255 : 0;
            dest[destIdx++] = val;
            dest[destIdx++] = val;
            dest[destIdx++] = val;
            dest[destIdx++] = 255;
          }
        }
      } else {
        return null;
      }

      srcCtx.putImageData(imageData, 0, 0);
    } else {
      return null;
    }

    // Use compact crisp JPEG for illustrations/photos (> 120x120) so 93 MB textbooks upload 15x faster
    const useJpeg = width > 120 || height > 120;
    const maxSide = Math.max(width, height);
    const scale = maxSide > MAX_EXTRACTED_IMAGE_DIM ? MAX_EXTRACTED_IMAGE_DIM / maxSide : 1;
    const outW = Math.max(1, Math.round(width * scale));
    const outH = Math.max(1, Math.round(height * scale));

    if (scale < 1 || useJpeg) {
      outCanvas = document.createElement('canvas');
      outCanvas.width = outW;
      outCanvas.height = outH;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) return null;
      if (useJpeg) {
        outCtx.fillStyle = '#FFFFFF';
        outCtx.fillRect(0, 0, outW, outH);
      }
      outCtx.drawImage(srcCanvas, 0, 0, outW, outH);
    }

    const mime = useJpeg ? 'image/jpeg' : 'image/png';
    const quality = useJpeg ? 0.82 : undefined;

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob((b) => resolve(b), mime, quality)
    );
    if (!blob) return null;

    return {
      blob,
      format: useJpeg ? 'jpeg' : 'png',
      width: outW,
      height: outH,
    };
  } finally {
    srcCanvas.width = 0;
    srcCanvas.height = 0;
    if (outCanvas !== srcCanvas) {
      outCanvas.width = 0;
      outCanvas.height = 0;
    }
  }
}

async function extractEmbeddedImagesFromPage(
  page: pdfjsLib.PDFPageProxy
): Promise<{ images: ExtractedRawPageImage[]; detectedRasterOpsCount: number }> {
  if (typeof document === 'undefined') {
    return { images: [], detectedRasterOpsCount: 0 };
  }

  const viewport = page.getViewport({ scale: 1 });
  const pageArea = Math.max(1, viewport.width * viewport.height);

  // Inspect operator list FIRST so pure-text pages skip expensive offscreen canvas rendering
  const opList = await page.getOperatorList();
  const OPS = pdfjsLib.OPS;
  const xObjectNames: string[] = [];
  const inlineObjects: PdfImageObjectLike[] = [];
  const seenNames = new Set<string>();

  for (let i = 0; i < opList.fnArray.length; i++) {
    const fn = opList.fnArray[i];
    const args = opList.argsArray[i];
    if (
      fn === OPS.paintImageXObject ||
      fn === OPS.paintImageXObjectRepeat
    ) {
      const imgName = typeof args?.[0] === 'string' ? args[0] : null;
      if (imgName && !seenNames.has(imgName)) {
        seenNames.add(imgName);
        xObjectNames.push(imgName);
      }
    } else if (fn === OPS.paintInlineImageXObject) {
      const inlineObj = args?.[0] as PdfImageObjectLike | undefined;
      if (inlineObj && inlineObj.width && inlineObj.height) {
        inlineObjects.push(inlineObj);
      }
    }
  }

  const detectedRasterOpsCount = xObjectNames.length + inlineObjects.length;
  if (detectedRasterOpsCount === 0) {
    return { images: [], detectedRasterOpsCount: 0 };
  }

  // Trigger a very fast 0.25x offscreen render only when XObject images need decoding
  if (xObjectNames.length > 0) {
    const renderCanvas = document.createElement('canvas');
    renderCanvas.width = Math.max(1, Math.round(viewport.width * 0.25));
    renderCanvas.height = Math.max(1, Math.round(viewport.height * 0.25));
    const renderCtx = renderCanvas.getContext('2d');
    if (renderCtx) {
      try {
        const renderViewport = page.getViewport({ scale: 0.25 });
        await page.render({
          canvas: renderCanvas,
          canvasContext: renderCtx,
          viewport: renderViewport,
        }).promise;
      } catch {
        // Proceed even if preview render had a warning
      } finally {
        renderCanvas.width = 0;
        renderCanvas.height = 0;
      }
    }
  }

  // Resolve all candidate image objects and keep the largest meaningful illustrations (cap at 24/page)
  const candidates: PdfImageObjectLike[] = [...inlineObjects];
  for (const imgName of xObjectNames) {
    const isGlobal = imgName.startsWith('g_');
    const store = isGlobal ? page.commonObjs : page.objs;
    const rawObj = (await resolvePdfObjAsync(
      store as unknown as {
        has: (n: string) => boolean;
        get: (n: string, cb?: (o: unknown) => void) => unknown;
      },
      imgName,
      1200
    )) as PdfImageObjectLike | null;
    if (rawObj && rawObj.width && rawObj.height) {
      candidates.push(rawObj);
    }
  }

  const filteredCandidates = candidates
    .filter((obj) => {
      if (obj.width < 64 || obj.height < 64 || obj.width * obj.height < 6400) {
        return false;
      }
      const aspect = obj.width / obj.height;
      return aspect <= 10 && aspect >= 0.1;
    })
    .sort((a, b) => b.width * b.height - a.width * a.height)
    .slice(0, MAX_IMAGES_PER_PAGE);

  const extracted: ExtractedRawPageImage[] = [];
  for (const cand of filteredCandidates) {
    const encoded = await pdfImageObjectToBlob(cand);
    if (!encoded) continue;
    extracted.push({
      imageIndex: extracted.length + 1,
      width: encoded.width,
      height: encoded.height,
      format: encoded.format,
      blob: encoded.blob,
      coverageRatio: Math.min(1, (cand.width * cand.height) / pageArea),
    });
  }

  return { images: extracted, detectedRasterOpsCount };
}

function buildStructuredBlocksFromOcrText(
  documentId: string,
  pageNumber: number,
  ocrText: string
): { blocks: ExtractedTextBlock[]; questionsCount: number } {
  const lines = ocrText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { blocks: [], questionsCount: 0 };
  }

  const questionPattern =
    /(\?$|^(Q\.?\s*\d+|Question\s*\d+|Exercise|Exercises|Activity|Fill in the blanks|Match the following|Answer the following|Choose the correct|ಪ್ರಶ್ನೆ|ಅಭ್ಯಾಸ|ಉತ್ತರಿಸಿ))/i;
  const numberedListPattern =
    /^(\d+[\.\)]|\([a-z0-9]+\)|[a-z][\.\)]|[•\-–]|[\u0CE6-\u0CEF]+[\.\)])\s+/i;

  const blocks: ExtractedTextBlock[] = [];
  let questionsCount = 0;
  let paragraphBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length === 0) return;
    const text = paragraphBuf.join(' ').trim();
    if (text) {
      blocks.push({
        blockId: sanitizeId(`${documentId}_p${pageNumber}_ocr_b${blocks.length + 1}`),
        documentId,
        pageNumber,
        type: 'paragraph',
        text: text.slice(0, 3900),
        order: blocks.length + 1,
      });
    }
    paragraphBuf = [];
  };

  lines.forEach((txt, idx) => {
    let blockType: TextBlockType | null = null;
    if (idx === 0 && txt.length <= 120 && !numberedListPattern.test(txt)) {
      blockType = 'heading';
    } else if (questionPattern.test(txt)) {
      blockType = 'question';
      questionsCount++;
    } else if (numberedListPattern.test(txt)) {
      blockType = 'numbered_list';
    }

    if (blockType) {
      flushParagraph();
      blocks.push({
        blockId: sanitizeId(`${documentId}_p${pageNumber}_ocr_b${blocks.length + 1}`),
        documentId,
        pageNumber,
        type: blockType,
        text: txt.slice(0, 3900),
        order: blocks.length + 1,
      });
    } else {
      paragraphBuf.push(txt);
      if (paragraphBuf.join(' ').length > 480 || /[.!?।]$/.test(txt)) {
        flushParagraph();
      }
    }
  });

  flushParagraph();
  return { blocks: blocks.slice(0, 120), questionsCount };
}

async function renderPageForOcr(
  page: pdfjsLib.PDFPageProxy
): Promise<{ base64: string; mimeType: 'image/jpeg' | 'image/png' } | null> {
  if (typeof document === 'undefined') return null;
  const baseViewport = page.getViewport({ scale: 1 });
  const maxDim = Math.max(baseViewport.width, baseViewport.height, 1);
  const scale = Math.min(1.6, Math.max(0.95, 1280 / maxDim));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }

  try {
    // Ensure crisp white background for transparent scans before JPEG encoding
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvas,
      canvasContext: ctx,
      viewport,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    const base64 = dataUrl.split(',')[1] || null;
    if (!base64) return null;
    return { base64, mimeType: 'image/jpeg' };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export function classifyPageType(
  characterCount: number,
  imageCount: number
): PageType {
  if (characterCount >= 30 && imageCount > 0) return 'MIXED';
  if (characterCount >= 30) return 'SELECTABLE_TEXT';
  if (imageCount > 0) return 'SCANNED_IMAGE';
  return 'EMPTY';
}

// =============================================================================
// BATCH EXTRACTION ORCHESTRATOR (With Checkpoints, Cancellation & Retries)
// =============================================================================

export interface ProcessingProgressEvent {
  status: DocumentProcessingStatus;
  totalPages: number;
  processedPages: number;
  currentBatch: number;
  totalBatches: number;
  extractedImagesCount: number;
  scannedPagesCount: number;
  message: string;
}

export interface RunExtractionOptions {
  documentRecord: DocumentRecord;
  pdfBytes?: ArrayBuffer;
  uid: string;
  actorName: string;
  preferredStorageBackend?: StorageBackend;
  targetPages?: number[]; // When retrying only failed/remaining pages
  resumeMissingOnly?: boolean; // Skip already-completed pages and only extract missing/failed pages
  batchSize?: number;
  signal?: AbortSignal;
  onProgress?: (progress: ProcessingProgressEvent) => void;
}

export interface RunExtractionResult {
  jobId: string;
  status: DocumentProcessingStatus;
  totalPages: number;
  processedPages: number;
  scannedPagesCount: number;
  extractedImagesCount: number;
  failedPages: number[];
  pdfContentType: PdfContentType;
  ocrStatus: OcrStatus;
}

export async function runPdfExtractionPipeline(
  options: RunExtractionOptions
): Promise<RunExtractionResult> {
  const {
    documentRecord,
    uid,
    actorName,
    batchSize = DEFAULT_BATCH_SIZE,
    signal,
    onProgress,
  } = options;

  const docId = documentRecord.id;
  const preferredBackend =
    options.preferredStorageBackend ?? documentRecord.storageBackend;

  // Check real server-side external OCR configuration status (never fake!)
  const ocrStatusInfo = await fetchExternalOcrStatus();
  const ocrConfigured = ocrStatusInfo.configured;

  const existingJobs = await listProcessingJobsByDocument(docId).catch(() => []);
  const attemptNumber = existingJobs.length + 1;

  // Fast-path: if resuming and all pages are ALREADY persisted in Firestore, finalize immediately
  // without even requiring the original PDF binary (handles interrupted status sync after server restarts).
  if (
    options.resumeMissingOnly &&
    !options.pdfBytes &&
    (!options.targetPages || options.targetPages.length === 0) &&
    documentRecord.totalPages > 0
  ) {
    const preExistingPages = await listDocumentPages(docId).catch(() => []);
    const completedSet = new Set(
      preExistingPages
        .filter((p) => p.processingStatus !== 'FAILED')
        .map((p) => p.pageNumber)
    );
    let allPresent = completedSet.size >= documentRecord.totalPages;
    if (allPresent) {
      for (let p = 1; p <= documentRecord.totalPages; p++) {
        if (!completedSet.has(p)) {
          allPresent = false;
          break;
        }
      }
    }

    if (allPresent) {
      await auth?.currentUser?.getIdToken().catch(() => undefined);
      const totalPages = documentRecord.totalPages;
      const totalExtractedPages = preExistingPages.filter(
        (p) => p.processingStatus !== 'FAILED'
      ).length;
      const totalFailedPages = preExistingPages
        .filter((p) => p.processingStatus === 'FAILED')
        .map((p) => p.pageNumber);
      const totalScannedPages = preExistingPages.filter(
        (p) => p.pageType === 'SCANNED_IMAGE'
      ).length;
      const totalSelectablePages = preExistingPages.filter(
        (p) => p.pageType === 'SELECTABLE_TEXT' || p.pageType === 'MIXED'
      ).length;
      const totalImagesAllPages = preExistingPages.reduce(
        (sum, p) => sum + (p.imageCount || 0),
        0
      );

      let pdfContentType: PdfContentType = 'UNKNOWN';
      if (totalScannedPages > 0 && totalSelectablePages > 0) {
        pdfContentType = 'MIXED';
      } else if (totalScannedPages > 0) {
        pdfContentType = 'SCANNED';
      } else if (totalSelectablePages > 0) {
        pdfContentType = 'SELECTABLE';
      }

      let finalOcrStatus: OcrStatus = 'NOT_REQUIRED';
      if (totalScannedPages > 0) {
        const completedOcrPages = preExistingPages.filter(
          (p) => p.pageType === 'SCANNED_IMAGE' && p.ocrStatus === 'COMPLETED'
        ).length;
        if (!ocrConfigured) {
          finalOcrStatus = 'NOT_CONFIGURED';
        } else if (completedOcrPages === totalScannedPages) {
          finalOcrStatus = 'COMPLETED';
        } else if (completedOcrPages > 0) {
          finalOcrStatus = 'PARTIALLY_COMPLETED';
        } else {
          finalOcrStatus = 'FAILED';
        }
      }

      const requiresOcrCompletion =
        totalScannedPages > 0 &&
        finalOcrStatus !== 'COMPLETED' &&
        (totalSelectablePages === 0 || totalScannedPages / totalPages > 0.25);

      const finalStatus: DocumentProcessingStatus =
        totalFailedPages.length > 0 || requiresOcrCompletion
          ? 'PARTIALLY_COMPLETED'
          : 'COMPLETED';

      await updateDocumentProcessingFields(docId, {
        processingStatus: finalStatus,
        totalPages,
        extractedPagesCount: totalExtractedPages,
        scannedPagesCount: totalScannedPages,
        extractedImagesCount: totalImagesAllPages,
        pdfContentType,
        ocrStatus: finalOcrStatus,
        failedPages: totalFailedPages,
        lastError: '',
        uid,
      });

      return {
        jobId: documentRecord.latestJobId || 'synced',
        status: finalStatus,
        totalPages,
        processedPages: totalExtractedPages,
        scannedPagesCount: totalScannedPages,
        extractedImagesCount: totalImagesAllPages,
        failedPages: totalFailedPages,
        pdfContentType,
        ocrStatus: finalOcrStatus,
      };
    }
  }

  // Load PDF bytes (either freshly uploaded buffer or fetched from authenticated storage)
  const rawBuffer = options.pdfBytes
    ? options.pdfBytes.slice(0)
    : await fetchOriginalPdfBytes(documentRecord);

  // Create checkpoint job
  let jobId = '';
  let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
  let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;
  const errorLog: string[] = [];

  try {
    // Proactively ensure Firebase ID token is fresh before starting a long multi-page extraction
    await auth?.currentUser?.getIdToken().catch(() => undefined);

    await updateDocumentProcessingFields(docId, {
      processingStatus: 'VALIDATING',
      uid,
    });

    loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(rawBuffer),
      useSystemFonts: true,
    });
    pdfDoc = await loadingTask.promise;
    const totalPages = pdfDoc.numPages;

    jobId = await createProcessingJob({
      documentId: docId,
      totalPages,
      batchSize,
      ocrServiceStatus: ocrConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED',
      attemptNumber,
      uid,
    });

    await updateDocumentProcessingFields(docId, {
      processingStatus: 'EXTRACTING_TEXT',
      totalPages,
      latestJobId: jobId,
      uid,
    });

    // Determine which page numbers to process (supports retry/resume without duplicating completed pages)
    let alreadyExtractedCount = 0;
    let alreadyExtractedImages = 0;
    let alreadyScannedCount = 0;
    let pagesToProcess: number[];

    if (options.targetPages && options.targetPages.length > 0) {
      pagesToProcess = options.targetPages
        .filter((p) => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);
    } else if (options.resumeMissingOnly) {
      const existingPages = await listDocumentPages(docId).catch(() => []);
      const completedPageNums = new Set<number>();
      for (const p of existingPages) {
        if (p.processingStatus !== 'FAILED') {
          completedPageNums.add(p.pageNumber);
          alreadyExtractedCount++;
          alreadyExtractedImages += p.imageCount || 0;
          if (p.pageType === 'SCANNED_IMAGE') alreadyScannedCount++;
        }
      }
      pagesToProcess = [];
      for (let p = 1; p <= totalPages; p++) {
        if (!completedPageNums.has(p)) {
          pagesToProcess.push(p);
        }
      }
    } else {
      pagesToProcess = Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const totalBatches =
      pagesToProcess.length === 0
        ? 0
        : Math.max(1, Math.ceil(pagesToProcess.length / batchSize));
    const failedPagesSet = new Set<number>();

    let processedInRun = alreadyExtractedCount;
    let totalExtractedImagesInRun = alreadyExtractedImages;
    let scannedCountInRun = alreadyScannedCount;
    let cancelled = false;

    if (pagesToProcess.length === 0) {
      onProgress?.({
        status: 'PROCESSING',
        totalPages,
        processedPages: alreadyExtractedCount,
        currentBatch: 1,
        totalBatches: 1,
        extractedImagesCount: alreadyExtractedImages,
        scannedPagesCount: alreadyScannedCount,
        message: `All ${totalPages} pages are already extracted — finalizing status...`,
      });
    }

    for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
      if (signal?.aborted) {
        cancelled = true;
        break;
      }

      const batchPages = pagesToProcess.slice(
        batchIdx * batchSize,
        (batchIdx + 1) * batchSize
      );

      onProgress?.({
        status: 'EXTRACTING_TEXT',
        totalPages,
        processedPages: processedInRun,
        currentBatch: batchIdx + 1,
        totalBatches,
        extractedImagesCount: totalExtractedImagesInRun,
        scannedPagesCount: scannedCountInRun,
        message: `Extracting text & images — batch ${batchIdx + 1} of ${totalBatches} (pages ${batchPages[0]}–${batchPages[batchPages.length - 1]})`,
      });

      // Phase A: Extract text, compact embedded images, and (if scanned) OCR image locally for the batch
      interface PreparedPageData {
        pageNum: number;
        analysis: PageTextAnalysis;
        rawImages: ExtractedRawPageImage[];
        pageType: PageType;
        nearestText?: string;
        ocrRender: { base64: string; mimeType: 'image/jpeg' | 'image/png' } | null;
      }

      const preparedBatch: PreparedPageData[] = [];

      for (const pageNum of batchPages) {
        if (signal?.aborted) {
          cancelled = true;
          break;
        }

        try {
          const page = await pdfDoc.getPage(pageNum);
          try {
            const textContent = await page.getTextContent();
            const rawItems: RawPdfTextItem[] = [];
            for (const item of textContent.items) {
              if ('str' in item && typeof item.str === 'string') {
                const tx = item.transform;
                rawItems.push({
                  str: item.str,
                  x: Array.isArray(tx) ? Number(tx[4] ?? 0) : 0,
                  y: Array.isArray(tx) ? Number(tx[5] ?? 0) : 0,
                  height: Math.abs(Number(item.height || (Array.isArray(tx) ? tx[3] : 11) || 11)),
                  width: Number(item.width || 0),
                });
              }
            }

            const analysis = analyzePageTextItems(docId, pageNum, rawItems);
            const { images: rawImages, detectedRasterOpsCount } =
              await extractEmbeddedImagesFromPage(page);
            const pageType = classifyPageType(
              analysis.characterCount,
              Math.max(rawImages.length, detectedRasterOpsCount)
            );
            const nearestText =
              analysis.blocks[0]?.text ||
              analysis.rawText.slice(0, 320).trim() ||
              undefined;

            let ocrRender: { base64: string; mimeType: 'image/jpeg' | 'image/png' } | null = null;
            if (pageType === 'SCANNED_IMAGE' && ocrConfigured) {
              ocrRender = await renderPageForOcr(page);
            }

            preparedBatch.push({
              pageNum,
              analysis,
              rawImages,
              pageType,
              nearestText,
              ocrRender,
            });
          } finally {
            page.cleanup();
          }
        } catch (pageErr) {
          failedPagesSet.add(pageNum);
          const errMsg =
            pageErr instanceof Error ? pageErr.message : 'Page extraction error';
          errorLog.push(`Page ${pageNum}: ${errMsg}`);

          await upsertDocumentPage({
            documentId: docId,
            pageNumber: pageNum,
            pageType: 'EMPTY',
            processingStatus: 'FAILED',
            ocrStatus: 'NOT_REQUIRED',
            detectedScript: 'none',
            rawText: '',
            characterCount: 0,
            wordCount: 0,
            imageCount: 0,
            blocks: [],
            errorMessage: errMsg,
            uid,
          }).catch(() => undefined);
        }
      }

      if (cancelled) break;

      // Phase B1: Upload ALL extracted images for this batch in 1–2 batched HTTP requests!
      const batchImageUploads: {
        pageNum: number;
        img: ExtractedRawPageImage;
        fileName: string;
        nearestText?: string;
      }[] = [];

      for (const prep of preparedBatch) {
        for (const img of prep.rawImages) {
          batchImageUploads.push({
            pageNum: prep.pageNum,
            img,
            fileName: `p${prep.pageNum}_img${img.imageIndex}.${
              img.format === 'jpeg' ? 'jpg' : 'png'
            }`,
            nearestText: prep.nearestText,
          });
        }
      }

      if (batchImageUploads.length > 0) {
        onProgress?.({
          status: 'EXTRACTING_IMAGES',
          totalPages,
          processedPages: processedInRun,
          currentBatch: batchIdx + 1,
          totalBatches,
          extractedImagesCount: totalExtractedImagesInRun,
          scannedPagesCount: scannedCountInRun,
          message: `Uploading ${batchImageUploads.length} image(s) for pages ${batchPages[0]}–${batchPages[batchPages.length - 1]}...`,
        });

        try {
          const uploadedMap = await uploadExtractedImagesBatch(
            docId,
            batchImageUploads.map((item) => ({
              fileName: item.fileName,
              blob: item.img.blob,
            })),
            preferredBackend,
            signal
          );

          // Persist image metadata in Firestore with 6x concurrency
          const META_CONCURRENCY = 6;
          for (let m = 0; m < batchImageUploads.length; m += META_CONCURRENCY) {
            if (signal?.aborted) {
              cancelled = true;
              break;
            }
            const slice = batchImageUploads.slice(m, m + META_CONCURRENCY);
            await Promise.all(
              slice.map(async (item) => {
                const uploaded = uploadedMap.get(item.fileName);
                if (!uploaded) return;
                const imgDocId = sanitizeId(
                  `${docId}_p${item.pageNum}_img${item.img.imageIndex}`
                );
                try {
                  await upsertExtractedImage({
                    id: imgDocId,
                    documentId: docId,
                    pageNumber: item.pageNum,
                    imageIndex: item.img.imageIndex,
                    storagePath: uploaded.storagePath,
                    storageBackend: uploaded.storageBackend,
                    width: item.img.width,
                    height: item.img.height,
                    format: item.img.format,
                    fileSizeBytes: uploaded.fileSizeBytes,
                    imageSourceLabel: 'ORIGINAL_TEXTBOOK_IMAGE',
                    associatedText: item.nearestText,
                    processingStatus: 'COMPLETED',
                    classId: documentRecord.classId,
                    subjectId: documentRecord.subjectId,
                    linkedTextbookId: documentRecord.associatedTextbookId,
                    uid,
                  });
                  totalExtractedImagesInRun++;
                } catch (imgErr) {
                  const msg =
                    imgErr instanceof Error ? imgErr.message : 'Image metadata save error';
                  errorLog.push(
                    `Page ${item.pageNum} image #${item.img.imageIndex}: ${msg}`
                  );
                }
              })
            );
          }
        } catch (batchImgErr) {
          if (batchImgErr instanceof DOMException && batchImgErr.name === 'AbortError') {
            cancelled = true;
          } else {
            const msg =
              batchImgErr instanceof Error ? batchImgErr.message : 'Batch image upload error';
            errorLog.push(`Batch ${batchIdx + 1} images: ${msg}`);
          }
        }
      }

      if (cancelled) break;

      // Phase B2: Run OCR (up to 3 concurrent) & save all page records in parallel
      const OCR_CONCURRENCY = 3;
      const scannedPrepared = preparedBatch.filter(
        (p) => p.pageType === 'SCANNED_IMAGE' && ocrConfigured && p.ocrRender
      );
      if (scannedPrepared.length > 0) {
        onProgress?.({
          status: 'OCR_RUNNING',
          totalPages,
          processedPages: processedInRun,
          currentBatch: batchIdx + 1,
          totalBatches,
          extractedImagesCount: totalExtractedImagesInRun,
          scannedPagesCount: scannedCountInRun + scannedPrepared.length,
          message: `Running Kannada + English OCR on ${scannedPrepared.length} scanned page(s) in batch ${batchIdx + 1}/${totalBatches}...`,
        });
      }

      const ocrResultsByPage = new Map<
        number,
        Awaited<ReturnType<typeof requestExternalOcrForPage>>
      >();

      let ocrCursor = 0;
      const ocrWorkers = Math.min(OCR_CONCURRENCY, scannedPrepared.length);
      await Promise.all(
        Array.from({ length: ocrWorkers }, async () => {
          while (ocrCursor < scannedPrepared.length && !signal?.aborted) {
            const target = scannedPrepared[ocrCursor++];
            if (!target.ocrRender) continue;
            try {
              const ocrResp = await requestExternalOcrForPage({
                documentId: docId,
                pageNumber: target.pageNum,
                imageBase64: target.ocrRender.base64,
                mimeType: target.ocrRender.mimeType,
                languages: ['en', 'kn'],
              });
              ocrResultsByPage.set(target.pageNum, ocrResp);
            } catch (ocrErr) {
              ocrResultsByPage.set(target.pageNum, {
                status: 'FAILED',
                error: ocrErr instanceof Error ? ocrErr.message : 'OCR request failed',
              });
            }
          }
        })
      );

      if (signal?.aborted) {
        cancelled = true;
        break;
      }

      await Promise.all(
        preparedBatch.map(async (prep) => {
          let pageOcrStatus: OcrStatus = 'NOT_REQUIRED';
          let pageProcStatus: 'COMPLETED' | 'OCR_PENDING' | 'OCR_COMPLETED' =
            'COMPLETED';
          let ocrText: string | undefined;
          let ocrConfidence: number | undefined;
          let ocrEngine: string | undefined;
          let pageBlocks = prep.analysis.blocks;
          let pageCharCount = prep.analysis.characterCount;
          let pageWordCount = prep.analysis.wordCount;
          let pageQuestionsCount = prep.analysis.questionsCount;

          if (prep.pageType === 'SCANNED_IMAGE') {
            scannedCountInRun++;
            if (ocrConfigured) {
              const ocrResp = ocrResultsByPage.get(prep.pageNum);
              if (ocrResp?.status === 'COMPLETED') {
                const trimmedOcr = (ocrResp.text || '').trim();
                ocrText = trimmedOcr || undefined;
                ocrConfidence = ocrResp.confidence;
                ocrEngine = ocrResp.engine;
                pageOcrStatus = 'COMPLETED';
                pageProcStatus = 'OCR_COMPLETED';
                if (trimmedOcr) {
                  pageCharCount = Math.max(
                    pageCharCount,
                    trimmedOcr.replace(/\s+/g, '').length
                  );
                  pageWordCount = Math.max(
                    pageWordCount,
                    trimmedOcr.split(/\s+/).filter(Boolean).length
                  );
                  if (pageBlocks.length === 0) {
                    const structured = buildStructuredBlocksFromOcrText(
                      docId,
                      prep.pageNum,
                      trimmedOcr
                    );
                    pageBlocks = structured.blocks;
                    pageQuestionsCount = Math.max(
                      pageQuestionsCount,
                      structured.questionsCount
                    );
                  }
                }
              } else if (ocrResp?.status === 'NOT_CONFIGURED') {
                pageOcrStatus = 'NOT_CONFIGURED';
                pageProcStatus = 'OCR_PENDING';
              } else {
                pageOcrStatus = 'FAILED';
                pageProcStatus = 'OCR_PENDING';
                errorLog.push(
                  `Page ${prep.pageNum} OCR failed: ${ocrResp?.error || 'Unknown OCR error'}`
                );
              }
            } else {
              pageOcrStatus = 'NOT_CONFIGURED';
              pageProcStatus = 'OCR_PENDING';
            }
          }

          try {
            await upsertDocumentPage({
              documentId: docId,
              pageNumber: prep.pageNum,
              pageType: prep.pageType,
              processingStatus: pageProcStatus,
              ocrStatus: pageOcrStatus,
              detectedScript: ocrText
                ? detectScript(ocrText)
                : prep.analysis.detectedScript,
              rawText: prep.analysis.rawText,
              ocrText,
              ocrConfidence,
              ocrEngine,
              characterCount: pageCharCount,
              wordCount: pageWordCount,
              imageCount: prep.rawImages.length,
              tablesCount: prep.analysis.tablesCount,
              questionsCount: pageQuestionsCount,
              blocks: pageBlocks,
              uid,
            });
            processedInRun++;
          } catch (saveErr) {
            failedPagesSet.add(prep.pageNum);
            const errMsg =
              saveErr instanceof Error ? saveErr.message : 'Page save error';
            errorLog.push(`Page ${prep.pageNum}: ${errMsg}`);
          }
        })
      );

      onProgress?.({
        status: 'EXTRACTING_TEXT',
        totalPages,
        processedPages: processedInRun,
        currentBatch: batchIdx + 1,
        totalBatches,
        extractedImagesCount: totalExtractedImagesInRun,
        scannedPagesCount: scannedCountInRun,
        message: `Extracted ${processedInRun}/${totalPages} pages · ${totalExtractedImagesInRun} original image(s) saved`,
      });

      // Checkpoint after each batch (non-fatal if a transient checkpoint blip occurs)
      const lastPageInBatch = batchPages[batchPages.length - 1] ?? 0;
      await updateProcessingJob(jobId, {
        status: cancelled ? 'CANCELLED' : 'PROCESSING',
        totalPages,
        lastProcessedPage: lastPageInBatch,
        processedPages: processedInRun,
        failedPages: Array.from(failedPagesSet),
        extractedImagesCount: totalExtractedImagesInRun,
        scannedPagesCount: scannedCountInRun,
        ocrServiceStatus: ocrConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED',
        errorLog,
        summaryMessage: cancelled
          ? `Cancelled after batch ${batchIdx + 1}. Preserved ${processedInRun} extracted pages.`
          : `Checkpoint saved at page ${lastPageInBatch} of ${totalPages}.`,
        uid,
      }).catch((cpErr) => {
        const cpMsg = cpErr instanceof Error ? cpErr.message : 'Checkpoint write warning';
        errorLog.push(`Batch ${batchIdx + 1} checkpoint: ${cpMsg.slice(0, 180)}`);
      });

      // Periodically sync live page/image counts to the parent document (non-fatal)
      if ((batchIdx + 1) % 2 === 0 || cancelled) {
        await updateDocumentProcessingFields(docId, {
          extractedPagesCount: processedInRun,
          extractedImagesCount: totalExtractedImagesInRun,
          scannedPagesCount: scannedCountInRun,
          uid,
        }).catch(() => undefined);
      }

      if (cancelled) break;
    }

    // Recompute accurate totals across all persisted pages for this document
    const allPages = await listDocumentPages(docId);
    const totalExtractedPages = allPages.filter(
      (p) => p.processingStatus !== 'FAILED'
    ).length;
    const totalFailedPages = allPages
      .filter((p) => p.processingStatus === 'FAILED')
      .map((p) => p.pageNumber);
    const totalScannedPages = allPages.filter(
      (p) => p.pageType === 'SCANNED_IMAGE'
    ).length;
    const totalSelectablePages = allPages.filter(
      (p) => p.pageType === 'SELECTABLE_TEXT' || p.pageType === 'MIXED'
    ).length;
    const totalImagesAllPages = allPages.reduce((sum, p) => sum + (p.imageCount || 0), 0);

    let pdfContentType: PdfContentType = 'UNKNOWN';
    if (totalScannedPages > 0 && totalSelectablePages > 0) {
      pdfContentType = 'MIXED';
    } else if (totalScannedPages > 0) {
      pdfContentType = 'SCANNED';
    } else if (totalSelectablePages > 0) {
      pdfContentType = 'SELECTABLE';
    }

    let finalOcrStatus: OcrStatus = 'NOT_REQUIRED';
    if (totalScannedPages > 0) {
      const completedOcrPages = allPages.filter(
        (p) => p.pageType === 'SCANNED_IMAGE' && p.ocrStatus === 'COMPLETED'
      ).length;
      if (!ocrConfigured) {
        finalOcrStatus = 'NOT_CONFIGURED';
      } else if (completedOcrPages === totalScannedPages) {
        finalOcrStatus = 'COMPLETED';
      } else if (completedOcrPages > 0) {
        finalOcrStatus = 'PARTIALLY_COMPLETED';
      } else {
        finalOcrStatus = 'FAILED';
      }
    }

    // A normal selectable-text textbook often has 1–2 picture-only cover/illustration pages.
    // Only mark as PARTIALLY_COMPLETED for OCR when pages actually failed OR when the PDF is
    // genuinely scanned (no selectable text pages, or >25% of pages are scanned without OCR).
    const requiresOcrCompletion =
      totalScannedPages > 0 &&
      finalOcrStatus !== 'COMPLETED' &&
      (totalSelectablePages === 0 ||
        (totalPages > 0 && totalScannedPages / totalPages > 0.25));

    let finalStatus: DocumentProcessingStatus = 'COMPLETED';
    if (cancelled) {
      finalStatus = 'CANCELLED';
    } else if (totalFailedPages.length === totalPages && totalPages > 0) {
      finalStatus = 'FAILED';
    } else if (totalFailedPages.length > 0 || requiresOcrCompletion) {
      finalStatus = 'PARTIALLY_COMPLETED';
    }

    const summaryMessage = cancelled
      ? `Processing cancelled. ${totalExtractedPages} of ${totalPages} pages preserved.`
      : finalStatus === 'COMPLETED'
      ? `Successfully extracted ${totalExtractedPages} page(s) and ${totalImagesAllPages} original embedded image(s).`
      : totalScannedPages > 0 && finalOcrStatus === 'NOT_CONFIGURED'
      ? `Processed ${totalExtractedPages}/${totalPages} pages. Detected ${totalScannedPages} scanned page(s) — external OCR is NOT CONFIGURED.`
      : `Completed with ${totalFailedPages.length} failed page(s) and ${totalScannedPages} scanned page(s).`;

    await updateProcessingJob(jobId, {
      status: finalStatus,
      totalPages,
      lastProcessedPage: totalPages,
      processedPages: totalExtractedPages,
      failedPages: totalFailedPages,
      extractedImagesCount: totalImagesAllPages,
      scannedPagesCount: totalScannedPages,
      ocrServiceStatus: ocrConfigured
        ? finalOcrStatus === 'COMPLETED'
          ? 'COMPLETED'
          : 'CONFIGURED'
        : 'NOT_CONFIGURED',
      errorLog,
      summaryMessage,
      uid,
    });

    await updateDocumentProcessingFields(docId, {
      processingStatus: finalStatus,
      totalPages,
      extractedPagesCount: totalExtractedPages,
      scannedPagesCount: totalScannedPages,
      extractedImagesCount: totalImagesAllPages,
      pdfContentType,
      ocrStatus: finalOcrStatus,
      latestJobId: jobId,
      failedPages: totalFailedPages,
      lastError: errorLog[0] || '',
      uid,
    });

    if (cancelled) {
      await addDocumentReviewLog({
        documentId: docId,
        action: 'PROCESSING_CANCELLED',
        summary: summaryMessage,
        actorUid: uid,
        actorName,
      }).catch(() => undefined);
    }

    onProgress?.({
      status: finalStatus,
      totalPages,
      processedPages: totalExtractedPages,
      currentBatch: totalBatches,
      totalBatches,
      extractedImagesCount: totalImagesAllPages,
      scannedPagesCount: totalScannedPages,
      message: summaryMessage,
    });

    return {
      jobId,
      status: finalStatus,
      totalPages,
      processedPages: totalExtractedPages,
      scannedPagesCount: totalScannedPages,
      extractedImagesCount: totalImagesAllPages,
      failedPages: totalFailedPages,
      pdfContentType,
      ocrStatus: finalOcrStatus,
    };
  } catch (fatalErr) {
    const message =
      fatalErr instanceof Error ? fatalErr.message : 'PDF extraction failed.';
    if (jobId) {
      await updateProcessingJob(jobId, {
        status: 'FAILED',
        totalPages: documentRecord.totalPages || 0,
        lastProcessedPage: 0,
        processedPages: 0,
        failedPages: [],
        extractedImagesCount: 0,
        scannedPagesCount: 0,
        ocrServiceStatus: ocrConfigured ? 'CONFIGURED' : 'NOT_CONFIGURED',
        errorLog: [message],
        summaryMessage: `Extraction failed: ${message}`,
        uid,
      }).catch(() => undefined);
    }

    await updateDocumentProcessingFields(docId, {
      processingStatus: 'FAILED',
      lastError: message,
      uid,
    }).catch(() => undefined);

    throw fatalErr;
  } finally {
    if (pdfDoc) {
      await pdfDoc.cleanup().catch(() => undefined);
    }
    if (loadingTask) {
      await loadingTask.destroy().catch(() => undefined);
    }
  }
}

/**
 * Runs configured server-side OCR (built-in Vision OCR or external OCR) on specific
 * scanned pages of an already uploaded document. Honest when NOT CONFIGURED.
 */
export async function runExternalOcrOnScannedPages(params: {
  documentRecord: DocumentRecord;
  pageNumbers: number[];
  pdfBytes?: ArrayBuffer;
  uid: string;
  actorName: string;
  onProgress?: (current: number, total: number, pageNumber: number) => void;
}): Promise<{
  processed: number;
  artworkOnly: number;
  failed: number;
  notConfigured: boolean;
}> {
  const ocrStatusInfo = await fetchExternalOcrStatus();
  if (!ocrStatusInfo.configured) {
    return { processed: 0, artworkOnly: 0, failed: 0, notConfigured: true };
  }

  await auth?.currentUser?.getIdToken().catch(() => undefined);

  const rawBuffer = params.pdfBytes
    ? params.pdfBytes.slice(0)
    : await fetchOriginalPdfBytes(params.documentRecord);
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(rawBuffer),
    useSystemFonts: true,
  });
  const pdfDoc = await loadingTask.promise;

  let processed = 0;
  let artworkOnly = 0;
  let failed = 0;

  try {
    await updateDocumentProcessingFields(params.documentRecord.id, {
      processingStatus: 'OCR_RUNNING',
      ocrStatus: 'OCR_RUNNING',
      uid: params.uid,
    });

    const existingPages = await listDocumentPages(params.documentRecord.id);
    const pageMap = new Map(existingPages.map((p) => [p.pageNumber, p]));
    const totalTargets = params.pageNumbers.length;
    const OCR_BATCH = 3;
    let completedSteps = 0;

    for (let start = 0; start < totalTargets; start += OCR_BATCH) {
      const slice = params.pageNumbers.slice(start, start + OCR_BATCH);
      const renderedSlice: {
        pageNum: number;
        rendered: { base64: string; mimeType: 'image/jpeg' | 'image/png' } | null;
      }[] = [];

      for (const pageNum of slice) {
        try {
          const pdfPage = await pdfDoc.getPage(pageNum);
          const rendered = await renderPageForOcr(pdfPage);
          pdfPage.cleanup();
          renderedSlice.push({ pageNum, rendered });
        } catch {
          renderedSlice.push({ pageNum, rendered: null });
        }
      }

      await Promise.all(
        renderedSlice.map(async ({ pageNum, rendered }) => {
          try {
            if (!rendered) {
              failed++;
              return;
            }
            const resp = await requestExternalOcrForPage({
              documentId: params.documentRecord.id,
              pageNumber: pageNum,
              imageBase64: rendered.base64,
              mimeType: rendered.mimeType,
              languages: ['en', 'kn'],
            });

            const existing = pageMap.get(pageNum);
            if (resp.status === 'COMPLETED') {
              const trimmedOcr = (resp.text || '').trim();
              const hasText = trimmedOcr.length > 0;
              const structured = hasText
                ? buildStructuredBlocksFromOcrText(
                    params.documentRecord.id,
                    pageNum,
                    trimmedOcr
                  )
                : {
                    blocks: existing?.blocks || [],
                    questionsCount: existing?.questionsCount || 0,
                  };

              await upsertDocumentPage({
                documentId: params.documentRecord.id,
                pageNumber: pageNum,
                pageType: existing?.pageType || 'SCANNED_IMAGE',
                processingStatus: 'OCR_COMPLETED',
                ocrStatus: 'COMPLETED',
                detectedScript: hasText
                  ? detectScript(trimmedOcr)
                  : existing?.detectedScript || 'none',
                rawText: existing?.rawText || '',
                ocrText: hasText ? trimmedOcr : undefined,
                ocrConfidence: resp.confidence,
                ocrEngine: resp.engine || ocrStatusInfo.engine,
                characterCount: hasText
                  ? Math.max(
                      existing?.characterCount || 0,
                      trimmedOcr.replace(/\s+/g, '').length
                    )
                  : existing?.characterCount || 0,
                wordCount: hasText
                  ? Math.max(
                      existing?.wordCount || 0,
                      trimmedOcr.split(/\s+/).filter(Boolean).length
                    )
                  : existing?.wordCount || 0,
                imageCount: existing?.imageCount || 0,
                tablesCount: existing?.tablesCount || 0,
                questionsCount: Math.max(
                  existing?.questionsCount || 0,
                  structured.questionsCount
                ),
                blocks:
                  existing?.blocks && existing.blocks.length > 0
                    ? existing.blocks
                    : structured.blocks,
                uid: params.uid,
              });
              processed++;
              if (!hasText) {
                artworkOnly++;
              }
            } else {
              failed++;
            }
          } catch {
            failed++;
          } finally {
            completedSteps++;
            params.onProgress?.(completedSteps, totalTargets, pageNum);
          }
        })
      );
    }

    const updatedPages = await listDocumentPages(params.documentRecord.id);
    const scannedPages = updatedPages.filter((p) => p.pageType === 'SCANNED_IMAGE');
    const failedPages = updatedPages
      .filter((p) => p.processingStatus === 'FAILED')
      .map((p) => p.pageNumber);
    const ocrDone = scannedPages.filter((p) => p.ocrStatus === 'COMPLETED').length;

    const finalOcrStatus: OcrStatus =
      scannedPages.length === 0
        ? 'NOT_REQUIRED'
        : ocrDone === scannedPages.length
        ? 'COMPLETED'
        : ocrDone > 0
        ? 'PARTIALLY_COMPLETED'
        : 'FAILED';

    const finalProcessingStatus: DocumentProcessingStatus =
      failedPages.length > 0 || (finalOcrStatus !== 'COMPLETED' && finalOcrStatus !== 'NOT_REQUIRED')
        ? 'PARTIALLY_COMPLETED'
        : 'COMPLETED';

    await updateDocumentProcessingFields(params.documentRecord.id, {
      processingStatus: finalProcessingStatus,
      ocrStatus: finalOcrStatus,
      lastError: failed > 0 ? `OCR failed on ${failed} scanned page(s).` : '',
      uid: params.uid,
    });

    await addDocumentReviewLog({
      documentId: params.documentRecord.id,
      action: 'OCR_TRIGGERED',
      summary: `OCR run finished (${ocrStatusInfo.engine}): ${processed} page(s) processed${
        artworkOnly > 0 ? ` (${artworkOnly} illustration-only)` : ''
      }, ${failed} failed.`,
      actorUid: params.uid,
      actorName: params.actorName,
    }).catch(() => undefined);

    return { processed, artworkOnly, failed, notConfigured: false };
  } finally {
    await pdfDoc.cleanup().catch(() => undefined);
    await loadingTask.destroy().catch(() => undefined);
  }
}
