import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Lightbulb,
  PenLine,
  Printer,
  RotateCcw,
  Star,
  XCircle,
} from 'lucide-react';
import type { LessonLearningPackage, StudentIdentityProfile } from '../../types/step4';
import {
  buildTieredUnitTestPapers,
  gradeTieredUnitTestPaper,
  type ImageFocusCrop,
  type TieredAttemptResult,
  type TieredUnitTestPaper,
  type TieredUnitTestQuestion,
  type UnitTestTier,
} from '../../utils/tieredUnitTestBuilder';
import {
  downloadMarkedResultSheetHtml,
  downloadTieredAnswerSheetHtml,
  downloadTieredQuestionPaperHtml,
  printTieredQuestionPaperDirect,
} from '../../utils/unitTestPrintHtml';
import { ConfettiBurst, ExplorerProgressBar } from './ExplorerPrimitives';
import { PictureBadge } from './PictureVisuals';
import { QuestionListenButton } from './QuestionListenButton';
import { VoiceTypingButton } from './VoiceTypingButton';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { useAuth } from '../../context/AuthContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';

interface TieredUnitTestStudioProps {
  pkg: LessonLearningPackage;
  student: StudentIdentityProfile | null;
  isKannada?: boolean;
  schoolName?: string;
  schoolAddress?: string;
  classLabel?: string;
  /** Default view mode — teachers in catalog often want 'paper' preview, students want 'exam'. */
  defaultMode?: 'exam' | 'paper' | 'answer_key';
}

type StudioViewMode = 'exam' | 'paper' | 'answer_key' | 'result';

function storageKey(lessonId: string, studentKey: string, tier: UnitTestTier): string {
  return `smartlearn_tiered_ut_${lessonId}_${studentKey}_${tier}`;
}

function loadBestResult(
  lessonId: string,
  studentKey: string,
  tier: UnitTestTier
): TieredAttemptResult | null {
  try {
    const raw = window.localStorage.getItem(storageKey(lessonId, studentKey, tier));
    if (!raw) return null;
    return JSON.parse(raw) as TieredAttemptResult;
  } catch {
    return null;
  }
}

function saveResult(lessonId: string, studentKey: string, res: TieredAttemptResult): void {
  try {
    window.localStorage.setItem(storageKey(lessonId, studentKey, res.tier), JSON.stringify(res));
  } catch {
    // Ignore storage quota errors
  }
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function groupBySection(questions: TieredUnitTestQuestion[]) {
  const map = new Map<
    string,
    { code: string; titleEn: string; titleKn: string; marksFormula?: string; marks: number; items: TieredUnitTestQuestion[] }
  >();
  for (const q of questions) {
    const cur = map.get(q.sectionCode) || {
      code: q.sectionCode,
      titleEn: q.sectionTitleEn,
      titleKn: q.sectionTitleKn,
      marksFormula: q.marksFormula,
      marks: 0,
      items: [],
    };
    cur.marks += q.marks;
    cur.items.push(q);
    map.set(q.sectionCode, cur);
  }
  return Array.from(map.values());
}

function qNoLabel(code: string, kn: boolean): string {
  return kn ? `ಪ್ರ.ಸಂ. ${code}.` : `Q.NO ${code}.`;
}

function maskUnitAnswer(text: string, answer?: string): string {
  const cleanAns = (answer || '').trim();
  if (!cleanAns || cleanAns.length < 2) return text;
  const escaped = cleanAns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(escaped, 'gi'), '_____');
}

function buildUnitTestClue(q: TieredUnitTestQuestion, kn: boolean): string {
  if (q.kind === 'matching') {
    return kn
      ? 'ಕಾಲಂ A ನಲ್ಲಿರುವ ಪ್ರತಿಯೊಂದು ಪದವನ್ನು ಓದಿ, ಕಾಲಂ B ನಲ್ಲಿ ಅದಕ್ಕೆ ಹೊಂದುವ ಜೋಡಿಯನ್ನು ಹುಡುಕಿ.'
      : 'Read each word in Column A and find its matching clue in Column B.';
  }
  if (q.kind === 'odd_one') {
    return kn
      ? 'ಮೂರು ಪದಗಳು ಒಂದೇ ಗುಂಪಿಗೆ ಸೇರಿವೆ; ಗುಂಪಿಗೆ ಸೇರದ ಒಂದೇ ಪದವನ್ನು ಗುರುತಿಸಿ.'
      : 'Three words belong to the same group — pick the one that does not belong.';
  }
  if (q.kind === 'true_false') {
    return kn
      ? 'ಚಿತ್ರವನ್ನು ಗಮನದಿಂದ ನೋಡಿ ಮತ್ತು ವಾಕ್ಯದ ಪ್ರತಿಯೊಂದು ಪದವನ್ನು ಪರೀಕ್ಷಿಸಿ.'
      : 'Look closely at the picture and check the name or sentence word by word.';
  }

  const ans = (q.correctAnswer || '').trim();
  if ((q.kind === 'fill_blank' || q.kind === 'short_answer') && ans) {
    const caption = kn ? q.imageCaptionKn : q.imageCaptionEn;
    if (caption && caption.trim()) {
      const maskedCap = maskUnitAnswer(caption.trim(), ans);
      if (maskedCap.replace(/_/g, '').trim().length >= 4 && maskedCap !== caption.trim()) {
        return maskedCap;
      }
    }
    const chars = Array.from(ans.replace(/\s+/g, ''));
    const first = Array.from(ans)[0] || ans[0];
    return kn
      ? `ಈ ಉತ್ತರ "${first}" ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುತ್ತದೆ (${chars.length} ಅಕ್ಷರಗಳು). ಚಿತ್ರ ಮತ್ತು ಪದಪಟ್ಟಿಯನ್ನು ನೋಡಿ!`
      : `Starts with "${first}" (${chars.length} letters). Check the picture clue carefully!`;
  }

  const exp = kn ? q.explanationKn || '' : q.explanationEn || '';
  if (exp.trim()) {
    const masked = maskUnitAnswer(exp.trim(), ans);
    if (masked.replace(/_/g, '').trim().length >= 8 && masked.includes('_____')) {
      return masked;
    }
  }
  return kn
    ? 'ಪಾಠದ ಚಿತ್ರವನ್ನು ಗಮನದಿಂದ ನೋಡಿ ಮತ್ತು ತಪ್ಪಾದ ಆಯ್ಕೆಗಳನ್ನು ಬಿಟ್ಟು ಸರಿಯಾದದ್ದನ್ನು ಆರಿಸಿ.'
    : 'Look closely at the picture clue and rule out choices that do not match the lesson.';
}

const TIER_STYLES: Record<
  UnitTestTier,
  { activeBorder: string; activeBg: string; badgeCls: string; labelColor: string }
> = {
  easy: {
    activeBorder: 'border-[#15803D]',
    activeBg: 'bg-[#F0FDF4]',
    badgeCls: 'bg-[#DCFCE7] text-[#14532D]',
    labelColor: 'text-[#15803D]',
  },
  medium: {
    activeBorder: 'border-[#1B5FB0]',
    activeBg: 'bg-[#EEF5FF]',
    badgeCls: 'bg-[#DBEAFE] text-[#1E3A8A]',
    labelColor: 'text-[#1B5FB0]',
  },
  difficult: {
    activeBorder: 'border-[#B45309]',
    activeBg: 'bg-[#FFFBEB]',
    badgeCls: 'bg-[#FEF3C7] text-[#92400E]',
    labelColor: 'text-[#B45309]',
  },
};

function FocusedLessonImage({
  src,
  focus,
  alt = 'Lesson picture',
  className = '',
}: {
  src: string;
  focus?: ImageFocusCrop;
  alt?: string;
  className?: string;
}) {
  if (!focus || focus.zoom <= 1.05) {
    return (
      <div className={`overflow-hidden border border-[#D9E6F5] bg-white ${className}`}>
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      </div>
    );
  }

  const z = Math.min(4.6, Math.max(1.2, focus.zoom));
  const half = 0.5 / z;
  const cx = Math.min(1 - half, Math.max(half, focus.x / 100));
  const cy = Math.min(1 - half, Math.max(half, focus.y / 100));
  const imgLeftPct = (0.5 - cx * z) * 100;
  const imgTopPct = (0.5 - cy * z) * 100;
  const ringLeftPct = imgLeftPct + (focus.x / 100) * z * 100;
  const ringTopPct = imgTopPct + (focus.y / 100) * z * 100;

  return (
    <div className={`relative overflow-hidden border border-[#0B3C7D]/25 bg-white shadow-sm ${className}`}>
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{
          position: 'absolute',
          width: `${z * 100}%`,
          height: `${z * 100}%`,
          maxWidth: 'none',
          maxHeight: 'none',
          left: `${imgLeftPct}%`,
          top: `${imgTopPct}%`,
        }}
        className="select-none object-cover"
      />
      {focus.showHighlight && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#E11D48] bg-[#FDE047]/15 shadow-[0_0_0_2px_rgba(255,255,255,0.92)]"
          style={{
            left: `${Math.min(88, Math.max(12, ringLeftPct))}%`,
            top: `${Math.min(82, Math.max(18, ringTopPct))}%`,
            width: '44px',
            height: '44px',
          }}
        />
      )}
    </div>
  );
}

function QuestionVisual({
  imageUrl,
  imageFocus,
  visualKey,
  size = 'md',
}: {
  imageUrl?: string;
  imageFocus?: ImageFocusCrop;
  visualKey?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  if (!imageUrl && !visualKey) return null;
  const imgCls =
    size === 'sm'
      ? 'h-20 w-28 rounded-xl'
      : size === 'lg'
        ? 'h-32 w-44 rounded-2xl sm:h-36 sm:w-48'
        : 'h-28 w-36 rounded-xl sm:h-32 sm:w-44';

  // Prefer the user's real lesson illustration; only fall back to generic SVG badge if no photo exists.
  if (imageUrl) {
    return (
      <FocusedLessonImage
        src={imageUrl}
        focus={imageFocus}
        alt="Lesson picture clue"
        className={`shrink-0 ${imgCls}`}
      />
    );
  }

  return (
    <div className="shrink-0">
      <PictureBadge visualKey={visualKey!} size={size === 'sm' ? 'sm' : 'md'} />
    </div>
  );
}

export function TieredUnitTestStudio({
  pkg,
  student,
  isKannada = false,
  schoolName,
  schoolAddress,
  classLabel = 'Class 1',
  defaultMode = 'exam',
}: TieredUnitTestStudioProps) {
  const { profile } = useAuth();
  const { schoolStatus } = useStudentIdentity();
  const effectiveSchoolName =
    (schoolName || schoolStatus?.name || student?.schoolName || profile?.schoolName || '').trim() ||
    'My School';
  const effectiveSchoolAddress = (
    schoolAddress ||
    schoolStatus?.address ||
    student?.schoolAddress ||
    profile?.schoolAddress ||
    ''
  ).trim();
  const papers = useMemo(
    () => buildTieredUnitTestPapers(pkg, isKannada),
    [pkg, isKannada]
  );
  const studentKey = student?.resumeKeyId || 'guest';
  // STRICT: Paper language follows the subject itself (no Kannada leaked into English tests!)
  const knMode = papers.easy.primaryLang === 'kn';
  const lessonTitle = knMode ? pkg.titleKn || pkg.titleEn : pkg.titleEn;

  const [selectedTier, setSelectedTier] = useState<UnitTestTier>('easy');
  const [viewMode, setViewMode] = useState<StudioViewMode>(defaultMode);
  const [studentNameInput, setStudentNameInput] = useState(student?.displayName || '');
  const [rollInput, setRollInput] = useState(student?.rollNumber || '');

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchAnswers, setMatchAnswers] = useState<Record<string, Record<string, string>>>({});
  const [result, setResult] = useState<TieredAttemptResult | null>(null);
  const [savedByTier, setSavedByTier] = useState<Record<UnitTestTier, TieredAttemptResult | null>>({
    easy: null,
    medium: null,
    difficult: null,
  });

  const [secondsLeft, setSecondsLeft] = useState(papers.easy.durationMinutes * 60);
  const [timerStarted, setTimerStarted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [downloading, setDownloading] = useState<'none' | 'paper' | 'key' | 'result'>('none');
  const [celebrating, setCelebrating] = useState(false);
  // Hidden-by-default Clue & Answer helpers per exam question (never printed)
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const activePaper: TieredUnitTestPaper = papers[selectedTier];
  const sections = useMemo(() => groupBySection(activePaper.questions), [activePaper]);

  useEffect(() => {
    setSavedByTier({
      easy: loadBestResult(pkg.lessonId, studentKey, 'easy'),
      medium: loadBestResult(pkg.lessonId, studentKey, 'medium'),
      difficult: loadBestResult(pkg.lessonId, studentKey, 'difficult'),
    });
    setRevealedHints({});
    setRevealedAnswers({});
  }, [pkg.lessonId, studentKey]);

  useEffect(() => {
    setStudentNameInput(student?.displayName || '');
    setRollInput(student?.rollNumber || '');
  }, [student?.displayName, student?.rollNumber]);

  // Reset draft neatly when switching tier
  const handleSelectTier = (tier: UnitTestTier, nextMode?: StudioViewMode) => {
    setSelectedTier(tier);
    setAnswers({});
    setMatchAnswers({});
    setRevealedHints({});
    setRevealedAnswers({});
    setConfirmSubmit(false);
    setTimerStarted(false);
    setSecondsLeft(papers[tier].durationMinutes * 60);
    setResult(null);
    if (nextMode) {
      setViewMode(nextMode);
    } else if (viewMode === 'result') {
      setViewMode('exam');
    }
  };

  // Optional live countdown once student starts answering
  useEffect(() => {
    if (viewMode !== 'exam' || !timerStarted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [viewMode, timerStarted]);

  const markAnswered = (qId: string, val: string) => {
    if (!timerStarted) setTimerStarted(true);
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const markMatch = (qId: string, left: string, right: string) => {
    if (!timerStarted) setTimerStarted(true);
    setMatchAnswers((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] || {}), [left]: right },
    }));
  };

  const isQuestionAnswered = (q: TieredUnitTestQuestion): boolean => {
    if (q.kind === 'matching' && q.matchPairs?.length) {
      const picked = matchAnswers[q.id] || {};
      return q.matchPairs.some((p) => Boolean(picked[p.left]));
    }
    return Boolean((answers[q.id] || '').trim());
  };

  const answeredCount = activePaper.questions.filter(isQuestionAnswered).length;
  const totalQ = activePaper.questions.length;

  const renderExamHelpers = (q: TieredUnitTestQuestion) => {
    const showHint = Boolean(revealedHints[q.id]);
    const showAns = Boolean(revealedAnswers[q.id]);
    const exp = knMode ? q.explanationKn : q.explanationEn;

    return (
      <div className="print:hidden space-y-2 border-t border-[#E6EFF9] pt-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
              showHint
                ? 'border-[#D9A728] bg-[#FEF3C7] text-[#78350F]'
                : 'border-[#F3D37A] bg-[#FFFBEB] text-[#8A5A00] hover:bg-[#FEF3C7]'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            <span>
              {showHint
                ? knMode
                  ? 'ಸುಳಿವು ಮರೆಮಾಡಿ'
                  : 'Hide Clue'
                : knMode
                  ? 'ಸುಳಿವು (Clue)'
                  : 'Need a Clue?'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setRevealedAnswers((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
              showAns
                ? 'border-[#15803D] bg-[#DCFCE7] text-[#14532D]'
                : 'border-[#86EFAC] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
            }`}
          >
            {showAns ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>
              {showAns
                ? knMode
                  ? 'ಉತ್ತರ ಮರೆಮಾಡಿ'
                  : 'Hide Answer'
                : knMode
                  ? 'ಉತ್ತರ ತೋರಿಸಿ'
                  : 'Show Answer'}
            </span>
          </button>
        </div>

        {showHint && (
          <div
            className={`rounded-xl border border-[#F3D37A] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#78350F] ${
              knMode ? 'student-kn' : ''
            }`}
          >
            <span className="mr-1 font-extrabold">{knMode ? 'ಸುಳಿವು:' : 'Clue:'}</span>
            {buildUnitTestClue(q, knMode)}
          </div>
        )}

        {showAns && (
          <div
            className={`rounded-xl border border-[#86EFAC] bg-[#DCFCE7]/70 px-3.5 py-2 text-xs font-extrabold text-[#14532D] ${
              knMode ? 'student-kn' : ''
            }`}
          >
            <span className="mr-1">{knMode ? 'ಉತ್ತರ:' : 'Answer:'}</span>
            {q.kind === 'matching' && q.matchPairs?.length ? (
              <ul className="mt-1 space-y-0.5 font-bold">
                {q.matchPairs.map((pair, pi) => {
                  const subNo = pair.subNumber ?? q.questionNumber + pi;
                  return (
                    <li key={pair.left}>
                      {subNo}. {pair.left} → {pair.right}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <span>{q.correctAnswer}</span>
            )}
            {exp && exp.trim() && q.kind !== 'matching' && (
              <p className="mt-1 text-[11px] font-semibold text-[#166534]">{exp}</p>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleSubmitExam = () => {
    setConfirmSubmit(false);
    setTimerStarted(false);
    const graded = gradeTieredUnitTestPaper({
      paper: activePaper,
      answers,
      matchAnswers,
      studentName: studentNameInput.trim() || student?.displayName || (knMode ? 'ವಿದ್ಯಾರ್ಥಿ' : 'Student'),
      rollNumber: rollInput.trim() || student?.rollNumber || '—',
    });
    setResult(graded);
    setViewMode('result');
    saveResult(pkg.lessonId, studentKey, graded);
    setSavedByTier((prev) => ({ ...prev, [graded.tier]: graded }));
    if (graded.percent >= 75) {
      setCelebrating(true);
      window.setTimeout(() => setCelebrating(false), 3000);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPaper = async () => {
    setDownloading('paper');
    try {
      await downloadTieredQuestionPaperHtml({
        paper: activePaper,
        lessonTitle,
        schoolName,
        classLabel,
      });
    } finally {
      setDownloading('none');
    }
  };

  const handleDownloadKey = async () => {
    setDownloading('key');
    try {
      await downloadTieredAnswerSheetHtml({
        paper: activePaper,
        lessonTitle,
        schoolName,
        classLabel,
      });
    } finally {
      setDownloading('none');
    }
  };

  const handleDownloadResult = async () => {
    if (!result) return;
    setDownloading('result');
    try {
      await downloadMarkedResultSheetHtml({
        paper: activePaper,
        result,
        lessonTitle,
        schoolName,
      });
    } finally {
      setDownloading('none');
    }
  };

  const nextTierMap: Record<UnitTestTier, UnitTestTier | null> = {
    easy: 'medium',
    medium: 'difficult',
    difficult: null,
  };

  return (
    <div className="space-y-5">
      <ConfettiBurst active={celebrating} />

      {/* 3-Tier Paper Selector Cards (Hidden when printing) */}
      <div className="print:hidden space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h2 className="sh-display text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
              {knMode
                ? '3 ಮಟ್ಟದ ಘಟಕ ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಗಳು (ಚಿತ್ರ ಆಧಾರಿತ)'
                : '3-Level Image Unit Test Papers'}
            </h2>
            <p className="text-sm font-semibold text-[#5B6B85]">
              {knMode
                ? 'ಸರಳ, ಮಧ್ಯಮ ಅಥವಾ ಕಠಿಣ ಪತ್ರಿಕೆ ಆರಿಸಿ — ಇಲ್ಲಿಯೇ ಬರೆಯಿರಿ, ಫಲಿತಾಂಶ ನೋಡಿ, ಅಥವಾ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.'
                : 'Pick Easy, Medium, or Difficult — write right here for instant results, or download paper & answer key.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(['easy', 'medium', 'difficult'] as UnitTestTier[]).map((tier) => {
            const p = papers[tier];
            const st = TIER_STYLES[tier];
            const isActive = selectedTier === tier;
            const prevBest = savedByTier[tier];

            return (
              <button
                key={tier}
                type="button"
                onClick={() => handleSelectTier(tier)}
                className={`flex flex-col gap-2 rounded-2xl border-2 p-4 text-left transition ${
                  isActive
                    ? `${st.activeBorder} ${st.activeBg} shadow-sm ring-2 ring-[#FFC93C]/60`
                    : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${st.badgeCls}`}>
                    {knMode ? p.badgeLabelKn : p.badgeLabelEn}
                  </span>
                  <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
                    {p.totalMarks} {knMode ? 'ಅಂಕ' : 'Marks'} · {p.durationMinutes}m
                  </span>
                </div>

                <div>
                  <p className="sh-display text-base font-extrabold text-[#0B3C7D]">
                    {knMode ? p.titleKn : p.titleEn}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#5B6B85]">
                    {knMode ? p.descriptionKn : p.descriptionEn}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-extrabold">
                  <span className={`inline-flex items-center gap-1 ${st.labelColor}`}>
                    <ImageIcon className="h-3.5 w-3.5" />
                    {p.imageQuestionCount} {knMode ? 'ಚಿತ್ರ ಪ್ರಶ್ನೆಗಳು' : 'Image Qs'}
                  </span>
                  {prevBest && (
                    <span className="inline-flex items-center gap-1 text-[#15803D] tabular-nums">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {knMode ? 'ಕೊನೆ:' : 'Score:'} {prevBest.awardedMarks}/{prevBest.totalMarks} ({prevBest.grade})
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Mode & Download Toolbar */}
        <div className="sh-card flex flex-wrap items-center justify-between gap-3 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('exam')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'exam'
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>{knMode ? 'ಪರೀಕ್ಷೆ ಬರೆಯಿರಿ' : 'Write Exam Here'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('paper')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'paper'
                  ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{knMode ? 'ಪ್ರಶ್ನೆಪತ್ರಿಕೆ' : 'Question Paper'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('answer_key')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'answer_key'
                  ? 'border-[#15803D] bg-[#15803D] text-white'
                  : 'border-[#D9E6F5] bg-white text-[#15803D] hover:border-[#15803D]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{knMode ? 'ಉತ್ತರ ಪತ್ರಿಕೆ' : 'Answer Key'}</span>
            </button>
            {result && (
              <button
                type="button"
                onClick={() => setViewMode('result')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                  viewMode === 'result'
                    ? 'border-[#B45309] bg-[#B45309] text-white'
                    : 'border-[#F3D37A] bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                <Award className="h-3.5 w-3.5" />
                <span>{knMode ? 'ಫಲಿತಾಂಶ' : 'View Result'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloading !== 'none'}
              onClick={() => void handleDownloadPaper()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#FFC93C]" />
              <span>
                {downloading === 'paper'
                  ? 'Creating PDF…'
                  : knMode
                    ? 'PDF ಪತ್ರಿಕೆ ಡೌನ್‌ಲೋಡ್'
                    : 'Download PDF'}
              </span>
            </button>
            <button
              type="button"
              disabled={downloading !== 'none'}
              onClick={() => void handleDownloadKey()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3 py-1.5 text-xs font-extrabold text-[#14532D] transition hover:border-[#15803D] disabled:opacity-60 cursor-pointer"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              <span>
                {downloading === 'key'
                  ? 'Creating PDF…'
                  : knMode
                    ? 'ಉತ್ತರ PDF ಡೌನ್‌ಲೋಡ್'
                    : 'Answer Key PDF'}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                void printTieredQuestionPaperDirect({
                  paper: activePaper,
                  lessonTitle,
                  schoolName,
                  classLabel,
                })
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] transition hover:border-[#0B3C7D] cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{knMode ? 'ಪ್ರಿಂಟ್' : 'Print'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VIEW 1: INTERACTIVE IN-APP EXAM PAPER (WRITE & SUBMIT FOR RESULT)     */}
      {/* ===================================================================== */}
      {viewMode === 'exam' && (
        <div className="sh-card space-y-5 p-4 sm:p-6">
          {/* Exam Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EFF9] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${TIER_STYLES[selectedTier].badgeCls}`}>
                  {knMode ? activePaper.badgeLabelKn : activePaper.badgeLabelEn}
                </span>
                <span className="text-xs font-extrabold text-[#5B6B85]">
                  {classLabel} · {lessonTitle}
                </span>
              </div>
              <h3 className="sh-display mt-1 text-xl font-extrabold text-[#0B3C7D]">
                {knMode ? activePaper.titleKn : activePaper.titleEn}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
                <Clock className="h-4 w-4 text-[#1B5FB0]" />
                <span>{formatClock(secondsLeft)}</span>
              </div>
              <div className="text-right">
                <p className="text-xs font-extrabold text-[#0B3C7D] tabular-nums">
                  {answeredCount} / {totalQ} {knMode ? 'ಉತ್ತರಿಸಲಾಗಿದೆ' : 'Answered'}
                </p>
                <div className="mt-1 w-28">
                  <ExplorerProgressBar percent={(answeredCount / Math.max(1, totalQ)) * 100} thin />
                </div>
              </div>
            </div>
          </div>

          {/* Compact Student Name / Roll No Row */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-3.5 sm:grid-cols-2">
            <label className="block text-xs font-extrabold text-[#0B3C7D]">
              {knMode ? 'ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು' : 'Student Name'}
              <input
                type="text"
                value={studentNameInput}
                onChange={(e) => setStudentNameInput(e.target.value)}
                placeholder={knMode ? 'ನಿಮ್ಮ ಹೆಸರು ಬರೆಯಿರಿ' : 'Enter student name'}
                className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-extrabold text-[#0B3C7D]">
              {knMode ? 'ರೋಲ್ ನಂಬರ್' : 'Roll Number'}
              <input
                type="text"
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                placeholder={knMode ? 'ಉದಾ: 12' : 'e.g., 12'}
                className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
              />
            </label>
          </div>

          {/* Q.NO I–VI Main Groups & Continuous Sub-Questions */}
          {sections.map((sec) => (
            <div key={sec.code} className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border-l-4 border-[#0B3C7D] bg-[#EEF5FF] px-4 py-2.5">
                <h4 className="sh-display text-sm font-extrabold text-[#0B3C7D] sm:text-base">
                  <span className="mr-1.5 text-[#1B5FB0]">{qNoLabel(sec.code, knMode)}</span>
                  {knMode ? sec.titleKn : sec.titleEn}
                </h4>
                <span className="shrink-0 text-xs font-extrabold text-[#1B5FB0] tabular-nums">
                  {sec.marksFormula
                    ? `${sec.marksFormula} ${knMode ? 'ಅಂಕ' : 'Marks'}`
                    : `${sec.marks} ${knMode ? 'ಅಂಕ' : 'Marks'}`}
                </span>
              </div>

              {sec.items.map((q) => {
                const prompt = knMode ? q.promptKn : q.promptEn;
                const val = answers[q.id] || '';
                const rightShuffled = q.matchPairs
                  ? [...q.matchPairs.map((p) => p.right)].sort((a, b) => a.localeCompare(b))
                  : [];

                if (q.kind === 'matching' && q.matchPairs) {
                  return (
                    <div
                      key={q.id}
                      className="space-y-2 rounded-2xl border border-[#D9E6F5] bg-white p-4"
                    >
                      <p className={`text-xs font-bold text-[#5B6B85] ${knMode ? 'student-kn' : ''}`}>
                        {prompt}
                      </p>
                      <div className="space-y-2">
                        {q.matchPairs.map((pair, idx) => {
                          const subNo = pair.subNumber ?? q.questionNumber + idx;
                          const pickedRight = matchAnswers[q.id]?.[pair.left] || '';
                          return (
                            <div
                              key={pair.left}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-2.5"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#EEF5FF] text-xs font-black text-[#0B3C7D] tabular-nums">
                                  {subNo}
                                </span>
                                {pair.imageUrl ? (
                                  <FocusedLessonImage
                                    src={pair.imageUrl}
                                    focus={pair.imageFocus}
                                    alt={pair.left}
                                    className="h-12 w-16 shrink-0 rounded-lg"
                                  />
                                ) : (
                                  pair.visualKey && (
                                    <PictureBadge visualKey={pair.visualKey} size="sm" />
                                  )
                                )}
                                <span className="text-sm font-extrabold text-[#0B3C7D]">
                                  {pair.left}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  value={pickedRight}
                                  onChange={(e) => markMatch(q.id, pair.left, e.target.value)}
                                  className="min-w-[180px] rounded-xl border-2 border-[#CBD5E1] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
                                >
                                  <option value="">
                                    {knMode ? '— ಉತ್ತರ ಆರಿಸಿ —' : '— Select match —'}
                                  </option>
                                  {rightShuffled.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                <span className="rounded-lg bg-[#EEF5FF] px-2 py-1 text-[11px] font-extrabold text-[#0B3C7D] tabular-nums">
                                  [1]
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {renderExamHelpers(q)}
                    </div>
                  );
                }

                return (
                  <div
                    key={q.id}
                    className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-white p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                      <QuestionVisual
                        imageUrl={q.imageUrl}
                        imageFocus={q.imageFocus}
                        visualKey={q.visualKey}
                        size="md"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-extrabold leading-snug text-[#0B3C7D] sm:text-base ${knMode ? 'student-kn' : ''}`}>
                            <span className="mr-1.5 text-[#1B5FB0] tabular-nums">{q.questionNumber}.</span>
                            {prompt}
                          </p>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <QuestionListenButton
                              text={q.promptEn}
                              textKn={q.promptKn}
                              preferKannada={knMode}
                              compact
                              label={knMode ? 'ಕೇಳಿ' : 'Hear'}
                            />
                            <span className="rounded-lg bg-[#EEF5FF] px-2 py-1 text-[11px] font-extrabold text-[#0B3C7D] tabular-nums">
                              [{q.marks}]
                            </span>
                          </div>
                        </div>

                        {/* MCQ / Picture MCQ / True-False / Odd One Out */}
                        {(q.kind === 'picture_mcq' ||
                          q.kind === 'mcq' ||
                          q.kind === 'true_false' ||
                          q.kind === 'odd_one') &&
                          q.options && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {q.options.map((opt, oi) => {
                                const selected = val === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => markAnswered(q.id, opt)}
                                    className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border-2 px-3.5 py-2 text-left text-sm font-extrabold transition ${
                                      selected
                                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                                        : 'border-[#D9E6F5] bg-[#F9FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                                    } ${knMode ? 'student-kn' : ''}`}
                                  >
                                    <span
                                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 text-[11px] ${
                                        selected
                                          ? 'border-[#FFC93C] bg-[#FFC93C] text-[#0B3C7D]'
                                          : 'border-[#94A3B8] bg-white'
                                      }`}
                                    >
                                      {selected ? '✓' : String.fromCharCode(97 + oi)}
                                    </span>
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}

                        {/* Fill in the Blank */}
                        {q.kind === 'fill_blank' && (
                          <div className="space-y-2">
                            {q.wordBank && q.wordBank.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-[#0B3C7D]/40 bg-[#FFFBEB] p-2.5">
                                <span className="mr-1 text-[11px] font-extrabold text-[#8A5A00]">
                                  {knMode ? 'ಪದಪಟ್ಟಿ:' : 'Word Bank:'}
                                </span>
                                {q.wordBank.map((wb) => (
                                  <button
                                    key={wb}
                                    type="button"
                                    onClick={() => markAnswered(q.id, wb)}
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-extrabold transition ${
                                      val === wb
                                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                                        : 'border-[#F3D37A] bg-white text-[#0B3C7D] hover:bg-[#FEF3C7]'
                                    }`}
                                  >
                                    {wb}
                                  </button>
                                ))}
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={val}
                                onChange={(e) => markAnswered(q.id, e.target.value)}
                                placeholder={knMode ? 'ಉತ್ತರ ಇಲ್ಲಿ ಬರೆಯಿರಿ...' : 'Type your answer here...'}
                                className="flex-1 rounded-xl border-2 border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
                              />
                              <VoiceTypingButton
                                currentValue={val}
                                onChange={(nextVal) => markAnswered(q.id, nextVal)}
                                defaultLang={knMode ? 'kn-IN' : 'en-IN'}
                                isKannada={knMode}
                                compact
                              />
                            </div>
                          </div>
                        )}

                        {/* Short Answer */}
                        {q.kind === 'short_answer' && (
                          <div className="flex items-start gap-2">
                            <textarea
                              rows={2}
                              value={val}
                              onChange={(e) => markAnswered(q.id, e.target.value)}
                              placeholder={
                                knMode
                                  ? 'ಚಿತ್ರ ನೋಡಿ ಒಂದು ಪದ ಅಥವಾ ಸರಳ ವಾಕ್ಯ ಬರೆಯಿರಿ...'
                                  : 'Write the name or one simple sentence about the picture...'
                              }
                              className="flex-1 rounded-xl border-2 border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-bold text-[#0B3C7D] focus:border-[#0B3C7D] focus:outline-none"
                            />
                            <VoiceTypingButton
                              currentValue={val}
                              onChange={(nextVal) => markAnswered(q.id, nextVal)}
                              defaultLang={knMode ? 'kn-IN' : 'en-IN'}
                              isKannada={knMode}
                              compact
                            />
                          </div>
                        )}
                        {renderExamHelpers(q)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}

          {/* Submit Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFF9] pt-4">
            <p className="text-xs font-bold text-[#5B6B85]">
              {knMode
                ? `ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು: ${answeredCount} / ${totalQ}`
                : `You answered ${answeredCount} of ${totalQ} questions.`}
            </p>
            {confirmSubmit ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-[#B45309]">
                  {knMode ? 'ಫಲಿತಾಂಶ ಪ್ರಕಟಿಸಲೇ?' : 'Submit and see result now?'}
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-extrabold text-[#5B6B85]"
                >
                  {knMode ? 'ಬೇಡ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSubmitExam}
                  className="rounded-xl bg-[#15803D] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#166534]"
                >
                  {knMode ? 'ಹೌದು, ಸಲ್ಲಿಸಿ!' : 'Yes, Announce Result!'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  answeredCount < totalQ ? setConfirmSubmit(true) : handleSubmitExam()
                }
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#0B3C7D] px-6 py-3 text-sm font-extrabold text-[#FFC93C] shadow-sm transition hover:bg-[#093268]"
              >
                <Award className="h-5 w-5" />
                <span>
                  {knMode
                    ? 'ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಿ ಮತ್ತು ಫಲಿತಾಂಶ ನೋಡಿ'
                    : 'Submit Exam & Announce Result'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 2: INSTANT ANNOUNCED RESULT & MARKED ANSWER SHEET                */}
      {/* ===================================================================== */}
      {viewMode === 'result' && result && (
        <div className="sh-card space-y-5 p-5 sm:p-6">
          <div className="rounded-2xl border-2 border-[#0B3C7D] bg-gradient-to-r from-[#0B3C7D] to-[#1B5FB0] p-5 text-white sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#FFC93C]">
                  {knMode ? 'ಘಟಕ ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶ ಪ್ರಕಟವಾಗಿದೆ!' : 'Instant Unit Test Result Announced!'}
                </p>
                <h3 className="sh-display text-2xl font-extrabold sm:text-3xl">
                  {result.studentName}
                  {result.rollNumber && result.rollNumber !== '—' && (
                    <span className="ml-2 text-base font-bold text-white/80">
                      (#{result.rollNumber})
                    </span>
                  )}
                </h3>
                <p className="text-sm font-semibold text-white/90">
                  {knMode ? result.messageKn : result.messageEn}
                </p>
                <div className="flex items-center gap-1 pt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < result.stars
                          ? 'fill-[#FFC93C] text-[#FFC93C]'
                          : 'text-white/30'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-extrabold text-[#FFC93C]">
                    {knMode ? activePaper.badgeLabelKn : activePaper.badgeLabelEn} Level
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-white px-6 py-4 text-center text-[#0B3C7D] shadow-md">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#5B6B85]">
                  {knMode ? 'ಪಡೆದ ಅಂಕಗಳು' : 'Final Score'}
                </p>
                <p className="sh-display text-3xl font-black tabular-nums">
                  {result.awardedMarks} / {result.totalMarks}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#15803D] tabular-nums">
                  {result.percent}% · Grade {result.grade}
                </p>
              </div>
            </div>
          </div>

          {/* Q.NO-wise Breakdown */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {result.sectionScores.map((sc) => (
              <div
                key={sc.code}
                className="rounded-xl border border-[#D9E6F5] bg-[#F7FBFF] p-3"
              >
                <p className="text-xs font-extrabold text-[#0B3C7D]">
                  {qNoLabel(sc.code, knMode).replace(/\.$/, '')}
                </p>
                <p className="sh-display mt-0.5 text-lg font-black text-[#1B5FB0] tabular-nums">
                  {sc.awarded} / {sc.max}
                </p>
                <div className="mt-1.5">
                  <ExplorerProgressBar percent={(sc.awarded / Math.max(1, sc.max)) * 100} thin />
                </div>
              </div>
            ))}
          </div>

          {/* Result Actions */}
          <div className="print:hidden flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectTier(selectedTier, 'exam')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{knMode ? 'ಮತ್ತೊಮ್ಮೆ ಬರೆಯಿರಿ' : 'Retake This Paper'}</span>
            </button>
            <button
              type="button"
              disabled={downloading !== 'none'}
              onClick={() => void handleDownloadResult()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#166534]"
            >
              <Download className="h-4 w-4" />
              <span>{knMode ? 'ಫಲಿತಾಂಶ ಪತ್ರಿಕೆ ಡೌನ್‌ಲೋಡ್' : 'Download Result Sheet'}</span>
            </button>
            {nextTierMap[selectedTier] && (
              <button
                type="button"
                onClick={() => handleSelectTier(nextTierMap[selectedTier]!, 'exam')}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#FFC93C] px-4 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
              >
                <span>
                  {knMode
                    ? `ಮುಂದಿನ ಮಟ್ಟ: ${papers[nextTierMap[selectedTier]!].badgeLabelKn}`
                    : `Try ${papers[nextTierMap[selectedTier]!].badgeLabelEn} Paper`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Marked Question-by-Question Review */}
          <div className="space-y-2.5">
            <h4 className="sh-display text-base font-extrabold text-[#0B3C7D]">
              {knMode ? 'ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ಉತ್ತರ ಪತ್ರಿಕೆ' : 'Marked Answer Sheet Review'}
            </h4>
            {result.items.map((item) => {
              const q = activePaper.questions.find((x) => x.id === item.questionId);
              return (
                <div
                  key={item.questionId}
                  className={`rounded-2xl border p-3.5 ${
                    item.isCorrect
                      ? 'border-[#86EFAC] bg-[#F0FDF4]'
                      : item.isPartial
                        ? 'border-[#FCD34D] bg-[#FFFBEB]'
                        : 'border-[#FCA5A5] bg-[#FEF2F2]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      {item.isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" />
                      ) : (
                        <XCircle
                          className={`mt-0.5 h-5 w-5 shrink-0 ${
                            item.isPartial ? 'text-[#B45309]' : 'text-[#DC2626]'
                          }`}
                        />
                      )}
                      <div>
                        <p className="text-sm font-extrabold text-[#0B3C7D]">
                          Q{item.questionNumber}. {q ? (knMode ? q.promptKn : q.promptEn) : ''}
                        </p>
                        <p className="mt-1 text-xs font-bold text-[#334155]">
                          {knMode ? 'ನಿಮ್ಮ ಉತ್ತರ: ' : 'Your Answer: '}
                          <span className={item.isCorrect ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                            {item.studentAnswer || (knMode ? 'ಉತ್ತರಿಸಿಲ್ಲ' : 'Not answered')}
                          </span>
                        </p>
                        {!item.isCorrect && (
                          <p className="mt-0.5 text-xs font-extrabold text-[#15803D]">
                            {knMode ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                            {item.correctAnswer}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs font-semibold text-[#475569]">
                          {knMode ? item.explanationKn : item.explanationEn}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-black text-[#0B3C7D] tabular-nums">
                      {item.awarded} / {item.max}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 3: PRINTABLE A4 QUESTION PAPER PREVIEW                           */}
      {/* ===================================================================== */}
      {viewMode === 'paper' && (
        <div className="mx-auto max-w-[820px] space-y-4 rounded-2xl border-2 border-[#0B3C7D] bg-white p-5 sm:p-8 print:border-0 print:p-0">
          <SchoolDocumentHeader
            variant="paper"
            logoSize={78}
            schoolName={effectiveSchoolName}
            schoolAddress={effectiveSchoolAddress}
            title={`${classLabel} · ${lessonTitle} — ${knMode ? activePaper.titleKn : activePaper.titleEn}`}
          >
            <p className="mt-1 inline-block rounded-md bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase text-[#0B3C7D]">
              {knMode ? activePaper.badgeLabelKn : activePaper.badgeLabelEn} · Question Paper
            </p>
          </SchoolDocumentHeader>

          <div className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-[#CBD5E1] p-3 text-xs font-bold text-[#0F172A]">
            <div>{knMode ? 'ಹೆಸರು:' : 'Name:'} _______________________</div>
            <div>{knMode ? 'ರೋಲ್ ನಂ:' : 'Roll No:'} ______________</div>
            <div>{knMode ? 'ತರಗತಿ:' : 'Class:'} {classLabel}</div>
            <div>{knMode ? 'ದಿನಾಂಕ:' : 'Date:'} _______________</div>
            <div>{knMode ? 'ಸಮಯ:' : 'Time:'} {activePaper.durationMinutes} min</div>
            <div>{knMode ? 'ಗರಿಷ್ಠ ಅಂಕಗಳು:' : 'Max Marks:'} {activePaper.totalMarks}</div>
          </div>

          {sections.map((sec) => (
            <div key={`p-${sec.code}`} className="space-y-2.5">
              <div className="flex justify-between border-l-4 border-[#0B3C7D] bg-[#EEF5FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
                <span>
                  {qNoLabel(sec.code, knMode)} {knMode ? sec.titleKn : sec.titleEn}
                </span>
                <span className="tabular-nums">
                  {sec.marksFormula
                    ? `${sec.marksFormula} ${knMode ? 'ಅಂಕ' : 'Marks'}`
                    : `${sec.marks} ${knMode ? 'ಅಂಕ' : 'Marks'}`}
                </span>
              </div>
              {sec.items.map((q) => {
                if (q.kind === 'matching' && q.matchPairs) {
                  const rightShuffled = [...q.matchPairs.map((p) => p.right)].sort((a, b) =>
                    a.localeCompare(b)
                  );
                  return (
                    <div
                      key={`pq-${q.id}`}
                      className="break-inside-avoid rounded-xl border border-[#CBD5E1] p-3"
                    >
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#EEF5FF] text-left text-[#0B3C7D]">
                            <th className="border border-[#CBD5E1] px-2 py-1">{knMode ? 'ಪಟ್ಟಿ ಅ' : 'Column A'}</th>
                            <th className="w-16 border border-[#CBD5E1] px-2 py-1 text-center">{knMode ? 'ಉತ್ತರ' : 'Ans'}</th>
                            <th className="border border-[#CBD5E1] px-2 py-1">{knMode ? 'ಪಟ್ಟಿ ಬ' : 'Column B'}</th>
                            <th className="w-12 border border-[#CBD5E1] px-2 py-1 text-center">{knMode ? 'ಅಂಕ' : 'Mark'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {q.matchPairs.map((p, idx) => (
                            <tr key={p.left}>
                              <td className="border border-[#CBD5E1] px-2 py-1.5 font-bold">
                                {p.subNumber ?? q.questionNumber + idx}. {p.left}
                              </td>
                              <td className="border border-[#CBD5E1] px-2 py-1.5 text-center">( &nbsp;&nbsp; )</td>
                              <td className="border border-[#CBD5E1] px-2 py-1.5 font-semibold">
                                {String.fromCharCode(65 + idx)}. {rightShuffled[idx] || p.right}
                              </td>
                              <td className="border border-[#CBD5E1] px-2 py-1.5 text-center font-extrabold text-[#0B3C7D]">
                                [1]
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                return (
                  <div
                    key={`pq-${q.id}`}
                    className="break-inside-avoid rounded-xl border border-[#CBD5E1] p-3"
                  >
                    <div className="flex items-start gap-3">
                      <QuestionVisual
                        imageUrl={q.imageUrl}
                        imageFocus={q.imageFocus}
                        visualKey={q.visualKey}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex justify-between gap-2 text-xs font-extrabold text-[#0F172A]">
                          <span>
                            {q.questionNumber}. {knMode ? q.promptKn : q.promptEn}
                          </span>
                          <span className="shrink-0 text-[#0B3C7D] tabular-nums">[{q.marks}]</span>
                        </div>
                        {q.options && (
                          <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold text-[#334155]">
                            {q.options.map((opt, oi) => (
                              <div key={opt} className="flex items-center gap-1.5">
                                <span className="inline-block h-3.5 w-3.5 rounded-sm border border-[#0B3C7D]" />
                                <span>
                                  <strong>{String.fromCharCode(97 + oi)})</strong> {opt}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {q.wordBank && (
                          <p className="rounded bg-[#FFFBEB] px-2 py-1 text-[11px] font-bold text-[#78350F]">
                            {knMode ? 'ಪದಪಟ್ಟಿ: ' : 'Word Bank: '}
                            {q.wordBank.join(' · ')}
                          </p>
                        )}
                        {(q.kind === 'fill_blank' || q.kind === 'short_answer') && (
                          <div className="h-6 border-b border-dotted border-[#475569]" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* ===================================================================== */}
      {/* VIEW 4: PRINTABLE ANSWER SHEET / ANSWER KEY                           */}
      {/* ===================================================================== */}
      {viewMode === 'answer_key' && (
        <div className="mx-auto max-w-[820px] space-y-4 rounded-2xl border-2 border-[#15803D] bg-white p-5 sm:p-8 print:border-0 print:p-0">
          <div className="border-b-2 border-[#15803D] pb-3 text-center">
            <h3 className="sh-display text-xl font-black text-[#14532D]">
              {effectiveSchoolName} — {knMode ? 'ಉತ್ತರ ಪತ್ರಿಕೆ (Answer Key)' : 'Answer Key & Marking Scheme'}
            </h3>
            <p className="text-sm font-bold text-[#334155]">
              {classLabel} · {lessonTitle} — {knMode ? activePaper.titleKn : activePaper.titleEn}
            </p>
          </div>

          {sections.map((sec) => (
            <div key={`ak-${sec.code}`} className="space-y-2">
              <div className="flex justify-between border-l-4 border-[#15803D] bg-[#DCFCE7] px-3 py-1.5 text-xs font-extrabold text-[#14532D]">
                <span>
                  {qNoLabel(sec.code, knMode)} {knMode ? sec.titleKn : sec.titleEn}
                </span>
                <span className="tabular-nums">
                  {sec.marksFormula
                    ? `${sec.marksFormula} ${knMode ? 'ಅಂಕ' : 'Marks'}`
                    : `${sec.marks} ${knMode ? 'ಅಂಕ' : 'Marks'}`}
                </span>
              </div>
              {sec.items.map((q) => {
                if (q.kind === 'matching' && q.matchPairs) {
                  return (
                    <div
                      key={`akq-${q.id}`}
                      className="break-inside-avoid rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs"
                    >
                      <div className="space-y-1">
                        {q.matchPairs.map((p, idx) => (
                          <div key={p.left} className="flex items-center justify-between font-bold text-[#14532D]">
                            <span>
                              {p.subNumber ?? q.questionNumber + idx}. {p.left} → {p.right}
                            </span>
                            <span className="text-[#15803D]">[1]</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={`akq-${q.id}`}
                    className="break-inside-avoid flex items-start gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3"
                  >
                    <QuestionVisual
                      imageUrl={q.imageUrl}
                      imageFocus={q.imageFocus}
                      visualKey={q.visualKey}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1 text-xs">
                      <div className="flex justify-between gap-2 font-extrabold text-[#0F172A]">
                        <span>
                          {q.questionNumber}. {knMode ? q.promptKn : q.promptEn}
                        </span>
                        <span className="shrink-0 text-[#15803D] tabular-nums">[{q.marks}]</span>
                      </div>
                      <p className="mt-1 font-extrabold text-[#14532D]">
                        ✓ {knMode ? 'ಉತ್ತರ: ' : 'Answer: '}
                        {q.correctAnswer}
                      </p>
                      <p className="mt-0.5 font-semibold text-[#166534]">
                        {knMode ? q.explanationKn : q.explanationEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
