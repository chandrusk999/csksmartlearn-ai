import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Languages,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Play,
  Presentation,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { FIVE_E_STAGES, type FiveEStageId } from '../../data/twoLittleHands5EPlanData';
import { SafeImage } from '../SafeImage';
import { PdfPagePreview } from './PdfPagePreview';
import { speakEnglishText, stopEnglishSpeech, unlockTlhAudio } from './tlh/TlhAudioControls';

export interface TeachPointsCustomActivity {
  id: string;
  stage: FiveEStageId;
  kicker: string;
  title: string;
  subtitle?: string;
  audioText?: string;
  /** Render the live interactive activity; helpers let internal buttons advance inside fullscreen. */
  render: (helpers: {
    goToStage: (stage: FiveEStageId) => void;
    goNextSlide: () => void;
  }) => React.ReactNode;
}

export interface TeachPointsSlideItem {
  id: string;
  stage: FiveEStageId;
  kicker: string;
  title: string;
  mainText?: string;
  subTextKn?: string;
  actionCue?: string;
  lines?: string[];
  words?: string[];
  imageUrl?: string;
  imageAlt?: string;
  collageImages?: Array<{ imageUrl: string; caption: string; emoji?: string }>;
  question?: string;
  options?: string[];
  answer?: string;
  phaseLabel?: string;
  stepIndex?: number;
  stepTotal?: number;
  teacherPrompt?: string;
  expectedResponse?: string;
  nextStepCue?: string;
  audioText: string;
  kind: 'cover' | 'words' | 'lines' | 'point' | 'visual' | 'summary' | 'check' | 'interactive';
  renderInteractive?: TeachPointsCustomActivity['render'];
}

export interface TeachPointsSessionData {
  id: string;
  sceneNumber: number;
  title: string;
  titleKn?: string;
  pagesLabel?: string;
  contentMode?: 'poem' | 'story' | 'lesson' | 'language';
  pdfUrl?: string;
  pdfPages?: number[];
  coverImageUrl?: string;
  keyWords: string[];
  sightWords?: string[];
  readingLines?: string[];
  objectives?: string[];
  warmUpPrompt?: string;
  warmUpPromptKn?: string;
  warmUpAction?: string;
  teachingSteps: Array<{
    id: string;
    stepNumber: number;
    label: string;
    englishContent: string;
    action: string;
    audioText: string;
    teacherInstructionKn?: string;
    explainScriptEn?: string;
    expectedResponse?: string;
    emoji?: string;
    slideId?: string;
  }>;
  bigBookSlides: Array<{
    id: string;
    title: string;
    word?: string;
    sentence: string;
    question: string;
    teacherNoteKn?: string;
    teacherScriptEn?: string;
    imageUrl?: string;
    collageImages?: Array<{ imageUrl: string; caption: string; emoji?: string }>;
    emoji?: string;
    pdfPage?: number;
    isOriginalPdf?: boolean;
  }>;
  checkQuestions: Array<{
    id: string;
    prompt: string;
    promptKn?: string;
    options?: string[];
    correctAnswer: string;
  }>;
  revisionSummary: string;
  revisionSummaryKn?: string;
  activityTitle?: string;
  activityInstructions?: string;
  stageFocusKn?: Partial<Record<FiveEStageId, string>>;
}

interface FullscreenTeachPointsModalProps {
  open: boolean;
  session: TeachPointsSessionData;
  initialStage?: FiveEStageId;
  chapterTitle?: string;
  /** Real interactive classroom activities for E1–E5 (WarmUp, ExploreConcept, E4 activity, Listen & Repeat, E5 quiz). */
  customActivities?: TeachPointsCustomActivity[];
  onClose: () => void;
  onStageChange?: (stage: FiveEStageId) => void;
  onPrevSession?: () => void;
  onNextSession?: () => void;
  hasPrevSession?: boolean;
  hasNextSession?: boolean;
}

const DEDUP_STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'with', 'this', 'that', 'you', 'your', 'our', 'can',
  'say', 'look', 'see', 'when', 'from', 'have', 'has', 'its', 'was', 'were', 'not',
]);

function normalizeForDedup(text?: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/['"`“”‘’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getContentTokens(text?: string): string[] {
  return normalizeForDedup(text)
    .split(' ')
    .filter((w) => w.length >= 3 && !DEDUP_STOP_WORDS.has(w));
}

function isTextCovered(candidate: string, existingNormalized: string[]): boolean {
  const norm = normalizeForDedup(candidate);
  if (!norm) return true;
  for (const ex of existingNormalized) {
    if (!ex) continue;
    if (norm === ex) return true;
    if (norm.length >= 16 && ex.includes(norm)) return true;
    if (ex.length >= 16 && norm.includes(ex)) return true;
    const candTokens = getContentTokens(norm);
    if (candTokens.length >= 3) {
      const exSet = new Set(getContentTokens(ex));
      const shared = candTokens.filter((t) => exSet.has(t)).length;
      if (shared / candTokens.length >= 0.8) return true;
    }
  }
  return false;
}

/** Gently strips raw textbook page mentions from fullscreen teacher prompts for clean classroom delivery. */
function cleanTeacherPromptText(text?: string): string | undefined {
  if (!text) return undefined;
  const cleaned = text
    .replace(/\s*(?:display|show|open)\s+(?:pdf\s+)?page\s+\d+(?:\s*[-–]\s*\d+)?\s*(?:clearly)?\.?/gi, ' ')
    .replace(/\s*\(?\b(?:on|from|see|refer(?:\s+to)?)\s+(?:the\s+)?(?:textbook\s+)?(?:pdf\s+)?pages?\s+\d+(?:\s*[-–]\s*\d+)?\b\)?/gi, '')
    .replace(/\s*\b(?:read|turn\s+to)\s+pages?\s+\d+(?:\s*[-–]\s*\d+)?\b\s*(?:verbatim\s+with\s+me!?|with\s+me!?)?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s*[,;:\-–]\s*/, '')
    .trim();
  return cleaned || undefined;
}

/** Strips parenthetical textbook page tags like "(p. 106)" or "(Pages 1–2)" from step headings/tabs. */
function cleanStepLabel(label: string): string {
  const cleaned = label
    .replace(/\s*\(\s*(?:p{1,2}\.|pages?)\s*\d+[^)]*\)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return cleaned || label;
}

function findBestMatchingSlide(
  stepText: string,
  visualSlides: TeachPointsSessionData['bigBookSlides'],
  usedSlideIds: Set<string>,
  preferredSlideId?: string
): TeachPointsSessionData['bigBookSlides'][number] | undefined {
  const candidates = visualSlides.filter((s) => !usedSlideIds.has(s.id));
  if (candidates.length === 0) return undefined;

  if (preferredSlideId) {
    const exact = candidates.find((s) => s.id === preferredSlideId);
    if (exact) return exact;
  }

  const normStep = normalizeForDedup(stepText);
  const stepTokens = getContentTokens(stepText);
  const stepTokenSet = new Set(stepTokens);

  let best: TeachPointsSessionData['bigBookSlides'][number] | undefined;
  let bestScore = 0;

  for (const sl of candidates) {
    const normSentence = normalizeForDedup(sl.sentence);
    const normWord = normalizeForDedup(sl.word);
    const slTokens = getContentTokens(`${sl.title} ${sl.word || ''} ${sl.sentence}`);
    let score = 0;

    if (normSentence && normStep && (normStep.includes(normSentence) || normSentence.includes(normStep))) {
      score += 100;
    }

    if (normWord && normWord.length >= 3 && normStep.includes(normWord)) {
      score += 12;
    }

    let shared = 0;
    const seenTok = new Set<string>();
    for (const t of slTokens) {
      if (stepTokenSet.has(t) && !seenTok.has(t)) {
        seenTok.add(t);
        shared += 1;
      }
    }
    score += shared * 3;

    const minLen = Math.min(stepTokens.length, slTokens.length);
    if (minLen >= 2 && shared / minLen >= 0.6) {
      score += 20;
    }

    if (score > bestScore) {
      bestScore = score;
      best = sl;
    }
  }

  return bestScore >= 6 ? best : undefined;
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

function makeInteractiveSlide(act: TeachPointsCustomActivity): TeachPointsSlideItem {
  return {
    id: act.id,
    stage: act.stage,
    kicker: act.kicker,
    title: act.title,
    mainText: act.subtitle,
    audioText: act.audioText || act.title,
    kind: 'interactive',
    renderInteractive: act.render,
  };
}

export function buildTeachPointsDeck(
  session: TeachPointsSessionData,
  customActivities: TeachPointsCustomActivity[] = []
): TeachPointsSlideItem[] {
  const deck: TeachPointsSlideItem[] = [];
  const byStage = (st: FiveEStageId) => customActivities.filter((a) => a.stage === st);

  // ── E1: Engage (Clean Hook & Focus + Live Interactive Warm-Up Activity) ──
  deck.push({
    id: `${session.id}:cover`,
    stage: 'engage',
    kicker: `Session ${session.sceneNumber} · E1 Engage`,
    title: session.title,
    mainText: session.warmUpPrompt || session.objectives?.[0] || `Today we will learn: ${session.title}`,
    subTextKn: session.warmUpPromptKn || session.stageFocusKn?.engage || session.titleKn,
    actionCue: session.warmUpAction || 'Look carefully, listen, and say together!',
    imageUrl: session.coverImageUrl,
    imageAlt: session.title,
    audioText: `${session.title}. ${session.warmUpPrompt || session.objectives?.[0] || ''}`,
    kind: 'cover',
  });
  byStage('engage').forEach((act) => deck.push(makeInteractiveSlide(act)));

  // ── E2: Explore (Live Interactive Explore Activity + Big Key Words Cards) ──
  byStage('explore').forEach((act) => deck.push(makeInteractiveSlide(act)));

  const allWords = Array.from(
    new Set([...(session.keyWords || []), ...(session.sightWords || [])].map((w) => w.trim()).filter(Boolean))
  );
  if (allWords.length > 0) {
    const wordChunks = chunkArray(allWords, 10);
    wordChunks.forEach((chunk, idx) => {
      deck.push({
        id: `${session.id}:words-${idx}`,
        stage: 'explore',
        kicker:
          wordChunks.length > 1
            ? `E2 Explore · Key Words (${idx + 1}/${wordChunks.length})`
            : 'E2 Explore · Key Words',
        title: idx === 0 ? 'Words We Learn Today' : 'More Key Words',
        words: chunk,
        actionCue: 'Tap any word to hear it. Ask children to repeat loudly!',
        subTextKn: idx === 0 ? session.stageFocusKn?.explore || 'ಈ ಮುಖ್ಯ ಪದಗಳನ್ನು ಮಕ್ಕಳಿಗೆ ಜೋರಾಗಿ ಓದಿಸಿ.' : undefined,
        audioText: `Let us read today's key words: ${chunk.join(', ')}.`,
        kind: 'words',
      });
    });
  } else if (byStage('explore').length === 0 && session.objectives && session.objectives.length > 0) {
    deck.push({
      id: `${session.id}:explore-obj`,
      stage: 'explore',
      kicker: 'E2 Explore · Key Ideas',
      title: 'What We Will Discover',
      lines: session.objectives.slice(0, 4),
      subTextKn: session.stageFocusKn?.explore,
      imageUrl: session.coverImageUrl,
      imageAlt: session.title,
      audioText: session.objectives.slice(0, 4).join('. '),
      kind: 'lines',
    });
  }

  // ── E3: Explain (Deduplicated, Linear Step-by-Step Flow with Teacher Prompts) ──
  const visualSlidesPool = session.bigBookSlides.filter(
    (s) => !s.isOriginalPdf && (Boolean(s.imageUrl) || (s.collageImages && s.collageImages.length > 0))
  );
  const usedSlideIds = new Set<string>();
  const usedImageUrls = new Set<string>();
  const coveredTexts: string[] = [];

  // 1. Deduplicate teachingSteps internally first
  const uniqueSteps: TeachPointsSessionData['teachingSteps'] = [];
  const seenStepKeys = new Set<string>();
  for (const step of session.teachingSteps || []) {
    const stepKey = `${normalizeForDedup(step.label)}|${normalizeForDedup(step.englishContent)}`;
    if (!stepKey || stepKey === '|' || seenStepKeys.has(stepKey)) continue;
    seenStepKeys.add(stepKey);
    uniqueSteps.push(step);
  }

  const PICTURE_REF_RE =
    /\b(picture|image|look at|see the|show the|children|point to|observe|colour|color|illustration|drawing|scene|farm|garden|rainbow|verandah|classroom|story|poster)\b/i;

  // 2. ALWAYS open E3 Explain with Sing/Recite (poem) OR Read Aloud (prose/story/lesson) first!
  const cleanLines = Array.from(
    new Set((session.readingLines || []).map((l) => l.trim()).filter(Boolean))
  );
  const isPoemMode = session.contentMode === 'poem';
  const explainSlides: TeachPointsSlideItem[] = [];

  if (cleanLines.length > 0) {
    explainSlides.push({
      id: `${session.id}:opening-read`,
      stage: 'explain',
      kicker: isPoemMode ? 'E3 Explain · Sing & Recite' : 'E3 Explain · Read Aloud',
      phaseLabel: isPoemMode ? 'Sing / Recite Poem' : 'Read Aloud',
      title: isPoemMode ? '🎵 Sing & Recite Together' : '📖 Read Aloud Together',
      lines: cleanLines,
      imageUrl: session.coverImageUrl,
      imageAlt: session.title,
      teacherPrompt: isPoemMode
        ? 'First, sing or recite the full poem slowly with joyful rhythm and hand actions while children look at the picture. Then invite the class to repeat line by line with you!'
        : 'First, read the full text aloud slowly with clear voice and expression while children watch the picture. Point to each line, then invite the class to read together!',
      actionCue: isPoemMode
        ? 'Sing/recite with smile, gentle clapping, and actions — let children echo!'
        : 'Point to each line as you read aloud slowly — let children follow along!',
      subTextKn: isPoemMode
        ? 'ಮೊದಲು ಪೂರ್ಣ ಪದ್ಯವನ್ನು ಲಯ ಮತ್ತು ಅಭಿನಯದೊಂದಿಗೆ ನಿಧಾನವಾಗಿ ಹಾಡಿ/ಹೇಳಿ ತೋರಿಸಿ. ಚಿತ್ರ ತೋರಿಸುತ್ತಾ ಮಕ್ಕಳಿಂದ ಒಟ್ಟಿಗೆ ಹಾಡಿಸಿ!'
        : 'ಮೊದಲು ಪೂರ್ಣ ಪಾಠದ/ಕಥೆಯ ಸಾಲುಗಳನ್ನು ನಿಧಾನವಾಗಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿ ಓದಿ ತೋರಿಸಿ. ಚಿತ್ರ ತೋರಿಸುತ್ತಾ ಮಕ್ಕಳಿಂದ ಒಟ್ಟಿಗೆ ಓದಿಸಿ!',
      audioText: cleanLines.join(' '),
      kind: 'lines',
    });
    cleanLines.forEach((line) => coveredTexts.push(normalizeForDedup(line)));
  }

  // 3. Build unified Step-by-Step Teaching Points (smartly merged with matching Big Book visual — NEVER leave "Look at the picture" blank!)
  uniqueSteps.forEach((step, stepIdx) => {
    const matched = findBestMatchingSlide(
      `${step.label} ${step.englishContent}`,
      visualSlidesPool,
      usedSlideIds,
      step.slideId
    );

    const stepMentionsVisual = PICTURE_REF_RE.test(
      `${step.label} ${step.englishContent} ${step.explainScriptEn || ''} ${step.action || ''}`
    );

    let stepImageUrl: string | undefined;
    if (matched) {
      usedSlideIds.add(matched.id);
      if (matched.imageUrl && (!usedImageUrls.has(matched.imageUrl) || stepMentionsVisual)) {
        stepImageUrl = matched.imageUrl;
        usedImageUrls.add(matched.imageUrl);
      }
      if (matched.sentence) coveredTexts.push(normalizeForDedup(matched.sentence));
    }

    const normContent = normalizeForDedup(step.englishContent);
    if (normContent) coveredTexts.push(normContent);

    // Guarantee a crisp image whenever the step says "Look at the picture / Show the picture",
    // on the first teaching step, or when the session has very few steps without visuals.
    const needsFallbackCover =
      !stepImageUrl &&
      !matched?.collageImages?.length &&
      Boolean(session.coverImageUrl) &&
      (stepMentionsVisual || stepIdx === 0 || (uniqueSteps.length <= 2 && !usedImageUrls.has(session.coverImageUrl!)));

    const fallbackCover = needsFallbackCover ? session.coverImageUrl : undefined;

    const promptText =
      cleanTeacherPromptText(step.explainScriptEn) ||
      cleanTeacherPromptText(matched?.teacherScriptEn) ||
      'Read the key sentence slowly, demonstrate the action, and invite the class to repeat together.';

    const cleanAction = cleanTeacherPromptText(step.action) || step.action;
    const cleanKn =
      cleanTeacherPromptText(step.teacherInstructionKn) ||
      cleanTeacherPromptText(matched?.teacherNoteKn) ||
      step.teacherInstructionKn ||
      matched?.teacherNoteKn;
    const stepLabel = cleanStepLabel(step.label);

    explainSlides.push({
      id: `${session.id}:step-${step.id}`,
      stage: 'explain',
      kicker: 'E3 Explain · Key Point',
      phaseLabel: stepLabel,
      title: `${step.emoji ? `${step.emoji} ` : ''}${stepLabel}`,
      mainText: step.englishContent,
      question: matched?.question,
      teacherPrompt: promptText,
      expectedResponse: step.expectedResponse,
      actionCue: cleanAction,
      subTextKn: cleanKn,
      imageUrl: stepImageUrl || fallbackCover,
      collageImages: matched?.collageImages,
      imageAlt: matched?.title || stepLabel,
      audioText: step.audioText || step.englishContent,
      kind: 'point',
    });
  });

  // 4. Add ONLY remaining genuinely unique Big Book visuals (unmatched slide ID, new sentence, new image)
  const remainingVisuals = visualSlidesPool.filter((sl) => {
    if (usedSlideIds.has(sl.id)) return false;
    if (sl.imageUrl && usedImageUrls.has(sl.imageUrl)) return false;
    if (sl.sentence && isTextCovered(sl.sentence, coveredTexts)) return false;
    return true;
  });

  remainingVisuals.slice(0, 5).forEach((sl) => {
    usedSlideIds.add(sl.id);
    if (sl.imageUrl) usedImageUrls.add(sl.imageUrl);
    if (sl.sentence) coveredTexts.push(normalizeForDedup(sl.sentence));

    const promptText =
      cleanTeacherPromptText(sl.teacherScriptEn) ||
      'Point to the picture clearly, say the sentence slowly, and invite children to repeat aloud.';

    explainSlides.push({
      id: `${session.id}:vis-${sl.id}`,
      stage: 'explain',
      kicker: 'E3 Explain · Picture Talk',
      phaseLabel: sl.word || sl.title,
      title: sl.word ? `${sl.emoji ? `${sl.emoji} ` : ''}${sl.word}` : sl.title,
      mainText: sl.sentence,
      question: sl.question,
      teacherPrompt: promptText,
      subTextKn: cleanTeacherPromptText(sl.teacherNoteKn) || sl.teacherNoteKn,
      imageUrl: sl.imageUrl,
      collageImages: sl.collageImages,
      imageAlt: sl.title,
      audioText: `${sl.word ? `${sl.word}. ` : ''}${sl.sentence} ${sl.question ? `Question: ${sl.question}` : ''}`,
      kind: 'visual',
    });
  });

  // 5. Append any custom E3 interactive activities
  byStage('explain').forEach((act) => {
    const interactive = makeInteractiveSlide(act);
    interactive.phaseLabel = act.title;
    explainSlides.push(interactive);
  });

  // 6. Sequentially number every E3 step with clear next-step teaching prompts
  const e3Total = explainSlides.length;
  explainSlides.forEach((sl, idx) => {
    const stepNum = idx + 1;
    sl.stepIndex = stepNum;
    sl.stepTotal = e3Total;
    sl.kicker = `E3 Explain · Step ${stepNum} of ${e3Total}`;
    sl.nextStepCue =
      stepNum < e3Total
        ? `When children respond clearly, move to Step ${stepNum + 1} of ${e3Total}.`
        : 'All Explain steps complete! Ready to move to E4 Elaborate Activity.';
    deck.push(sl);
  });

  // ── E4: Elaborate (Live Classroom Activities + Listen & Repeat) ──
  const e4Activities = byStage('elaborate');
  if (e4Activities.length > 0) {
    e4Activities.forEach((act) => deck.push(makeInteractiveSlide(act)));
  } else {
    const practiceText =
      session.activityInstructions ||
      (allWords.length > 0
        ? `Practice saying and showing: ${allWords.slice(0, 6).join(', ')}.`
        : `Let children practice "${session.title}" in pairs or small groups.`);
    deck.push({
      id: `${session.id}:elaborate`,
      stage: 'elaborate',
      kicker: 'E4 Elaborate · Class Practice',
      title: session.activityTitle || 'Let’s Practice Together!',
      mainText: practiceText,
      words: allWords.slice(0, 8),
      actionCue: 'Invite children to come forward, point, act, and speak!',
      subTextKn: session.stageFocusKn?.elaborate || 'ಮಕ್ಕಳಿಗೆ ಗುಂಪಿನಲ್ಲಿ/ಜೋಡಿಯಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಲು ಅವಕಾಶ ನೀಡಿ.',
      imageUrl: session.coverImageUrl,
      imageAlt: session.title,
      audioText: `${session.activityTitle || 'Let us practice together!'}. ${practiceText}`,
      kind: 'point',
    });
  }

  // ── E5: Evaluate (Live Interactive Quiz + Key Takeaways) ──
  const e5Activities = byStage('evaluate');
  if (e5Activities.length > 0) {
    e5Activities.forEach((act) => deck.push(makeInteractiveSlide(act)));
  } else {
    session.checkQuestions.slice(0, 4).forEach((q, idx) => {
      deck.push({
        id: `${session.id}:check-${q.id}`,
        stage: 'evaluate',
        kicker: `E5 Evaluate · Quick Check ${idx + 1}`,
        title: q.prompt,
        subTextKn: q.promptKn,
        options: q.options?.slice(0, 4),
        answer: q.correctAnswer,
        audioText: `${q.prompt}${q.options && q.options.length > 0 ? `. Options: ${q.options.join(', ')}` : ''}`,
        kind: 'check',
      });
    });
  }

  deck.push({
    id: `${session.id}:summary`,
    stage: 'evaluate',
    kicker: 'E5 Evaluate · Key Takeaways',
    title: 'Remember Today!',
    mainText: session.revisionSummary || `Great job learning ${session.title}!`,
    subTextKn: session.revisionSummaryKn || session.stageFocusKn?.evaluate,
    words: allWords.slice(0, 6),
    actionCue: 'Ask children to repeat the main idea in their own words!',
    audioText: session.revisionSummary || `Great job learning ${session.title}!`,
    kind: 'summary',
  });

  return deck;
}

export function FullscreenTeachPointsModal({
  open,
  session,
  initialStage = 'engage',
  chapterTitle,
  customActivities = [],
  onClose,
  onStageChange,
  onPrevSession,
  onNextSession,
  hasPrevSession = false,
  hasNextSession = false,
}: FullscreenTeachPointsModalProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const deck = useMemo(
    () => buildTeachPointsDeck(session, customActivities),
    [session, customActivities]
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const [showKannada, setShowKannada] = useState(true);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBrowserFs, setIsBrowserFs] = useState(false);
  const [completedExplainIds, setCompletedExplainIds] = useState<Record<string, boolean>>({});
  const [textbookOpen, setTextbookOpen] = useState(false);
  const [activePdfPage, setActivePdfPage] = useState<number>(1);

  // Collect all textbook PDF pages available for this session (explicit pdfPages + Big Book PDF slides)
  const textbookPages = useMemo(() => {
    const pages = new Set<number>();
    (session.pdfPages || []).forEach((p) => {
      if (typeof p === 'number' && p > 0) pages.add(Math.round(p));
    });
    (session.bigBookSlides || []).forEach((sl) => {
      if (sl.isOriginalPdf && typeof sl.pdfPage === 'number' && sl.pdfPage > 0) {
        pages.add(Math.round(sl.pdfPage));
      }
    });
    return Array.from(pages).sort((a, b) => a - b);
  }, [session.pdfPages, session.bigBookSlides]);

  const canOpenTextbook = Boolean(session.pdfUrl && textbookPages.length > 0);

  // Reset completed E3 checklist & textbook page whenever the session changes
  useEffect(() => {
    setCompletedExplainIds({});
    setTextbookOpen(false);
    setActivePdfPage(textbookPages[0] || 1);
  }, [session.id, textbookPages]);

  // Jump straight to the active 5E stage when opened or session changes
  useEffect(() => {
    if (!open) return;
    const matchIdx = deck.findIndex((sl) => sl.stage === initialStage);
    setSlideIdx(matchIdx >= 0 ? matchIdx : 0);
    setRevealAnswer(false);
    setIsSpeaking(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, session.id, initialStage]);

  useEffect(() => {
    const handleFs = () => setIsBrowserFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFs);
    return () => document.removeEventListener('fullscreenchange', handleFs);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      stopEnglishSpeech();
    };
  }, [open]);

  const safeIdx = Math.min(Math.max(0, slideIdx), Math.max(0, deck.length - 1));
  const current = deck[safeIdx];

  // Keyboard shortcuts (safely ignored while typing/interacting inside live activities)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditing =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        Boolean(target?.isContentEditable);

      if (e.key === 'Escape') {
        if (textbookOpen) {
          setTextbookOpen(false);
          return;
        }
        stopEnglishSpeech();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
        onClose();
        return;
      }

      if (textbookOpen) return;
      if (isEditing) return;
      if (e.key === ' ' && current?.kind === 'interactive') return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        stopEnglishSpeech();
        setIsSpeaking(false);
        setRevealAnswer(false);
        if (current?.stage === 'explain') {
          setCompletedExplainIds((prev) => ({ ...prev, [current.id]: true }));
        }
        const next = Math.min(deck.length - 1, safeIdx + 1);
        setSlideIdx(next);
        if (deck[next] && current && deck[next].stage !== current.stage) {
          onStageChange?.(deck[next].stage);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopEnglishSpeech();
        setIsSpeaking(false);
        setRevealAnswer(false);
        const prev = Math.max(0, safeIdx - 1);
        setSlideIdx(prev);
        if (deck[prev] && current && deck[prev].stage !== current.stage) {
          onStageChange?.(deck[prev].stage);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, textbookOpen, deck, safeIdx, current, onClose, onStageChange]);

  if (!open || !current) return null;

  const activeStageMeta = FIVE_E_STAGES.find((s) => s.id === current.stage) || FIVE_E_STAGES[0];
  const currentStageSlides = deck
    .map((sl, idx) => ({ sl, idx }))
    .filter(({ sl }) => sl.stage === current.stage);

  const handleToggleBrowserFs = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
      return;
    }
    const el = rootRef.current;
    if (el && typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => {});
    }
  };

  const handleClose = () => {
    stopEnglishSpeech();
    setIsSpeaking(false);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  const handleSpeak = (text: string) => {
    unlockTlhAudio();
    if (isSpeaking) {
      stopEnglishSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakEnglishText(text, 0.88, undefined, () => setIsSpeaking(false));
  };

  const handleJumpStage = (stageId: FiveEStageId) => {
    const idx = deck.findIndex((sl) => sl.stage === stageId);
    if (idx >= 0) {
      stopEnglishSpeech();
      setIsSpeaking(false);
      setRevealAnswer(false);
      setSlideIdx(idx);
      onStageChange?.(stageId);
    }
  };

  const goPrev = () => {
    stopEnglishSpeech();
    setIsSpeaking(false);
    setRevealAnswer(false);
    const prevIdx = Math.max(0, safeIdx - 1);
    setSlideIdx(prevIdx);
    if (deck[prevIdx] && deck[prevIdx].stage !== current.stage) {
      onStageChange?.(deck[prevIdx].stage);
    }
  };

  const goNext = () => {
    stopEnglishSpeech();
    setIsSpeaking(false);
    setRevealAnswer(false);
    if (current.stage === 'explain') {
      setCompletedExplainIds((prev) => ({ ...prev, [current.id]: true }));
    }
    const nextIdx = Math.min(deck.length - 1, safeIdx + 1);
    setSlideIdx(nextIdx);
    if (deck[nextIdx] && deck[nextIdx].stage !== current.stage) {
      onStageChange?.(deck[nextIdx].stage);
    }
  };

  const hasVisual =
    Boolean(current.imageUrl) || Boolean(current.collageImages && current.collageImages.length > 0);
  const isExplainStage = current.stage === 'explain';
  const isExplainGuided = isExplainStage && current.kind !== 'interactive';
  const explainStepCount = currentStageSlides.length;
  const explainStepPos = isExplainStage ? (current.stepIndex || 1) : 0;
  const isLastExplainStep =
    isExplainStage && Boolean(current.stepTotal) && current.stepIndex === current.stepTotal;
  const explainProgressPct =
    isExplainStage && explainStepCount > 0
      ? Math.round((explainStepPos / explainStepCount) * 100)
      : 0;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen Teaching Points & Activities — ${session.title}`}
      className="fixed inset-0 z-[95] flex flex-col bg-gradient-to-br from-[#F4F9FF] via-[#FFFDF7] to-[#EEF5FF] text-[#0B1F3A]"
    >
      {/* ── Slim Classroom Top Bar ── */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#C7DCFA] bg-[#0B3C7D] px-3 py-2 text-white shadow-sm sm:px-5 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
            <Presentation className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-[#FFC93C] sm:text-sm">
              Session {session.sceneNumber}: {session.title}
            </p>
            <p className="truncate text-[10px] font-semibold text-white/80">
              {chapterTitle ? `${chapterTitle} · ` : ''}Key Points &amp; Activities · Slide {safeIdx + 1} of {deck.length}
            </p>
          </div>
        </div>

        {/* Direct 5E Stage Jump Pills */}
        <div className="flex flex-wrap items-center gap-1">
          {FIVE_E_STAGES.map((st) => {
            const exists = deck.some((sl) => sl.stage === st.id);
            const active = current.stage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                disabled={!exists}
                onClick={() => handleJumpStage(st.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition cursor-pointer disabled:opacity-35 ${
                  active
                    ? 'bg-[#FFC93C] text-[#0B3C7D] shadow-xs'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                E{st.stepNumber}
                <span className="hidden md:inline"> {st.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5">
          {canOpenTextbook && (
            <button
              type="button"
              onClick={() => {
                setActivePdfPage((p) => (textbookPages.includes(p) ? p : textbookPages[0]));
                setTextbookOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FFC93C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] shadow-xs transition hover:bg-[#F5BC22] cursor-pointer"
              title="Open original textbook PDF page inside fullscreen"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Textbook</span>
            </button>
          )}
          {current.kind !== 'interactive' && (
            <button
              type="button"
              onClick={() => setShowKannada((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                showKannada ? 'bg-white text-[#0B3C7D]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
              title="Show or hide Kannada support"
            >
              <Languages className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{showKannada ? 'EN + ಕನ್ನಡ' : 'EN Only'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleBrowserFs}
            className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-white/25 cursor-pointer"
            title={isBrowserFs ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
          >
            {isBrowserFs ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex items-center gap-1 rounded-lg bg-[#DC2626] px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-[#B91C1C] cursor-pointer"
            aria-label="Exit fullscreen teaching mode"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* ── Thin Sub-Bar: Quick Jump Within Current 5E Stage (Points + Activities) ── */}
      {currentStageSlides.length > 1 && (
        <div className="border-b border-[#DCEBFF] bg-white/95 backdrop-blur-xs">
          {isExplainStage && (
            <div className="h-1 w-full bg-[#E2EEFC]">
              <div
                className="h-full bg-gradient-to-r from-[#0B3C7D] via-[#1B5FB0] to-[#16A34A] transition-all duration-300"
                style={{ width: `${explainProgressPct}%` }}
              />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5">
            {currentStageSlides.map(({ sl, idx }, pos) => {
              const isActive = idx === safeIdx;
              const isAct = sl.kind === 'interactive';
              const isDone = isExplainStage && Boolean(completedExplainIds[sl.id]);
              const tabLabel = isExplainStage
                ? sl.phaseLabel || sl.title.replace(/^\p{Extended_Pictographic}\s*/u, '')
                : sl.kicker.replace(/^E\d\s+\w+\s*·?\s*/, '') || sl.title;
              return (
                <button
                  key={sl.id}
                  type="button"
                  onClick={() => {
                    stopEnglishSpeech();
                    setIsSpeaking(false);
                    setRevealAnswer(false);
                    setSlideIdx(idx);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    isActive
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C] shadow-xs'
                      : isDone
                        ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] hover:border-[#16A34A]'
                        : isAct
                          ? 'border-[#A855F7]/50 bg-[#FAF5FF] text-[#6B21A8] hover:border-[#7E22CE]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                  }`}
                >
                  {isDone && !isActive ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                  ) : (
                    <span>{isAct ? '🎯' : pos + 1}</span>
                  )}
                  <span className="max-w-[160px] truncate">{tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Main Clean Fullscreen Slide / Live Interactive Activity Stage ── */}
      <main
        className={`flex min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-5 ${
          current.kind === 'interactive' ? 'items-start justify-center' : 'items-center justify-center'
        }`}
      >
        <div
          className={`flex w-full max-w-6xl flex-col gap-4 rounded-3xl border-2 border-[#D9E6F5] bg-white shadow-xl ${
            current.kind === 'interactive' ? 'p-4 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
          }`}
        >
          {/* Stage Kicker Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider sm:text-sm"
              style={{
                backgroundColor: activeStageMeta.accentBg,
                borderColor: activeStageMeta.accentBorder,
                color: activeStageMeta.accentText,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {current.kicker}
            </span>

            {current.kind !== 'interactive' && (
              <button
                type="button"
                onClick={() => handleSpeak(current.audioText)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-extrabold shadow-xs transition sm:text-sm cursor-pointer ${
                  isSpeaking
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-[#0B3C7D] text-[#FFC93C] hover:bg-[#1B5FB0]'
                }`}
              >
                {isSpeaking ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-4 w-4" />}
                <span>{isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
              </button>
            )}
          </div>

          {current.kind === 'interactive' && current.renderInteractive ? (
            <div className="space-y-3">
              <div>
                <h2 className="sh-display text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
                  {current.title}
                </h2>
                {current.mainText && (
                  <p className="mt-0.5 text-xs font-bold text-[#5B6B85] sm:text-sm">
                    {current.mainText}
                  </p>
                )}
              </div>
              <div className="w-full">
                {current.renderInteractive({
                  goToStage: handleJumpStage,
                  goNextSlide: goNext,
                })}
              </div>
            </div>
          ) : (
            <div
              className={`grid items-center gap-6 ${
                hasVisual && current.kind !== 'words' ? 'lg:grid-cols-12' : 'grid-cols-1'
              }`}
            >
              {/* Left / Full Text Column */}
              <div
                className={`space-y-4 ${
                  hasVisual && current.kind !== 'words'
                    ? 'lg:col-span-6'
                    : 'mx-auto max-w-4xl text-center'
                }`}
              >
                <h2 className="sh-display text-2xl font-extrabold leading-tight text-[#0B3C7D] sm:text-4xl lg:text-[42px]">
                  {current.title}
                </h2>

                {current.mainText && (
                  <p
                    className={`font-extrabold leading-snug text-[#1D2B45] ${
                      current.kind === 'visual' || current.kind === 'summary'
                        ? 'text-xl sm:text-3xl'
                        : 'text-lg sm:text-2xl lg:text-[28px]'
                    }`}
                  >
                    {current.mainText}
                  </p>
                )}

                {current.lines && current.lines.length > 0 && (
                  <div
                    className={`rounded-2xl border-2 border-[#DCEBFF] bg-[#F4F9FF] p-3 text-left sm:p-4 ${
                      current.lines.length > 6
                        ? 'grid max-h-[44vh] gap-1.5 overflow-y-auto sm:grid-cols-2'
                        : 'space-y-2'
                    }`}
                  >
                    {current.lines.map((line, i) => (
                      <button
                        key={`${line}-${i}`}
                        type="button"
                        onClick={() => {
                          unlockTlhAudio();
                          speakEnglishText(line, 0.85);
                        }}
                        className={`flex w-full items-start gap-2.5 rounded-xl px-2.5 py-1.5 text-left font-extrabold leading-snug text-[#0B3C7D] transition hover:bg-white cursor-pointer ${
                          current.lines!.length > 6
                            ? 'text-sm sm:text-base lg:text-lg'
                            : 'text-base sm:text-xl lg:text-2xl'
                        }`}
                      >
                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B3C7D] text-[11px] font-extrabold text-[#FFC93C]">
                          {i + 1}
                        </span>
                        <span className="flex-1">{line}</span>
                      </button>
                    ))}
                  </div>
                )}

                {current.words && current.words.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:gap-4">
                    {current.words.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => {
                          unlockTlhAudio();
                          speakEnglishText(w, 0.84);
                        }}
                        className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#93C5FD] bg-[#EEF5FF] px-5 py-3 text-xl font-extrabold text-[#0B3C7D] shadow-xs transition hover:-translate-y-0.5 hover:border-[#0B3C7D] hover:bg-[#FFC93C] sm:px-6 sm:py-3.5 sm:text-3xl cursor-pointer"
                      >
                        <Volume2 className="h-5 w-5 shrink-0 opacity-70" />
                        <span>{w}</span>
                      </button>
                    ))}
                  </div>
                )}

                {current.question && (
                  <div className="rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-left sm:px-5 sm:py-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      Ask Children
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-[#78350F] sm:text-2xl">
                      {current.question}
                    </p>
                  </div>
                )}

                {current.kind === 'check' && (
                  <div className="space-y-4 pt-1">
                    {current.options && current.options.length > 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {current.options.map((opt, idx) => {
                          const isRight =
                            revealAnswer &&
                            current.answer &&
                            opt.trim().toLowerCase() === current.answer.trim().toLowerCase();
                          return (
                            <button
                              key={`${opt}-${idx}`}
                              type="button"
                              onClick={() => {
                                unlockTlhAudio();
                                speakEnglishText(opt, 0.86);
                              }}
                              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-extrabold transition sm:text-2xl cursor-pointer ${
                                isRight
                                  ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                                  : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0B1F3A] hover:border-[#0B3C7D]'
                              }`}
                            >
                              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0B3C7D] text-sm font-extrabold text-[#FFC93C]">
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {current.answer && (
                      <div className="flex flex-col items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRevealAnswer((v) => !v)}
                          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#16A34A] bg-[#F0FDF4] px-5 py-2.5 text-sm font-extrabold text-[#14532D] hover:bg-[#DCFCE7] cursor-pointer"
                        >
                          {revealAnswer ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          <span>{revealAnswer ? 'Hide Answer' : 'Show Answer'}</span>
                        </button>
                        {revealAnswer && (
                          <div className="rounded-2xl border-2 border-[#16A34A] bg-[#DCFCE7] px-5 py-3 text-xl font-extrabold text-[#14532D] sm:text-2xl">
                            ✅ {current.answer}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!isExplainGuided && current.actionCue && current.kind !== 'check' && (
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#C6E8CE] bg-[#F2FBF4] px-4 py-2 text-sm font-extrabold text-[#14532D] sm:text-base">
                    <Play className="h-4 w-4 shrink-0 fill-current text-[#15803D]" />
                    <span>{current.actionCue}</span>
                  </div>
                )}

                {!isExplainGuided && showKannada && current.subTextKn && (
                  <p className="student-kn rounded-2xl border border-[#DCEBFF] bg-[#F4F9FF] px-4 py-3 text-base font-bold leading-relaxed text-[#1E3A5F] sm:text-lg">
                    <span className="mr-1.5 font-extrabold text-[#1B5FB0]">ಕನ್ನಡ:</span>
                    {current.subTextKn}
                  </p>
                )}
              </div>

              {hasVisual && current.kind !== 'words' && (
                <div className="lg:col-span-6">
                  {current.collageImages && current.collageImages.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3 rounded-3xl border-2 border-[#DCEBFF] bg-[#F8FBFF] p-3">
                      {current.collageImages.slice(0, 4).map((ci, i) => (
                        <div
                          key={`${ci.imageUrl}-${i}`}
                          className="flex flex-col items-center overflow-hidden rounded-2xl border border-[#D9E6F5] bg-white p-2"
                        >
                          <SafeImage
                            src={ci.imageUrl}
                            alt={ci.caption}
                            className="h-36 w-full object-contain sm:h-44"
                          />
                          <p className="mt-1 text-center text-xs font-extrabold text-[#0B3C7D] sm:text-sm">
                            {ci.emoji ? `${ci.emoji} ` : ''}{ci.caption}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center overflow-hidden rounded-3xl border-2 border-[#DCEBFF] bg-[#FFFDF7] p-3 shadow-inner">
                      <SafeImage
                        src={current.imageUrl || ''}
                        alt={current.imageAlt || current.title}
                        className="max-h-[48vh] w-full rounded-2xl object-contain"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Step-by-Step Teacher Prompt Panel (E3 Explain Professional Delivery Guide) ── */}
          {isExplainGuided && (current.teacherPrompt || current.actionCue || current.expectedResponse || (showKannada && current.subTextKn)) && (
            <div className="mt-1 rounded-2xl border-2 border-[#BFDBFE] bg-gradient-to-r from-[#F0F7FF] via-[#F8FBFF] to-[#FFFDF5] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCEBFF] pb-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0B3C7D] text-[#FFC93C]">
                    <MessageSquareQuote className="h-4 w-4" />
                  </span>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D] sm:text-sm">
                    Teacher Prompt · Step {current.stepIndex} of {current.stepTotal}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {canOpenTextbook && (
                    <button
                      type="button"
                      onClick={() => {
                        setActivePdfPage((p) => (textbookPages.includes(p) ? p : textbookPages[0]));
                        setTextbookOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B] bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-extrabold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>
                        Open Textbook{textbookPages.length === 1 ? ` (p. ${textbookPages[0]})` : ''}
                      </span>
                    </button>
                  )}
                  {current.teacherPrompt && (
                    <button
                      type="button"
                      onClick={() => {
                        unlockTlhAudio();
                        speakEnglishText(current.teacherPrompt!, 0.88);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#93C5FD] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Hear Prompt</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {current.teacherPrompt && (
                  <div className="rounded-xl border border-[#DCEBFF] bg-white px-3.5 py-2.5 sm:col-span-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      Say to Class
                    </p>
                    <p className="mt-0.5 text-sm font-bold leading-snug text-[#0B1F3A] sm:text-base">
                      “{current.teacherPrompt}”
                    </p>
                  </div>
                )}

                {current.actionCue && (
                  <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 py-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#15803D]">
                      Action (Do)
                    </p>
                    <p className="mt-0.5 text-xs font-extrabold text-[#14532D] sm:text-sm">
                      {current.actionCue}
                    </p>
                  </div>
                )}

                {current.expectedResponse && (
                  <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#B45309]">
                      Children Say
                    </p>
                    <p className="mt-0.5 text-xs font-extrabold text-[#78350F] sm:text-sm">
                      {current.expectedResponse}
                    </p>
                  </div>
                )}

                {showKannada && current.subTextKn && (
                  <div className="rounded-xl border border-[#DCEBFF] bg-[#EFF6FF] px-3.5 py-2 sm:col-span-2">
                    <p className="student-kn text-xs font-bold leading-relaxed text-[#1E3A5F] sm:text-sm">
                      <span className="mr-1.5 font-extrabold text-[#1B5FB0]">ಕನ್ನಡ ಮಾರ್ಗದರ್ಶನ:</span>
                      {current.subTextKn}
                    </p>
                  </div>
                )}
              </div>

              {current.nextStepCue && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-extrabold text-[#475569] sm:text-xs">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    {current.nextStepCue}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ── Inline Textbook PDF Page Overlay (stays inside fullscreen!) ── */}
      {textbookOpen && canOpenTextbook && session.pdfUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Textbook Page — ${session.title}`}
          className="fixed inset-0 z-[110] flex flex-col bg-[#0B1F3A]/95 text-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#0B3C7D] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#FFC93C] sm:text-sm">
                  Textbook Page · Session {session.sceneNumber}: {session.title}
                </p>
                <p className="text-[10px] font-semibold text-white/80">
                  {session.pagesLabel || `Page ${activePdfPage}`} · Click Back to Slide anytime
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {textbookPages.map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setActivePdfPage(pg)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    pg === activePdfPage
                      ? 'bg-[#FFC93C] text-[#0B3C7D]'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  Page {pg}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTextbookOpen(false)}
                className="ml-1 inline-flex items-center gap-1 rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#B91C1C] cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>Back to Slide</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
            <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border-2 border-white/20 bg-white shadow-2xl">
              <PdfPagePreview
                pdfUrl={session.pdfUrl}
                pageNumber={activePdfPage}
                alt={`${session.title} — Textbook Page ${activePdfPage}`}
                maxWidth={1100}
                fallbackImageUrl={session.coverImageUrl}
                className="w-full"
              />
            </div>
          </div>

          {textbookPages.length > 1 && (
            <div className="flex items-center justify-center gap-3 border-t border-white/15 bg-[#0B3C7D] px-4 py-2.5">
              <button
                type="button"
                disabled={textbookPages.indexOf(activePdfPage) <= 0}
                onClick={() => {
                  const i = textbookPages.indexOf(activePdfPage);
                  if (i > 0) setActivePdfPage(textbookPages[i - 1]);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-white px-4 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev Page</span>
              </button>
              <span className="text-xs font-extrabold text-[#FFC93C]">
                Page {activePdfPage} ({textbookPages.indexOf(activePdfPage) + 1} / {textbookPages.length})
              </span>
              <button
                type="button"
                disabled={textbookPages.indexOf(activePdfPage) >= textbookPages.length - 1}
                onClick={() => {
                  const i = textbookPages.indexOf(activePdfPage);
                  if (i >= 0 && i < textbookPages.length - 1) setActivePdfPage(textbookPages[i + 1]);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-4 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#F5BC22] disabled:opacity-40 cursor-pointer"
              >
                <span>Next Page</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Bottom Classroom Navigation Bar ── */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#C7DCFA] bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeIdx <= 0}
            onClick={goPrev}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#0B3C7D] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
            <span>Prev</span>
          </button>

          {safeIdx === 0 && hasPrevSession && onPrevSession && (
            <button
              type="button"
              onClick={onPrevSession}
              className="rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2 text-xs font-extrabold text-[#1B5FB0] hover:border-[#0B3C7D] cursor-pointer"
            >
              ← Prev Session
            </button>
          )}
        </div>

        {/* Clickable Slide Dots (purple dots = live interactive activity!) */}
        <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5">
          {deck.map((sl, i) => (
            <button
              key={sl.id}
              type="button"
              onClick={() => {
                stopEnglishSpeech();
                setIsSpeaking(false);
                setRevealAnswer(false);
                setSlideIdx(i);
              }}
              aria-label={`Go to slide ${i + 1}: ${sl.title}`}
              title={`${sl.kicker}: ${sl.title}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                i === safeIdx
                  ? sl.kind === 'interactive'
                    ? 'w-8 bg-[#7E22CE]'
                    : 'w-8 bg-[#0B3C7D]'
                  : sl.kind === 'interactive'
                    ? 'w-2.5 bg-[#C084FC] hover:bg-[#7E22CE]'
                    : 'w-2.5 bg-[#CBD5E1] hover:bg-[#64748B]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          {safeIdx >= deck.length - 1 && hasNextSession && onNextSession ? (
            <button
              type="button"
              onClick={onNextSession}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-[#15803D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#166534] cursor-pointer"
            >
              <span>Next Session</span>
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={safeIdx >= deck.length - 1}
              onClick={goNext}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-sm font-extrabold transition disabled:opacity-35 cursor-pointer ${
                isLastExplainStep
                  ? 'bg-[#15803D] text-white hover:bg-[#166534]'
                  : 'bg-[#0B3C7D] text-[#FFC93C] hover:bg-[#1B5FB0]'
              }`}
            >
              <span>
                {isExplainStage
                  ? isLastExplainStep
                    ? 'Start E4 Activity'
                    : `Next Step (${(current.stepIndex || 1) + 1}/${current.stepTotal || explainStepCount})`
                  : 'Next'}
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
