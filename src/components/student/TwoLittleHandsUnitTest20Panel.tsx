import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Printer,
  RotateCcw,
  Star,
} from 'lucide-react';
import {
  TWO_LITTLE_HANDS_UT20_PAPERS,
  UT20_LESSON_META,
  validateUnitTest20Paper,
  type UT20Difficulty,
  type UT20Paper,
  type UT20Question,
} from '../../data/twoLittleHandsUnitTest20Data';
import type { StudentIdentityProfile } from '../../types/step4';
import { renderKarnatakaSchoolSealDataUrl } from '../../utils/certificateGenerator';
import {
  buildUnitTest20AnswerKeyPrintHtml,
  buildUnitTest20PaperPrintHtml,
  downloadUnitTest20Pdf,
  printUnitTest20Html,
  type UT20PrintMeta,
} from '../../utils/unitTest20PrintHtml';
import { SafeImage } from '../SafeImage';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { useAuth } from '../../context/AuthContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';

interface UT20LessonMetaLike {
  classLabel: string;
  subject: string;
  textbook: string;
  unit: string;
  chapter: string;
  examination: string;
  maxMarks: number;
  durationMinutes: number;
}

interface TwoLittleHandsUnitTest20PanelProps {
  student: StudentIdentityProfile | null;
  schoolName?: string;
  schoolAddress?: string;
  defaultTeacherMode?: boolean;
  papers?: Record<UT20Difficulty, UT20Paper>;
  lessonMeta?: UT20LessonMetaLike;
  storagePrefix?: string;
}

interface SavedUT20Attempt {
  mode: UT20Difficulty;
  awardedMarks: number;
  totalMarks: number;
  stars: number;
  submittedAt: string;
}

function norm(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

function attemptStorageKey(prefix: string, schoolKey: string, studentKey: string, mode: UT20Difficulty): string {
  return `${prefix}_${schoolKey}_${studentKey}_${mode}`;
}

function readSavedAttempt(key: string): SavedUT20Attempt | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as SavedUT20Attempt) : null;
  } catch {
    return null;
  }
}

function scoreQuestion(
  q: UT20Question,
  singleVal: string,
  pairVals: [string, string],
  matchVal: Record<string, string>,
  orderVal: string[]
): number {
  if (q.questionType === 'mcq' || q.questionType === 'picture_mcq' || q.questionType === 'true_false' || q.questionType === 'odd_one_out') {
    return norm(singleVal) === norm(q.correctAnswer) ? q.marks : 0;
  }
  if (q.questionType === 'fill_blank' || q.questionType === 'complete_word') {
    const n = norm(singleVal);
    if (!n) return 0;
    return q.acceptedAnswers.some((a) => norm(a) === n) ? q.marks : 0;
  }
  if (q.questionType === 'match_two' && q.matchPairs) {
    let earned = 0;
    for (const pair of q.matchPairs) {
      if (norm(matchVal[pair.left] || '') === norm(pair.right)) {
        earned += 1;
      }
    }
    return Math.min(q.marks, earned);
  }
  if (q.questionType === 'order_steps' && q.correctOrder) {
    const cur = orderVal.length ? orderVal : q.orderSteps || [];
    let earned = 0;
    if (cur[0] === q.correctOrder[0] && cur[1] === q.correctOrder[1]) earned += 1;
    if (cur[2] === q.correctOrder[2] && cur[3] === q.correctOrder[3]) earned += 1;
    return Math.min(q.marks, earned);
  }
  if (q.questionType === 'two_words' || q.questionType === 'two_blanks' || q.questionType === 'correct_mistake') {
    const a = norm(pairVals[0]);
    const b = norm(pairVals[1]);
    if (q.questionType === 'correct_mistake') {
      let earned = 0;
      if (a.includes('ear')) earned += 1;
      if (b.includes('nose')) earned += 1;
      return earned;
    }
    if (q.questionType === 'two_blanks') {
      let earned = 0;
      if (q.id === 'tlh-ut20-a-12') {
        if (['leg', 'legs', 'foot', 'feet'].some((k) => a.includes(k))) earned += 1;
        if (b.includes('mouth')) earned += 1;
        return earned;
      }
      if (q.id === 'tlh-ut20-d-07') {
        if (['see', 'look'].some((k) => a.includes(k))) earned += 1;
        if (['hear', 'listen'].some((k) => b.includes(k))) earned += 1;
        return earned;
      }
    }
    const kws = q.keywords || q.acceptedAnswers;
    const matchA = a.length >= 2 && kws.some((k) => a.includes(norm(k)));
    const matchB = b.length >= 2 && kws.some((k) => b.includes(norm(k))) && b !== a;
    return (matchA ? 1 : 0) + (matchB ? 1 : 0);
  }
  if (q.questionType === 'short_sentence') {
    const text = norm(singleVal);
    if (text.length < 3) return 0;
    const kws = q.keywords || [];
    const matched = kws.filter((k) => text.includes(norm(k)));
    if (matched.length >= 2) return 2;
    if (matched.length === 1) return 1;
    return 0;
  }
  return 0;
}

const MODE_STYLE: Record<UT20Difficulty, { pill: string; active: string }> = {
  easy: {
    pill: 'bg-[#E3F6E7] text-[#14532D]',
    active: 'border-[#15803D] bg-[#F0FDF4] ring-2 ring-[#FFC93C]/70',
  },
  average: {
    pill: 'bg-[#EEF5FF] text-[#0B3C7D]',
    active: 'border-[#0B3C7D] bg-[#F4F9FF] ring-2 ring-[#FFC93C]/70',
  },
  difficult: {
    pill: 'bg-[#FFF3CF] text-[#8A5A00]',
    active: 'border-[#B45309] bg-[#FFFBEB] ring-2 ring-[#FFC93C]/70',
  },
};

export function TwoLittleHandsUnitTest20Panel({
  student,
  schoolName = '',
  schoolAddress = '',
  defaultTeacherMode = false,
  papers = TWO_LITTLE_HANDS_UT20_PAPERS,
  lessonMeta = UT20_LESSON_META,
  storagePrefix = 'smartlearn_tlh_ut20_v1',
}: TwoLittleHandsUnitTest20PanelProps) {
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
  const schoolSlug = effectiveSchoolName.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'default';
  const studentSlug = student?.resumeKeyId || student?.id || 'guest';

  const [mode, setMode] = useState<UT20Difficulty>('easy');
  const [viewMode, setViewMode] = useState<'solve' | 'paper' | 'answer_key'>(
    defaultTeacherMode ? 'paper' : 'solve'
  );
  const [studentName, setStudentName] = useState(student?.displayName || '');
  const [rollNumber, setRollNumber] = useState(student?.rollNumber || '');
  const [section, setSection] = useState(student?.section || '');
  const [paperDate, setPaperDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [singleAnswers, setSingleAnswers] = useState<Record<string, string>>({});
  const [pairAnswers, setPairAnswers] = useState<Record<string, [string, string]>>({});
  const [matchAnswers, setMatchAnswers] = useState<Record<string, Record<string, string>>>({});
  const [orderAnswers, setOrderAnswers] = useState<Record<string, string[]>>({});

  const [submitted, setSubmitted] = useState(false);
  const [questionScores, setQuestionScores] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(lessonMeta.durationMinutes * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [showKeyAfterSubmit, setShowKeyAfterSubmit] = useState(false);
  const [exporting, setExporting] = useState<'none' | 'paper_pdf' | 'key_pdf' | 'print'>('none');
  const [sealDataUrl, setSealDataUrl] = useState('');

  const [savedScores, setSavedScores] = useState<Record<UT20Difficulty, SavedUT20Attempt | null>>({
    easy: null,
    average: null,
    difficult: null,
  });

  const activePaper: UT20Paper = papers[mode];
  const validation = useMemo(() => validateUnitTest20Paper(activePaper), [activePaper]);
  const oneMarkQs = useMemo(() => activePaper.questions.filter((q) => q.marks === 1), [activePaper]);
  const twoMarkQs = useMemo(() => activePaper.questions.filter((q) => q.marks === 2), [activePaper]);

  useEffect(() => {
    setSavedScores({
      easy: readSavedAttempt(attemptStorageKey(storagePrefix, schoolSlug, studentSlug, 'easy')),
      average: readSavedAttempt(attemptStorageKey(storagePrefix, schoolSlug, studentSlug, 'average')),
      difficult: readSavedAttempt(attemptStorageKey(storagePrefix, schoolSlug, studentSlug, 'difficult')),
    });
  }, [storagePrefix, schoolSlug, studentSlug]);

  useEffect(() => {
    let active = true;
    void renderKarnatakaSchoolSealDataUrl(effectiveSchoolName, 512)
      .then((url) => {
        if (active && url) setSealDataUrl(url);
      })
      .catch(() => {
        if (active) setSealDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [effectiveSchoolName]);

  useEffect(() => {
    if (!timerActive || submitted || viewMode !== 'solve') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, submitted, viewMode]);

  const resetAttemptState = (nextMode: UT20Difficulty = mode) => {
    setSingleAnswers({});
    setPairAnswers({});
    setMatchAnswers({});
    const initialOrders: Record<string, string[]> = {};
    for (const q of papers[nextMode].questions) {
      if (q.questionType === 'order_steps' && q.orderSteps) {
        initialOrders[q.id] = [...q.orderSteps];
      }
    }
    setOrderAnswers(initialOrders);
    setSubmitted(false);
    setQuestionScores({});
    setShowKeyAfterSubmit(false);
    setSecondsLeft(lessonMeta.durationMinutes * 60);
    setTimerActive(false);
  };

  useEffect(() => {
    resetAttemptState(mode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, papers]);

  const moveOrderStep = (q: UT20Question, idx: number, dir: -1 | 1) => {
    if (submitted) return;
    setTimerActive(true);
    setOrderAnswers((prev) => {
      const list = [...(prev[q.id] || q.orderSteps || [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return prev;
      [list[idx], list[target]] = [list[target], list[idx]];
      return { ...prev, [q.id]: list };
    });
  };

  const handleSubmit = () => {
    const scores: Record<string, number> = {};
    let total = 0;
    for (const q of activePaper.questions) {
      const pts = scoreQuestion(
        q,
        singleAnswers[q.id] || '',
        pairAnswers[q.id] || ['', ''],
        matchAnswers[q.id] || {},
        orderAnswers[q.id] || q.orderSteps || []
      );
      scores[q.id] = pts;
      total += pts;
    }
    const stars = total >= 18 ? 5 : total >= 14 ? 4 : total >= 10 ? 3 : total >= 6 ? 2 : 1;
    setQuestionScores(scores);
    setSubmitted(true);
    setTimerActive(false);

    const rec: SavedUT20Attempt = {
      mode,
      awardedMarks: total,
      totalMarks: 20,
      stars,
      submittedAt: new Date().toISOString(),
    };
    const prev = savedScores[mode];
    if (!prev || total >= prev.awardedMarks) {
      try {
        window.localStorage.setItem(attemptStorageKey(storagePrefix, schoolSlug, studentSlug, mode), JSON.stringify(rec));
      } catch {
        // ignore quota
      }
      setSavedScores((s) => ({ ...s, [mode]: rec }));
    }
  };

  const totalAwarded = useMemo(
    () => Object.values(questionScores).reduce((sum, n) => sum + n, 0),
    [questionScores]
  );

  const resolvePrintMeta = async (): Promise<UT20PrintMeta> => {
    let logo = sealDataUrl;
    if (!logo) {
      try {
        logo = await renderKarnatakaSchoolSealDataUrl(effectiveSchoolName, 512);
      } catch {
        logo = '';
      }
    }
    return {
      schoolName: effectiveSchoolName,
      schoolAddress: effectiveSchoolAddress || undefined,
      paperDate,
      durationMinutes: lessonMeta.durationMinutes,
      schoolLogoDataUrl: logo || undefined,
      lessonMeta: {
        classLabel: lessonMeta.classLabel,
        subject: lessonMeta.subject,
        textbook: lessonMeta.textbook,
        unit: lessonMeta.unit,
        chapter: lessonMeta.chapter,
        durationMinutes: lessonMeta.durationMinutes,
      },
    };
  };

  const chapterSlug = lessonMeta.chapter.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const handleDownloadPaperPdf = async () => {
    setExporting('paper_pdf');
    try {
      const meta = await resolvePrintMeta();
      await downloadUnitTest20Pdf(
        `class1-${chapterSlug}-unit-test-20marks-${mode}.pdf`,
        buildUnitTest20PaperPrintHtml(activePaper, meta)
      );
    } finally {
      setExporting('none');
    }
  };

  const handleDownloadKeyPdf = async () => {
    setExporting('key_pdf');
    try {
      const meta = await resolvePrintMeta();
      await downloadUnitTest20Pdf(
        `class1-${chapterSlug}-unit-test-20marks-${mode}-answer-key.pdf`,
        buildUnitTest20AnswerKeyPrintHtml(activePaper, meta)
      );
    } finally {
      setExporting('none');
    }
  };

  const handlePrintPaper = async () => {
    setExporting('print');
    try {
      const meta = await resolvePrintMeta();
      await printUnitTest20Html(buildUnitTest20PaperPrintHtml(activePaper, meta));
    } finally {
      setExporting('none');
    }
  };

  const fmtTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderPaperHeader = (isKey = false) => (
    <div className="space-y-3 border-b-2 border-[#0B3C7D] pb-4">
      <SchoolDocumentHeader
        variant="paper"
        logoSize={82}
        schoolName={effectiveSchoolName}
        schoolAddress={effectiveSchoolAddress}
        subtitle={isKey ? 'Teacher Answer Key & Marking Scheme' : 'UNIT TEST'}
        metaLine={`${lessonMeta.classLabel} · ${lessonMeta.subject} · ${lessonMeta.textbook} · ${activePaper.label}`}
        className="border-b-0 pb-0"
      />

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#C6D8EF] bg-[#F4F9FF] p-3 text-xs font-semibold text-[#1D2B45] sm:grid-cols-4">
        <div><strong className="text-[#0B3C7D]">Class:</strong> 1</div>
        <div><strong className="text-[#0B3C7D]">Subject:</strong> {lessonMeta.subject}</div>
        <div><strong className="text-[#0B3C7D]">Textbook:</strong> {lessonMeta.textbook}</div>
        <div><strong className="text-[#0B3C7D]">Max Marks:</strong> {lessonMeta.maxMarks}</div>
        <div className="col-span-2"><strong className="text-[#0B3C7D]">Unit:</strong> {lessonMeta.unit}</div>
        <div><strong className="text-[#0B3C7D]">Chapter:</strong> {lessonMeta.chapter}</div>
        <div><strong className="text-[#0B3C7D]">Time:</strong> {lessonMeta.durationMinutes} Minutes</div>
      </div>

      {!isKey && (
        <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#0B3C7D]/40 bg-white p-3 text-xs font-bold text-[#0B3C7D] sm:grid-cols-4">
          <label className="space-y-1">
            <span>Student Name</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Write student name"
              className="w-full rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] px-2.5 py-1.5 font-semibold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
            />
          </label>
          <label className="space-y-1">
            <span>Roll Number</span>
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="Roll No."
              className="w-full rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] px-2.5 py-1.5 font-semibold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
            />
          </label>
          <label className="space-y-1">
            <span>Class / Section</span>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="Class 1 – A"
              className="w-full rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] px-2.5 py-1.5 font-semibold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
            />
          </label>
          <label className="space-y-1">
            <span>Date</span>
            <input
              type="date"
              value={paperDate}
              onChange={(e) => setPaperDate(e.target.value)}
              className="w-full rounded-lg border border-[#D9E6F5] bg-[#F8FBFF] px-2.5 py-1.5 font-semibold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
            />
          </label>
        </div>
      )}
    </div>
  );

  const renderInteractiveQuestion = (q: UT20Question) => {
    const score = questionScores[q.id];
    const isFull = submitted && score === q.marks;
    const isPartial = submitted && score > 0 && score < q.marks;
    const isZero = submitted && score === 0;

    return (
      <div
        key={q.id}
        className={`rounded-2xl border-2 p-4 transition ${
          isFull
            ? 'border-[#7BD389] bg-[#F0FDF4]'
            : isPartial
              ? 'border-[#FFC93C] bg-[#FFFBEB]'
              : isZero
                ? 'border-[#FCA5A5] bg-[#FEF2F2]'
                : 'border-[#D9E6F5] bg-white'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="flex-1 text-[12px] font-extrabold leading-relaxed text-[#1D2B45]">
            <span className="mr-1.5 text-[#0B3C7D]">Q{q.questionNumber}.</span>
            {q.questionText}
          </p>
          <span className="shrink-0 rounded-lg border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1 text-[12px] font-extrabold text-[#0B3C7D] tabular-nums">
            {submitted ? `${score} / ${q.marks}` : `${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}`}
          </span>
        </div>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
          {q.imageUrl && (
            <div className="w-full shrink-0 overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-2 sm:w-52">
              <SafeImage
                src={q.imageUrl}
                alt={q.imageAlt || q.questionText}
                className="h-36 w-full rounded-lg object-contain bg-white"
              />
              {q.imageCaption && (
                <p className="mt-1 text-center text-[11px] font-bold text-[#5B6B85]">
                  {q.imageCaption}
                </p>
              )}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2.5">
            {(q.questionType === 'mcq' ||
              q.questionType === 'picture_mcq' ||
              q.questionType === 'true_false' ||
              q.questionType === 'odd_one_out') &&
              q.options && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, idx) => {
                    const selected = singleAnswers[q.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          setTimerActive(true);
                          setSingleAnswers((prev) => ({ ...prev, [q.id]: opt }));
                        }}
                        className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-[12px] font-bold transition ${
                          selected
                            ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D] shadow-xs'
                            : 'border-[#D9E6F5] bg-white text-[#2B4A73] hover:border-[#0B3C7D]/60'
                        } disabled:opacity-90 cursor-pointer`}
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#F4F9FF] text-[12px] font-extrabold text-[#0B3C7D]">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

            {(q.questionType === 'fill_blank' || q.questionType === 'complete_word') && (
              <input
                type="text"
                disabled={submitted}
                value={singleAnswers[q.id] || ''}
                onChange={(e) => {
                  setTimerActive(true);
                  setSingleAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                }}
                placeholder="Type your answer..."
                className="w-full max-w-sm rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] px-3.5 py-2 text-[12px] font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none disabled:opacity-90"
              />
            )}

            {q.questionType === 'short_sentence' && (
              <textarea
                rows={2}
                disabled={submitted}
                value={singleAnswers[q.id] || ''}
                onChange={(e) => {
                  setTimerActive(true);
                  setSingleAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                }}
                placeholder="Write a short sentence..."
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] px-3.5 py-2 text-[12px] font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none disabled:opacity-90"
              />
            )}

            {(q.questionType === 'two_words' ||
              q.questionType === 'two_blanks' ||
              q.questionType === 'correct_mistake') &&
              q.blankLabels && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {[0, 1].map((idx) => (
                    <label key={idx} className="space-y-1 text-[12px] font-extrabold text-[#0B3C7D]">
                      <span>{q.blankLabels?.[idx]}</span>
                      <input
                        type="text"
                        disabled={submitted}
                        value={(pairAnswers[q.id] || ['', ''])[idx]}
                        onChange={(e) => {
                          setTimerActive(true);
                          const cur = pairAnswers[q.id] || ['', ''];
                          const next: [string, string] = [cur[0], cur[1]];
                          next[idx] = e.target.value;
                          setPairAnswers((prev) => ({ ...prev, [q.id]: next }));
                        }}
                        placeholder="Type answer..."
                        className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2 text-[12px] font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none disabled:opacity-90"
                      />
                    </label>
                  ))}
                </div>
              )}

            {q.questionType === 'match_two' && q.matchPairs && (
              <div className="overflow-x-auto rounded-xl border border-[#D9E6F5]">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr className="bg-[#EEF5FF] text-[#0B3C7D]">
                      <th className="px-3 py-2 font-extrabold">Column A</th>
                      <th className="px-3 py-2 font-extrabold">Column B</th>
                      <th className="px-3 py-2 font-extrabold">Your Match</th>
                    </tr>
                  </thead>
                  <tbody>
                    {q.matchPairs.map((pair, idx) => (
                      <tr key={pair.left} className="border-t border-[#D9E6F5] bg-white">
                        <td className="px-3 py-2 font-extrabold text-[#0B3C7D]">
                          {idx + 1}. {pair.left}
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#2B4A73]">
                          {String.fromCharCode(97 + idx)}) {(q.matchChoices || [])[idx] || pair.right}
                        </td>
                        <td className="px-3 py-2">
                          <select
                            disabled={submitted}
                            value={(matchAnswers[q.id] || {})[pair.left] || ''}
                            onChange={(e) => {
                              setTimerActive(true);
                              setMatchAnswers((prev) => ({
                                ...prev,
                                [q.id]: { ...(prev[q.id] || {}), [pair.left]: e.target.value },
                              }));
                            }}
                            className="rounded-lg border border-[#0B3C7D]/40 bg-[#F8FBFF] px-2.5 py-1 text-[12px] font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                          >
                            <option value="">Choose match...</option>
                            {(q.matchChoices || q.matchPairs!.map((p) => p.right)).map((choice) => (
                              <option key={choice} value={choice}>
                                {choice}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {q.questionType === 'order_steps' && (
              <div className="space-y-2">
                {(orderAnswers[q.id] || q.orderSteps || []).map((step, idx, arr) => (
                  <div
                    key={step}
                    className="flex items-center gap-2 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0B3C7D] text-[12px] font-extrabold text-[#FFC93C]">
                      {idx + 1}
                    </span>
                    <span className="flex-1 text-[12px] font-bold text-[#1D2B45]">{step}</span>
                    {!submitted && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveOrderStep(q, idx, -1)}
                          className="rounded-lg border border-[#D9E6F5] bg-white p-1 text-[#0B3C7D] disabled:opacity-35 cursor-pointer"
                          aria-label="Move step up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() => moveOrderStep(q, idx, 1)}
                          className="rounded-lg border border-[#D9E6F5] bg-white p-1 text-[#0B3C7D] disabled:opacity-35 cursor-pointer"
                          aria-label="Move step down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {submitted && showKeyAfterSubmit && (
              <div className="rounded-xl border border-[#B9D5F7] bg-[#F4F9FF] p-3 text-xs font-bold text-[#0B3C7D]">
                <p>Answer: <span className="text-[#14532D]">{q.correctAnswer}</span></p>
                <p className="mt-1 text-[#5B6B85]">Marking Scheme: {q.markingScheme}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Mode Selector Header */}
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Class 1 · English · Mridang · Two Little Hands
            </p>
            <h2 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
              Unit Test Question Paper — 20 Marks
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-[#5B6B85]">
              Choose Easy, Average, or Difficult mode (strictly 1-mark &amp; 2-mark questions · 20 marks total · 40 minutes).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exporting !== 'none'}
              onClick={handleDownloadPaperPdf}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#093268] disabled:opacity-60 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{exporting === 'paper_pdf' ? 'Generating...' : 'Download Paper PDF'}</span>
            </button>
            <button
              type="button"
              disabled={exporting !== 'none'}
              onClick={handlePrintPaper}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B3C7D] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:bg-[#EEF5FF] disabled:opacity-60 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Paper</span>
            </button>
            {(defaultTeacherMode || submitted) && (
              <button
                type="button"
                disabled={exporting !== 'none'}
                onClick={handleDownloadKeyPdf}
                className="inline-flex items-center gap-2 rounded-full border border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:bg-[#EEF5FF] disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>{exporting === 'key_pdf' ? 'Generating...' : 'Answer Key PDF'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Independent Difficulty Mode Cards */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(['easy', 'average', 'difficult'] as UT20Difficulty[]).map((m) => {
            const p = papers[m];
            const st = MODE_STYLE[m];
            const active = mode === m;
            const best = savedScores[m];
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex flex-col gap-2 rounded-2xl border-2 p-4 text-left transition cursor-pointer ${
                  active ? `${st.active} shadow-sm` : 'border-[#D9E6F5] bg-white hover:border-[#0B3C7D]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${st.pill}`}>
                    {p.badgeText}
                  </span>
                  <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
                    {p.durationMinutes}m
                  </span>
                </div>
                <p className="sh-display text-base font-extrabold text-[#0B3C7D]">{p.label}</p>
                <p className="text-xs font-semibold text-[#5B6B85]">
                  {p.oneMarkCount} × 1 Mark + {p.twoMarkCount} × 2 Marks = 20 Marks
                </p>
                {best && (
                  <div className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-extrabold text-[#15803D]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Best: {best.awardedMarks}/20</span>
                    <Star className="ml-1 h-3.5 w-3.5 fill-[#FFC93C] text-[#8A5A00]" />
                    <span>{best.stars}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* View Switcher: Solve Online / Question Paper Preview / Separate Teacher Answer Key */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D9E6F5] pt-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#D9E6F5] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('solve')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                viewMode === 'solve' ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              Solve Online
            </button>
            <button
              type="button"
              onClick={() => setViewMode('paper')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                viewMode === 'paper' ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>A4 Paper Preview</span>
            </button>
            {defaultTeacherMode && (
              <button
                type="button"
                onClick={() => setViewMode('answer_key')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  viewMode === 'answer_key' ? 'bg-[#0B3C7D] text-[#FFC93C]' : 'text-[#0B3C7D] hover:bg-[#EEF5FF]'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Separate Answer Key</span>
              </button>
            )}
          </div>

          {viewMode === 'solve' && (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D9E6F5] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#1B5FB0]" />
              <span>{fmtTime(secondsLeft)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Sheet Container */}
      <div className="space-y-5 rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 shadow-sm sm:p-7">
        {renderPaperHeader(viewMode === 'answer_key')}

        {!validation.valid && (
          <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-3 text-xs font-bold text-[#991B1B]">
            Paper validation error: {validation.errors.join(' · ')}
          </div>
        )}

        {viewMode === 'answer_key' ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#EEF5FF] text-[#0B3C7D]">
                  <th className="rounded-tl-lg px-3 py-2.5 font-extrabold">Q#</th>
                  <th className="px-3 py-2.5 font-extrabold">Topic</th>
                  <th className="px-3 py-2.5 text-center font-extrabold">Marks</th>
                  <th className="px-3 py-2.5 font-extrabold">Correct Answer</th>
                  <th className="rounded-tr-lg px-3 py-2.5 font-extrabold">Marking Scheme</th>
                </tr>
              </thead>
              <tbody>
                {activePaper.questions.map((q) => (
                  <tr key={q.id} className="border-t border-[#D9E6F5] align-top">
                    <td className="px-3 py-2.5 font-extrabold text-[#0B3C7D]">Q{q.questionNumber}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#5B6B85]">{q.lessonTopic}</td>
                    <td className="px-3 py-2.5 text-center font-extrabold text-[#0B3C7D]">{q.marks}</td>
                    <td className="px-3 py-2.5 font-bold text-[#14532D]">{q.correctAnswer}</td>
                    <td className="px-3 py-2.5 text-[#2B4A73]">{q.markingScheme}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Score Banner after Submission */}
            {submitted && viewMode === 'solve' && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[#0B3C7D] bg-[#EEF5FF] p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFC93C] text-[#0B3C7D]">
                    <Award className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      Result · {activePaper.label}
                    </p>
                    <p className="sh-display text-2xl font-extrabold text-[#0B3C7D] tabular-nums">
                      {totalAwarded} / 20 Marks
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowKeyAfterSubmit((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
                  >
                    {showKeyAfterSubmit ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showKeyAfterSubmit ? 'Hide Answers' : 'Show Answer Key'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resetAttemptState(mode)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                </div>
              </div>
            )}

            {/* PART I: 1-Mark Questions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[#0B3C7D] border-l-4 bg-[#EEF5FF] px-4 py-2 text-[12px] font-extrabold text-[#0B3C7D]">
                <span>PART I — One-Mark Questions</span>
                <span className="tabular-nums">{oneMarkQs.length} × 1 = {oneMarkQs.length} Marks</span>
              </div>
              {oneMarkQs.map((q) =>
                viewMode === 'solve' ? (
                  renderInteractiveQuestion(q)
                ) : (
                  <div key={q.id} className="rounded-xl border border-[#D9E6F5] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-bold leading-relaxed text-[#1D2B45]">
                        <span className="mr-1.5 text-[#0B3C7D]">Q{q.questionNumber}.</span>
                        {q.questionText}
                      </p>
                      <span className="shrink-0 rounded bg-[#EEF5FF] px-2 py-0.5 text-[12px] font-extrabold text-[#0B3C7D]">
                        1 Mark
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-start">
                      {q.imageUrl && (
                        <SafeImage
                          src={q.imageUrl}
                          alt={q.imageAlt || ''}
                          className="h-28 w-44 shrink-0 rounded-lg border border-[#D9E6F5] bg-white object-contain p-1"
                        />
                      )}
                      <div className="flex-1 text-[12px] font-semibold text-[#2B4A73]">
                        {q.options ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            {q.options.map((opt, idx) => (
                              <div key={opt}>☐ {String.fromCharCode(65 + idx)}) {opt}</div>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-3 border-b border-dashed border-[#5B6B85]" />
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* PART II: 2-Mark Questions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-[#0B3C7D] border-l-4 bg-[#EEF5FF] px-4 py-2 text-[12px] font-extrabold text-[#0B3C7D]">
                <span>PART II — Two-Mark Questions</span>
                <span className="tabular-nums">{twoMarkQs.length} × 2 = {twoMarkQs.length * 2} Marks</span>
              </div>
              {twoMarkQs.map((q) =>
                viewMode === 'solve' ? (
                  renderInteractiveQuestion(q)
                ) : (
                  <div key={q.id} className="rounded-xl border border-[#D9E6F5] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-bold leading-relaxed text-[#1D2B45]">
                        <span className="mr-1.5 text-[#0B3C7D]">Q{q.questionNumber}.</span>
                        {q.questionText}
                      </p>
                      <span className="shrink-0 rounded bg-[#EEF5FF] px-2 py-0.5 text-[12px] font-extrabold text-[#0B3C7D]">
                        2 Marks
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-start">
                      {q.imageUrl && (
                        <SafeImage
                          src={q.imageUrl}
                          alt={q.imageAlt || ''}
                          className="h-28 w-44 shrink-0 rounded-lg border border-[#D9E6F5] bg-white object-contain p-1"
                        />
                      )}
                      <div className="flex-1 space-y-2 text-[12px] font-semibold text-[#2B4A73]">
                        {q.matchPairs ? (
                          <table className="w-full border-collapse text-left text-[12px]">
                            <thead>
                              <tr className="bg-[#F4F9FF] text-[#0B3C7D]">
                                <th className="border border-[#D9E6F5] px-2.5 py-1 font-extrabold">Column A</th>
                                <th className="border border-[#D9E6F5] px-2.5 py-1 font-extrabold">Answer</th>
                                <th className="border border-[#D9E6F5] px-2.5 py-1 font-extrabold">Column B</th>
                              </tr>
                            </thead>
                            <tbody>
                              {q.matchPairs.map((p, i) => (
                                <tr key={p.left}>
                                  <td className="border border-[#D9E6F5] px-2.5 py-1">{i + 1}. {p.left}</td>
                                  <td className="border border-[#D9E6F5] px-2.5 py-1">( ____ )</td>
                                  <td className="border border-[#D9E6F5] px-2.5 py-1">
                                    {String.fromCharCode(97 + i)}) {(q.matchChoices || [])[i] || p.right}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : q.orderSteps ? (
                          <div className="space-y-1">
                            {q.orderSteps.map((st) => <div key={st}>[ ____ ] {st}</div>)}
                          </div>
                        ) : q.blankLabels ? (
                          q.blankLabels.map((lbl) => (
                            <div key={lbl} className="border-b border-dashed border-[#5B6B85] pb-1">
                              {lbl}:
                            </div>
                          ))
                        ) : (
                          <>
                            <div className="border-b border-dashed border-[#5B6B85] pb-3" />
                            <div className="border-b border-dashed border-[#5B6B85] pb-3" />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Submit / Footer Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#0B3C7D] pt-4">
              <span className="text-sm font-extrabold text-[#0B3C7D]">
                Total Marks: 20 ({activePaper.oneMarkCount} × 1 + {activePaper.twoMarkCount} × 2)
              </span>
              {viewMode === 'solve' && !submitted && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFC93C] px-6 py-2.5 text-sm font-extrabold text-[#0B3C7D] shadow-sm transition hover:bg-[#ffd562] cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Submit &amp; Check Score</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
