import {
  calculateLoPerformanceAnalysis,
  formatGroupMarksFormula,
  splitGroupsForTwoPages,
  type GeneratedEnglishPaper,
  type GeneratedQuestionGroup,
  type GeneratedSubQuestion,
} from './class1EnglishPaperEngine';
import type { ImageFocusCrop } from './tieredUnitTestBuilder';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from './pdfExport';
import { KARNATAKA_SEAL_URL, renderKarnatakaSchoolSealDataUrl } from './certificateGenerator';

export type ExamPageLayout = '2page' | '1page';

function esc(raw: string | number | undefined): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slug(raw: string): string {
  return (raw || 'paper')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function paperFilePrefix(paper: GeneratedEnglishPaper): string {
  const cls = slug(`class-${paper.className || '1'}`);
  const subj = slug(paper.subjectName || 'subject');
  return `${cls}-${subj}-${slug(paper.title)}`;
}

function imgKey(url: string, focus?: ImageFocusCrop): string {
  if (!focus) return url;
  return `${url}#${Math.round(focus.x)}_${Math.round(focus.y)}_${Math.round(focus.zoom * 10)}_${focus.showHighlight ? 1 : 0}`;
}

async function cropImageToDataUrl(url: string, focus?: ImageFocusCrop): Promise<string> {
  if (url.startsWith('data:') && !focus) return url;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = url;
    });
    const outW = 320;
    const outH = 240;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return url;

    if (focus && focus.zoom > 1.05) {
      const z = Math.min(4.6, Math.max(1.2, focus.zoom));
      const sw = img.naturalWidth / z;
      const sh = img.naturalHeight / z;
      const cx = (focus.x / 100) * img.naturalWidth;
      const cy = (focus.y / 100) * img.naturalHeight;
      const sx = Math.min(img.naturalWidth - sw, Math.max(0, cx - sw / 2));
      const sy = Math.min(img.naturalHeight - sh, Math.max(0, cy - sh / 2));
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      if (focus.showHighlight) {
        const rx = ((cx - sx) / sw) * outW;
        const ry = ((cy - sy) / sh) * outH;
        const clampedX = Math.min(outW - 34, Math.max(34, rx));
        const clampedY = Math.min(outH - 34, Math.max(34, ry));
        ctx.save();
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 48, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#E11D48';
        ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.drawImage(img, 0, 0, outW, outH);
    }
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return url;
  }
}

async function resolvePaperImages(paper: GeneratedEnglishPaper): Promise<Map<string, string>> {
  const entries = new Map<string, { url: string; focus?: ImageFocusCrop }>();
  for (const g of paper.groups) {
    for (const q of g.items) {
      if (q.imageUrl) {
        const k = imgKey(q.imageUrl, q.imageFocus);
        if (!entries.has(k)) entries.set(k, { url: q.imageUrl, focus: q.imageFocus });
      }
      for (const p of q.matchPairs || []) {
        if (p.imageUrl) {
          const k = imgKey(p.imageUrl, p.imageFocus);
          if (!entries.has(k)) entries.set(k, { url: p.imageUrl, focus: p.imageFocus });
        }
      }
    }
  }
  const map = new Map<string, string>();
  await Promise.all(
    Array.from(entries.entries()).map(async ([k, { url, focus }]) => {
      map.set(k, await cropImageToDataUrl(url, focus));
    })
  );
  return map;
}

/** Triggers print-to-PDF via a hidden iframe AFTER waiting for all images. */
function printHtmlViaIframe(html: string): void {
  void printHtmlViaIframeWaitImages(html);
}

/** Downloads an editable Microsoft Word-compatible .doc file. */
function downloadWordDoc(
  filename: string,
  bodyHtml: string,
  title: string,
  pageLayout: ExamPageLayout = '2page'
): void {
  const isOne = pageLayout === '1page';
  const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${esc(title)}</title>
<!--[if gte mso 9]><xml>
<w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument>
</xml><![endif]-->
<style>
  @page { size: A4 portrait; margin: ${isOne ? '7mm 9mm' : '10mm 11mm'}; }
  body { font-family: Arial, "Noto Sans Kannada", Calibri, sans-serif; color: #111; font-size: ${isOne ? '8pt' : '12pt'}; line-height: ${isOne ? '1.22' : '1.42'}; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 0.75pt solid #475569; padding: ${isOne ? '2pt 4pt' : '4.5pt 6pt'}; text-align: left; vertical-align: middle; font-size: ${isOne ? '7.2pt' : '10.5pt'}; }
  .header-box { padding: ${isOne ? '2pt 2pt 4pt' : '3pt 2pt 6pt'}; margin-bottom: ${isOne ? '4pt' : '8pt'}; text-align: center; }
  .hdr-tbl { width: 100%; border-collapse: collapse; border: none; margin-bottom: ${isOne ? '2pt' : '4pt'}; }
  .hdr-tbl td { border: none; padding: 0; vertical-align: middle; }
  .hdr-logo-cell { width: ${isOne ? '40pt' : '50pt'}; text-align: left; }
  .hdr-text-cell { text-align: center; padding: 0 4pt; }
  .hdr-spacer-cell { width: ${isOne ? '40pt' : '50pt'}; }
  .school-seal { width: ${isOne ? '36pt' : '46pt'}; height: ${isOne ? '36pt' : '46pt'}; display: block; }
  .school { font-size: ${isOne ? '10.5pt' : '13.5pt'}; font-weight: bold; text-align: center; margin: 0 0 1.5pt; letter-spacing: 0.4pt; text-transform: uppercase; color: #0B3C7D; }
  .school-addr { font-size: ${isOne ? '7.2pt' : '9pt'}; font-weight: bold; text-align: center; margin: 0 0 2pt; color: #334155; }
  .paper-title { font-size: ${isOne ? '8pt' : '10pt'}; font-weight: bold; text-align: center; margin: 0 0 2pt; color: #1e293b; }
  .meta-row td { border: none; border-top: 0.5pt solid #cbd5e1; padding: ${isOne ? '1.5pt 3pt' : '3pt 4pt'}; font-size: ${isOne ? '7.5pt' : '9.5pt'}; }
  .marks-box-tbl th, .marks-box-tbl td { border: 0.75pt solid #334155; padding: ${isOne ? '1.5pt 2pt' : '3.5pt 3pt'}; text-align: center; font-size: ${isOne ? '7pt' : '9pt'}; }
  .marks-box-tbl th { background: #f1f5f9; font-weight: bold; }
  .qno-head { background: #f1f5f9; border-top: 1pt solid #0f172a; border-bottom: 0.75pt solid #475569; padding: ${isOne ? '2pt 5pt' : '4.5pt 7pt'}; margin: ${isOne ? '4pt 0 2pt' : '10pt 0 5pt'}; font-weight: bold; font-size: ${isOne ? '8pt' : '12pt'}; }
  .q-block { margin-bottom: ${isOne ? '2.5pt' : '8pt'}; page-break-inside: avoid; }
  .write-line { border-bottom: 0.75pt dotted #334155; height: ${isOne ? '11pt' : '20pt'}; margin: ${isOne ? '1pt 0 2pt 12pt' : '3pt 0 5pt 16pt'}; }
  .draw-box { border: 1pt dashed #475569; height: ${isOne ? '46pt' : '108pt'}; margin: 4pt 0 4pt 12pt; text-align: center; color: #64748b; font-size: ${isOne ? '7pt' : '9.5pt'}; padding-top: ${isOne ? '18pt' : '46pt'}; }
  .opts { margin: ${isOne ? '1pt 0 1pt 12pt' : '3pt 0 4pt 16pt'}; font-size: ${isOne ? '7.5pt' : '11pt'}; }
  .word-bank { border: 0.75pt dashed #64748b; padding: 3pt 6pt; margin: 3pt 0; font-size: ${isOne ? '7pt' : '10pt'}; }
  .passage { border: 0.75pt solid #94a3b8; background: #f8fafc; padding: ${isOne ? '3pt 5pt' : '5pt 8pt'}; margin: 3pt 0 4pt; font-style: italic; font-size: ${isOne ? '7.5pt' : '10.5pt'}; }
  .sig-tbl td { border: none; padding-top: ${isOne ? '10pt' : '22pt'}; text-align: center; font-size: ${isOne ? '7.5pt' : '9.5pt'}; font-weight: bold; }
  .page-break { page-break-before: always; }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;

  const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.doc') ? filename : `${filename}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function buildExamPageCss(layout: ExamPageLayout): string {
  const isOne = layout === '1page';
  return `
  @page { size: A4 portrait; margin: ${isOne ? '6mm 8mm' : '8mm 9mm 10mm'}; }
  * { box-sizing: border-box; }
  body {
    font-family: Arial, Helvetica, "Noto Sans Kannada", sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 0;
    font-size: ${isOne ? '8pt' : '12pt'};
    line-height: ${isOne ? '1.24' : '1.42'};
    background: #ffffff;
  }
  .a4-sheet {
    width: 100%;
    max-width: ${isOne ? '194mm' : '192mm'};
    margin: 0 auto;
    display: block;
  }
  .a4-sheet.has-break {
    page-break-after: always;
    break-after: page;
  }
  .sheet-body { display: block; }
  .exam-header {
    padding: ${isOne ? '2px 2px 4px' : '2px 2px 6px'};
    margin-bottom: ${isOne ? '4px' : '8px'};
  }
  .exam-header-top {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: ${isOne ? '8px' : '12px'};
    margin-bottom: ${isOne ? '3px' : '5px'};
  }
  .exam-header-text {
    flex: 1;
    min-width: 0;
    text-align: center;
  }
  .exam-header-spacer {
    width: ${isOne ? '44px' : '56px'};
    flex-shrink: 0;
  }
  .exam-seal-img {
    width: ${isOne ? '44px' : '56px'};
    height: ${isOne ? '44px' : '56px'};
    border-radius: 999px;
    object-fit: contain;
    display: block;
    flex-shrink: 0;
  }
  .school-name {
    font-size: ${isOne ? '11.5pt' : '14.5pt'};
    font-weight: 700;
    text-align: center;
    letter-spacing: 0.4px;
    line-height: 1.25;
    margin: 0 0 1px;
    text-transform: uppercase;
    color: #0B3C7D;
  }
  .school-address {
    font-size: ${isOne ? '7.5pt' : '9.5pt'};
    font-weight: 600;
    text-align: center;
    line-height: 1.3;
    margin: 0 0 3px;
    color: #334155;
    white-space: pre-line;
  }
  .paper-title {
    font-size: ${isOne ? '8pt' : '10.5pt'};
    font-weight: 700;
    text-align: center;
    letter-spacing: 0.3px;
    line-height: 1.3;
    margin: ${isOne ? '1px 0 3px' : '2px 0 6px'};
    color: #1e293b;
  }
  .meta-grid {
    width: 100%;
    border-collapse: collapse;
    font-size: ${isOne ? '7.2pt' : '9.5pt'};
    line-height: 1.35;
    margin-top: 2px;
  }
  .meta-grid td {
    padding: ${isOne ? '2px 3px' : '3.5px 4px'};
    border-top: 1px solid #cbd5e1;
    vertical-align: middle;
  }
  .meta-grid strong { color: #0f172a; }
  .lessons-line {
    font-size: ${isOne ? '6.6pt' : '8.5pt'};
    color: #334155;
    margin: 3px 0 0;
    text-align: center;
    border-top: 1px solid #e2e8f0;
    padding-top: 2px;
  }
  .marks-summary-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: ${isOne ? '4px' : '6px'};
    font-size: ${isOne ? '6.8pt' : '9pt'};
  }
  .marks-summary-tbl th, .marks-summary-tbl td {
    border: 1px solid #334155;
    padding: ${isOne ? '2px 3px' : '4px 4px'};
    text-align: center;
    vertical-align: middle;
    line-height: 1.3;
  }
  .marks-summary-tbl th { background: #f1f5f9; font-weight: 700; }
  .running-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #0f172a;
    padding-bottom: 4px;
    margin-bottom: 10px;
    font-size: 9pt;
    font-weight: 700;
    color: #1e293b;
  }
  .qno-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    border-top: 1.5px solid #0f172a;
    border-bottom: 1px solid #475569;
    padding: ${isOne ? '3px 5px' : '5px 8px'};
    margin: ${isOne ? '5px 0 3px' : '12px 0 7px'};
    background: #f1f5f9;
    font-size: ${isOne ? '8pt' : '12pt'};
    font-weight: 700;
    line-height: 1.35;
    page-break-after: avoid;
    break-after: avoid;
  }
  .qno-formula {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    font-size: ${isOne ? '7.8pt' : '11pt'};
    color: #0f172a;
  }
  .q-item {
    margin-bottom: ${isOne ? '3px' : '10px'};
    padding-bottom: ${isOne ? '1px' : '3px'};
    page-break-inside: avoid;
    break-inside: avoid;
    font-size: ${isOne ? '8pt' : '12pt'};
    line-height: ${isOne ? '1.24' : '1.42'};
  }
  .q-row {
    display: flex;
    gap: ${isOne ? '7px' : '10px'};
    align-items: flex-start;
  }
  .q-img {
    width: ${isOne ? '72px' : '96px'};
    height: ${isOne ? '52px' : '74px'};
    object-fit: cover;
    border: 1px solid #64748b;
    border-radius: 3px;
    flex-shrink: 0;
  }
  .q-body { flex: 1; min-width: 0; }
  .q-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
    font-size: ${isOne ? '8pt' : '12pt'};
    line-height: ${isOne ? '1.24' : '1.42'};
  }
  .q-marks {
    font-size: ${isOne ? '7.4pt' : '10.5pt'};
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }
  .passage-box {
    border: 1px solid #94a3b8;
    background: #f8fafc;
    padding: ${isOne ? '3px 6px' : '6px 10px'};
    margin: ${isOne ? '2px 0 3px' : '5px 0 6px'};
    font-style: italic;
    font-size: ${isOne ? '7.5pt' : '10.5pt'};
    line-height: 1.45;
  }
  .word-bank {
    border: 1px dashed #64748b;
    padding: ${isOne ? '2px 5px' : '4px 8px'};
    margin: ${isOne ? '2px 0' : '4px 0'};
    font-size: ${isOne ? '7pt' : '10pt'};
    color: #1e293b;
  }
  .draw-box {
    border: 1.5px dashed #475569;
    border-radius: 5px;
    background: #ffffff;
    height: ${isOne ? '56px' : '138px'};
    margin: ${isOne ? '3px 0 2px 12px' : '8px 0 6px 14px'};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: ${isOne ? '7pt' : '10pt'};
    color: #64748b;
  }
  .opts-inline {
    display: block;
    margin: ${isOne ? '2px 0 0 12px' : '5px 0 2px 16px'};
    font-size: ${isOne ? '7.6pt' : '11pt'};
    line-height: 1.5;
  }
  .opt-item {
    display: inline-block;
    margin-right: ${isOne ? '12px' : '18px'};
    margin-bottom: 2px;
    white-space: nowrap;
    vertical-align: middle;
  }
  .opt-box {
    display: inline-block;
    width: ${isOne ? '8px' : '11px'};
    height: ${isOne ? '8px' : '11px'};
    border: 1.2px solid #1e293b;
    margin-right: 4px;
    vertical-align: -1.5px;
    background: #ffffff;
  }
  .write-line {
    border-bottom: 1px dotted #334155;
    height: ${isOne ? '12px' : '25px'};
    margin: ${isOne ? '1px 0 2px 12px' : '2px 0 4px 16px'};
  }
  .compact-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${isOne ? '2px 14px' : '4px 16px'};
  }
  table.data-table {
    width: 100%;
    border-collapse: collapse;
    margin: ${isOne ? '3px 0' : '6px 0'};
    font-size: ${isOne ? '7.4pt' : '10.5pt'};
    line-height: 1.38;
  }
  table.data-table th, table.data-table td {
    border: 1px solid #475569;
    padding: ${isOne ? '2.5px 5px' : '5.5px 7px'};
    text-align: left;
    vertical-align: middle;
  }
  table.data-table th {
    background: #f1f5f9;
    font-weight: 700;
  }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .ctr { text-align: center; }
  .match-cell { display: flex; align-items: center; gap: 6px; }
  .match-img {
    width: ${isOne ? '32px' : '46px'};
    height: ${isOne ? '24px' : '35px'};
    object-fit: cover;
    border: 1px solid #94a3b8;
    border-radius: 2px;
    flex-shrink: 0;
  }
  .all-best {
    text-align: center;
    font-size: ${isOne ? '8pt' : '10.5pt'};
    font-weight: 700;
    letter-spacing: 1px;
    margin-top: ${isOne ? '6px' : '16px'};
    color: #0f172a;
  }
  .sig-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    margin-top: ${isOne ? '16px' : '34px'};
    padding-top: 2px;
    font-size: ${isOne ? '7.4pt' : '9.5pt'};
    font-weight: 700;
    text-align: center;
    color: #1e293b;
  }
  .sig-line {
    border-top: 1px solid #334155;
    padding-top: 4px;
  }
  .footer-note {
    margin-top: ${isOne ? '4px' : '10px'};
    border-top: 1px solid #cbd5e1;
    padding-top: 4px;
    font-size: ${isOne ? '7pt' : '8.5pt'};
    color: #475569;
    display: flex;
    justify-content: space-between;
  }
`;
}

const SHARED_A4_CSS = buildExamPageCss('2page');

function renderMarksSummaryBoxHtml(paper: GeneratedEnglishPaper): string {
  const thCells = paper.groups.map((g) => `<th>${esc(g.romanNumeral)}</th>`).join('');
  const maxCells = paper.groups.map((g) => `<td>${g.totalMarks}</td>`).join('');
  const blankCells = paper.groups.map(() => `<td style="height:14px;">&nbsp;</td>`).join('');
  return `
    <table class="marks-summary-tbl marks-box-tbl">
      <tr>
        <th style="text-align:left;width:62px;">Q.NO</th>
        ${thCells}
        <th style="width:52px;">TOTAL</th>
      </tr>
      <tr>
        <td style="text-align:left;font-weight:700;">Max. Marks</td>
        ${maxCells}
        <td><strong>${paper.totalMarks}</strong></td>
      </tr>
      <tr>
        <td style="text-align:left;font-weight:700;">Obtained</td>
        ${blankCells}
        <td>&nbsp;</td>
      </tr>
    </table>`;
}

function resolveSealFallbackUrl(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${KARNATAKA_SEAL_URL.startsWith('/') ? '' : '/'}${KARNATAKA_SEAL_URL}`;
  }
  return KARNATAKA_SEAL_URL;
}

async function resolveSchoolSealDataUrl(schoolName: string): Promise<string> {
  try {
    return await renderKarnatakaSchoolSealDataUrl((schoolName || '').trim() || 'My School', 512);
  } catch {
    return '';
  }
}

function renderSchoolHeaderHtml(
  paper: GeneratedEnglishPaper,
  subtitleOverride?: string,
  includeMarksBox = false,
  logoDataUrl?: string
): string {
  const sealSrc = logoDataUrl || resolveSealFallbackUrl();
  const addr = (paper.schoolAddress || '').trim();
  return `
    <div class="exam-header">
      <div class="exam-header-top">
        <img class="exam-seal-img" src="${esc(sealSrc)}" alt="${esc(paper.schoolName)} seal" />
        <div class="exam-header-text">
          <div class="school-name">${esc(paper.schoolName)}</div>
          ${addr ? `<div class="school-address">${esc(addr)}</div>` : ''}
          <div class="paper-title">${esc(subtitleOverride || paper.title)}</div>
        </div>
        <div class="exam-header-spacer" aria-hidden="true"></div>
      </div>
      <table class="meta-grid">
        <tr>
          <td><strong>CLASS:</strong> ${esc(paper.className)}</td>
          <td style="text-align:center;"><strong>SUBJECT:</strong> ${esc(paper.subjectName)}</td>
          <td style="text-align:right;"><strong>ACADEMIC YEAR:</strong> ${esc(paper.academicYear)}</td>
        </tr>
        <tr>
          <td colspan="2"><strong>Student Name:</strong> ____________________________ &nbsp;&nbsp; <strong>Roll No.:</strong> ______</td>
          <td style="text-align:right;"><strong>Date:</strong> ${esc(paper.paperDate || '____________')}</td>
        </tr>
        <tr>
          <td colspan="2"><strong>Time:</strong> ${esc(paper.timeLabel)}</td>
          <td style="text-align:right;"><strong>Max. Marks:</strong> ${paper.totalMarks}</td>
        </tr>
      </table>
      ${includeMarksBox ? renderMarksSummaryBoxHtml(paper) : ''}
    </div>`;
}

function formatSubLabel(q: GeneratedSubQuestion, idxInGroup: number, useAlpha: boolean): string {
  if (useAlpha) {
    return `${q.questionNumber}. (${String.fromCharCode(97 + idxInGroup)})`;
  }
  return `${q.questionNumber}.`;
}

function renderGroupBlockHtml(
  group: GeneratedQuestionGroup,
  paper: GeneratedEnglishPaper,
  imgMap: Map<string, string>,
  forWord: boolean,
  pageLayout: ExamPageLayout
): string {
  const isOne = pageLayout === '1page';
  const formula = formatGroupMarksFormula(group);
  const canCompactTwoCol =
    isOne &&
    group.items.length >= 3 &&
    group.items.every(
      (it) =>
        !it.imageUrl &&
        !it.passageText &&
        it.questionType !== 'match_pairs' &&
        (it.questionType === 'true_false' ||
          it.questionType === 'missing_letters' ||
          it.questionType === 'unscramble' ||
          it.questionType === 'opposites' ||
          it.questionType === 'word_meaning')
    );

  const itemsHtml = group.items
    .map((q, idx) => {
      const label = formatSubLabel(q, idx, paper.useAlphaSubLabels);
      const markText = `[${q.marks}]`;
      const resolvedImg = q.imageUrl ? imgMap.get(imgKey(q.imageUrl, q.imageFocus)) || q.imageUrl : '';

      if (q.questionType === 'match_pairs' && q.matchPairs?.length) {
        const shuffledRight = [...q.matchPairs]
          .map((p, pi) => ({ right: p.right, key: (pi * 3 + 1) % q.matchPairs!.length }))
          .sort((a, b) => a.key - b.key);
        const rows = q.matchPairs
          .map((p, pi) => {
            const pImg = p.imageUrl
              ? imgMap.get(imgKey(p.imageUrl, p.imageFocus)) || p.imageUrl
              : '';
            const rItem = shuffledRight[pi];
            return `
              <tr>
                <td>
                  ${forWord
                    ? `${pImg ? `<img src="${esc(pImg)}" alt="${esc(p.left)}" width="36" height="27" style="vertical-align:middle;margin-right:4pt;border:0.5pt solid #94a3b8;" />` : ''}<strong>${pi + 1}.</strong> ${esc(p.left)}`
                    : `<div class="match-cell">${pImg ? `<img src="${esc(pImg)}" alt="${esc(p.left)}" class="match-img" />` : ''}<span><strong>${pi + 1}.</strong> ${esc(p.left)}</span></div>`}
                </td>
                <td class="ctr">( &nbsp;&nbsp; )</td>
                <td><strong>${String.fromCharCode(97 + pi)})</strong> ${esc(rItem.right)}</td>
                <td class="ctr">1</td>
              </tr>`;
          })
          .join('');

        return `
          <div class="q-item">
            <div class="q-top">
              <span><strong>${esc(label)}</strong> ${esc(q.prompt)}</span>
              <span class="q-marks">${esc(markText)}</span>
            </div>
            <table class="data-table">
              <thead>
                <tr>
                  <th>Column A</th>
                  <th class="ctr" style="width:52px;">Ans</th>
                  <th>Column B</th>
                  <th class="ctr" style="width:38px;">M</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`;
      }

      const passageHtml = q.passageText
        ? `<div class="passage-box">${esc(q.passageText)}</div>`
        : '';
      const wbHtml = q.wordBank?.length
        ? `<div class="word-bank"><strong>Word Bank:</strong> ${q.wordBank.map(esc).join(' &nbsp;|&nbsp; ')}</div>`
        : '';

      const isOptionType = Boolean(
        q.options?.length &&
          (q.questionType === 'mcq' ||
            q.questionType === 'beginning_sound' ||
            q.questionType === 'capital_small_match' ||
            q.questionType === 'rhyming' ||
            q.questionType === 'true_false' ||
            q.questionType === 'passage_comprehension')
      );

      let responseHtml = '';
      if (q.questionType === 'drawing') {
        responseHtml = forWord
          ? `<div class="draw-box">Draw and colour neatly here</div>`
          : `<div class="draw-box">Draw &amp; colour neatly in this box</div>`;
      } else if (isOptionType && q.options?.length) {
        if (forWord) {
          responseHtml = `<div class="opts">${q.options.map((opt, oi) => `☐ (${String.fromCharCode(97 + oi)}) ${esc(opt)}`).join(' &nbsp;&nbsp; ')}</div>`;
        } else {
          responseHtml = `<div class="opts-inline">${q.options.map((opt, oi) => `<span class="opt-item"><span class="opt-box"></span><strong>${String.fromCharCode(97 + oi)})</strong> ${esc(opt)}</span>`).join('')}</div>`;
        }
      } else {
        const lineCount = isOne
          ? Math.min(q.marks >= 2 ? 1 : 1, q.linesForAnswer || 1)
          : Math.min(2, q.linesForAnswer || (q.marks >= 2 ? 2 : 1));
        responseHtml = Array.from({ length: lineCount })
          .map(() => `<div class="write-line"></div>`)
          .join('');
      }

      return `
        <div class="${forWord ? 'q-block' : 'q-item'}">
          <div class="q-row">
            ${resolvedImg ? `<img src="${esc(resolvedImg)}" alt="Question illustration" class="q-img" width="${isOne ? 72 : 96}" height="${isOne ? 52 : 74}" />` : ''}
            <div class="q-body">
              <div class="q-top">
                <span><strong>${esc(label)}</strong> ${esc(q.prompt)}</span>
                <span class="q-marks">${esc(markText)}</span>
              </div>
              ${passageHtml}
              ${wbHtml}
              ${responseHtml}
            </div>
          </div>
        </div>`;
    })
    .join('');

  const headingClass = forWord ? 'qno-head' : 'qno-heading';
  return `
    <div class="${headingClass}">
      <span>${esc(group.heading)}. ${esc(group.instruction)}</span>
      <span class="qno-formula" ${forWord ? 'style="float:right;"' : ''}>${esc(formula)}</span>
    </div>
    <div${canCompactTwoCol && !forWord ? ' class="compact-two-col"' : ''}>${itemsHtml}</div>`;
}

function renderExamClosingHtml(): string {
  return `
    <div class="all-best">*** ALL THE BEST ***</div>
    <div class="sig-row">
      <div class="sig-line">Class Teacher Signature</div>
      <div class="sig-line">Parent / Guardian Signature</div>
      <div class="sig-line">Headmaster Signature</div>
    </div>`;
}

function buildStudentBodyHtml(
  paper: GeneratedEnglishPaper,
  imgMap: Map<string, string>,
  forWord = false,
  pageLayout: ExamPageLayout = '2page',
  includeHeader = true,
  logoDataUrl?: string
): string {
  const sealSrc = logoDataUrl || resolveSealFallbackUrl();
  const addr = (paper.schoolAddress || '').trim();
  const header = !includeHeader
    ? ''
    : forWord
      ? `<div class="header-box">
           <table class="hdr-tbl">
             <tr>
               <td class="hdr-logo-cell"><img class="school-seal" src="${esc(sealSrc)}" alt="${esc(paper.schoolName)} seal" /></td>
               <td class="hdr-text-cell">
                 <p class="school">${esc(paper.schoolName)}</p>
                 ${addr ? `<p class="school-addr">${esc(addr)}</p>` : ''}
                 <p class="paper-title">${esc(paper.title)}</p>
               </td>
               <td class="hdr-spacer-cell"></td>
             </tr>
           </table>
           <table>
             <tr class="meta-row">
               <td><b>CLASS:</b> ${esc(paper.className)}</td>
               <td style="text-align:center;"><b>SUBJECT:</b> ${esc(paper.subjectName)}</td>
               <td style="text-align:right;"><b>ACADEMIC YEAR:</b> ${esc(paper.academicYear)}</td>
             </tr>
             <tr class="meta-row">
               <td colspan="2"><b>Student Name:</b> ______________________ &nbsp; <b>Roll No.:</b> _____</td>
               <td style="text-align:right;"><b>Date:</b> ${esc(paper.paperDate || '____________')}</td>
             </tr>
             <tr class="meta-row">
               <td colspan="2"><b>Time:</b> ${esc(paper.timeLabel)}</td>
               <td style="text-align:right;"><b>Max. Marks:</b> ${paper.totalMarks}</td>
             </tr>
           </table>
           ${renderMarksSummaryBoxHtml(paper)}
         </div>`
      : renderSchoolHeaderHtml(paper, undefined, true, logoDataUrl);

  const closingHtml = forWord
    ? `<p style="text-align:center;font-weight:bold;margin:8pt 0 2pt;font-size:8.5pt;">*** ALL THE BEST ***</p>
       <table class="sig-tbl"><tr><td>_________________<br/>Class Teacher</td><td>_________________<br/>Parent / Guardian</td><td>_________________<br/>Headmaster</td></tr></table>`
    : renderExamClosingHtml();

  if (pageLayout === '1page') {
    const allGroupsHtml = paper.groups
      .map((g) => renderGroupBlockHtml(g, paper, imgMap, forWord, '1page'))
      .join('');
    return `
      <div class="a4-sheet">
        <div class="sheet-body">
          ${header}
          ${allGroupsHtml}
          ${closingHtml}
        </div>
        <div class="footer-note">
          <span>Page 1 of 1</span>
          <span>Total Marks: ${paper.totalMarks}</span>
        </div>
      </div>`;
  }

  // For Word 2-page export keep explicit page split; for PDF/Print flow naturally
  // so main Q.NO headings never leave huge blank gaps and only image-edge cuts break!
  if (!forWord) {
    const allGroupsHtml = paper.groups
      .map((g) => renderGroupBlockHtml(g, paper, imgMap, false, '2page'))
      .join('');
    return `
      <div class="a4-sheet">
        <div class="sheet-body">
          ${header}
          ${allGroupsHtml}
          ${closingHtml}
        </div>
        <div class="footer-note">
          <span>${esc(paper.schoolName)}</span>
          <span>Total Marks: ${paper.totalMarks}</span>
        </div>
      </div>`;
  }

  const { page1, page2 } = splitGroupsForTwoPages(paper.groups);
  const p1Html = page1.map((g) => renderGroupBlockHtml(g, paper, imgMap, forWord, '2page')).join('');
  if (page2.length === 0) {
    return `
      <div class="a4-sheet">
        <div class="sheet-body">
          ${header}
          ${p1Html}
          ${closingHtml}
        </div>
        <div class="footer-note">
          <span>Page 1 of 1</span>
          <span>Total Marks: ${paper.totalMarks}</span>
        </div>
      </div>`;
  }

  const p2Html = page2.map((g) => renderGroupBlockHtml(g, paper, imgMap, forWord, '2page')).join('');
  const runningHeader = `<p style="border-bottom:1pt solid #0f172a;padding-bottom:2pt;margin:0 0 6pt;font-size:8pt;font-weight:bold;">${esc(paper.schoolName)} &nbsp;|&nbsp; CLASS ${esc(paper.className)} ${esc(paper.subjectName)} &nbsp;|&nbsp; ${esc(paper.title)} &nbsp;|&nbsp; Roll No.: ______</p>`;

  return `
    <div class="a4-sheet has-break">
      <div class="sheet-body">
        ${header}
        ${p1Html}
      </div>
      <div class="footer-note">
        <span>Page 1 of 2</span>
        <span><strong>P.T.O. (Please Turn Over) →</strong></span>
      </div>
    </div>
    <div class="a4-sheet page-break">
      <div class="sheet-body">
        ${runningHeader}
        ${p2Html}
        ${closingHtml}
      </div>
      <div class="footer-note">
        <span>Page 2 of 2</span>
        <span><strong>Total Marks: ${paper.totalMarks}</strong></span>
      </div>
    </div>`;
}

function buildAnswerKeyBodyHtml(paper: GeneratedEnglishPaper): string {
  const rows = paper.groups
    .flatMap((g) =>
      g.items.map((q) => {
        const answerText = q.sampleAnswer && q.sampleAnswer !== q.correctAnswer
          ? `${q.correctAnswer} (Sample: ${q.sampleAnswer})`
          : q.correctAnswer;
        const picRef = q.imageCaption ? `<br/><small>Picture ref: ${esc(q.imageCaption)}</small>` : '';
        const note = q.answerExplanation ? `<br/><small>${esc(q.answerExplanation)}</small>` : '';
        return `
          <tr>
            <td class="ctr"><strong>${esc(q.questionNumber)}</strong></td>
            <td class="ctr">${esc(paper.groups[q.qNoGroupIndex]?.heading || '')}</td>
            <td>${esc(q.typeLabel)}</td>
            <td><strong>${esc(answerText)}</strong>${picRef}${note}</td>
            <td class="ctr">${esc(q.learningOutcome)}</td>
            <td class="ctr">p. ${q.sourcePage}</td>
            <td class="num">${q.marks}</td>
          </tr>`;
      })
    )
    .join('');

  return `
    <div class="a4-sheet">
      <div class="sheet-body">
        ${renderSchoolHeaderHtml(paper, `${paper.title} — ANSWER KEY (TEACHER COPY)`)}
        <table class="data-table">
          <thead>
            <tr>
              <th class="ctr" style="width:42px;">Q.No</th>
              <th class="ctr" style="width:70px;">Main</th>
              <th style="width:120px;">Type</th>
              <th>Correct / Sample Answer &amp; Reference</th>
              <th class="ctr" style="width:92px;">LO</th>
              <th class="ctr" style="width:52px;">Page</th>
              <th class="num" style="width:48px;">Marks</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr>
              <th colspan="6" class="num">TOTAL MARKS</th>
              <th class="num">${paper.totalMarks}</th>
            </tr>
          </tfoot>
        </table>
      </div>
      <div class="footer-note">
        <span>Strictly for Teacher Evaluation — Do not attach to Student Paper</span>
        <span>Source PDF: ${esc(paper.pdfId)}</span>
      </div>
    </div>`;
}

export async function downloadStudentPaperPdf(
  paper: GeneratedEnglishPaper,
  pageLayout: ExamPageLayout = '2page',
  includeHeader = true
): Promise<void> {
  const [imgMap, logoDataUrl] = await Promise.all([
    resolvePaperImages(paper),
    resolveSchoolSealDataUrl(paper.schoolName),
  ]);
  const css = buildExamPageCss(pageLayout);
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(paper.title)}</title><style>${css}</style></head><body>${buildStudentBodyHtml(paper, imgMap, false, pageLayout, includeHeader, logoDataUrl)}</body></html>`;
  await downloadHtmlAsPdf({
    html,
    filename: `${paperFilePrefix(paper)}-${paper.totalMarks}m-${pageLayout}.pdf`,
    fitSinglePage: pageLayout === '1page',
    stampFooter: true,
    footerRightText: `Total Marks: ${paper.totalMarks}`,
  });
}

export async function printStudentPaperDirect(
  paper: GeneratedEnglishPaper,
  pageLayout: ExamPageLayout = '2page',
  includeHeader = true
): Promise<void> {
  const [imgMap, logoDataUrl] = await Promise.all([
    resolvePaperImages(paper),
    resolveSchoolSealDataUrl(paper.schoolName),
  ]);
  const css = buildExamPageCss(pageLayout);
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(paper.title)}</title><style>${css}</style></head><body>${buildStudentBodyHtml(paper, imgMap, false, pageLayout, includeHeader, logoDataUrl)}</body></html>`;
  await printHtmlViaIframeWaitImages(html);
}

export async function downloadStudentPaperWord(
  paper: GeneratedEnglishPaper,
  pageLayout: ExamPageLayout = '2page',
  includeHeader = true
): Promise<void> {
  const [imgMap, logoDataUrl] = await Promise.all([
    resolvePaperImages(paper),
    resolveSchoolSealDataUrl(paper.schoolName),
  ]);
  const body = buildStudentBodyHtml(paper, imgMap, true, pageLayout, includeHeader, logoDataUrl);
  downloadWordDoc(`${paperFilePrefix(paper)}-${paper.totalMarks}m-${pageLayout}-student.doc`, body, paper.title, pageLayout);
}

export function downloadAnswerKeyPdf(paper: GeneratedEnglishPaper): void {
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(paper.title)} Answer Key</title><style>${SHARED_A4_CSS}</style></head><body>${buildAnswerKeyBodyHtml(paper)}</body></html>`;
  void downloadHtmlAsPdf({
    html,
    filename: `${paperFilePrefix(paper)}-${paper.totalMarks}m-answer-key.pdf`,
  });
}

export function downloadAnswerKeyWord(paper: GeneratedEnglishPaper): void {
  const body = buildAnswerKeyBodyHtml(paper);
  downloadWordDoc(`${paperFilePrefix(paper)}-${paper.totalMarks}m-answer-key.doc`, body, `${paper.title} Answer Key`, '2page');
}

export function downloadBlueprintPdf(paper: GeneratedEnglishPaper): void {
  const rows = paper.blueprint
    .map(
      (r) => `
        <tr>
          <td><strong>${esc(r.mainQNo)}</strong></td>
          <td class="ctr">${esc(r.subQuestionNumbers)}</td>
          <td>${esc(r.questionType)}</td>
          <td>${esc(r.learningOutcome)}</td>
          <td>${esc(r.lessonUnit)}</td>
          <td class="ctr">${esc(r.difficulty)}</td>
          <td class="num">${r.marks}</td>
          <td class="num">${r.weightagePercent.toFixed(1)}%</td>
        </tr>`
    )
    .join('');

  const valRows = paper.validation.rules
    .map(
      (rule) => `
        <tr>
          <td class="ctr">${rule.ruleNumber}</td>
          <td>${esc(rule.label)}</td>
          <td class="ctr"><strong>${rule.passed ? 'PASS' : 'CHECK'}</strong></td>
          <td>${esc(rule.detail)}</td>
        </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(paper.title)} Blueprint</title><style>${SHARED_A4_CSS}</style></head><body>
    <div class="page-wrap">
      ${renderSchoolHeaderHtml(paper, `${paper.title} — QUESTION PAPER BLUEPRINT`)}
      <table class="data-table">
        <thead>
          <tr>
            <th>Main Q.NO</th>
            <th class="ctr">Sub-Qs</th>
            <th>Question Type</th>
            <th>Learning Outcome</th>
            <th>Lesson / Unit</th>
            <th class="ctr">Difficulty</th>
            <th class="num">Marks</th>
            <th class="num">Weightage</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <th colspan="6" class="num">TOTAL</th>
            <th class="num">${paper.totalMarks}</th>
            <th class="num">100.0%</th>
          </tr>
        </tfoot>
      </table>
      <h3 style="font-family:Arial,sans-serif;font-size:10.5pt;margin:14px 0 6px;">Automated Validation Summary</h3>
      <table class="data-table">
        <thead>
          <tr><th class="ctr" style="width:40px;">#</th><th>Rule</th><th class="ctr" style="width:70px;">Status</th><th>Details</th></tr>
        </thead>
        <tbody>${valRows}</tbody>
      </table>
    </div>
  </body></html>`;
  void downloadHtmlAsPdf({
    html,
    filename: `${paperFilePrefix(paper)}-${paper.totalMarks}m-blueprint.pdf`,
  });
}

export function downloadLoAnalysisPdf(
  paper: GeneratedEnglishPaper,
  scoredMarksByQId: Record<string, number>
): void {
  const analysis = calculateLoPerformanceAnalysis(paper, scoredMarksByQId);
  const totalScored = analysis.reduce((s, r) => s + r.scoredMarks, 0);
  const totalMax = analysis.reduce((s, r) => s + r.maxMarks, 0);
  const overallPct = totalMax > 0 ? Math.round((totalScored / totalMax) * 1000) / 10 : 0;

  const weightRows = paper.loSummary
    .map(
      (r) => `
        <tr>
          <td><strong>${esc(r.learningOutcome)}</strong></td>
          <td class="num">${r.questionCount}</td>
          <td class="num">${r.maxMarks}</td>
          <td class="num">${r.weightagePercent.toFixed(1)}%</td>
        </tr>`
    )
    .join('');

  const perfRows = analysis
    .map(
      (r) => `
        <tr>
          <td><strong>${esc(r.learningOutcome)}</strong></td>
          <td class="num">${r.scoredMarks}</td>
          <td class="num">${r.maxMarks}</td>
          <td class="num">${r.percentage.toFixed(1)}%</td>
          <td class="ctr">${esc(r.level)}</td>
        </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${esc(paper.title)} LO Analysis</title><style>${SHARED_A4_CSS}</style></head><body>
    <div class="page-wrap">
      ${renderSchoolHeaderHtml(paper, `${paper.title} — LEARNING OUTCOME ANALYSIS`)}
      <h3 style="font-family:Arial,sans-serif;font-size:10.5pt;margin:10px 0 6px;">1. Learning Outcome Weightage in Paper</h3>
      <table class="data-table">
        <thead><tr><th>Learning Outcome</th><th class="num">Questions</th><th class="num">Max Marks</th><th class="num">Weightage %</th></tr></thead>
        <tbody>${weightRows}</tbody>
      </table>
      <h3 style="font-family:Arial,sans-serif;font-size:10.5pt;margin:14px 0 6px;">2. LO-Wise Student Performance Analysis</h3>
      <table class="data-table">
        <thead><tr><th>Learning Outcome</th><th class="num">Scored</th><th class="num">Max Marks</th><th class="num">Percentage</th><th class="ctr">Mastery Band</th></tr></thead>
        <tbody>${perfRows}</tbody>
        <tfoot>
          <tr>
            <th>OVERALL</th>
            <th class="num">${totalScored}</th>
            <th class="num">${totalMax}</th>
            <th class="num">${overallPct.toFixed(1)}%</th>
            <th class="ctr">${overallPct >= 75 ? 'Strong' : overallPct >= 50 ? 'Developing' : 'Needs Support'}</th>
          </tr>
        </tfoot>
      </table>
    </div>
  </body></html>`;
  void downloadHtmlAsPdf({
    html,
    filename: `class1-english-${slug(paper.title)}-lo-analysis.pdf`,
  });
}
