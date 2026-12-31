import type { Class1QBQuestion } from '../data/twoLittleHandsQuestionBankData';
import { QB_TYPE_LABELS, TLH_LESSON_META } from '../data/twoLittleHandsQuestionBankData';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from './pdfExport';
import { KARNATAKA_SEAL_URL } from './certificateGenerator';

export interface QBPaperHeaderMeta {
  schoolName: string;
  schoolAddress?: string;
  schoolLogoDataUrl?: string;
  dateLabel?: string;
  titleLabel?: string;
  instructions?: string;
  includeOralInTotal?: boolean;
  oralMarksEach?: number;
  writtenMaxMarks?: number;
  oralCount?: number;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeSchoolName(raw?: string): string {
  const clean = (raw || '').trim();
  return clean || 'My School';
}

function resolveAbsUrl(url?: string): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

function renderQBSchoolHeaderHtml(
  school: string,
  schoolAddress: string | undefined,
  schoolLogoDataUrl: string | undefined,
  paperTitle: string,
  lessonLine: string
): string {
  const addr = (schoolAddress || '').trim();
  const fallbackSealUrl = resolveAbsUrl(KARNATAKA_SEAL_URL);
  const sealHtml = schoolLogoDataUrl
    ? `<img class="qb-seal-img" src="${escapeHtml(schoolLogoDataUrl)}" alt="${escapeHtml(school)} seal" onerror="this.onerror=null;this.src='${escapeHtml(fallbackSealUrl)}';" />`
    : `<div class="qb-seal-fallback"><div class="qb-seal-fallback-inner"><img src="${escapeHtml(fallbackSealUrl)}" alt="Karnataka Emblem" onerror="this.onerror=null;this.src='/assets/aistudio/Seal_of_Karnataka_c0b42aca.png';" /></div></div>`;
  return `<div class="school-header">
    ${sealHtml}
    <div class="school-header-text">
      <h1 class="school-name">${escapeHtml(school)}</h1>
      ${addr ? `<div class="school-address">${escapeHtml(addr)}</div>` : ''}
      <div class="paper-title">${escapeHtml(paperTitle)}</div>
      <div class="lesson-line">${lessonLine}</div>
    </div>
    <div class="qb-header-spacer" aria-hidden="true"></div>
  </div>`;
}

function wrapA4Shell(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 11mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Nunito', 'Segoe UI', Arial, 'Noto Sans Kannada', sans-serif;
    color: #1D2B45;
    background: #FFFFFF;
    margin: 0;
    padding: 0;
    font-size: 12px;
    line-height: 1.48;
  }
  .page {
    border: 2px solid #0B3C7D;
    border-radius: 10px;
    padding: 16px 18px 18px;
    background: #FFFFFF;
  }
  .school-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    border-bottom: 2.5px solid #0B3C7D;
    padding-bottom: 8px;
    margin-bottom: 9px;
    gap: 12px;
  }
  .school-header-text {
    flex: 1;
    min-width: 0;
    text-align: center;
  }
  .qb-header-spacer {
    width: 56px;
    flex-shrink: 0;
  }
  .qb-seal-img {
    width: 56px;
    height: 56px;
    border-radius: 999px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .qb-seal-fallback {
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
  .qb-seal-fallback-inner {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    background: #FFFFFF;
    padding: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .qb-seal-fallback-inner img { width: 100%; height: 100%; object-fit: contain; }
  .school-name {
    margin: 0;
    font-size: 19px;
    font-weight: 800;
    color: #0B3C7D;
    letter-spacing: 0.2px;
    text-transform: uppercase;
  }
  .school-address {
    margin: 1px 0 2px;
    font-size: 11px;
    font-weight: 700;
    color: #334155;
    line-height: 1.3;
    white-space: pre-line;
  }
  .paper-title {
    margin: 3px 0 2px;
    font-size: 13.5px;
    font-weight: 800;
    color: #1B5FB0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .lesson-line {
    margin: 2px 0 0;
    font-size: 11px;
    font-weight: 700;
    color: #5B6B85;
  }
  .meta-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px 12px;
    background: #F4F9FF;
    border: 1.5px solid #D9E6F5;
    border-radius: 8px;
    padding: 8px 11px;
    margin-bottom: 9px;
    font-size: 11px;
    font-weight: 700;
    color: #0B3C7D;
  }
  .student-strip {
    display: grid;
    grid-template-columns: 1.9fr 1fr 0.9fr;
    gap: 10px;
    background: #FFFFFF;
    border: 1.5px solid #0B3C7D;
    border-radius: 8px;
    padding: 8px 11px;
    margin-bottom: 10px;
    font-size: 11px;
    font-weight: 800;
    color: #0B3C7D;
  }
  .fill-line {
    display: inline-block;
    border-bottom: 1.2px solid #5B6B85;
    min-width: 90px;
    height: 12px;
  }
  .instructions {
    background: #FFFDF4;
    border-left: 4px solid #FFC93C;
    border-top: 1px solid #F5D06B;
    border-right: 1px solid #F5D06B;
    border-bottom: 1px solid #F5D06B;
    border-radius: 6px;
    padding: 7px 11px;
    margin-bottom: 11px;
    font-size: 11px;
    color: #5C4300;
    font-weight: 600;
  }
  .sec-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #0B3C7D;
    color: #FFFFFF;
    border-radius: 6px;
    padding: 5px 11px;
    margin: 12px 0 8px;
    font-size: 11.5px;
    font-weight: 800;
    page-break-after: avoid;
  }
  .sec-bar span.sec-marks {
    color: #FFC93C;
    font-size: 11px;
  }
  .q-card {
    border: 1px solid #D9E6F5;
    border-radius: 7px;
    padding: 7px 10px;
    margin-bottom: 7px;
    page-break-inside: avoid;
  }
  .q-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 10px;
  }
  .q-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    border-radius: 999px;
    background: #FFC93C;
    color: #0B3C7D;
    font-weight: 800;
    font-size: 10.5px;
    margin-right: 6px;
    flex-shrink: 0;
  }
  .q-text-wrap {
    display: flex;
    align-items: flex-start;
    flex: 1;
    font-weight: 700;
    font-size: 11.8px;
    color: #1D2B45;
    white-space: pre-line;
  }
  .q-marks {
    white-space: nowrap;
    font-size: 10.5px;
    font-weight: 800;
    color: #0B3C7D;
    background: #EEF5FF;
    border: 1px solid #B9D5F7;
    border-radius: 5px;
    padding: 2px 7px;
  }
  .opts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 14px;
    margin: 6px 0 0 28px;
    font-size: 11px;
    font-weight: 600;
  }
  .opt-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .opt-box {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1.4px solid #0B3C7D;
    border-radius: 3px;
    flex-shrink: 0;
  }
  .write-line {
    border-bottom: 1.1px dashed #8FAFD4;
    height: 19px;
    margin: 3px 0 0 28px;
  }
  .meta-sub {
    margin: 3px 0 0 28px;
    font-size: 9.8px;
    color: #5B6B85;
    font-weight: 600;
  }
  .ans-box {
    margin: 5px 0 0 28px;
    background: #EEF5FF;
    border-left: 3px solid #1B5FB0;
    border-radius: 4px;
    padding: 5px 9px;
    font-size: 11px;
    color: #0B3C7D;
  }
  .scheme-box {
    margin: 3px 0 0 28px;
    background: #FFFDF4;
    border: 1px solid #F5D06B;
    border-radius: 4px;
    padding: 3px 8px;
    font-size: 10.2px;
    color: #8A5A00;
    font-weight: 700;
  }
  .all-best {
    margin-top: 14px;
    text-align: center;
    font-size: 11px;
    font-weight: 800;
    color: #0B3C7D;
    border-top: 1.5px dashed #B9D5F7;
    padding-top: 8px;
  }
  .data-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 6px;
    font-size: 11px;
  }
  .data-table th {
    background: #EEF5FF;
    color: #0B3C7D;
    border: 1px solid #B9D5F7;
    padding: 6px 8px;
    text-align: left;
    font-weight: 800;
  }
  .data-table td {
    border: 1px solid #D9E6F5;
    padding: 6px 8px;
    vertical-align: top;
    white-space: pre-line;
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export function buildQuestionPaperHtml(
  questions: Class1QBQuestion[],
  meta: QBPaperHeaderMeta
): string {
  const school = safeSchoolName(meta.schoolName);
  const oralQs = questions.filter((q) => q.category === 'oral');
  const oneQs = questions.filter((q) => q.category === 'one_mark');
  const twoQs = questions.filter((q) => q.category === 'two_marks');

  const oralMarksEach = meta.includeOralInTotal ? meta.oralMarksEach || 1 : 0;
  const writtenMarks = oneQs.length * 1 + twoQs.length * 2;
  const oralTotalMarks = oralQs.length * oralMarksEach;
  const totalMaxMarks = meta.writtenMaxMarks ?? writtenMarks + oralTotalMarks;
  const dateDisplay = meta.dateLabel || new Date().toLocaleDateString('en-IN');

  const instructionsText =
    meta.instructions ||
    (oralQs.length > 0 && !meta.includeOralInTotal
      ? 'Read each question carefully. Oral questions are assessed verbally (not included in written total). Written answers should be neat and clear.'
      : 'Read each question carefully. Write neat and simple answers. Check your answers before submitting.');

  let qNo = 1;

  const renderSection = (
    heading: string,
    marksLabel: string,
    items: Class1QBQuestion[],
    kind: 'oral' | 'one' | 'two'
  ) => {
    if (items.length === 0) return '';
    const cards = items
      .map((q) => {
        const num = qNo++;
        const markText =
          kind === 'oral'
            ? meta.includeOralInTotal
              ? `${oralMarksEach} ${oralMarksEach === 1 ? 'Mark' : 'Marks'} (Oral)`
              : 'Oral'
            : `${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}`;
        const optsHtml =
          q.options && q.options.length > 0
            ? `<div class="opts">${q.options
                .map(
                  (opt) =>
                    `<div class="opt-item"><span class="opt-box"></span><span>${escapeHtml(opt)}</span></div>`
                )
                .join('')}</div>`
            : '';
        const imgHtml = q.imageUrl
          ? `<div style="margin:8px 0;text-align:center;padding:8px;border:1px solid #D9E6F5;border-radius:8px;background:#FAFCFF;">
              <img src="${escapeHtml(q.imageUrl)}" alt="${escapeHtml(q.imageCaption || '')}" style="max-height:130px;max-width:220px;object-fit:contain;border-radius:6px;display:inline-block;" />
              ${q.imageCaption ? `<div style="font-size:9px;color:#5B6B85;font-weight:700;margin-top:3px;">${escapeHtml(q.imageCaption)}</div>` : ''}
            </div>`
          : '';
        const matchHtml =
          q.matchPairs && q.matchPairs.length > 0
            ? `<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:11px;border:1px solid #93B4DA;">
                <thead>
                  <tr style="background:#EEF5FF;color:#0B3C7D;">
                    <th style="width:50%;border:1px solid #93B4DA;padding:5px 8px;text-align:left;">${escapeHtml(q.matchHeaders?.[0] || 'Column A')}</th>
                    <th style="width:50%;border:1px solid #93B4DA;padding:5px 8px;text-align:left;">${escapeHtml(q.matchHeaders?.[1] || 'Column B')}</th>
                  </tr>
                </thead>
                <tbody>
                  ${q.matchPairs
                    .map(
                      (p, pi) => `<tr>
                        <td style="border:1px solid #CBD5E1;padding:6px 8px;font-weight:600;color:#0B3C7D;">${pi + 1}. ${escapeHtml(p.left)} <span style="float:right;color:#64748B;">( ___ )</span></td>
                        <td style="border:1px solid #CBD5E1;padding:6px 8px;font-weight:600;color:#1D2B45;">${String.fromCharCode(97 + pi)}) ${escapeHtml(p.right)}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>`
            : '';
        const linesHtml =
          kind === 'oral'
            ? `<div class="meta-sub">Teacher observation: &nbsp; &#9744; Spoke clearly &nbsp;&nbsp; &#9744; Good try</div>`
            : !optsHtml && !matchHtml
              ? kind === 'two'
                ? `<div class="write-line"></div><div class="write-line"></div>`
                : `<div class="write-line"></div>`
              : '';

        return `<div class="q-card">
          <div class="q-top">
            <div class="q-text-wrap"><span class="q-num">${num}</span><span>${escapeHtml(q.questionText)}</span></div>
            <span class="q-marks">${escapeHtml(markText)}</span>
          </div>
          ${imgHtml}
          ${matchHtml}
          ${optsHtml}
          ${linesHtml}
        </div>`;
      })
      .join('');
    return `<div class="sec-bar"><span>${escapeHtml(heading)}</span><span class="sec-marks">${escapeHtml(marksLabel)}</span></div>${cards}`;
  };

  const body = `<div class="page">
    ${renderQBSchoolHeaderHtml(
      school,
      meta.schoolAddress,
      meta.schoolLogoDataUrl,
      meta.titleLabel || 'Question Paper',
      `Textbook: ${TLH_LESSON_META.textbook} &nbsp;|&nbsp; Unit: ${TLH_LESSON_META.unit} &nbsp;|&nbsp; Chapter: ${TLH_LESSON_META.chapter}`
    )}

    <div class="meta-grid">
      <div><strong>Class:</strong> ${TLH_LESSON_META.classLabel}</div>
      <div><strong>Subject:</strong> ${TLH_LESSON_META.subject}</div>
      <div><strong>Max Marks:</strong> ${totalMaxMarks}${oralQs.length > 0 && !meta.includeOralInTotal ? ' (Written)' : ''}</div>
      <div><strong>Textbook:</strong> ${TLH_LESSON_META.textbook}</div>
      <div><strong>Date:</strong> ${escapeHtml(dateDisplay)}</div>
      <div><strong>Questions:</strong> ${questions.length}</div>
    </div>

    <div class="student-strip">
      <div>Student Name: <span class="fill-line" style="min-width:165px;"></span></div>
      <div>Roll No.: <span class="fill-line" style="min-width:70px;"></span></div>
      <div>Marks: _____ / ${totalMaxMarks}</div>
    </div>

    <div class="instructions"><strong>Instructions:</strong> ${escapeHtml(instructionsText)}</div>

    ${renderSection(
      'Section A: Oral Questions (Teacher-Assessed)',
      meta.includeOralInTotal ? `${oralQs.length} × ${oralMarksEach} = ${oralTotalMarks} Marks` : `${oralQs.length} Oral (Separate)`,
      oralQs,
      'oral'
    )}
    ${renderSection(
      'Section B: 1 Mark Questions',
      `${oneQs.length} × 1 = ${oneQs.length} Marks`,
      oneQs,
      'one'
    )}
    ${renderSection(
      'Section C: 2 Marks Questions',
      `${twoQs.length} × 2 = ${twoQs.length * 2} Marks`,
      twoQs,
      'two'
    )}

    <div class="all-best">&#9733; All the Best! &#9733;</div>
  </div>`;

  return wrapA4Shell(`${school} - Question Paper`, body);
}

export function buildAnswerKeyHtml(
  questions: Class1QBQuestion[],
  meta: QBPaperHeaderMeta
): string {
  const school = safeSchoolName(meta.schoolName);
  const oralQs = questions.filter((q) => q.category === 'oral');
  const oneQs = questions.filter((q) => q.category === 'one_mark');
  const twoQs = questions.filter((q) => q.category === 'two_marks');
  const oralMarksEach = meta.includeOralInTotal ? meta.oralMarksEach || 1 : 0;
  const writtenMarks = oneQs.length * 1 + twoQs.length * 2;
  const totalMaxMarks = writtenMarks + oralQs.length * oralMarksEach;
  const dateDisplay = meta.dateLabel || new Date().toLocaleDateString('en-IN');

  let qNo = 1;
  const renderRows = (items: Class1QBQuestion[], kind: 'oral' | 'one' | 'two') => {
    if (items.length === 0) return '';
    const title =
      kind === 'oral'
        ? 'Section A: Oral Questions – Expected Answers & Teacher Guidance'
        : kind === 'one'
          ? 'Section B: 1 Mark Questions – Answer Key'
          : 'Section C: 2 Marks Questions – Answer Key & 1 + 1 Marking Scheme';
    const rows = items
      .map((q) => {
        const num = qNo++;
        const marksText =
          kind === 'oral' ? (meta.includeOralInTotal ? `${oralMarksEach} M` : 'Oral') : `${q.marks} M`;
        const extra =
          kind === 'two' && q.markingScheme
            ? `<div style="margin-top:3px;color:#8A5A00;font-size:10px;font-weight:700;"><strong>Marking Scheme:</strong> ${escapeHtml(q.markingScheme)}</div>`
            : kind === 'oral' && q.teacherGuidance
              ? `<div style="margin-top:3px;color:#5B6B85;font-size:10px;"><strong>Guidance:</strong> ${escapeHtml(q.teacherGuidance)}</div>`
              : '';
        return `<tr>
          <td style="width:40px;font-weight:800;color:#0B3C7D;text-align:center;">${num}</td>
          <td style="width:36%;font-weight:600;">${escapeHtml(q.questionText)}<div style="font-size:9.5px;color:#5B6B85;margin-top:2px;">S${q.sessionNumber} · p. ${escapeHtml(q.textbookPage)} · ${escapeHtml(QB_TYPE_LABELS[q.questionType])}</div></td>
          <td><strong style="color:#0B3C7D;">${escapeHtml(q.correctAnswer)}</strong>${extra}</td>
          <td style="width:56px;text-align:center;font-weight:800;color:#0B3C7D;">${escapeHtml(marksText)}</td>
        </tr>`;
      })
      .join('');
    return `<div class="sec-bar"><span>${escapeHtml(title)}</span></div>
      <table class="data-table">
        <thead><tr><th>Q#</th><th>Question</th><th>Answer / Marking Scheme</th><th>Marks</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  };

  const body = `<div class="page">
    ${renderQBSchoolHeaderHtml(
      school,
      meta.schoolAddress,
      meta.schoolLogoDataUrl,
      meta.titleLabel ? `${meta.titleLabel} – Answer Key` : 'Answer Key & Marking Scheme',
      `Class 1 · English · ${TLH_LESSON_META.textbook} · ${TLH_LESSON_META.unit} · Chapter ${TLH_LESSON_META.chapter}`
    )}

    <div class="meta-grid">
      <div><strong>Date:</strong> ${escapeHtml(dateDisplay)}</div>
      <div><strong>Total Questions:</strong> ${questions.length}</div>
      <div><strong>Max Marks:</strong> ${totalMaxMarks}</div>
    </div>

    ${renderRows(oralQs, 'oral')}
    ${renderRows(oneQs, 'one')}
    ${renderRows(twoQs, 'two')}
  </div>`;

  return wrapA4Shell(`${school} - Answer Key`, body);
}

export function buildQuestionListPrintHtml(
  questions: Class1QBQuestion[],
  meta: {
    schoolName: string;
    schoolAddress?: string;
    schoolLogoDataUrl?: string;
    filterSummary: string;
    includeAnswers: boolean;
  }
): string {
  const school = safeSchoolName(meta.schoolName);
  const rows = questions
    .map((q, idx) => {
      const opts =
        q.options && q.options.length > 0
          ? `<div style="margin-top:3px;font-size:10px;color:#2B4A73;">Options: ${q.options.map(escapeHtml).join(' | ')}</div>`
          : '';
      const ans = meta.includeAnswers
        ? `<div class="ans-box"><strong>Answer:</strong> ${escapeHtml(q.correctAnswer)}${
            q.markingScheme
              ? `<br/><span style="color:#8A5A00;"><strong>Marking Scheme:</strong> ${escapeHtml(q.markingScheme)}</span>`
              : ''
          }${
            q.teacherGuidance
              ? `<br/><span style="color:#5B6B85;"><strong>Teacher Guidance:</strong> ${escapeHtml(q.teacherGuidance)}</span>`
              : ''
          }</div>`
        : '';
      const imgHtml = q.imageUrl
        ? `<div style="margin:8px 0;text-align:center;padding:8px;border:1px solid #D9E6F5;border-radius:8px;background:#FAFCFF;">
            <img src="${escapeHtml(q.imageUrl)}" alt="${escapeHtml(q.imageCaption || '')}" style="max-height:130px;max-width:220px;object-fit:contain;border-radius:6px;display:inline-block;" />
            ${q.imageCaption ? `<div style="font-size:9px;color:#5B6B85;font-weight:700;margin-top:3px;">${escapeHtml(q.imageCaption)}</div>` : ''}
          </div>`
        : '';
      const matchHtml =
        q.matchPairs && q.matchPairs.length > 0
          ? `<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:11px;border:1px solid #93B4DA;">
              <thead>
                <tr style="background:#EEF5FF;color:#0B3C7D;">
                  <th style="width:50%;border:1px solid #93B4DA;padding:5px 8px;text-align:left;">${escapeHtml(q.matchHeaders?.[0] || 'Column A')}</th>
                  <th style="width:50%;border:1px solid #93B4DA;padding:5px 8px;text-align:left;">${escapeHtml(q.matchHeaders?.[1] || 'Column B')}</th>
                </tr>
              </thead>
              <tbody>
                ${q.matchPairs
                  .map(
                    (p, pi) => `<tr>
                      <td style="border:1px solid #CBD5E1;padding:6px 8px;font-weight:600;color:#0B3C7D;">${pi + 1}. ${escapeHtml(p.left)} <span style="float:right;color:#64748B;">( ___ )</span></td>
                      <td style="border:1px solid #CBD5E1;padding:6px 8px;font-weight:600;color:#1D2B45;">${String.fromCharCode(97 + pi)}) ${escapeHtml(p.right)}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
          : '';
      return `<div class="q-card">
        <div class="q-top">
          <div class="q-text-wrap"><span class="q-num">${idx + 1}</span><span>${escapeHtml(q.questionText)}</span></div>
          <span class="q-marks">${q.category === 'oral' ? 'Oral' : `${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}`}</span>
        </div>
        ${imgHtml}
        ${matchHtml}
        ${opts}
        <div class="meta-sub">Session ${q.sessionNumber}: ${escapeHtml(q.sessionTitle)} · Page ${escapeHtml(q.textbookPage)} · ${escapeHtml(QB_TYPE_LABELS[q.questionType])}</div>
        ${ans}
      </div>`;
    })
    .join('');

  const body = `<div class="page">
    ${renderQBSchoolHeaderHtml(
      school,
      meta.schoolAddress,
      meta.schoolLogoDataUrl,
      'Question Bank – Class 1 English',
      `${TLH_LESSON_META.textbook} · ${TLH_LESSON_META.unit} · Chapter ${TLH_LESSON_META.chapter} · ${escapeHtml(meta.filterSummary)}`
    )}
    ${rows}
  </div>`;

  return wrapA4Shell(`${school} - Question Bank`, body);
}

export async function printQuestionBankHtml(html: string): Promise<void> {
  await printHtmlViaIframeWaitImages(html);
}

export async function downloadQuestionBankPdf(filename: string, html: string): Promise<void> {
  await downloadHtmlAsPdf({
    html,
    filename,
    stampFooter: true,
    footerRightText: `${TLH_LESSON_META.classLabel} · ${TLH_LESSON_META.subject} · ${TLH_LESSON_META.textbook}`,
  });
}
