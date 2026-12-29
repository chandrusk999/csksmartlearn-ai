import type { LessonLearningPackage, LessonScene, VocabularyItem } from '../types/step4';
import {
  CLASS_1_ENGLISH_LESSONS,
  getClass1EnglishLessonPackage,
} from '../data/class1EnglishIndex';
import { TLH_TEXTBOOK_PDF_URL } from '../data/twoLittleHandsClassroomData';
import { GRT_TEXTBOOK_PDF_URL } from '../data/greetingsClassroomData';
import { PT_TEXTBOOK_PDF_URL } from '../data/pictureTimeClassroomData';
import { CAP_TEXTBOOK_PDF_URL } from '../data/capSellerClassroomData';
import { FARM_TEXTBOOK_PDF_URL } from '../data/aFarmClassroomData';
import { FWP_TEXTBOOK_PDF_URL } from '../data/funWithPicturesClassroomData';
import { FWE_TEXTBOOK_PDF_URL } from '../data/foodWeEatClassroomData';
import { TFS_TEXTBOOK_PDF_URL } from '../data/fourSeasonsClassroomData';
import { AR_TEXTBOOK_PDF_URL } from '../data/anandisRainbowClassroomData';
import {
  EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID,
  matchImageToLine,
} from '../data/universalBigBookImageMap';

export type SelfLearnReadingMode = 'complete' | 'scene' | 'paragraph' | 'sentence';

export interface SelfLearnSentence {
  id: string;
  globalIdx: number;
  segmentIdx: number;
  paragraphIdx: number;
  text: string;
  speaker?: string;
  spokenText: string;
}

export interface SelfLearnWordMeaning {
  word: string;
  simpleMeaningEn: string;
  meaningKn: string;
  pronunciation: string;
  exampleLine: string;
}

export interface SelfLearnCheckQuestion {
  id: string;
  format: 'mcq' | 'true_false' | 'one_word';
  prompt: string;
  promptKn?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  explanationKn?: string;
}

export interface SelfLearnSegment {
  id: string;
  index: number;
  title: string;
  titleKn: string;
  segmentType: 'stanza' | 'scene' | 'paragraph' | 'dialogue' | 'picture';
  sourcePage: number;
  pdfPageNumber?: number;
  originalText: string;
  paragraphs: Array<{ id: string; text: string; lines: SelfLearnSentence[] }>;
  sentences: SelfLearnSentence[];
  simpleExplanation: string;
  kannadaSupport: string;
  imageUrl?: string;
  imageCaption?: string;
  slides?: Array<{ imageUrl: string; title: string; sentence: string; caption?: string }>;
  contextualWords: SelfLearnWordMeaning[];
  checkQuestions: SelfLearnCheckQuestion[];
  needsReview: boolean;
}

export interface SelfLearnLessonData {
  lessonKey: string;
  lessonId: string;
  titleEn: string;
  titleKn: string;
  unitNumber: number;
  unitTitle: string;
  textbookPartLabel: string;
  lessonFormat: LessonLearningPackage['lessonFormat'];
  pageRangeLabel: string;
  pdfUrl?: string;
  coverImageUrl?: string;
  segments: SelfLearnSegment[];
  allSentences: SelfLearnSentence[];
  totalQuestions: number;
}

export interface SelfLearnLessonSummary {
  lessonKey: string;
  lessonId: string;
  unitNumber: number;
  unitTitle: string;
  titleEn: string;
  pageRangeLabel: string;
  lessonFormat: LessonLearningPackage['lessonFormat'];
}

interface PdfChapterMapEntry {
  pdfUrl: string;
  firstPrintedPage: number;
  maxPdfPages: number;
}

const PDF_CHAPTER_MAP: Record<string, PdfChapterMapEntry> = {
  'two-little-hands': { pdfUrl: TLH_TEXTBOOK_PDF_URL, firstPrintedPage: 1, maxPdfPages: 14 },
  greetings: { pdfUrl: GRT_TEXTBOOK_PDF_URL, firstPrintedPage: 15, maxPdfPages: 32 },
  'picture-time': { pdfUrl: PT_TEXTBOOK_PDF_URL, firstPrintedPage: 47, maxPdfPages: 7 },
  'cap-seller-and-the-monkeys': {
    pdfUrl: CAP_TEXTBOOK_PDF_URL,
    firstPrintedPage: 54,
    maxPdfPages: 21,
  },
  'a-farm': { pdfUrl: FARM_TEXTBOOK_PDF_URL, firstPrintedPage: 75, maxPdfPages: 9 },
  'fun-with-pictures': { pdfUrl: FWP_TEXTBOOK_PDF_URL, firstPrintedPage: 84, maxPdfPages: 14 },
  'the-food-we-eat': { pdfUrl: FWE_TEXTBOOK_PDF_URL, firstPrintedPage: 98, maxPdfPages: 8 },
  'the-four-seasons': { pdfUrl: TFS_TEXTBOOK_PDF_URL, firstPrintedPage: 106, maxPdfPages: 9 },
  'anandis-rainbow': { pdfUrl: AR_TEXTBOOK_PDF_URL, firstPrintedPage: 115, maxPdfPages: 8 },
};

export const SELF_LEARN_CLASS1_ENGLISH_LESSONS: SelfLearnLessonSummary[] =
  CLASS_1_ENGLISH_LESSONS.map((m) => ({
    lessonKey: m.lessonKey,
    lessonId: m.lessonId,
    unitNumber: m.unitNumber,
    unitTitle: m.unitTitle,
    titleEn: m.titleEn,
    pageRangeLabel: m.pageRangeLabel,
    lessonFormat: m.lessonFormat,
  }));

export function resolveClass1EnglishLessonKey(pkg: LessonLearningPackage): string | null {
  const fromDoc = (pkg.sourceDocumentId || '').replace(/^curated-c1-eng-/, '').trim();
  if (fromDoc && PDF_CHAPTER_MAP[fromDoc]) return fromDoc;

  const title = (pkg.titleEn || '').toLowerCase();
  if (/two\s+little\s+hands/.test(title)) return 'two-little-hands';
  if (/^greetings\b/.test(title)) return 'greetings';
  if (/picture\s*time/.test(title)) return 'picture-time';
  if (/cap[\s-]*seller/.test(title)) return 'cap-seller-and-the-monkeys';
  if (/^a\s+farm\b/.test(title)) return 'a-farm';
  if (/fun\s+with\s+pictures/.test(title)) return 'fun-with-pictures';
  if (/food\s+we\s+eat/.test(title)) return 'the-food-we-eat';
  if (/four\s+seasons/.test(title)) return 'the-four-seasons';
  if (/anandi/.test(title) && /rainbow/.test(title)) return 'anandis-rainbow';

  const byId = CLASS_1_ENGLISH_LESSONS.find(
    (l) => l.lessonId === pkg.lessonId || pkg.lessonId.includes(l.lessonKey)
  );
  return byId ? byId.lessonKey : null;
}

export function getSelfLearnPackageByKey(lessonKey: string): LessonLearningPackage | null {
  return getClass1EnglishLessonPackage(lessonKey);
}

function toPdfPageNumber(lessonKey: string | null, sourcePage: number): number | undefined {
  if (!lessonKey) return undefined;
  const entry = PDF_CHAPTER_MAP[lessonKey];
  if (!entry) return undefined;
  if (sourcePage >= entry.firstPrintedPage) {
    const computed = sourcePage - entry.firstPrintedPage + 1;
    if (computed >= 1 && computed <= entry.maxPdfPages) return computed;
  }
  if (sourcePage >= 1 && sourcePage <= entry.maxPdfPages) return sourcePage;
  return 1;
}

function inferSegmentType(
  scene: LessonScene,
  lessonFormat: LessonLearningPackage['lessonFormat']
): SelfLearnSegment['segmentType'] {
  if (scene.sceneKind === 'stanza' || lessonFormat === 'poem') return 'stanza';
  if (/^[A-Z][a-zA-Z\s]{1,18}:\s+/m.test(scene.originalSourceText || '')) return 'dialogue';
  if (/picture/i.test(scene.title)) return 'picture';
  if (scene.sceneKind === 'reading') return 'paragraph';
  return 'scene';
}

function parseDialogueSpeaker(line: string): { speaker?: string; spokenText: string } {
  const m = line.match(/^([A-Z][a-zA-Z\s]{1,18}):\s+(.+)$/);
  if (m) {
    return { speaker: m[1].trim(), spokenText: m[2].trim() };
  }
  return { spokenText: line };
}

function splitPreservingOrder(
  originalText: string,
  segmentIdx: number,
  segmentId: string,
  isPoem: boolean,
  startGlobalIdx: number
): {
  paragraphs: Array<{ id: string; text: string; lines: SelfLearnSentence[] }>;
  sentences: SelfLearnSentence[];
  nextGlobalIdx: number;
} {
  const raw = (originalText || '').replace(/\r\n/g, '\n').trim();
  if (!raw) {
    return { paragraphs: [], sentences: [], nextGlobalIdx: startGlobalIdx };
  }

  const rawBlocks = raw
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const paragraphs: Array<{ id: string; text: string; lines: SelfLearnSentence[] }> = [];
  const sentences: SelfLearnSentence[] = [];
  let gIdx = startGlobalIdx;

  rawBlocks.forEach((block, pIdx) => {
    const rawLines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const units: string[] = [];
    for (const line of rawLines) {
      if (isPoem || /^([A-Z][a-zA-Z\s]{1,18}):\s+/.test(line)) {
        units.push(line);
      } else {
        // Split prose paragraphs cleanly into sentences while keeping original wording verbatim
        const parts = line
          .split(/(?<=[.!?])\s+(?=[A-Z"'“‘])/)
          .map((s) => s.trim())
          .filter(Boolean);
        units.push(...(parts.length > 0 ? parts : [line]));
      }
    }

    const pLines: SelfLearnSentence[] = units.map((unitText, lIdx) => {
      const { speaker, spokenText } = parseDialogueSpeaker(unitText);
      const sent: SelfLearnSentence = {
        id: `${segmentId}-p${pIdx}-s${lIdx}`,
        globalIdx: gIdx++,
        segmentIdx,
        paragraphIdx: pIdx,
        text: unitText,
        speaker,
        spokenText,
      };
      sentences.push(sent);
      return sent;
    });

    paragraphs.push({
      id: `${segmentId}-p${pIdx}`,
      text: block,
      lines: pLines,
    });
  });

  return { paragraphs, sentences, nextGlobalIdx: gIdx };
}

function escapeRx(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildContextualWords(
  scene: LessonScene,
  sentences: SelfLearnSentence[],
  vocabList: VocabularyItem[]
): SelfLearnWordMeaning[] {
  const fullText = sentences.map((s) => s.text).join(' ');
  const keyTermSet = new Set((scene.keyTerms || []).map((k) => k.trim().toLowerCase()));
  const seen = new Set<string>();
  const out: SelfLearnWordMeaning[] = [];

  // Prefer curated vocabulary items that genuinely appear in this segment's text or keyTerms
  for (const v of vocabList) {
    const w = (v.word || '').trim();
    if (!w) continue;
    const lw = w.toLowerCase();
    if (seen.has(lw)) continue;

    const appearsInText =
      fullText.length > 0 && new RegExp(`\\b${escapeRx(w)}\\b`, 'i').test(fullText);
    const matchesKeyTerm = keyTermSet.has(lw);
    if (!appearsInText && !matchesKeyTerm) continue;

    const matchingLine =
      sentences.find((s) => new RegExp(`\\b${escapeRx(w)}\\b`, 'i').test(s.text))?.text ||
      v.exampleFromSource ||
      '';

    seen.add(lw);
    out.push({
      word: w,
      simpleMeaningEn: (v.simpleExplanation || v.meaning || '').trim(),
      meaningKn: (v.kannadaMeaning || '').trim(),
      pronunciation: (v.pronunciation || w.toLowerCase()).trim(),
      exampleLine: matchingLine,
    });
    if (out.length >= 10) break;
  }

  return out;
}

function buildCheckQuestions(scene: LessonScene): SelfLearnCheckQuestion[] {
  const out: SelfLearnCheckQuestion[] = [];
  for (const q of scene.questions || []) {
    if (out.length >= 5) break; // Strict max 5 informal questions per segment
    const prompt = (q.prompt || '').trim();
    if (!prompt) continue;

    if (q.format === 'true_false') {
      out.push({
        id: q.id,
        format: 'true_false',
        prompt,
        promptKn: q.promptKn,
        options: ['True', 'False'],
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || `The answer is ${q.correctAnswer}.`,
        explanationKn: q.explanationKn,
      });
    } else if (q.format === 'multiple_choice' && q.options && q.options.length >= 2) {
      out.push({
        id: q.id,
        format: 'mcq',
        prompt,
        promptKn: q.promptKn,
        options: q.options.slice(0, 4),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || `The correct answer is "${q.correctAnswer}".`,
        explanationKn: q.explanationKn,
      });
    } else if (q.format === 'fill_in_blanks' || q.format === 'short_answer') {
      out.push({
        id: q.id,
        format: 'one_word',
        prompt,
        promptKn: q.promptKn,
        correctAnswer: q.correctAnswer,
        acceptedAnswers: q.acceptedAnswers || [q.correctAnswer],
        explanation: q.explanation || `The answer is "${q.correctAnswer}".`,
        explanationKn: q.explanationKn,
      });
    }
  }
  return out;
}

export function buildSelfLearnLessonData(
  pkg: LessonLearningPackage,
  explicitKey?: string | null
): SelfLearnLessonData {
  const lessonKey = explicitKey || resolveClass1EnglishLessonKey(pkg) || pkg.lessonId;
  const meta = CLASS_1_ENGLISH_LESSONS.find((l) => l.lessonKey === lessonKey);
  const pdfEntry = PDF_CHAPTER_MAP[lessonKey];
  const isPoem = pkg.lessonFormat === 'poem';

  const unitNumber = meta?.unitNumber ?? (pkg.unitId.match(/(\d+)/)?.[1] ? Number(pkg.unitId.match(/(\d+)/)?.[1]) : 1);
  const textbookPartLabel =
    lessonKey === 'a-farm' || unitNumber >= 3
      ? 'NCERT Mridang · Part II'
      : 'NCERT Mridang · Part I';

  const segments: SelfLearnSegment[] = [];
  const allSentences: SelfLearnSentence[] = [];
  let globalIdx = 0;

  (pkg.scenes || []).forEach((scene, sIdx) => {
    const { paragraphs, sentences, nextGlobalIdx } = splitPreservingOrder(
      scene.originalSourceText || '',
      sIdx,
      scene.id,
      isPoem || scene.sceneKind === 'stanza',
      globalIdx
    );
    globalIdx = nextGlobalIdx;
    allSentences.push(...sentences);

    const contextualWords = buildContextualWords(scene, sentences, pkg.vocabulary || []);
    const checkQuestions = buildCheckQuestions(scene);
    const pdfPageNumber =
      scene.image?.pdfPageNumber || toPdfPageNumber(lessonKey, scene.sourcePage || 1);

    const curatedSlides = EXACT_BIG_BOOK_SLIDES_BY_SCENE_ID[scene.id] || [];
    const uniqueSlides: Array<{ imageUrl: string; title: string; sentence: string; caption?: string }> = [];
    const seenUrls = new Set<string>();
    for (const cs of curatedSlides) {
      if (cs.imageUrl && !seenUrls.has(cs.imageUrl)) {
        seenUrls.add(cs.imageUrl);
        uniqueSlides.push({
          imageUrl: cs.imageUrl,
          title: cs.title,
          sentence: cs.sentence,
          caption: cs.title,
        });
      }
    }
    if (uniqueSlides.length === 0) {
      for (const sent of sentences) {
        const matched = matchImageToLine(scene.id, sent.text, scene.image?.publicUrl || '');
        if (matched && !seenUrls.has(matched)) {
          seenUrls.add(matched);
          uniqueSlides.push({
            imageUrl: matched,
            title: scene.title,
            sentence: sent.text,
            caption: sent.text,
          });
        }
      }
    }
    const primaryImageUrl =
      uniqueSlides[0]?.imageUrl ||
      matchImageToLine(
        scene.id,
        `${scene.title} ${scene.originalSourceText || ''}`,
        scene.image?.publicUrl || ''
      ) ||
      scene.image?.publicUrl ||
      undefined;

    segments.push({
      id: scene.id,
      index: sIdx,
      title: scene.title,
      titleKn: scene.titleKn || '',
      segmentType: inferSegmentType(scene, pkg.lessonFormat),
      sourcePage: scene.sourcePage || meta?.sourcePages[0] || 1,
      pdfPageNumber,
      originalText: (scene.originalSourceText || '').trim(),
      paragraphs,
      sentences,
      simpleExplanation: scene.simpleExplanation || '',
      kannadaSupport: scene.kannadaSupport || '',
      imageUrl: primaryImageUrl,
      imageCaption: uniqueSlides[0]?.caption || scene.image?.caption || scene.title,
      slides: uniqueSlides.length > 0 ? uniqueSlides : undefined,
      contextualWords,
      checkQuestions,
      needsReview: !(scene.originalSourceText || '').trim(),
    });
  });

  const totalQuestions = segments.reduce((sum, s) => sum + s.checkQuestions.length, 0);

  return {
    lessonKey,
    lessonId: pkg.lessonId,
    titleEn: meta?.titleEn || pkg.titleEn,
    titleKn: pkg.titleKn || pkg.titleEn,
    unitNumber,
    unitTitle: meta?.unitTitle || `Unit ${unitNumber}`,
    textbookPartLabel,
    lessonFormat: pkg.lessonFormat,
    pageRangeLabel:
      meta?.pageRangeLabel ||
      (segments.length > 0
        ? `pp. ${Math.min(...segments.map((s) => s.sourcePage))}–${Math.max(...segments.map((s) => s.sourcePage))}`
        : ''),
    pdfUrl: pdfEntry?.pdfUrl,
    coverImageUrl: segments.find((s) => s.imageUrl)?.imageUrl,
    segments,
    allSentences,
    totalQuestions,
  };
}
