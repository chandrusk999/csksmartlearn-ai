import html2canvas from 'html2canvas';
import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';

const ATOMIC_BLOCK_SELECTOR = [
  '.q-item',
  '.q-card',
  '.q-block',
  '.draw-box',
  '.passage-box',
  '.dict-card',
  '.stanza',
  '.word-slot-card',
  '.sig-row',
  '.sig-tbl',
  '.footer-sign',
  '.footer-marks',
  '.exam-header',
  '.header-box',
  '.school-header',
  '.student-strip',
  '.ws-banner',
  '.meta-grid',
  '.instructions',
  '.word-bank',
  '.all-best',
  '.running-header',
  'table.data-table tr',
  'table.match-table tr',
  'figure',
].join(',');

const HEADING_BLOCK_SELECTOR = [
  '.qno-heading',
  '.qno-head',
  '.section-head',
  '.sec-bar',
  'h2',
  'h3',
  'h4',
].join(',');

const PRINT_BREAK_SAFETY_CSS = `
  .toolbar, .no-print, .print\\:hidden { display: none !important; }
  .q-item, .q-card, .q-block, .q-row, .draw-box, .passage-box, .dict-card, .stanza,
  .word-slot-card, .sig-row, .sig-tbl, .footer-note, .footer-sign, .footer-marks,
  .exam-header, .header-box, .school-header, .student-strip, .ws-banner, .meta-grid,
  .instructions, .word-bank, .all-best, figure, tr {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
  }
  .qno-heading, .qno-head, .section-head, .sec-bar, h2, h3, h4 {
    break-after: avoid !important;
    page-break-after: avoid !important;
  }
  img {
    break-inside: avoid !important;
    page-break-inside: avoid !important;
    max-width: 100%;
  }
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
`;

const RESET_ISOLATION_CSS = (scopeId: string) => `
  #${scopeId} {
    display: block;
    box-sizing: border-box;
    background: #ffffff;
    color: #0f172a;
    text-align: left;
    font-family: Arial, Helvetica, "Noto Sans Kannada", sans-serif;
    line-height: 1.42;
    letter-spacing: normal;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  #${scopeId} *, #${scopeId} *::before, #${scopeId} *::after {
    box-sizing: border-box;
  }
  #${scopeId} img {
    display: inline-block;
    max-width: 100%;
  }
  #${scopeId} table {
    border-collapse: collapse;
    margin-left: 0;
    margin-right: 0;
  }
  #${scopeId} th, #${scopeId} td {
    vertical-align: middle;
  }
`;

/**
 * Loads an image URL and returns a JPEG data URL so browser SVG capture and
 * system print previews always render every picture reliably with zero CORS taint.
 */
async function imageUrlToDataUrl(rawUrl: string): Promise<string> {
  if (!rawUrl || rawUrl.startsWith('data:') || rawUrl.startsWith('blob:')) {
    return rawUrl;
  }
  try {
    const absUrl =
      rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
        ? rawUrl
        : new URL(rawUrl, window.location.href).href;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('Image load timeout')), 4500);
      img.onload = () => {
        window.clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        reject(new Error('Image load error'));
      };
      img.src = absUrl;
    });

    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawUrl;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  } catch {
    return rawUrl;
  }
}

/**
 * Replaces every <img src="..."> URL in an HTML string with an inline data URL.
 */
export async function inlineImagesInHtml(html: string): Promise<string> {
  if (typeof window === 'undefined' || !html.includes('<img')) return html;
  const srcRegex = /(<img\b[^>]*?\bsrc=")([^"]+)(")/gi;
  const urls = new Set<string>();
  let match: RegExpExecArray | null = null;
  while ((match = srcRegex.exec(html)) !== null) {
    const raw = match[2];
    if (raw && !raw.startsWith('data:') && !raw.startsWith('blob:')) {
      urls.add(raw);
    }
  }
  if (urls.size === 0) return html;

  const urlMap = new Map<string, string>();
  await Promise.all(
    Array.from(urls).map(async (u) => {
      urlMap.set(u, await imageUrlToDataUrl(u));
    })
  );

  return html.replace(srcRegex, (full, pre: string, url: string, post: string) => {
    const replaced = urlMap.get(url);
    return replaced ? `${pre}${replaced}${post}` : full;
  });
}

async function waitForAssets(doc: Document, root: ParentNode): Promise<void> {
  try {
    if ('fonts' in doc && doc.fonts?.ready) {
      await Promise.race([
        doc.fonts.ready,
        new Promise<void>((resolve) => window.setTimeout(resolve, 2000)),
      ]);
    }
  } catch {
    // ignore font readiness issues
  }

  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(async (img) => {
      if (!(img.complete && img.naturalWidth > 0)) {
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, 3500);
          img.addEventListener(
            'load',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
          img.addEventListener(
            'error',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      }
      if (typeof img.decode === 'function') {
        try {
          await Promise.race([
            img.decode(),
            new Promise<void>((resolve) => window.setTimeout(resolve, 800)),
          ]);
        } catch {
          // ignore decode error
        }
      }
    })
  );

  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()));
  });
  await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
}

function sanitizePdfFilename(raw: string): string {
  const base = raw
    .replace(/\.html?$/i, '')
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'document'}.pdf`;
}

function findMatchingBrace(css: string, startIdx: number): number {
  let depth = 0;
  for (let i = startIdx; i < css.length; i += 1) {
    const ch = css[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return css.length - 1;
}

/**
 * Scopes standalone printable CSS rules cleanly under a wrapper ID so PDF capture
 * and direct system printing never leak styles onto the main React app.
 */
function scopePrintCss(rawCss: string, scopeId: string): { scopedCss: string; pageCss: string } {
  const cleaned = rawCss.replace(/\/\*[\s\S]*?\*\//g, '');
  let scopedCss = '';
  let pageCss = '';
  let i = 0;

  while (i < cleaned.length) {
    while (i < cleaned.length && /\s/.test(cleaned[i])) i += 1;
    if (i >= cleaned.length) break;

    if (cleaned[i] === '@') {
      const braceIdx = cleaned.indexOf('{', i);
      const semiIdx = cleaned.indexOf(';', i);
      if (semiIdx !== -1 && (braceIdx === -1 || semiIdx < braceIdx)) {
        i = semiIdx + 1;
        continue;
      }
      if (braceIdx === -1) break;
      const prelude = cleaned.slice(i, braceIdx).trim();
      const closeIdx = findMatchingBrace(cleaned, braceIdx);
      const inner = cleaned.slice(braceIdx + 1, closeIdx);

      if (/^@page\b/i.test(prelude)) {
        pageCss += `${prelude} { ${inner} }\n`;
      } else if (/^@media\b/i.test(prelude)) {
        const innerScoped = scopePrintCss(inner, scopeId);
        pageCss += innerScoped.pageCss;
        if (innerScoped.scopedCss.trim()) {
          scopedCss += `${prelude} {\n${innerScoped.scopedCss}\n}\n`;
        }
      } else if (/^@(font-face|keyframes|-webkit-keyframes)\b/i.test(prelude)) {
        scopedCss += `${prelude} { ${inner} }\n`;
      }
      i = closeIdx + 1;
      continue;
    }

    const braceIdx = cleaned.indexOf('{', i);
    if (braceIdx === -1) break;
    const selectorList = cleaned.slice(i, braceIdx).trim();
    const closeIdx = findMatchingBrace(cleaned, braceIdx);
    const body = cleaned.slice(braceIdx + 1, closeIdx);

    if (selectorList) {
      const prefixed = selectorList
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((sel) => {
          if (/^(:root|html|body)$/i.test(sel)) {
            return `#${scopeId}`;
          }
          if (/^(html|body)\s+/i.test(sel)) {
            return `#${scopeId} ${sel.replace(/^(html|body)\s+/i, '')}`;
          }
          return `#${scopeId} ${sel}`;
        })
        .join(', ');
      if (prefixed) {
        scopedCss += `${prefixed} { ${body} }\n`;
      }
    }
    i = closeIdx + 1;
  }

  return { scopedCss, pageCss };
}

let activePrintCleanup: (() => void) | null = null;

/**
 * Connects directly to the user's system printer dialog using the current window
 * with an isolated, image-decoded printable container (#smartlearn-direct-print-root).
 */
export async function printHtmlViaIframeWaitImages(html: string): Promise<void> {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  if (activePrintCleanup) {
    activePrintCleanup();
    activePrintCleanup = null;
  }

  const inlinedHtml = await inlineImagesInHtml(html);
  const parsed = new DOMParser().parseFromString(inlinedHtml, 'text/html');

  const scopeId = 'smartlearn-direct-print-root';
  const styleId = 'smartlearn-direct-print-style';

  const rawStyles = Array.from(parsed.querySelectorAll('style'))
    .map((s) => s.textContent || '')
    .join('\n');
  const { scopedCss, pageCss } = scopePrintCss(rawStyles, scopeId);
  const safetyScoped = scopePrintCss(PRINT_BREAK_SAFETY_CSS, scopeId).scopedCss;

  const printRoot = document.createElement('div');
  printRoot.id = scopeId;
  printRoot.style.position = 'fixed';
  printRoot.style.left = '-20000px';
  printRoot.style.top = '0';
  printRoot.style.width = '794px';
  printRoot.style.background = '#ffffff';
  printRoot.style.visibility = 'hidden';
  printRoot.style.pointerEvents = 'none';
  printRoot.style.zIndex = '-1';
  printRoot.innerHTML = parsed.body ? parsed.body.innerHTML : inlinedHtml;
  printRoot.querySelectorAll('.toolbar, .no-print').forEach((el) => el.remove());

  const styleEl = document.createElement('style');
  styleEl.id = styleId;
  styleEl.textContent = `
    ${pageCss || '@page { size: A4 portrait; margin: 8mm; }'}
    ${RESET_ISOLATION_CSS(scopeId)}
    #${scopeId} .a4-sheet {
      box-shadow: none !important;
      border: none !important;
      width: 100% !important;
      max-width: none !important;
      min-height: 0 !important;
      margin: 0 auto !important;
    }
    #${scopeId} .a4-sheet.has-break,
    #${scopeId} .page-break {
      break-after: page;
      page-break-after: always;
    }
    #${scopeId} .sheet {
      box-shadow: none !important;
      border: none !important;
      margin: 0 auto !important;
      padding: 0 !important;
      width: 100% !important;
    }
    ${scopedCss}
    ${safetyScoped}
    @media print {
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
      }
      body > *:not(#${scopeId}) {
        display: none !important;
      }
      #${scopeId} {
        position: static !important;
        left: auto !important;
        top: auto !important;
        width: 100% !important;
        height: auto !important;
        visibility: visible !important;
        pointer-events: auto !important;
        display: block !important;
        overflow: visible !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        z-index: auto !important;
      }
    }
  `;

  document.head.appendChild(styleEl);
  document.body.appendChild(printRoot);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.removeEventListener('afterprint', cleanup);
    styleEl.remove();
    printRoot.remove();
    if (activePrintCleanup === cleanup) {
      activePrintCleanup = null;
    }
  };
  activePrintCleanup = cleanup;

  await waitForAssets(document, printRoot);

  window.addEventListener('afterprint', cleanup, { once: true });
  window.setTimeout(cleanup, 120000);

  window.focus();
  window.print();
}

interface AtomicBlock {
  el: HTMLElement;
  top: number;
  bottom: number;
  hasImage: boolean;
}

/**
 * Measures outermost unbreakable question/image/table/box blocks inside a target.
 * Keeps each section heading attached ONLY to the single first question beneath it
 * so headings don't orphan, WITHOUT forcing whole main Q.NO sections onto new pages.
 */
function measureAtomicBlocks(target: HTMLElement): AtomicBlock[] {
  const targetRect = target.getBoundingClientRect();
  const candidates = Array.from(target.querySelectorAll<HTMLElement>(ATOMIC_BLOCK_SELECTOR))
    .filter((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.height > 4 && r.width > 12;
    });

  const candidateSet = new Set(candidates);
  const outermost = candidates.filter((el) => {
    let parent = el.parentElement;
    while (parent && parent !== target) {
      if (candidateSet.has(parent)) return false;
      parent = parent.parentElement;
    }
    return true;
  });

  const blocks: AtomicBlock[] = outermost
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        top: Math.max(0, r.top - targetRect.top),
        bottom: Math.max(0, r.bottom - targetRect.top),
        hasImage: el.querySelector('img') !== null,
      };
    })
    .sort((a, b) => a.top - b.top);

  const headings = Array.from(target.querySelectorAll<HTMLElement>(HEADING_BLOCK_SELECTOR))
    .filter((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.height > 4 && r.width > 12;
    });

  for (const h of headings) {
    const hr = h.getBoundingClientRect();
    const hTop = Math.max(0, hr.top - targetRect.top);
    const hBottom = Math.max(0, hr.bottom - targetRect.top);
    // Attach heading ONLY to its single immediate first sub-question (not the whole section)
    const nextBlock = blocks.find((b) => b.top >= hBottom - 4 && b.bottom - hTop < 260);
    if (nextBlock) {
      nextBlock.top = Math.min(nextBlock.top, hTop);
    } else {
      blocks.push({ el: h, top: hTop, bottom: hBottom, hasImage: false });
    }
  }

  return blocks.sort((a, b) => a.top - b.top);
}

/**
 * Only when an image-based question sits right at the bottom edge of a page and
 * would be cut, gently shrinks that question's image (down to ~68% height, min 46px)
 * to see if it fits cleanly without leaving a big blank gap; if it still doesn't fit,
 * the whole single question moves cleanly to the top of the next page.
 */
function smartShrinkImagesAtPageEdges(target: HTMLElement, pageContentCssH: number): void {
  const maxPasses = 4;
  for (let pass = 0; pass < maxPasses; pass += 1) {
    const totalCssH = target.scrollHeight;
    if (totalCssH <= pageContentCssH + 4) return;
    const blocks = measureAtomicBlocks(target);
    let pageStart = 0;
    let changed = false;

    while (pageStart < totalCssH - 6) {
      const rawPageEnd = pageStart + pageContentCssH;
      if (rawPageEnd >= totalCssH - 4) break;

      let nextStart = rawPageEnd;
      for (const b of blocks) {
        if (b.bottom <= pageStart + 4) continue;
        if (b.top < rawPageEnd - 1 && b.bottom > rawPageEnd - 1) {
          const overflow = b.bottom - rawPageEnd;
          if (b.hasImage && overflow > 0 && overflow <= 32) {
            const imgs = Array.from(b.el.querySelectorAll<HTMLImageElement>('img'));
            const largest = imgs.sort(
              (a, c) => c.getBoundingClientRect().height - a.getBoundingClientRect().height
            )[0];
            if (largest && !largest.dataset.smartShrunk) {
              const curH = largest.getBoundingClientRect().height;
              const minH = 46;
              const maxTrim = Math.max(0, Math.min(curH - minH, Math.round(curH * 0.34)));
              if (overflow <= maxTrim + 2) {
                const targetH = Math.max(minH, Math.floor(curH - overflow - 4));
                largest.style.height = `${targetH}px`;
                largest.style.width = 'auto';
                largest.style.maxHeight = `${targetH}px`;
                largest.dataset.smartShrunk = '1';
                changed = true;
                break;
              }
            }
          }
          if (b.top > pageStart + 24) {
            nextStart = Math.floor(b.top - 2);
          }
          break;
        }
        if (b.top >= rawPageEnd) break;
      }
      if (changed) break;
      pageStart = nextStart <= pageStart + 20 ? rawPageEnd : nextStart;
    }

    if (!changed) break;
  }
}

function computeSmartPageSlices(
  totalCssH: number,
  pageContentCssH: number,
  blocks: AtomicBlock[]
): Array<{ startCssY: number; endCssY: number }> {
  if (totalCssH <= pageContentCssH + 6) {
    return [{ startCssY: 0, endCssY: totalCssH }];
  }

  const slices: Array<{ startCssY: number; endCssY: number }> = [];
  let pageStart = 0;

  while (pageStart < totalCssH - 4) {
    const rawPageEnd = pageStart + pageContentCssH;
    if (rawPageEnd >= totalCssH - 4) {
      slices.push({ startCssY: pageStart, endCssY: totalCssH });
      break;
    }

    let cutY = rawPageEnd;
    for (const b of blocks) {
      if (b.bottom <= pageStart + 4) continue;
      if (b.top < rawPageEnd - 1 && b.bottom > rawPageEnd - 1) {
        if (b.top > pageStart + 28) {
          cutY = Math.max(pageStart + 28, Math.floor(b.top - 2));
        }
        break;
      }
      if (b.top >= rawPageEnd) break;
    }

    if (cutY <= pageStart + 24) {
      cutY = Math.min(totalCssH, rawPageEnd);
    }

    slices.push({ startCssY: pageStart, endCssY: cutY });
    pageStart = cutY;
  }

  return slices;
}

function snapToCleanWhiteRow(canvas: HTMLCanvasElement, targetY: number, minY: number): number {
  const ctx = canvas.getContext('2d');
  if (!ctx) return targetY;
  const searchRadius = 18;
  const startY = Math.max(minY + 12, Math.floor(targetY - searchRadius));
  const endY = Math.min(canvas.height - 1, Math.floor(targetY + searchRadius));
  if (endY <= startY) return targetY;

  try {
    const bandH = endY - startY + 1;
    const imgData = ctx.getImageData(0, startY, canvas.width, bandH).data;
    let bestY = Math.round(targetY);
    let bestInk = Number.POSITIVE_INFINITY;

    for (let row = 0; row < bandH; row += 1) {
      const y = startY + row;
      let ink = 0;
      const rowOffset = row * canvas.width * 4;
      for (let x = 0; x < canvas.width; x += 4) {
        const idx = rowOffset + x * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        if (r < 248 || g < 248 || b < 248) {
          ink += (255 - r) + (255 - g) + (255 - b);
        }
      }
      const distPenalty = Math.abs(y - targetY) * 0.5;
      if (ink + distPenalty < bestInk) {
        bestInk = ink + distPenalty;
        bestY = y;
      }
      if (ink === 0 && Math.abs(y - targetY) <= 4) return y;
    }
    return bestY;
  } catch {
    return targetY;
  }
}

/**
 * Renders a target DOM element using the browser's OWN native SVG foreignObject
 * paint engine (via html-to-image) for 0.0px text-baseline drift, crisp table
 * borders, perfect checkbox alignment, and sharp Kannada/English typography.
 * Automatically falls back to html2canvas if SVG foreignObject is blocked.
 */
async function renderElementToCrispCanvas(target: HTMLElement): Promise<HTMLCanvasElement> {
  const width = Math.max(1, Math.ceil(target.scrollWidth || target.getBoundingClientRect().width));
  const height = Math.max(1, Math.ceil(target.scrollHeight || target.getBoundingClientRect().height));
  try {
    const canvas = await toCanvas(target, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      width,
      height,
      cacheBust: false,
      skipAutoScale: true,
      style: {
        position: 'static',
        left: '0',
        top: '0',
        margin: '0',
      },
    });
    if (canvas && canvas.width > 10 && canvas.height > 10) {
      return canvas;
    }
  } catch (err) {
    console.warn('Native SVG capture fallback to html2canvas:', err);
  }

  return html2canvas(target, {
    scale: 2,
    useCORS: true,
    allowTaint: false,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: width,
  });
}

function addCanvasToPdfPages(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  isFirstPage: boolean,
  fitSinglePage: boolean,
  cssHeight: number,
  atomicBlocks: AtomicBlock[],
  marginTopMm: number,
  marginBottomMm: number,
  marginSideMm: number
): void {
  const pageW = pdf.internal.pageSize.getWidth(); // 210mm
  const pageH = pdf.internal.pageSize.getHeight(); // 297mm
  const usableW = pageW - marginSideMm * 2;
  const usableH = pageH - marginTopMm - marginBottomMm;

  const imgW = canvas.width;
  const imgH = canvas.height;
  if (imgW <= 0 || imgH <= 0) return;

  const aspectH = (imgH * usableW) / imgW;

  if (fitSinglePage || aspectH <= usableH + 3) {
    if (!isFirstPage) pdf.addPage();
    let drawW = usableW;
    let drawH = aspectH;
    if (drawH > usableH) {
      const ratio = usableH / drawH;
      drawW = usableW * ratio;
      drawH = usableH;
    }
    const x = (pageW - drawW) / 2;
    const data = canvas.toDataURL('image/jpeg', 0.94);
    pdf.addImage(data, 'JPEG', x, marginTopMm, drawW, drawH, undefined, 'FAST');
    return;
  }

  const effectiveCssH = Math.max(1, cssHeight);
  const pxPerCssPx = imgH / effectiveCssH;
  const pageContentCssH = (imgW * usableH) / (usableW * pxPerCssPx);
  const slices = computeSmartPageSlices(effectiveCssH, pageContentCssH, atomicBlocks);

  let prevCanvasY = 0;
  for (let s = 0; s < slices.length; s += 1) {
    const isLast = s === slices.length - 1;
    const startY = s === 0 ? 0 : prevCanvasY;
    const rawEndY = isLast ? imgH : Math.min(imgH, Math.round(slices[s].endCssY * pxPerCssPx));
    const endY = isLast ? imgH : snapToCleanWhiteRow(canvas, rawEndY, startY);
    const chunkH = endY - startY;
    if (chunkH <= 6) continue;

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = imgW;
    sliceCanvas.height = chunkH;
    const sCtx = sliceCanvas.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#ffffff';
      sCtx.fillRect(0, 0, imgW, chunkH);
      sCtx.drawImage(canvas, 0, startY, imgW, chunkH, 0, 0, imgW, chunkH);

      if (!isFirstPage || s > 0) pdf.addPage();
      let drawW = usableW;
      let drawH = (chunkH * usableW) / imgW;
      if (drawH > usableH) {
        const ratio = usableH / drawH;
        drawW = usableW * ratio;
        drawH = usableH;
      }
      const x = (pageW - drawW) / 2;
      const data = sliceCanvas.toDataURL('image/jpeg', 0.94);
      pdf.addImage(data, 'JPEG', x, marginTopMm, drawW, drawH, undefined, 'FAST');
    }
    prevCanvasY = endY;
  }
}

/**
 * Generates and downloads a razor-sharp multi-page A4 .pdf file using native
 * browser SVG rendering (zero line/text misalignment!), smart image-edge
 * shrinking/pagination, and crisp vector Page X of Y footers.
 */
export async function downloadHtmlAsPdf(params: {
  html: string;
  filename: string;
  fitSinglePage?: boolean;
  stampFooter?: boolean;
  footerRightText?: string;
}): Promise<void> {
  const {
    html,
    filename,
    fitSinglePage = false,
    stampFooter = true,
    footerRightText,
  } = params;
  if (typeof document === 'undefined') return;

  const safeFile = sanitizePdfFilename(filename);
  const inlinedHtml = await inlineImagesInHtml(html);
  const parsed = new DOMParser().parseFromString(inlinedHtml, 'text/html');

  const stageId = 'smartlearn-pdf-stage';
  const styleId = 'smartlearn-pdf-stage-style';
  document.getElementById(stageId)?.remove();
  document.getElementById(styleId)?.remove();

  const rawStyles = Array.from(parsed.querySelectorAll('style'))
    .map((s) => s.textContent || '')
    .join('\n');
  const { scopedCss } = scopePrintCss(rawStyles, stageId);
  const safetyScoped = scopePrintCss(PRINT_BREAK_SAFETY_CSS, stageId).scopedCss;

  const stage = document.createElement('div');
  stage.id = stageId;
  // Mount at exact A4 width (794px @ 96dpi) offscreen inside main doc so browser
  // paints native typography, tables, and borders with 0.0px baseline drift.
  stage.style.position = 'fixed';
  stage.style.left = '-20000px';
  stage.style.top = '0';
  stage.style.width = '794px';
  stage.style.background = '#ffffff';
  stage.style.padding = '12px 16px';
  stage.style.pointerEvents = 'none';
  stage.style.zIndex = '-1';
  stage.innerHTML = parsed.body ? parsed.body.innerHTML : inlinedHtml;
  stage.querySelectorAll('.toolbar, .no-print').forEach((el) => el.remove());

  // When vector footers are stamped by jsPDF, hide HTML .footer-note to prevent
  // duplicate or clipped bottom footers.
  if (stampFooter) {
    stage.querySelectorAll<HTMLElement>('.footer-note').forEach((el) => {
      el.style.display = 'none';
    });
  }

  const styleEl = document.createElement('style');
  styleEl.id = styleId;
  styleEl.textContent = `
    ${RESET_ISOLATION_CSS(stageId)}
    #${stageId} .a4-sheet {
      max-height: none !important;
      overflow: visible !important;
      min-height: 0 !important;
      max-width: none !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      box-shadow: none !important;
      border: none !important;
    }
    #${stageId} .sheet {
      box-shadow: none !important;
      border: none !important;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    ${scopedCss}
    ${safetyScoped}
  `;

  document.head.appendChild(styleEl);
  document.body.appendChild(stage);

  try {
    await waitForAssets(document, stage);

    const explicitSheets = Array.from(
      stage.querySelectorAll<HTMLElement>('.a4-sheet, .sheet, .ws-sheet, .pack-sheet, .print-sheet, .page')
    ).filter((el) => el.offsetHeight > 40);

    const targets = explicitSheets.length > 0 ? explicitSheets : [stage];

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const marginSideMm = fitSinglePage ? 5 : 7;
    const marginTopMm = fitSinglePage ? 5 : 7;
    const marginBottomMm = stampFooter ? 12 : 7;
    const usableW = pageW - marginSideMm * 2;
    const usableH = pageH - marginTopMm - marginBottomMm;

    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i];
      const shouldFitOne = fitSinglePage && targets.length === 1;
      const targetCssW = Math.max(1, target.scrollWidth || target.getBoundingClientRect().width || 762);
      const pageContentCssH = (targetCssW * usableH) / usableW;

      // Shrink only images that would get clipped right at a page bottom edge
      if (!shouldFitOne) {
        smartShrinkImagesAtPageEdges(target, pageContentCssH);
        await new Promise<void>((resolve) =>
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
        );
      }

      const targetCssH = Math.max(1, target.scrollHeight || target.getBoundingClientRect().height);
      const atomicBlocks = measureAtomicBlocks(target);
      const canvas = await renderElementToCrispCanvas(target);

      addCanvasToPdfPages(
        pdf,
        canvas,
        i === 0,
        shouldFitOne,
        targetCssH,
        atomicBlocks,
        marginTopMm,
        marginBottomMm,
        marginSideMm
      );
    }

    // Stamp razor-sharp vector footers cleanly inside the bottom margin of every page
    if (stampFooter) {
      const totalPages = pdf.getNumberOfPages();
      for (let p = 1; p <= totalPages; p += 1) {
        pdf.setPage(p);
        pdf.setDrawColor(203, 213, 225);
        pdf.setLineWidth(0.25);
        pdf.line(marginSideMm, pageH - 9, pageW - marginSideMm, pageH - 9);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8.5);
        pdf.setTextColor(71, 85, 105);
        pdf.text(`Page ${p} of ${totalPages}`, marginSideMm, pageH - 5.2);
        const rightLabel =
          p < totalPages
            ? 'P.T.O. (Please Turn Over) ->'
            : footerRightText || '';
        if (rightLabel) {
          pdf.text(rightLabel, pageW - marginSideMm, pageH - 5.2, { align: 'right' });
        }
      }
    }

    pdf.save(safeFile);
  } catch (err) {
    console.warn('Direct PDF export fallback to system print dialog:', err);
    await printHtmlViaIframeWaitImages(inlinedHtml);
  } finally {
    styleEl.remove();
    stage.remove();
  }
}
