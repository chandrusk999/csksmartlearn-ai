import {
  UT20_LESSON_META,
  type UT20Paper,
  type UT20Question,
} from '../data/twoLittleHandsUnitTest20Data';
import { KARNATAKA_SEAL_URL } from './certificateGenerator';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from './pdfExport';

export interface UT20PrintMeta {
  schoolName?: string;
  schoolAddress?: string;
  paperDate?: string;
  durationMinutes?: number;
  schoolLogoDataUrl?: string;
  lessonMeta?: {
    classLabel: string;
    subject: string;
    textbook: string;
    unit: string;
    chapter: string;
    durationMinutes: number;
  };
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveAbsUrl(url?: string): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

function wrapA4(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 11mm 12mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', 'Nunito', Arial, sans-serif;
    color: #1A2438;
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    font-size: 12px;
    line-height: 1.48;
  }
  .paper-frame {
    border: 2px solid #0B3C7D;
    border-radius: 8px;
    padding: 14px 16px 16px;
    background: #FFFFFF;
  }
  .header-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    gap: 12px;
    border-bottom: 2.5px solid #0B3C7D;
    padding-bottom: 8px;
    margin-bottom: 9px;
  }
  .seal-img {
    width: 58px;
    height: 58px;
    border-radius: 999px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .seal-fallback {
    width: 56px;
    height: 56px;
    border-radius: 999px;
    background: #072D5E;
    border: 2px solid #F5CF6A;
    padding: 7px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .seal-fallback-inner {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    background: #FFFFFF;
    padding: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .seal-fallback-inner img { width: 100%; height: 100%; object-fit: contain; }
  .header-text { text-align: center; flex: 1; min-width: 0; }
  .header-spacer { width: 58px; flex-shrink: 0; }
  .exam-kicker {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #1B5FB0;
    margin: 4px 0 0;
  }
  .school-title {
    font-size: 18px;
    font-weight: 900;
    color: #0B3C7D;
    margin: 0;
    line-height: 1.2;
    text-transform: uppercase;
  }
  .school-address {
    font-size: 11.5px;
    font-weight: 700;
    color: #334155;
    margin: 2px 0 0;
    line-height: 1.3;
    white-space: pre-line;
  }
  .exam-subtitle {
    font-size: 12px;
    font-weight: 800;
    color: #1A2438;
    margin: 2px 0 0;
  }
  .meta-grid {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 9px;
    font-size: 12px;
  }
  .meta-grid td {
    border: 1px solid #C6D8EF;
    padding: 4.5px 8px;
    background: #F5F9FF;
  }
  .meta-grid strong { color: #0B3C7D; }
  .student-grid {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    font-size: 12px;
  }
  .student-grid td {
    border: 1.2px solid #0B3C7D;
    padding: 5.5px 8px;
    color: #0B3C7D;
    font-weight: 700;
  }
  .sec-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #EEF5FF;
    border: 1.2px solid #0B3C7D;
    border-left: 5px solid #0B3C7D;
    padding: 5px 10px;
    margin: 12px 0 8px;
    font-size: 12px;
    font-weight: 800;
    color: #0B3C7D;
    break-after: avoid;
    page-break-after: avoid;
  }
  .q-block {
    border: 1px solid #D9E6F5;
    border-radius: 6px;
    padding: 8px 10px;
    margin-bottom: 8px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .q-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
  }
  .q-content { flex: 1; min-width: 0; }
  .q-text {
    font-size: 12px;
    font-weight: 700;
    color: #1A2438;
    margin: 0 0 4px;
  }
  .q-marks {
    font-size: 12px;
    font-weight: 800;
    color: #0B3C7D;
    background: #EEF5FF;
    border: 1px solid #B9D5F7;
    border-radius: 5px;
    padding: 2px 7px;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .q-body-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-top: 4px;
  }
  .q-img-wrap {
    width: 145px;
    flex-shrink: 0;
    border: 1px solid #CBD8EA;
    border-radius: 6px;
    padding: 3px;
    background: #FFFFFF;
    text-align: center;
  }
  .q-img-wrap img {
    width: 100%;
    height: 92px;
    object-fit: contain;
    display: block;
    border-radius: 4px;
  }
  .q-img-cap {
    font-size: 9px;
    color: #5B6B85;
    margin-top: 2px;
  }
  .q-answer-area { flex: 1; min-width: 0; }
  .opts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 12px;
    margin-top: 4px;
  }
  .opt-item {
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .box {
    width: 12px;
    height: 12px;
    border: 1.3px solid #0B3C7D;
    border-radius: 2px;
    display: inline-block;
    flex-shrink: 0;
  }
  .write-line {
    border-bottom: 1.2px solid #5B6B85;
    height: 22px;
    margin-top: 3px;
    font-size: 12px;
    color: #4B5B73;
    padding-top: 3px;
  }
  .match-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
    font-size: 12px;
  }
  .match-table th, .match-table td {
    border: 1px solid #CBD8EA;
    padding: 4.5px 8px;
    text-align: left;
  }
  .match-table th { background: #F5F9FF; color: #0B3C7D; font-weight: 800; }
  .order-list {
    margin: 4px 0 0;
    padding-left: 16px;
    font-size: 12px;
  }
  .order-list li { margin-bottom: 3px; }
  .total-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 2px solid #0B3C7D;
    margin-top: 12px;
    padding-top: 8px;
    font-size: 12px;
    font-weight: 800;
    color: #0B3C7D;
  }
  .key-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  .key-table th, .key-table td {
    border: 1px solid #C6D8EF;
    padding: 6px 8px;
    vertical-align: top;
    text-align: left;
  }
  .key-table th {
    background: #EEF5FF;
    color: #0B3C7D;
    font-weight: 800;
  }
  @media print {
    body { padding: 0; }
    .paper-frame { border-width: 1.5px; }
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function renderHeaderHtml(paper: UT20Paper, meta: UT20PrintMeta, isAnswerKey: boolean): string {
  const lm = meta.lessonMeta || UT20_LESSON_META;
  const school = (meta.schoolName || '').trim() || 'My School';
  const schoolAddress = (meta.schoolAddress || '').trim();
  const duration = meta.durationMinutes || paper.durationMinutes || lm.durationMinutes;
  const fallbackSealUrl = resolveAbsUrl(KARNATAKA_SEAL_URL);
  const sealHtml = meta.schoolLogoDataUrl
    ? `<img class="seal-img" src="${escapeHtml(meta.schoolLogoDataUrl)}" alt="${escapeHtml(school)} seal" onerror="this.onerror=null;this.src='${escapeHtml(fallbackSealUrl)}';" />`
    : `<div class="seal-fallback"><div class="seal-fallback-inner"><img src="${escapeHtml(fallbackSealUrl)}" alt="Karnataka Emblem" onerror="this.onerror=null;this.src='/assets/aistudio/Seal_of_Karnataka_c0b42aca.png';" /></div></div>`;

  return `
  <div class="header-row">
    ${sealHtml}
    <div class="header-text">
      <h1 class="school-title">${escapeHtml(school)}</h1>
      ${schoolAddress ? `<p class="school-address">${escapeHtml(schoolAddress)}</p>` : ''}
      <p class="exam-kicker">${isAnswerKey ? 'TEACHER ANSWER KEY & MARKING SCHEME' : 'UNIT TEST'}</p>
      <p class="exam-subtitle">${escapeHtml(lm.classLabel)} · ${escapeHtml(lm.subject)} · ${escapeHtml(lm.textbook)} · ${escapeHtml(paper.label)}</p>
    </div>
    <div class="header-spacer" aria-hidden="true"></div>
  </div>
  <table class="meta-grid">
    <tr>
      <td><strong>Class:</strong> ${escapeHtml(lm.classLabel)}</td>
      <td><strong>Subject:</strong> ${escapeHtml(lm.subject)}</td>
      <td><strong>Textbook:</strong> ${escapeHtml(lm.textbook)}</td>
      <td><strong>Max Marks:</strong> ${paper.totalMarks}</td>
    </tr>
    <tr>
      <td colspan="2"><strong>Unit:</strong> ${escapeHtml(lm.unit)}</td>
      <td><strong>Chapter:</strong> ${escapeHtml(lm.chapter)}</td>
      <td><strong>Time:</strong> ${duration} Minutes</td>
    </tr>
  </table>
  ${
    isAnswerKey
      ? ''
      : `<table class="student-grid">
          <tr>
            <td style="width:42%;">Student Name: _________________________</td>
            <td style="width:24%;">Roll Number: ____________</td>
            <td style="width:14%;">Class: 1</td>
            <td style="width:20%;">Section: _________</td>
          </tr>
          <tr>
            <td colspan="2">Examination: Unit Test (${escapeHtml(paper.label)})</td>
            <td colspan="2">Date: ${meta.paperDate ? escapeHtml(meta.paperDate) : '__________________'}</td>
          </tr>
        </table>`
  }`;
}

function renderQuestionAnswerSpace(q: UT20Question): string {
  if (q.questionType === 'mcq' || q.questionType === 'picture_mcq' || q.questionType === 'true_false' || q.questionType === 'odd_one_out') {
    const opts = q.options || ['True', 'False'];
    return `<div class="opts">${opts
      .map(
        (opt, i) =>
          `<div class="opt-item"><span class="box"></span><span>${String.fromCharCode(65 + i)}) ${escapeHtml(opt)}</span></div>`
      )
      .join('')}</div>`;
  }
  if (q.questionType === 'match_two' && q.matchPairs) {
    const shuffledRights = q.matchChoices || q.matchPairs.map((p) => p.right);
    return `<table class="match-table">
      <thead><tr><th style="width:42%;">Column A</th><th style="width:20%;">Answer</th><th style="width:38%;">Column B</th></tr></thead>
      <tbody>${q.matchPairs
        .map(
          (p, i) =>
            `<tr><td>${i + 1}. ${escapeHtml(p.left)}</td><td>( ____ )</td><td>${String.fromCharCode(97 + i)}) ${escapeHtml(shuffledRights[i] || p.right)}</td></tr>`
        )
        .join('')}</tbody>
    </table>`;
  }
  if (q.questionType === 'order_steps' && q.orderSteps) {
    return `<ol class="order-list">${q.orderSteps
      .map((st) => `<li>[ ____ ] ${escapeHtml(st)}</li>`)
      .join('')}</ol>
      <div class="write-line">Correct order: ____ → ____ → ____ → ____</div>`;
  }
  if (q.blankLabels && q.blankLabels.length === 2) {
    return `<div class="write-line">${escapeHtml(q.blankLabels[0])}: ___________________________________</div>
      <div class="write-line">${escapeHtml(q.blankLabels[1])}: ___________________________________</div>`;
  }
  if (q.marks === 2) {
    return `<div class="write-line"></div><div class="write-line"></div>`;
  }
  return `<div class="write-line">Answer: ____________________________________</div>`;
}

function renderQuestionBlock(q: UT20Question): string {
  const imgHtml = q.imageUrl
    ? `<div class="q-img-wrap">
        <img src="${escapeHtml(resolveAbsUrl(q.imageUrl))}" alt="${escapeHtml(q.imageAlt || '')}" />
        ${q.imageCaption ? `<div class="q-img-cap">${escapeHtml(q.imageCaption)}</div>` : ''}
      </div>`
    : '';

  return `<div class="q-block">
    <div class="q-top">
      <div class="q-content">
        <p class="q-text">Q${q.questionNumber}. ${escapeHtml(q.questionText)}</p>
        <div class="q-body-row">
          ${imgHtml}
          <div class="q-answer-area">${renderQuestionAnswerSpace(q)}</div>
        </div>
      </div>
      <span class="q-marks">${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}</span>
    </div>
  </div>`;
}

export function buildUnitTest20PaperPrintHtml(paper: UT20Paper, meta: UT20PrintMeta): string {
  const oneMarkQs = paper.questions.filter((q) => q.marks === 1);
  const twoMarkQs = paper.questions.filter((q) => q.marks === 2);

  const body = `<div class="paper-frame">
    ${renderHeaderHtml(paper, meta, false)}
    <div class="sec-bar">
      <span>PART I — One-Mark Questions</span>
      <span>${oneMarkQs.length} × 1 = ${oneMarkQs.length} Marks</span>
    </div>
    ${oneMarkQs.map(renderQuestionBlock).join('')}
    <div class="sec-bar">
      <span>PART II — Two-Mark Questions</span>
      <span>${twoMarkQs.length} × 2 = ${twoMarkQs.length * 2} Marks</span>
    </div>
    ${twoMarkQs.map(renderQuestionBlock).join('')}
    <div class="total-footer">
      <span>All the best! Read every question carefully.</span>
      <span>Total Marks: ${paper.totalMarks}</span>
    </div>
  </div>`;

  return wrapA4(`Unit Test 20 Marks - ${paper.label} - ${(meta.lessonMeta || UT20_LESSON_META).chapter}`, body);
}

export function buildUnitTest20AnswerKeyPrintHtml(paper: UT20Paper, meta: UT20PrintMeta): string {
  const rows = paper.questions
    .map(
      (q) => `<tr>
        <td style="font-weight:800;color:#0B3C7D;white-space:nowrap;">Q${q.questionNumber}</td>
        <td>${escapeHtml(q.lessonTopic)}</td>
        <td style="text-align:center;font-weight:800;">${q.marks}</td>
        <td style="font-weight:700;color:#14532D;">${escapeHtml(q.correctAnswer)}</td>
        <td>${escapeHtml(q.markingScheme)}</td>
      </tr>`
    )
    .join('');

  const body = `<div class="paper-frame">
    ${renderHeaderHtml(paper, meta, true)}
    <table class="key-table">
      <thead>
        <tr>
          <th style="width:7%;">Q#</th>
          <th style="width:20%;">Topic</th>
          <th style="width:8%;text-align:center;">Marks</th>
          <th style="width:32%;">Correct Answer</th>
          <th style="width:33%;">Marking Scheme</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="total-footer">
      <span>Confidential — For Teacher Evaluation Only</span>
      <span>Total: ${paper.totalMarks} Marks</span>
    </div>
  </div>`;

  return wrapA4(`Answer Key - Unit Test 20 Marks - ${paper.label}`, body);
}

export async function downloadUnitTest20Pdf(filename: string, html: string): Promise<void> {
  await downloadHtmlAsPdf({ html, filename });
}

export async function printUnitTest20Html(html: string): Promise<void> {
  await printHtmlViaIframeWaitImages(html);
}
