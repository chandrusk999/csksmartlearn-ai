import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  HelpCircle,
  PenTool,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import {
  CLASS_1_WRITING_SENTENCES,
  CLASS_1_WRITING_WORDS,
  ENGLISH_LOWER_LETTERS,
  ENGLISH_UPPER_LETTERS,
  KANNADA_CONSONANTS,
  KANNADA_VOWELS,
  type WritingAlphabetItem,
} from '../../data/class1WritingData';
import type { LessonWritingConfig, LessonWritingGroup } from '../../data/lessonWritingPracticeMap';
import type { WritingPracticeProgress } from '../../types/step4';
import { PictureBadge } from './PictureVisuals';
import { QuestionListenButton } from './QuestionListenButton';
import { VoiceTypingButton } from './VoiceTypingButton';

const LOCAL_WRITING_STORAGE_KEY = 'smart_learn_c1_writing_progress_v1';

const PEN_COLORS = [
  { id: 'navy', hex: '#0B3C7D', label: 'Navy' },
  { id: 'orange', hex: '#E4572E', label: 'Coral' },
  { id: 'green', hex: '#15803D', label: 'Green' },
];

function createEmptyWritingProgress(): WritingPracticeProgress {
  return {
    lastTab: 'alphabet',
    lastSubMode: 'en_upper',
    items: {},
    completedCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

function loadLocalWritingProgress(): WritingPracticeProgress | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_WRITING_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WritingPracticeProgress;
  } catch {
    return null;
  }
}

interface TracingCanvasProps {
  guideText: string;
  isKannadaText?: boolean;
  hasPainted: boolean;
  onPaintStart: () => void;
  resetSignal: number;
  penColor: string;
}

function TracingCanvas({
  guideText,
  isKannadaText = false,
  onPaintStart,
  resetSignal,
  penColor,
}: TracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw four-line primary notebook ruler guides
    const lines = [44, 96, 152, 200];
    lines.forEach((y, idx) => {
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = idx === 1 || idx === 2 ? '#93C5FD' : '#FCA5A5';
      ctx.lineWidth = 1.5;
      if (idx === 1) ctx.setLineDash([7, 6]);
      ctx.moveTo(16, y);
      ctx.lineTo(canvas.width - 16, y);
      ctx.stroke();
      ctx.restore();
    });

    // Draw faint dotted/ghost tracing guide text
    const trimmed = guideText.trim();
    if (trimmed) {
      ctx.save();
      const len = trimmed.length;
      const fontSize = len <= 2 ? 128 : len <= 7 ? 74 : len <= 16 ? 40 : 28;
      ctx.font = `700 ${fontSize}px ${
        isKannadaText ? '"Noto Serif Kannada", serif' : '"Times New Roman", serif'
      }`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(11, 60, 125, 0.14)';
      ctx.fillText(trimmed, canvas.width / 2, 124, canvas.width - 40);
      ctx.strokeStyle = 'rgba(11, 60, 125, 0.30)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeText(trimmed, canvas.width / 2, 124, canvas.width - 40);
      ctx.restore();
    }
  }, [guideText, isKannadaText, resetSignal]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    onPaintStart();
  };

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleUp = () => {
    drawingRef.current = false;
  };

  return (
    <canvas
      ref={canvasRef}
      width={680}
      height={240}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      className="h-52 w-full touch-none rounded-2xl border-2 border-[#B9D5F7] bg-[#FFFDF9] shadow-inner sm:h-60"
    />
  );
}

interface Class1WritingPracticePanelProps {
  isKannada?: boolean;
  lessonConfig?: LessonWritingConfig | null;
  embeddedInLesson?: boolean;
}

const DEFAULT_ALPHA_GROUPS: LessonWritingGroup[] = [
  {
    id: 'en_upper',
    labelEn: 'English Capital (A–Z)',
    labelKn: 'English Capital (A–Z)',
    isKannada: false,
    items: ENGLISH_UPPER_LETTERS,
  },
  {
    id: 'en_lower',
    labelEn: 'English Small (a–z)',
    labelKn: 'English Small (a–z)',
    isKannada: false,
    items: ENGLISH_LOWER_LETTERS,
  },
  {
    id: 'kn_vowel',
    labelEn: 'ಕನ್ನಡ ಸ್ವರಗಳು (ಅ–ಅಃ)',
    labelKn: 'ಕನ್ನಡ ಸ್ವರಗಳು (ಅ–ಅಃ)',
    isKannada: true,
    items: KANNADA_VOWELS,
  },
  {
    id: 'kn_consonant',
    labelEn: 'ಕನ್ನಡ ವ್ಯಂಜನಗಳು (ಕ–ಳ)',
    labelKn: 'ಕನ್ನಡ ವ್ಯಂಜನಗಳು (ಕ–ಳ)',
    isKannada: true,
    items: KANNADA_CONSONANTS,
  },
];

export function Class1WritingPracticePanel({
  isKannada = false,
  lessonConfig = null,
  embeddedInLesson = false,
}: Class1WritingPracticePanelProps) {
  const { student, updateWritingPracticeProgress } = useStudentIdentity();

  const [progress, setProgress] = useState<WritingPracticeProgress>(() => {
    return (
      student?.writingPracticeProgress ||
      loadLocalWritingProgress() ||
      createEmptyWritingProgress()
    );
  });

  useEffect(() => {
    if (student?.writingPracticeProgress) {
      setProgress(student.writingPracticeProgress);
    }
  }, [student?.writingPracticeProgress]);

  const effectiveGroups = useMemo(
    () => (lessonConfig ? lessonConfig.letterGroups : DEFAULT_ALPHA_GROUPS),
    [lessonConfig]
  );
  const effectiveWords = useMemo(() => {
    const raw = lessonConfig ? lessonConfig.words : CLASS_1_WRITING_WORDS;
    return raw.map((w) => {
      if (w.lang !== 'en') return w;
      const trimmedWord = w.word.trim();
      const titleWord = trimmedWord
        ? trimmedWord.charAt(0).toUpperCase() + trimmedWord.slice(1).toLowerCase()
        : w.word;
      let seenFirstChar = false;
      const titlePattern = w.missingPattern.replace(/[A-Za-z]/g, (ch) => {
        if (!seenFirstChar) {
          seenFirstChar = true;
          return ch.toUpperCase();
        }
        return ch.toLowerCase();
      });
      const blankIsFirst = w.missingPattern.trimStart().startsWith('_');
      const normAnswer = blankIsFirst
        ? w.missingAnswer.toUpperCase()
        : w.missingAnswer.toLowerCase();
      return {
        ...w,
        word: titleWord,
        missingPattern: titlePattern,
        missingAnswer: normAnswer,
      };
    });
  }, [lessonConfig]);
  const effectiveSentences = useMemo(
    () => (lessonConfig ? lessonConfig.sentences : CLASS_1_WRITING_SENTENCES),
    [lessonConfig]
  );

  const availableTabs = useMemo(() => {
    const tabs: Array<'alphabet' | 'word' | 'sentence'> = [];
    if (effectiveGroups.length > 0) tabs.push('alphabet');
    if (effectiveWords.length > 0) tabs.push('word');
    if (effectiveSentences.length > 0) tabs.push('sentence');
    return tabs.length > 0 ? tabs : (['alphabet'] as Array<'alphabet' | 'word' | 'sentence'>);
  }, [effectiveGroups.length, effectiveWords.length, effectiveSentences.length]);

  const [activeTab, setActiveTab] = useState<'alphabet' | 'word' | 'sentence'>(() => {
    if (lessonConfig) return lessonConfig.defaultTab;
    return availableTabs.includes(progress.lastTab) ? progress.lastTab : availableTabs[0];
  });
  const [penColor, setPenColor] = useState('#0B3C7D');
  const [canvasResetSignal, setCanvasResetSignal] = useState(0);
  const [tracedNow, setTracedNow] = useState(false);
  const [saveBanner, setSaveBanner] = useState('');

  // TAB A: ALPHABET WRITING STATE
  const [alphaGroupId, setAlphaGroupId] = useState<string>(effectiveGroups[0]?.id || 'en_upper');
  const [selectedAlphaId, setSelectedAlphaId] = useState<string>(
    effectiveGroups[0]?.items[0]?.id || ENGLISH_UPPER_LETTERS[0].id
  );
  const [alphaTyped, setAlphaTyped] = useState('');
  const [recognitionQuizActive, setRecognitionQuizActive] = useState(false);
  const [quizTargetId, setQuizTargetId] = useState<string>(
    effectiveGroups[0]?.items[0]?.id || ENGLISH_UPPER_LETTERS[0].id
  );
  const [quizFeedback, setQuizFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // TAB B: WORD WRITING STATE
  const [wordLangFilter, setWordLangFilter] = useState<'all' | 'en' | 'kn'>('all');
  const [wordMode, setWordMode] = useState<'trace' | 'listen' | 'missing' | 'copy'>('trace');
  const [selectedWordId, setSelectedWordId] = useState<string>(effectiveWords[0]?.id || '');
  const [wordTyped, setWordTyped] = useState('');
  const [missingInput, setMissingInput] = useState('');
  const [hideListenWord, setHideListenWord] = useState(true);
  const [wordFeedback, setWordFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // TAB C: SENTENCE WRITING STATE
  const [sentenceLangFilter, setSentenceLangFilter] = useState<'all' | 'en' | 'kn'>('all');
  const [sentenceMode, setSentenceMode] = useState<'picture' | 'arrange' | 'copy' | 'guided'>('picture');
  const [selectedSentenceId, setSelectedSentenceId] = useState<string>(
    effectiveSentences[0]?.id || ''
  );
  const [sentenceTyped, setSentenceTyped] = useState('');
  const [arrangedTokens, setArrangedTokens] = useState<string[]>([]);
  const [guidedBlankInput, setGuidedBlankInput] = useState('');
  const [sentenceFeedback, setSentenceFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Sync selections when switching between lessons in the Learning Path
  useEffect(() => {
    if (!lessonConfig) return;
    setActiveTab(
      availableTabs.includes(lessonConfig.defaultTab) ? lessonConfig.defaultTab : availableTabs[0]
    );
    const firstGrp = lessonConfig.letterGroups[0];
    if (firstGrp) {
      setAlphaGroupId(firstGrp.id);
      if (firstGrp.items[0]) {
        setSelectedAlphaId(firstGrp.items[0].id);
        setQuizTargetId(firstGrp.items[0].id);
      }
    }
    setWordLangFilter('all');
    if (lessonConfig.words[0]) setSelectedWordId(lessonConfig.words[0].id);
    setSentenceLangFilter('all');
    if (lessonConfig.sentences[0]) setSelectedSentenceId(lessonConfig.sentences[0].id);
    setAlphaTyped('');
    setWordTyped('');
    setMissingInput('');
    setSentenceTyped('');
    setArrangedTokens([]);
    setGuidedBlankInput('');
    setWordFeedback(null);
    setSentenceFeedback(null);
    setQuizFeedback(null);
    setRecognitionQuizActive(false);
    setCanvasResetSignal((s) => s + 1);
    setTracedNow(false);
  }, [lessonConfig?.configId]);

  const persistProgress = async (next: WritingPracticeProgress, toastText?: string) => {
    const itemsList = Object.values(next.items);
    const enriched: WritingPracticeProgress = {
      ...next,
      completedCount: itemsList.filter((i) => i.completed).length,
      updatedAt: new Date().toISOString(),
    };
    setProgress(enriched);
    try {
      window.localStorage.setItem(LOCAL_WRITING_STORAGE_KEY, JSON.stringify(enriched));
    } catch {
      // Ignore storage quota issues
    }
    if (student?.resumeKeyId) {
      await updateWritingPracticeProgress(enriched).catch(() => undefined);
    }
    if (toastText) {
      setSaveBanner(toastText);
      window.setTimeout(() => setSaveBanner(''), 2500);
    }
  };

  const activeAlphaGroupObj = useMemo(
    () => effectiveGroups.find((g) => g.id === alphaGroupId) || effectiveGroups[0] || null,
    [effectiveGroups, alphaGroupId]
  );

  const alphaList = useMemo(
    () => activeAlphaGroupObj?.items || [],
    [activeAlphaGroupObj]
  );

  const isAlphaKannada = Boolean(activeAlphaGroupObj?.isKannada);

  const currentAlpha = useMemo(
    () => alphaList.find((a) => a.id === selectedAlphaId) || alphaList[0],
    [alphaList, selectedAlphaId]
  );

  const hasMultiWordLangs = useMemo(
    () => new Set(effectiveWords.map((w) => w.lang)).size > 1,
    [effectiveWords]
  );

  const filteredWords = useMemo(
    () =>
      !hasMultiWordLangs || wordLangFilter === 'all'
        ? effectiveWords
        : effectiveWords.filter((w) => w.lang === wordLangFilter),
    [effectiveWords, hasMultiWordLangs, wordLangFilter]
  );

  const currentWord = useMemo(
    () => filteredWords.find((w) => w.id === selectedWordId) || filteredWords[0],
    [filteredWords, selectedWordId]
  );

  const hasMultiSentenceLangs = useMemo(
    () => new Set(effectiveSentences.map((s) => s.lang)).size > 1,
    [effectiveSentences]
  );

  const filteredSentences = useMemo(
    () =>
      !hasMultiSentenceLangs || sentenceLangFilter === 'all'
        ? effectiveSentences
        : effectiveSentences.filter((s) => s.lang === sentenceLangFilter),
    [effectiveSentences, hasMultiSentenceLangs, sentenceLangFilter]
  );

  const currentSentence = useMemo(
    () => filteredSentences.find((s) => s.id === selectedSentenceId) || filteredSentences[0],
    [filteredSentences, selectedSentenceId]
  );

  const resetWorkspaceInputs = () => {
    setCanvasResetSignal((s) => s + 1);
    setTracedNow(false);
  };

  const markItemPracticed = async (
    itemId: string,
    tab: 'alphabet' | 'word' | 'sentence',
    typedValue?: string,
    msg?: string
  ) => {
    const existing = progress.items[itemId];
    const next: WritingPracticeProgress = {
      ...progress,
      lastTab: tab,
      lastSubMode: tab === 'alphabet' ? alphaGroupId : tab === 'word' ? wordMode : sentenceMode,
      items: {
        ...progress.items,
        [itemId]: {
          itemId,
          tab,
          typedValue: typedValue ?? existing?.typedValue,
          traced: tracedNow || Boolean(existing?.traced),
          completed: true,
          attempts: (existing?.attempts || 0) + 1,
          updatedAt: new Date().toISOString(),
        },
      },
      completedCount: progress.completedCount,
      updatedAt: new Date().toISOString(),
    };
    await persistProgress(
      next,
      msg || (isKannada ? 'ಬರವಣಿಗೆ ಅಭ್ಯಾಸ ಉಳಿಸಲಾಗಿದೆ ⭐' : 'Writing practice saved ⭐')
    );
  };

  const startRecognitionQuiz = () => {
    const randomItem = alphaList[Math.floor(Math.random() * alphaList.length)];
    setQuizTargetId(randomItem.id);
    setQuizFeedback(null);
    setRecognitionQuizActive(true);
  };

  const quizTarget = useMemo(
    () => alphaList.find((a) => a.id === quizTargetId) || alphaList[0],
    [alphaList, quizTargetId]
  );

  const handleCheckWord = async () => {
    if (!currentWord) return;
    const expected =
      wordMode === 'missing' ? currentWord.missingAnswer : currentWord.word;
    const actual = (wordMode === 'missing' ? missingInput : wordTyped).trim();

    if (!actual) {
      setWordFeedback({
        ok: false,
        msg: isKannada ? 'ಮೊದಲು ಪದವನ್ನು ಬರೆಯಿರಿ!' : 'Please write or type the answer first!',
      });
      return;
    }

    const ok = actual.toLowerCase() === expected.toLowerCase();
    setWordFeedback({
      ok,
      msg: ok
        ? isKannada
          ? `ಶಹಬ್ಬಾಸ್! "${currentWord.word}" ಸರಿಯಾಗಿ ಬರೆದಿದ್ದೀರಿ!`
          : `Great job! You wrote "${currentWord.word}" correctly!`
        : isKannada
          ? `ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ! ಸರಿಯಾದ ಪದ: "${expected}"`
          : `Almost! Expected "${expected}". Try again!`,
    });
    if (ok) {
      await markItemPracticed(currentWord.id, 'word', actual);
    }
  };

  const handleCheckSentence = async () => {
    if (!currentSentence) return;
    if (sentenceMode === 'arrange') {
      const built = arrangedTokens.join(' ').trim();
      const target = currentSentence.sentence.trim();
      const ok = built.toLowerCase() === target.toLowerCase();
      setSentenceFeedback({
        ok,
        msg: ok
          ? isKannada
            ? 'ಅದ್ಭುತ! ಪದಗಳನ್ನು ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ ಜೋಡಿಸಿದ್ದೀರಿ!'
            : 'Awesome! Words arranged in the right sentence order!'
          : isKannada
            ? 'ಪದಗಳ ಕ್ರಮವನ್ನು ಮತ್ತೊಮ್ಮೆ ಪರಿಶೀಲಿಸಿ!'
            : 'Check the word order and try again!',
      });
      if (ok) await markItemPracticed(currentSentence.id, 'sentence', built);
      return;
    }

    if (sentenceMode === 'guided') {
      const actual = guidedBlankInput.trim();
      const ok = actual.toLowerCase() === currentSentence.guidedAnswer.toLowerCase();
      setSentenceFeedback({
        ok,
        msg: ok
          ? isKannada
            ? `ಸರಿ! ಪೂರ್ಣ ವಾಕ್ಯ: "${currentSentence.sentence}"`
            : `Correct! Full sentence: "${currentSentence.sentence}"`
          : isKannada
            ? `ಸುಳಿವು: "${currentSentence.guidedAnswer}" ಬಳಸಿ ನೋಡಿ!`
            : `Hint: Try "${currentSentence.guidedAnswer}" to complete the sentence.`,
      });
      if (ok) await markItemPracticed(currentSentence.id, 'sentence', actual);
      return;
    }

    // Picture / Copy mode
    const typed = sentenceTyped.trim();
    if (!typed && !tracedNow) {
      setSentenceFeedback({
        ok: false,
        msg: isKannada
          ? 'ದಯವಿಟ್ಟು ಮೇಲಿನ ಹಾಳೆಯಲ್ಲಿ ತಿದ್ದಿ ಅಥವಾ ವಾಕ್ಯವನ್ನು ಬರೆಯಿರಿ!'
          : 'Please trace on the board or write the sentence below!',
      });
      return;
    }
    setSentenceFeedback({
      ok: true,
      msg: isKannada
        ? 'ನಿಮ್ಮ ವಾಕ್ಯ ಬರವಣಿಗೆ ಅಭ್ಯಾಸ ಉಳಿಸಲಾಗಿದೆ ⭐'
        : 'Wonderful sentence practice! Saved to your progress ⭐',
    });
    await markItemPracticed(currentSentence.id, 'sentence', typed || currentSentence.sentence);
  };

  return (
    <div className="space-y-6">
      {/* Summary Header + Scoped Writing Tabs */}
      <div className="rounded-[24px] border-2 border-[#D9E6F5] bg-gradient-to-br from-[#FFFDF7] via-white to-[#EEF6FF] p-5 shadow-[0_8px_22px_rgba(11,60,125,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {lessonConfig
                ? lessonConfig.sourcePagesLabel
                : isKannada
                  ? '೧ನೇ ತರಗತಿ ವಿಶೇಷ ಅಭ್ಯಾಸ'
                  : 'Class 1 Exclusive Practice Hub'}
            </p>
            <h2
              className={`mt-1 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl ${
                isKannada ? 'student-kn' : 'sh-display'
              }`}
            >
              {lessonConfig
                ? isKannada
                  ? lessonConfig.titleKn
                  : lessonConfig.titleEn
                : isKannada
                  ? 'ಬರವಣಿಗೆ ಅಭ್ಯಾಸ (Writing Practice)'
                  : 'Writing Practice / ಬರವಣಿಗೆ ಅಭ್ಯಾಸ'}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {embeddedInLesson
                ? isKannada
                  ? 'ಈ ಪಾಠದಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿಸಲಾಗಿರುವ ಅಕ್ಷರ, ಪದ ಮತ್ತು ವಾಕ್ಯಗಳನ್ನು ಇಲ್ಲಿ ತಿದ್ದಿ ಬರೆಯಿರಿ.'
                  : 'Practice writing the exact letters, words, and sentences taught in this lesson.'
                : isKannada
                  ? 'ಅಕ್ಷರಗಳು, ಪದಗಳು ಮತ್ತು ಸರಳ ವಾಕ್ಯಗಳನ್ನು ತಿದ್ದಿ ಮತ್ತು ಟೈಪ್ ಮಾಡಿ ಕಲಿಯಿರಿ.'
                  : 'Trace, listen, and write English & Kannada letters, words, and simple sentences.'}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#FFD76A] bg-[#FFF8E1] px-4 py-2.5 text-center">
            <p className="text-2xl font-extrabold text-[#8A5A00]">⭐ {progress.completedCount}</p>
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#8A5A00]">
              {isKannada ? 'ಅಭ್ಯಾಸ ಮಾಡಿದವು' : 'Items Practiced'}
            </p>
          </div>
        </div>

        {/* Scoped Writing Tabs (Only shows Alphabet / Word / Sentence tabs relevant to this lesson) */}
        <div
          className={`mt-4 grid grid-cols-1 gap-2 ${
            availableTabs.length === 1
              ? 'sm:grid-cols-1'
              : availableTabs.length === 2
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-3'
          }`}
        >
          {(
            [
              {
                id: 'alphabet',
                titleEn: 'Alphabet & Letter Writing',
                titleKn: 'ಅಕ್ಷರ / ರೇಖಾಭ್ಯಾಸ ಬರವಣಿಗೆ',
                subEn: isKannada ? 'ಅಕ್ಷರ ಗುರುತು & ತಿದ್ದಿ ಬರವಣಿಗೆ' : 'Letter recognition & tracing',
              },
              {
                id: 'word',
                titleEn: 'Word Writing',
                titleKn: 'ಪದ ಬರವಣಿಗೆ',
                subEn: isKannada ? 'ಚಿತ್ರ, ಕೇಳಿ, ಬಿಟ್ಟ ಅಕ್ಷರ & ನೋಡಿ ಬರೆಯಿರಿ' : 'Picture, Listen, Missing Letters & Copy',
              },
              {
                id: 'sentence',
                titleEn: 'Sentence Writing',
                titleKn: 'ವಾಕ್ಯ ಬರವಣಿಗೆ',
                subEn: isKannada ? 'ಚಿತ್ರ ವಾಕ್ಯ, ಪದ ಜೋಡಣೆ & ಪೂರ್ಣಗೊಳಿಸಿ' : 'Picture Sentences, Arrange & Complete',
              },
            ] as const
          )
            .filter((t) => availableTabs.includes(t.id))
            .map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.id);
                    resetWorkspaceInputs();
                    void persistProgress({ ...progress, lastTab: t.id });
                  }}
                  className={`rounded-2xl border-2 p-3 text-left transition ${
                    active
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                      : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                  }`}
                >
                  <p className={`text-sm font-extrabold ${isKannada ? 'student-kn' : ''}`}>
                    {isKannada ? t.titleKn : t.titleEn}
                  </p>
                  <p
                    className={`mt-0.5 text-[11px] font-bold ${
                      active ? 'text-[#FFC93C]' : 'text-[#5B6B85]'
                    }`}
                  >
                    {t.subEn}
                  </p>
                </button>
              );
            })}
        </div>
      </div>

      {saveBanner && (
        <div className="flex items-center gap-2 rounded-2xl border-2 border-[#7BD389] bg-[#E3F6E7] px-4 py-2.5 text-sm font-extrabold text-[#14532D]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB A: ALPHABET WRITING                                           */}
      {/* ================================================================= */}
      {activeTab === 'alphabet' && currentAlpha && (
        <div className="space-y-4">
          {/* Alphabet Group Pills + Letter Recognition Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {effectiveGroups.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => {
                    setAlphaGroupId(grp.id);
                    setRecognitionQuizActive(false);
                    setQuizFeedback(null);
                    setAlphaTyped('');
                    resetWorkspaceInputs();
                    if (grp.items[0]) {
                      setSelectedAlphaId(grp.items[0].id);
                      setQuizTargetId(grp.items[0].id);
                    }
                  }}
                  className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                    alphaGroupId === grp.id
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                  }`}
                >
                  {isKannada ? grp.labelKn : grp.labelEn}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                recognitionQuizActive ? setRecognitionQuizActive(false) : startRecognitionQuiz()
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                recognitionQuizActive
                  ? 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]'
                  : 'border-[#4FC3F7] bg-[#EEF6FF] text-[#0B3C7D]'
              }`}
            >
              <HelpCircle className="h-4 w-4" />
              <span>
                {recognitionQuizActive
                  ? isKannada
                    ? 'ಬರವಣಿಗೆಗೆ ಮರಳಿ'
                    : 'Back to Tracing'
                  : isKannada
                    ? 'ಅಕ್ಷರ ಗುರುತಿಸುವ ಆಟ'
                    : 'Letter Recognition Game'}
              </span>
            </button>
          </div>

          {/* Recognition Quiz Banner */}
          {recognitionQuizActive && quizTarget && (
            <div className="rounded-2xl border-2 border-[#4FC3F7] bg-[#EEF6FF] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <QuestionListenButton
                    text={quizTarget.soundHint}
                    textKn={quizTarget.soundHint}
                    preferKannada={isAlphaKannada}
                    label={isKannada ? 'ಅಕ್ಷರ ಕೇಳಿ' : 'Hear Letter'}
                  />
                  <div>
                    <p className="text-sm font-extrabold text-[#0B3C7D]">
                      {isKannada
                        ? 'ಧ್ವನಿ ಕೇಳಿ ಕೆಳಗಿನ ಅಕ್ಷರಗಳ ಪಟ್ಟಿಯಿಂದ ಸರಿಯಾದ ಅಕ್ಷರವನ್ನು ಒತ್ತಿ!'
                        : 'Listen to the letter sound and tap the matching letter below!'}
                    </p>
                    <p className="text-xs font-semibold text-[#5B6B85]">
                      {isKannada ? `ಸುಳಿವು: ${quizTarget.sampleWord}` : `Word Hint: ${quizTarget.sampleWord}`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={startRecognitionQuiz}
                  className="rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white"
                >
                  {isKannada ? 'ಮುಂದಿನ ಅಕ್ಷರ' : 'Next Letter'}
                </button>
              </div>
              {quizFeedback && (
                <p
                  className={`mt-2 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    quizFeedback.ok
                      ? 'bg-[#E3F6E7] text-[#14532D]'
                      : 'bg-[#FFF8E1] text-[#8A5A00]'
                  }`}
                >
                  {quizFeedback.msg}
                </p>
              )}
            </div>
          )}

          {/* Letter Grid */}
          <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
            <div className="flex flex-wrap gap-2">
              {alphaList.map((item) => {
                const done = Boolean(progress.items[item.id]?.completed);
                const selected = item.id === currentAlpha.id;
                const isKnChar = isAlphaKannada;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (recognitionQuizActive && quizTarget) {
                        const ok = item.id === quizTarget.id;
                        setQuizFeedback({
                          ok,
                          msg: ok
                            ? `⭐ "${item.char}" (${item.sampleWord}) — Correct!`
                            : `Try again! Look for "${quizTarget.sampleWord}".`,
                        });
                        if (ok) {
                          void markItemPracticed(item.id, 'alphabet', item.char);
                        }
                        return;
                      }
                      setSelectedAlphaId(item.id);
                      setAlphaTyped('');
                      resetWorkspaceInputs();
                    }}
                    className={`relative min-h-[46px] min-w-[46px] rounded-xl border-2 px-3 py-2 text-lg font-extrabold transition ${
                      isKnChar ? 'student-kn' : 'student-en'
                    } ${
                      selected && !recognitionQuizActive
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                        : done
                          ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#1D2B45] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {item.char}
                    {done && (
                      <span className="absolute -right-1 -top-1 text-[10px]">⭐</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Letter Tracing & Keyboard Practice */}
          {!recognitionQuizActive && (
            <div className="rounded-[24px] border-2 border-[#D9E6F5] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#FFD76A] bg-[#FFF8E1] text-4xl font-extrabold text-[#0B3C7D] ${
                      isAlphaKannada ? 'student-kn' : 'student-en'
                    }`}
                  >
                    {currentAlpha.char}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0B3C7D]">
                      {currentAlpha.soundHint}
                    </p>
                    <p className="text-xs font-bold text-[#5B6B85]">
                      {isKannada
                        ? 'ಬೆರಳು ಅಥವಾ ಮೌಸ್ ಬಳಸಿ ಕೆಳಗಿನ ಹಾಳೆಯಲ್ಲಿ ತಿದ್ದಿ ಮತ್ತು ಬರೆಯಿರಿ.'
                        : 'Trace over the dotted guide with your finger or mouse, then type it below.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <QuestionListenButton
                    text={`${currentAlpha.char}. ${currentAlpha.sampleWord}`}
                    textKn={`${currentAlpha.char}. ${currentAlpha.sampleWord}`}
                    preferKannada={isAlphaKannada}
                    label={isKannada ? 'ಉಚ್ಚಾರ ಕೇಳಿ' : 'Hear Letter'}
                  />
                  {PEN_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setPenColor(c.hex)}
                      aria-label={`${c.label} pen`}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        penColor === c.hex ? 'scale-110 border-[#1D2B45]' : 'border-white'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                  <button
                    type="button"
                    onClick={resetWorkspaceInputs}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    {isKannada ? 'ಅಳಿಸಿ' : 'Clear Board'}
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <TracingCanvas
                  guideText={currentAlpha.char}
                  isKannadaText={isAlphaKannada}
                  hasPainted={tracedNow}
                  onPaintStart={() => setTracedNow(true)}
                  resetSignal={canvasResetSignal}
                  penColor={penColor}
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <div>
                  <label className="mb-1 block text-xs font-extrabold text-[#5B6B85]">
                    {isKannada
                      ? `ಕೀಬೋರ್ಡ್‌ನಲ್ಲಿ "${currentAlpha.char}" ಅಕ್ಷರವನ್ನು ಟೈಪ್ ಮಾಡಿ:`
                      : `Type "${currentAlpha.char}" using your keyboard (or tap letter tile):`}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={alphaTyped}
                      onChange={(e) => setAlphaTyped(e.target.value)}
                      placeholder={currentAlpha.char}
                      className={`w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-2.5 text-xl font-extrabold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none ${
                        isAlphaKannada ? 'student-kn' : 'student-en'
                      }`}
                    />
                    {isAlphaKannada && (
                      <button
                        type="button"
                        onClick={() => setAlphaTyped((prev) => `${prev}${currentAlpha.char}`)}
                        className="student-kn shrink-0 rounded-xl border-2 border-[#4FC3F7] bg-[#EEF6FF] px-3 py-2.5 text-base font-extrabold text-[#0B3C7D]"
                      >
                        + {currentAlpha.char}
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void markItemPracticed(currentAlpha.id, 'alphabet', alphaTyped || currentAlpha.char)
                  }
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                >
                  <Sparkles className="h-4 w-4 text-[#FFC93C]" />
                  <span>
                    {progress.items[currentAlpha.id]?.completed
                      ? isKannada
                        ? 'ಮತ್ತೆ ಉಳಿಸಿ ✓'
                        : 'Save Again ✓'
                      : isKannada
                        ? 'ಅಭ್ಯಾಸ ಉಳಿಸಿ ⭐'
                        : 'Mark Practiced ⭐'}
                  </span>
                </button>
              </div>

              {(() => {
                const alphaIdx = alphaList.findIndex((a) => a.id === currentAlpha.id);
                const hasPrevAlpha = alphaIdx > 0;
                const hasNextAlpha = alphaIdx >= 0 && alphaIdx + 1 < alphaList.length;
                const nextTab = availableTabs.includes('word')
                  ? 'word'
                  : availableTabs.includes('sentence')
                    ? 'sentence'
                    : null;
                return (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3">
                    <button
                      type="button"
                      disabled={!hasPrevAlpha}
                      onClick={() => {
                        if (!hasPrevAlpha) return;
                        setSelectedAlphaId(alphaList[alphaIdx - 1].id);
                        setAlphaTyped('');
                        resetWorkspaceInputs();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-45"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>{isKannada ? 'ಹಿಂದಿನ ಅಕ್ಷರ' : 'Previous Letter'}</span>
                    </button>

                    {hasNextAlpha ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAlphaId(alphaList[alphaIdx + 1].id);
                          setAlphaTyped('');
                          resetWorkspaceInputs();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                      >
                        <span>
                          {isKannada
                            ? `ಮುಂದಿನ ಅಕ್ಷರ (${alphaList[alphaIdx + 1].char})`
                            : `Next Letter (${alphaList[alphaIdx + 1].char})`}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : nextTab ? (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab(nextTab);
                          resetWorkspaceInputs();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                      >
                        <span>
                          {nextTab === 'word'
                            ? isKannada
                              ? 'ಪದ ಬರೆಯುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ'
                              : 'Next: Word Writing'
                            : isKannada
                              ? 'ವಾಕ್ಯ ಬರೆಯುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ'
                              : 'Next: Sentence Writing'}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB B: WORD WRITING                                               */}
      {/* ================================================================= */}
      {activeTab === 'word' && currentWord && (
        <div className="space-y-4">
          {/* Sub-modes + Language Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'trace', label: isKannada ? 'ತಿದ್ದಿ ಬರೆಯಿರಿ (Trace & Write)' : 'Trace & Write' },
                  { id: 'listen', label: isKannada ? 'ಕೇಳಿ ಬರೆಯಿರಿ (Listen & Write)' : 'Listen & Write' },
                  { id: 'missing', label: isKannada ? 'ಬಿಟ್ಟ ಅಕ್ಷರ ತುಂಬಿ (Missing Letters)' : 'Missing Letters' },
                  { id: 'copy', label: isKannada ? 'ನೋಡಿ ಬರೆಯಿರಿ (Copy Word)' : 'Copy Displayed Word' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setWordMode(m.id);
                    setWordTyped('');
                    setMissingInput('');
                    setWordFeedback(null);
                    resetWorkspaceInputs();
                  }}
                  className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                    wordMode === m.id
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {hasMultiWordLangs && (
              <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-xs font-extrabold">
                {(['all', 'en', 'kn'] as const).map((lf) => (
                  <button
                    key={lf}
                    type="button"
                    onClick={() => {
                      setWordLangFilter(lf);
                      setWordFeedback(null);
                      setWordTyped('');
                      setMissingInput('');
                      const nextList =
                        lf === 'all'
                          ? effectiveWords
                          : effectiveWords.filter((w) => w.lang === lf);
                      if (nextList[0]) setSelectedWordId(nextList[0].id);
                    }}
                    className={`px-3 py-1.5 ${
                      wordLangFilter === lf ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                    }`}
                  >
                    {lf === 'all' ? 'All Words' : lf === 'en' ? 'English' : 'ಕನ್ನಡ'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Word Picker Ribbon */}
          <div className="flex flex-wrap gap-2">
            {filteredWords.map((w) => {
              const done = Boolean(progress.items[w.id]?.completed);
              const active = w.id === currentWord.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setSelectedWordId(w.id);
                    setWordTyped('');
                    setMissingInput('');
                    setWordFeedback(null);
                    resetWorkspaceInputs();
                  }}
                  className={`rounded-xl border-2 px-3.5 py-2 text-sm font-extrabold transition ${
                    w.lang === 'kn' ? 'student-kn' : 'student-en'
                  } ${
                    active
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : done
                        ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                        : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                  }`}
                >
                  {wordMode === 'listen' && hideListenWord ? w.clueEn.split(' ')[0] : w.word}{' '}
                  {done ? '⭐' : ''}
                </button>
              );
            })}
          </div>

          {/* Word Practice Card */}
          <div className="rounded-[24px] border-2 border-[#D9E6F5] bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <PictureBadge visualKey={currentWord.visualKey} size="lg" />
                <div>
                  <p className="text-xs font-extrabold uppercase text-[#1B5FB0]">
                    {wordMode === 'missing'
                      ? isKannada
                        ? 'ಬಿಟ್ಟ ಅಕ್ಷರ ಬರೆಯಿರಿ'
                        : 'Fill the Missing Letter'
                      : wordMode === 'listen'
                        ? isKannada
                          ? 'ಪದ ಕೇಳಿ ಬರೆಯಿರಿ'
                          : 'Listen & Write Dictation'
                        : isKannada
                          ? 'ಚಿತ್ರ ನೋಡಿ ಪದ ಬರೆಯಿರಿ'
                          : 'Picture Word Practice'}
                  </p>

                  {wordMode === 'listen' ? (
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-2xl font-extrabold text-[#0B3C7D]">
                        {hideListenWord ? '• • • • •' : currentWord.word}
                      </span>
                      <button
                        type="button"
                        onClick={() => setHideListenWord((prev) => !prev)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] px-2.5 py-1 text-xs font-bold text-[#5B6B85]"
                      >
                        {hideListenWord ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        {hideListenWord ? 'Peek' : 'Hide'}
                      </button>
                    </div>
                  ) : (
                    <h3
                      className={`mt-1 text-3xl font-extrabold text-[#0B3C7D] ${
                        currentWord.lang === 'kn' ? 'student-kn' : 'student-en'
                      }`}
                    >
                      {wordMode === 'missing' ? currentWord.missingPattern : currentWord.word}
                    </h3>
                  )}

                  <p className="mt-1 text-xs font-bold text-[#5B6B85]">
                    {isKannada ? currentWord.clueKn : currentWord.clueEn}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <QuestionListenButton
                  text={currentWord.word}
                  textKn={currentWord.word}
                  preferKannada={currentWord.lang === 'kn'}
                  label={isKannada ? 'ಪದ ಕೇಳಿ' : 'Hear Word'}
                />
                <button
                  type="button"
                  onClick={resetWorkspaceInputs}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isKannada ? 'ಮತ್ತೆ ಬರೆಯಿರಿ' : 'Reset'}
                </button>
              </div>
            </div>

            {(wordMode === 'trace' || wordMode === 'copy') && (
              <TracingCanvas
                guideText={wordMode === 'trace' ? currentWord.word : ''}
                isKannadaText={currentWord.lang === 'kn'}
                hasPainted={tracedNow}
                onPaintStart={() => setTracedNow(true)}
                resetSignal={canvasResetSignal}
                penColor={penColor}
              />
            )}

            <div className="space-y-2.5">
              <label className="block text-xs font-extrabold text-[#5B6B85]">
                {wordMode === 'missing'
                  ? isKannada
                    ? 'ಬಿಟ್ಟಿರುವ ಅಕ್ಷರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ:'
                    : 'Type the missing letter(s):'
                  : isKannada
                    ? 'ಪದವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ (ಅಥವಾ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬಳಸಿ):'
                    : 'Write / type the word cleanly (or use Voice Typing):'}
              </label>
              <input
                type="text"
                value={wordMode === 'missing' ? missingInput : wordTyped}
                onChange={(e) =>
                  wordMode === 'missing'
                    ? setMissingInput(e.target.value)
                    : setWordTyped(e.target.value)
                }
                placeholder={
                  wordMode === 'missing'
                    ? isKannada
                      ? 'ಬಿಟ್ಟ ಅಕ್ಷರ...'
                      : 'Missing letter...'
                    : isKannada
                      ? 'ಪದವನ್ನು ಟೈಪ್ ಮಾಡಿ...'
                      : 'Type the word...'
                }
                className={`w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-3 text-xl font-extrabold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none ${
                  currentWord.lang === 'kn' ? 'student-kn' : 'student-en'
                }`}
              />

              {/* Helpful Kannada quick-akshara chips if user has no Kannada IME */}
              {currentWord.lang === 'kn' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-extrabold text-[#5B6B85]">
                    ಸುಲಭ ಕನ್ನಡ ಅಕ್ಷರಗಳು:
                  </span>
                  {Array.from(
                    new Set(
                      wordMode === 'missing'
                        ? [currentWord.missingAnswer, ...currentWord.word.split('')]
                        : currentWord.word.split('')
                    )
                  ).map((part) => (
                    <button
                      key={part}
                      type="button"
                      onClick={() =>
                        wordMode === 'missing'
                          ? setMissingInput((p) => p + part)
                          : setWordTyped((p) => p + part)
                      }
                      className="student-kn rounded-lg border border-[#B9D5F7] bg-[#EEF6FF] px-2.5 py-1 text-sm font-extrabold text-[#0B3C7D]"
                    >
                      {part}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <VoiceTypingButton
                  currentValue={wordMode === 'missing' ? missingInput : wordTyped}
                  onChange={(v) =>
                    wordMode === 'missing' ? setMissingInput(v) : setWordTyped(v)
                  }
                  defaultLang={currentWord.lang === 'kn' ? 'kn-IN' : 'en-IN'}
                  isKannada={currentWord.lang === 'kn'}
                  compact
                />
                <button
                  type="button"
                  onClick={() => void handleCheckWord()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#FFC93C]" />
                  <span>{isKannada ? 'ಪರಿಶೀಲಿಸಿ & ಉಳಿಸಿ' : 'Check & Save'}</span>
                </button>
              </div>
            </div>

            {wordFeedback && (
              <div
                className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
                  wordFeedback.ok
                    ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]'
                }`}
              >
                {wordFeedback.msg}
              </div>
            )}

            {(() => {
              const wordIdx = filteredWords.findIndex((w) => w.id === currentWord.id);
              const hasPrevWord = wordIdx > 0;
              const hasNextWord = wordIdx >= 0 && wordIdx + 1 < filteredWords.length;
              const hasSentenceTab = availableTabs.includes('sentence');
              return (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3">
                  <button
                    type="button"
                    disabled={!hasPrevWord}
                    onClick={() => {
                      if (!hasPrevWord) return;
                      setSelectedWordId(filteredWords[wordIdx - 1].id);
                      setWordTyped('');
                      setMissingInput('');
                      setWordFeedback(null);
                      resetWorkspaceInputs();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-45"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{isKannada ? 'ಹಿಂದಿನ ಪದ' : 'Previous Word'}</span>
                  </button>

                  {hasNextWord ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWordId(filteredWords[wordIdx + 1].id);
                        setWordTyped('');
                        setMissingInput('');
                        setWordFeedback(null);
                        resetWorkspaceInputs();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                    >
                      <span>{isKannada ? 'ಮುಂದಿನ ಪದ' : 'Next Word'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : hasSentenceTab ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('sentence');
                        resetWorkspaceInputs();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                    >
                      <span>
                        {isKannada ? 'ವಾಕ್ಯ ಬರೆಯುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ' : 'Next: Sentence Writing'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB C: SENTENCE WRITING                                           */}
      {/* ================================================================= */}
      {activeTab === 'sentence' && currentSentence && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'picture', label: isKannada ? 'ಚಿತ್ರ ನೋಡಿ ವಾಕ್ಯ ಬರೆಯಿರಿ' : 'Picture Sentence' },
                  { id: 'arrange', label: isKannada ? 'ಪದಗಳನ್ನು ಜೋಡಿಸಿ' : 'Arrange Words' },
                  { id: 'copy', label: isKannada ? 'ನೋಡಿ ಬರೆಯಿರಿ' : 'Copy & Write' },
                  { id: 'guided', label: isKannada ? 'ವಾಕ್ಯ ಪೂರ್ಣಗೊಳಿಸಿ' : 'Guided Completion' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSentenceMode(m.id);
                    setSentenceTyped('');
                    setArrangedTokens([]);
                    setGuidedBlankInput('');
                    setSentenceFeedback(null);
                    resetWorkspaceInputs();
                  }}
                  className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                    sentenceMode === m.id
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {hasMultiSentenceLangs && (
              <div className="inline-flex overflow-hidden rounded-xl border border-[#D9E6F5] bg-white text-xs font-extrabold">
                {(['all', 'en', 'kn'] as const).map((lf) => (
                  <button
                    key={lf}
                    type="button"
                    onClick={() => {
                      setSentenceLangFilter(lf);
                      setSentenceFeedback(null);
                      setSentenceTyped('');
                      setArrangedTokens([]);
                      setGuidedBlankInput('');
                      const nextList =
                        lf === 'all'
                          ? effectiveSentences
                          : effectiveSentences.filter((s) => s.lang === lf);
                      if (nextList[0]) setSelectedSentenceId(nextList[0].id);
                    }}
                    className={`px-3 py-1.5 ${
                      sentenceLangFilter === lf ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                    }`}
                  >
                    {lf === 'all' ? 'All Sentences' : lf === 'en' ? 'English' : 'ಕನ್ನಡ'}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {filteredSentences.map((s, idx) => {
              const done = Boolean(progress.items[s.id]?.completed);
              const active = s.id === currentSentence.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSelectedSentenceId(s.id);
                    setSentenceTyped('');
                    setArrangedTokens([]);
                    setGuidedBlankInput('');
                    setSentenceFeedback(null);
                    resetWorkspaceInputs();
                  }}
                  className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : done
                        ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                        : 'border-[#D9E6F5] bg-white text-[#1D2B45]'
                  }`}
                >
                  #{idx + 1} ({s.lang === 'kn' ? 'ಕನ್ನಡ' : 'EN'}) {done ? '⭐' : ''}
                </button>
              );
            })}
          </div>

          <div className="rounded-[24px] border-2 border-[#D9E6F5] bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <PictureBadge visualKey={currentSentence.visualKey} size="lg" />
                <div>
                  <p className="text-xs font-bold text-[#5B6B85]">
                    {isKannada ? currentSentence.promptKn : currentSentence.promptEn}
                  </p>
                  <p
                    className={`mt-1 text-xl font-extrabold text-[#0B3C7D] ${
                      currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                    }`}
                  >
                    {sentenceMode === 'guided'
                      ? currentSentence.guidedTemplate
                      : sentenceMode === 'arrange'
                        ? isKannada
                          ? 'ಕೆಳಗಿನ ಪದಗಳನ್ನು ಒತ್ತಿ ವಾಕ್ಯ ರಚಿಸಿ:'
                          : 'Tap the word tiles in order to form a sentence:'
                        : currentSentence.sentence}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <QuestionListenButton
                  text={currentSentence.sentence}
                  textKn={currentSentence.sentence}
                  preferKannada={currentSentence.lang === 'kn'}
                  label={isKannada ? 'ವಾಕ್ಯ ಕೇಳಿ' : 'Hear Sentence'}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSentenceTyped('');
                    setArrangedTokens([]);
                    setGuidedBlankInput('');
                    setSentenceFeedback(null);
                    resetWorkspaceInputs();
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isKannada ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}
                </button>
              </div>
            </div>

            {(sentenceMode === 'picture' || sentenceMode === 'copy') && (
              <>
                <TracingCanvas
                  guideText={sentenceMode === 'copy' ? currentSentence.sentence : ''}
                  isKannadaText={currentSentence.lang === 'kn'}
                  hasPainted={tracedNow}
                  onPaintStart={() => setTracedNow(true)}
                  resetSignal={canvasResetSignal}
                  penColor={penColor}
                />
                <textarea
                  rows={3}
                  value={sentenceTyped}
                  onChange={(e) => setSentenceTyped(e.target.value)}
                  placeholder={
                    currentSentence.lang === 'kn'
                      ? 'ಮೇಲಿನ ವಾಕ್ಯವನ್ನು ಇಲ್ಲಿ ಸುಂದರವಾಗಿ ಬರೆಯಿರಿ...'
                      : 'Write your complete sentence neatly here...'
                  }
                  className={`w-full rounded-xl border-2 border-[#D9E6F5] p-3.5 text-lg font-extrabold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none ${
                    currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                  }`}
                />
                <VoiceTypingButton
                  currentValue={sentenceTyped}
                  onChange={setSentenceTyped}
                  defaultLang={currentSentence.lang === 'kn' ? 'kn-IN' : 'en-IN'}
                  isKannada={currentSentence.lang === 'kn'}
                  compact
                />
              </>
            )}

            {sentenceMode === 'arrange' && (
              <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
                <div className="flex flex-wrap gap-2">
                  {currentSentence.scrambledWords.map((tok, i) => {
                    const used = arrangedTokens.includes(tok);
                    return (
                      <button
                        key={`${tok}-${i}`}
                        type="button"
                        disabled={used}
                        onClick={() => setArrangedTokens((prev) => [...prev, tok])}
                        className={`rounded-xl border-2 px-3.5 py-2 text-base font-extrabold transition ${
                          currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                        } ${
                          used
                            ? 'border-slate-200 bg-slate-100 text-slate-400'
                            : 'border-[#0B3C7D] bg-white text-[#0B3C7D] hover:bg-[#FFF8E1]'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`min-h-[54px] flex-1 rounded-xl border-2 border-dashed border-[#B9D5F7] bg-white p-3 text-lg font-extrabold text-[#1D2B45] ${
                      currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                    }`}
                  >
                    {arrangedTokens.length > 0
                      ? arrangedTokens.join(' ')
                      : isKannada
                        ? 'ನಿಮ್ಮ ವಾಕ್ಯ ಇಲ್ಲಿ ರೂಪುಗೊಳ್ಳುತ್ತದೆ...'
                        : 'Your arranged sentence will appear here...'}
                  </div>
                  {arrangedTokens.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setArrangedTokens((prev) => prev.slice(0, -1))}
                      className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
                    >
                      {isKannada ? '← ಹಿಂದಕ್ಕೆ' : '← Undo'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {sentenceMode === 'guided' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#5B6B85]">
                    {isKannada ? 'ಸಹಾಯಕ ಪದ:' : 'Word Helper:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuidedBlankInput(currentSentence.guidedAnswer)}
                    className={`rounded-xl border-2 border-[#4FC3F7] bg-[#EEF6FF] px-3 py-1 text-sm font-extrabold text-[#0B3C7D] ${
                      currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                    }`}
                  >
                    {currentSentence.guidedAnswer}
                  </button>
                </div>
                <input
                  type="text"
                  value={guidedBlankInput}
                  onChange={(e) => setGuidedBlankInput(e.target.value)}
                  placeholder={
                    currentSentence.lang === 'kn' ? 'ಬಿಟ್ಟ ಪದವನ್ನು ಬರೆಯಿರಿ...' : 'Type missing word...'
                  }
                  className={`w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-3 text-lg font-extrabold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none ${
                    currentSentence.lang === 'kn' ? 'student-kn' : 'student-en'
                  }`}
                />
                <VoiceTypingButton
                  currentValue={guidedBlankInput}
                  onChange={setGuidedBlankInput}
                  defaultLang={currentSentence.lang === 'kn' ? 'kn-IN' : 'en-IN'}
                  isKannada={currentSentence.lang === 'kn'}
                  compact
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleCheckSentence()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
              >
                <PenTool className="h-4 w-4 text-[#FFC93C]" />
                <span>{isKannada ? 'ವಾಕ್ಯ ಉಳಿಸಿ & ಪರಿಶೀಲಿಸಿ' : 'Check & Save Sentence'}</span>
              </button>
            </div>

            {sentenceFeedback && (
              <div
                className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold ${
                  sentenceFeedback.ok
                    ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#FFC93C] bg-[#FFF8E1] text-[#8A5A00]'
                }`}
              >
                {sentenceFeedback.msg}
              </div>
            )}

            {(() => {
              const sentIdx = filteredSentences.findIndex((s) => s.id === currentSentence.id);
              const hasPrevSent = sentIdx > 0;
              const hasNextSent = sentIdx >= 0 && sentIdx + 1 < filteredSentences.length;
              return (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3">
                  <button
                    type="button"
                    disabled={!hasPrevSent}
                    onClick={() => {
                      if (!hasPrevSent) return;
                      setSelectedSentenceId(filteredSentences[sentIdx - 1].id);
                      setSentenceTyped('');
                      setArrangedTokens([]);
                      setGuidedBlankInput('');
                      setSentenceFeedback(null);
                      resetWorkspaceInputs();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-45"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{isKannada ? 'ಹಿಂದಿನ ವಾಕ್ಯ' : 'Previous Sentence'}</span>
                  </button>

                  {hasNextSent && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSentenceId(filteredSentences[sentIdx + 1].id);
                        setSentenceTyped('');
                        setArrangedTokens([]);
                        setGuidedBlankInput('');
                        setSentenceFeedback(null);
                        resetWorkspaceInputs();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
                    >
                      <span>{isKannada ? 'ಮುಂದಿನ ವಾಕ್ಯ' : 'Next Sentence'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
