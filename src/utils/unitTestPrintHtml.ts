import type {
  ImageFocusCrop,
  TieredAttemptResult,
  TieredUnitTestPaper,
  TieredUnitTestQuestion,
} from './tieredUnitTestBuilder';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from './pdfExport';

function escapeHtml(raw: string): string {
  return (raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function triggerHtmlDownload(filename: string, html: string): Promise<void> {
  await downloadHtmlAsPdf({
    html,
    filename: filename.replace(/\.html?$/i, '.pdf'),
  });
}

function imgMapKey(url: string, focus?: ImageFocusCrop): string {
  if (!focus) return url;
  return `${url}#${Math.round(focus.x)}_${Math.round(focus.y)}_${Math.round(focus.zoom * 10)}`;
}

async function cropImageToDataUrl(url: string, focus?: ImageFocusCrop): Promise<string> {
  if (url.startsWith('data:') && !focus) return url;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('image load failed'));
      el.src = url;
    });
    const outW = 360;
    const outH = 270;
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
        const clampedX = Math.min(outW - 38, Math.max(38, rx));
        const clampedY = Math.min(outH - 38, Math.max(38, ry));
        ctx.save();
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 56, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
        ctx.fill();
        ctx.lineWidth = 10;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.stroke();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#E11D48';
        ctx.stroke();
        ctx.restore();
      }
    } else {
      ctx.drawImage(img, 0, 0, outW, outH);
    }
    return canvas.toDataURL('image/jpeg', 0.86);
  } catch {
    return url;
  }
}

/** Converts bundled lesson images (and zoomed hotspot crops!) into embedded JPEG data URLs for offline printing. */
async function resolveEmbeddableImageMap(
  questions: TieredUnitTestQuestion[]
): Promise<Map<string, string>> {
  const entries = new Map<string, { url: string; focus?: ImageFocusCrop }>();
  for (const q of questions) {
    if (q.imageUrl) {
      const k = imgMapKey(q.imageUrl, q.imageFocus);
      if (!entries.has(k)) entries.set(k, { url: q.imageUrl, focus: q.imageFocus });
    }
    for (const p of q.matchPairs || []) {
      if (p.imageUrl) {
        const k = imgMapKey(p.imageUrl, p.imageFocus);
        if (!entries.has(k)) entries.set(k, { url: p.imageUrl, focus: p.imageFocus });
      }
    }
  }
  const map = new Map<string, string>();
  await Promise.all(
    Array.from(entries.entries()).map(async ([k, { url, focus }]) => {
      const dataUrl = await cropImageToDataUrl(url, focus);
      map.set(k, dataUrl);
    })
  );
  return map;
}

function sanitizeFileSlug(text: string): string {
  return (text || 'unit-test')
    .toLowerCase()
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

const PRINT_STYLES = `
  @page { size: A4 portrait; margin: 10mm 11mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px;
    background: #f1f5f9;
    font-family: "Segoe UI", "Noto Sans Kannada", system-ui, -apple-system, sans-serif;
    color: #0f172a;
    line-height: 1.45;
  }
  .toolbar {
    max-width: 820px;
    margin: 0 auto 14px auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    background: #0b3c7d;
    color: #fff;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 700;
  }
  .toolbar button {
    border: none;
    background: #ffc93c;
    color: #0b3c7d;
    padding: 8px 16px;
    border-radius: 8px;
    font-weight: 800;
    cursor: pointer;
    font-size: 13px;
  }
  .sheet {
    max-width: 820px;
    margin: 0 auto;
    background: #fff;
    border: 2px solid #0b3c7d;
    border-radius: 10px;
    padding: 24px 28px;
  }
  .header {
    text-align: center;
    border-bottom: 2px solid #0b3c7d;
    padding-bottom: 12px;
    margin-bottom: 14px;
  }
  .header h1 {
    margin: 0;
    font-size: 20px;
    color: #0b3c7d;
  }
  .header .sub {
    margin: 4px 0 0;
    font-size: 13px;
    font-weight: 700;
    color: #334155;
  }
  .badge {
    display: inline-block;
    margin-top: 6px;
    padding: 3px 10px;
    border-radius: 6px;
    background: #ffc93c;
    color: #0b3c7d;
    font-size: 12px;
    font-weight: 800;
    text-transform: uppercase;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px 18px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 14px;
    font-size: 13px;
    font-weight: 700;
  }
  .meta-line {
    display: flex;
    gap: 6px;
    align-items: baseline;
  }
  .blank-line {
    flex: 1;
    border-bottom: 1px dotted #475569;
    min-width: 60px;
    height: 14px;
  }
  .instructions {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 8px 14px;
    margin-bottom: 16px;
    font-size: 12px;
  }
  .instructions ul {
    margin: 4px 0 0 18px;
    padding: 0;
  }
  .section-head {
    margin: 18px 0 10px;
    padding: 6px 12px;
    background: #eef5ff;
    border-left: 4px solid #0b3c7d;
    color: #0b3c7d;
    font-weight: 800;
    font-size: 14px;
    display: flex;
    justify-content: space-between;
  }
  .q-card {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 10px 12px;
    margin-bottom: 10px;
    page-break-inside: avoid;
  }
  .q-row {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .q-thumb {
    width: 112px;
    height: 84px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    object-fit: cover;
    flex-shrink: 0;
  }
  .q-body { flex: 1; min-width: 0; }
  .q-top {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    font-size: 13.5px;
    font-weight: 700;
    margin-bottom: 6px;
  }
  .q-marks {
    white-space: nowrap;
    color: #0b3c7d;
    font-size: 12px;
    font-weight: 800;
  }
  .opts {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 5px 14px;
    margin-top: 6px;
    font-size: 12.5px;
  }
  .opt {
    border: 1px solid #cbd5e1;
    border-radius: 6px;
    padding: 5px 8px;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .opt.correct {
    border-color: #15803d;
    background: #dcfce7;
    color: #14532d;
    font-weight: 800;
  }
  .opt.wrong {
    border-color: #b91c1c;
    background: #fee2e2;
    color: #7f1d1d;
    font-weight: 700;
  }
  .box {
    display: inline-block;
    width: 13px;
    height: 13px;
    border: 1.5px solid #0b3c7d;
    border-radius: 3px;
    flex-shrink: 0;
  }
  .match-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 6px;
    font-size: 12.5px;
  }
  .match-table th, .match-table td {
    border: 1px solid #cbd5e1;
    padding: 6px 8px;
    text-align: left;
  }
  .match-table th {
    background: #eef5ff;
    color: #0b3c7d;
  }
  .write-line {
    border-bottom: 1px dotted #475569;
    height: 24px;
    margin-top: 6px;
  }
  .word-bank {
    margin: 6px 0;
    padding: 5px 10px;
    border: 1px dashed #0b3c7d;
    background: #fffbeb;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 700;
    color: #78350f;
  }
  .ans-box {
    margin-top: 6px;
    padding: 6px 10px;
    border-radius: 6px;
    background: #dcfce7;
    border: 1px solid #86efac;
    color: #14532d;
    font-size: 12px;
  }
  .result-banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 18px;
    border-radius: 10px;
    background: #eef5ff;
    border: 2px solid #0b3c7d;
    margin-bottom: 16px;
  }
  .footer-marks {
    margin-top: 18px;
    padding-top: 10px;
    border-top: 2px solid #0b3c7d;
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 800;
    color: #0b3c7d;
  }
  @media print {
    html, body {
      width: 100%;
      margin: 0;
      padding: 0;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar { display: none !important; }
    .sheet {
      border: none;
      border-radius: 0;
      padding: 0;
      margin: 0 auto;
      width: 100%;
      max-width: 190mm;
    }
    .section-head { break-after: avoid; page-break-after: avoid; }
    .q-card { break-inside: avoid; page-break-inside: avoid; }
  }
`;

function groupQuestionsBySection(questions: TieredUnitTestQuestion[]) {
  const groups: Array<{
    code: string;
    titleEn: string;
    titleKn: string;
    marksFormula?: string;
    totalMarks: number;
    items: TieredUnitTestQuestion[];
  }> = [];

  for (const q of questions) {
    let g = groups.find((x) => x.code === q.sectionCode);
    if (!g) {
      g = {
        code: q.sectionCode,
        titleEn: q.sectionTitleEn,
        titleKn: q.sectionTitleKn,
        marksFormula: q.marksFormula,
        totalMarks: 0,
        items: [],
      };
      groups.push(g);
    }
    g.totalMarks += q.marks;
    g.items.push(q);
  }
  return groups;
}

function qNoHeadingPrefix(code: string, isKn: boolean): string {
  return isKn ? `ಪ್ರ.ಸಂ. ${code}.` : `Q.NO ${code}.`;
}

async function buildTieredQuestionPaperHtml(params: {
  paper: TieredUnitTestPaper;
  lessonTitle: string;
  schoolName?: string;
  classLabel?: string;
}): Promise<string> {
  const { paper, lessonTitle, schoolName = 'SMART LEARN AI School', classLabel = 'Class 1' } = params;
  const imgMap = await resolveEmbeddableImageMap(paper.questions);
  const isKn = paper.primaryLang === 'kn';
  const sections = groupQuestionsBySection(paper.questions);

  const sectionsHtml = sections
    .map((sec) => {
      const itemsHtml = sec.items
        .map((q) => {
          const imgSrc = q.imageUrl
            ? imgMap.get(imgMapKey(q.imageUrl, q.imageFocus)) || q.imageUrl
            : '';
          const prompt = isKn ? q.promptKn : q.promptEn;
          const imgTag = imgSrc
            ? `<img class="q-thumb" src="${escapeHtml(imgSrc)}" alt="Picture clue" />`
            : '';

          if (q.kind === 'matching' && q.matchPairs?.length) {
            const shuffledRight = [...q.matchPairs.map((p) => p.right)].sort((a, b) =>
              a.localeCompare(b)
            );
            const rows = q.matchPairs
              .map((p, idx) => {
                const subNo = p.subNumber ?? q.questionNumber + idx;
                const pImg = p.imageUrl
                  ? imgMap.get(imgMapKey(p.imageUrl, p.imageFocus)) || p.imageUrl
                  : '';
                const pThumb = pImg
                  ? `<img src="${escapeHtml(pImg)}" style="width:44px;height:32px;border-radius:4px;object-fit:cover;vertical-align:middle;margin-right:6px;border:1px solid #cbd5e1;" />`
                  : '';
                return `
                  <tr>
                    <td><strong>${subNo}.</strong> ${pThumb}${escapeHtml(p.left)}</td>
                    <td style="width:76px;text-align:center;">( &nbsp;&nbsp;&nbsp; )</td>
                    <td><strong>${String.fromCharCode(65 + idx)}.</strong> ${escapeHtml(shuffledRight[idx] || p.right)}</td>
                    <td style="width:46px;text-align:center;color:#0b3c7d;font-weight:800;">[1]</td>
                  </tr>`;
              })
              .join('');
            return `
              <div class="q-card">
                <table class="match-table">
                  <thead>
                    <tr>
                      <th>${isKn ? 'ಪಟ್ಟಿ ಅ' : 'Column A'}</th>
                      <th style="text-align:center;">${isKn ? 'ಉತ್ತರ' : 'Ans'}</th>
                      <th>${isKn ? 'ಪಟ್ಟಿ ಬ' : 'Column B'}</th>
                      <th style="text-align:center;">${isKn ? 'ಅಂಕ' : 'Mark'}</th>
                    </tr>
                  </thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>`;
          }

          let bodyHtml = '';
          if (q.kind === 'picture_mcq' || q.kind === 'mcq' || q.kind === 'true_false' || q.kind === 'odd_one') {
            const opts = (q.options || [])
              .map(
                (opt, oi) =>
                  `<div class="opt"><span class="box"></span><span><strong>${String.fromCharCode(97 + oi)})</strong> ${escapeHtml(opt)}</span></div>`
              )
              .join('');
            bodyHtml = `<div class="opts">${opts}</div>`;
          } else if (q.kind === 'fill_blank') {
            const wb = q.wordBank?.length
              ? `<div class="word-bank">${isKn ? 'ಪದಪಟ್ಟಿ:' : 'Word Bank:'} ${q.wordBank.map(escapeHtml).join(' · ')}</div>`
              : '';
            bodyHtml = `${wb}<div class="write-line"></div>`;
          } else {
            bodyHtml = `<div class="write-line"></div><div class="write-line"></div>`;
          }

          return `
            <div class="q-card">
              <div class="q-row">
                ${imgTag}
                <div class="q-body">
                  <div class="q-top">
                    <span><strong>${q.questionNumber}.</strong> ${escapeHtml(prompt)}</span>
                    <span class="q-marks">[${q.marks}]</span>
                  </div>
                  ${bodyHtml}
                </div>
              </div>
            </div>`;
        })
        .join('');

      const formulaLabel = sec.marksFormula
        ? `${sec.marksFormula} ${isKn ? 'ಅಂಕ' : 'Marks'}`
        : `${sec.totalMarks} ${isKn ? 'ಅಂಕ' : 'Marks'}`;

      return `
        <div class="section-head">
          <span>${escapeHtml(qNoHeadingPrefix(sec.code, isKn))} ${escapeHtml(isKn ? sec.titleKn : sec.titleEn)}</span>
          <span>${escapeHtml(formulaLabel)}</span>
        </div>
        ${itemsHtml}`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${isKn ? 'kn' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(lessonTitle)} - ${escapeHtml(paper.badgeLabelEn)} Question Paper (${paper.totalMarks} Marks)</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="toolbar">
    <span>${escapeHtml(lessonTitle)} · ${escapeHtml(paper.badgeLabelEn)} Question Paper (${paper.totalMarks} Marks)</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <h1>${escapeHtml(schoolName)}</h1>
      <p class="sub">${escapeHtml(classLabel)} · ${escapeHtml(lessonTitle)} — ${escapeHtml(isKn ? paper.titleKn : paper.titleEn)}</p>
      <span class="badge">${escapeHtml(isKn ? paper.badgeLabelKn : paper.badgeLabelEn)} ${isKn ? 'ಮಟ್ಟ · ಪ್ರಶ್ನೆಪತ್ರಿಕೆ' : 'Level · Question Paper'}</span>
    </div>
    <div class="meta-grid">
      <div class="meta-line"><span>${isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು:' : 'Student Name:'}</span><span class="blank-line"></span></div>
      <div class="meta-line"><span>${isKn ? 'ರೋಲ್ ನಂ:' : 'Roll No:'}</span><span class="blank-line"></span></div>
      <div class="meta-line"><span>${isKn ? 'ತರಗತಿ / ವಿಭಾಗ:' : 'Class / Sec:'}</span><span class="blank-line"></span></div>
      <div class="meta-line"><span>${isKn ? 'ದಿನಾಂಕ:' : 'Date:'}</span><span class="blank-line"></span></div>
      <div class="meta-line"><span>${isKn ? 'ಸಮಯ:' : 'Time:'}</span><span>${paper.durationMinutes} ${isKn ? 'ನಿಮಿಷಗಳು' : 'Minutes'}</span></div>
      <div class="meta-line"><span>${isKn ? 'ಗರಿಷ್ಠ ಅಂಕಗಳು:' : 'Max Marks:'}</span><span>${paper.totalMarks} ${isKn ? 'ಅಂಕಗಳು' : 'Marks'}</span></div>
    </div>
    <div class="instructions">
      <strong>${isKn ? 'ಸೂಚನೆಗಳು:' : 'Instructions:'}</strong>
      <ul>${(isKn ? paper.instructionsKn : paper.instructionsEn).map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
    </div>
    ${sectionsHtml}
    <div class="footer-marks">
      <span>${isKn ? 'ಶಿಕ್ಷಕರ ಸಹಿ:' : 'Teacher Signature:'} ________________</span>
      <span>${isKn ? 'ಪಡೆದ ಅಂಕಗಳು:' : 'Marks Obtained:'} [ &nbsp;&nbsp;&nbsp;&nbsp; / ${paper.totalMarks} ]</span>
    </div>
  </div>
</body>
</html>`;

  return html;
}

export async function downloadTieredQuestionPaperHtml(params: {
  paper: TieredUnitTestPaper;
  lessonTitle: string;
  schoolName?: string;
  classLabel?: string;
}): Promise<void> {
  const html = await buildTieredQuestionPaperHtml(params);
  const file = `${sanitizeFileSlug(params.lessonTitle)}-${params.paper.tier}-${params.paper.totalMarks}m-question-paper.html`;
  await triggerHtmlDownload(file, html);
}

export async function printTieredQuestionPaperDirect(params: {
  paper: TieredUnitTestPaper;
  lessonTitle: string;
  schoolName?: string;
  classLabel?: string;
}): Promise<void> {
  const html = await buildTieredQuestionPaperHtml(params);
  await printHtmlViaIframeWaitImages(html);
}

export async function downloadTieredAnswerSheetHtml(params: {
  paper: TieredUnitTestPaper;
  lessonTitle: string;
  schoolName?: string;
  classLabel?: string;
}): Promise<void> {
  const { paper, lessonTitle, schoolName = 'SMART LEARN AI School', classLabel = 'Class 1' } = params;
  const imgMap = await resolveEmbeddableImageMap(paper.questions);
  const isKn = paper.primaryLang === 'kn';
  const sections = groupQuestionsBySection(paper.questions);

  const sectionsHtml = sections
    .map((sec) => {
      const rows = sec.items
        .map((q) => {
          const imgSrc = q.imageUrl
            ? imgMap.get(imgMapKey(q.imageUrl, q.imageFocus)) || q.imageUrl
            : '';
          const imgTag = imgSrc
            ? `<img class="q-thumb" style="width:92px;height:69px;" src="${escapeHtml(imgSrc)}" alt="Picture" />`
            : '';

          if (q.kind === 'matching' && q.matchPairs?.length) {
            const pairRows = q.matchPairs
              .map(
                (p, idx) =>
                  `<div style="padding:2px 0;"><strong>${p.subNumber ?? q.questionNumber + idx}.</strong> ${escapeHtml(p.left)} → <strong>${escapeHtml(p.right)}</strong> <span style="color:#15803d;font-weight:800;">[1]</span></div>`
              )
              .join('');
            return `
              <div class="q-card">
                <div class="ans-box" style="margin-top:0;">${pairRows}</div>
              </div>`;
          }

          return `
            <div class="q-card">
              <div class="q-row">
                ${imgTag}
                <div class="q-body">
                  <div class="q-top">
                    <span><strong>${q.questionNumber}.</strong> ${escapeHtml(isKn ? q.promptKn : q.promptEn)}</span>
                    <span class="q-marks">[${q.marks}]</span>
                  </div>
                  <div class="ans-box">
                    <strong>✓ ${isKn ? 'ಸರಿಯಾದ ಉತ್ತರ:' : 'Correct Answer:'}</strong> ${escapeHtml(q.correctAnswer)}
                    <div style="margin-top:3px;color:#166534;">${escapeHtml(isKn ? q.explanationKn : q.explanationEn)}</div>
                  </div>
                </div>
              </div>
            </div>`;
        })
        .join('');

      const formulaLabel = sec.marksFormula
        ? `${sec.marksFormula} ${isKn ? 'ಅಂಕ' : 'Marks'}`
        : `${sec.totalMarks} ${isKn ? 'ಅಂಕ' : 'Marks'}`;

      return `
        <div class="section-head">
          <span>${escapeHtml(qNoHeadingPrefix(sec.code, isKn))} ${escapeHtml(isKn ? sec.titleKn : sec.titleEn)}</span>
          <span>${escapeHtml(formulaLabel)}</span>
        </div>
        ${rows}`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${isKn ? 'kn' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(lessonTitle)} - ${escapeHtml(paper.badgeLabelEn)} Answer Key</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="toolbar">
    <span>${escapeHtml(lessonTitle)} · ${escapeHtml(paper.badgeLabelEn)} Answer Key (${paper.totalMarks} Marks)</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <h1>${escapeHtml(schoolName)} — ${isKn ? 'ಉತ್ತರ ಪತ್ರಿಕೆ (Answer Key)' : 'Answer Key & Marking Scheme'}</h1>
      <p class="sub">${escapeHtml(classLabel)} · ${escapeHtml(lessonTitle)} — ${escapeHtml(isKn ? paper.titleKn : paper.titleEn)}</p>
      <span class="badge" style="background:#dcfce7;color:#14532d;">${escapeHtml(isKn ? paper.badgeLabelKn : paper.badgeLabelEn)} ${isKn ? 'ಮಟ್ಟ' : 'Level'} · ${isKn ? 'ಒಟ್ಟು' : 'Total'} ${paper.totalMarks} ${isKn ? 'ಅಂಕಗಳು' : 'Marks'}</span>
    </div>
    ${sectionsHtml}
  </div>
</body>
</html>`;

  const file = `${sanitizeFileSlug(lessonTitle)}-${paper.tier}-${paper.totalMarks}m-answer-key.html`;
  await triggerHtmlDownload(file, html);
}

export async function downloadMarkedResultSheetHtml(params: {
  paper: TieredUnitTestPaper;
  result: TieredAttemptResult;
  lessonTitle: string;
  schoolName?: string;
}): Promise<void> {
  const { paper, result, lessonTitle, schoolName = 'SMART LEARN AI School' } = params;
  const isKn = paper.primaryLang === 'kn';

  const rowsHtml = result.items
    .map((item) => {
      const q = paper.questions.find((x) => x.id === item.questionId);
      const cls = item.isCorrect ? 'correct' : item.isPartial ? '' : 'wrong';
      const labelNo =
        q?.kind === 'matching' && q.matchPairs?.length
          ? `${q.matchPairs[0].subNumber ?? item.questionNumber}–${q.matchPairs[q.matchPairs.length - 1].subNumber ?? item.questionNumber + q.matchPairs.length - 1}`
          : String(item.questionNumber);
      return `
        <div class="q-card">
          <div class="q-top">
            <span><strong>${q ? `${qNoHeadingPrefix(q.sectionCode, isKn)} ` : ''}${labelNo}.</strong> ${escapeHtml(q ? (isKn ? q.promptKn : q.promptEn) : '')}</span>
            <span class="q-marks">${item.awarded} / ${item.max}</span>
          </div>
          <div class="opt ${cls}" style="margin-top:4px;">
            <strong>${isKn ? 'ನಿಮ್ಮ ಉತ್ತರ:' : 'Student Answer:'}</strong> ${escapeHtml(item.studentAnswer || (isKn ? 'ಉತ್ತರಿಸಿಲ್ಲ' : 'Not answered'))}
          </div>
          <div class="ans-box">
            <strong>✓ ${isKn ? 'ಸರಿಯಾದ ಉತ್ತರ:' : 'Correct Answer:'}</strong> ${escapeHtml(item.correctAnswer)}
            <div>${escapeHtml(isKn ? item.explanationKn : item.explanationEn)}</div>
          </div>
        </div>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="${isKn ? 'kn' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(result.studentName)} - ${escapeHtml(lessonTitle)} Result</title>
  <style>${PRINT_STYLES}</style>
</head>
<body>
  <div class="toolbar">
    <span>${escapeHtml(result.studentName)} · ${escapeHtml(paper.badgeLabelEn)} Exam Result (${result.totalMarks} Marks)</span>
    <button onclick="window.print()">Print / Save Result PDF</button>
  </div>
  <div class="sheet">
    <div class="header">
      <h1>${escapeHtml(schoolName)} — ${isKn ? 'ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶ ಪತ್ರಿಕೆ' : 'Unit Test Result Sheet'}</h1>
      <p class="sub">${escapeHtml(lessonTitle)} · ${escapeHtml(paper.badgeLabelEn)} Level (${result.totalMarks} Marks)</p>
    </div>
    <div class="result-banner">
      <div>
        <div style="font-size:18px;font-weight:900;color:#0b3c7d;">${escapeHtml(result.studentName)} (${escapeHtml(result.rollNumber)})</div>
        <div style="font-size:13px;color:#334155;font-weight:700;">${escapeHtml(isKn ? result.messageKn : result.messageEn)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:26px;font-weight:900;color:#0b3c7d;">${result.awardedMarks} / ${result.totalMarks}</div>
        <div style="font-size:13px;font-weight:800;color:#15803d;">${result.percent}% · Grade ${result.grade}</div>
      </div>
    </div>
    ${rowsHtml}
  </div>
</body>
</html>`;

  const file = `${sanitizeFileSlug(result.studentName)}-${sanitizeFileSlug(lessonTitle)}-${paper.tier}-result.html`;
  await triggerHtmlDownload(file, html);
}
