import type {
  AnswerKeySection,
  ClassroomPackData,
  ClassroomWorksheet,
} from './classroomPackBuilder';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from './pdfExport';
import { KARNATAKA_SEAL_URL } from './certificateGenerator';

export interface PrintHeaderMeta {
  schoolName?: string;
  schoolAddress?: string;
  preparedBy?: string;
  schoolLogoDataUrl?: string;
}

export interface PrintableCompletedProject {
  studentName: string;
  rollNo: string;
  section: string;
  dateStr: string;
  projectTitle: string;
  wordLabels: Array<{ label: string; meaning: string }>;
  studentNote: string;
  checkedStepIds: string[];
  selectedStars: number;
  drawingDataUrl?: string;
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

function visualEmoji(key?: string): string {
  const map: Record<string, string> = {
    hands: '🙌', legs: '🦵', eyes: '👀', ears: '👂', nose: '👃', mouth: '👄',
    head: '🙂', knee: '🦵', soap: '🧼', water: '💧', towel: '🧻', apple: '🍎',
    ball: '⚽', cat: '🐱', dog: '🐶', egg: '🥚', frog: '🐸', morning: '🌅',
    afternoon: '☀️', evening: '🌇', night: '🌙', namaste: '🙏', please: '🎁',
    thankyou: '💛', sorry: '🤝', hop: '🦘', monkey: '🐒', tree: '🌳', duck: '🦆',
    bird: '🐦', cow: '🐄', hen: '🐔', sheep: '🐑', mango: '🥭', banana: '🍌',
    carrot: '🥕', peas: '🫛', tomato: '🍅', lunch: '🍛', umbrella: '☂️',
    rainbow: '🌈', flower: '🌸', summer: '🍦', winter: '🧥', cap: '🧢',
    basket: '🧺', book: '📖', pencil: '✏️', rabbit: '🐰', squirrel: '🐿️',
    fish: '🐟', school: '🏫', star: '⭐', mother: '👩', father: '👨',
    grandmother: '👵', teacher: '🧑‍🏫', doctor: '🩺', farmer: '👨‍🌾',
    soldier: '🪖', grain: '🌾', house: '🏠', ant: '🐜', bag: '🎒', goat: '🐐',
    ice: '🧊', kite: '🪁', lion: '🦁', orange: '🍊', parrot: '🦜', rat: '🐭',
    table: '🪑', van: '🚐', zebra: '🦓', bee: '🐝', door: '🚪', elephant: '🐘',
    balloon: '🎈', clock: '⏰', drum: '🥁', bear: '🐻', cloud: '☁️', lamp: '🪔',
    spoon: '🥄', mat: '🧶', sea: '🌊', pond: '💧', tooth: '🦷', sugarcane: '🌿',
    leaf: '🍃', circle: '🔵', garden: '🏡', farm: '🌾', village: '🏡',
    city: '🏙️', window: '🪟', sleep: '😴', garland: '🌼', poem: '📜',
    clever: '💡', healthy: '💪', wool: '🧶', violet: '🟣', saw: '🪚',
    chariot: '🛕', guava: '🍐', papaya: '🥭', fisherman: '🚣', empty: '🧺',
    tail: '🐒', child: '🧒',
  };
  return (key && map[key]) || '';
}

function wrapA4Doc(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 10mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Noto Sans Kannada', 'Nunito', 'Segoe UI', system-ui, -apple-system, sans-serif;
    color: #1D2B45;
    margin: 0;
    padding: 0;
    background: #FFFFFF;
    font-size: 12px;
    line-height: 1.5;
  }
  .page {
    border: 2px solid #D9E6F5;
    border-radius: 14px;
    padding: 14px 16px 16px;
    margin-bottom: 14px;
    page-break-after: always;
    background: #FFFFFF;
  }
  .page:last-child { page-break-after: auto; margin-bottom: 0; }
  .school-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2.5px solid #0B3C7D;
    padding-bottom: 8px;
    margin-bottom: 9px;
    gap: 12px;
  }
  .school-brand {
    display: flex;
    flex-direction: row;
    align-items: center;
    text-align: center;
    gap: 12px;
    width: 100%;
  }
  .school-brand-text {
    flex: 1;
    min-width: 0;
    text-align: center;
  }
  .school-header-spacer {
    width: 58px;
    flex-shrink: 0;
  }
  .school-emblem {
    width: 58px;
    height: 58px;
    border-radius: 999px;
    background: #072D5E;
    border: 2px solid #F5CF6A;
    padding: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .school-emblem-inner {
    width: 100%;
    height: 100%;
    border-radius: 999px;
    background: #FFFFFF;
    border: 1.5px solid #F5CF6A;
    padding: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .school-emblem-inner img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .school-emblem-img {
    width: 58px;
    height: 58px;
    border-radius: 999px;
    object-fit: contain;
    flex-shrink: 0;
    display: block;
  }
  .school-name { font-size: 16px; font-weight: 900; color: #0B3C7D; margin: 0; line-height: 1.2; text-transform: uppercase; }
  .school-address { font-size: 10.5px; color: #334155; margin: 2px 0 0; font-weight: 700; line-height: 1.28; white-space: pre-line; }
  .school-sub { font-size: 10px; color: #5B6B85; margin: 2px 0 0; font-weight: 600; }
  .meta-right { text-align: center; font-size: 10.5px; color: #1B5FB0; font-weight: 800; margin-top: 2px; }
  .meta-sub { font-weight: 600; color: #5B6B85; font-size: 9.5px; }
  .student-strip {
    display: grid;
    grid-template-columns: 1.8fr 1fr 0.8fr 0.9fr;
    gap: 10px;
    background: #F4F9FF;
    border: 1.5px solid #D9E6F5;
    border-radius: 10px;
    padding: 8px 11px;
    margin-bottom: 11px;
    font-size: 11px;
    font-weight: 800;
    color: #0B3C7D;
  }
  .line-slot { border-bottom: 1.2px solid #5B6B85; height: 14px; margin-top: 2px; }
  .ws-banner {
    background: #EEF5FF;
    border-left: 5px solid #0B3C7D;
    border-radius: 8px;
    padding: 8px 12px;
    margin-bottom: 11px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .ws-banner h1 { font-size: 14.5px; margin: 0; color: #0B3C7D; }
  .ws-banner p { font-size: 10.5px; margin: 2px 0 0; color: #2B4A73; font-weight: 600; }
  .marks-box {
    border: 2px solid #0B3C7D;
    background: #FFFFFF;
    border-radius: 8px;
    padding: 4px 9px;
    font-size: 11px;
    font-weight: 800;
    color: #0B3C7D;
    white-space: nowrap;
  }
  .sec-bar {
    background: #0B3C7D;
    color: #FFFFFF;
    border-radius: 7px;
    padding: 4px 10px;
    font-size: 11.5px;
    font-weight: 800;
    margin: 10px 0 7px;
    page-break-after: avoid;
  }
  .word-bank {
    border: 1.5px dashed #0B3C7D;
    background: #FFFDF4;
    border-radius: 9px;
    padding: 7px 10px;
    margin-bottom: 10px;
  }
  .word-bank strong { color: #8A5A00; font-size: 10.5px; text-transform: uppercase; }
  .wb-chip {
    display: inline-block;
    border: 1.2px solid #F5D06B;
    background: #FFFFFF;
    border-radius: 6px;
    padding: 2px 8px;
    margin: 3px 4px 0 0;
    font-weight: 800;
    font-size: 11px;
    color: #0B3C7D;
  }
  .q-card {
    border: 1.2px solid #D9E6F5;
    border-radius: 9px;
    padding: 8px 10px;
    margin-bottom: 7px;
    page-break-inside: avoid;
    background: #FFFFFF;
  }
  .q-row { display: flex; gap: 9px; align-items: flex-start; }
  .q-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 24px;
    background: #FFC93C;
    color: #0B3C7D;
    font-weight: 800;
    font-size: 10.5px;
    border-radius: 999px;
    flex-shrink: 0;
  }
  .q-clip {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1.5px solid #D9E6F5;
    background: #F4F9FF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }
  .q-prompt { font-weight: 800; color: #1D2B45; font-size: 12px; flex: 1; }
  .q-marks { font-size: 10px; color: #5B6B85; white-space: nowrap; font-weight: 700; }
  .q-img {
    max-height: 82px;
    max-width: 150px;
    object-fit: contain;
    border: 1px solid #D9E6F5;
    border-radius: 6px;
    margin-top: 5px;
  }
  .opts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 5px 12px;
    margin-top: 6px;
    font-size: 11px;
    font-weight: 700;
  }
  .opt-item { display: flex; align-items: center; gap: 6px; }
  .checkbox {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1.5px solid #0B3C7D;
    border-radius: 3px;
    flex-shrink: 0;
  }
  .ruled {
    border-bottom: 1.2px dashed #5B6B85;
    height: 22px;
    margin-top: 3px;
  }
  .trace-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 6px;
  }
  .trace-box {
    border: 1.2px dashed #8FAFD4;
    border-radius: 6px;
    height: 28px;
    padding: 3px 8px;
    font-size: 13px;
    color: #C5D9F1;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .draw-box {
    border: 2px dashed #0B3C7D;
    border-radius: 12px;
    height: 165px;
    margin-top: 6px;
    background: #F4F9FF;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding-bottom: 8px;
    color: #5B6B85;
    font-size: 10.5px;
    font-weight: 700;
  }
  table { width: 100%; border-collapse: collapse; margin-top: 5px; font-size: 11px; }
  th, td { border: 1px solid #D9E6F5; padding: 5px 7px; text-align: left; vertical-align: top; }
  th { background: #EEF5FF; color: #0B3C7D; font-weight: 800; }
  .dict-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .dict-card {
    border: 1.2px solid #D9E6F5;
    border-radius: 9px;
    padding: 7px 9px;
    page-break-inside: avoid;
    display: flex;
    gap: 8px;
    align-items: flex-start;
    background: #F4F9FF;
  }
  .stanza {
    border: 1.2px solid #D9E6F5;
    border-left: 5px solid #FFC93C;
    border-radius: 9px;
    padding: 9px 12px;
    margin-bottom: 9px;
    page-break-inside: avoid;
    background: #F4F9FF;
  }
  .footer-sign {
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1.5px solid #D9E6F5;
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: #0B3C7D;
    font-weight: 800;
  }
  .word-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-top: 8px;
  }
  .word-slot-card {
    border: 1.5px solid #B9D5F7;
    border-radius: 8px;
    padding: 6px;
    text-align: center;
    background: #F4F9FF;
  }
  @media print {
    html, body { width: 100%; margin: 0; padding: 0; background: #FFFFFF; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page { width: 100%; max-width: 190mm; border: 1.5px solid #D9E6F5; margin: 0 auto; break-inside: avoid; page-break-inside: avoid; }
    .page + .page { page-break-before: auto; }
    .q-card, .dict-card, .stanza { break-inside: avoid; page-break-inside: avoid; }
    .sec-bar { break-after: avoid; page-break-after: avoid; }
  }
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

function renderSchoolHeader(
  pack: ClassroomPackData,
  sectionLabel: string,
  meta?: PrintHeaderMeta,
  includeStudentStrip = true,
  overrideStudent?: { studentName?: string; section?: string; rollNo?: string; dateStr?: string }
): string {
  const school = meta?.schoolName?.trim() || 'My School';
  const schoolAddress = meta?.schoolAddress?.trim() || '';
  const prepared = meta?.preparedBy?.trim();
  const lessonTitle = pack.isKannada
    ? pack.titleKn || pack.titleEn
    : pack.titleEn;

  const fallbackSealUrl = resolveAbsUrl(KARNATAKA_SEAL_URL);
  const logoHtml = meta?.schoolLogoDataUrl
    ? `<img class="school-emblem-img" src="${escapeHtml(meta.schoolLogoDataUrl)}" alt="${escapeHtml(school)} seal" onerror="this.onerror=null;this.src='${escapeHtml(fallbackSealUrl)}';" />`
    : `<div class="school-emblem"><div class="school-emblem-inner"><img src="${escapeHtml(fallbackSealUrl)}" alt="Government of Karnataka Emblem" onerror="this.onerror=null;this.src='/assets/aistudio/Seal_of_Karnataka_c0b42aca.png';" /></div></div>`;

  return `
  <div class="school-header">
    <div class="school-brand">
      ${logoHtml}
      <div class="school-brand-text">
        <p class="school-name">${escapeHtml(school)}</p>
        ${schoolAddress ? `<p class="school-address">${escapeHtml(schoolAddress)}</p>` : ''}
        <p class="school-sub">${escapeHtml(pack.classLabel)} · ${escapeHtml(pack.subjectLabel)} · ${escapeHtml(lessonTitle)}</p>
        <div class="meta-right">${escapeHtml(sectionLabel)}${prepared ? ` · <span class="meta-sub">Prepared by: ${escapeHtml(prepared)}</span>` : ''}</div>
      </div>
      <div class="school-header-spacer" aria-hidden="true"></div>
    </div>
  </div>
  ${
    includeStudentStrip
      ? `<div class="student-strip">
          <div>Student Name:${overrideStudent?.studentName ? `<div style="color:#1D2B45;margin-top:2px;">${escapeHtml(overrideStudent.studentName)}</div>` : `<div class="line-slot"></div>`}</div>
          <div>Class · Section:${overrideStudent?.section ? `<div style="color:#1D2B45;margin-top:2px;">${escapeHtml(overrideStudent.section)}</div>` : `<div class="line-slot"></div>`}</div>
          <div>Roll No.:${overrideStudent?.rollNo ? `<div style="color:#1D2B45;margin-top:2px;">${escapeHtml(overrideStudent.rollNo)}</div>` : `<div class="line-slot"></div>`}</div>
          <div>Date:${overrideStudent?.dateStr ? `<div style="color:#1D2B45;margin-top:2px;">${escapeHtml(overrideStudent.dateStr)}</div>` : `<div class="line-slot"></div>`}</div>
        </div>`
      : ''
  }`;
}

function renderWorksheetBody(
  pack: ClassroomPackData,
  ws: ClassroomWorksheet,
  meta?: PrintHeaderMeta
): string {
  const title = pack.isKannada ? ws.titleKn : ws.titleEn;
  const instr = pack.isKannada ? ws.instructionsKn : ws.instructionsEn;

  let lastSec = '';
  const qsHtml = ws.questions
    .map((q) => {
      const secKey = q.sectionCode || '';
      const secHeader =
        secKey && secKey !== lastSec
          ? `<div class="sec-bar">${escapeHtml(
              pack.isKannada ? q.sectionTitleKn || q.sectionTitleEn || `Section ${secKey}` : q.sectionTitleEn || `Section ${secKey}`
            )}</div>`
          : '';
      if (secKey) lastSec = secKey;

      const prompt = pack.isKannada && q.promptKn ? q.promptKn : q.prompt;
      const clip = visualEmoji(q.visualKey);
      const imgTag = q.imageUrl
        ? `<img class="q-img" src="${escapeHtml(resolveAbsUrl(q.imageUrl))}" alt="" />`
        : '';

      let body = '';
      if (q.type === 'mcq' || q.type === 'true_false') {
        const opts = q.options || ['True', 'False'];
        body = `<div class="opts">${opts
          .map(
            (opt) =>
              `<div class="opt-item"><span class="checkbox"></span><span>${escapeHtml(opt)}</span></div>`
          )
          .join('')}</div>`;
      } else if (q.type === 'spelling') {
        body = `<div class="trace-row">
          <div class="trace-box">${escapeHtml(q.correctAnswer || '')}</div>
          <div class="trace-box"></div>
        </div>`;
      } else if (q.type === 'fill_blank') {
        body = `<div class="ruled"></div>`;
      } else if (q.type === 'matching' && q.matchPairs?.length) {
        const reversed = [...q.matchPairs.map((p) => p.right)].reverse();
        body = `<table>
          <thead><tr><th style="width:45%;">Column A</th><th style="width:10%;text-align:center;">Ans</th><th style="width:45%;">Column B</th></tr></thead>
          <tbody>
            ${q.matchPairs
              .map(
                (p, idx) =>
                  `<tr><td><strong>${idx + 1}.</strong> ${escapeHtml(p.left)}</td><td style="text-align:center;">(&nbsp;&nbsp;)</td><td><strong>${String.fromCharCode(97 + idx)})</strong> ${escapeHtml(reversed[idx] || p.right)}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>`;
      } else if (q.type === 'short_answer') {
        body = `<div class="ruled"></div>`;
      } else if (q.type === 'oral') {
        body = `<div style="margin-top:6px;font-size:10.5px;color:#2B4A73;font-weight:700;">★ Say aloud: &nbsp;<span class="checkbox"></span> Spoke Clearly &nbsp;&nbsp;<span class="checkbox"></span> Good Try!</div>`;
      } else if (q.type === 'drawing') {
        body = `<div class="draw-box">Draw & colour your picture inside this box</div><div class="ruled"></div>`;
      }

      return `${secHeader}<div class="q-card">
        <div class="q-row">
          <span class="q-badge">Q${q.number}</span>
          ${clip && !q.imageUrl ? `<div class="q-clip">${clip}</div>` : ''}
          <div style="flex:1;min-width:0;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
              <div class="q-prompt">${escapeHtml(prompt)}</div>
              <div class="q-marks">${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}</div>
            </div>
            ${imgTag}
            ${body}
          </div>
        </div>
      </div>`;
    })
    .join('');

  const learningGoal = pack.isKannada
    ? ws.learningObjectiveKn || ws.learningObjectiveEn
    : ws.learningObjectiveEn;

  return `<div class="page">
    ${renderSchoolHeader(pack, `Worksheet ${ws.worksheetNumber}`, meta, true)}
    <div class="ws-banner">
      <div>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(instr)}</p>
      </div>
      <div class="marks-box">${pack.isKannada ? 'ಅಂಕ' : 'Marks'}: ___ / ${ws.totalMarks}</div>
    </div>
    ${
      learningGoal
        ? `<div style="background:#F4F9FF;border:1px solid #D9E6F5;border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:10.5px;color:#0B3C7D;font-weight:700;"><span style="background:#FFC93C;padding:1px 6px;border-radius:4px;font-size:9.5px;font-weight:800;text-transform:uppercase;margin-right:6px;">${pack.isKannada ? 'ಕಲಿಕಾ ಗುರಿ' : 'Learning Goal'}</span>${escapeHtml(learningGoal)}</div>`
        : ''
    }
    ${
      ws.wordBank && ws.wordBank.length > 0
        ? `<div class="word-bank"><strong>${pack.isKannada ? 'ಪದಗಳ ಪೆಟ್ಟಿಗೆ: ' : 'Word Box: '}</strong>${ws.wordBank
            .map((w) => `<span class="wb-chip">${escapeHtml(w)}</span>`)
            .join('')}</div>`
        : ''
    }
    ${qsHtml}
    <div class="footer-sign">
      <span>${pack.isKannada ? 'ಸ್ವಯಂ ಮೌಲ್ಯಮಾಪನ: ☆☆☆' : 'Self-Check: ☆☆☆ I did my best!'}</span>
      <span>${pack.isKannada ? 'ಪೋಷಕರ ಸಹಿ: _____________' : 'Parent Sign: _____________'}</span>
      <span>${pack.isKannada ? 'ಶಿಕ್ಷಕರ ಸಹಿ: _____________' : 'Teacher Sign: _____________'}</span>
    </div>
  </div>`;
}

function renderDictionaryBody(pack: ClassroomPackData, meta?: PrintHeaderMeta): string {
  const cards = pack.dictionary
    .map((d) => {
      const clip = visualEmoji(d.visualKey) || '';
      const imgOrClip = d.imageUrl
        ? `<img src="${escapeHtml(resolveAbsUrl(d.imageUrl))}" style="width:42px;height:42px;object-fit:cover;border-radius:8px;border:1px solid #D9E6F5;flex-shrink:0;" alt="" />`
        : `<div class="q-clip">${escapeHtml(clip || d.letterGroup)}</div>`;
      return `<div class="dict-card">
        ${imgOrClip}
        <div style="min-width:0;flex:1;">
          <div style="font-weight:800;color:#0B3C7D;font-size:12px;">
            ${escapeHtml(d.word)}
            ${d.kannadaWord && d.kannadaWord !== d.word ? ` <span style="color:#8A5A00;">· ${escapeHtml(d.kannadaWord)}</span>` : ''}
          </div>
          <div style="font-size:10.5px;color:#2B4A73;">${escapeHtml(d.meaningEn)}${d.meaningKn && d.meaningKn !== d.meaningEn ? ` (${escapeHtml(d.meaningKn)})` : ''}</div>
          ${d.exampleEn ? `<div style="font-size:10px;color:#5B6B85;font-style:italic;margin-top:2px;">“${escapeHtml(d.exampleEn)}”</div>` : ''}
        </div>
      </div>`;
    })
    .join('');

  return `<div class="page">
    ${renderSchoolHeader(pack, 'Bilingual Glossary · ಪದಕೋಶ', meta, false)}
    <div class="ws-banner">
      <div>
        <h1>${pack.isKannada ? 'ಪಾಠದ ದ್ವಿಭಾಷಾ ಪದಕೋಶ' : 'Bilingual Picture Glossary · ದ್ವಿಭಾಷಾ ಪದಕೋಶ'}</h1>
        <p>${pack.dictionary.length} key words with meanings and examples from this lesson.</p>
      </div>
    </div>
    <div class="dict-grid">${cards}</div>
  </div>`;
}

function renderReadingSheetBody(pack: ClassroomPackData, meta?: PrintHeaderMeta): string {
  const rs = pack.readingSheet;
  const sectionsHtml = rs.sections
    .map(
      (s) => `<div class="stanza">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
          <strong style="color:#0B3C7D;font-size:12.5px;">${s.number}. ${escapeHtml(pack.isKannada && s.headingKn ? s.headingKn : s.headingEn)}</strong>
          ${s.sourcePage ? `<span style="font-size:9.5px;color:#5B6B85;">Page ${s.sourcePage}</span>` : ''}
        </div>
        <div style="display:flex;gap:10px;align-items:flex-start;">
          ${s.imageUrl ? `<img class="q-img" style="max-height:80px;margin-top:0;" src="${escapeHtml(resolveAbsUrl(s.imageUrl))}" alt="" />` : ''}
          <div style="flex:1;">
            <div style="white-space:pre-line;font-weight:700;font-size:12px;color:#1D2B45;">${escapeHtml(s.text)}</div>
            ${s.explanationEn && s.explanationEn !== s.text ? `<div style="font-size:10.5px;color:#2B4A73;margin-top:3px;">${escapeHtml(s.explanationEn)}</div>` : ''}
            ${s.explanationKn ? `<div style="font-size:10.5px;color:#8A5A00;margin-top:2px;">${escapeHtml(s.explanationKn)}</div>` : ''}
          </div>
        </div>
      </div>`
    )
    .join('');

  return `<div class="page">
    ${renderSchoolHeader(pack, rs.format === 'poem' ? (pack.isKannada ? 'ಪದ್ಯದ ಹಾಳೆ' : 'Poem Sheet') : (pack.isKannada ? 'ಪಾಠದ ಹಾಳೆ' : 'Prose Sheet'), meta, false)}
    <div class="ws-banner">
      <div>
        <h1>${escapeHtml(pack.isKannada ? rs.titleKn || rs.titleEn : rs.titleEn)}</h1>
        <p>${rs.authorName ? `By ${escapeHtml(pack.isKannada ? rs.authorNameKn || rs.authorName : rs.authorName)} · ` : ''}${rs.format === 'poem' ? 'Recite with joyful actions!' : 'Read aloud together!'}</p>
      </div>
    </div>
    ${sectionsHtml}
    ${
      rs.sightWords.length > 0
        ? `<div class="word-bank"><strong>${pack.isKannada ? 'ಮುಖ್ಯ ಪದಗಳು: ' : 'Sight Words: '}</strong>${rs.sightWords
            .map((w) => `<span class="wb-chip">${escapeHtml(w)}</span>`)
            .join('')}</div>`
        : ''
    }
    <div class="q-card" style="background:#FFFDF4;border-color:#FFC93C;">
      <strong style="color:#8A5A00;">${pack.isKannada ? 'ಪಾಠದ ಸಂದೇಶ:' : 'What We Learn (Moral / Takeaway):'}</strong>
      <div style="margin-top:3px;font-weight:700;">${escapeHtml(pack.isKannada ? rs.moralKn : rs.moralEn)}</div>
    </div>
  </div>`;
}

function renderProjectBody(pack: ClassroomPackData, meta?: PrintHeaderMeta): string {
  const pr = pack.project;
  return `<div class="page">
    ${renderSchoolHeader(pack, pack.isKannada ? 'ಯೋಜನಾ ಕಾರ್ಯ' : 'Project Work', meta, true)}
    <div class="ws-banner">
      <div>
        <h1>${escapeHtml(pack.isKannada ? pr.titleKn : pr.titleEn)}</h1>
        <p>${escapeHtml(pack.isKannada ? pr.goalKn : pr.goalEn)}</p>
      </div>
      <div class="marks-box">Offline Sheet</div>
    </div>
    <div class="q-card">
      <strong style="color:#0B3C7D;">${pack.isKannada ? 'ಬೇಕಾಗುವ ಸಾಮಗ್ರಿಗಳು:' : 'Materials Needed:'}</strong>
      <ul style="margin:4px 0 0 18px;padding:0;font-size:11px;">
        ${(pack.isKannada ? pr.materialsKn : pr.materialsEn)
          .map((m) => `<li>${escapeHtml(m)}</li>`)
          .join('')}
      </ul>
    </div>
    <div class="sec-bar">${pack.isKannada ? 'ಹಂತಗಳು (ಪೂರ್ಣಗೊಳಿಸಿದಂತೆ ✓ ಹಾಕಿ)' : 'Steps (Tick ✓ as you complete each step!)'}</div>
    <table>
      <tbody>
        ${pr.steps
          .map(
            (st) => `<tr>
              <td style="width:28px;text-align:center;"><span class="checkbox"></span></td>
              <td><strong>${st.stepNumber}. ${escapeHtml(pack.isKannada ? st.titleKn : st.titleEn)}:</strong> ${escapeHtml(pack.isKannada ? st.instructionKn : st.instructionEn)}</td>
            </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div class="sec-bar">${pack.isKannada ? 'ನನ್ನ ಯೋಜನೆಯ ಚಿತ್ರ & ಹೊಸ ಪದಗಳು' : 'My Project Drawing & Word Labels'}</div>
    <div class="draw-box" style="height:175px;">${escapeHtml(pack.isKannada ? pr.drawingIdeaKn : pr.drawingIdeaEn)}</div>
    <div class="word-grid">
      ${Array.from({ length: pr.posterSlotCount || 4 })
        .map((_, i) => `<div class="word-slot-card"><div style="font-size:10px;font-weight:800;color:#0B3C7D;">Word ${i + 1}</div><div class="ruled"></div></div>`)
        .join('')}
    </div>
    <div class="q-card" style="margin-top:9px;">
      <strong style="color:#0B3C7D;">${escapeHtml(pack.isKannada ? pr.reflectionPromptKn : pr.reflectionPromptEn)}</strong>
      <div class="ruled"></div>
      <div class="ruled"></div>
    </div>
    <div class="footer-sign">
      <span>Self Check: ☆☆☆</span>
      <span>Teacher Signature: _________________</span>
    </div>
  </div>`;
}

export function buildCompletedProjectPrintHtml(
  pack: ClassroomPackData,
  project: PrintableCompletedProject,
  meta?: PrintHeaderMeta
): string {
  const pr = pack.project;
  const wordCards = project.wordLabels
    .filter((w) => w.label.trim() || w.meaning.trim())
    .map(
      (w) =>
        `<div class="word-slot-card">
          <div style="font-weight:800;color:#0B3C7D;font-size:12px;">${escapeHtml(w.label)}</div>
          <div style="font-size:10.5px;color:#8A5A00;font-weight:700;">${escapeHtml(w.meaning)}</div>
        </div>`
    )
    .join('');

  const starsHtml = project.selectedStars > 0 ? '★'.repeat(project.selectedStars) : '★★★';

  const body = `<div class="page">
    ${renderSchoolHeader(
      pack,
      'Completed Project Poster · ಪೂರ್ಣ ಯೋಜನೆ',
      meta,
      true,
      {
        studentName: project.studentName,
        section: project.section,
        rollNo: project.rollNo,
        dateStr: project.dateStr,
      }
    )}
    <div class="ws-banner">
      <div>
        <h1>${escapeHtml(project.projectTitle || (pack.isKannada ? pr.titleKn : pr.titleEn))}</h1>
        <p>${escapeHtml(pack.isKannada ? pr.goalKn : pr.goalEn)}</p>
      </div>
      <div class="marks-box" style="font-size:13px;">${starsHtml}</div>
    </div>
    ${
      project.drawingDataUrl
        ? `<div style="border:2px solid #0B3C7D;border-radius:12px;overflow:hidden;background:#FFFFFF;padding:6px;text-align:center;">
            <img src="${escapeHtml(project.drawingDataUrl)}" style="max-width:100%;max-height:310px;object-fit:contain;display:block;margin:0 auto;" alt="Student project artwork" />
          </div>`
        : `<div class="draw-box" style="height:220px;">Student Drawing Space</div>`
    }
    ${wordCards ? `<div class="sec-bar">${pack.isKannada ? 'ನನ್ನ ಪಾಠದ ಹೊಸ ಪದಗಳು' : 'My Lesson Words'}</div><div class="word-grid">${wordCards}</div>` : ''}
    ${
      project.studentNote.trim()
        ? `<div class="q-card" style="margin-top:10px;background:#F4F9FF;border-color:#FFC93C;">
            <strong style="color:#0B3C7D;">${pack.isKannada ? 'ನನ್ನ ವಾಕ್ಯ / ಅನುಭವ:' : 'My Project Sentence:'}</strong>
            <div style="margin-top:4px;font-size:12.5px;font-weight:700;color:#1D2B45;">${escapeHtml(project.studentNote)}</div>
          </div>`
        : ''
    }
    <div class="footer-sign">
      <span>Steps Completed: ${project.checkedStepIds.length} / ${pr.steps.length}</span>
      <span>Teacher Signature: _________________</span>
    </div>
  </div>`;

  return wrapA4Doc(`${pack.titleEn} - My Project Poster`, body);
}

function renderAnswerKeyBody(
  pack: ClassroomPackData,
  sections: AnswerKeySection[],
  meta?: PrintHeaderMeta
): string {
  const blocks = sections
    .map(
      (sec) => `<div class="q-card">
        <strong style="color:#0B3C7D;font-size:12.5px;">${escapeHtml(pack.isKannada ? sec.titleKn : sec.titleEn)} (${sec.totalMarks} Marks)</strong>
        <table>
          <thead><tr><th style="width:42px;">Q#</th><th style="width:40%;">Question</th><th>Answer</th><th style="width:48px;">Marks</th></tr></thead>
          <tbody>
            ${sec.items
              .map(
                (it) =>
                  `<tr><td><strong>Q${it.number}</strong></td><td>${escapeHtml(it.promptShort)}</td><td><strong>${escapeHtml(it.answer)}</strong></td><td>${it.marks}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>`
    )
    .join('');

  return `<div class="page">
    ${renderSchoolHeader(pack, 'Answer Key · ಉತ್ತರ ಸೂಚಿ', meta, false)}
    <div class="ws-banner">
      <div>
        <h1>${pack.isKannada ? 'ಶಿಕ್ಷಕರ ಉತ್ತರ ಸೂಚಿ (ಎಲ್ಲಾ 5 ಕಾರ್ಯಪತ್ರಗಳು)' : 'Complete Answer Key (All 5 Worksheets)'}</h1>
        <p>For quick, happy classroom checking!</p>
      </div>
    </div>
    ${blocks}
  </div>`;
}

export function buildWorksheetPrintHtml(
  pack: ClassroomPackData,
  ws: ClassroomWorksheet,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(`${pack.titleEn} - Worksheet ${ws.worksheetNumber}`, renderWorksheetBody(pack, ws, meta));
}

export function buildAllWorksheetsPrintHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(
    `${pack.titleEn} - All 5 Worksheets`,
    pack.worksheets.map((ws) => renderWorksheetBody(pack, ws, meta)).join('')
  );
}

export function buildDictionaryPrintHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(`${pack.titleEn} - Bilingual Glossary`, renderDictionaryBody(pack, meta));
}

export function buildReadingSheetPrintHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(`${pack.titleEn} - Reading Sheet`, renderReadingSheetBody(pack, meta));
}

export function buildProjectPrintHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(`${pack.titleEn} - Offline Project Sheet`, renderProjectBody(pack, meta));
}

export function buildAnswerKeyPrintHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  return wrapA4Doc(`${pack.titleEn} - Answer Key`, renderAnswerKeyBody(pack, pack.answerKey, meta));
}

export function buildFullClassroomPackHtml(
  pack: ClassroomPackData,
  meta?: PrintHeaderMeta
): string {
  const fullBody = [
    ...pack.worksheets.map((ws) => renderWorksheetBody(pack, ws, meta)),
    renderDictionaryBody(pack, meta),
    renderReadingSheetBody(pack, meta),
    renderProjectBody(pack, meta),
    renderAnswerKeyBody(pack, pack.answerKey, meta),
  ].join('');
  return wrapA4Doc(`${pack.titleEn} - Printable Classroom Pack`, fullBody);
}

export function printHtmlViaIframe(html: string): void {
  void printHtmlViaIframeWaitImages(html);
}

export async function downloadPdfFromHtml(filename: string, html: string): Promise<void> {
  await downloadHtmlAsPdf({ html, filename });
}

export function downloadHtmlFile(filename: string, html: string): void {
  if (typeof document === 'undefined') return;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.replace(/[^a-zA-Z0-9._-]+/g, '-');
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
