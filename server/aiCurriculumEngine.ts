import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import crypto from 'node:crypto';
import fsp from 'node:fs/promises';
import path from 'node:path';
import type { Request, Response } from 'express';

const CURRICULUM_PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const CURRICULUM_FALLBACK_MODEL = 'gemini-4-hydrogen';
const TTS_MODEL = 'gemini-3.8-flash-tts';
const TTS_FALLBACK_MODEL = 'gemini-3.8-flash-lite-tts';

function getApiKey(): string {
  return (process.env.GEMINI_API_KEY || '').trim();
}

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Server AI engine is not configured (missing GEMINI_API_KEY).');
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function getTtsClient(): GoogleGenAI {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('Server TTS engine is not configured.');
  }
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}

// =============================================================================
// SUBJECT PEDAGOGY CLASSIFIER (SERVER-AUTHORITATIVE)
// =============================================================================

export type ServerPedagogyType =
  | 'language'
  | 'mathematics'
  | 'science_evs'
  | 'social_science'
  | 'other';

export interface ServerPedagogyProfile {
  pedagogyType: ServerPedagogyType;
  teachingApproachTitle: string;
  teachingApproachDescription: string;
  enabledStrategies: string[];
  includeGrammarSection: boolean;
  supportLanguage: 'kn' | 'en' | 'none';
}

export function inferSubjectPedagogy(
  subjectName: string,
  medium?: string
): ServerPedagogyProfile {
  const lower = subjectName.toLowerCase();
  const supportLanguage: 'kn' | 'en' | 'none' =
    medium === 'Kannada' ? 'en' : 'kn';

  if (
    lower.includes('math') ||
    lower.includes('ganita') ||
    lower.includes('ಗಣಿತ') ||
    lower.includes('arithmetic')
  ) {
    return {
      pedagogyType: 'mathematics',
      teachingApproachTitle: 'Visual Concept, Worked Examples & Numerical Mastery',
      teachingApproachDescription:
        'Step-by-step concept introduction, worked textbook problems, number patterns, formulas, and interactive calculation puzzles.',
      enabledStrategies: [
        'Concept Introduction',
        'Visual Explanation',
        'Step-by-Step Worked Examples',
        'Number & Pattern Activities',
        'Problem-Solving Challenges',
        'Immediate Calculation Feedback',
      ],
      includeGrammarSection: false,
      supportLanguage,
    };
  }

  if (
    lower.includes('science') && !lower.includes('social') ||
    lower.includes('evs') ||
    lower.includes('environmental') ||
    lower.includes('parisara') ||
    lower.includes('ಪರಿಸರ') ||
    lower.includes('ವಿಜ್ಞಾನ')
  ) {
    return {
      pedagogyType: 'science_evs',
      teachingApproachTitle: 'Observation, Diagram Inquiry & Process Sequencing',
      teachingApproachDescription:
        'Visual concept discovery, diagram explanation, safe process sequencing, classification, and everyday application.',
      enabledStrategies: [
        'Concept Introduction',
        'Visual Observation',
        'Diagram Explanation',
        'Process-Wise Learning',
        'Classification & Sequencing',
        'Safe Guided Inquiry',
      ],
      includeGrammarSection: false,
      supportLanguage,
    };
  }

  if (
    lower.includes('social') ||
    lower.includes('history') ||
    lower.includes('geography') ||
    lower.includes('civics') ||
    lower.includes('ಸಮಾಜ')
  ) {
    return {
      pedagogyType: 'social_science',
      teachingApproachTitle: 'Timelines, Maps, Cause-and-Effect & Civic Context',
      teachingApproachDescription:
        'Concept-wise social understanding using historical timelines, location/map checks, people-place matching, and cause-effect links.',
      enabledStrategies: [
        'Concept-Wise Explanation',
        'Map & Location Identification',
        'Timeline Sequencing',
        'People, Places & Events Matching',
        'Cause-and-Effect Connections',
        'Source Comprehension',
      ],
      includeGrammarSection: false,
      supportLanguage,
    };
  }

  if (
    lower.includes('english') ||
    lower.includes('kannada') ||
    lower.includes('hindi') ||
    lower.includes('sanskrit') ||
    lower.includes('urdu') ||
    lower.includes('language') ||
    lower.includes('ಕನ್ನಡ') ||
    lower.includes('ಇಂಗ್ಲಿಷ್') ||
    lower.includes('ಹಿಂದಿ')
  ) {
    return {
      pedagogyType: 'language',
      teachingApproachTitle: 'Listen, Read, Understand, Vocabulary & Contextual Grammar',
      teachingApproachDescription:
        'Bilingual stanza/scene-wise reading, pronunciation practice, source vocabulary, contextual grammar (where present), and comprehension.',
      enabledStrategies: [
        'Listen & Learn',
        'Read & Understand',
        'Scene / Stanza Explanation',
        'Pronunciation Practice',
        'Vocabulary & Word Meaning',
        'Grammar in Context (Source-Supported)',
        'Reading Comprehension & Language Games',
      ],
      includeGrammarSection: true,
      supportLanguage: lower.includes('kannada') || lower.includes('ಕನ್ನಡ') ? 'en' : 'kn',
    };
  }

  return {
    pedagogyType: 'other',
    teachingApproachTitle: 'Source-Adaptive Concept & Activity Learning',
    teachingApproachDescription:
      'Structured step-by-step learning adapted directly to this textbook format without forcing unrelated subject templates.',
    enabledStrategies: [
      'Guided Concept Introduction',
      'Source-Based Explanation',
      'Key Term Mastery',
      'Interactive Practice & Reflection',
    ],
    includeGrammarSection: false,
    supportLanguage,
  };
}

function isKannadaSubjectRequest(subjectName?: string, medium?: string): boolean {
  const s = (subjectName || '').toLowerCase();
  const m = (medium || '').toLowerCase();
  return s.includes('kannada') || s.includes('ಕನ್ನಡ') || m.includes('kannada') || m.includes('ಕನ್ನಡ');
}

function normalizeSaviKannadaOcrTitle(raw: string): string {
  return (raw || '')
    .replace(/ಹೂಜೋಟ/g, 'ಹೂದೋಟ')
    .replace(/ಆಟದ\s*ಆಟ/g, 'ಊಟದ ಆಟ')
    .replace(/ಓದುವನಮ್ಮಿ?/g, 'ಓಡುವನಮ್ಮ')
    .replace(/ಜನ್ಮ\s*ದಿನ/g, 'ಜನುಮ ದಿನ')
    .replace(/\s+/g, ' ')
    .trim();
}

// =============================================================================
// JSON EXTRACTION & SAFE RETRY HELPER
// =============================================================================

function parseJsonStrict<T>(rawText: string | undefined): T {
  const text = (rawText || '').trim();
  if (!text) {
    throw new Error('AI returned an empty response. Please retry.');
  }
  const stripped = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped) as T;
  } catch {
    const firstBrace = stripped.indexOf('{');
    const lastBrace = stripped.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(stripped.slice(firstBrace, lastBrace + 1)) as T;
    }
    throw new Error('AI response could not be parsed as valid structured JSON. Please retry.');
  }
}

class AiServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'AiServiceError';
    this.statusCode = statusCode;
  }
}

function extractRawErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { message?: string; status?: string; code?: number };
        message?: string;
      };
      if (parsed.error?.message) {
        return `${parsed.error.code || ''} ${parsed.error.status || ''} ${parsed.error.message}`.trim();
      }
      if (parsed.message) return parsed.message;
    } catch {
      // Keep original string
    }
  }
  return trimmed;
}

function isTransientHighDemandError(msg: string): boolean {
  const lower = msg.toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('deadline_exceeded') ||
    lower.includes('temporarily') ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout')
  );
}

function isQuotaError(msg: string): boolean {
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
}

function sendAiErrorResponse(res: Response, err: unknown, fallbackMessage: string): void {
  if (err instanceof AiServiceError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  const msg = extractRawErrorMessage(err);
  if (msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    res.status(403).json({
      error: 'Gemini API key is invalid or unauthorized. Please check your API key in Settings > Secrets.',
    });
    return;
  }
  if (isQuotaError(msg)) {
    res.status(429).json({
      error:
        'AI daily free-tier quota was reached. Please wait a minute and retry, or attach a billing-enabled Gemini API key in Settings > Secrets for higher quota.',
    });
    return;
  }
  if (isTransientHighDemandError(msg)) {
    res.status(503).json({
      error:
        'The AI model is experiencing a brief high-demand spike. Automatic retries completed — please wait a few seconds and tap Retry.',
    });
    return;
  }
  res.status(500).json({ error: msg || fallbackMessage });
}

async function generateStructuredJson<T>(
  systemInstruction: string,
  userPrompt: string,
  thinkingLevel: ThinkingLevel = ThinkingLevel.LOW
): Promise<T> {
  const ai = getAiClient();
  let lastErr: unknown = null;
  const modelsToTry = [CURRICULUM_PRIMARY_MODEL, CURRICULUM_FALLBACK_MODEL];
  const quotaExhaustedModels = new Set<string>();
  const roundBackoffsMs = [2000, 4500];

  for (let round = 0; round < 3; round++) {
    let triedAnyModel = false;

    for (const modelName of modelsToTry) {
      if (quotaExhaustedModels.has(modelName)) continue;
      triedAnyModel = true;

      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingLevel },
          },
        });
        return parseJsonStrict<T>(response.text);
      } catch (err) {
        lastErr = err;
        const msg = extractRawErrorMessage(err);
        if (msg.includes('403') || msg.includes('API_KEY_INVALID')) {
          throw new AiServiceError(
            'Gemini API key is invalid or unauthorized. Please check your API key in Settings > Secrets.',
            403
          );
        }
        if (isQuotaError(msg)) {
          quotaExhaustedModels.add(modelName);
          continue; // Immediately try fallback model
        }
        if (isTransientHighDemandError(msg)) {
          continue; // Immediately fail over to the other model in this round
        }
        // JSON parse or unexpected transient glitch: brief pause before trying next model
        await new Promise((r) => setTimeout(r, 600));
      }
    }

    if (!triedAnyModel || quotaExhaustedModels.size >= modelsToTry.length) {
      break;
    }

    if (round < roundBackoffsMs.length) {
      const jitter = Math.floor(Math.random() * 500);
      await new Promise((r) => setTimeout(r, roundBackoffsMs[round] + jitter));
    }
  }

  const finalMsg = extractRawErrorMessage(lastErr);
  if (isQuotaError(finalMsg)) {
    throw new AiServiceError(
      'AI daily free-tier quota was reached. Please wait a minute and retry, or attach a billing-enabled Gemini API key in Settings > Secrets for higher quota.',
      429
    );
  }
  if (isTransientHighDemandError(finalMsg)) {
    throw new AiServiceError(
      'The AI model is temporarily busy due to high demand. Automatic failover and retries completed — please wait a few seconds and try again.',
      503
    );
  }
  throw new AiServiceError(finalMsg || 'AI generation failed. Please retry.', 500);
}

// =============================================================================
// PAGE TEXT COMPACTOR (SAFE FOR LARGE TEXTBOOKS)
// =============================================================================

interface PageInput {
  pageNumber: number;
  text: string;
  imageCount?: number;
  pageType?: string;
}

function buildCompactPagesDigest(
  pages: PageInput[],
  maxTotalChars = 32000,
  maxCharsPerPage = 1800
): { digest: string; unreadablePages: number[] } {
  const sorted = [...pages].sort((a, b) => a.pageNumber - b.pageNumber);
  const unreadablePages: number[] = [];
  const chunks: string[] = [];
  let used = 0;

  for (const p of sorted) {
    const cleanText = (p.text || '').replace(/\s+/g, ' ').trim();
    if (cleanText.length < 15 && p.pageType !== 'EMPTY') {
      unreadablePages.push(p.pageNumber);
    }
    const snippet = cleanText.slice(0, maxCharsPerPage);
    const block = `[PAGE ${p.pageNumber}${p.imageCount ? ` | ${p.imageCount} images` : ''}]\n${snippet || '(NO READABLE TEXT EXTRACTED)'}\n`;
    if (used + block.length > maxTotalChars) {
      // If textbook has many pages, sample headings/first lines so all pages are represented
      const shortBlock = `[PAGE ${p.pageNumber}] ${cleanText.slice(0, 260) || '(NO TEXT)'}\n`;
      if (used + shortBlock.length <= maxTotalChars + 6000) {
        chunks.push(shortBlock);
        used += shortBlock.length;
      }
      continue;
    }
    chunks.push(block);
    used += block.length;
  }

  return { digest: chunks.join('\n'), unreadablePages };
}

/**
 * Whole-textbook structure digest that NEVER drops later pages of large Part 1 / Part 2 textbooks.
 * Prioritizes full text on opening pages & Table-of-Contents/heading pages, while guaranteeing
 * every page from Page 1 to the final page gets represented in the prompt.
 */
function buildStructurePagesDigest(
  pages: PageInput[],
  maxTotalChars = 90000
): { digest: string; unreadablePages: number[] } {
  const sorted = [...pages].sort((a, b) => a.pageNumber - b.pageNumber);
  const unreadablePages: number[] = [];
  const tocRegex =
    /\b(contents|table of contents|index|syllabus|unit|lesson|chapter|poem|part\s*[12i]+)\b|ಪರಿವಿಡಿ|ಅನುಕ್ರಮಣಿಕೆ|ವಿಷಯ\s*ಸೂಚಿ|ಘಟಕ|ಪಾಠ|ಅಧ್ಯಾಯ|ಪದ್ಯ|ಭಾಗ/i;

  const totalPages = sorted.length;
  // Reserve guaranteed space for every page so later pages are never dropped
  const perPageRegularBudget =
    totalPages <= 35
      ? 1800
      : totalPages <= 80
        ? 850
        : totalPages <= 140
          ? 520
          : 360;

  const chunks: string[] = [];
  let used = 0;

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    const cleanText = (p.text || '').replace(/\s+/g, ' ').trim();
    if (cleanText.length < 15 && p.pageType !== 'EMPTY') {
      unreadablePages.push(p.pageNumber);
    }

    const isFrontMatter = i < 16;
    const looksLikeTocOrHeading = tocRegex.test(cleanText.slice(0, 700));
    const remainingPages = Math.max(1, sorted.length - i);
    const remainingBudget = Math.max(200, maxTotalChars - used);
    const safeCapForThisPage = Math.max(
      200,
      Math.floor((remainingBudget / remainingPages) * (isFrontMatter ? 2.5 : looksLikeTocOrHeading ? 1.6 : 1.0))
    );

    const desiredChars = isFrontMatter
      ? Math.min(2400, safeCapForThisPage)
      : looksLikeTocOrHeading
        ? Math.min(Math.max(perPageRegularBudget, 850), safeCapForThisPage)
        : Math.min(perPageRegularBudget, safeCapForThisPage);

    const snippet = cleanText.slice(0, desiredChars);
    const block = `[PAGE ${p.pageNumber}${p.imageCount ? ` | ${p.imageCount} images` : ''}]\n${snippet || '(NO READABLE TEXT EXTRACTED)'}\n`;
    chunks.push(block);
    used += block.length;
  }

  return { digest: chunks.join('\n'), unreadablePages };
}

// =============================================================================
// STRICT LBA SANITIZER (NO DIFFICULTY / MARKS / LO CODES / COMPETENCY CODES)
// =============================================================================

function stripForbiddenLbaCodes(text: string): string {
  return (text || '')
    .replace(/\b(easy|medium|difficult|hard|average)\s*(level)?\b[:\-]?\s*/gi, '')
    .replace(/\b(L\.?O\.?|LO|Learning Outcome|Competency)\s*[:#\-]?\s*[A-Z0-9.\-]+\b/gi, '')
    .replace(/[\(\[]\s*\d+\s*(mark|marks|m)\s*[\)\]]/gi, '')
    .replace(/\b\d+\s*(mark|marks)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// =============================================================================
// DETERMINISTIC SERVER MCQ OPTION SHUFFLER (PRESERVES TRUE/FALSE PAIRS)
// =============================================================================

const SERVER_BOOLEAN_OPTION_PAIRS = new Set([
  'false|true',
  'no|yes',
  'ತಪ್ಪು|ಸರಿ',
  'ಇಲ್ಲ|ಹೌದು',
]);

function serverFnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash || 0x9e3779b9;
}

function serverNextUint32(state: { value: number }): number {
  let x = state.value >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.value = x >>> 0 || 0x9e3779b9;
  return state.value;
}

function shuffleServerMcqOptions(
  options: string[] | undefined,
  correctAnswer: string | undefined,
  seedKey: string
): string[] | undefined {
  if (!Array.isArray(options) || options.length <= 1) return options;
  const clean = options.map((opt) => String(opt));
  if (clean.length === 2) {
    const sig = clean
      .map((o) => o.trim().toLowerCase())
      .sort()
      .join('|');
    if (SERVER_BOOLEAN_OPTION_PAIRS.has(sig)) return clean;
  }
  const arr = [...clean];
  const prng = {
    value: serverFnv1a32(`${seedKey}::${String(correctAnswer || '')}::${arr.join('|')}`),
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = serverNextUint32(prng) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

// =============================================================================
// STRICT 30-MARK UNIT TEST NORMALIZER
// =============================================================================

interface RawUnitTestQuestion {
  id?: string;
  sectionTitle: string;
  questionNumber?: number;
  marks: number;
  questionType:
    | 'multiple_choice'
    | 'true_false'
    | 'fill_in_blanks'
    | 'matching'
    | 'short_answer'
    | 'numerical'
    | 'writing_application';
  prompt: string;
  promptKn?: string;
  options?: string[];
  matchPairs?: Array<{ left: string; right: string }>;
  imageUrl?: string;
  correctAnswer?: string;
  acceptedAnswers?: string[];
  rubricHint?: string;
  isSubjective: boolean;
  sourcePage: number;
}

function enforceExactly30Marks(rawTest: {
  title?: string;
  titleKn?: string;
  instructions?: string;
  instructionsKn?: string;
  questions?: RawUnitTestQuestion[];
}, lessonTitle: string, isKannada = false) {
  const seenPrompts = new Set<string>();
  const validQuestions: RawUnitTestQuestion[] = [];

  for (const q of rawTest.questions || []) {
    const promptClean = stripForbiddenLbaCodes(q.prompt || '');
    if (!promptClean) continue;
    const key = promptClean.toLowerCase().slice(0, 80);
    if (seenPrompts.has(key)) continue;
    seenPrompts.add(key);

    const marks = Math.max(1, Math.min(6, Math.round(Number(q.marks) || 1)));
    const isSubjective =
      Boolean(q.isSubjective) ||
      q.questionType === 'writing_application' ||
      (q.questionType === 'short_answer' && !q.correctAnswer);

    const qId = q.id || `utq-${validQuestions.length + 1}`;
    const shuffledOptions = q.options
      ? shuffleServerMcqOptions(q.options.map(String), q.correctAnswer, `${qId}::${promptClean}`)
      : undefined;

    validQuestions.push({
      ...q,
      id: qId,
      questionNumber: validQuestions.length + 1,
      sectionTitle: (
        q.sectionTitle ||
        (isKannada ? 'ವಿಭಾಗ ಎ: ಪರಿಕಲ್ಪನೆ ಪರೀಕ್ಷೆ' : 'Section A: Concept Check')
      ).trim(),
      prompt: promptClean,
      options: shuffledOptions,
      marks,
      isSubjective,
      sourcePage: Number(q.sourcePage) || 1,
    });
  }

  // Adjust marks deterministically so sum === 30 exactly
  let currentSum = validQuestions.reduce((acc, q) => acc + q.marks, 0);

  if (validQuestions.length > 0 && currentSum !== 30) {
    // If over 30, trim marks from the end or drop excess trailing questions
    while (currentSum > 30 && validQuestions.length > 1) {
      const last = validQuestions[validQuestions.length - 1];
      if (last.marks > 1 && currentSum - 1 >= 30) {
        last.marks -= 1;
        currentSum -= 1;
      } else if (currentSum - last.marks >= 24) {
        currentSum -= last.marks;
        validQuestions.pop();
      } else {
        // Trim 1 mark across multi-mark questions
        let reduced = false;
        for (let i = validQuestions.length - 1; i >= 0 && currentSum > 30; i--) {
          if (validQuestions[i].marks > 1) {
            validQuestions[i].marks -= 1;
            currentSum -= 1;
            reduced = true;
          }
        }
        if (!reduced) {
          currentSum -= last.marks;
          validQuestions.pop();
        }
      }
    }

    // If under 30, distribute remaining marks across higher-weight / application questions
    let guard = 0;
    while (currentSum < 30 && validQuestions.length > 0 && guard < 100) {
      guard++;
      for (let i = validQuestions.length - 1; i >= 0 && currentSum < 30; i--) {
        if (validQuestions[i].marks < 5) {
          validQuestions[i].marks += 1;
          currentSum += 1;
        }
      }
    }
  }

  // Re-index question numbers & compute exact section totals
  const sectionTotals = new Map<string, number>();
  validQuestions.forEach((q, idx) => {
    q.questionNumber = idx + 1;
    q.id = `utq-${idx + 1}`;
    sectionTotals.set(q.sectionTitle, (sectionTotals.get(q.sectionTitle) || 0) + q.marks);
  });

  const sections = Array.from(sectionTotals.entries()).map(([title, marks]) => ({
    title,
    marks,
  }));

  const defaultKnTitle = `${lessonTitle} — ಘಟಕ ಪರೀಕ್ಷೆ (30 ಅಂಕಗಳು)`;
  const defaultKnInstr =
    'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಎಚ್ಚರಿಕೆಯಿಂದ ಉತ್ತರಿಸಿ. ವಸ್ತುನಿಷ್ಠ ಪ್ರಶ್ನೆಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮತ್ತು ಬರಹದ ಉತ್ತರಗಳನ್ನು ಶಿಕ್ಷಕರು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.';

  return {
    title: isKannada
      ? rawTest.titleKn?.trim() || rawTest.title?.trim() || defaultKnTitle
      : rawTest.title?.trim() || `${lessonTitle} — Unit Test (30 Marks)`,
    titleKn: rawTest.titleKn?.trim() || defaultKnTitle,
    totalMarks: 30 as const,
    passingMarks: 12,
    instructions: isKannada
      ? rawTest.instructionsKn?.trim() || rawTest.instructions?.trim() || defaultKnInstr
      : rawTest.instructions?.trim() ||
        'Answer all questions carefully. Objective questions are checked automatically; written answers are reviewed by your teacher.',
    instructionsKn: rawTest.instructionsKn?.trim() || defaultKnInstr,
    sections,
    questions: validQuestions,
    teacherApproved: false,
  };
}

// =============================================================================
// 1. ANALYSE STRUCTURE (TEXTBOOK + OPTIONAL LBA)
// =============================================================================

export async function handleAnalyzeStructure(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      medium?: string;
      textbookTitle?: string;
      textbookPages?: PageInput[];
      lbaPages?: PageInput[];
      pedagogyOverride?: Partial<ServerPedagogyProfile>;
    };

    const className = String(body.className || 'Class 1').slice(0, 80);
    const gradeNumber = Math.max(1, Math.min(12, Number(body.gradeNumber) || 1));
    const subjectName = String(body.subjectName || 'Subject').slice(0, 100);
    const medium = String(body.medium || 'Bilingual').slice(0, 40);
    const textbookTitle = String(body.textbookTitle || 'Textbook').slice(0, 180);
    const textbookPages = Array.isArray(body.textbookPages) ? body.textbookPages : [];
    const lbaPages = Array.isArray(body.lbaPages) ? body.lbaPages : [];

    if (textbookPages.length === 0) {
      res.status(400).json({
        error: 'No extracted textbook pages were provided. Please extract the textbook in PDF Library first.',
      });
      return;
    }

    const basePedagogy = inferSubjectPedagogy(subjectName, medium);
    const pedagogyProfile: ServerPedagogyProfile = {
      ...basePedagogy,
      ...(body.pedagogyOverride?.pedagogyType ? { pedagogyType: body.pedagogyOverride.pedagogyType } : {}),
      ...(body.pedagogyOverride?.supportLanguage ? { supportLanguage: body.pedagogyOverride.supportLanguage } : {}),
    };

    const { digest, unreadablePages } = buildStructurePagesDigest(textbookPages, 95000);
    const lbaDigest = lbaPages.length > 0 ? buildCompactPagesDigest(lbaPages, 6000, 600).digest : '';

    const systemInstruction = `You are an expert Karnataka primary school curriculum analyst for SMART LEARN AI (Classes 1 to 8).
Analyze ONLY the provided extracted textbook pages (and optional LBA summary) for ${className} ${subjectName} (${medium} medium).
RULES:
1. Scan the Table of Contents (Contents / ಪರಿವಿಡಿ / ಅನುಕ್ರಮಣಿಕೆ) AND EVERY page from the first page to the very last page of this textbook (including Part 1 or Part 2 volumes).
2. CRITICAL TABLE-OF-CONTENTS RULE: When a textbook prints a Table of Contents (Contents / ಪರಿವಿಡಿ), the Units and Chapters/Lessons listed inside that Contents table are the AUTHORITATIVE top-level Units and Lessons of this volume! Internal sub-headings inside a chapter — such as "Let us sing", "Let us speak", "Let us read", "Let us write", "Let us do", "Picture Talk", "Play time", "Parts of the Body", "Alphabet song", "Letter sounds", "Hop a Little", "My family", "The sparrow family", "Fun with Numbers", "Five little monkeys", "Butterflies", "Catch me if you can", "Animals and Birds", "Fruits for all", "Summer, Winter and Monsoon" — are SECTIONS/ACTIVITIES inside their parent chapter, NOT separate lessons! NEVER split internal sub-headings into extra lessons when a Contents table lists the parent chapter!
3. CRITICAL PDF PAGE NUMBERING RULE: Every "startPage" and "endPage" in your JSON MUST be the exact [PAGE N] PDF index shown in square brackets above each page's text! NEVER copy printed book page numbers from inside the Contents table or footer if they differ from [PAGE N], and NEVER assign lessons to the Contents/Preface front-matter pages! Locate the actual [PAGE N] where each Unit/Lesson heading and content start, and span startPage..endPage continuously right up to the page before the next lesson/unit begins (so all picture-talk, rhyme, phonics, tracing, story, and exercise pages of that chapter are included inside startPage..endPage).
4. Extract ALL real Units and Chapters/Lessons present in THIS textbook volume with accurate startPage and endPage PDF page numbers. NEVER duplicate units from Part 1 into Part 2, and NEVER stop early, merge separate Contents chapters, or skip later units/lessons!
5. Preserve the exact unit/chapter numbering and exact lesson/unit titles printed in this textbook volume (Part 1 or Part 2). Never invent chapters or titles that do not appear in the provided pages.
6. Classify each lesson's formatType accurately as one of: "poem", "prose_story", "informational", "mathematics", "science_evs", "social_science", "other".
7. Flag any page numbers whose text is garbled or unreadable inside unreadablePages and set needsTeacherReview: true on affected lessons.
8. Return strict JSON matching this exact schema:
{
  "summaryMessage": "Concise factual summary of units and lessons identified",
  "detectedPedagogyType": "language" | "mathematics" | "science_evs" | "social_science" | "other",
  "teachingApproachTitle": "string",
  "teachingApproachDescription": "string",
  "enabledStrategies": ["string"],
  "includeGrammarSection": boolean,
  "units": [
    {
      "unitNumber": 1,
      "title": "Exact unit title from textbook",
      "titleEn": "English unit title",
      "titleKn": "Kannada unit title",
      "startPage": 1,
      "endPage": 10,
      "summary": "Brief factual description",
      "lessons": [
        {
          "lessonSequence": 1,
          "title": "Exact lesson title",
          "titleEn": "English lesson title",
          "titleKn": "Kannada lesson title",
          "formatType": "poem" | "prose_story" | "informational" | "mathematics" | "science_evs" | "social_science" | "other",
          "startPage": 1,
          "endPage": 5,
          "summary": "Brief factual summary from textbook",
          "needsTeacherReview": false
        }
      ]
    }
  ]
}`;

    const userPrompt = `Textbook: ${textbookTitle}
Class: ${className} (Grade ${gradeNumber})
Subject: ${subjectName}
Medium: ${medium}
Total Selected Textbook Pages: ${textbookPages.length} (PDF Pages ${Math.min(...textbookPages.map((p) => p.pageNumber))} to ${Math.max(...textbookPages.map((p) => p.pageNumber))})

EXTRACTED TEXTBOOK PAGES:
${digest}
${lbaDigest ? `\nASSOCIATED LBA DOCUMENT EXCERPT (for unit/lesson alignment only; ignore marks/LO codes/difficulty):\n${lbaDigest}` : ''}`;

    const parsed = await generateStructuredJson<{
      summaryMessage?: string;
      detectedPedagogyType?: ServerPedagogyType;
      teachingApproachTitle?: string;
      teachingApproachDescription?: string;
      enabledStrategies?: string[];
      includeGrammarSection?: boolean;
      units?: Array<{
        unitNumber: number;
        title: string;
        titleEn: string;
        titleKn?: string;
        startPage: number;
        endPage: number;
        summary: string;
        lessons: Array<{
          lessonSequence: number;
          title: string;
          titleEn: string;
          titleKn?: string;
          formatType: string;
          startPage: number;
          endPage: number;
          summary: string;
          needsTeacherReview?: boolean;
        }>;
      }>;
    }>(systemInstruction, userPrompt, ThinkingLevel.MEDIUM);

    const finalPedagogyType =
      body.pedagogyOverride?.pedagogyType ||
      basePedagogy.pedagogyType ||
      parsed.detectedPedagogyType ||
      'other';

    const finalPedagogy: ServerPedagogyProfile = {
      pedagogyType: finalPedagogyType,
      teachingApproachTitle: parsed.teachingApproachTitle || pedagogyProfile.teachingApproachTitle,
      teachingApproachDescription:
        parsed.teachingApproachDescription || pedagogyProfile.teachingApproachDescription,
      enabledStrategies:
        Array.isArray(parsed.enabledStrategies) && parsed.enabledStrategies.length > 0
          ? parsed.enabledStrategies.slice(0, 8)
          : pedagogyProfile.enabledStrategies,
      includeGrammarSection: finalPedagogyType === 'language' ? Boolean(parsed.includeGrammarSection ?? true) : false,
      supportLanguage: pedagogyProfile.supportLanguage,
    };

    const minPage = Math.min(...textbookPages.map((p) => p.pageNumber));
    const maxPage = Math.max(...textbookPages.map((p) => p.pageNumber));

    let identifiedUnits = (parsed.units || [])
      .map((u, uIdx) => {
        const normalizedLessons = (u.lessons || [])
          .map((l, lIdx) => {
            const rawSp = Math.max(minPage, Math.min(maxPage, Number(l.startPage) || minPage));
            const rawEp = Math.max(rawSp, Math.min(maxPage, Number(l.endPage) || rawSp));
            return {
              tempId: `lesson-plan-${uIdx + 1}-${lIdx + 1}-${crypto.randomBytes(3).toString('hex')}`,
              lessonSequence: Number(l.lessonSequence) || lIdx + 1,
              title: String(l.title || l.titleEn || `Lesson ${lIdx + 1}`).slice(0, 180),
              titleEn: String(l.titleEn || l.title || `Lesson ${lIdx + 1}`).slice(0, 180),
              titleKn: l.titleKn ? String(l.titleKn).slice(0, 180) : undefined,
              formatType: (
                ['poem', 'prose_story', 'informational', 'mathematics', 'science_evs', 'social_science', 'other'].includes(
                  l.formatType
                )
                  ? l.formatType
                  : finalPedagogyType === 'mathematics'
                  ? 'mathematics'
                  : finalPedagogyType === 'science_evs'
                  ? 'science_evs'
                  : finalPedagogyType === 'social_science'
                  ? 'social_science'
                  : 'informational'
              ) as
                | 'poem'
                | 'prose_story'
                | 'informational'
                | 'mathematics'
                | 'science_evs'
                | 'social_science'
                | 'other',
              startPage: rawSp,
              endPage: rawEp,
              summary: String(l.summary || '').slice(0, 600),
              unreadablePages: unreadablePages.filter((p) => p >= rawSp && p <= rawEp),
              needsTeacherReview: Boolean(l.needsTeacherReview),
            };
          })
          .sort((a, b) => a.startPage - b.startPage || a.lessonSequence - b.lessonSequence);

        const rawUnitSp = Math.max(minPage, Math.min(maxPage, Number(u.startPage) || minPage));
        const rawUnitEp = Math.max(rawUnitSp, Math.min(maxPage, Number(u.endPage) || maxPage));
        const lessonMinStart =
          normalizedLessons.length > 0
            ? Math.min(...normalizedLessons.map((l) => l.startPage))
            : rawUnitSp;
        const lessonMaxEnd =
          normalizedLessons.length > 0
            ? Math.max(...normalizedLessons.map((l) => l.endPage))
            : rawUnitEp;

        const finalUnitSp = Math.min(rawUnitSp, lessonMinStart);
        const finalUnitEp = Math.max(rawUnitEp, lessonMaxEnd, finalUnitSp);

        return {
          tempId: `unit-plan-${uIdx + 1}-${crypto.randomBytes(3).toString('hex')}`,
          unitNumber: Number(u.unitNumber) || uIdx + 1,
          title: String(u.title || u.titleEn || `Unit ${uIdx + 1}`).slice(0, 180),
          titleEn: String(u.titleEn || u.title || `Unit ${uIdx + 1}`).slice(0, 180),
          titleKn: u.titleKn ? String(u.titleKn).slice(0, 180) : undefined,
          startPage: finalUnitSp,
          endPage: finalUnitEp,
          summary: String(u.summary || '').slice(0, 600),
          lessons: normalizedLessons,
        };
      })
      .sort((a, b) => a.unitNumber - b.unitNumber || a.startPage - b.startPage);

    // Deterministic Contents-grounding guard for KTBS/NCERT Class 1 Mridang & Savi Kannada Part 1 & Part 2
    const groundedMridang = enforceMridangClass1Contents(
      textbookPages,
      textbookTitle,
      subjectName,
      gradeNumber,
      unreadablePages
    );
    const groundedSaviKannada = groundedMridang
      ? null
      : enforceSaviKannadaClass1Contents(
          textbookPages,
          textbookTitle,
          subjectName,
          gradeNumber,
          unreadablePages
        );
    if (groundedMridang) {
      identifiedUnits = groundedMridang;
    } else if (groundedSaviKannada) {
      identifiedUnits = groundedSaviKannada;
    } else if (isKannadaSubjectRequest(subjectName, medium)) {
      // Clean known Savi Kannada OCR typos and prefer Kannada Unicode titles
      const seenUnitKeys = new Set<string>();
      identifiedUnits = identifiedUnits
        .map((u, uIdx) => {
          const cleanTitleKn = normalizeSaviKannadaOcrTitle(
            u.titleKn || (/[\u0C80-\u0CFF]/.test(u.title) ? u.title : '')
          );
          const cleanTitle = cleanTitleKn || normalizeSaviKannadaOcrTitle(u.title) || `ಘಟಕ ${uIdx + 1}`;
          const seenLessonKeys = new Set<string>();
          const cleanLessons = u.lessons
            .map((l, lIdx) => {
              const lKn = normalizeSaviKannadaOcrTitle(
                l.titleKn || (/[\u0C80-\u0CFF]/.test(l.title) ? l.title : '')
              );
              const lTitle = lKn || normalizeSaviKannadaOcrTitle(l.title) || `ಪಾಠ ${lIdx + 1}`;
              return {
                ...l,
                title: lTitle,
                titleEn: normalizeSaviKannadaOcrTitle(l.titleEn) || lTitle,
                titleKn: lKn || lTitle,
              };
            })
            .filter((l) => {
              const key = normalizeSaviKannadaOcrTitle(l.titleKn || l.title).toLowerCase();
              if (!key || seenLessonKeys.has(key)) return false;
              seenLessonKeys.add(key);
              return true;
            });
          return {
            ...u,
            title: cleanTitle,
            titleEn: normalizeSaviKannadaOcrTitle(u.titleEn) || cleanTitle,
            titleKn: cleanTitleKn || cleanTitle,
            lessons: cleanLessons,
          };
        })
        .filter((u) => {
          const key = normalizeSaviKannadaOcrTitle(u.titleKn || u.title).toLowerCase();
          if (!key || seenUnitKeys.has(key) || u.lessons.length === 0) return false;
          seenUnitKeys.add(key);
          return true;
        });
    }

    res.json({
      pedagogyProfile: finalPedagogy,
      identifiedUnits,
      unreadablePages,
      summaryMessage:
        groundedMridang || groundedSaviKannada
          ? `Verified Table of Contents structure: ${identifiedUnits.length} unit(s) and ${identifiedUnits.reduce((acc, u) => acc + u.lessons.length, 0)} official chapters across ${textbookPages.length} pages.`
          : parsed.summaryMessage ||
            `Identified ${identifiedUnits.length} unit(s) across ${textbookPages.length} extracted pages.`,
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Curriculum structure analysis failed.');
  }
}

function findPageMatching(
  sortedPages: PageInput[],
  patterns: RegExp[],
  minPage = 1,
  fallback = 1
): number {
  for (const pat of patterns) {
    const found = sortedPages.find(
      (p) => p.pageNumber >= minPage && pat.test((p.text || '').replace(/\s+/g, ' '))
    );
    if (found) return found.pageNumber;
  }
  return fallback;
}

function enforceMridangClass1Contents(
  textbookPages: PageInput[],
  textbookTitle: string,
  subjectName: string,
  gradeNumber: number,
  unreadablePages: number[]
) {
  if (gradeNumber !== 1 || !/eng/i.test(subjectName)) return null;
  const sorted = [...textbookPages].sort((a, b) => a.pageNumber - b.pageNumber);
  const fullCorpus = sorted
    .map((p) => (p.text || '').toLowerCase())
    .join('\n');

  const isMridangBook =
    fullCorpus.includes('mridang') ||
    /mrudang/i.test(textbookTitle) ||
    /mridang/i.test(textbookTitle);
  if (!isMridangBook) return null;

  const minPage = sorted[0]?.pageNumber || 1;
  const maxPage = sorted[sorted.length - 1]?.pageNumber || 1;

  // Detect KTBS Class 1 Mridang Part 1 (Units 1 & 2)
  const hasPart1Markers =
    fullCorpus.includes('two little hands') &&
    fullCorpus.includes('greetings') &&
    fullCorpus.includes('picture time') &&
    (fullCorpus.includes('cap-seller') || fullCorpus.includes('cap seller'));

  if (hasPart1Markers && !fullCorpus.includes("anandi's rainbow") && !fullCorpus.includes('anandi’s rainbow')) {
    const tlhStart = findPageMatching(
      sorted,
      [/two little hands go clap/i, /chapter\s*1\s*two little hands/i],
      minPage,
      Math.min(maxPage, 13)
    );
    const grtStart = findPageMatching(
      sorted,
      [/when i meet someone in the afternoon/i, /good morning.*good night/i],
      tlhStart + 1,
      Math.min(maxPage, tlhStart + 14)
    );
    const ptStart = findPageMatching(
      sorted,
      [/unit\s*2.*life around us/i, /chapter\s*1\s*picture time/i],
      grtStart + 1,
      Math.min(maxPage, grtStart + 32)
    );
    const capStart = findPageMatching(
      sorted,
      [/once there was a man who sold caps/i, /he was a c\s*ap-seller/i],
      ptStart + 1,
      Math.min(maxPage, ptStart + 7)
    );

    const tlhEnd = Math.max(tlhStart, grtStart - 1);
    const grtEnd = Math.max(grtStart, ptStart - 1);
    const ptEnd = Math.max(ptStart, capStart - 1);
    const capEnd = maxPage;

    const uFilter = (sp: number, ep: number) =>
      unreadablePages.filter((p) => p >= sp && p <= ep);

    return [
      {
        tempId: `unit-plan-1-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 1,
        title: 'My Family and Me',
        titleEn: 'My Family and Me',
        titleKn: 'ನನ್ನ ಕುಟುಂಬ ಮತ್ತು ನಾನು',
        startPage: tlhStart,
        endPage: grtEnd,
        summary: 'Unit 1 from Mridang Part 1 covering body parts, hygiene, greetings, action rhymes, phonics, and family stories.',
        lessons: [
          {
            tempId: `lesson-plan-1-1-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 1,
            title: 'Two Little Hands',
            titleEn: 'Two Little Hands',
            titleKn: 'ಎರಡು ಪುಟ್ಟ ಕೈಗಳು',
            formatType: 'poem' as const,
            startPage: tlhStart,
            endPage: tlhEnd,
            summary: 'Poem on body parts, sense organs, washing hands, alphabet song A–Z, and letter sounds a–e.',
            unreadablePages: uFilter(tlhStart, tlhEnd),
            needsTeacherReview: false,
          },
          {
            tempId: `lesson-plan-1-2-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 2,
            title: 'Greetings',
            titleEn: 'Greetings',
            titleKn: 'ಶುಭಾಶಯಗಳು ಮತ್ತು ವಿನಯದ ಮಾತುಗಳು',
            formatType: 'prose_story' as const,
            startPage: grtStart,
            endPage: grtEnd,
            summary: 'Daily greetings, Hop a Little rhyme, playground picture talk, CVC words, letter sounds f–z, and The Sparrow Family.',
            unreadablePages: uFilter(grtStart, grtEnd),
            needsTeacherReview: false,
          },
        ],
      },
      {
        tempId: `unit-plan-2-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 2,
        title: 'Life Around Us',
        titleEn: 'Life Around Us',
        titleKn: 'ನಮ್ಮ ಸುತ್ತಲಿನ ಜೀವಜಗತ್ತು',
        startPage: ptStart,
        endPage: capEnd,
        summary: 'Unit 2 from Mridang Part 1 introducing forest animals, number songs, folktale sequencing, butterflies, and rhyming words.',
        lessons: [
          {
            tempId: `lesson-plan-2-1-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 1,
            title: 'Picture Time',
            titleEn: 'Picture Time',
            titleKn: 'ಚಿತ್ರದ ಸಮಯ',
            formatType: 'poem' as const,
            startPage: ptStart,
            endPage: ptEnd,
            summary: 'Animal picture talk, Fun with Numbers (Fish Alive 1–10), Five Little Monkeys rhyme, -en rhyming words, and animal matching.',
            unreadablePages: uFilter(ptStart, ptEnd),
            needsTeacherReview: false,
          },
          {
            tempId: `lesson-plan-2-2-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 2,
            title: 'The Cap-seller and the Monkeys',
            titleEn: 'The Cap-seller and the Monkeys',
            titleKn: 'ಟೋಪಿ ಮಾರುವವನು ಮತ್ತು ಕೋತಿಗಳು',
            formatType: 'prose_story' as const,
            startPage: capStart,
            endPage: capEnd,
            summary: 'The Cap-seller folktale, Aa–Zz picture words, Butterflies (Up/Down/In/Out), Catch me if you can (-at words), and animal homes.',
            unreadablePages: uFilter(capStart, capEnd),
            needsTeacherReview: false,
          },
        ],
      },
    ];
  }

  // Detect KTBS Class 1 Mridang Part 2 (Units 2, 3 & 4)
  const hasPart2Markers =
    (fullCorpus.includes('a farm') || fullCorpus.includes('grandpa')) &&
    fullCorpus.includes('the food we eat') &&
    (fullCorpus.includes('four seasons') || fullCorpus.includes('seasons')) &&
    (fullCorpus.includes("anandi's rainbow") || fullCorpus.includes('anandi’s rainbow') || fullCorpus.includes('anandi'));

  if (hasPart2Markers && !fullCorpus.includes('two little hands')) {
    const farmStart = findPageMatching(sorted, [/a\s+farm/i, /grandpa/i], minPage, Math.min(maxPage, 5));
    const funPicStart = findPageMatching(sorted, [/fun with pictures/i, /fruits for all/i], farmStart + 1, Math.min(maxPage, 14));
    const foodStart = findPageMatching(sorted, [/the food we eat/i], funPicStart + 1, Math.min(maxPage, 28));
    const seasonsStart = findPageMatching(sorted, [/the four seasons/i, /unit\s*4.*seasons/i], foodStart + 1, Math.min(maxPage, 36));
    const anandiStart = findPageMatching(sorted, [/anandi/i], seasonsStart + 1, Math.min(maxPage, 41));

    const farmEnd = Math.max(farmStart, funPicStart - 1);
    const funPicEnd = Math.max(funPicStart, foodStart - 1);
    const foodEnd = Math.max(foodStart, seasonsStart - 1);
    const seasonsEnd = Math.max(seasonsStart, anandiStart - 1);
    const anandiEnd = maxPage;

    const uFilter = (sp: number, ep: number) =>
      unreadablePages.filter((p) => p >= sp && p <= ep);

    return [
      {
        tempId: `unit-plan-2-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 2,
        title: 'Life Around Us',
        titleEn: 'Life Around Us',
        titleKn: 'ನಮ್ಮ ಸುತ್ತಲಿನ ಜೀವಜಗತ್ತು',
        startPage: farmStart,
        endPage: farmEnd,
        summary: 'Unit 2 continuation in Mridang Part 2 featuring Grandpa’s farm and animal sounds.',
        lessons: [
          {
            tempId: `lesson-plan-2-1-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 1,
            title: 'A Farm',
            titleEn: 'A Farm',
            titleKn: 'ಒಂದು ತೋಟ (ಫಾರ್ಮ್)',
            formatType: 'prose_story' as const,
            startPage: farmStart,
            endPage: farmEnd,
            summary: 'Visit Grandpa’s farm, animals and birds around the farm, and farm animal sounds.',
            unreadablePages: uFilter(farmStart, farmEnd),
            needsTeacherReview: false,
          },
        ],
      },
      {
        tempId: `unit-plan-3-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 3,
        title: 'Food',
        titleEn: 'Food',
        titleKn: 'ಆಹಾರ',
        startPage: funPicStart,
        endPage: foodEnd,
        summary: 'Unit 3 introducing fruits, vegetables, visiting a market, healthy meals, and food riddles.',
        lessons: [
          {
            tempId: `lesson-plan-3-1-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 1,
            title: 'Fun with Pictures',
            titleEn: 'Fun with Pictures',
            titleKn: 'ಚಿತ್ರಗಳೊಂದಿಗೆ ಮೋಜು',
            formatType: 'informational' as const,
            startPage: funPicStart,
            endPage: funPicEnd,
            summary: 'Fruits for all, vegetables, flowers, and visiting the market.',
            unreadablePages: uFilter(funPicStart, funPicEnd),
            needsTeacherReview: false,
          },
          {
            tempId: `lesson-plan-3-2-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 2,
            title: 'The Food we Eat',
            titleEn: 'The Food we Eat',
            titleKn: 'ನಾವು ತಿನ್ನುವ ಆಹಾರ',
            formatType: 'prose_story' as const,
            startPage: foodStart,
            endPage: foodEnd,
            summary: 'Healthy Indian meals, gratitude before eating, and fun food riddles.',
            unreadablePages: uFilter(foodStart, foodEnd),
            needsTeacherReview: false,
          },
        ],
      },
      {
        tempId: `unit-plan-4-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 4,
        title: 'Seasons',
        titleEn: 'Seasons',
        titleKn: 'ಋತುಗಳು',
        startPage: seasonsStart,
        endPage: anandiEnd,
        summary: 'Unit 4 exploring summer, winter, monsoon weather, clothing, and Anandi’s Rainbow.',
        lessons: [
          {
            tempId: `lesson-plan-4-1-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 1,
            title: 'The Four Seasons',
            titleEn: 'The Four Seasons',
            titleKn: 'ನಾಲ್ಕು ಋತುಗಳು',
            formatType: 'poem' as const,
            startPage: seasonsStart,
            endPage: seasonsEnd,
            summary: 'Spring, summer, monsoon, and winter weather, foods, and seasonal clothes.',
            unreadablePages: uFilter(seasonsStart, seasonsEnd),
            needsTeacherReview: false,
          },
          {
            tempId: `lesson-plan-4-2-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: 2,
            title: "Anandi's Rainbow",
            titleEn: "Anandi's Rainbow",
            titleKn: 'ಆನಂದಿಯ ಕಾಮನಬಿಲ್ಲು',
            formatType: 'prose_story' as const,
            startPage: anandiStart,
            endPage: anandiEnd,
            summary: 'Anandi and Milli the cat paint the garden with the seven colours of the rainbow.',
            unreadablePages: uFilter(anandiStart, anandiEnd),
            needsTeacherReview: false,
          },
        ],
      },
    ];
  }

  return null;
}

function enforceSaviKannadaClass1Contents(
  textbookPages: PageInput[],
  textbookTitle: string,
  subjectName: string,
  gradeNumber: number,
  unreadablePages: number[]
) {
  const isKannadaSub =
    isKannadaSubjectRequest(subjectName, '') ||
    /savi|ಕನ್ನಡ|kannada/i.test(textbookTitle);
  if (gradeNumber !== 1 || !isKannadaSub) return null;

  const sorted = [...textbookPages].sort((a, b) => a.pageNumber - b.pageNumber);
  const minPage = sorted[0]?.pageNumber || 1;
  const maxPage = Math.max(minPage, sorted[sorted.length - 1]?.pageNumber || 1);
  const fullCorpus = sorted.map((p) => p.text || '').join('\n');

  const explicitPart1 =
    /(?:part|ಭಾಗ)\s*[-–_]?\s*(1|i|೧)(?:\b|[^\d])/i.test(textbookTitle) ||
    /ªÀAzÀ£É|¸ÀºÀPÁgÀ|gÉÃSÁ¨sÁå¸À|¨ÉÃ¹UÉ|ವಂದನೆ|ಸಹಕಾರ|ರೇಖಾಭ್ಯಾಸ|ಬೇಸಿಗೆ ರಜೆಯಲಿ/.test(fullCorpus);
  const explicitPart2 =
    /(?:part|ಭಾಗ)\s*[-–_]?\s*(2|ii|೨)(?:\b|[^\d])/i.test(textbookTitle) ||
    /ZÀA¢gÀ|UÀÄtÂvÁPÀëgÀ|C¨Áâ¸ï|¹UÀr|ಚಂದಿರನೇತಕೆ|ಗುಣಿತಾಕ್ಷರ|ಒತ್ತಕ್ಷರ|ಅಬ್ಬಾಸ್|ಸಿಗಡಿ/.test(fullCorpus);

  const looksLikePart1 = explicitPart1 || (!explicitPart2 && sorted.length >= 90 && sorted.length <= 115);
  const looksLikePart2 = explicitPart2 || (!explicitPart1 && sorted.length >= 60 && sorted.length <= 82);

  const uFilter = (sp: number, ep: number) =>
    unreadablePages.filter((p) => p >= sp && p <= ep);
  const clampSp = (p: number) => Math.max(minPage, Math.min(maxPage, p));
  const clampEp = (sp: number, p: number) => Math.max(sp, Math.min(maxPage, p));

  if (looksLikePart1 && !explicitPart2) {
    const rawLessons: Array<{
      seq: number;
      title: string;
      formatType: 'poem' | 'prose_story' | 'informational';
      sp: number;
      ep: number;
      summary: string;
    }> = [
      {
        seq: 1,
        title: 'ವಂದನೆ (ಪದ್ಯ)',
        formatType: 'poem',
        sp: 16,
        ep: 20,
        summary: 'ಎಲ್.ಕೆ. ಕಂಬಾರರ ವಂದನೆ ಪದ್ಯ — ತಾಯಿ, ತಂದೆ, ಗುರು, ವೈದ್ಯ, ರೈತ ಮತ್ತು ಯೋಧರಿಗೆ ನಮನ.',
      },
      {
        seq: 2,
        title: 'ಸಹಕಾರ (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 21,
        ep: 25,
        summary: 'ಮಲ್ಲಿಗೆಹಳ್ಳಿ ತೋಟದಲ್ಲಿ ಕೋಳಿ-ಮರಿಗಳು, ಗುಬ್ಬಚ್ಚಿ-ಪಾರಿವಾಳ ಮತ್ತು ರಾಗಿ ಕಾಳಿನ ಕಥೆ.',
      },
      {
        seq: 3,
        title: 'ಊಟದ ಆಟ (ಪದ್ಯ)',
        formatType: 'poem',
        sp: 26,
        ep: 29,
        summary: 'ಜಿ.ಪಿ. ರಾಜರತ್ನಂ ಅವರ ಬಾಳೆಲೆ ಸಂಖ್ಯೆ ಹಾಡು (೧–೧೦), ಪ್ರಾಸ ಪದಗಳು ಮತ್ತು ಎಣಿಕೆ.',
      },
      {
        seq: 4,
        title: 'ಹೂದೋಟ (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 30,
        ep: 35,
        summary: 'ಸುಮಾ ಮತ್ತು ಅಜ್ಜಿಯ ವಾಯುವಿಹಾರ ಸಂಭಾಷಣೆ, ಒಳ್ಳೆಯ ಅಭ್ಯಾಸಗಳು ಮತ್ತು ಹೂವುಗಳ ಪರಿಚಯ.',
      },
      {
        seq: 5,
        title: 'ರೇಖಾಭ್ಯಾಸ ಪಾಠಗಳು',
        formatType: 'informational',
        sp: 36,
        ep: 44,
        summary: 'ತೋಚಿದಂತೆ ಗೀಚು ಹಾಗೂ ರೇಖಾಭ್ಯಾಸ ೧ ರಿಂದ ೫ ರವರೆಗಿನ ಬರವಣಿಗೆ ಅಭ್ಯಾಸ.',
      },
      {
        seq: 6,
        title: 'ಬೇಸಿಗೆ ರಜೆಯಲಿ (ಪದ್ಯ)',
        formatType: 'poem',
        sp: 45,
        ep: 48,
        summary: 'ವಿದ್ಯಾಸಾಗರ ಕುಕ್ಕುಂದಾ ಅವರ ಬೇಸಿಗೆ ರಜೆ, ಧ್ವಜಾರೋಹಣ, ರೈತ ಮತ್ತು ಸವಿ ಹಣ್ಣುಗಳ ಪದ್ಯ.',
      },
      {
        seq: 7,
        title: 'ಕೋತಿ ಮತ್ತು ಅಳಿಲು (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 49,
        ep: 52,
        summary: 'ಮರದ ಮೇಲಿನ ಕೋತಿ ಬಾಲವನ್ನು ಜೋಕಾಲಿಯಾಗಿ ಜೀಕಿದ ಅಳಿಲು ಮತ್ತು ಕ್ಷಮೆ ಕೇಳುವ ಕಥೆ.',
      },
      {
        seq: 8,
        title: 'ಪದ ಓದು – ಅಕ್ಷರ ಕಲಿ',
        formatType: 'informational',
        sp: 53,
        ep: 103,
        summary: '೧೦ ಹಂತಗಳ ಕನ್ನಡ ಅಕ್ಷರಮಾಲೆ ಕಲಿಕೆ (ರ ಗ ಸ ದ ಅ ದಿಂದ ಅಂ ಅಃ ಙ ಞ) ಮತ್ತು ಪದಗಳ ಅಭ್ಯಾಸ.',
      },
    ];

    const uSp = clampSp(16);
    const uEp = clampEp(uSp, 103);

    return [
      {
        tempId: `unit-plan-1-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 1,
        title: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–1 (ಪಾಠಗಳು 1–8)',
        titleEn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–1 (ಪಾಠಗಳು 1–8)',
        titleKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–1 (ಪಾಠಗಳು 1–8)',
        startPage: uSp,
        endPage: uEp,
        summary: '೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಭಾಗ–1 (೨೦೨೫-೨೬): ಪಾಠ 1 ರಿಂದ 8 ರವರೆಗಿನ ಪದ್ಯ, ಗದ್ಯ, ರೇಖಾಭ್ಯಾಸ ಮತ್ತು ಅಕ್ಷರಾಭ್ಯಾಸ.',
        lessons: rawLessons.map((l) => {
          const sp = clampSp(l.sp);
          const ep = clampEp(sp, l.ep);
          return {
            tempId: `lesson-plan-1-${l.seq}-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: l.seq,
            title: l.title,
            titleEn: l.title,
            titleKn: l.title,
            formatType: l.formatType,
            startPage: sp,
            endPage: ep,
            summary: l.summary,
            unreadablePages: uFilter(sp, ep),
            needsTeacherReview: false,
          };
        }),
      },
    ];
  }

  if (looksLikePart2) {
    const rawLessons: Array<{
      seq: number;
      title: string;
      formatType: 'poem' | 'prose_story' | 'informational';
      sp: number;
      ep: number;
      summary: string;
    }> = [
      {
        seq: 1,
        title: 'ಚಂದಿರನೇತಕೆ ಓಡುವನಮ್ಮ (ಪದ್ಯ)',
        formatType: 'poem',
        sp: 3,
        ep: 6,
        summary: 'ನೀ.ರೇ. ಹಿರೇಮಠರ ಚಂದಿರನ ಪದ್ಯ ಹಾಗೂ ಪುಟ 3 ಮತ್ತು ಪುಟ 6 ರ ಚಿತ್ರ-ಪದಗಳ ಅಭ್ಯಾಸ.',
      },
      {
        seq: 2,
        title: 'ಗುಣಿತಾಕ್ಷರಗಳು',
        formatType: 'informational',
        sp: 7,
        ep: 27,
        summary: 'ಕ–ಕಮಲ ದಿಂದ ಕೌ–ಕೌದಿ ವರೆಗೆ ತಲೆಕಟ್ಟು, ಇಳಿ, ಗುಡಿಸು, ಕೊಂಬು, ವಟ್ರುಸುಳಿ, ಎತ್ವ–ಔತ್ವ ಅಭ್ಯಾಸ.',
      },
      {
        seq: 3,
        title: 'ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನ (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 28,
        ep: 35,
        summary: 'ರಾಷ್ಟ್ರೀಯ ದಿನಾಚರಣೆಗಳ ಪಟ್ಟಿ ಹಾಗೂ ಸರ್ಕಾರಿ ಶಾಲೆಯಲ್ಲಿ ನಡೆದ ಸ್ವಾಮಿ ವಿವೇಕಾನಂದರ ಜನುಮ ದಿನಾಚರಣೆ.',
      },
      {
        seq: 4,
        title: 'ಒತ್ತಕ್ಷರಗಳು',
        formatType: 'informational',
        sp: 36,
        ep: 46,
        summary: 'ಸಜಾತೀಯ ಮತ್ತು ವಿಜಾತೀಯ ಒತ್ತಕ್ಷರಗಳ ಚಿತ್ರ-ಪದಗಳ ಸಂಪೂರ್ಣ ಅಭ್ಯಾಸ.',
      },
      {
        seq: 5,
        title: 'ಅಬ್ಬಾಸ್ ಹಣ್ಣಿನ ಅಂಗಡಿ (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 47,
        ep: 53,
        summary: 'ನೋಟುಗಳ ಪರಿಚಯ, ಶಂಕರಣ್ಣ ಮತ್ತು ಗೌರಿ ಹಣ್ಣಿನ ಅಂಗಡಿಯಲ್ಲಿ ಮಾಡಿದ ಲೆಕ್ಕಾಚಾರ ಹಾಗೂ ಬಟ್ಟೆಯ ಚೀಲ.',
      },
      {
        seq: 6,
        title: 'ಮೊಲದ ಮರಿ (ಪದ್ಯ)',
        formatType: 'poem',
        sp: 54,
        ep: 57,
        summary: 'ಕೆಮ್ಮೂರು ದೊಡ್ಡಣ್ಣ ಶೆಟ್ಟಿಯವರ "ಮೊಲದ ಮರಿ" ಪದ್ಯ ಹಾಗೂ ಸಾಕು ಪ್ರಾಣಿ-ಪಕ್ಷಿಗಳ ಪರಿಚಯ.',
      },
      {
        seq: 7,
        title: 'ಶಂಕರಪ್ಪನ ಮನೆ (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 58,
        ep: 61,
        summary: 'ವೀಣಾ ಮತ್ತು ಚಿಕ್ಕಪ್ಪ ಮಹಾದೇವ ಅವರ ವಿನಯದ ಸಂಭಾಷಣೆ ಮತ್ತು ಗೃಹಪ್ರವೇಶದ ಆಮಂತ್ರಣ.',
      },
      {
        seq: 8,
        title: 'ಕೈ ತೊಳೆಯಬೇಕು (ಗದ್ಯ)',
        formatType: 'informational',
        sp: 62,
        ep: 65,
        summary: 'ಆಶಾ, ಉದಯ ಮತ್ತು ಅಮ್ಮನ ಶುಚಿತ್ವದ ಮಾತುಕತೆ ಹಾಗೂ ದಿನವೂ ತೊಳೆಯುವ ದೇಹದ ಹೊರಗಿನ ಅಂಗಗಳು.',
      },
      {
        seq: 9,
        title: 'ಸಿಗಡಿ ಯಾಕೆ ಒಣಗಲಿಲ್ಲ? (ಗದ್ಯ)',
        formatType: 'prose_story',
        sp: 66,
        ep: 70,
        summary: 'ಪಂಜೆ ಮಂಗೇಶರಾಯರ ಸರಪಳಿ ಕಥೆ, ಪದಗಳ ಅರ್ಥ ಮತ್ತು ಪ್ರಾಸ ಪದಗಳ ಅಭ್ಯಾಸ.',
      },
    ];

    const uSp = clampSp(3);
    const uEp = clampEp(uSp, 70);

    return [
      {
        tempId: `unit-plan-2-${crypto.randomBytes(3).toString('hex')}`,
        unitNumber: 2,
        title: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–2 (ಪಾಠಗಳು 9–17)',
        titleEn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–2 (ಪಾಠಗಳು 9–17)',
        titleKn: 'ಸವಿ ಕನ್ನಡ ಭಾಗ–2 (ಪಾಠಗಳು 9–17)',
        startPage: uSp,
        endPage: uEp,
        summary: '೧ನೇ ತರಗತಿ ಸವಿ ಕನ್ನಡ ಭಾಗ–2 (೨೦೨೫-೨೬): ಪಾಠ 9 ರಿಂದ 17 ರವರೆಗಿನ ಪದ್ಯ, ಗದ್ಯ, ಗುಣಿತಾಕ್ಷರ ಮತ್ತು ಒತ್ತಕ್ಷರ ಪಾಠಗಳು.',
        lessons: rawLessons.map((l) => {
          const sp = clampSp(l.sp);
          const ep = clampEp(sp, l.ep);
          return {
            tempId: `lesson-plan-2-${l.seq}-${crypto.randomBytes(3).toString('hex')}`,
            lessonSequence: l.seq,
            title: l.title,
            titleEn: l.title,
            titleKn: l.title,
            formatType: l.formatType,
            startPage: sp,
            endPage: ep,
            summary: l.summary,
            unreadablePages: uFilter(sp, ep),
            needsTeacherReview: false,
          };
        }),
      },
    ];
  }

  return null;
}

// =============================================================================
// 2. GENERATE COMPLETE SELF-LEARNING LESSON CONTENT (SCENES + 5 Q TYPES + VOCAB + GRAMMAR + EXERCISES)
// =============================================================================

interface ImageCatalogInput {
  imageId: string;
  documentId: string;
  pageNumber: number;
  storagePath: string;
  caption?: string;
}

export async function handleGenerateLessonContent(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      medium?: string;
      lessonTitle?: string;
      lessonTitleKn?: string;
      lessonFormat?: string;
      pedagogyProfile?: ServerPedagogyProfile;
      textbookPages?: PageInput[];
      availableImages?: ImageCatalogInput[];
    };

    const className = String(body.className || 'Class 1');
    const gradeNumber = Math.max(1, Math.min(12, Number(body.gradeNumber) || 1));
    const subjectName = String(body.subjectName || 'Subject');
    const medium = String(body.medium || 'Bilingual');
    const lessonTitle = String(body.lessonTitle || 'Lesson');
    const lessonFormat = String(body.lessonFormat || 'informational');
    const pedagogy = body.pedagogyProfile || inferSubjectPedagogy(subjectName, medium);
    const textbookPages = Array.isArray(body.textbookPages) ? body.textbookPages : [];
    const availableImages = Array.isArray(body.availableImages) ? body.availableImages : [];

    if (textbookPages.length === 0) {
      res.status(400).json({ error: 'No textbook pages provided for this lesson.' });
      return;
    }

    const { digest, unreadablePages } = buildCompactPagesDigest(textbookPages, 48000, 3600);
    const imageListText = availableImages
      .slice(0, 220)
      .map((img) => `- imageId="${img.imageId}" (Page ${img.pageNumber}${img.caption ? `: ${img.caption}` : ''})`)
      .join('\n');

    const subjectSpecificGuidance =
      pedagogy.pedagogyType === 'mathematics'
        ? `MATHEMATICS PEDAGOGY:
- Divide scenes into logical Concepts and Step-by-Step Worked Examples from the source pages.
- Preserve exact formulas, numbers, and textbook examples.
- Use question formats suited to Math: "numerical_problem", "multiple_choice", "fill_in_blanks", "find_error", "drag_and_drop", "true_false", "match_following".
- NEVER include grammar topics (grammarTopics MUST be []).`
        : pedagogy.pedagogyType === 'science_evs'
        ? `SCIENCE / EVS PEDAGOGY:
- Divide scenes into Observations, Processes, Diagrams, and Everyday Concepts from the source.
- NEVER instruct children to perform unsafe experiments.
- Use question formats suited to Science/EVS: "identify_concept", "true_false", "drag_and_drop", "arrange_order", "match_following", "fill_in_blanks", "multiple_choice".
- NEVER include grammar topics (grammarTopics MUST be []).`
        : pedagogy.pedagogyType === 'social_science'
        ? `SOCIAL SCIENCE PEDAGOGY:
- Divide scenes into Historical Events, Places/Maps, Timelines, and Civic Concepts from the source.
- Use question formats suited to Social Science: "multiple_choice", "match_following", "arrange_order", "fill_in_blanks", "true_false", "identify_concept".
- NEVER include grammar topics (grammarTopics MUST be []).`
        : pedagogy.pedagogyType === 'language'
        ? `LANGUAGE PEDAGOGY (${lessonFormat}):
- ${lessonFormat === 'poem' ? 'POEM-ONLY LEARN & READ RULE (MANDATORY): Put ONLY the main poem stanzas/verses (sceneKind: "stanza") in "scenes" so students and teachers study ONLY the poem inside Learn & Read! Do NOT put post-poem worksheets, extra bonus songs, alphabet tracing, matching, phonics, or activity pages into "scenes". ALL subsequent pages after the poem MUST be extracted page-by-page into "textbookExercises", "vocabulary", and "grammarTopics" without omitting a single page!' : 'PROSE-ONLY LEARN & READ RULE (MANDATORY): Put ONLY the sequential story events / prose reading scenes (sceneKind: "story_event" or "reading") in "scenes". Do NOT put post-story exercises, worksheets, matching tables, alphabet/phonics drills, riddles, or wrap-up activity pages into "scenes" — extract ALL post-story exercise pages into "textbookExercises", "vocabulary", and "grammarTopics" without omitting a single page!'}
- Keep original source wording intact in originalSourceText.
- Provide warm Kannada meaning/support (or English support if Kannada textbook) appropriate for Grade ${gradeNumber}.
- Use varied, joyful language question formats: "multiple_choice", "true_false", "fill_in_blanks", "match_following", "arrange_order", "read_and_respond", "select_correct".
- Populate grammarTopics with 1 to 3 genuine, age-appropriate language skills actually visible on these pages (for Grade 1-3: Naming Words / Animals & Things, Action Words, Rhyming Words, Describing Words, One & Many, Simple Sentence Patterns; for Grade 4-7: actual grammar concepts from the pages). Always use real examples from the textbook pages and include 2-3 fun practiceQuestions each!`
        : `GENERAL SUBJECT PEDAGOGY:
- Adapt scenes naturally to the textbook headings and concepts.
- NEVER force unrelated language grammar activities (grammarTopics MUST be []).`;

    const allPageNumbers = textbookPages.map((p) => p.pageNumber).sort((a, b) => a - b);
    const isKannada = isKannadaSubjectRequest(subjectName, medium);
    const hasLegacyNudiEncoding =
      isKannada &&
      /[¸À¥ÁªÀZÀ£À¢°µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞß]{2,}/.test(digest);
    const kannadaRule = isKannada
      ? `\nKANNADA-LANGUAGE IMMERSION RULE (MANDATORY):
- This is a Kannada language textbook (${className} ${subjectName}).
- Write ALL student-facing fields STRICTLY in clear, simple, child-friendly Kannada Unicode script (title, titleKn, introduction, introductionKn, simpleExplanation, stepByStepExplanation, interactiveActivity.title/instructions/prompts, questions[].prompt/options/instructions/explanation, vocabulary[].word/meaning/simpleExplanation/kannadaMeaning/practiceQuestion, grammarTopics[].topicName/simpleExplanation/practiceQuestions, textbookExercises[].sectionTitle/originalInstructions/originalQuestion/options/explanation).
- Do NOT mix English headings or English sentences inside Kannada student-facing text.${
          hasLegacyNudiEncoding
            ? `\n- NOTE ON LEGACY NUDI FONT TEXT: The extracted PDF stream uses legacy Nudi ANSI font glyphs (e.g. "ªÀAzÀ£É", "¥ÁoÀ"). NEVER echo those garbled ASCII glyphs in your JSON output! Always write clean, accurate Kannada Unicode script matching the canonical lesson title "${lessonTitle}" and page illustrations.`
            : ''
        }\n`
      : '';

    const systemInstruction = `You are an expert primary-school instructional designer for SMART LEARN AI (Grade ${gradeNumber}, ${className}, ${subjectName}, ${medium}).
Create a complete, joyful, game-like self-learning lesson package grounded STRICTLY in the provided textbook pages (${allPageNumbers.join(', ')}) so NOTHING from the textbook lesson is missed!

${subjectSpecificGuidance}${kannadaRule}

CRITICAL REQUIREMENTS:
1. COMPLETE ZERO-SKIP PAGE COVERAGE (${allPageNumbers.join(', ')}): Every single [PAGE N] from ${allPageNumbers[0]} to ${allPageNumbers[allPageNumbers.length - 1]} MUST be covered without skipping a single page!
   - ${lessonFormat === 'poem' ? 'When lessonFormat is "poem": "scenes" must teach ONLY the main poem stanzas (sceneKind: "stanza", usually 2-4 scenes). Every single post-poem page [PAGE N] MUST be extracted into interactive "textbookExercises" (using both its extracted text and its page images!).' : 'Create 3 to 8 rich, logical scenes covering core concepts/story flow across the textbook pages, AND cover every exercise/activity page in "textbookExercises".'}
2. EVERY scene MUST include:
   - sourcePage: the exact [PAGE N] PDF page number this scene teaches.
   - originalSourceText: exact excerpt from that textbook page (never fabricated).
   - introduction, stepByStepExplanation (array of clear simple steps), simpleExplanation (age-appropriate for Grade ${gradeNumber}), kannadaSupport (clear Kannada meaning/explanation using proper Kannada Unicode script), examplesFromTextbook, keyTerms.
   - selectedImageId: pick the best matching imageId from AVAILABLE ORIGINAL TEXTBOOK IMAGES for that scene's page (or nearest lesson page image if available, "" only if no images exist at all).
   - interactiveActivity: a fun hands-on playful micro-activity for the scene.
   - questions: EXACTLY 5 playful understanding-check questions using 5 DIFFERENT formats from:
     "multiple_choice", "true_false", "fill_in_blanks", "match_following", "drag_and_drop", "arrange_order", "select_correct", "short_answer", "numerical_problem", "find_error", "identify_concept", "read_and_respond", "word_concept_matching".
   - Every question MUST test content taught in that exact scene and include encouraging explanation + explanationKn.
   - For "match_following" / "word_concept_matching": include matchPairs (3-4 pairs of {left, right}) and set correctAnswer to "matched".
   - For "drag_and_drop": include dragDropCategories (2-3 categories) and dragDropItems (3-6 items of {item, category}) and set correctAnswer to "sorted".
   - For "arrange_order": include sequenceItems (3-5 items in the CORRECT order) and set correctAnswer to "ordered".
   - For "multiple_choice" / "select_correct" / "find_error" / "identify_concept" / "read_and_respond": include 4 options and exact matching correctAnswer.
   - For "true_false": options MUST be ["True", "False"] and correctAnswer "True" or "False".
   - For "fill_in_blanks" / "numerical_problem" / "short_answer": include correctAnswer and acceptedAnswers array.
3. vocabulary: 5 to 12 real words/key terms directly from ALL lesson pages (including post-poem phonics/picture pages), with meaning, simpleExplanation, kannadaMeaning, pronunciation, exampleFromSource, sourcePage, selectedImageId (optional matching imageId), and a 3-option practiceQuestion.
4. grammarTopics: For language subjects, include 1 to 3 foundational language/grammar skill topics directly illustrated by the lesson pages (Naming Words, Rhyming Words, Action Words, Opposites, Plurals, Tenses, Letter Sounds, etc. matching Grade ${gradeNumber}). For non-language subjects, return [].
5. textbookExercises (ZERO-SKIP PAGE EXTRACTION — EVERY PAGE COVERED!):
   - Walk through EVERY SINGLE [PAGE N] (${allPageNumbers.join(', ')}) in sequence and extract EVERY exercise, textbook question, activity box, song, dialogue pair, body/picture-matching task, phonics row, letter-sound grid, odd-one-out row, tracing/drawing box, or classroom activity found on any page! Do NOT skip ANY post-poem page!
   - Preserve the textbook's sectionTitle (e.g., "Parts of the Body", "Let us speak", "Match the Pictures", "Let us read", "Washing Hands", "Alphabet Song", "Letter Sounds", "Odd One Out") and original instructions, and set sourcePage to that page's exact number.
   - Convert EVERY activity into a fun, interactive child-friendly format ("multiple_choice", "fill_in_blanks", "matching", "drag_and_drop", "sequencing", "picture_identification", "text_entry", or "open_response").
   - Prefer interactive auto-checkable formats (with options, wordBank, matchPairs, or sequenceItems + verified correctAnswer + explanation + explanationKn) whenever the answer comes from the page text or pictures! Only use "open_response" for genuine drawing/tracing/free creative prompts.
   - Include selectedImageId whenever the page has an extracted image in AVAILABLE ORIGINAL TEXTBOOK IMAGES!
   - Ensure there is AT LEAST ONE interactive textbookExercise for every single page following the opening poem/story page!

Return strict valid JSON with keys:
{
  "titleEn": "string",
  "titleKn": "string",
  "scenes": [ ... ],
  "vocabulary": [ ... ],
  "grammarTopics": [ ... ],
  "textbookExercises": [ ... ]
}`;

    const userPrompt = `Lesson: ${lessonTitle}
Class: ${className} (Grade ${gradeNumber}) | Subject: ${subjectName} | Medium: ${medium} | Format: ${lessonFormat}

AVAILABLE ORIGINAL TEXTBOOK IMAGES:
${imageListText || '(No extracted images for these pages)'}

SOURCE TEXTBOOK PAGES:
${digest}`;

    const raw = await generateStructuredJson<{
      titleEn?: string;
      titleKn?: string;
      scenes?: Array<Record<string, unknown>>;
      vocabulary?: Array<Record<string, unknown>>;
      grammarTopics?: Array<Record<string, unknown>>;
      textbookExercises?: Array<Record<string, unknown>>;
    }>(systemInstruction, userPrompt, ThinkingLevel.MEDIUM);

    const imageById = new Map(availableImages.map((img) => [img.imageId, img]));
    const firstPage = textbookPages[0].pageNumber;

    const findBestLessonImage = (preferredId: string, pageNum: number, fallbackIndex: number): ImageCatalogInput | undefined => {
      if (preferredId && imageById.has(preferredId)) {
        return imageById.get(preferredId);
      }
      const samePageImgs = availableImages.filter((img) => img.pageNumber === pageNum);
      if (samePageImgs.length > 0) {
        return samePageImgs[fallbackIndex % samePageImgs.length];
      }
      if (availableImages.length > 0) {
        // Pick nearest page image within the lesson so visual cards always show real textbook artwork
        const sorted = [...availableImages].sort(
          (a, b) => Math.abs(a.pageNumber - pageNum) - Math.abs(b.pageNumber - pageNum)
        );
        return sorted[fallbackIndex % Math.min(sorted.length, 3)] || sorted[0];
      }
      return undefined;
    };

    const scenes = (raw.scenes || []).map((s, sIdx) => {
      const sourcePage = Number(s.sourcePage) || firstPage;
      const selectedImgId = typeof s.selectedImageId === 'string' ? s.selectedImageId : '';
      const matchedImg = findBestLessonImage(selectedImgId, sourcePage, sIdx);
      const samePageImgs = availableImages.filter((img) => img.pageNumber === sourcePage);
      const orderedSceneImgs: ImageCatalogInput[] = [];
      const seenSceneImgIds = new Set<string>();
      if (matchedImg) {
        seenSceneImgIds.add(matchedImg.imageId);
        orderedSceneImgs.push(matchedImg);
      }
      for (const pImg of samePageImgs) {
        if (seenSceneImgIds.has(pImg.imageId)) continue;
        seenSceneImgIds.add(pImg.imageId);
        orderedSceneImgs.push(pImg);
      }
      const sceneGallery = orderedSceneImgs.map((img, gIdx) => ({
        imageId: img.imageId,
        sourceDocumentId: img.documentId,
        pdfPageNumber: img.pageNumber,
        storagePath: img.storagePath,
        caption:
          gIdx === 0 && img.caption
            ? img.caption
            : img.caption || String(s.title || `Page ${img.pageNumber} illustration`),
        label: 'ORIGINAL_TEXTBOOK_IMAGE' as const,
      }));

      const rawQs = Array.isArray(s.questions) ? (s.questions as Array<Record<string, unknown>>) : [];
      const normalizedQuestions = rawQs.map((q, qIdx) => {
        const qId = `sc-${sIdx + 1}-q-${qIdx + 1}`;
        const correctAns = String(q.correctAnswer || '');
        const rawOptions = Array.isArray(q.options) ? q.options.map(String) : undefined;
        return {
          id: qId,
          format: String(q.format || 'multiple_choice'),
          prompt: String(q.prompt || ''),
          promptKn: q.promptKn ? String(q.promptKn) : undefined,
          instructions: String(q.instructions || 'Choose or enter the correct answer.'),
          sourcePage: Number(q.sourcePage) || sourcePage,
          options: rawOptions ? shuffleServerMcqOptions(rawOptions, correctAns, qId) : undefined,
          correctAnswer: correctAns,
          acceptedAnswers: Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers.map(String) : undefined,
          matchPairs: Array.isArray(q.matchPairs) ? q.matchPairs : undefined,
          dragDropItems: Array.isArray(q.dragDropItems) ? q.dragDropItems : undefined,
          dragDropCategories: Array.isArray(q.dragDropCategories) ? q.dragDropCategories.map(String) : undefined,
          sequenceItems: Array.isArray(q.sequenceItems) ? q.sequenceItems.map(String) : undefined,
          explanation: String(q.explanation || 'Review the textbook passage above to see why this answer is correct.'),
          explanationKn: q.explanationKn ? String(q.explanationKn) : undefined,
          conceptTag: String(q.conceptTag || s.title || `Scene ${sIdx + 1}`),
          isSubjective: Boolean(q.isSubjective),
        };
      });

      return {
        id: `scene-${sIdx + 1}`,
        sceneNumber: sIdx + 1,
        title: String(s.title || `Scene ${sIdx + 1}`),
        titleKn: s.titleKn ? String(s.titleKn) : undefined,
        sceneKind: String(s.sceneKind || (lessonFormat === 'poem' ? 'stanza' : 'concept')),
        sourcePage,
        introduction: String(s.introduction || ''),
        introductionKn: s.introductionKn ? String(s.introductionKn) : undefined,
        originalSourceText: String(s.originalSourceText || ''),
        stepByStepExplanation: Array.isArray(s.stepByStepExplanation)
          ? s.stepByStepExplanation.map(String)
          : [String(s.simpleExplanation || '')],
        simpleExplanation: String(s.simpleExplanation || ''),
        kannadaSupport: s.kannadaSupport ? String(s.kannadaSupport) : undefined,
        examplesFromTextbook: Array.isArray(s.examplesFromTextbook) ? s.examplesFromTextbook.map(String) : [],
        keyTerms: Array.isArray(s.keyTerms) ? s.keyTerms.map(String) : [],
        image: sceneGallery[0],
        images: sceneGallery.length > 0 ? sceneGallery : undefined,
        interactiveActivity:
          s.interactiveActivity && typeof s.interactiveActivity === 'object'
            ? {
                title: String((s.interactiveActivity as Record<string, unknown>).title || 'Quick Concept Check'),
                instructions: String(
                  (s.interactiveActivity as Record<string, unknown>).instructions ||
                    'Read carefully and check off each step as you understand it.'
                ),
                instructionsKn: (s.interactiveActivity as Record<string, unknown>).instructionsKn
                  ? String((s.interactiveActivity as Record<string, unknown>).instructionsKn)
                  : undefined,
                activityKind: String(
                  (s.interactiveActivity as Record<string, unknown>).activityKind || 'step_check'
                ),
                prompts: Array.isArray((s.interactiveActivity as Record<string, unknown>).prompts)
                  ? ((s.interactiveActivity as Record<string, unknown>).prompts as unknown[]).map(String)
                  : ['Read the original textbook lines aloud', 'Identify the main idea in this scene'],
                expectedTakeaway: String(
                  (s.interactiveActivity as Record<string, unknown>).expectedTakeaway || ''
                ),
              }
            : {
                title: 'Guided Reflection',
                instructions: 'Check each step after reading the textbook excerpt.',
                activityKind: 'step_check',
                prompts: ['Read the original textbook text carefully', 'Review the simple explanation'],
                expectedTakeaway: String(s.simpleExplanation || ''),
              },
        questions: normalizedQuestions,
        needsTeacherReview: unreadablePages.includes(sourcePage) || Boolean(s.needsTeacherReview),
        reviewReason: unreadablePages.includes(sourcePage)
          ? `Page ${sourcePage} had low extracted text; verify against original PDF.`
          : undefined,
      };
    });

    const vocabulary = (raw.vocabulary || []).map((v, idx) => {
      const pq = (v.practiceQuestion as Record<string, unknown>) || {};
      const opts = Array.isArray(pq.options) && pq.options.length >= 2
        ? pq.options.map(String)
        : [String(v.meaning || 'Correct meaning'), 'Opposite meaning', 'Unrelated term'];
      const vPage = Number(v.sourcePage) || firstPage;
      const vImgId = typeof v.selectedImageId === 'string' ? v.selectedImageId : '';
      const vImg =
        (vImgId && imageById.get(vImgId)) ||
        availableImages.find((img) => img.pageNumber === vPage);
      const correctVocabAns = String(pq.correctAnswer || opts[0]);
      const vocabId = `vocab-${idx + 1}`;
      return {
        id: vocabId,
        word: String(v.word || '').trim(),
        meaning: String(v.meaning || '').trim(),
        simpleExplanation: String(v.simpleExplanation || v.meaning || '').trim(),
        kannadaMeaning: v.kannadaMeaning ? String(v.kannadaMeaning).trim() : undefined,
        pronunciation: v.pronunciation ? String(v.pronunciation).trim() : undefined,
        exampleFromSource: v.exampleFromSource ? String(v.exampleFromSource).trim() : undefined,
        sourcePage: vPage,
        imageUrl: vImg ? vImg.storagePath : undefined,
        practiceQuestion: {
          prompt: String(pq.prompt || `What does "${String(v.word || '')}" mean?`),
          options: shuffleServerMcqOptions(opts, correctVocabAns, vocabId) || opts,
          correctAnswer: correctVocabAns,
          explanation: String(pq.explanation || String(v.meaning || '')),
        },
      };
    }).filter((v) => v.word.length > 0);

    // STRICT PEDAGOGY ENFORCEMENT: Non-language subjects NEVER get a Grammar section!
    const grammarTopics =
      pedagogy.pedagogyType === 'language'
        ? (raw.grammarTopics || []).map((g, gIdx) => ({
            id: `gram-${gIdx + 1}`,
            topicName: String(g.topicName || `Language Pattern ${gIdx + 1}`),
            topicNameKn: g.topicNameKn ? String(g.topicNameKn) : undefined,
            simpleExplanation: String(g.simpleExplanation || ''),
            kannadaSupport: g.kannadaSupport ? String(g.kannadaSupport) : undefined,
            sourceExamples: Array.isArray(g.sourceExamples) ? g.sourceExamples.map(String) : [],
            sourcePage: Number(g.sourcePage) || firstPage,
            practiceQuestions: Array.isArray(g.practiceQuestions)
              ? (g.practiceQuestions as Array<Record<string, unknown>>).map((pq, pqIdx) => {
                  const pqId = `gram-${gIdx + 1}-q-${pqIdx + 1}`;
                  const pqCorrect = String(pq.correctAnswer || '');
                  const rawOpts = Array.isArray(pq.options) ? pq.options.map(String) : ['Option A', 'Option B'];
                  return {
                    id: pqId,
                    prompt: String(pq.prompt || ''),
                    options: shuffleServerMcqOptions(rawOpts, pqCorrect, pqId) || rawOpts,
                    correctAnswer: pqCorrect,
                    explanation: String(pq.explanation || ''),
                  };
                })
              : [],
          }))
        : [];

    const textbookExercises = (raw.textbookExercises || []).map((ex, idx) => {
      const exPage = Number(ex.sourcePage) || firstPage;
      const exImgId = typeof ex.selectedImageId === 'string' ? ex.selectedImageId : '';
      const interactionType = String(ex.interactionType || 'text_entry');
      const matchedExImg =
        (exImgId && imageById.get(exImgId)) ||
        availableImages.find((img) => img.pageNumber === exPage) ||
        (interactionType === 'picture_identification' ? findBestLessonImage('', exPage, idx) : undefined);

      const exId = `ex-${idx + 1}`;
      const exCorrect = ex.correctAnswer ? String(ex.correctAnswer) : undefined;
      const rawOpts = Array.isArray(ex.options) ? ex.options.map(String) : undefined;

      return {
        id: exId,
        exerciseNumber: String(ex.exerciseNumber || `${idx + 1}`),
        sectionTitle: String(ex.sectionTitle || 'Textbook Activity'),
        originalInstructions: String(ex.originalInstructions || 'Explore and complete this activity from your textbook!'),
        originalQuestion: String(ex.originalQuestion || ''),
        interactionType,
        options: rawOpts ? shuffleServerMcqOptions(rawOpts, exCorrect, exId) : undefined,
        wordBank: Array.isArray(ex.wordBank) ? ex.wordBank.map(String) : undefined,
        matchPairs: Array.isArray(ex.matchPairs) ? ex.matchPairs : undefined,
        sequenceItems: Array.isArray(ex.sequenceItems) ? ex.sequenceItems.map(String) : undefined,
        imageUrl: matchedExImg ? matchedExImg.storagePath : undefined,
        correctAnswer: exCorrect,
        acceptedAnswers: Array.isArray(ex.acceptedAnswers) ? ex.acceptedAnswers.map(String) : undefined,
        explanation: ex.explanation ? String(ex.explanation) : undefined,
        explanationKn: ex.explanationKn ? String(ex.explanationKn) : undefined,
        sourcePage: exPage,
        needsTeacherReview:
          Boolean(ex.needsTeacherReview) ||
          interactionType === 'open_response' ||
          (!ex.correctAnswer && !Array.isArray(ex.matchPairs) && !Array.isArray(ex.sequenceItems)),
        teacherApproved: !Boolean(ex.needsTeacherReview) && interactionType !== 'open_response',
      };
    }).filter((ex) => ex.originalQuestion.length > 0);

    // Ensure poem/prose language lessons keep Learn & Read strictly poem-only or prose-only,
    // moving any trailing worksheet, alphabet/phonics, matching, or wrap-up scenes into textbookExercises.
    const exerciseSceneMarkerRe =
      /\b(exercise|activity|worksheet|phonics|alphabet|match|tracing|riddle|wrap[\s-]*up|let us write|let us speak|let us do|let us colour|let us trace|let us find|let us practise|let us explore|think and say|say aloud|colour the|circle the|tick the|help box|odd one out|unit\s+\d+\s+introduction)\b|ಪಠ್ಯ\s*ಚಟುವಟಿಕೆ|ಪದ\s*ರಚನೆ|ಬರೆಯಿರಿ|ಹೊಂದಿಸಿ|ಒಗಟು|(?:^|[\s:;–—\-•(\[,])(?:ಅಭ್ಯಾಸ(?:\s*[:–—\-.ಅಆಇಈಉಊ]|\s*$|\s+\d)|ಚಟುವಟಿಕೆ(?:\s*[:–—\-.ಅಆಇಈಉಊ]|\s*$|\s+\d))/i;
    const benignExercisePhraseRe =
      /ಪಾಠಪೂರ್ವ\s*ಚಟುವಟಿಕೆ\S*|ಪೂರ್ವ\s*ಚಟುವಟಿಕೆ\S*|ಆರಂಭಿಕ\s*ಚಟುವಟಿಕೆ\S*|ಪಾಠಪೂರ್ವ\s*ಚಿತ್ರ\S*|ಒಳ್ಳೆಯ\s*ಅಭ್ಯಾಸ\S*|ಚಿಕ್ಕಂದಿನ\s*ಒಳ್ಳೆಯ\s*ಅಭ್ಯಾಸ\S*|ರೇಖಾಭ್ಯಾಸ\S*|\b(pre[\s-]*reading|warm[\s-]*up|preparatory|introductory)\s+(activity|exercise|picture)\b/gi;
    const buildExerciseProbe = (sc: (typeof scenes)[number]) => {
      const firstSourceLine = String(sc.originalSourceText || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .find(Boolean) || '';
      return `${sc.title || ''} ${sc.titleKn || ''} ${firstSourceLine.slice(0, 120)}`
        .replace(benignExercisePhraseRe, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    };
    let finalScenes = scenes;
    if (lessonFormat === 'poem' && scenes.length > 1) {
      const firstStanzaIdx = scenes.findIndex((s) => s.sceneKind === 'stanza');
      const poemStartPage = firstStanzaIdx >= 0 ? scenes[firstStanzaIdx].sourcePage : firstPage;
      const keptPoemScenes: typeof scenes = [];
      const movedScenes: typeof scenes = [];
      let lastKeptPoemPage = poemStartPage;

      for (const sc of scenes) {
        const isStanza = sc.sceneKind === 'stanza';
        const isContiguousPoemPage = sc.sourcePage - lastKeptPoemPage <= 1;
        const probe = buildExerciseProbe(sc);
        const looksLikeExercise = exerciseSceneMarkerRe.test(probe);
        if (isStanza && !looksLikeExercise && (keptPoemScenes.length === 0 || isContiguousPoemPage)) {
          keptPoemScenes.push(sc);
          lastKeptPoemPage = Math.max(lastKeptPoemPage, sc.sourcePage);
        } else {
          movedScenes.push(sc);
        }
      }

      if (keptPoemScenes.length >= 1 && movedScenes.length > 0) {
        finalScenes = keptPoemScenes.map((sc, idx) => ({
          ...sc,
          sceneNumber: idx + 1,
        }));
        for (const moved of movedScenes) {
          const alreadyHasPageEx = textbookExercises.some((ex) => ex.sourcePage === moved.sourcePage);
          if (!alreadyHasPageEx) {
            const firstMcq = moved.questions.find((q) => q.options && q.options.length >= 2);
            const movedId = `ex-moved-${moved.sourcePage}-${textbookExercises.length + 1}`;
            textbookExercises.push({
              id: movedId,
              exerciseNumber: String(textbookExercises.length + 1),
              sectionTitle: moved.title,
              originalInstructions: moved.introduction || moved.simpleExplanation || 'Complete this page activity from your textbook!',
              originalQuestion: firstMcq ? firstMcq.prompt : (moved.originalSourceText || moved.simpleExplanation),
              interactionType: firstMcq ? 'multiple_choice' : 'open_response',
              options: firstMcq?.options
                ? shuffleServerMcqOptions(firstMcq.options, firstMcq.correctAnswer, movedId)
                : undefined,
              wordBank: undefined,
              matchPairs: undefined,
              sequenceItems: undefined,
              imageUrl: moved.image?.storagePath,
              correctAnswer: firstMcq?.correctAnswer,
              acceptedAnswers: firstMcq?.acceptedAnswers,
              explanation: firstMcq?.explanation || moved.simpleExplanation,
              explanationKn: firstMcq?.explanationKn || moved.kannadaSupport,
              sourcePage: moved.sourcePage,
              needsTeacherReview: !firstMcq,
              teacherApproved: Boolean(firstMcq),
            });
          }
        }
      }
    } else if (pedagogy.pedagogyType === 'language' && lessonFormat !== 'poem' && scenes.length > 1) {
      const keptStoryScenes: typeof scenes = [];
      const movedActivityScenes: typeof scenes = [];
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        const probe = buildExerciseProbe(sc);
        if (exerciseSceneMarkerRe.test(probe) || sc.sceneKind === 'concept') {
          movedActivityScenes.push(sc);
        } else {
          keptStoryScenes.push(sc);
        }
      }
      if (keptStoryScenes.length >= 1 && movedActivityScenes.length > 0) {
        finalScenes = keptStoryScenes.map((sc, idx) => ({
          ...sc,
          sceneNumber: idx + 1,
        }));
        for (const moved of movedActivityScenes) {
          const alreadyHasPageEx = textbookExercises.some((ex) => ex.sourcePage === moved.sourcePage);
          if (!alreadyHasPageEx) {
            const firstMcq = moved.questions.find((q) => q.options && q.options.length >= 2);
            const movedId = `ex-moved-${moved.sourcePage}-${textbookExercises.length + 1}`;
            textbookExercises.push({
              id: movedId,
              exerciseNumber: String(textbookExercises.length + 1),
              sectionTitle: moved.title,
              originalInstructions:
                moved.introduction || moved.simpleExplanation || 'Complete this activity from your textbook!',
              originalQuestion: firstMcq ? firstMcq.prompt : moved.originalSourceText || moved.simpleExplanation,
              interactionType: firstMcq ? 'multiple_choice' : 'open_response',
              options: firstMcq?.options
                ? shuffleServerMcqOptions(firstMcq.options, firstMcq.correctAnswer, movedId)
                : undefined,
              wordBank: undefined,
              matchPairs: undefined,
              sequenceItems: undefined,
              imageUrl: moved.image?.storagePath,
              correctAnswer: firstMcq?.correctAnswer,
              acceptedAnswers: firstMcq?.acceptedAnswers,
              explanation: firstMcq?.explanation || moved.simpleExplanation,
              explanationKn: firstMcq?.explanationKn || moved.kannadaSupport,
              sourcePage: moved.sourcePage,
              needsTeacherReview: !firstMcq,
              teacherApproved: Boolean(firstMcq),
            });
          }
        }
      }
    }

    // Zero-miss fallback: if AI returned 0 exercises, construct starter exercises from vocabulary & scenes.
    if (textbookExercises.length === 0 && (vocabulary.length > 0 || finalScenes.length > 0)) {
      if (vocabulary.length >= 3) {
        const pairSlice = vocabulary.slice(0, 4);
        textbookExercises.push({
          id: 'ex-auto-1',
          exerciseNumber: '1',
          sectionTitle: 'Look & Match (Textbook Activity)',
          originalInstructions: 'Match each word from the lesson with its meaning!',
          originalQuestion: `Match these words from "${lessonTitle}" with their correct meanings:`,
          interactionType: 'matching',
          options: undefined,
          wordBank: undefined,
          matchPairs: pairSlice.map((v) => ({ left: v.word, right: v.meaning })),
          sequenceItems: undefined,
          imageUrl: findBestLessonImage('', firstPage, 0)?.storagePath,
          correctAnswer: 'matched',
          acceptedAnswers: undefined,
          explanation: 'Great job matching every word from your textbook!',
          explanationKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಎಲ್ಲಾ ಪದಗಳನ್ನು ಚೆನ್ನಾಗಿ ಹೊಂದಿಸಿದ್ದೀರಿ!',
          sourcePage: firstPage,
          needsTeacherReview: false,
          teacherApproved: true,
        });
      }
      finalScenes.slice(0, 3).forEach((sc, idx) => {
        const firstMcq = sc.questions.find((q) => q.options && q.options.length >= 2);
        if (firstMcq) {
          const autoId = `ex-auto-${idx + 2}`;
          textbookExercises.push({
            id: autoId,
            exerciseNumber: String(textbookExercises.length + 1),
            sectionTitle: `Textbook Check · ${sc.title}`,
            originalInstructions: 'Read the lesson picture and tap the right answer!',
            originalQuestion: firstMcq.prompt,
            interactionType: 'multiple_choice',
            options: firstMcq.options
              ? shuffleServerMcqOptions(firstMcq.options, firstMcq.correctAnswer, autoId)
              : undefined,
            wordBank: undefined,
            matchPairs: undefined,
            sequenceItems: undefined,
            imageUrl: sc.image?.storagePath,
            correctAnswer: firstMcq.correctAnswer,
            acceptedAnswers: firstMcq.acceptedAnswers,
            explanation: firstMcq.explanation,
            explanationKn: firstMcq.explanationKn,
            sourcePage: sc.sourcePage,
            needsTeacherReview: false,
            teacherApproved: true,
          });
        }
      });
    }

    // DETERMINISTIC ZERO-SKIP PAGE GUARANTEE:
    // Ensure EVERY single [PAGE N] in allPageNumbers is represented in scenes OR textbookExercises!
    const coveredPageSet = new Set<number>([
      ...finalScenes.map((s) => s.sourcePage),
      ...textbookExercises.map((ex) => ex.sourcePage),
    ]);
    for (const p of allPageNumbers) {
      if (coveredPageSet.has(p)) continue;
      const pageObj = textbookPages.find((tp) => tp.pageNumber === p);
      const pageImgs = availableImages.filter((img) => img.pageNumber === p);
      const pageImgUrl = pageImgs[0]?.storagePath;
      const cleanPageText = (pageObj?.text || '')
        .replace(/Reprint\s*\d{4}-\d{2}/gi, '')
        .replace(/Chapter\s*\d+\.indd.*$/gim, '')
        .replace(/\s+/g, ' ')
        .trim();

      const pageVocab = vocabulary.filter(
        (v) =>
          v.sourcePage === p ||
          (v.word.length >= 3 && cleanPageText.toLowerCase().includes(v.word.toLowerCase()))
      );

      if (pageVocab.length >= 3) {
        textbookExercises.push({
          id: `ex-page-${p}`,
          exerciseNumber: String(textbookExercises.length + 1),
          sectionTitle: isKannada ? `ಪುಟ ${p} ಪಠ್ಯ ಅಭ್ಯಾಸ` : `Page ${p} Picture & Word Match`,
          originalInstructions: isKannada
            ? `ಪುಟ ${p} ರಲ್ಲಿರುವ ಪದಗಳನ್ನು ಅವುಗಳ ಅರ್ಥದೊಂದಿಗೆ ಜೋಡಿಸಿ!`
            : `Match the words from Page ${p} of your textbook with their meanings!`,
          originalQuestion: isKannada
            ? `ಪುಟ ${p} ರ ಪದಗಳನ್ನು ಹೊಂದಿಸಿ:`
            : `Match the words appearing on Page ${p}:`,
          interactionType: 'matching',
          options: undefined,
          wordBank: undefined,
          matchPairs: pageVocab.slice(0, 5).map((v) => ({ left: v.word, right: v.meaning })),
          sequenceItems: undefined,
          imageUrl: pageImgUrl,
          correctAnswer: 'matched',
          acceptedAnswers: undefined,
          explanation: `Well done! You completed the activity from Page ${p}.`,
          explanationKn: `ಭೇಷ್! ಪುಟ ${p} ರ ಅಭ್ಯಾಸವನ್ನು ಸರಿಯಾಗಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ.`,
          sourcePage: p,
          needsTeacherReview: false,
          teacherApproved: true,
        });
      } else if (pageVocab.length >= 1 && pageVocab[0].practiceQuestion.options.length >= 2) {
        const pv = pageVocab[0];
        const exPageId = `ex-page-${p}`;
        textbookExercises.push({
          id: exPageId,
          exerciseNumber: String(textbookExercises.length + 1),
          sectionTitle: isKannada ? `ಪುಟ ${p} ಚಿತ್ರ ಮತ್ತು ಪದ ಅಭ್ಯಾಸ` : `Page ${p} Textbook Picture Check`,
          originalInstructions: cleanPageText.slice(0, 180) || `Look at Page ${p} and answer:`,
          originalQuestion: pv.practiceQuestion.prompt,
          interactionType: pageImgUrl ? 'picture_identification' : 'multiple_choice',
          options: shuffleServerMcqOptions(
            pv.practiceQuestion.options,
            pv.practiceQuestion.correctAnswer,
            exPageId
          ),
          wordBank: undefined,
          matchPairs: undefined,
          sequenceItems: undefined,
          imageUrl: pageImgUrl,
          correctAnswer: pv.practiceQuestion.correctAnswer,
          acceptedAnswers: undefined,
          explanation: pv.practiceQuestion.explanation,
          explanationKn: pv.kannadaMeaning ? `${pv.word} — ${pv.kannadaMeaning}` : undefined,
          sourcePage: p,
          needsTeacherReview: false,
          teacherApproved: true,
        });
      } else if (cleanPageText.length >= 8 || pageImgUrl) {
        textbookExercises.push({
          id: `ex-page-${p}`,
          exerciseNumber: String(textbookExercises.length + 1),
          sectionTitle: isKannada ? `ಪುಟ ${p} ಪಠ್ಯಪುಸ್ತಕ ಚಟುವಟಿಕೆ` : `Page ${p} Textbook Activity`,
          originalInstructions: isKannada
            ? `ಪುಟ ${p} ರಲ್ಲಿರುವ ಚಿತ್ರ ಮತ್ತು ಪಠ್ಯವನ್ನು ಗಮನಿಸಿ ಉತ್ತರ ಬರೆಯಿರಿ.`
            : `Read and explore Page ${p} from your textbook, then write or speak your response below:`,
          originalQuestion: cleanPageText.slice(0, 260) || `Describe what you observe on Page ${p}.`,
          interactionType: 'open_response',
          options: undefined,
          wordBank: undefined,
          matchPairs: undefined,
          sequenceItems: undefined,
          imageUrl: pageImgUrl,
          correctAnswer: undefined,
          acceptedAnswers: undefined,
          explanation: `Great effort exploring Page ${p}!`,
          explanationKn: `ಪುಟ ${p} ರ ಚಟುವಟಿಕೆಯನ್ನು ಚೆನ್ನಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿದ್ದೀರಿ!`,
          sourcePage: p,
          needsTeacherReview: true,
          teacherApproved: false,
        });
      }
      coveredPageSet.add(p);
    }

    textbookExercises.sort((a, b) => a.sourcePage - b.sourcePage);
    textbookExercises.forEach((ex, idx) => {
      ex.exerciseNumber = String(idx + 1);
    });

    res.json({
      titleEn: raw.titleEn || lessonTitle,
      titleKn: raw.titleKn || body.lessonTitleKn || '',
      scenes: finalScenes,
      vocabulary,
      grammarTopics,
      textbookExercises,
      unreadablePages,
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Lesson content generation failed.');
  }
}

// =============================================================================
// 3. GENERATE SECTION-WISE INTERACTIVE GAMES (GENUINELY PLAYABLE, IMAGE-RICH, LESSON + LBA)
// =============================================================================

export async function handleGenerateGames(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      lessonTitle?: string;
      pedagogyProfile?: ServerPedagogyProfile;
      scenesSummary?: string;
      vocabulary?: Array<{ word: string; meaning: string; kannadaMeaning?: string }>;
      grammarTopics?: Array<{ topicName: string; simpleExplanation: string; sourceExamples?: string[] }>;
      textbookExercises?: Array<{
        sectionTitle: string;
        originalQuestion: string;
        interactionType: string;
        correctAnswer?: string;
        options?: string[];
        matchPairs?: Array<{ left: string; right: string }>;
        sourcePage?: number;
      }>;
      lbaItems?: Array<{
        sectionTitle?: string;
        originalQuestionNumber: string;
        originalQuestionText: string;
        interactionType: string;
        verifiedAnswer?: string;
        options?: string[];
      }>;
      availableImages?: ImageCatalogInput[];
      sourcePages?: number[];
    };

    const className = String(body.className || 'Class 1');
    const gradeNumber = Math.max(1, Math.min(12, Number(body.gradeNumber) || 1));
    const subjectName = String(body.subjectName || 'Subject');
    const lessonTitle = String(body.lessonTitle || 'Lesson');
    const pedagogy = body.pedagogyProfile || inferSubjectPedagogy(subjectName);
    const availableImages = Array.isArray(body.availableImages) ? body.availableImages : [];
    const lbaItems = Array.isArray(body.lbaItems) ? body.lbaItems : [];
    const textbookExercises = Array.isArray(body.textbookExercises) ? body.textbookExercises : [];
    const grammarTopics = Array.isArray(body.grammarTopics) ? body.grammarTopics : [];
    const vocabList = Array.isArray(body.vocabulary) ? body.vocabulary : [];

    const allowedGameTypes =
      pedagogy.pedagogyType === 'mathematics'
        ? '"number_puzzle", "matching_challenge", "drag_drop_classify", "sequence_challenge", "picture_detective", "memory_cards", "quiz_challenge"'
        : pedagogy.pedagogyType === 'science_evs'
        ? '"drag_drop_classify", "matching_challenge", "sequence_challenge", "memory_cards", "picture_detective", "quiz_challenge"'
        : pedagogy.pedagogyType === 'social_science'
        ? '"timeline_map_challenge", "matching_challenge", "drag_drop_classify", "picture_detective", "quiz_challenge", "memory_cards"'
        : '"matching_challenge", "memory_cards", "jumbled_words", "missing_letters", "drag_drop_classify", "sequence_challenge", "fill_missing_word", "picture_detective", "quiz_challenge"';

    const imageList = availableImages
      .slice(0, 220)
      .map((i) => `- imageId="${i.imageId}" (Page ${i.pageNumber}${i.caption ? `, ${i.caption}` : ''})`)
      .join('\n');

    const isKannada = isKannadaSubjectRequest(subjectName);
    const kannadaGameRule = isKannada
      ? `\nKANNADA GAME LANGUAGE RULE (MANDATORY):
- This is a Kannada subject game pack. Write ALL game titles, sectionLabel values, instructions, matching pairs, classification categories/items, sequence steps, quiz prompts/options/explanations, AND wordItems (single simple Kannada words without spaces, plus Kannada clues) STRICTLY in clear Kannada Unicode script!\n`
      : '';

    const systemInstruction = `You are a playful game-based learning architect for SMART LEARN AI (${className}, Grade ${gradeNumber}, ${subjectName}).
Your goal: Make children learn EVERY section AND EVERY PAGE of the textbook lesson (including all post-poem phonics, picture, matching, sequencing, and word pages) AND EVERY section of the LBA book through FUN, STRESS-FREE INTERACTIVE GAMES (NEVER like a boring exam!).${kannadaGameRule}

Generate 7 to 11 diverse, genuinely playable, non-repetitive interactive games covering EVERY section and ALL textbook pages provided without skipping any page:
1. Story / Lesson Explorer Game (sectionLabel: "Lesson Story & Concepts") — sequence_challenge or quiz_challenge
2. Vocabulary Play Game (sectionLabel: "Vocabulary Zone") — matching_challenge OR memory_cards
3. Word / Spelling Fun Game (sectionLabel: "Word Builder") — jumbled_words, missing_letters, or fill_missing_word (or number_puzzle for Math)
4. Sorting / Grammar / Phonics Play Game (sectionLabel: "${pedagogy.pedagogyType === 'language' ? 'Language & Phonics Play' : 'Concept Sorting Play'}") — drag_drop_classify
5. Textbook Pages & Activities Mini-Games (sectionLabel: "Textbook Pages Play"): Create 2 playful games turning ALL post-poem/subsequent textbook exercises (e.g. matching, sequencing, phonics, odd-one-out, dialogue pairs across all pages) into interactive games!
6. Picture Detective Game (sectionLabel: "Picture Explorer") — if images are available across multiple pages, create a picture_detective game using selectedImageId from AVAILABLE IMAGES!
7. LBA Section Play Games (sectionLabel: "LBA Play · <Section Name>"): If LBA QUESTIONS are provided, create 2 to 3 playful games that turn ALL major LBA sections into joyful interactive games (e.g., LBA Matching Game, LBA Word Hunt / Fill-in Game, LBA Speed Play Challenge) — STRICTLY ZERO marks, ZERO difficulty labels, ZERO LO codes!

Allowed gameType values: ${allowedGameTypes}.

CRITICAL PAYLOAD RULES BY gameType:
- Include "sourcePages": [page numbers covered by that specific game] on every game!
- "matching_challenge" or "memory_cards": MUST provide "pairs": [{"left": "...", "right": "..."}] with 4 to 6 pairs.
- "drag_drop_classify": MUST provide "categories": ["Cat A", "Cat B"] (2-3 categories) and "classifyItems": [{"item": "...", "category": "Cat A"}] (4-8 items, each category matching one in categories).
- "jumbled_words": MUST provide "wordItems": [{"word": "SINGLEWORD", "clue": "...", "clueKn": "..."}] (4-6 single-word answers from the lesson/LBA, 3-12 letters, no spaces).
- "missing_letters": MUST provide "wordItems": [{"word": "APPLE", "missingPattern": "A _ P _ E", "clue": "...", "clueKn": "..."}] (4-6 words).
- "fill_missing_word": MUST provide "wordItems": [{"word": "answer", "clue": "Sentence with ____ blank", "clueKn": "..."}] (4-6 items).
- "sequence_challenge" or "timeline_map_challenge": MUST provide "sequenceSteps": [{"label": "...", "detail": "..."}] (4-6 items in the EXACT CORRECT ORDER).
- "number_puzzle", "picture_detective", or "quiz_challenge": MUST provide "quizQuestions": [{"prompt": "...", "options": ["A","B","C","D"], "correctAnswer": "A", "explanation": "...", "selectedImageId": "optional imageId"}] (4-6 questions).

Return strict JSON: { "games": [ { "title": "...", "titleKn": "...", "sectionLabel": "...", "sourcePages": [1, 2], "gameType": "...", "category": "...", "selectedImageId": "optional cover imageId", "instructions": "...", "instructionsKn": "...", ...payload } ] }`;

    const lbaSummary = lbaItems
      .slice(0, 40)
      .map(
        (q) =>
          `[${q.sectionTitle || q.interactionType}] Q${q.originalQuestionNumber}: ${q.originalQuestionText}${q.verifiedAnswer ? ` => Ans: ${q.verifiedAnswer}` : ''}`
      )
      .join('\n');

    const exerciseSummary = textbookExercises
      .slice(0, 40)
      .map(
        (ex) =>
          `[Page ${ex.sourcePage || '?'} | ${ex.sectionTitle}] (${ex.interactionType}): ${ex.originalQuestion}${ex.correctAnswer ? ` => Ans: ${ex.correctAnswer}` : ''}`
      )
      .join('\n');

    const sourcePagesForPrompt = Array.isArray(body.sourcePages) ? body.sourcePages : [];
    const userPrompt = `Lesson: ${lessonTitle}
Class: ${className} (Grade ${gradeNumber}) | Subject: ${subjectName} | Pedagogy: ${pedagogy.pedagogyType}
ALL TEXTBOOK PAGE NUMBERS: ${sourcePagesForPrompt.join(', ') || '(Unknown)'}

AVAILABLE LESSON & LBA IMAGES:
${imageList || '(None)'}

LESSON SCENES SUMMARY:
${String(body.scenesSummary || '').slice(0, 8000)}

VOCABULARY / KEY CONCEPTS:
${JSON.stringify(vocabList.slice(0, 24))}

${grammarTopics.length > 0 ? `GRAMMAR / LANGUAGE PATTERNS:\n${JSON.stringify(grammarTopics.slice(0, 8))}\n` : ''}
${exerciseSummary ? `TEXTBOOK EXERCISES & ACTIVITIES (ALL PAGES):\n${exerciseSummary.slice(0, 7000)}\n` : ''}
${lbaSummary ? `LBA BOOK QUESTIONS (turn EVERY section into playful games!):\n${lbaSummary.slice(0, 8000)}` : ''}`;

    const raw = await generateStructuredJson<{ games?: Array<Record<string, unknown>> }>(
      systemInstruction,
      userPrompt,
      ThinkingLevel.MEDIUM
    );

    const imgById = new Map(availableImages.map((i) => [i.imageId, i]));
    const sourcePages = Array.isArray(body.sourcePages) ? body.sourcePages : [1];

    const explicitGameCoveredPages = new Set<number>();
    const validGames = (raw.games || [])
      .map((g, idx) => {
        const coverImgId = typeof g.selectedImageId === 'string' ? g.selectedImageId : '';
        const coverImg =
          (coverImgId && imgById.get(coverImgId)) ||
          (availableImages.length > 0 ? availableImages[idx % availableImages.length] : undefined);

        const quizQuestions = Array.isArray(g.quizQuestions)
          ? (g.quizQuestions as Array<Record<string, unknown>>).map((qq, qIdx) => {
              const qImgId = typeof qq.selectedImageId === 'string' ? qq.selectedImageId : '';
              const qImg =
                (qImgId && imgById.get(qImgId)) ||
                (String(g.gameType) === 'picture_detective' && availableImages.length > 0
                  ? availableImages[(idx + qIdx) % availableImages.length]
                  : undefined);
              if (qImg) explicitGameCoveredPages.add(qImg.pageNumber);
              const qCorrect = String(qq.correctAnswer || '');
              const rawOpts = Array.isArray(qq.options) ? qq.options.map(String) : [];
              return {
                prompt: String(qq.prompt || ''),
                options: shuffleServerMcqOptions(rawOpts, qCorrect, `game-${idx}-q-${qIdx}`) || rawOpts,
                correctAnswer: qCorrect,
                explanation: String(qq.explanation || ''),
                imageUrl: qImg ? qImg.storagePath : undefined,
              };
            })
          : undefined;

        const wordItems = Array.isArray(g.wordItems)
          ? (g.wordItems as Array<Record<string, unknown>>).map((wi) => {
              const wImgId = typeof wi.selectedImageId === 'string' ? wi.selectedImageId : '';
              const wImg = wImgId && imgById.has(wImgId) ? imgById.get(wImgId) : undefined;
              if (wImg) explicitGameCoveredPages.add(wImg.pageNumber);
              return {
                word: String(wi.word || '').trim(),
                clue: String(wi.clue || ''),
                clueKn: wi.clueKn ? String(wi.clueKn) : undefined,
                missingPattern: wi.missingPattern ? String(wi.missingPattern) : undefined,
                imageUrl: wImg ? wImg.storagePath : undefined,
              };
            })
          : undefined;

        const explicitPages = Array.isArray(g.sourcePages)
          ? (g.sourcePages as unknown[]).map(Number).filter((n) => Number.isFinite(n) && n > 0)
          : [];
        explicitPages.forEach((p) => explicitGameCoveredPages.add(p));
        const gPages = explicitPages.length > 0 ? explicitPages : sourcePages;

        return {
          id: `game-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`,
          title: String(g.title || `Interactive Game ${idx + 1}`),
          titleKn: g.titleKn ? String(g.titleKn) : undefined,
          gameType: String(g.gameType || 'quiz_challenge'),
          category: String(g.category || pedagogy.pedagogyType),
          sectionLabel: g.sectionLabel ? String(g.sectionLabel) : undefined,
          imageUrl: coverImg ? coverImg.storagePath : undefined,
          instructions: String(g.instructions || 'Play and complete all rounds to earn your star badge!'),
          instructionsKn: g.instructionsKn ? String(g.instructionsKn) : undefined,
          sourcePages: gPages,
          pairs: Array.isArray(g.pairs) ? g.pairs : undefined,
          categories: Array.isArray(g.categories) ? g.categories.map(String) : undefined,
          classifyItems: Array.isArray(g.classifyItems) ? g.classifyItems : undefined,
          wordItems,
          sequenceSteps: Array.isArray(g.sequenceSteps) ? g.sequenceSteps : undefined,
          quizQuestions,
        };
      })
      .filter(
        (g) =>
          (g.pairs && g.pairs.length >= 2) ||
          (g.classifyItems && g.classifyItems.length >= 2 && g.categories && g.categories.length >= 2) ||
          (g.wordItems && g.wordItems.length >= 2) ||
          (g.sequenceSteps && g.sequenceSteps.length >= 2) ||
          (g.quizQuestions && g.quizQuestions.length >= 2)
      );

    // Ensure EVERY page covered by textbookExercises has interactive game representation!
    const uncoveredExs = textbookExercises.filter(
      (ex) => typeof ex.sourcePage === 'number' && !explicitGameCoveredPages.has(ex.sourcePage)
    );
    const autoQuizExs = (uncoveredExs.length > 0 ? uncoveredExs : textbookExercises).filter(
      (ex) => ex.correctAnswer && ex.options && ex.options.length >= 2
    );
    if (autoQuizExs.length >= 2 && uncoveredExs.length > 0) {
      const coveredExPages = Array.from(
        new Set(
          autoQuizExs
            .map((ex) => ex.sourcePage)
            .filter((p): p is number => typeof p === 'number' && p > 0)
        )
      ).sort((a, b) => a - b);
      validGames.push({
        id: `game-pages-quiz-${crypto.randomBytes(2).toString('hex')}`,
        title: isKannada
          ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳ ಚಿತ್ರ-ಪ್ರಶ್ನೆ ಆಟ · ${lessonTitle}`
          : `All-Pages Textbook Challenge · ${lessonTitle}`,
        titleKn: 'ಪಠ್ಯಪುಸ್ತಕ ಪುಟಗಳ ಆಟ',
        gameType: availableImages.length > 0 ? 'picture_detective' : 'quiz_challenge',
        category: 'textbook_pages',
        sectionLabel: isKannada ? 'ಪಠ್ಯಪುಸ್ತಕದ ಎಲ್ಲಾ ಪುಟಗಳು' : 'All Textbook Pages Play',
        imageUrl: availableImages[0]?.storagePath,
        instructions: isKannada
          ? 'ಪಠ್ಯಪುಸ್ತಕದ ಎಲ್ಲಾ ಪುಟಗಳ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ಗುರುತಿಸಿ ಆಡಿ!'
          : 'Play through picture clues and activities from every textbook page in this chapter!',
        instructionsKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಎಲ್ಲಾ ಪುಟಗಳ ಆಟವನ್ನು ಆಡಿ!',
        sourcePages: coveredExPages.length > 0 ? coveredExPages : sourcePages,
        pairs: undefined,
        categories: undefined,
        classifyItems: undefined,
        wordItems: undefined,
        sequenceSteps: undefined,
        quizQuestions: autoQuizExs.slice(0, 8).map((ex, qIdx) => {
          const exImg = ex.sourcePage
            ? availableImages.find((img) => img.pageNumber === ex.sourcePage)
            : undefined;
          const opts = ex.options || [];
          const ans = ex.correctAnswer || '';
          return {
            prompt: ex.originalQuestion,
            options: shuffleServerMcqOptions(opts, ans, `game-pages-quiz-${qIdx}`) || opts,
            correctAnswer: ans,
            explanation: `From Page ${ex.sourcePage || '?'}: ${ex.sectionTitle}`,
            imageUrl: exImg?.storagePath,
          };
        }),
      });
    }

    const uncoveredMatchPairs = (uncoveredExs.length > 0 ? uncoveredExs : textbookExercises)
      .flatMap((ex) => (Array.isArray(ex.matchPairs) ? ex.matchPairs.map((mp) => ({ ...mp, page: ex.sourcePage })) : []))
      .filter((mp) => mp.left && mp.right);
    if (uncoveredMatchPairs.length >= 3 && uncoveredExs.some((ex) => Array.isArray(ex.matchPairs))) {
      const matchPages = Array.from(
        new Set(uncoveredMatchPairs.map((m) => m.page).filter((p): p is number => typeof p === 'number'))
      ).sort((a, b) => a - b);
      validGames.push({
        id: `game-pages-match-${crypto.randomBytes(2).toString('hex')}`,
        title: isKannada
          ? `ಪಠ್ಯಪುಸ್ತಕದ ಚಿತ್ರ-ಪದ ಜೋಡಣೆ · ${lessonTitle}`
          : `Textbook Pages Match Mania · ${lessonTitle}`,
        titleKn: 'ಪಠ್ಯಪುಸ್ತಕದ ಜೋಡಣೆ ಆಟ',
        gameType: 'matching_challenge',
        category: 'textbook_pages',
        sectionLabel: isKannada ? 'ಪುಟಗಳ ಜೋಡಣೆ ಆಟ' : 'Textbook Page Match',
        imageUrl: availableImages[0]?.storagePath,
        instructions: isKannada
          ? 'ಪಠ್ಯಪುಸ್ತಕದ ಪುಟಗಳಲ್ಲಿರುವ ಚಿತ್ರ ಮತ್ತು ಪದಗಳನ್ನು ಜೋಡಿಸಿ!'
          : 'Match the pairs extracted from your textbook activity pages!',
        instructionsKn: 'ಪುಟಗಳ ಜೋಡಿಗಳನ್ನು ಹೊಂದಿಸಿ ಆಡಿ!',
        sourcePages: matchPages.length > 0 ? matchPages : sourcePages,
        pairs: uncoveredMatchPairs.slice(0, 6).map((m) => ({ left: m.left, right: m.right })),
        categories: undefined,
        classifyItems: undefined,
        wordItems: undefined,
        sequenceSteps: undefined,
        quizQuestions: undefined,
      });
    }

    // Ensure EVERY major LBA section/type has a playful interactive game when LBA items exist!
    if (lbaItems.length >= 2) {
      const hasLbaQuizGame = validGames.some((g) =>
        `${g.sectionLabel || ''} ${g.title}`.toLowerCase().includes('lba')
      );

      // 1) LBA Match Mania from any matching or short-answer/one-word LBA items
      const lbaPairs: Array<{ left: string; right: string }> = [];
      for (const item of lbaItems) {
        if (item.verifiedAnswer && item.originalQuestionText.length <= 95 && item.verifiedAnswer.length <= 60) {
          lbaPairs.push({
            left: item.originalQuestionText.replace(/^\d+[\.\)]\s*/, '').slice(0, 80),
            right: item.verifiedAnswer.slice(0, 60),
          });
        }
      }
      const hasLbaMatchGame = validGames.some(
        (g) =>
          (g.gameType === 'matching_challenge' || g.gameType === 'memory_cards') &&
          `${g.sectionLabel || ''} ${g.title}`.toLowerCase().includes('lba')
      );
      if (!hasLbaMatchGame && lbaPairs.length >= 3) {
        validGames.push({
          id: `game-lba-match-${crypto.randomBytes(2).toString('hex')}`,
          title: isKannada ? `ಎಲ್.ಬಿ.ಎ ಹೊಂದಿಸಿ ಆಡಿ · ${lessonTitle}` : `LBA Match & Play · ${lessonTitle}`,
          titleKn: 'ಎಲ್.ಬಿ.ಎ ಹೊಂದಿಸಿ ಆಡಿ',
          gameType: 'matching_challenge',
          category: 'lba_play',
          sectionLabel: isKannada ? 'ಎಲ್.ಬಿ.ಎ ಆಟ · ಹೊಂದಾಣಿಕೆ' : 'LBA Play · Match Activity',
          imageUrl: availableImages[0]?.storagePath,
          instructions: isKannada
            ? 'ಎಡಭಾಗದ ಕಾರ್ಡ್ ಒತ್ತಿ ಮತ್ತು ಬಲಭಾಗದ ಸರಿಯಾದ ಉತ್ತರದೊಂದಿಗೆ ಜೋಡಿಸಿ!'
            : 'Tap a card on the left and match it with its partner on the right!',
          instructionsKn: 'ಎಡಭಾಗದ ಕಾರ್ಡ್ ಮತ್ತು ಸರಿಯಾದ ಉತ್ತರವನ್ನು ಜೋಡಿಸಿ ಆಡಿ!',
          sourcePages,
          pairs: lbaPairs.slice(0, 6),
          categories: undefined,
          classifyItems: undefined,
          wordItems: undefined,
          sequenceSteps: undefined,
          quizQuestions: undefined,
        });
      }

      // 2) LBA Word Builder from fill-in / one-word / jumbled LBA items with single-word answers (English or Kannada)
      const lbaWordItems = lbaItems
        .filter((item) => {
          const ans = (item.verifiedAnswer || '').trim();
          return /^[a-zA-Z]{3,12}$/.test(ans) || (/^[\u0C80-\u0CFF]{2,16}$/.test(ans) && !/\s/.test(ans));
        })
        .slice(0, 6)
        .map((item) => {
          const rawAns = (item.verifiedAnswer || '').trim();
          const formattedWord = /^[a-zA-Z]+$/.test(rawAns) ? rawAns.toUpperCase() : rawAns;
          return {
            word: formattedWord,
            clue: item.originalQuestionText.slice(0, 140),
            clueKn: isKannada ? item.originalQuestionText.slice(0, 140) : undefined,
            missingPattern: undefined,
            imageUrl: undefined,
          };
        });
      const hasLbaWordGame = validGames.some(
        (g) =>
          (g.gameType === 'jumbled_words' || g.gameType === 'missing_letters' || g.gameType === 'fill_missing_word') &&
          (`${g.sectionLabel || ''} ${g.title}`.toLowerCase().includes('lba') ||
            `${g.sectionLabel || ''} ${g.title}`.includes('ಎಲ್.ಬಿ.ಎ'))
      );
      if (!hasLbaWordGame && lbaWordItems.length >= 3) {
        validGames.push({
          id: `game-lba-word-${crypto.randomBytes(2).toString('hex')}`,
          title: isKannada ? `ಎಲ್.ಬಿ.ಎ ಪದ ಕಟ್ಟುವ ಆಟ · ${lessonTitle}` : `LBA Word Builder · ${lessonTitle}`,
          titleKn: 'ಎಲ್.ಬಿ.ಎ ಪದ ಕಟ್ಟುವ ಆಟ',
          gameType: 'jumbled_words',
          category: 'lba_play',
          sectionLabel: isKannada ? 'ಎಲ್.ಬಿ.ಎ ಆಟ · ಪದ ರಚನೆ' : 'LBA Play · Word Hunt',
          imageUrl: availableImages[1 % Math.max(1, availableImages.length)]?.storagePath,
          instructions: isKannada
            ? 'ಅಕ್ಷರಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಒತ್ತಿ ಪದವನ್ನು ರಚಿಸಿ!'
            : 'Tap the letter tiles in the right order to solve each LBA clue!',
          instructionsKn: 'ಅಕ್ಷರಗಳನ್ನು ಸರಿಯಾಗಿ ಜೋಡಿಸಿ ಪದವನ್ನು ರಚಿಸಿ!',
          sourcePages,
          pairs: undefined,
          categories: undefined,
          classifyItems: undefined,
          wordItems: lbaWordItems,
          sequenceSteps: undefined,
          quizQuestions: undefined,
        });
      }

      // 3) LBA Super Play Challenge from MCQ / True-False LBA items
      if (!hasLbaQuizGame) {
        const lbaQuizQs = lbaItems
          .filter((item) => item.verifiedAnswer && (item.options?.length || 0) >= 2)
          .slice(0, 8)
          .map((item, qIdx) => {
            const opts = item.options || [];
            const ans = item.verifiedAnswer || '';
            return {
              prompt: item.originalQuestionText,
              options: shuffleServerMcqOptions(opts, ans, `game-lba-${item.originalQuestionNumber}-${qIdx}`) || opts,
              correctAnswer: ans,
              explanation: isKannada
                ? `ಭೇಷ್! ಪ್ರಶ್ನೆ ${item.originalQuestionNumber} ಕ್ಕೆ ಸರಿಯಾಗಿ ಉತ್ತರಿಸಿದ್ದೀರಿ.`
                : `Awesome! You solved LBA Q.${item.originalQuestionNumber}.`,
              imageUrl: availableImages[0]?.storagePath,
            };
          });
        if (lbaQuizQs.length >= 2) {
          validGames.push({
            id: `game-lba-${crypto.randomBytes(2).toString('hex')}`,
            title: isKannada ? `ಎಲ್.ಬಿ.ಎ ಸೂಪರ್ ಸವಾಲು · ${lessonTitle}` : `LBA Super Challenge · ${lessonTitle}`,
            titleKn: 'ಎಲ್.ಬಿ.ಎ ಆಟದ ಸವಾಲು',
            gameType: 'quiz_challenge',
            category: 'lba_play',
            sectionLabel: isKannada ? 'ಎಲ್.ಬಿ.ಎ ಆಟ · ತ್ವರಿತ ಆಯ್ಕೆ' : 'LBA Play · Quick Tap',
            imageUrl: availableImages[0]?.storagePath,
            instructions: isKannada
              ? 'ಎಲ್.ಬಿ.ಎ ಪ್ರಶ್ನೆಗಳನ್ನು ಆಟದ ರೀತಿಯಲ್ಲಿ ಸಂತೋಷದಿಂದ ಉತ್ತರಿಸಿ ನಕ್ಷತ್ರ ಗಳಿಸಿ!'
              : 'Play through LBA questions in a fun game mode — earn stars with every right tap!',
            instructionsKn: 'ಎಲ್.ಬಿ.ಎ ಪ್ರಶ್ನೆಗಳನ್ನು ಆಟದ ರೀತಿಯಲ್ಲಿ ಸಂತೋಷದಿಂದ ಕಲಿಯಿರಿ!',
            sourcePages,
            pairs: undefined,
            categories: undefined,
            classifyItems: undefined,
            wordItems: undefined,
            sequenceSteps: undefined,
            quizQuestions: lbaQuizQs,
          });
        }
      }
    }

    res.json({ games: validGames });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Game generation failed.');
  }
}

// =============================================================================
// 4. ANALYSE LBA DOCUMENT (100% ZERO-MISS EXTRACTION, STRICT NO MARKS/DIFFICULTY/LO CODES)
// =============================================================================

const LBA_STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'unit', 'lesson',
  'chapter', 'poem', 'story', 'part', 'book', 'class', 'grade', 'page',
  'pages', 'english', 'kannada', 'maths', 'mathematics', 'science', 'evs',
]);

function normalizeSearchText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * When a full LBA PDF (e.g. 50–150 pages) is provided for a specific lesson,
 * smartly locates EVERY page belonging to that lesson (+ adjacent continuation pages
 * and any Answer Key pages at the back of the book) so Gemini gets 100% UNTRUNCATED text.
 */
function selectLessonTargetedLbaPages(
  lbaPages: PageInput[],
  lessonTitle: string,
  lessonTitleKn: string,
  unitTitle: string,
  unitNumber?: number
): PageInput[] {
  if (lbaPages.length <= 12) return lbaPages;
  const cleanLesson = normalizeSearchText(lessonTitle);
  const cleanLessonKn = normalizeSearchText(lessonTitleKn);
  const cleanUnit = normalizeSearchText(unitTitle);
  if (!cleanLesson && !cleanLessonKn && !cleanUnit) return lbaPages;

  const keywords = Array.from(
    new Set(
      [...cleanLesson.split(' '), ...cleanLessonKn.split(' '), ...cleanUnit.split(' ')]
        .filter((w) => w.length >= 3 && !LBA_STOPWORDS.has(w))
    )
  );

  const sorted = [...lbaPages].sort((a, b) => a.pageNumber - b.pageNumber);
  const totalCount = sorted.length;

  const scores = sorted.map((page, idx) => {
    const rawText = page.text || '';
    const norm = normalizeSearchText(rawText);
    const topLinesNorm = normalizeSearchText(rawText.split('\n').slice(0, 7).join(' '));
    let score = 0;

    // Ignore table of contents pages in the first 6 pages as primary anchors
    const isTocPage =
      idx < 6 &&
      /(?:table of contents|contents|index|ಪರಿವಿಡಿ|ಅನುಕ್ರಮಣಿಕೆ)/i.test(rawText);

    if (cleanLesson && cleanLesson.length >= 3 && norm.includes(cleanLesson)) {
      score += isTocPage ? 15 : 100;
      if (!isTocPage && topLinesNorm.includes(cleanLesson)) score += 50;
    }
    if (cleanLessonKn && cleanLessonKn.length >= 2 && norm.includes(cleanLessonKn)) {
      score += isTocPage ? 15 : 100;
      if (!isTocPage && topLinesNorm.includes(cleanLessonKn)) score += 50;
    }
    if (cleanUnit && cleanUnit.length >= 4 && norm.includes(cleanUnit)) {
      score += isTocPage ? 10 : 45;
      if (!isTocPage && topLinesNorm.includes(cleanUnit)) score += 25;
    }
    if (unitNumber && !isTocPage) {
      const unitRegex = new RegExp(`(?:unit|chapter|lesson|ಘಟಕ|ಪಾಠ)\\s*[-:.]?\\s*${unitNumber}\\b`, 'i');
      if (unitRegex.test(rawText.split('\n').slice(0, 8).join(' '))) {
        score += 35;
      }
    }

    let kwHits = 0;
    for (const kw of keywords) {
      if (norm.includes(kw)) kwHits++;
    }
    score += Math.min(48, kwHits * 12);

    const isAnswerKey =
      idx >= Math.floor(totalCount * 0.65) &&
      /(?:answer\s*key|key\s*answers?|model\s*answers?|solutions?|ಉತ್ತರಗಳು|ಮಾದರಿ\s*ಉತ್ತರ)/i.test(rawText);

    return { idx, page, score, isAnswerKey };
  });

  // Pick strong lesson anchor pages (direct title match >= 80, or top keyword matches >= 30)
  const strongAnchors = scores.filter((s) => !s.isAnswerKey && s.score >= 80);
  const anchors =
    strongAnchors.length > 0
      ? strongAnchors
      : scores
          .filter((s) => !s.isAnswerKey && s.score >= 30)
          .sort((a, b) => b.score - a.score)
          .slice(0, 4);

  if (anchors.length === 0) {
    return lbaPages;
  }

  const chosenIndices = new Set<number>();
  for (const anchor of anchors) {
    // Include 1 page before (for section intro) and up to 5 pages after (multi-page LBA lesson worksheets)
    const startIdx = Math.max(0, anchor.idx - 1);
    const endIdx = Math.min(totalCount - 1, anchor.idx + 5);
    for (let i = startIdx; i <= endIdx; i++) {
      chosenIndices.add(i);
    }
  }

  // Also include up to 4 relevant Answer Key pages if present at the back of the LBA PDF
  const answerKeyMatches = scores
    .filter((s) => s.isAnswerKey)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  for (const ak of answerKeyMatches) {
    chosenIndices.add(ak.idx);
  }

  const selected = Array.from(chosenIndices)
    .sort((a, b) => a - b)
    .slice(0, 26)
    .map((i) => sorted[i]);

  return selected.length > 0 ? selected : lbaPages;
}

export async function handleAnalyzeLba(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      lessonTitle?: string;
      lessonTitleKn?: string;
      unitTitle?: string;
      unitNumber?: number;
      lbaDocumentId?: string;
      lbaPages?: PageInput[];
      textbookPages?: PageInput[];
      availableLbaImages?: ImageCatalogInput[];
    };

    const className = String(body.className || 'Class 1');
    const subjectName = String(body.subjectName || 'Subject');
    const lessonTitle = String(body.lessonTitle || '');
    const lessonTitleKn = String(body.lessonTitleKn || '');
    const unitTitle = String(body.unitTitle || '');
    const unitNumber = body.unitNumber ? Number(body.unitNumber) : undefined;
    const lbaDocumentId = String(body.lbaDocumentId || 'lba-doc');
    const lbaPages = Array.isArray(body.lbaPages) ? body.lbaPages : [];
    const textbookPages = Array.isArray(body.textbookPages) ? body.textbookPages : [];
    const availableLbaImages = Array.isArray(body.availableLbaImages) ? body.availableLbaImages : [];

    if (lbaPages.length === 0) {
      res.status(400).json({ error: 'No extracted LBA pages were provided for the selected page range.' });
      return;
    }

    // Smart whole-book LBA page targeting so EVERY question for this lesson reaches Gemini UNTRUNCATED!
    const targetedLbaPages = selectLessonTargetedLbaPages(
      lbaPages,
      lessonTitle,
      lessonTitleKn,
      unitTitle,
      unitNumber
    );
    const targetedPageSet = new Set(targetedLbaPages.map((p) => p.pageNumber));
    const targetedImages =
      availableLbaImages.filter((i) => targetedPageSet.has(i.pageNumber)).length > 0
        ? availableLbaImages.filter((i) => targetedPageSet.has(i.pageNumber))
        : availableLbaImages;

    // Generous page budget (62k chars, 5.2k/page) so 100% of lesson LBA questions are preserved verbatim
    const { digest: lbaDigest, unreadablePages } = buildCompactPagesDigest(targetedLbaPages, 62000, 5200);
    const tbDigest = textbookPages.length > 0 ? buildCompactPagesDigest(textbookPages, 18000, 1800).digest : '';
    const imageList = targetedImages
      .slice(0, 40)
      .map((i) => `- imageId="${i.imageId}" (Page ${i.pageNumber})`)
      .join('\n');

    const isKannada = isKannadaSubjectRequest(subjectName);
    const kannadaLbaRule = isKannada
      ? `\n6. KANNADA-LANGUAGE LBA RULE: This is a Kannada LBA assessment. Preserve EVERY sectionTitle, originalQuestionText, options, wordBank, matchPairs, verifiedAnswer, acceptedAnswers, and guidance strictly in Kannada Unicode script (do NOT translate into English).`
      : '';

    const systemInstruction = `You are a Karnataka LBA (Lesson-Based Assessment) analyst for SMART LEARN AI (${className} ${subjectName}).
Extract EVERY SINGLE actual LBA question present in the provided LBA pages${lessonTitle ? ` belonging to "${lessonTitle}"${lessonTitleKn ? ` (${lessonTitleKn})` : ''} (NEVER stop at 8 or 10 questions — extract 100% of ALL questions across EVERY section of this lesson in the LBA book!)` : ''}.

ABSOLUTE STRICT LBA RULES:
1. ZERO-MISS EXTRACTION: Extract 100% of ALL questions for this lesson across every heading/section (e.g., Match the Following, Fill in the Blanks, Choose the Correct Answer, True/False, Picture Questions, Jumbled Words, Missing Letters, One-Word Answers, Short Answers, Reading/Writing/Speaking Activities). NEVER skip or truncate questions, and NEVER invent fake questions not in the LBA pages.${kannadaLbaRule}
2. COMPLETELY IGNORE AND STRIP:
   - Easy / Medium / Difficult / Average labels or difficulty codes
   - Printed marks (e.g. "1 mark", "(2M)")
   - Learning Outcome codes (e.g. LO 1.1, KALIKA codes)
   - Competency codes
   Do NOT include any of those fields or strings in the output.
3. Preserve each question's clean "sectionTitle" (e.g., "I. Choose the Correct Answer", "II. Fill in the Blanks", "III. Match the Following", "IV. Picture Activity", "V. Answer the Following" — stripped of marks/LO/difficulty!), "originalQuestionNumber" (e.g. "1", "2(a)", "II.3"), and clean "originalQuestionText".
4. Make every question FUN and INTERACTIVE by choosing the best "interactionType":
   "multiple_choice", "true_false", "fill_in_blanks", "matching", "jumbled_words", "missing_letters", "picture_question", "sequencing", "one_word", "reading_comprehension", "writing", "speaking".
   - For "fill_in_blanks" with young learners, include a helpful "wordBank" whenever options/words exist on the page or in the lesson!
   - For "jumbled_words" / "missing_letters", ALWAYS populate "targetWord" so the student gets playful letter tiles!
   - For "matching", populate "matchPairs": [{"left": "...", "right": "..."}].
   - For "picture_question", select the matching "selectedImageId" from AVAILABLE LBA IMAGES.
5. Apply the 5-LEVEL ANSWER VERIFICATION PROTOCOL accurately:
   - "LEVEL_1_SOURCE_KEY": Exact answer key is explicitly printed in the LBA pages -> needsTeacherReview: false.
   - "LEVEL_2_TEXTBOOK_VERIFIED": Objective answer directly verified against the provided textbook pages or elementary lesson facts (spelling, matching, counting, naming animals/objects from the lesson) -> needsTeacherReview: false.
   - "LEVEL_3_AI_PROPOSED": Only use when the answer is genuinely uncertain or missing from both LBA key and textbook -> set needsTeacherReview: true.
   - "LEVEL_4_ACCEPTED_ANSWERS": Short answer with several valid phrasings -> include acceptedAnswers array and set needsTeacherReview: false if clearly verified by the textbook.
   - "LEVEL_5_SUBJECTIVE_REVIEW": Open creative writing, speaking, or drawing question -> set needsTeacherReview: true.
   - "NEEDS_TEACHER_REVIEW": Unreadable or ambiguous question -> set verifiedAnswer: "" and needsTeacherReview: true.

Return strict JSON:
{
  "lbaItems": [
    {
      "sectionTitle": "Section heading (clean, no marks/LO/difficulty)",
      "originalQuestionNumber": "1",
      "originalQuestionText": "Exact question text without marks/difficulty/LO codes",
      "instructions": "Short friendly instruction for the child",
      "passage": "Optional reading passage if reading_comprehension",
      "interactionType": "multiple_choice",
      "options": ["A", "B", "C", "D"],
      "wordBank": ["optional"],
      "matchPairs": [{"left": "...", "right": "..."}],
      "sequenceItems": ["step 1", "step 2"],
      "targetWord": "optional for jumbled_words or missing_letters",
      "selectedImageId": "optional matching imageId",
      "sourcePage": 1,
      "verificationLevel": "LEVEL_1_SOURCE_KEY" | "LEVEL_2_TEXTBOOK_VERIFIED" | "LEVEL_3_AI_PROPOSED" | "LEVEL_4_ACCEPTED_ANSWERS" | "LEVEL_5_SUBJECTIVE_REVIEW" | "NEEDS_TEACHER_REVIEW",
      "verifiedAnswer": "string",
      "acceptedAnswers": ["string"],
      "explanation": "Warm, encouraging explanation of why the answer is right",
      "explanationKn": "Kannada explanation",
      "needsTeacherReview": boolean
    }
  ]
}`;

    const userPrompt = `Class: ${className} | Subject: ${subjectName}${lessonTitle ? ` | Lesson Focus: ${lessonTitle}` : ''}

AVAILABLE LBA IMAGES:
${imageList || '(None)'}

SELECTED LBA DOCUMENT PAGES:
${lbaDigest}
${tbDigest ? `\nREFERENCE TEXTBOOK PAGES (for Level 2 answer verification):\n${tbDigest}` : ''}`;

    const raw = await generateStructuredJson<{ lbaItems?: Array<Record<string, unknown>> }>(
      systemInstruction,
      userPrompt,
      ThinkingLevel.MEDIUM
    );

    const imgMap = new Map(availableLbaImages.map((i) => [i.imageId, i]));
    const firstLbaPage = lbaPages[0].pageNumber;

    const lbaItems = (raw.lbaItems || [])
      .map((item, idx) => {
        const cleanQ = stripForbiddenLbaCodes(String(item.originalQuestionText || ''));
        const cleanSection = item.sectionTitle ? stripForbiddenLbaCodes(String(item.sectionTitle)) : undefined;
        const sourcePage = Number(item.sourcePage) || firstLbaPage;
        const level = String(item.verificationLevel || 'LEVEL_2_TEXTBOOK_VERIFIED');
        const interactionType = String(item.interactionType || 'one_word');
        const hasVerifiedAns =
          Boolean(item.verifiedAnswer && String(item.verifiedAnswer).trim()) ||
          (Array.isArray(item.matchPairs) && item.matchPairs.length > 0) ||
          (Array.isArray(item.sequenceItems) && item.sequenceItems.length > 0);

        const isAutoNeedsReview =
          level === 'NEEDS_TEACHER_REVIEW' ||
          level === 'LEVEL_5_SUBJECTIVE_REVIEW' ||
          (level === 'LEVEL_3_AI_PROPOSED' && !hasVerifiedAns) ||
          interactionType === 'writing' ||
          interactionType === 'speaking' ||
          unreadablePages.includes(sourcePage);

        const selImg =
          typeof item.selectedImageId === 'string' && imgMap.has(item.selectedImageId)
            ? imgMap.get(item.selectedImageId)
            : interactionType === 'picture_question'
            ? availableLbaImages.find((i) => i.pageNumber === sourcePage) || availableLbaImages[0]
            : undefined;

        const isVerifiedAutoApproved =
          level === 'LEVEL_1_SOURCE_KEY' ||
          level === 'LEVEL_2_TEXTBOOK_VERIFIED' ||
          (level === 'LEVEL_4_ACCEPTED_ANSWERS' && hasVerifiedAns);

        const rawItemOpts = Array.isArray(item.options)
          ? item.options.map((o) => stripForbiddenLbaCodes(String(o)))
          : undefined;
        const verifiedAns = item.verifiedAnswer ? String(item.verifiedAnswer).trim() : undefined;
        const lbaQId = `lba-q-${idx + 1}-${crypto.randomBytes(2).toString('hex')}`;

        return {
          id: lbaQId,
          sourceLbaDocumentId: lbaDocumentId,
          sourcePage,
          sectionTitle: cleanSection || undefined,
          originalQuestionNumber: String(item.originalQuestionNumber || `${idx + 1}`).slice(0, 24),
          originalQuestionText: cleanQ,
          instructions: item.instructions ? stripForbiddenLbaCodes(String(item.instructions)) : undefined,
          passage: item.passage ? String(item.passage) : undefined,
          interactionType,
          options: rawItemOpts ? shuffleServerMcqOptions(rawItemOpts, verifiedAns, lbaQId) : undefined,
          wordBank: Array.isArray(item.wordBank) ? item.wordBank.map(String) : undefined,
          matchPairs: Array.isArray(item.matchPairs) ? item.matchPairs : undefined,
          sequenceItems: Array.isArray(item.sequenceItems) ? item.sequenceItems.map(String) : undefined,
          targetWord: item.targetWord ? String(item.targetWord).trim() : undefined,
          imageUrl: selImg ? selImg.storagePath : undefined,
          imageLabel: selImg ? ('ORIGINAL_TEXTBOOK_IMAGE' as const) : undefined,
          verificationLevel: level,
          verifiedAnswer: verifiedAns,
          acceptedAnswers: Array.isArray(item.acceptedAnswers) ? item.acceptedAnswers.map(String) : undefined,
          explanation: String(item.explanation || 'Check the textbook lesson to review this concept.'),
          explanationKn: item.explanationKn ? String(item.explanationKn) : undefined,
          needsTeacherReview: isAutoNeedsReview || (Boolean(item.needsTeacherReview) && !isVerifiedAutoApproved),
          teacherApproved: isVerifiedAutoApproved && !isAutoNeedsReview,
        };
      })
      .filter((item) => item.originalQuestionText.length > 0);

    res.json({
      lbaItems,
      unreadablePages,
      matchedLbaPages: targetedLbaPages.map((p) => p.pageNumber),
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'LBA analysis failed.');
  }
}

// =============================================================================
// 5. GENERATE FINAL 30-MARK UNIT TEST (EXACTLY 30 MARKS, SUBJECT-ADAPTED)
// =============================================================================

export async function handleGenerateUnitTest(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      lessonTitle?: string;
      pedagogyProfile?: ServerPedagogyProfile;
      lessonContentSummary?: string;
      sourcePages?: number[];
    };

    const className = String(body.className || 'Class 1');
    const gradeNumber = Math.max(1, Math.min(12, Number(body.gradeNumber) || 1));
    const subjectName = String(body.subjectName || 'Subject');
    const lessonTitle = String(body.lessonTitle || 'Lesson');
    const pedagogy = body.pedagogyProfile || inferSubjectPedagogy(subjectName);

    const patternGuide =
      pedagogy.pedagogyType === 'mathematics'
        ? `MATHEMATICS 30-MARK PATTERN:
- Section A: Concept Understanding (6 marks: 6 x 1-mark MCQ / True-False)
- Section B: Calculations & Fill-ins (6 marks: 6 x 1-mark numerical / fill_in_blanks)
- Section C: Worked Problems (8 marks: 4 x 2-mark numerical / matching)
- Section D: Application & Reasoning (10 marks: 2 x 3-mark + 1 x 4-mark writing_application / short_answer)`
        : pedagogy.pedagogyType === 'science_evs'
        ? `SCIENCE / EVS 30-MARK PATTERN:
- Section A: Concept Understanding (6 marks: 6 x 1-mark MCQ / True-False)
- Section B: Identification & Fill-ins (6 marks: 6 x 1-mark fill_in_blanks)
- Section C: Classification & Matching (8 marks: 4 x 2-mark matching / short_answer)
- Section D: Explanation & Everyday Application (10 marks: 2 x 3-mark + 1 x 4-mark writing_application)`
        : pedagogy.pedagogyType === 'social_science'
        ? `SOCIAL SCIENCE 30-MARK PATTERN:
- Section A: Concepts & Facts (6 marks: 6 x 1-mark MCQ / True-False)
- Section B: Places, People & Events (6 marks: 6 x 1-mark fill_in_blanks)
- Section C: Timeline & Connections (8 marks: 4 x 2-mark matching / short_answer)
- Section D: Explanation & Application (10 marks: 2 x 3-mark + 1 x 4-mark writing_application)`
        : pedagogy.pedagogyType === 'language'
        ? `LANGUAGE 30-MARK PATTERN:
- Section A: Vocabulary & Word Meaning (6 marks: 6 x 1-mark MCQ / fill_in_blanks)
- Section B: Reading & Comprehension (8 marks: 4 x 2-mark MCQ / short_answer)
- Section C: Language Usage${pedagogy.includeGrammarSection ? ' & Grammar' : ' & Matching'} (6 marks: 6 x 1-mark MCQ / True-False / matching)
- Section D: Writing & Expression (10 marks: 2 x 3-mark + 1 x 4-mark writing_application, isSubjective: true)`
        : `GENERAL SUBJECT 30-MARK PATTERN:
- Section A: Core Concepts (8 marks: 8 x 1-mark MCQ / True-False)
- Section B: Key Terms & Fill-ins (6 marks: 6 x 1-mark fill_in_blanks)
- Section C: Short Answers & Matching (8 marks: 4 x 2-mark)
- Section D: Application & Reflection (8 marks: 2 x 4-mark writing_application, isSubjective: true)`;

    const isKannada = isKannadaSubjectRequest(subjectName);
    const kannadaUnitTestRule = isKannada
      ? `\n6. KANNADA-LANGUAGE UNIT TEST RULE (MANDATORY): Write EVERY field strictly in Kannada Unicode script — including title, titleKn, instructions, instructionsKn, sectionTitle (e.g., "ವಿಭಾಗ ಎ: ಪದಗಳು ಮತ್ತು ಅರ್ಥ", "ವಿಭಾಗ ಬಿ: ಓದು ಮತ್ತು ಗ್ರಹಿಕೆ", "ವಿಭಾಗ ಸಿ: ಭಾಷಾ ಬಳಕೆ ಮತ್ತು ಹೊಂದಾಣಿಕೆ", "ವಿಭಾಗ ಡಿ: ಬರಹ ಮತ್ತು ಅಭಿವ್ಯಕ್ತಿ"), prompt, promptKn, options, matchPairs, correctAnswer, acceptedAnswers, and rubricHint. Do NOT write English sentences in this Kannada Unit Test!`
      : '';

    const systemInstruction = `You are an assessment architect for SMART LEARN AI (${className}, Grade ${gradeNumber}, ${subjectName}).
Create a clean, application-structured 30-MARK UNIT TEST grounded STRICTLY in the provided lesson content.

${patternGuide}

STRICT RULES:
1. Total marks across ALL questions MUST equal EXACTLY 30!
2. Do NOT copy printed LBA marks, difficulty levels, or Learning Outcome codes.
3. No duplicated questions.
4. For objective questions ("multiple_choice", "true_false", "fill_in_blanks", "matching", "numerical"): provide verified correctAnswer (and acceptedAnswers or matchPairs) and set isSubjective: false.
5. For subjective writing/explanation/reasoning questions ("writing_application" or open "short_answer"): set isSubjective: true and provide a helpful teacher rubricHint.${kannadaUnitTestRule}

Return strict JSON:
{
  "title": "string",
  "titleKn": "string",
  "instructions": "string",
  "instructionsKn": "string",
  "questions": [
    {
      "sectionTitle": "Section A: ...",
      "marks": 1,
      "questionType": "multiple_choice" | "true_false" | "fill_in_blanks" | "matching" | "short_answer" | "numerical" | "writing_application",
      "prompt": "string",
      "promptKn": "string",
      "options": ["A", "B", "C", "D"],
      "matchPairs": [{"left": "...", "right": "..."}],
      "correctAnswer": "string",
      "acceptedAnswers": ["string"],
      "rubricHint": "Teacher grading hint for subjective questions",
      "isSubjective": boolean,
      "sourcePage": 1
    }
  ]
}`;

    const userPrompt = `Lesson: ${lessonTitle}
Class: ${className} (Grade ${gradeNumber}) | Subject: ${subjectName} | Pedagogy: ${pedagogy.pedagogyType}

VERIFIED LESSON SOURCE SUMMARY:
${String(body.lessonContentSummary || '').slice(0, 14000)}`;

    const raw = await generateStructuredJson<{
      title?: string;
      titleKn?: string;
      instructions?: string;
      instructionsKn?: string;
      questions?: RawUnitTestQuestion[];
    }>(systemInstruction, userPrompt, ThinkingLevel.MEDIUM);

    const unitTest = enforceExactly30Marks(raw, lessonTitle, isKannada);
    res.json({ unitTest });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Unit test generation failed.');
  }
}

// =============================================================================
// 6. SERVER-SIDE AUTHENTIC INDIAN NEURAL TTS (gemini-3.8-flash-tts, v1beta)
//    Persistent disk + memory cache & in-flight deduplication to prevent 429s
// =============================================================================

const ttsAudioCache = new Map<string, { wav: Buffer; createdAt: number }>();
const ttsInFlight = new Map<string, Promise<Buffer>>();
const ttsModelCooldownUntil = new Map<string, number>();
const MAX_TTS_CACHE_ITEMS = 120;
const TTS_DISK_CACHE_DIR = path.resolve(process.cwd(), '.data', 'tts-cache');
let ttsCacheDirReady = false;

function parseRetryAfterSeconds(rawMsg: string): number {
  const hMatch = rawMsg.match(/(\d+)\s*h/i);
  const mMatch = rawMsg.match(/(\d+)\s*m/i);
  const sMatch = rawMsg.match(/(\d+)\s*s/i);
  let total = 0;
  if (hMatch) total += Number(hMatch[1]) * 3600;
  if (mMatch) total += Number(mMatch[1]) * 60;
  if (sMatch) total += Number(sMatch[1]);
  if (total > 0) {
    return Math.min(Math.max(total, 60), 24 * 3600);
  }
  // Free-tier daily quota messages typically reset hours later; avoid hammering every click.
  if (/per\s+day|daily|free\s+tier/i.test(rawMsg)) {
    return 3600;
  }
  return 120;
}

function isTtsQuotaOrRateLimit(err: unknown): boolean {
  const status = (err as { status?: number; statusCode?: number })?.status ??
    (err as { statusCode?: number })?.statusCode;
  if (status === 429) return true;
  const msg = extractRawErrorMessage(err);
  return isQuotaError(msg) || /rate\s*limit|quota\s*exceeded/i.test(msg);
}

function markTtsModelCooldown(model: string, err: unknown): number {
  const msg = extractRawErrorMessage(err);
  const retrySec = parseRetryAfterSeconds(msg);
  const until = Date.now() + retrySec * 1000;
  const existing = ttsModelCooldownUntil.get(model) || 0;
  if (until > existing) {
    ttsModelCooldownUntil.set(model, until);
  }
  return retrySec;
}

function getAvailableTtsModels(): string[] {
  const now = Date.now();
  // Try lighter/higher-quota fallback model alongside primary, skipping any model currently in cooldown.
  const ordered = [TTS_MODEL, TTS_FALLBACK_MODEL];
  return ordered.filter((m) => (ttsModelCooldownUntil.get(m) || 0) <= now);
}

function getMinTtsRetryAfterSeconds(): number {
  const now = Date.now();
  const remaining = [TTS_MODEL, TTS_FALLBACK_MODEL]
    .map((m) => Math.ceil(((ttsModelCooldownUntil.get(m) || 0) - now) / 1000))
    .filter((s) => s > 0);
  if (remaining.length === 0) return 0;
  return Math.min(...remaining);
}

async function ensureTtsCacheDir(): Promise<void> {
  if (ttsCacheDirReady) return;
  try {
    await fsp.mkdir(TTS_DISK_CACHE_DIR, { recursive: true });
    ttsCacheDirReady = true;
  } catch {
    // Non-fatal: continue with in-memory cache only
  }
}

async function readTtsCache(cacheKey: string): Promise<Buffer | null> {
  const mem = ttsAudioCache.get(cacheKey);
  if (mem) return mem.wav;
  try {
    const filePath = path.join(TTS_DISK_CACHE_DIR, `${cacheKey}.wav`);
    const buf = await fsp.readFile(filePath);
    if (buf.length > 44) {
      rememberTtsMemory(cacheKey, buf);
      return buf;
    }
  } catch {
    // Cache miss
  }
  return null;
}

function rememberTtsMemory(cacheKey: string, wav: Buffer): void {
  if (ttsAudioCache.size >= MAX_TTS_CACHE_ITEMS) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(cacheKey, { wav, createdAt: Date.now() });
}

async function writeTtsCache(cacheKey: string, wav: Buffer): Promise<void> {
  rememberTtsMemory(cacheKey, wav);
  try {
    await ensureTtsCacheDir();
    const filePath = path.join(TTS_DISK_CACHE_DIR, `${cacheKey}.wav`);
    await fsp.writeFile(filePath, wav);
  } catch {
    // Non-fatal disk write error
  }
}

async function synthesizeWithModel(
  model: string,
  text: string,
  lang: 'en-IN' | 'kn-IN' | 'hi-IN',
  voiceName: string,
  styleDesc: string
): Promise<Buffer> {
  const ttsClient = getTtsClient();
  const interaction = await ttsClient.interactions.create({
    model,
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style: styleDesc,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: lang,
          voice: voiceName,
        },
      ],
    },
    store: false,
  });

  const base64Audio = interaction.output_audio?.data;
  if (!base64Audio) {
    throw new Error(`TTS model ${model} did not return audio data.`);
  }
  return Buffer.from(base64Audio, 'base64');
}

export function handleTtsStatus(_req: Request, res: Response): void {
  const configured = Boolean(getApiKey());
  const availableModels = getAvailableTtsModels();
  const retryAfterSeconds = getMinTtsRetryAfterSeconds();
  const quotaLimited = configured && availableModels.length === 0;
  res.json({
    configured,
    quotaLimited,
    retryAfterSeconds: quotaLimited ? retryAfterSeconds : 0,
    provider: configured
      ? quotaLimited
        ? 'Indian Device Voice (AI Voice Daily Limit Reached)'
        : 'Indian Neural Voice (en-IN / kn-IN)'
      : 'Indian Device Voice Only',
    voices: configured
      ? [
          {
            id: 'neural-en-in-female',
            label: 'Indian English — Female (Karnataka Teacher)',
            lang: 'en-IN',
            gender: 'female',
            prebuiltVoiceName: 'Kore',
          },
          {
            id: 'neural-en-in-male',
            label: 'Indian English — Male (Karnataka Teacher)',
            lang: 'en-IN',
            gender: 'male',
            prebuiltVoiceName: 'Charon',
          },
          {
            id: 'neural-kn-in-female',
            label: 'Kannada — Female Voice',
            lang: 'kn-IN',
            gender: 'female',
            prebuiltVoiceName: 'Zephyr',
          },
          {
            id: 'neural-kn-in-male',
            label: 'Kannada — Male Voice',
            lang: 'kn-IN',
            gender: 'male',
            prebuiltVoiceName: 'Puck',
          },
          {
            id: 'neural-hi-in-female',
            label: 'Hindi — Female Voice',
            lang: 'hi-IN',
            gender: 'female',
            prebuiltVoiceName: 'Kore',
          },
          {
            id: 'neural-hi-in-male',
            label: 'Hindi — Male Voice',
            lang: 'hi-IN',
            gender: 'male',
            prebuiltVoiceName: 'Fenrir',
          },
        ]
      : [],
  });
}

export async function handleTtsSpeak(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as {
      text?: string;
      lang?: string;
      voiceName?: string;
      speed?: 'slow' | 'normal';
      mode?: 'speech' | 'poem';
      cacheOnly?: boolean;
    };

    const mode = body.mode === 'poem' ? 'poem' : 'speech';
    const text = String(body.text || '').trim().slice(0, 1200);
    if (!text) {
      res.status(400).json({ error: 'Text is required for voice reading.' });
      return;
    }

    // Strictly normalize all English requests to Indian English (en-IN).
    const rawLang = String(body.lang || 'en-IN').toLowerCase().trim();
    const isKn = rawLang.startsWith('kn');
    const isHi = rawLang.startsWith('hi');
    const lang: 'en-IN' | 'kn-IN' | 'hi-IN' = isKn ? 'kn-IN' : isHi ? 'hi-IN' : 'en-IN';

    const allowedVoices = new Set(['Kore', 'Charon', 'Zephyr', 'Puck', 'Fenrir']);
    const defaultVoice = isKn ? 'Zephyr' : 'Kore';
    const voiceName = allowedVoices.has(String(body.voiceName || ''))
      ? String(body.voiceName)
      : defaultVoice;
    const isMaleVoice = voiceName === 'Charon' || voiceName === 'Puck' || voiceName === 'Fenrir';
    const genderDesc = isMaleVoice ? 'male' : 'female';
    const speed = body.speed === 'slow' ? 'slow' : 'normal';

    const cacheKey = crypto
      .createHash('sha256')
      .update(`v3|${TTS_MODEL}|${mode}|${lang}|${voiceName}|${speed}|${text}`)
      .digest('hex');

    const cached = await readTtsCache(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-TTS-Cache', 'hit');
      res.send(cached);
      return;
    }

    const availableModels = getAvailableTtsModels();
    if (body.cacheOnly || availableModels.length === 0) {
      const retryAfterSeconds = getMinTtsRetryAfterSeconds() || 1800;
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        fallbackToDevice: true,
        code: 'TTS_QUOTA_EXCEEDED',
        retryAfterSeconds,
        message: 'AI voice daily free-tier limit reached. Using your device voice instead.',
      });
      return;
    }

    // Pure positive phonetic accent direction (avoid negative words like "American/British" that bleed into style)
    const styleDesc =
      mode === 'poem'
        ? isKn
          ? speed === 'slow'
            ? `Joyful, gentle Karnataka Indian ${genderDesc} primary school music teacher singing and reciting a Kannada children’s poem slowly with sweet melodic rhythm, musical lilt, and clear line pauses for young children`
            : `Joyful, melodic Karnataka Indian ${genderDesc} primary school music teacher singing and reciting a Kannada children’s poem rhythmically like a cheerful classroom song`
          : isHi
            ? speed === 'slow'
              ? `Joyful, gentle Indian ${genderDesc} primary school music teacher singing and reciting a Hindi children’s poem slowly with sweet melodic rhythm and clear pauses for young children`
              : `Joyful, melodic Indian ${genderDesc} primary school music teacher singing and reciting a Hindi children’s poem rhythmically like a cheerful classroom song`
            : speed === 'slow'
              ? `Joyful, gentle native South Indian ${genderDesc} primary school teacher from Bengaluru, Karnataka, reciting and softly singing a children’s rhyme slowly in authentic Indian English with soft retroflex t and d, gently rolled r, syllable-timed Indian cadence, sweet melodic rhythm, and clear pauses`
              : `Joyful, melodic native South Indian ${genderDesc} primary school teacher from Bengaluru, Karnataka, reciting and singing a children’s nursery rhyme in authentic Indian English with soft retroflex t and d, gently rolled r, syllable-timed Indian cadence, and cheerful Indian classroom warmth`
        : isKn
          ? speed === 'slow'
            ? `Warm, patient Karnataka Indian ${genderDesc} primary school teacher speaking natural Kannada slowly and clearly for young children`
            : `Warm, clear Karnataka Indian ${genderDesc} primary school teacher speaking natural Kannada for children`
          : isHi
            ? speed === 'slow'
              ? `Warm, patient Indian ${genderDesc} primary school teacher speaking natural Hindi slowly and clearly for young children`
              : `Warm, clear Indian ${genderDesc} primary school teacher speaking natural Hindi for children`
            : speed === 'slow'
              ? `Warm, patient native South Indian ${genderDesc} primary school teacher from Bengaluru, Karnataka, speaking slowly and clearly in authentic Indian English with soft retroflex t and d, gently rolled r, clear syllable-timed Indian rhythm, and gentle classroom kindness`
              : `Warm, native South Indian ${genderDesc} primary school teacher from Bengaluru, Karnataka, speaking clearly in authentic Indian English with soft retroflex t and d, gently rolled r, clear syllable-timed Indian rhythm, and gentle classroom warmth`;

    let pending = ttsInFlight.get(cacheKey);
    if (!pending) {
      pending = (async () => {
        let lastErr: unknown = null;
        for (const model of availableModels) {
          try {
            const wav = await synthesizeWithModel(model, text, lang, voiceName, styleDesc);
            await writeTtsCache(cacheKey, wav);
            return wav;
          } catch (err) {
            lastErr = err;
            if (isTtsQuotaOrRateLimit(err)) {
              markTtsModelCooldown(model, err);
              continue; // Skip immediately to fallback model if available
            }
          }
        }
        throw lastErr || new Error('Unable to synthesize voice audio.');
      })();
      ttsInFlight.set(cacheKey, pending);
      pending.finally(() => {
        ttsInFlight.delete(cacheKey);
      });
    }

    const wavBuffer = await pending;
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-TTS-Cache', 'miss');
    res.send(wavBuffer);
  } catch (err) {
    if (isTtsQuotaOrRateLimit(err)) {
      const retryAfterSeconds = getMinTtsRetryAfterSeconds() || 1800;
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        fallbackToDevice: true,
        code: 'TTS_QUOTA_EXCEEDED',
        retryAfterSeconds,
        message: 'AI voice daily free-tier limit reached. Using your device voice instead.',
      });
      return;
    }
    sendAiErrorResponse(res, err, 'Unable to generate Indian voice audio.');
  }
}

// =============================================================================
// 6b. SERVER-SIDE STUDENT SPEECH-TO-TEXT TRANSCRIPTION (Kannada & English)
// =============================================================================

export async function handleTranscribeAudio(req: Request, res: Response): Promise<void> {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Server speech transcription is not configured (missing GEMINI_API_KEY).',
      });
      return;
    }

    const body = (req.body || {}) as {
      audioBase64?: unknown;
      mimeType?: unknown;
      language?: unknown;
    };

    const rawBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const cleanedBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, '');
    if (!cleanedBase64 || cleanedBase64.length < 32 || cleanedBase64.length > 8_000_000) {
      res.status(400).json({ error: 'Valid audio clip is required (max ~6 MB).' });
      return;
    }

    const rawMime = typeof body.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
    const allowedMimes = new Set([
      'audio/webm',
      'audio/ogg',
      'audio/mp4',
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/aac',
    ]);
    const safeMime = allowedMimes.has(rawMime)
      ? (rawMime === 'audio/mpeg' ? 'audio/mp3' : rawMime)
      : 'audio/webm';

    const rawLang = typeof body.language === 'string' ? body.language.trim().toLowerCase() : 'en-in';
    const isKn = rawLang.startsWith('kn');
    const promptText = isKn
      ? 'Transcribe only the spoken Kannada (ಕನ್ನಡ Unicode script) or English words heard in this audio clip accurately. Return ONLY the plain spoken transcript text with no quotes, labels, timestamps, or explanation. If only silence or background noise is heard, return an empty string.'
      : 'Transcribe only the spoken Indian English (or Kannada if spoken) words heard in this audio clip accurately. Return ONLY the plain spoken transcript text with no quotes, labels, timestamps, or explanation. If only silence or background noise is heard, return an empty string.';

    const audioClient = getTtsClient();
    const audioModels = ['gemini-3.5-transcribe', CURRICULUM_PRIMARY_MODEL];
    let transcript = '';
    let lastError: unknown;

    for (const modelName of audioModels) {
      try {
        const interaction = await audioClient.interactions.create({
          model: modelName,
          input: [
            {
              type: 'audio',
              data: cleanedBase64,
              mime_type: safeMime,
            },
            {
              type: 'text',
              text: promptText,
            },
          ],
          store: false,
        });
        const rawOut = (interaction.output_text || '').trim();
        const cleaned = rawOut
          .replace(/^["'“”]+|["'“”]+$/g, '')
          .replace(/^(?:transcript|text|spoken text)\s*:\s*/i, '')
          .trim();
        if (cleaned) {
          transcript = cleaned.slice(0, 2000);
          break;
        }
      } catch (err) {
        lastError = err;
      }
    }

    if (!transcript && lastError) {
      sendAiErrorResponse(res, lastError, 'Unable to transcribe recorded voice audio.');
      return;
    }

    res.json({
      text: transcript,
      language: isKn ? 'kn-IN' : 'en-IN',
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Unable to transcribe recorded voice audio.');
  }
}

// =============================================================================
// 7. SERVER-SIDE AI STORYBOOK SCENE ILLUSTRATION GENERATOR (FREE-TIER SVG)
// =============================================================================

const PUBLISHED_MEDIA_VAULT_ROOT = path.resolve(
  process.cwd(),
  '.data',
  'teacher-vault',
  'published-media'
);

function sanitizeGeneratedSvg(raw: string): string | null {
  const start = raw.indexOf('<svg');
  const end = raw.lastIndexOf('</svg>');
  if (start < 0 || end <= start) return null;
  let svg = raw.slice(start, end + 6).trim();

  // Strip dangerous tags and event handlers
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*(?:"(?:javascript:|https?:|data:text\/html)[^"]*"|'(?:javascript:|https?:|data:text\/html)[^']*')/gi, '');

  if (!/xmlns\s*=/.test(svg)) {
    svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox\s*=/.test(svg)) {
    svg = svg.replace('<svg', '<svg viewBox="0 0 800 480"');
  }
  if (svg.length < 180 || svg.length > 90000) return null;
  return svg;
}

export async function handleGenerateSceneIllustration(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const body = (req.body || {}) as {
      lessonId?: string;
      sceneNumber?: number;
      lessonTitle?: string;
      sceneTitle?: string;
      subjectName?: string;
      className?: string;
      sourceText?: string;
      simpleExplanation?: string;
      captionHint?: string;
    };

    const lessonId = String(body.lessonId || '').trim();
    if (!/^[a-zA-Z0-9_-]{2,120}$/.test(lessonId)) {
      res.status(400).json({ error: 'Valid lessonId is required.' });
      return;
    }

    const sceneNumber = Math.max(1, Math.min(40, Math.round(Number(body.sceneNumber) || 1)));
    const lessonTitle = String(body.lessonTitle || 'Lesson').trim().slice(0, 140);
    const sceneTitle = String(body.sceneTitle || `Scene ${sceneNumber}`).trim().slice(0, 140);
    const subjectName = String(body.subjectName || 'General').trim().slice(0, 80);
    const className = String(body.className || 'Class 1').trim().slice(0, 40);
    const sourceText = String(body.sourceText || '').trim().slice(0, 600);
    const simpleExplanation = String(body.simpleExplanation || '').trim().slice(0, 400);

    const prompt = [
      `Create a charming, colorful, kid-friendly Indian primary school picture-book SVG illustration for ${className} ${subjectName}.`,
      `Lesson: "${lessonTitle}"`,
      `Scene ${sceneNumber}: "${sceneTitle}"`,
      sourceText ? `Textbook excerpt: "${sourceText}"` : '',
      simpleExplanation ? `Concept: "${simpleExplanation}"` : '',
      '',
      'STRICT SVG ART RULES:',
      '1. Output ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480"> ... </svg> markup. No markdown fences, no commentary.',
      '2. Draw rich, recognizable, joyful storybook vector artwork depicting the EXACT characters, objects, actions, or concepts in the scene (e.g., happy children clapping hands, animals on a farm, body parts, nature, classroom, math objects, science diagram with arrows).',
      '3. Use layered backgrounds (soft sky/warm pastel backdrop, ground/horizon or neat storybook stage, friendly rounded shapes, expressive faces, soft gradients in <defs>).',
      '4. Palette harmony: warm storybook tones (#EBF6FF, #FFF8E1, #FFC93C, #7BD389, #4FC3F7, #FF8A65, #0B3C7D, #F48FB1, #A5D6A7).',
      '5. Keep text inside the SVG minimal — at most 1 short title ribbon or 2-4 crisp 1-2 word object labels in bold sans-serif. Never put paragraphs inside the SVG.',
      '6. No <script>, no <foreignObject>, no external image URLs. Self-contained crisp vector paths, circles, ellipses, polygons, and rects only.',
    ]
      .filter(Boolean)
      .join('\n');

    const ai = getAiClient();
    let cleanSvg: string | null = null;
    let lastError: unknown = null;

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new AiServiceError('Scene illustration timed out.', 504)), 12000)
      );
      const interaction = await Promise.race([
        ai.interactions.create({
          model: CURRICULUM_FALLBACK_MODEL,
          input: prompt,
          system_instruction:
            'You are an expert children’s textbook illustrator who creates rich, expressive, hand-crafted SVG storybook illustrations. Return ONLY valid SVG XML.',
          generation_config: {
            thinking_level: 'low',
          },
          store: false,
        }),
        timeoutPromise,
      ]);
      const rawOut = interaction.output_text || '';
      const sanitized = sanitizeGeneratedSvg(rawOut);
      if (sanitized) {
        cleanSvg = sanitized;
      }
    } catch (err) {
      lastError = err;
    }

    if (!cleanSvg) {
      if (lastError) {
        throw lastError;
      }
      throw new AiServiceError('Unable to generate a valid SVG illustration for this scene.', 502);
    }

    const hash = crypto
      .createHash('sha1')
      .update(`${lessonId}|${sceneNumber}|${sceneTitle}|${Date.now()}`)
      .digest('hex')
      .slice(0, 8);
    const fileName = `ai_scene_${sceneNumber}_${hash}.svg`;
    const lessonDir = path.resolve(PUBLISHED_MEDIA_VAULT_ROOT, lessonId);
    if (!lessonDir.startsWith(PUBLISHED_MEDIA_VAULT_ROOT + path.sep)) {
      res.status(400).json({ error: 'Invalid lesson media path.' });
      return;
    }

    await fsp.mkdir(lessonDir, { recursive: true });
    await fsp.writeFile(path.join(lessonDir, fileName), cleanSvg, 'utf8');

    const publicUrl = `/api/public/media/${encodeURIComponent(lessonId)}/${encodeURIComponent(fileName)}`;
    const caption =
      String(body.captionHint || '').trim().slice(0, 180) ||
      `${sceneTitle} — Storybook Illustration`;

    res.json({
      publicUrl,
      fileName,
      caption,
      origin: 'ai_illustration',
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Unable to generate AI scene illustration.');
  }
}

export async function handleGenerateSessionActivity(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const body = (req.body || {}) as {
      className?: string;
      gradeNumber?: number;
      subjectName?: string;
      lessonTitle?: string;
      lessonTitleKn?: string;
      sessionNumber?: number;
      sessionTitle?: string;
      sessionContent?: string;
      fiveEStage?: string;
      activityType?: string;
      difficulty?: string;
      languageMode?: string;
      customPrompt?: string;
      itemCount?: number;
    };

    const className = String(body.className || 'Class 1').trim().slice(0, 80);
    const gradeNumber = Math.max(1, Math.min(12, Number(body.gradeNumber) || 1));
    const subjectName = String(body.subjectName || 'English').trim().slice(0, 100);
    const lessonTitle = String(body.lessonTitle || '').trim().slice(0, 180);
    const lessonTitleKn = String(body.lessonTitleKn || '').trim().slice(0, 180);
    const sessionNumber = Math.max(0, Math.min(40, Number(body.sessionNumber) || 1));
    const sessionTitle = String(body.sessionTitle || '').trim().slice(0, 180);
    const sessionContent = String(body.sessionContent || '').trim().slice(0, 3500);
    const fiveEStage = String(body.fiveEStage || 'all').trim().slice(0, 40);
    const activityType = String(body.activityType || 'homework').trim().slice(0, 60);
    const difficulty = String(body.difficulty || 'easy').trim().slice(0, 30);
    const languageMode = String(body.languageMode || 'en').trim().slice(0, 16);
    const customPrompt = String(body.customPrompt || '').trim().slice(0, 600);
    const itemCount = Math.max(3, Math.min(12, Number(body.itemCount) || 5));

    if (!lessonTitle) {
      res.status(400).json({ error: 'lessonTitle is required.' });
      return;
    }

    const isKannadaOnly =
      subjectName.toLowerCase().includes('kannada') ||
      subjectName.includes('ಕನ್ನಡ') ||
      languageMode === 'kn';

    const prompt = [
      `Create a crisp, classroom-ready, age-appropriate ${activityType.replace(/_/g, ' ')} for Karnataka State Board students.`,
      `Class: ${className} (Grade ${gradeNumber})`,
      `Subject: ${subjectName}`,
      `Lesson: ${lessonTitle}${lessonTitleKn ? ` (${lessonTitleKn})` : ''}`,
      sessionNumber > 0
        ? `Target 5E Period/Session: Session ${sessionNumber}${sessionTitle ? ` — ${sessionTitle}` : ''}`
        : `Scope: Full Lesson`,
      `5E Stage Focus: ${fiveEStage}`,
      `Difficulty: ${difficulty}`,
      `Language Rule: ${
        isKannadaOnly
          ? 'Write title, instructions, prompts, options, and answers strictly in clear simple Kannada.'
          : 'Write main content in simple clear English appropriate for the grade level. Include brief Kannada support in titleKn, instructionsKn, and promptKn ONLY where helpful.'
      }`,
      `Generate exactly ${itemCount} items tailored strictly to this period/session and activity type.`,
      sessionContent ? `Session Reference Content:\n${sessionContent}` : '',
      customPrompt ? `Teacher Custom Focus:\n${customPrompt}` : '',
      'Allowed itemType values: "mcq", "true_false", "fill_blank", "short_answer", "oral", "matching", "drawing", "flashcard", "task".',
      'For "mcq" provide 3-4 short options and exact matching correctAnswer. For "true_false" provide options ["True", "False"] (or Kannada equivalents) and correctAnswer.',
      'Return STRICT JSON ONLY (no markdown fences) matching this exact shape:',
      JSON.stringify({
        title: 'Short clear title',
        titleKn: 'Optional Kannada title',
        instructions: 'Short student-friendly instructions',
        instructionsKn: 'Optional Kannada instructions',
        estimatedMinutes: 15,
        teacherNote: 'Short optional tip for teacher/parent',
        items: [
          {
            id: 'item-1',
            itemType: 'mcq',
            prompt: 'Question or task text',
            promptKn: 'Optional Kannada translation/support',
            options: ['A', 'B', 'C'],
            correctAnswer: 'A',
            hint: 'Short helpful hint',
          },
        ],
      }),
    ]
      .filter(Boolean)
      .join('\n');

    const ai = getAiClient();
    const models = [CURRICULUM_PRIMARY_MODEL, CURRICULUM_FALLBACK_MODEL];
    let parsed: Record<string, unknown> | null = null;
    let lastError: unknown = null;

    for (const model of models) {
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new AiServiceError('Activity generation timed out.', 504)), 25000)
        );
        const interaction = await Promise.race([
          ai.interactions.create({
            model,
            input: prompt,
            system_instruction:
              'You are an experienced Karnataka primary school teacher and 5E instructional designer. Return ONLY valid JSON.',
            generation_config: {
              thinking_level: 'low',
            },
            store: false,
          }),
          timeoutPromise,
        ]);

        const raw = (interaction.output_text || '').trim();
        const cleaned = raw
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        const startIdx = cleaned.indexOf('{');
        const endIdx = cleaned.lastIndexOf('}');
        if (startIdx >= 0 && endIdx > startIdx) {
          parsed = JSON.parse(cleaned.slice(startIdx, endIdx + 1)) as Record<string, unknown>;
          break;
        }
      } catch (err) {
        lastError = err;
      }
    }

    if (!parsed) {
      if (lastError) throw lastError;
      throw new AiServiceError('Could not generate valid activity JSON.', 502);
    }

    const allowedItemTypes = new Set([
      'mcq',
      'true_false',
      'fill_blank',
      'short_answer',
      'oral',
      'matching',
      'drawing',
      'flashcard',
      'task',
    ]);
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
    const items = rawItems.slice(0, 20).map((it, idx) => {
      const obj = (it && typeof it === 'object' ? it : {}) as Record<string, unknown>;
      const rawType = String(obj.itemType || 'short_answer').trim();
      const itemType = allowedItemTypes.has(rawType) ? rawType : 'short_answer';
      const options = Array.isArray(obj.options)
        ? obj.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 6)
        : undefined;
      return {
        id: `item-${Date.now()}-${idx + 1}`,
        itemType,
        prompt: String(obj.prompt || '').trim().slice(0, 800),
        ...(obj.promptKn ? { promptKn: String(obj.promptKn).trim().slice(0, 800) } : {}),
        ...(options && options.length > 0 ? { options } : {}),
        ...(obj.correctAnswer ? { correctAnswer: String(obj.correctAnswer).trim().slice(0, 400) } : {}),
        ...(obj.hint ? { hint: String(obj.hint).trim().slice(0, 300) } : {}),
      };
    }).filter((it) => it.prompt.length > 0);

    res.json({
      title: String(parsed.title || `${lessonTitle} - ${activityType.replace(/_/g, ' ')}`).trim().slice(0, 200),
      titleKn: parsed.titleKn ? String(parsed.titleKn).trim().slice(0, 200) : undefined,
      instructions: parsed.instructions ? String(parsed.instructions).trim().slice(0, 1200) : undefined,
      instructionsKn: parsed.instructionsKn ? String(parsed.instructionsKn).trim().slice(0, 1200) : undefined,
      estimatedMinutes: Math.max(5, Math.min(90, Math.round(Number(parsed.estimatedMinutes) || 15))),
      teacherNote: parsed.teacherNote ? String(parsed.teacherNote).trim().slice(0, 1000) : undefined,
      items,
    });
  } catch (err) {
    sendAiErrorResponse(res, err, 'Unable to generate 5E session activity right now.');
  }
}

