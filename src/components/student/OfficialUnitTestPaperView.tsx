import React, { useMemo, useState } from 'react';
import { FileDown, FileText, Printer } from 'lucide-react';
import type { LessonLearningPackage, UnitTestQuestion } from '../../types/step4';
import { resolveBalancedOfficialUnitTest } from '../../utils/officialUnitTestBuilder';
import {
  downloadAnswerKeyPdf as downloadGeneratedAnswerKeyPdf,
  downloadStudentPaperPdf as downloadGeneratedStudentPaperPdf,
  downloadStudentPaperWord as downloadGeneratedStudentPaperWord,
  printStudentPaperDirect as printGeneratedStudentPaperDirect,
} from '../../utils/class1EnglishExport';
import { downloadHtmlAsPdf, printHtmlViaIframeWaitImages } from '../../utils/pdfExport';
import { SafeImage } from '../SafeImage';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { useAuth } from '../../context/AuthContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';

export type OfficialPaperPageLayout = '2page' | '1page';

interface OfficialUnitTestPaperViewProps {
  pkg: LessonLearningPackage;
  schoolName?: string;
  schoolAddress?: string;
  classLabel?: string;
  subjectLabel?: string;
  knMode?: boolean;
  showAnswerKeyDownload?: boolean;
}

interface OfficialGroup {
  romanNumeral: string;
  heading: string;
  instruction: string;
  totalMarks: number;
  formula: string;
  items: Array<UnitTestQuestion & { continuousNo: number }>;
}

const HAS_KANNADA = /[\u0C80-\u0CFF]/;

function toRoman(num: number): string {
  const map: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out || String(num);
}

function cleanInstructionText(raw: string, knMode: boolean): string {
  let s = (raw || '').trim();
  // Strip any "Section A:", "SECTION B -", "A)", "I." prefixes
  s = s.replace(/^\s*(section\s*[a-z0-9]+|ವಿಭಾಗ\s*[ಅ-ಹa-z0-9]+)\s*[:.\-–—]?\s*/i, '');
  s = s.replace(/^\s*(q\.?\s*no\.?\s*[ivx0-9]+)\s*[:.\-–—]?\s*/i, '');
  if (!knMode) {
    s = s.replace(/[\u0C80-\u0CFF]+/g, ' ').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim();
  }
  return s || (knMode ? 'ಈ ಕೆಳಗಿನ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.' : 'Answer the following questions.');
}

function cleanPromptText(raw: string, fallback: string | undefined, knMode: boolean): string {
  if (knMode) {
    const primary = (fallback && HAS_KANNADA.test(fallback) ? fallback : raw) || '';
    return primary.trim();
  }
  const cleaned = (raw || '')
    .replace(/[\u0C80-\u0CFF]+/g, ' ')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || (raw || '').trim();
}

function computeGroupFormula(items: Array<UnitTestQuestion & { continuousNo: number }>, totalMarks: number): string {
  if (
    items.length === 1 &&
    items[0].questionType === 'matching' &&
    items[0].matchPairs &&
    items[0].matchPairs.length > 0
  ) {
    const count = items[0].matchPairs.length;
    if (totalMarks === count) return `${count} × 1 = ${totalMarks}`;
    const perPair = totalMarks / count;
    if (Number.isInteger(perPair)) return `${count} × ${perPair} = ${totalMarks}`;
  }
  const counts = new Map<number, number>();
  for (const it of items) {
    const m = Number(it.marks) || 1;
    counts.set(m, (counts.get(m) || 0) + 1);
  }
  const entries = Array.from(counts.entries()).sort((a, b) => a[0] - b[0]);
  if (entries.length === 1) {
    const [m, c] = entries[0];
    return `${c} × ${m} = ${totalMarks}`;
  }
  return `${entries.map(([m, c]) => `${c} × ${m}`).join(' + ')} = ${totalMarks}`;
}

function buildOfficialGroups(questions: UnitTestQuestion[], knMode: boolean): OfficialGroup[] {
  const bySection = new Map<string, UnitTestQuestion[]>();
  for (const q of questions) {
    const key = cleanInstructionText(q.sectionTitle, knMode);
    const list = bySection.get(key) || [];
    list.push(q);
    bySection.set(key, list);
  }

  let seq = 1;
  return Array.from(bySection.entries()).map(([instruction, rawItems], idx) => {
    const roman = toRoman(idx + 1);
    const items = rawItems.map((q) => ({
      ...q,
      continuousNo: seq++,
      marks: Math.max(1, Number(q.marks) || 1),
    }));
    const totalMarks = items.reduce((s, q) => s + q.marks, 0);
    return {
      romanNumeral: roman,
      heading: knMode ? `ಪ್ರ.ಸಂ. ${roman}` : `Q.NO ${roman}`,
      instruction,
      totalMarks,
      formula: computeGroupFormula(items, totalMarks),
      items,
    };
  });
}

function estimateGroupHeight(group: OfficialGroup): number {
  let h = 32;
  for (const q of group.items) {
    if (q.questionType === 'matching' && q.matchPairs?.length) {
      h += 24 + q.matchPairs.length * 24;
    } else if (q.imageUrl) {
      h += 76;
    } else {
      let qh = 22;
      if (q.options?.length) qh += q.options.length > 2 ? 26 : 16;
      else if (q.questionType === 'short_answer' || q.questionType === 'writing_application') {
        qh += q.marks >= 2 ? 34 : 20;
      } else qh += 16;
      h += qh;
    }
  }
  return h;
}

function splitForTwoPages(groups: OfficialGroup[]): { page1: OfficialGroup[]; page2: OfficialGroup[] } {
  if (groups.length <= 1) return { page1: groups, page2: [] };
  const headerOverhead = 175;
  const footerReserve = 70;
  const heights = groups.map(estimateGroupHeight);
  const total = heights.reduce((s, h) => s + h, 0);
  let bestIdx = Math.ceil(groups.length / 2);
  let bestDiff = Infinity;
  let running = 0;
  for (let i = 0; i < groups.length - 1; i += 1) {
    running += heights[i];
    const diff = Math.abs(headerOverhead + running - (38 + (total - running) + footerReserve));
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i + 1;
    }
  }
  return { page1: groups.slice(0, bestIdx), page2: groups.slice(bestIdx) };
}

function esc(raw: string | number | undefined): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function printHtmlViaIframe(html: string): void {
  void printHtmlViaIframeWaitImages(html);
}

function downloadWordDoc(filename: string, bodyHtml: string, title: string, isOne: boolean): void {
  const wordHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office"
xmlns:w="urn:schemas-microsoft-com:office:word"
xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8" /><title>${esc(title)}</title>
<style>
  @page { size: A4 portrait; margin: ${isOne ? '6mm 8mm' : '9mm 10mm'}; }
  body { font-family: Calibri, "Noto Sans Kannada", Arial, sans-serif; color: #111; font-size: ${isOne ? '7.8pt' : '9.3pt'}; line-height: ${isOne ? '1.16' : '1.28'}; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 0.75pt solid #475569; padding: ${isOne ? '1.5pt 3pt' : '3pt 5pt'}; font-size: ${isOne ? '7pt' : '8.2pt'}; vertical-align: middle; }
  .header-box { padding: ${isOne ? '2pt 2pt 4pt' : '4pt 2pt 6pt'}; margin-bottom: ${isOne ? '4pt' : '7pt'}; }
  .school { font-size: ${isOne ? '11pt' : '13pt'}; font-weight: bold; text-align: center; margin: 0; }
  .paper-title { font-size: ${isOne ? '8pt' : '9.5pt'}; font-weight: bold; text-align: center; margin: 1pt 0 3pt; }
  .meta-row td { border: none; border-top: 0.5pt solid #cbd5e1; padding: ${isOne ? '1pt 2pt' : '2pt 3pt'}; font-size: ${isOne ? '7pt' : '8.5pt'}; }
  .qno-head { background: #f1f5f9; border-top: 1pt solid #0f172a; border-bottom: 0.75pt solid #475569; padding: ${isOne ? '1.5pt 4pt' : '2.5pt 5pt'}; margin: ${isOne ? '3.5pt 0 2pt' : '7pt 0 3pt'}; font-weight: bold; font-size: ${isOne ? '7.8pt' : '9pt'}; }
  .q-block { margin-bottom: ${isOne ? '2pt' : '4.5pt'}; page-break-inside: avoid; }
  .write-line { border-bottom: 0.75pt dotted #475569; height: ${isOne ? '9pt' : '14pt'}; margin: 1pt 0 1.5pt 12pt; }
  .opts { margin: 1pt 0 1pt 12pt; font-size: ${isOne ? '7.2pt' : '8.5pt'}; }
  .sig-tbl td { border: none; padding-top: ${isOne ? '8pt' : '16pt'}; text-align: center; font-weight: bold; font-size: ${isOne ? '7pt' : '8pt'}; }
  .page-break { page-break-before: always; }
</style></head><body>${bodyHtml}</body></html>`;
  const blob = new Blob(['\ufeff', wordHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function OfficialUnitTestPaperView({
  pkg,
  schoolName,
  schoolAddress,
  classLabel,
  subjectLabel,
  knMode = false,
  showAnswerKeyDownload = false,
}: OfficialUnitTestPaperViewProps) {
  const { profile } = useAuth();
  const { student, schoolStatus } = useStudentIdentity();
  const [pageLayout, setPageLayout] = useState<OfficialPaperPageLayout>('1page');
  const [pdfBusy, setPdfBusy] = useState(false);

  const rawSchoolName =
    schoolName || schoolStatus?.name || student?.schoolName || profile?.schoolName || '';
  const resolvedSchool =
    !rawSchoolName || /smart\s*learn/i.test(rawSchoolName)
      ? 'MY SCHOOL'
      : rawSchoolName.toUpperCase();
  const resolvedAddress = (
    schoolAddress ||
    schoolStatus?.address ||
    student?.schoolAddress ||
    profile?.schoolAddress ||
    ''
  ).trim();
  const resolvedClass = classLabel || 'CLASS 1';
  const resolvedSubject = subjectLabel || (knMode ? 'KANNADA' : 'ENGLISH');
  const lessonTitle = knMode ? pkg.titleKn || pkg.titleEn : pkg.titleEn;
  const paperDate = new Date().toISOString().slice(0, 10);

  const resolvedOfficial = useMemo(
    () => resolveBalancedOfficialUnitTest({ pkg, knMode, paperDate }),
    [pkg, knMode, paperDate]
  );

  const generatedItemMeta = useMemo(() => {
    const map = new Map<
      string,
      {
        questionType: string;
        imageFocus?: { x: number; y: number; zoom: number; showHighlight?: boolean };
        imageCaption?: string;
      }
    >();
    if (resolvedOfficial.generatedPaper) {
      for (const g of resolvedOfficial.generatedPaper.groups) {
        for (const it of g.items) {
          map.set(it.id, {
            questionType: it.questionType,
            imageFocus: it.imageFocus,
            imageCaption: it.imageCaption,
          });
        }
      }
    }
    return map;
  }, [resolvedOfficial]);

  const isDrawingItem = (q: UnitTestQuestion): boolean => {
    const meta = generatedItemMeta.get(q.id);
    if (meta?.questionType === 'drawing') return true;
    return /^\s*(draw|trace and colour|colour)\b/i.test(q.prompt || '');
  };

  const groups = useMemo(
    () => buildOfficialGroups(resolvedOfficial.unitTest.questions || [], knMode),
    [resolvedOfficial, knMode]
  );
  const totalMarks = useMemo(
    () => groups.reduce((s, g) => s + g.totalMarks, 0),
    [groups]
  );
  const split = useMemo(
    () => (pageLayout === '1page' ? { page1: groups, page2: [] as OfficialGroup[] } : splitForTwoPages(groups)),
    [groups, pageLayout]
  );
  const hasPage2 = split.page2.length > 0;
  const isOne = pageLayout === '1page';

  const paperTitle = knMode
    ? `ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆ — ${totalMarks} ಅಂಕಗಳು`
    : `FINAL UNIT TEST EXAMINATION — ${totalMarks} MARKS`;

  const buildPrintCss = (one: boolean) => `
    @page { size: A4 portrait; margin: ${one ? '5.5mm 7.5mm' : '8.5mm 10.5mm'}; }
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 0; background: #fff; color: #0f172a;
      font-family: Georgia, "Noto Sans Kannada", "Times New Roman", serif;
      font-size: ${one ? '7.6pt' : '9.2pt'};
      line-height: ${one ? '1.15' : '1.28'};
    }
    .a4-sheet {
      width: 100%; max-width: ${one ? '195mm' : '189mm'}; margin: 0 auto;
      display: flex; flex-direction: column;
      ${one ? 'max-height: 285mm; overflow: hidden;' : 'min-height: 277mm;'}
    }
    .a4-sheet.has-break { page-break-after: always; break-after: page; }
    .sheet-body { flex: 1; }
    .exam-header { padding: ${one ? '2px 2px 4px' : '4px 2px 6px'}; margin-bottom: ${one ? '4px' : '7px'}; }
    .school-name { font-size: ${one ? '11pt' : '13pt'}; font-weight: 700; text-align: center; letter-spacing: 0.4px; margin: 0; }
    .paper-title { font-family: Arial, sans-serif; font-size: ${one ? '7.6pt' : '9pt'}; font-weight: 700; text-align: center; margin: 1px 0 2px; color: #1e293b; }
    .meta-grid { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: ${one ? '6.8pt' : '8.2pt'}; }
    .meta-grid td { padding: ${one ? '1px 3px' : '2px 4px'}; border-top: 1px solid #cbd5e1; }
    .marks-tbl { width: 100%; border-collapse: collapse; margin-top: ${one ? '2px' : '4px'}; font-family: Arial, sans-serif; font-size: ${one ? '6.4pt' : '7.4pt'}; }
    .marks-tbl th, .marks-tbl td { border: 1px solid #334155; padding: ${one ? '1px 2px' : '1.8px 3px'}; text-align: center; }
    .marks-tbl th { background: #f1f5f9; font-weight: 700; }
    .lessons-line { font-family: Arial, sans-serif; font-size: ${one ? '6.4pt' : '7.3pt'}; text-align: center; color: #334155; margin: 2px 0 0; border-top: 1px solid #e2e8f0; padding-top: 1px; }
    .running-header { display: flex; justify-content: space-between; border-bottom: 1.5px solid #0f172a; padding-bottom: 2px; margin-bottom: 6px; font-family: Arial, sans-serif; font-size: 7.5pt; font-weight: 700; }
    .qno-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; border-top: 1.2px solid #0f172a; border-bottom: 1px solid #475569; background: #f1f5f9; padding: ${one ? '1.5px 4px' : '3px 6px'}; margin: ${one ? '3.5px 0 2px' : '7px 0 4px'}; font-family: Arial, sans-serif; font-size: ${one ? '7.5pt' : '8.8pt'}; font-weight: 700; page-break-after: avoid; }
    .qno-formula { white-space: nowrap; font-variant-numeric: tabular-nums; }
    .q-item { margin-bottom: ${one ? '1.8px' : '4.5px'}; page-break-inside: avoid; }
    .q-row { display: flex; gap: 6px; align-items: flex-start; }
    .q-img { width: ${one ? '62px' : '88px'}; height: ${one ? '44px' : '64px'}; object-fit: cover; border: 1px solid #64748b; border-radius: 2px; flex-shrink: 0; }
    .q-body { flex: 1; min-width: 0; }
    .q-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 6px; }
    .q-marks { font-family: Arial, sans-serif; font-size: ${one ? '6.8pt' : '8pt'}; font-weight: 700; white-space: nowrap; }
    .opts-inline { display: flex; flex-wrap: wrap; gap: 1px 10px; margin: 1px 0 0 11px; font-family: Arial, sans-serif; font-size: ${one ? '6.8pt' : '8.2pt'}; }
    .opt-item { display: inline-flex; align-items: center; gap: 2.5px; white-space: nowrap; }
    .opt-box { display: inline-block; width: ${one ? '7px' : '9px'}; height: ${one ? '7px' : '9px'}; border: 1px solid #334155; }
    .write-line { border-bottom: 1px dotted #475569; height: ${one ? '9px' : '15px'}; margin: 1px 0 1px 11px; }
    .draw-box { border: 1.5px dashed #475569; border-radius: 4px; height: ${one ? '50px' : '110px'}; margin: ${one ? '2px 0 1px 11px' : '4px 0 3px 11px'}; display: flex; align-items: center; justify-content: center; font-family: Arial, sans-serif; font-size: ${one ? '6.6pt' : '7.8pt'}; color: #64748b; }
    .two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: ${one ? '1px 12px' : '3px 16px'}; }
    table.data-table { width: 100%; border-collapse: collapse; margin: 2px 0; font-family: Arial, sans-serif; font-size: ${one ? '6.8pt' : '8pt'}; }
    table.data-table th, table.data-table td { border: 1px solid #475569; padding: ${one ? '1.2px 3px' : '2.5px 5px'}; vertical-align: middle; }
    table.data-table th { background: #f1f5f9; font-weight: 700; }
    .ctr { text-align: center; }
    .all-best { text-align: center; font-family: Arial, sans-serif; font-size: ${one ? '7.2pt' : '8.5pt'}; font-weight: 700; letter-spacing: 0.8px; margin-top: ${one ? '4px' : '9px'}; }
    .sig-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: ${one ? '12px' : '24px'}; font-family: Arial, sans-serif; font-size: ${one ? '6.8pt' : '8pt'}; font-weight: 700; text-align: center; }
    .sig-line { border-top: 1px solid #475569; padding-top: 2px; }
    .footer-note { margin-top: ${one ? '3px' : '7px'}; border-top: 1px solid #cbd5e1; padding-top: 2px; font-family: Arial, sans-serif; font-size: ${one ? '6.6pt' : '7.5pt'}; color: #475569; display: flex; justify-content: space-between; }
  `;

  const renderGroupHtml = (g: OfficialGroup, forWord: boolean, one: boolean): string => {
    const canTwoCol =
      one &&
      g.items.length >= 3 &&
      g.items.every(
        (it) =>
          !it.imageUrl &&
          it.questionType !== 'matching' &&
          (it.questionType === 'true_false' || it.questionType === 'fill_in_blanks')
      );

    const itemsHtml = g.items
      .map((q) => {
        const prompt = cleanPromptText(q.prompt, q.promptKn, knMode);
        if (q.questionType === 'matching' && q.matchPairs?.length) {
          const rightSorted = [...q.matchPairs]
            .map((p, pi) => ({ right: cleanPromptText(p.right, undefined, knMode), k: (pi * 3 + 1) % q.matchPairs!.length }))
            .sort((a, b) => a.k - b.k);
          const rows = q.matchPairs
            .map(
              (p, pi) =>
                `<tr><td><strong>${pi + 1}.</strong> ${esc(cleanPromptText(p.left, undefined, knMode))}</td><td class="ctr">( &nbsp; )</td><td><strong>${String.fromCharCode(97 + pi)})</strong> ${esc(rightSorted[pi].right)}</td><td class="ctr">1</td></tr>`
            )
            .join('');
          return `
            <div class="${forWord ? 'q-block' : 'q-item'}">
              <div class="q-top"><span><strong>${q.continuousNo}.</strong> ${esc(prompt)}</span><span class="q-marks">[${q.marks}]</span></div>
              <table class="data-table"><thead><tr><th>Column A</th><th class="ctr" style="width:46px;">Ans</th><th>Column B</th><th class="ctr" style="width:32px;">M</th></tr></thead><tbody>${rows}</tbody></table>
            </div>`;
        }

        const opts =
          q.questionType === 'true_false'
            ? knMode
              ? ['ಸರಿ', 'ತಪ್ಪು']
              : ['True', 'False']
            : (q.options || []).map((o) => cleanPromptText(o, undefined, knMode));

        let resp = '';
        if (isDrawingItem(q)) {
          resp = forWord
            ? `<div style="border:1pt dashed #475569;height:${one ? '40pt' : '86pt'};margin:2pt 0 2pt 12pt;text-align:center;color:#64748b;font-size:7pt;padding-top:${one ? '14pt' : '34pt'};">Draw and colour neatly here</div>`
            : `<div class="draw-box">Draw &amp; colour neatly in this box</div>`;
        } else if (opts.length > 0 && (q.questionType === 'multiple_choice' || q.questionType === 'true_false')) {
          resp = forWord
            ? `<div class="opts">${opts.map((o, oi) => `☐ (${String.fromCharCode(97 + oi)}) ${esc(o)}`).join(' &nbsp;&nbsp; ')}</div>`
            : `<div class="opts-inline">${opts.map((o, oi) => `<span class="opt-item"><span class="opt-box"></span><strong>${String.fromCharCode(97 + oi)})</strong> ${esc(o)}</span>`).join('')}</div>`;
        } else {
          const lines = one ? 1 : q.questionType === 'short_answer' || q.questionType === 'writing_application' ? 2 : 1;
          resp = Array.from({ length: lines }).map(() => `<div class="write-line"></div>`).join('');
        }

        return `
          <div class="${forWord ? 'q-block' : 'q-item'}">
            <div class="q-row">
              ${q.imageUrl ? `<img src="${esc(q.imageUrl)}" alt="Question ${q.continuousNo}" class="q-img" width="${one ? 62 : 88}" height="${one ? 44 : 64}" />` : ''}
              <div class="q-body">
                <div class="q-top"><span><strong>${q.continuousNo}.</strong> ${esc(prompt)}</span><span class="q-marks">[${q.marks}]</span></div>
                ${resp}
              </div>
            </div>
          </div>`;
      })
      .join('');

    return `
      <div class="qno-head">
        <span>${esc(g.heading)}. ${esc(g.instruction)}</span>
        <span class="qno-formula" ${forWord ? 'style="float:right;"' : ''}>${esc(g.formula)}</span>
      </div>
      <div${canTwoCol && !forWord ? ' class="two-col"' : ''}>${itemsHtml}</div>`;
  };

  const buildPaperBodyHtml = (forWord: boolean): string => {
    const marksRow = `
      <table class="marks-tbl">
        <tr><th style="text-align:left;width:62px;">Q.NO</th>${groups.map((g) => `<th>${esc(g.romanNumeral)}</th>`).join('')}<th style="width:48px;">TOTAL</th></tr>
        <tr><td style="text-align:left;font-weight:700;">Max. Marks</td>${groups.map((g) => `<td>${g.totalMarks}</td>`).join('')}<td><strong>${totalMarks}</strong></td></tr>
        <tr><td style="text-align:left;font-weight:700;">Obtained</td>${groups.map(() => `<td style="height:12px;">&nbsp;</td>`).join('')}<td>&nbsp;</td></tr>
      </table>`;

    const addressHtmlWord = resolvedAddress
      ? `<p style="text-align:center;font-size:8.5pt;margin:1pt 0 3pt;color:#334155;">${esc(resolvedAddress)}</p>`
      : '';
    const addressHtmlPrint = resolvedAddress
      ? `<div style="text-align:center;font-size:8.5pt;font-weight:600;color:#334155;margin:1pt 0 3pt;">${esc(resolvedAddress)}</div>`
      : '';

    const header = forWord
      ? `<div class="header-box">
           <p class="school">${esc(resolvedSchool)}</p>
           ${addressHtmlWord}
           <p class="paper-title">${esc(paperTitle)}</p>
           <table>
             <tr class="meta-row"><td><b>CLASS:</b> ${esc(resolvedClass)}</td><td style="text-align:center;"><b>SUBJECT:</b> ${esc(resolvedSubject)}</td><td style="text-align:right;"><b>YEAR:</b> 2026–27</td></tr>
             <tr class="meta-row"><td colspan="2"><b>Student Name:</b> ___________________ &nbsp; <b>Roll No.:</b> _____</td><td style="text-align:right;"><b>Date:</b> ${esc(paperDate)}</td></tr>
             <tr class="meta-row"><td colspan="2"><b>Time:</b> 45 Minutes</td><td style="text-align:right;"><b>Max. Marks:</b> ${totalMarks}</td></tr>
           </table>
           ${marksRow}
         </div>`
      : `<div class="exam-header">
           <div class="school-name">${esc(resolvedSchool)}</div>
           ${addressHtmlPrint}
           <div class="paper-title">${esc(paperTitle)}</div>
           <table class="meta-grid">
             <tr><td><strong>CLASS:</strong> ${esc(resolvedClass)}</td><td style="text-align:center;"><strong>SUBJECT:</strong> ${esc(resolvedSubject)}</td><td style="text-align:right;"><strong>ACADEMIC YEAR:</strong> 2026–27</td></tr>
             <tr><td colspan="2"><strong>Student Name:</strong> _______________________ &nbsp; <strong>Roll No.:</strong> _____</td><td style="text-align:right;"><strong>Date:</strong> ${esc(paperDate)}</td></tr>
             <tr><td colspan="2"><strong>Time:</strong> 45 Minutes</td><td style="text-align:right;"><strong>Max. Marks:</strong> ${totalMarks}</td></tr>
           </table>
           ${marksRow}
         </div>`;

    const closing = forWord
      ? `<p style="text-align:center;font-weight:bold;margin:8pt 0 2pt;font-size:8pt;">*** ALL THE BEST ***</p>
         <table class="sig-tbl"><tr><td>_________________<br/>Class Teacher</td><td>_________________<br/>Parent / Guardian</td><td>_________________<br/>Headmaster</td></tr></table>`
      : `<div class="all-best">*** ALL THE BEST ***</div>
         <div class="sig-row">
           <div class="sig-line">Class Teacher Signature</div>
           <div class="sig-line">Parent / Guardian Signature</div>
           <div class="sig-line">Headmaster Signature</div>
         </div>`;

    if (isOne || !hasPage2) {
      return `
        <div class="a4-sheet">
          <div class="sheet-body">
            ${header}
            ${groups.map((g) => renderGroupHtml(g, forWord, isOne)).join('')}
            ${closing}
          </div>
          <div class="footer-note"><span>Page 1 of 1</span><span><strong>Total Marks: ${totalMarks}</strong></span></div>
        </div>`;
    }

    const runHead = forWord
      ? `<p style="border-bottom:1pt solid #0f172a;padding-bottom:2pt;margin:0 0 5pt;font-size:7.8pt;font-weight:bold;">${esc(resolvedSchool)} | ${esc(resolvedClass)} ${esc(resolvedSubject)} | ${esc(paperTitle)} | Roll No.: ____</p>`
      : `<div class="running-header"><span>${esc(resolvedSchool)} · ${esc(resolvedClass)} ${esc(resolvedSubject)}</span><span>${esc(paperTitle)}</span><span>Roll No.: ____</span></div>`;

    return `
      <div class="a4-sheet has-break">
        <div class="sheet-body">
          ${header}
          ${split.page1.map((g) => renderGroupHtml(g, forWord, false)).join('')}
        </div>
        <div class="footer-note"><span>Page 1 of 2</span><span><strong>P.T.O. (Please Turn Over) →</strong></span></div>
      </div>
      <div class="a4-sheet${forWord ? ' page-break' : ''}">
        <div class="sheet-body">
          ${runHead}
          ${split.page2.map((g) => renderGroupHtml(g, forWord, false)).join('')}
          ${closing}
        </div>
        <div class="footer-note"><span>Page 2 of 2</span><span><strong>Total Marks: ${totalMarks}</strong></span></div>
      </div>`;
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      if (resolvedOfficial.generatedPaper) {
        await downloadGeneratedStudentPaperPdf(resolvedOfficial.generatedPaper, pageLayout, true);
        return;
      }
      const slug = lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'lesson';
      const html = `<!DOCTYPE html><html lang="${knMode ? 'kn' : 'en'}"><head><meta charset="UTF-8"/><title>${esc(paperTitle)}</title><style>${buildPrintCss(isOne)}</style></head><body>${buildPaperBodyHtml(false)}</body></html>`;
      await downloadHtmlAsPdf({
        html,
        filename: `final-30-marks-${slug}-${pageLayout}.pdf`,
        fitSinglePage: isOne,
        stampFooter: true,
        footerRightText: `Total Marks: ${totalMarks}`,
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const handlePrintPdf = () => {
    if (resolvedOfficial.generatedPaper) {
      void printGeneratedStudentPaperDirect(resolvedOfficial.generatedPaper, pageLayout, true);
      return;
    }
    const html = `<!DOCTYPE html><html lang="${knMode ? 'kn' : 'en'}"><head><meta charset="UTF-8"/><title>${esc(paperTitle)}</title><style>${buildPrintCss(isOne)}</style></head><body>${buildPaperBodyHtml(false)}</body></html>`;
    printHtmlViaIframe(html);
  };

  const handleDownloadWord = () => {
    if (resolvedOfficial.generatedPaper) {
      void downloadGeneratedStudentPaperWord(resolvedOfficial.generatedPaper, pageLayout, true);
      return;
    }
    const slug = lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'lesson';
    downloadWordDoc(`final-30-marks-${slug}-${pageLayout}.doc`, buildPaperBodyHtml(true), paperTitle, isOne);
  };

  const handleDownloadAnswerKeyPdf = () => {
    if (resolvedOfficial.generatedPaper) {
      downloadGeneratedAnswerKeyPdf(resolvedOfficial.generatedPaper);
      return;
    }
    const slug = lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'lesson';
    const rows = groups
      .flatMap((g) =>
        g.items.map(
          (q) => `<tr><td class="ctr"><strong>${q.continuousNo}</strong></td><td class="ctr">${esc(g.heading)}</td><td><strong>${esc(cleanPromptText(q.correctAnswer || q.rubricHint || '', undefined, knMode))}</strong></td><td class="ctr">${q.marks}</td></tr>`
        )
      )
      .join('');
    const html = `<!DOCTYPE html><html lang="${knMode ? 'kn' : 'en'}"><head><meta charset="UTF-8"/><title>${esc(paperTitle)} Answer Key</title><style>${buildPrintCss(false)}</style></head><body>
      <div class="a4-sheet"><div class="sheet-body">
        <div class="exam-header"><div class="school-name">${esc(resolvedSchool)}</div><div class="paper-title">${esc(paperTitle)} — ANSWER KEY (TEACHER COPY)</div></div>
        <table class="data-table"><thead><tr><th class="ctr" style="width:42px;">Q.No</th><th class="ctr" style="width:72px;">Main</th><th>Answer / Rubric Hint</th><th class="ctr" style="width:48px;">Marks</th></tr></thead><tbody>${rows}</tbody></table>
      </div><div class="footer-note"><span>Teacher Evaluation Copy</span><span>Total: ${totalMarks}</span></div></div>
    </body></html>`;
    void downloadHtmlAsPdf({
      html,
      filename: `final-30-marks-${slug}-answer-key.pdf`,
    });
  };

  const renderPreviewGroup = (g: OfficialGroup) => {
    const canTwoCol =
      isOne &&
      g.items.length >= 3 &&
      g.items.every(
        (it) =>
          !it.imageUrl &&
          it.questionType !== 'matching' &&
          (it.questionType === 'true_false' || it.questionType === 'fill_in_blanks')
      );

    return (
      <div key={g.heading} className={isOne ? 'space-y-1' : 'space-y-2'}>
        <div
          className={`flex items-baseline justify-between gap-3 border-t border-b border-slate-800 bg-slate-100 font-sans ${
            isOne ? 'px-2 py-0.5' : 'px-2.5 py-1'
          }`}
        >
          <h3 className={`font-bold text-slate-900 ${isOne ? 'text-[10.5px]' : 'text-[12px]'}`}>
            {g.heading}. {g.instruction}
          </h3>
          <span
            className={`font-bold text-slate-900 tabular-nums whitespace-nowrap ${
              isOne ? 'text-[10px]' : 'text-[11.5px]'
            }`}
          >
            {g.formula}
          </span>
        </div>

        <div
          className={
            canTwoCol
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 px-0.5'
              : isOne
                ? 'space-y-1 px-0.5'
                : 'space-y-2 px-0.5'
          }
        >
          {g.items.map((q) => {
            const prompt = cleanPromptText(q.prompt, q.promptKn, knMode);
            if (q.questionType === 'matching' && q.matchPairs?.length) {
              const rightSorted = [...q.matchPairs]
                .map((p, pi) => ({
                  right: cleanPromptText(p.right, undefined, knMode),
                  k: (pi * 3 + 1) % q.matchPairs!.length,
                }))
                .sort((a, b) => a.k - b.k);
              return (
                <div key={q.id} className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={isOne ? 'text-[10.5px] leading-tight' : 'text-[12px] leading-snug'}>
                      <strong>{q.continuousNo}.</strong> {prompt}
                    </p>
                    <span className={`font-sans font-bold tabular-nums ${isOne ? 'text-[9.5px]' : 'text-[11px]'}`}>
                      [{q.marks}]
                    </span>
                  </div>
                  <table className={`w-full border-collapse font-sans ${isOne ? 'text-[9.5px]' : 'text-[11px]'}`}>
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-500 px-2 py-0.5 text-left">Column A</th>
                        <th className="border border-slate-500 px-1 py-0.5 text-center w-12">Ans</th>
                        <th className="border border-slate-500 px-2 py-0.5 text-left">Column B</th>
                        <th className="border border-slate-500 px-1 py-0.5 text-center w-8">M</th>
                      </tr>
                    </thead>
                    <tbody>
                      {q.matchPairs.map((p, pi) => (
                        <tr key={`${q.id}-${pi}`}>
                          <td className="border border-slate-500 px-2 py-0.5">
                            <strong>{pi + 1}.</strong> {cleanPromptText(p.left, undefined, knMode)}
                          </td>
                          <td className="border border-slate-500 px-1 py-0.5 text-center">( &nbsp; )</td>
                          <td className="border border-slate-500 px-2 py-0.5">
                            <strong>{String.fromCharCode(97 + pi)})</strong> {rightSorted[pi].right}
                          </td>
                          <td className="border border-slate-500 px-1 py-0.5 text-center tabular-nums">1</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }

            const opts =
              q.questionType === 'true_false'
                ? knMode
                  ? ['ಸರಿ', 'ತಪ್ಪು']
                  : ['True', 'False']
                : (q.options || []).map((o) => cleanPromptText(o, undefined, knMode));

            const itemMeta = generatedItemMeta.get(q.id);
            const focus = itemMeta?.imageFocus;
            const drawQ = isDrawingItem(q);

            return (
              <div key={q.id} className="flex items-start gap-2">
                {q.imageUrl && (
                  focus && focus.zoom > 1.05 ? (() => {
                    const zoom = Math.min(4.6, Math.max(1.2, focus.zoom));
                    const leftPct = Math.min(0, Math.max((1 - zoom) * 100, 50 - focus.x * zoom));
                    const topPct = Math.min(0, Math.max((1 - zoom) * 100, 50 - focus.y * zoom));
                    const ringLeftPct = Math.min(86, Math.max(14, leftPct + focus.x * zoom));
                    const ringTopPct = Math.min(80, Math.max(20, topPct + focus.y * zoom));
                    return (
                      <div
                        className={`relative overflow-hidden rounded border border-slate-500 bg-slate-100 shrink-0 ${
                          isOne ? 'w-14 h-10' : 'w-22 h-16'
                        }`}
                      >
                        <img
                          src={q.imageUrl}
                          alt={`Question ${q.continuousNo}`}
                          referrerPolicy="no-referrer"
                          style={{
                            position: 'absolute',
                            width: `${zoom * 100}%`,
                            height: `${zoom * 100}%`,
                            maxWidth: 'none',
                            left: `${leftPct}%`,
                            top: `${topPct}%`,
                            objectFit: 'cover',
                          }}
                        />
                        {focus.showHighlight && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-red-600 shadow-xs"
                            style={{
                              left: `${ringLeftPct}%`,
                              top: `${ringTopPct}%`,
                              width: '48%',
                              height: '58%',
                            }}
                          />
                        )}
                      </div>
                    );
                  })() : (
                    <SafeImage
                      src={q.imageUrl}
                      alt={`Question ${q.continuousNo}`}
                      className={`rounded border border-slate-400 object-cover shrink-0 ${
                        isOne ? 'w-14 h-10' : 'w-22 h-16'
                      }`}
                    />
                  )
                )}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className={isOne ? 'text-[10.5px] leading-tight' : 'text-[12px] leading-snug'}>
                      <strong>{q.continuousNo}.</strong> {prompt}
                    </p>
                    <span
                      className={`font-sans font-bold tabular-nums whitespace-nowrap ${
                        isOne ? 'text-[9.5px]' : 'text-[11px]'
                      }`}
                    >
                      [{q.marks}]
                    </span>
                  </div>

                  {drawQ ? (
                    <div
                      className={`ml-3 mt-1 rounded border-2 border-dashed border-slate-500 bg-white flex items-center justify-center font-sans text-slate-400 ${
                        isOne ? 'h-12 text-[9.5px]' : 'h-24 text-[11px]'
                      }`}
                    >
                      Draw &amp; colour neatly in this box
                    </div>
                  ) : opts.length > 0 && (q.questionType === 'multiple_choice' || q.questionType === 'true_false') ? (
                    <div
                      className={`flex flex-wrap gap-x-3 gap-y-0.5 pl-3 font-sans ${
                        isOne ? 'text-[9.5px]' : 'text-[11px]'
                      }`}
                    >
                      {opts.map((opt, oi) => (
                        <span key={oi} className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span
                            className={`inline-block border border-slate-600 shrink-0 ${
                              isOne ? 'w-2 h-2' : 'w-2.5 h-2.5'
                            }`}
                          />
                          <span>
                            <strong>{String.fromCharCode(97 + oi)})</strong> {opt}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className={`pl-3 ${isOne ? 'space-y-0.5' : 'space-y-1.5'}`}>
                      {Array.from({
                        length: isOne
                          ? 1
                          : q.questionType === 'short_answer' || q.questionType === 'writing_application'
                            ? 2
                            : 1,
                      }).map((_, li) => (
                        <div
                          key={li}
                          className={`border-b border-dotted border-slate-500 ${isOne ? 'h-2.5' : 'h-4'}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const officialClosing = (
    <div className={isOne ? 'pt-1.5' : 'pt-3'}>
      <p
        className={`text-center font-sans font-bold tracking-widest text-slate-900 ${
          isOne ? 'text-[9.5px]' : 'text-[11.5px]'
        }`}
      >
        *** ALL THE BEST ***
      </p>
      <div
        className={`grid grid-cols-3 gap-4 font-sans font-bold text-center text-slate-800 ${
          isOne ? 'mt-3 text-[9px]' : 'mt-6 text-[10.5px]'
        }`}
      >
        <div className="border-t border-slate-500 pt-0.5">Class Teacher Signature</div>
        <div className="border-t border-slate-500 pt-0.5">Parent / Guardian Signature</div>
        <div className="border-t border-slate-500 pt-0.5">Headmaster Signature</div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar: 1 Page vs 2 Pages + Print / PDF / Word */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 border border-slate-200 p-0.5">
          <button
            type="button"
            onClick={() => setPageLayout('1page')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
              pageLayout === '1page'
                ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1 Page (Compact A4)
          </button>
          <button
            type="button"
            onClick={() => setPageLayout('2page')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
              pageLayout === '2page'
                ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2 Pages (Official A4)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#093268] disabled:opacity-60 cursor-pointer"
          >
            <FileDown className="h-3.5 w-3.5 text-[#FFC93C]" />
            <span>{pdfBusy ? 'Creating PDF…' : `Download PDF (${isOne ? '1P' : '2P'})`}</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print ({isOne ? '1P' : '2P'})</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadWord}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Word ({isOne ? '1P' : '2P'})</span>
          </button>
          {showAnswerKeyDownload && (
            <button
              type="button"
              onClick={handleDownloadAnswerKeyPdf}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Answer Key PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* Sheet 1 (or Single Compact A4 Sheet) */}
      <div
        className={`mx-auto max-w-[794px] bg-white border border-slate-300 rounded-md shadow-sm font-serif text-slate-900 flex flex-col justify-between ${
          isOne ? 'p-3.5 sm:p-4' : 'p-5 sm:p-6'
        }`}
      >
        <div className={isOne ? 'space-y-1.5' : 'space-y-3'}>
          <div className={isOne ? 'px-0.5 py-0.5' : 'px-0.5 py-1'}>
            <SchoolDocumentHeader
              variant="paper"
              logoSize={isOne ? 62 : 76}
              schoolName={resolvedSchool}
              schoolAddress={resolvedAddress}
              title={paperTitle}
              className="border-b-0 pb-1"
            />
            <div
              className={`mt-1 pt-1 border-t border-slate-300 grid grid-cols-3 gap-2 font-sans ${
                isOne ? 'text-[9.5px]' : 'text-[11px]'
              }`}
            >
              <div><strong>CLASS:</strong> {resolvedClass}</div>
              <div className="text-center"><strong>SUBJECT:</strong> {resolvedSubject}</div>
              <div className="text-right"><strong>YEAR:</strong> 2026–27</div>
            </div>
            <div
              className={`mt-1 pt-1 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-1 font-sans ${
                isOne ? 'text-[9.5px]' : 'text-[11px]'
              }`}
            >
              <div className="sm:col-span-2">
                <strong>Student Name:</strong> ____________________ &nbsp; <strong>Roll No.:</strong> ____
              </div>
              <div className="sm:text-right"><strong>Date:</strong> {paperDate}</div>
            </div>
            <div
              className={`mt-1 pt-1 border-t border-slate-200 grid grid-cols-2 gap-2 font-sans ${
                isOne ? 'text-[9.5px]' : 'text-[11px]'
              }`}
            >
              <div><strong>Time:</strong> 45 Minutes</div>
              <div className="text-right"><strong>Max. Marks:</strong> {totalMarks}</div>
            </div>

            <div className="mt-1 overflow-x-auto">
              <table className={`w-full border-collapse font-sans text-center ${isOne ? 'text-[9px]' : 'text-[10px]'}`}>
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-600 px-1.5 py-0.5 text-left w-18">Q.NO</th>
                    {groups.map((g) => (
                      <th key={g.romanNumeral} className="border border-slate-600 px-1.5 py-0.5">
                        {g.romanNumeral}
                      </th>
                    ))}
                    <th className="border border-slate-600 px-1.5 py-0.5 w-12">TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-600 px-1.5 py-0.5 text-left font-bold">Max. Marks</td>
                    {groups.map((g) => (
                      <td key={g.romanNumeral} className="border border-slate-600 px-1.5 py-0.5 tabular-nums">
                        {g.totalMarks}
                      </td>
                    ))}
                    <td className="border border-slate-600 px-1.5 py-0.5 font-bold tabular-nums">{totalMarks}</td>
                  </tr>
                  <tr>
                    <td className="border border-slate-600 px-1.5 py-0.5 text-left font-bold">Obtained</td>
                    {groups.map((g) => (
                      <td key={g.romanNumeral} className="border border-slate-600 px-1.5 py-1">&nbsp;</td>
                    ))}
                    <td className="border border-slate-600 px-1.5 py-1">&nbsp;</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {split.page1.map(renderPreviewGroup)}
          {!hasPage2 && officialClosing}
        </div>

        <div className="mt-3 pt-1.5 border-t border-slate-300 flex items-center justify-between font-sans text-[10px] text-slate-600">
          <span>{hasPage2 ? 'Page 1 of 2' : 'Page 1 of 1'}</span>
          <span className="font-bold text-slate-800">
            {hasPage2 ? 'P.T.O. (Please Turn Over) →' : `Total Marks: ${totalMarks}`}
          </span>
        </div>
      </div>

      {/* Sheet 2 (2-Page Official A4 Layout) */}
      {hasPage2 && (
        <div className="mx-auto max-w-[794px] bg-white border border-slate-300 rounded-md p-5 sm:p-6 shadow-sm font-serif text-slate-900 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-1 font-sans text-[10.5px] font-bold text-slate-800">
              <span>{resolvedSchool} · {resolvedClass} {resolvedSubject}</span>
              <span>{paperTitle}</span>
              <span>Roll No.: ____</span>
            </div>
            {split.page2.map(renderPreviewGroup)}
            {officialClosing}
          </div>
          <div className="mt-4 pt-1.5 border-t border-slate-300 flex items-center justify-between font-sans text-[10px] text-slate-600">
            <span>Page 2 of 2</span>
            <span className="font-bold text-slate-900 tabular-nums">Total Marks: {totalMarks}</span>
          </div>
        </div>
      )}
    </div>
  );
}
