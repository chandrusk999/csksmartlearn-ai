import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import type {
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../types/step4';
import { computeFirstAttemptScoreSummary } from './firstAttemptScoring';
import {
  buildWhatsAppShareUrl,
  normalizeWhatsAppDigits,
  type SchoolBranding,
} from '../services/schoolBrandingService';

import { resolvePublicAssetUrl } from '../services/firebasePublicStorage';
import karnatakaSealAsset from '../assets/images/seal_of_karnataka.png';

export const CERTIFICATE_FRAME_URL =
  '/assets/aistudio/Blue_Gold_and_White_Professional_Distinction_Award_Certificate_2791a2b3.jpg';

export const KARNATAKA_SEAL_URL = karnatakaSealAsset;

export const CERT_WIDTH = 2000;
export const CERT_HEIGHT = 1414;

export interface LessonPerformanceMetrics {
  overallPercent: number;
  firstAttemptPercent: number | null;
  scenesMastered: number;
  gamesCompleted: number;
  questionBankDone: number;
  lbaDone: number;
  lbaCompleted: boolean;
  unitTestLabel: string;
  unitTestScoreText: string;
  gradeLabel: string;
  starsCount: number;
  summaryLine: string;
}

export interface CertificateData {
  certificateId: string;
  schoolName: string;
  headmasterName: string;
  headmasterTitle: string;
  headmasterSignatureDataUrl?: string;
  studentName: string;
  className: string;
  section?: string;
  rollNumber?: string;
  academicYear?: string;
  resumeCode?: string;
  whatsappNumber?: string;
  subjectName: string;
  lessonTitle: string;
  issueDate: string;
  metrics: LessonPerformanceMetrics;
}

export function computeLessonPerformanceMetrics(
  progress: StudentLearningProgressRecord,
  unitTestAttempt?: StudentUnitTestAttemptRecord | null
): LessonPerformanceMetrics {
  const overallPercent = Math.min(100, Math.max(0, Math.round(progress.overallPercent || 0)));
  const fa = computeFirstAttemptScoreSummary(progress);
  const firstAttemptPercent = fa.hasAttempts ? Math.round(fa.firstAttemptPercent) : null;
  const scenesMastered = progress.completedSceneIds?.length || 0;
  const gamesCompleted = Object.values(progress.gamePlays || {}).filter((g) => g.completed).length;
  const questionBankDone = Object.values(progress.questionBankAttempts || {}).filter(
    (a) => a.status !== 'draft'
  ).length;
  const lbaDone = Object.values(progress.lbaAttempts || {}).filter(
    (a) =>
      a.status === 'correct' ||
      a.status === 'pending_teacher_review' ||
      a.status === 'reviewed'
  ).length;

  let unitTestLabel = 'Not Attempted';
  let unitTestScoreText = progress.unitTestUnlocked ? 'Unlocked' : '—';
  if (unitTestAttempt) {
    if (unitTestAttempt.finalMarks !== null) {
      unitTestLabel = `${unitTestAttempt.finalMarks} / 30 Marks`;
      unitTestScoreText = `${unitTestAttempt.finalMarks} / 30`;
    } else {
      unitTestLabel = `${unitTestAttempt.objectiveMarksAwarded} obj (Reviewing)`;
      unitTestScoreText = `${unitTestAttempt.objectiveMarksAwarded} / 30*`;
    }
  }

  // Composite achievement indicator combining progress and 1st-attempt accuracy
  const ratingScore =
    firstAttemptPercent !== null
      ? Math.round(overallPercent * 0.5 + firstAttemptPercent * 0.5)
      : overallPercent;

  let gradeLabel = 'Appreciation of Effort';
  let starsCount = 2;
  if (ratingScore >= 85) {
    gradeLabel = 'Outstanding Excellence';
    starsCount = 5;
  } else if (ratingScore >= 70) {
    gradeLabel = 'Distinction Achievement';
    starsCount = 4;
  } else if (ratingScore >= 50) {
    gradeLabel = 'Meritorious Progress';
    starsCount = 3;
  }

  const scorePart = firstAttemptPercent !== null ? `${firstAttemptPercent}% 1st-try accuracy` : `${overallPercent}% progress`;
  const summaryLine = `Achieved ${scorePart}, mastered ${scenesMastered} scene(s), completed ${gamesCompleted} game(s), practiced ${lbaDone} LBA item(s)${
    unitTestAttempt && unitTestAttempt.finalMarks !== null
      ? `, and scored ${unitTestAttempt.finalMarks}/30 in the Unit Test.`
      : '.'
  }`;

  return {
    overallPercent,
    firstAttemptPercent,
    scenesMastered,
    gamesCompleted,
    questionBankDone,
    lbaDone,
    lbaCompleted: Boolean(progress.lbaCompleted),
    unitTestLabel,
    unitTestScoreText,
    gradeLabel,
    starsCount,
    summaryLine,
  };
}

export function buildCertificateDataFromProgress(params: {
  student: StudentIdentityProfile;
  progress: StudentLearningProgressRecord;
  unitTestAttempt?: StudentUnitTestAttemptRecord | null;
  classLabel: string;
  subjectLabel: string;
  branding: SchoolBranding;
}): CertificateData {
  const { student, progress, unitTestAttempt, classLabel, subjectLabel, branding } = params;
  const metrics = computeLessonPerformanceMetrics(progress, unitTestAttempt);
  const issueDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const shortId = `${(student.resumeCode || student.id).slice(-6)}-${(progress.lessonId || 'L')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 6)
    .toUpperCase()}`;

  const registeredSchoolName = (
    student.schoolName ||
    branding.schoolName ||
    'Smart Learn School'
  ).trim();

  return {
    certificateId: `SL-${shortId}`,
    schoolName: registeredSchoolName,
    headmasterName: (branding.headmasterName || '').trim(),
    headmasterTitle: (branding.headmasterTitle || 'Headmaster').trim(),
    headmasterSignatureDataUrl: branding.headmasterSignatureDataUrl || '',
    studentName: student.displayName,
    className: classLabel || student.className || student.classId,
    section: student.section || 'A',
    rollNumber: student.rollNumber || '',
    academicYear: student.academicYearId || '',
    resumeCode: student.resumeCode || '',
    whatsappNumber: student.whatsappNumber || '',
    subjectName: subjectLabel || progress.subjectId,
    lessonTitle: progress.lessonTitle,
    issueDate,
    metrics,
  };
}

export function buildCertificateWhatsAppMessage(cert: CertificateData): string {
  const lines = [
    `*${cert.schoolName}*`,
    `Certificate of Achievement — ${cert.metrics.gradeLabel}`,
    '',
    `Dear Parent/Guardian,`,
    `Congratulations to *${cert.studentName}* (${cert.className}${cert.section ? ` - ${cert.section}` : ''}${cert.rollNumber ? `, Roll No. ${cert.rollNumber}` : ''})!`,
    '',
    `Lesson: *${cert.lessonTitle}* (${cert.subjectName})`,
    `Overall Progress: *${cert.metrics.overallPercent}%*`,
    cert.metrics.firstAttemptPercent !== null
      ? `1st-Try Score: *${cert.metrics.firstAttemptPercent}%*`
      : null,
    `Scenes Mastered: *${cert.metrics.scenesMastered}* | Games: *${cert.metrics.gamesCompleted}* | LBA: *${cert.metrics.lbaDone}*`,
    `Unit Test (30 Marks): *${cert.metrics.unitTestLabel}*`,
    '',
    `Certificate ID: ${cert.certificateId}`,
    cert.headmasterName ? `${cert.headmasterTitle}: ${cert.headmasterName}` : null,
    '',
    `(Please attach the downloaded PDF certificate before sending.)`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function hasValidWhatsAppNumber(phone?: string): boolean {
  return normalizeWhatsAppDigits(phone).length >= 10;
}

export function buildCertificateWhatsAppUrl(cert: CertificateData): string {
  return buildWhatsAppShareUrl(cert.whatsappNumber, buildCertificateWhatsAppMessage(cert));
}

function safeFileSlug(raw: string): string {
  return (raw || 'certificate')
    .toLowerCase()
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'certificate';
}

export function certificateFilenameBase(cert: CertificateData): string {
  const roll = cert.rollNumber ? `roll-${safeFileSlug(cert.rollNumber)}-` : '';
  return `${roll}${safeFileSlug(cert.studentName)}-${safeFileSlug(cert.lessonTitle)}-certificate`;
}

let cachedFrameImg: HTMLImageElement | null = null;
async function loadFrameImage(): Promise<HTMLImageElement> {
  if (cachedFrameImg && cachedFrameImg.complete && cachedFrameImg.naturalWidth > 0) {
    return cachedFrameImg;
  }
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not load certificate frame image.'));
    el.src = resolvePublicAssetUrl(CERTIFICATE_FRAME_URL);
  });
  cachedFrameImg = img;
  return img;
}

let cachedEmblemImg: HTMLImageElement | null = null;
async function loadKarnatakaEmblemImage(): Promise<HTMLImageElement | null> {
  if (cachedEmblemImg && cachedEmblemImg.complete && cachedEmblemImg.naturalWidth > 0) {
    return cachedEmblemImg;
  }
  const tryLoad = (src: string, useCors: boolean) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      if (useCors) el.crossOrigin = 'anonymous';
      el.onload = () => {
        if (el.naturalWidth > 0) resolve(el);
        else reject(new Error('Emblem zero dimensions'));
      };
      el.onerror = () => reject(new Error('Emblem load failed'));
      el.src = src;
    });

  const candidates = Array.from(
    new Set([
      KARNATAKA_SEAL_URL,
      '/assets/aistudio/Seal_of_Karnataka_c0b42aca.png',
    ].filter(Boolean))
  );

  for (const src of candidates) {
    const isRemote =
      /^https?:\/\//i.test(src) &&
      typeof window !== 'undefined' &&
      !src.startsWith(window.location.origin);
    try {
      const img = await tryLoad(src, isRemote);
      cachedEmblemImg = img;
      return img;
    } catch {
      if (isRemote) {
        try {
          const img = await tryLoad(src, false);
          cachedEmblemImg = img;
          return img;
        } catch {
          // try next candidate
        }
      }
    }
  }
  return null;
}

async function loadOptionalImage(dataUrl?: string): Promise<HTMLImageElement | null> {
  if (!dataUrl || !dataUrl.trim()) return null;
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Signature load failed'));
      el.src = dataUrl;
    });
  } catch {
    return null;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3
): number {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  // Append remaining words if we hit maxLines before end
  const consumed = lines.join(' ').split(/\s+/).length;
  if (consumed < words.length && lines.length > 0) {
    lines[lines.length - 1] = `${lines[lines.length - 1]}…`;
  }
  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, cx, y);
    y += lineHeight;
  }
  return y;
}

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawTextOnArc(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  position: 'top' | 'bottom',
  maxArcRadians: number,
  baseFontSize: number,
  color: string
): { startAngle: number; endAngle: number } {
  const chars = Array.from(text || '');
  if (chars.length === 0) {
    const anchor = position === 'top' ? -Math.PI / 2 : Math.PI / 2;
    return { startAngle: anchor, endAngle: anchor };
  }

  let fontSize = baseFontSize;
  let totalWidth = 0;
  let charWidths: number[] = [];

  // Auto-shrink font so long registered school names always fit cleanly inside the top arc
  while (fontSize >= 7.5) {
    ctx.font = `800 ${fontSize}px Arial, "Noto Sans Kannada", sans-serif`;
    charWidths = chars.map((ch) => Math.max(3.6, ctx.measureText(ch).width + 0.9));
    totalWidth = charWidths.reduce((a, b) => a + b, 0);
    if (totalWidth / radius <= maxArcRadians) break;
    fontSize -= 0.4;
  }

  const totalAngle = Math.min(maxArcRadians, totalWidth / radius);
  const scale = totalWidth > 0 ? totalAngle / totalWidth : 1;

  ctx.save();
  ctx.font = `800 ${fontSize}px Arial, "Noto Sans Kannada", sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let startAngle = -Math.PI / 2 - totalAngle / 2;
  let endAngle = -Math.PI / 2 + totalAngle / 2;

  if (position === 'top') {
    let angle = startAngle;
    for (let i = 0; i < chars.length; i++) {
      const step = charWidths[i] * scale;
      const mid = angle + step / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(mid) * radius, cy + Math.sin(mid) * radius);
      ctx.rotate(mid + Math.PI / 2);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      angle += step;
    }
    endAngle = angle;
  } else {
    // Draw bottom arc upright, reading cleanly left-to-right
    startAngle = Math.PI / 2 + totalAngle / 2;
    let angle = startAngle;
    for (let i = 0; i < chars.length; i++) {
      const step = charWidths[i] * scale;
      const mid = angle - step / 2;
      ctx.save();
      ctx.translate(cx + Math.cos(mid) * radius, cy + Math.sin(mid) * radius);
      ctx.rotate(mid - Math.PI / 2);
      ctx.fillText(chars[i], 0, 0);
      ctx.restore();
      angle -= step;
    }
    endAngle = angle;
  }
  ctx.restore();
  return { startAngle, endAngle };
}

function drawKarnatakaSchoolSealLogo(
  ctx: CanvasRenderingContext2D,
  emblemImg: HTMLImageElement | null,
  schoolName: string,
  cx: number,
  cy: number
): void {
  const outerR = 113;
  const innerR = 71;
  const textR = 92;

  ctx.save();

  // Outer deep navy circular band covering the inner rosette cleanly
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#072D5E';
  ctx.fill();

  // Double metallic gold outer border rings
  ctx.strokeStyle = '#F5CF6A';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#C9962B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 5.5, 0, Math.PI * 2);
  ctx.stroke();

  // Inner circle double gold border
  ctx.strokeStyle = '#F5CF6A';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#C9962B';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Inner medallion — crisp warm-white circle so the official colored Seal of Karnataka stands out vividly
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);

  if (emblemImg && emblemImg.naturalWidth > 0 && emblemImg.naturalHeight > 0) {
    // Fit entire official seal inside circle preserving exact aspect ratio (no cropping of lions or motto)
    const box = (innerR - 9) * 1.88;
    const aspect = emblemImg.naturalWidth / emblemImg.naturalHeight;
    let drawW = box;
    let drawH = box;
    if (aspect > 1) {
      drawH = box / aspect;
    } else {
      drawW = box * aspect;
    }
    ctx.drawImage(emblemImg, cx - drawW / 2, cy - drawH / 2 + 1, drawW, drawH);
  } else {
    drawFivePointStar(ctx, cx, cy, 36, 16, '#C9962B');
  }
  ctx.restore();

  // Curved Registered School Name around the top arc (kept cleanly above the bottom label)
  const cleanSchool = (schoolName || 'REGISTERED SCHOOL').toUpperCase().replace(/\s+/g, ' ').trim();
  const displaySchool = cleanSchool.length > 48 ? `${cleanSchool.slice(0, 46)}…` : cleanSchool;
  const schoolArc = drawTextOnArc(
    ctx,
    displaySchool,
    cx,
    cy,
    textR,
    'top',
    Math.PI * 1.08,
    13.5,
    '#FFE99A'
  );

  // Curved Government of Karnataka label around the bottom arc (upright left-to-right)
  drawTextOnArc(
    ctx,
    'GOVT. OF KARNATAKA',
    cx,
    cy,
    textR,
    'bottom',
    Math.PI * 0.68,
    11.8,
    '#F5CF6A'
  );

  // Place the 2 gold stars dynamically right BEFORE the start and right AFTER the end
  // of the curved school name so they never overlap any letter!
  const starOffset = 0.14;
  const leftStarAngle = schoolArc.startAngle - starOffset;
  const rightStarAngle = schoolArc.endAngle + starOffset;
  drawFivePointStar(
    ctx,
    cx + Math.cos(leftStarAngle) * textR,
    cy + Math.sin(leftStarAngle) * textR,
    6.5,
    2.9,
    '#F5CF6A'
  );
  drawFivePointStar(
    ctx,
    cx + Math.cos(rightStarAngle) * textR,
    cy + Math.sin(rightStarAngle) * textR,
    6.5,
    2.9,
    '#F5CF6A'
  );

  ctx.restore();
}

const sealLogoDataUrlCache = new Map<string, string>();

function drawPrintableKarnatakaSchoolSealLogo(
  ctx: CanvasRenderingContext2D,
  emblemImg: HTMLImageElement | null,
  schoolName: string,
  cx: number,
  cy: number
): void {
  const outerR = 124;
  const innerR = 72;
  const textR = 98;

  ctx.save();

  // Outer deep navy circular band
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#072D5E';
  ctx.fill();

  // Double metallic gold outer border rings
  ctx.strokeStyle = '#F5CF6A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#C9962B';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 6.5, 0, Math.PI * 2);
  ctx.stroke();

  // Inner circle double gold border
  ctx.strokeStyle = '#F5CF6A';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#C9962B';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 4.2, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp pure white inner medallion for official Seal of Karnataka
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 5.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);

  if (emblemImg && emblemImg.naturalWidth > 0 && emblemImg.naturalHeight > 0) {
    const box = (innerR - 8) * 1.9;
    const aspect = emblemImg.naturalWidth / emblemImg.naturalHeight;
    let drawW = box;
    let drawH = box;
    if (aspect > 1) drawH = box / aspect;
    else drawW = box * aspect;
    ctx.drawImage(emblemImg, cx - drawW / 2, cy - drawH / 2 + 1, drawW, drawH);
  } else {
    drawFivePointStar(ctx, cx, cy, 36, 16, '#C9962B');
  }
  ctx.restore();

  // Curved assigned school name spanning up to ~230° across the top band for maximum readability
  let cleanSchool = (schoolName || 'Government Higher Primary School')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  if (cleanSchool.length > 44) {
    cleanSchool = cleanSchool
      .replace(/\bGOVERNMENT\b/g, 'GOVT.')
      .replace(/\bHIGHER PRIMARY SCHOOL\b/g, 'H.P.S.');
  }
  if (cleanSchool.length > 52) {
    cleanSchool = `${cleanSchool.slice(0, 50).trim()}…`;
  }

  drawTextOnArc(
    ctx,
    cleanSchool,
    cx,
    cy,
    textR,
    'top',
    Math.PI * 1.28,
    17.5,
    '#FFE99A'
  );

  // Curved Government of Karnataka label upright around the bottom arc
  drawTextOnArc(
    ctx,
    'GOVT. OF KARNATAKA',
    cx,
    cy,
    textR + 1,
    'bottom',
    Math.PI * 0.62,
    12.5,
    '#F5CF6A'
  );

  // Symmetrical gold divider stars centered in the open gap between top & bottom arcs
  const leftStarAngle = (141 * Math.PI) / 180;
  const rightStarAngle = (39 * Math.PI) / 180;
  drawFivePointStar(
    ctx,
    cx + Math.cos(leftStarAngle) * textR,
    cy + Math.sin(leftStarAngle) * textR,
    6.8,
    3.0,
    '#F5CF6A'
  );
  drawFivePointStar(
    ctx,
    cx + Math.cos(rightStarAngle) * textR,
    cy + Math.sin(rightStarAngle) * textR,
    6.8,
    3.0,
    '#F5CF6A'
  );

  ctx.restore();
}

export async function renderKarnatakaSchoolSealDataUrl(
  schoolName: string,
  sizePx = 512
): Promise<string> {
  const cleanName = (schoolName || 'Government Higher Primary School')
    .replace(/\s+/g, ' ')
    .trim();
  const safeSize = Math.max(200, Math.min(640, Math.round(sizePx)));
  const cacheKey = `v2_${cleanName.toUpperCase()}__${safeSize}`;
  const cached = sealLogoDataUrlCache.get(cacheKey);
  if (cached) return cached;

  if (typeof document === 'undefined') return KARNATAKA_SEAL_URL;

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // proceed with available fonts
  }

  const emblemImg = await loadKarnatakaEmblemImage();
  const canvas = document.createElement('canvas');
  canvas.width = safeSize;
  canvas.height = safeSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return KARNATAKA_SEAL_URL;

  // Base radius is 124 (+2.5px stroke = 126.5); 260 leaves clean anti-aliased padding
  const scale = safeSize / 260;
  ctx.clearRect(0, 0, safeSize, safeSize);
  ctx.save();
  ctx.scale(scale, scale);
  drawPrintableKarnatakaSchoolSealLogo(ctx, emblemImg, cleanName, 130, 130);
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  // Only cache when the real Karnataka emblem image was successfully drawn
  if (emblemImg) {
    sealLogoDataUrlCache.set(cacheKey, dataUrl);
  }
  return dataUrl;
}

export async function renderCertificateToCanvas(cert: CertificateData): Promise<HTMLCanvasElement> {
  // Ensure web fonts (including Noto Sans Kannada & display fonts) are loaded
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // proceed with system fonts
  }

  const [frameImg, sigImg, emblemImg] = await Promise.all([
    loadFrameImage(),
    loadOptionalImage(cert.headmasterSignatureDataUrl),
    loadKarnatakaEmblemImage(),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = CERT_WIDTH;
  canvas.height = CERT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  // 1. Draw the uploaded Blue, Gold & White Distinction Award frame edge-to-edge
  ctx.drawImage(frameImg, 0, 0, CERT_WIDTH, CERT_HEIGHT);

  // 2. Seamlessly replace the sample template text inside the gold border while keeping
  //    the gold double border, flowing blue/gold corner ribbons, and gold rosette seal 100% intact.
  const panelGrad = ctx.createRadialGradient(
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2 - 40,
    120,
    CERT_WIDTH / 2,
    CERT_HEIGHT / 2,
    920
  );
  panelGrad.addColorStop(0, '#FFFFFF');
  panelGrad.addColorStop(0.65, '#F8F9FB');
  panelGrad.addColorStop(1, '#F1F3F6');

  ctx.save();
  ctx.fillStyle = panelGrad;
  // Main central band strictly inside gold borders and right of the gold rosette seal
  drawRoundedRect(ctx, 352, 185, 1442, 1068, 36);
  ctx.fill();
  // Lower-left region beneath the rosette seal so placeholder paragraph left margin is 100% erased
  drawRoundedRect(ctx, 210, 465, 220, 745, 28);
  ctx.fill();
  ctx.restore();

  // 3. Draw official circular logo on top-left rosette element:
  //    Government of Karnataka emblem in center + Registered School Name curved around circular border
  drawKarnatakaSchoolSealLogo(ctx, emblemImg, cert.schoolName, 190, 274);

  // Subtle decorative gold rule at top & bottom inside content box
  const cx = CERT_WIDTH / 2 + 25;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Government of Karnataka eyebrow label
  ctx.font = 'bold 19px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#9A6B12';
  ctx.fillText('GOVERNMENT OF KARNATAKA  •  REGISTERED SCHOOL', cx, 216);

  // Registered School Name header (prominent)
  ctx.font = 'bold 31px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#0E3F7E';
  const schoolLine = cert.schoolName.toUpperCase();
  drawWrappedText(ctx, schoolLine, cx, 256, 1280, 36, 2);

  // Thin gold accent divider with diamond
  ctx.strokeStyle = '#C9982E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 290, 298);
  ctx.lineTo(cx - 24, 298);
  ctx.moveTo(cx + 24, 298);
  ctx.lineTo(cx + 290, 298);
  ctx.stroke();
  drawFivePointStar(ctx, cx, 298, 12, 5.5, '#C9982E');

  // Main Title
  ctx.font = 'bold 64px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#0A2E5C';
  ctx.fillText('CERTIFICATE', cx, 358);

  ctx.font = 'bold 34px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#B8860B';
  ctx.fillText('OF ACHIEVEMENT & PERFORMANCE', cx, 412);

  // Presented To
  ctx.font = '600 26px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('This certificate is proudly presented to', cx, 476);

  // Student Name (prominent royal blue calligraphy-styled display)
  const nameLen = cert.studentName.length;
  const nameFontSize = nameLen > 24 ? 62 : nameLen > 18 ? 72 : 84;
  ctx.font = `italic bold ${nameFontSize}px Georgia, "Noto Sans Kannada", serif`;
  ctx.fillStyle = '#0B4DA2';
  ctx.fillText(cert.studentName, cx, 558, 1260);

  // Gold underline beneath student name
  const nameW = Math.min(920, Math.max(420, ctx.measureText(cert.studentName).width + 80));
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - nameW / 2, 608);
  ctx.lineTo(cx + nameW / 2, 608);
  ctx.stroke();

  // Class / Section / Roll / AY Meta Line
  const metaParts = [
    cert.className,
    cert.section ? `Section ${cert.section}` : '',
    cert.rollNumber ? `Roll No. ${cert.rollNumber}` : '',
    cert.academicYear ? `AY ${cert.academicYear}` : '',
  ].filter(Boolean);
  ctx.font = 'bold 26px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#1E293B';
  ctx.fillText(metaParts.join('   •   '), cx, 650);

  // Lesson & Subject achievement citation
  ctx.font = '500 27px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('for commendable learning achievement in the lesson', cx, 704);

  ctx.font = 'bold 38px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#0A2E5C';
  ctx.fillText(`“${cert.lessonTitle}”  (${cert.subjectName})`, cx, 756, 1280);

  // Star rating + distinction tier banner
  const starY = 812;
  const totalStarSpan = 5 * 44;
  for (let i = 0; i < 5; i++) {
    const sx = cx - totalStarSpan / 2 + 22 + i * 44;
    drawFivePointStar(ctx, sx, starY, 16, 7.5, i < cert.metrics.starsCount ? '#E5A910' : '#CBD5E1');
  }
  ctx.font = 'bold 23px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#8A5A00';
  ctx.fillText(cert.metrics.gradeLabel.toUpperCase(), cx, 854);

  // Performance Summary Metric Cards (6 crisp tiles)
  const cards: Array<{ label: string; value: string; accent: string }> = [
    { label: 'PROGRESS', value: `${cert.metrics.overallPercent}%`, accent: '#0B4DA2' },
    {
      label: '1ST-TRY SCORE',
      value: cert.metrics.firstAttemptPercent !== null ? `${cert.metrics.firstAttemptPercent}%` : '—',
      accent: '#B8860B',
    },
    { label: 'SCENES', value: String(cert.metrics.scenesMastered), accent: '#0F766E' },
    { label: 'GAMES', value: String(cert.metrics.gamesCompleted), accent: '#4338CA' },
    { label: 'LBA PRACTICE', value: String(cert.metrics.lbaDone), accent: '#0369A1' },
    { label: 'UNIT TEST (30)', value: cert.metrics.unitTestScoreText, accent: '#14532D' },
  ];

  const cardW = 198;
  const cardH = 98;
  const gap = 16;
  const rowTotalW = cards.length * cardW + (cards.length - 1) * gap;
  const startX = cx - rowTotalW / 2;
  const cardY = 890;

  cards.forEach((c, idx) => {
    const x = startX + idx * (cardW + gap);
    ctx.save();
    drawRoundedRect(ctx, x, cardY, cardW, cardH, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#CBD5E1';
    ctx.stroke();

    // Top thin accent bar
    drawRoundedRect(ctx, x + 16, cardY + 2, cardW - 32, 6, 3);
    ctx.fillStyle = c.accent;
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(c.label, x + cardW / 2, cardY + 33);

    ctx.font = 'bold 31px Arial, "Noto Sans Kannada", sans-serif';
    ctx.fillStyle = '#0B1F3A';
    ctx.fillText(c.value, x + cardW / 2, cardY + 70, cardW - 18);
    ctx.restore();
  });

  // Short narrative achievement line
  ctx.font = '500 22px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#475569';
  drawWrappedText(ctx, cert.metrics.summaryLine, cx, 1030, 1220, 30, 2);

  // Footer Row: Left (Date & Cert ID) | Right (Headmaster Signature & Name)
  const footerLineY = 1170;
  // Left block
  const leftX = cx - 420;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftX - 180, footerLineY);
  ctx.lineTo(leftX + 180, footerLineY);
  ctx.stroke();
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillStyle = '#0F172A';
  ctx.fillText(cert.issueDate, leftX, footerLineY - 22);
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('DATE OF ISSUE', leftX, footerLineY + 26);
  ctx.font = '600 17px monospace';
  ctx.fillStyle = '#64748B';
  ctx.fillText(`ID: ${cert.certificateId}`, leftX, footerLineY + 52);

  // Right block: Headmaster signature + name + title
  const rightX = cx + 330;
  if (sigImg) {
    const maxSigW = 300;
    const maxSigH = 88;
    const ratio = Math.min(maxSigW / sigImg.naturalWidth, maxSigH / sigImg.naturalHeight);
    const sw = sigImg.naturalWidth * ratio;
    const sh = sigImg.naturalHeight * ratio;
    ctx.drawImage(sigImg, rightX - sw / 2, footerLineY - sh - 8, sw, sh);
  }
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rightX - 190, footerLineY);
  ctx.lineTo(rightX + 190, footerLineY);
  ctx.stroke();

  ctx.font = 'bold 25px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#0A2E5C';
  ctx.fillText(cert.headmasterName || 'Authorized Signatory', rightX, footerLineY + 28, 380);
  ctx.font = '600 19px Arial, "Noto Sans Kannada", sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(cert.headmasterTitle || 'Headmaster', rightX, footerLineY + 56, 360);

  ctx.restore();
  return canvas;
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.92
): Promise<Blob> {
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Could not export certificate image.'));
      },
      mime,
      quality
    );
  });
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
}

export async function downloadCertificatePng(cert: CertificateData): Promise<void> {
  const canvas = await renderCertificateToCanvas(cert);
  const blob = await canvasToBlob(canvas, 'image/png');
  triggerBlobDownload(blob, `${certificateFilenameBase(cert)}.png`);
}

export async function generateCertificatePdfBlob(cert: CertificateData): Promise<Blob> {
  const canvas = await renderCertificateToCanvas(cert);
  const imgData = canvas.toDataURL('image/jpeg', 0.92);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.addImage(imgData, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
  return doc.output('blob');
}

export async function downloadCertificatePdf(cert: CertificateData): Promise<void> {
  const blob = await generateCertificatePdfBlob(cert);
  triggerBlobDownload(blob, `${certificateFilenameBase(cert)}.pdf`);
}

/** Shares the certificate PDF via native Web Share API when supported; otherwise downloads PDF + returns WhatsApp link. */
export async function shareCertificateToWhatsApp(
  cert: CertificateData
): Promise<{ mode: 'native_share' | 'downloaded_and_link'; waUrl: string }> {
  const waUrl = buildCertificateWhatsAppUrl(cert);
  const filename = `${certificateFilenameBase(cert)}.pdf`;
  const pdfBlob = await generateCertificatePdfBlob(cert);
  const file = new File([pdfBlob], filename, { type: 'application/pdf' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `${cert.studentName} — Achievement Certificate`,
        text: buildCertificateWhatsAppMessage(cert),
        files: [file],
      });
      return { mode: 'native_share', waUrl };
    } catch {
      // User cancelled or browser rejected — fall through cleanly to download + wa.me link
    }
  }

  triggerBlobDownload(pdfBlob, filename);
  return { mode: 'downloaded_and_link', waUrl };
}

/** Downloads ONE combined multi-page landscape A4 PDF for all selected students in a class. */
export async function downloadBulkCertificatesPdf(
  certs: CertificateData[],
  bundleName: string,
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  if (certs.length === 0) return;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  for (let i = 0; i < certs.length; i++) {
    if (i > 0) doc.addPage('a4', 'landscape');
    const canvas = await renderCertificateToCanvas(certs[i]);
    const imgData = canvas.toDataURL('image/jpeg', 0.9);
    doc.addImage(imgData, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    onProgress?.(i + 1, certs.length);
  }
  const blob = doc.output('blob');
  triggerBlobDownload(blob, `${safeFileSlug(bundleName)}-certificates.pdf`);
}

/** Downloads ONE ZIP archive containing individual high-res PNG certificate images for a class. */
export async function downloadBulkCertificatesZip(
  certs: CertificateData[],
  bundleName: string,
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  if (certs.length === 0) return;
  const zip = new JSZip();
  for (let i = 0; i < certs.length; i++) {
    const canvas = await renderCertificateToCanvas(certs[i]);
    const blob = await canvasToBlob(canvas, 'image/png');
    const prefix = String(i + 1).padStart(2, '0');
    zip.file(`${prefix}-${certificateFilenameBase(certs[i])}.png`, blob);
    onProgress?.(i + 1, certs.length);
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(zipBlob, `${safeFileSlug(bundleName)}-certificates-images.zip`);
}
