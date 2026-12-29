import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Edit3,
  Filter,
  Flame,
  History,
  LayoutGrid,
  Lightbulb,
  List,
  Lock,
  Mic,
  RotateCcw,
  Save,
  Send,
  Shuffle,
  Sparkles,
  Star,
} from 'lucide-react';
import type {
  LessonLearningPackage,
  QuestionBankAttempt,
  QuestionBankMarks,
  QuestionBankOrigin,
  QuestionBankQuestion,
} from '../../types/step4';
import { buildLessonQuestionBank } from '../../utils/questionBankBuilder';
import { isMostlyKannadaText, isSameDisplayText } from '../../utils/kannadaSubject';
import { SafeImage } from '../SafeImage';
import { PictureBadge } from './PictureVisuals';
import { QuestionListenButton } from './QuestionListenButton';
import { VoiceTypingButton } from './VoiceTypingButton';
import { shuffleMcqOptions } from '../../utils/optionShuffle';

export interface StandaloneQuestionBankEntry {
  pkg: LessonLearningPackage;
  classLabel: string;
  subjectLabel: string;
  unitNumber: number;
  unitTitle: string;
  lessonUrl: string;
}

interface QuestionBankPanelProps {
  pkg?: LessonLearningPackage;
  standaloneEntries?: StandaloneQuestionBankEntry[];
  initialClassId?: string;
  initialSubjectId?: string;
  initialUnitId?: string;
  initialLessonId?: string;
  attempts: Record<string, QuestionBankAttempt>;
  onSaveAttempt: (
    attempt: QuestionBankAttempt,
    targetPkg: LessonLearningPackage
  ) => Promise<void> | void;
  isKannada?: boolean;
  showKannadaSupport?: boolean;
  lbaUnlocked?: boolean;
  onContinueToLba?: () => void;
  nextStageUnlocked?: boolean;
  nextStageLabel?: string;
  onContinueNextStage?: () => void;
  fullBankLink?: string;
}

const MARK_TABS: Array<{ marks: QuestionBankMarks; labelEn: string; labelKn: string; badgeEn: string; rows: number }> = [
  { marks: 0, labelEn: 'Oral Questions', labelKn: 'ಮೌಖಿಕ ಪ್ರಶ್ನೆಗಳು', badgeEn: 'Speak Aloud', rows: 2 },
  { marks: 1, labelEn: '1 Mark Fun', labelKn: '1 ಅಂಕದ ಪ್ರಶ್ನೆಗಳು', badgeEn: 'Quick Quiz', rows: 2 },
  { marks: 2, labelEn: '2 Marks Short', labelKn: '2 ಅಂಕಗಳ ಪ್ರಶ್ನೆಗಳು', badgeEn: '1–2 Lines', rows: 3 },
  { marks: 3, labelEn: '3 Marks', labelKn: '3 ಅಂಕಗಳು', badgeEn: 'Explain', rows: 5 },
  { marks: 4, labelEn: '4 Marks', labelKn: '4 ಅಂಕಗಳು', badgeEn: 'Summary', rows: 7 },
];

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
}

function isObjectiveAutoCorrect(q: QuestionBankQuestion, studentAnswer: string): boolean | null {
  const clean = normalizeAnswer(studentAnswer);
  if (!clean) return false;
  // Auto-grade only 1-mark objective or explicit short-answer items
  const candidatePool = [q.expectedAnswer || '', q.expectedAnswerKn || '', ...(q.acceptedAnswers || [])]
    .map(normalizeAnswer)
    .filter(Boolean);
  if (candidatePool.length === 0) return null;
  if (q.marks === 1 || (q.options && q.options.length > 0)) {
    return candidatePool.includes(clean);
  }
  return null;
}

export function QuestionBankPanel({
  pkg,
  standaloneEntries,
  initialClassId,
  initialSubjectId,
  initialUnitId,
  initialLessonId,
  attempts,
  onSaveAttempt,
  isKannada: forcedKannada = false,
  showKannadaSupport = true,
  lbaUnlocked = false,
  onContinueToLba,
  nextStageUnlocked,
  nextStageLabel,
  onContinueNextStage,
  fullBankLink,
}: QuestionBankPanelProps) {
  const isStandalone = Boolean(standaloneEntries && standaloneEntries.length > 0);

  const [selectedClassId, setSelectedClassId] = useState(initialClassId || 'ALL');
  const [selectedSubjectId, setSelectedSubjectId] = useState(initialSubjectId || 'ALL');
  const [selectedUnitId, setSelectedUnitId] = useState(initialUnitId || 'ALL');
  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId || 'ALL');

  const [activeMarks, setActiveMarks] = useState<QuestionBankMarks>(1);
  const [originFilter, setOriginFilter] = useState<'ALL' | QuestionBankOrigin | 'REVISION'>('ALL');
  const [playMode, setPlayMode] = useState<'quiz' | 'list'>('quiz');
  const [cardIndex, setCardIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [justCelebratedId, setJustCelebratedId] = useState<string | null>(null);
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [editingIds, setEditingIds] = useState<Record<string, boolean>>({});
  const [openHistoryIds, setOpenHistoryIds] = useState<Record<string, boolean>>({});
  const [openModelIds, setOpenModelIds] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveFeedbackId, setSaveFeedbackId] = useState<string | null>(null);

  useEffect(() => {
    if (initialClassId) setSelectedClassId(initialClassId);
    if (initialSubjectId) setSelectedSubjectId(initialSubjectId);
    if (initialUnitId) setSelectedUnitId(initialUnitId);
    if (initialLessonId) setSelectedLessonId(initialLessonId);
  }, [initialClassId, initialSubjectId, initialUnitId, initialLessonId]);

  const classOptions = useMemo(() => {
    if (!standaloneEntries) return [];
    const map = new Map<string, string>();
    standaloneEntries.forEach((e) => map.set(e.pkg.classId, e.classLabel));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [standaloneEntries]);

  const subjectOptions = useMemo(() => {
    if (!standaloneEntries) return [];
    const map = new Map<string, string>();
    standaloneEntries
      .filter((e) => selectedClassId === 'ALL' || e.pkg.classId === selectedClassId)
      .forEach((e) => map.set(e.pkg.subjectId, e.subjectLabel));
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [standaloneEntries, selectedClassId]);

  const unitOptions = useMemo(() => {
    if (!standaloneEntries) return [];
    const map = new Map<string, { label: string; unitNumber: number }>();
    standaloneEntries
      .filter(
        (e) =>
          (selectedClassId === 'ALL' || e.pkg.classId === selectedClassId) &&
          (selectedSubjectId === 'ALL' || e.pkg.subjectId === selectedSubjectId)
      )
      .forEach((e) => {
        if (!map.has(e.pkg.unitId)) {
          map.set(e.pkg.unitId, {
            label: `Unit ${e.unitNumber}: ${e.unitTitle}`,
            unitNumber: e.unitNumber,
          });
        }
      });
    return Array.from(map.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((a, b) => a.unitNumber - b.unitNumber);
  }, [standaloneEntries, selectedClassId, selectedSubjectId]);

  const lessonOptions = useMemo(() => {
    if (!standaloneEntries) return [];
    return standaloneEntries
      .filter(
        (e) =>
          (selectedClassId === 'ALL' || e.pkg.classId === selectedClassId) &&
          (selectedSubjectId === 'ALL' || e.pkg.subjectId === selectedSubjectId) &&
          (selectedUnitId === 'ALL' || e.pkg.unitId === selectedUnitId)
      )
      .map((e) => ({
        id: e.pkg.lessonId,
        label: e.pkg.titleKn && e.pkg.titleEn !== e.pkg.titleKn
          ? `${e.pkg.titleEn} / ${e.pkg.titleKn}`
          : e.pkg.titleEn,
      }));
  }, [standaloneEntries, selectedClassId, selectedSubjectId, selectedUnitId]);

  const activePackages = useMemo(() => {
    if (!isStandalone && pkg) {
      return [pkg];
    }
    if (!standaloneEntries) return [];
    return standaloneEntries
      .filter(
        (e) =>
          (selectedClassId === 'ALL' || e.pkg.classId === selectedClassId) &&
          (selectedSubjectId === 'ALL' || e.pkg.subjectId === selectedSubjectId) &&
          (selectedUnitId === 'ALL' || e.pkg.unitId === selectedUnitId) &&
          (selectedLessonId === 'ALL' || e.pkg.lessonId === selectedLessonId)
      )
      .map((e) => e.pkg);
  }, [
    isStandalone,
    pkg,
    standaloneEntries,
    selectedClassId,
    selectedSubjectId,
    selectedUnitId,
    selectedLessonId,
  ]);

  const pkgByLessonId = useMemo(() => {
    const map = new Map<string, LessonLearningPackage>();
    activePackages.forEach((p) => map.set(p.lessonId, p));
    return map;
  }, [activePackages]);

  const allQuestions = useMemo(() => {
    return activePackages.flatMap((p) => buildLessonQuestionBank(p));
  }, [activePackages]);

  const isKannada =
    forcedKannada ||
    (activePackages.length === 1 && activePackages[0]?.languageMode === 'kn');

  const revisionQuestions = useMemo(
    () =>
      allQuestions.filter((q) => {
        const a = attempts[q.id];
        return a && (a.needsRevision || a.status === 'submitted_needs_revision');
      }),
    [allQuestions, attempts]
  );

  const qbFirstAttemptStats = useMemo(() => {
    let total = 0;
    let correct = 0;
    for (const q of allQuestions) {
      const a = attempts[q.id];
      if (!a || a.status === 'draft') continue;
      if (typeof a.firstAttemptCorrect === 'boolean') {
        total += 1;
        if (a.firstAttemptCorrect) correct += 1;
      } else if (a.status === 'submitted_correct' || a.status === 'submitted_needs_revision') {
        total += 1;
        if (a.status === 'submitted_correct') correct += 1;
      }
    }
    return {
      total,
      correct,
      percent: total > 0 ? Math.round((correct / total) * 100) : null,
    };
  }, [allQuestions, attempts]);

  const tabStats = useMemo(() => {
    return MARK_TABS.map((t) => {
      const qs = allQuestions.filter((q) => q.marks === t.marks);
      const answered = qs.filter((q) => {
        const a = attempts[q.id];
        return a && a.status !== 'draft';
      }).length;
      return { ...t, total: qs.length, answered };
    });
  }, [allQuestions, attempts]);

  const filteredQuestions = useMemo(() => {
    const base = allQuestions.filter((q) => {
      if (q.marks !== activeMarks) return false;
      if (originFilter === 'original_textbook') return q.origin === 'original_textbook';
      if (originFilter === 'additional_practice') return q.origin === 'additional_practice';
      if (originFilter === 'REVISION') {
        const a = attempts[q.id];
        return Boolean(a && (a.needsRevision || a.status === 'submitted_needs_revision'));
      }
      return true;
    });
    if (shuffleSeed === 0) return base;
    // Deterministic joyful shuffle per seed
    const arr = [...base];
    for (let i = arr.length - 1; i > 0; i--) {
      const hash = ((i + 1) * 2654435761 + shuffleSeed * 97) >>> 0;
      const j = hash % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }, [allQuestions, activeMarks, originFilter, attempts, shuffleSeed]);

  useEffect(() => {
    setCardIndex(0);
  }, [activeMarks, originFilter, selectedLessonId, shuffleSeed]);

  const starsEarned = useMemo(
    () =>
      allQuestions.reduce((acc, q) => {
        const a = attempts[q.id];
        return acc + (a && a.status === 'submitted_correct' ? 1 : 0);
      }, 0),
    [allQuestions, attempts]
  );

  const persistQuestionAction = async (
    q: QuestionBankQuestion,
    mode: 'draft' | 'submit' | 'mark_correct' | 'mark_revision' | 'oral_done',
    explicitAnswer?: string
  ) => {
    const targetPkg = pkgByLessonId.get(q.lessonId) || pkg;
    if (!targetPkg) return;
    const prev = attempts[q.id];
    const currentText = (explicitAnswer ?? draftAnswers[q.id] ?? prev?.studentAnswer ?? '').trim();
    if (!currentText && mode !== 'mark_revision' && mode !== 'oral_done') return;

    setSavingId(q.id);
    try {
      const nowIso = new Date().toISOString();
      const history = [...(prev?.previousAnswers || [])];
      if (
        mode === 'submit' &&
        prev?.submittedAt &&
        prev.studentAnswer.trim() &&
        prev.studentAnswer.trim() !== currentText
      ) {
        history.push(`${prev.studentAnswer.trim()} (${new Date(prev.submittedAt).toLocaleDateString()})`);
      }

      let status: QuestionBankAttempt['status'] = prev?.status || 'draft';
      let needsRevision = prev?.needsRevision || false;
      let firstAttemptCorrect: boolean | null | undefined = prev?.firstAttemptCorrect;

      if (mode === 'draft') {
        status = 'draft';
      } else if (mode === 'submit') {
        const auto = isObjectiveAutoCorrect(q, currentText);
        if (firstAttemptCorrect === undefined) {
          firstAttemptCorrect = auto;
        }
        if (auto === true) {
          status = 'submitted_correct';
          needsRevision = false;
        } else if (auto === false) {
          status = 'submitted_needs_revision';
          needsRevision = true;
        } else {
          status = 'submitted_self_review';
          needsRevision = false;
        }
      } else if (mode === 'oral_done') {
        status = 'submitted_correct';
        needsRevision = false;
        firstAttemptCorrect = true;
      } else if (mode === 'mark_correct') {
        status = 'submitted_correct';
        needsRevision = false;
        if (firstAttemptCorrect === undefined || firstAttemptCorrect === null) {
          firstAttemptCorrect = true;
        }
      } else if (mode === 'mark_revision') {
        status = 'submitted_needs_revision';
        needsRevision = true;
        if (firstAttemptCorrect === undefined || firstAttemptCorrect === null) {
          firstAttemptCorrect = false;
        }
      }

      const finalAnswerText =
        mode === 'oral_done' && !currentText
          ? isKannada
            ? 'ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿದೆ!'
            : 'Spoke aloud!'
          : currentText;

      if (status === 'submitted_correct') {
        setStreak((s) => s + 1);
        setJustCelebratedId(q.id);
        window.setTimeout(() => {
          setJustCelebratedId((cur) => (cur === q.id ? null : cur));
        }, 1800);
      } else if (status === 'submitted_needs_revision') {
        setStreak(0);
      }

      const nextAttempt: QuestionBankAttempt = {
        questionId: q.id,
        marks: q.marks,
        origin: q.origin,
        studentAnswer: finalAnswerText,
        status,
        ...(firstAttemptCorrect !== undefined ? { firstAttemptCorrect } : {}),
        attemptsCount:
          mode === 'submit' || mode === 'oral_done'
            ? (prev?.attemptsCount || 0) + 1
            : prev?.attemptsCount || 0,
        needsRevision,
        updatedAt: nowIso,
        submittedAt:
          mode === 'submit' || mode === 'oral_done'
            ? nowIso
            : prev?.submittedAt || (mode !== 'draft' ? nowIso : undefined),
        previousAnswers: history.slice(-5),
      };

      await onSaveAttempt(nextAttempt, targetPkg);
      if (mode === 'submit' || mode === 'oral_done') {
        setEditingIds((p) => ({ ...p, [q.id]: false }));
        setOpenModelIds((p) => ({ ...p, [q.id]: true }));
      }
      setSaveFeedbackId(q.id);
      window.setTimeout(() => {
        setSaveFeedbackId((cur) => (cur === q.id ? null : cur));
      }, 2200);
    } finally {
      setSavingId(null);
    }
  };

  const activeRows = MARK_TABS.find((t) => t.marks === activeMarks)?.rows || 3;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="sh-card space-y-4 border-2 border-[#D9E6F5] bg-gradient-to-br from-white via-[#F9FCFF] to-[#FFFDF4] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              <BookOpen className="h-3.5 w-3.5" />
              {isKannada
                ? '1. ಪ್ರಶ್ನೆ ಕೋಶ (Question Bank)'
                : '1. Lesson Question Bank'}
            </span>
            <h2
              className={`mt-2 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl ${
                isKannada ? 'student-kn' : 'sh-display'
              }`}
            >
              {isKannada
                ? 'ಮೌಖಿಕ, 1, 2, 3 & 4 ಅಂಕಗಳ ಮೋಜಿನ ಪ್ರಶ್ನೆ ಕೋಶ!'
                : 'Joyful Question Bank: Oral, 1, 2, 3 & 4 Marks!'}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {isKannada
                ? 'ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ, ಚಿತ್ರ ನೋಡಿ ಆರಿಸಿ, ಸ್ಟಾರ್ ಗೆಲ್ಲಿರಿ! ಬೇಸರವಿಲ್ಲದೆ ಆಟದಂತೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಬಿಡಿಸಿ.'
                : 'Speak aloud, tap quick picture quizzes, collect stars, and build streaks — made playful for Class 1 & 2!'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFFBEB] px-3 py-2 text-xs font-extrabold text-[#8A5A00] border border-[#FFC93C]">
              <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
              {starsEarned} {isKannada ? 'ಸ್ಟಾರ್' : 'Stars'}
            </span>
            {streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-extrabold text-[#B91C1C] border border-[#FCA5A5]">
                <Flame className="h-4 w-4 fill-[#F97316] text-[#EA580C]" />
                {streak} {isKannada ? 'ಸತತ ಸರಿ!' : 'Streak!'}
              </span>
            )}
            {qbFirstAttemptStats.percent !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF4FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
                {isKannada
                  ? `1ನೇ ಪ್ರಯತ್ನ: ${qbFirstAttemptStats.percent}% (${qbFirstAttemptStats.correct}/${qbFirstAttemptStats.total})`
                  : `1st-Try: ${qbFirstAttemptStats.percent}% (${qbFirstAttemptStats.correct}/${qbFirstAttemptStats.total})`}
              </span>
            )}
            {revisionQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setOriginFilter('REVISION');
                  setActiveMarks(revisionQuestions[0].marks);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#E4572E] bg-[#FDE4DC] px-3.5 py-2 text-xs font-extrabold text-[#7A2410] hover:bg-[#fbd5c9]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {isKannada
                    ? `ತಿದ್ದುಪಡಿ ಅಗತ್ಯ (${revisionQuestions.length})`
                    : `Revise Incorrect (${revisionQuestions.length})`}
                </span>
              </button>
            )}
            {fullBankLink && (
              <Link
                to={fullBankLink}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
              >
                <Filter className="h-3.5 w-3.5 text-[#1B5FB0]" />
                <span>{isKannada ? 'ತರಗತಿ/ವಿಷಯ ಪ್ರಶ್ನೆ ಕೋಶ' : 'Filter All Lessons'}</span>
              </Link>
            )}
          </div>
        </div>

        {/* Standalone Class / Subject / Unit / Lesson Filter Controls */}
        {isStandalone && (
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                {isKannada ? 'ತರಗತಿ (Class)' : 'Class'}
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  setSelectedSubjectId('ALL');
                  setSelectedUnitId('ALL');
                  setSelectedLessonId('ALL');
                }}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45]"
              >
                <option value="ALL">All Classes</option>
                {classOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                {isKannada ? 'ವಿಷಯ (Subject)' : 'Subject'}
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value);
                  setSelectedUnitId('ALL');
                  setSelectedLessonId('ALL');
                }}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45]"
              >
                <option value="ALL">All Subjects</option>
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                {isKannada ? 'ಘಟಕ (Unit)' : 'Unit'}
              </label>
              <select
                value={selectedUnitId}
                onChange={(e) => {
                  setSelectedUnitId(e.target.value);
                  setSelectedLessonId('ALL');
                }}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45]"
              >
                <option value="ALL">All Units</option>
                {unitOptions.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                {isKannada ? 'ಪಾಠ (Lesson)' : 'Lesson'}
              </label>
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45]"
              >
                <option value="ALL">All Lessons ({lessonOptions.length})</option>
                {lessonOptions.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* 5 Mark Tabs (Oral + 1 + 2 + 3 + 4 Marks) */}
        <div
          role="tablist"
          aria-label="Question Bank mark categories"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {tabStats.map((tab) => {
            const active = activeMarks === tab.marks;
            const isOralTab = tab.marks === 0;
            return (
              <button
                key={tab.marks}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveMarks(tab.marks)}
                className={`flex flex-col items-start gap-1 rounded-2xl border-2 px-3.5 py-3 text-left transition ${
                  active
                    ? isOralTab
                      ? 'border-[#2E9E4A] bg-[#2E9E4A] text-white shadow-md'
                      : 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-md'
                    : isOralTab
                      ? 'border-[#7BD389] bg-[#F2FFF4] text-[#14532D] hover:border-[#2E9E4A]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                }`}
              >
                <span className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${isKannada ? 'student-kn' : ''}`}>
                  {isOralTab && <Mic className="h-3.5 w-3.5" />}
                  {isKannada ? tab.labelKn : tab.labelEn}
                </span>
                <span
                  className={`text-xs font-bold tabular-nums ${
                    active ? 'text-[#FFC93C]' : isOralTab ? 'text-[#2E7D32]' : 'text-[#5B6B85]'
                  }`}
                >
                  {tab.answered} / {tab.total} {isKannada ? 'ಪೂರ್ಣ' : isOralTab ? 'spoken' : 'done'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Origin Filter Bar + Fun Card Quiz / List Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[#E6EFF9] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'ALL', en: 'All Sources', kn: 'ಎಲ್ಲಾ' },
                { id: 'original_textbook', en: 'Textbook', kn: 'ಪಠ್ಯಪುಸ್ತಕ' },
                { id: 'additional_practice', en: 'Extra Practice', kn: 'ಹೆಚ್ಚುವರಿ' },
                {
                  id: 'REVISION',
                  en: `Revise (${revisionQuestions.length})`,
                  kn: `ತಿದ್ದುಪಡಿ (${revisionQuestions.length})`,
                },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setOriginFilter(chip.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                  originFilter === chip.id
                    ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D]'
                }`}
              >
                {isKannada ? chip.kn : chip.en}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FFC93C] bg-[#FFFBEB] px-3 py-1.5 text-xs font-extrabold text-[#8A5A00] hover:bg-[#FFC93C] hover:text-[#0B3C7D]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isKannada ? 'ಸರ್‌ಪ್ರೈಸ್ ಮಿಕ್ಸ್' : 'Surprise Shuffle'}</span>
            </button>
            <div className="inline-flex rounded-xl border-2 border-[#D9E6F5] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setPlayMode('quiz')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  playMode === 'quiz' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>{isKannada ? 'ಕಾರ್ಡ್ ಕ್ವಿಜ್' : 'Card Quiz'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPlayMode('list')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  playMode === 'list' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>{isKannada ? 'ಎಲ್ಲಾ ಪಟ್ಟಿ' : 'All List'}</span>
              </button>
            </div>
            <span className="text-xs font-extrabold text-[#5B6B85] tabular-nums">
              {filteredQuestions.length} Qs
            </span>
          </div>
        </div>
      </div>

      {/* Question Cards List */}
      {filteredQuestions.length === 0 ? (
        <div className="sh-card p-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-[#1B5FB0]" />
          <p className="mt-2 text-base font-extrabold text-[#0B3C7D]">
            {isKannada
              ? 'ಈ ವಿಭಾಗದ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ಪ್ರಶ್ನೆಗಳಿಲ್ಲ.'
              : 'No questions match this mark tab and filter.'}
          </p>
          {originFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setOriginFilter('ALL')}
              className="mt-3 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white"
            >
              {isKannada ? 'ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳನ್ನು ತೋರಿಸಿ' : 'Show All Questions'}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {playMode === 'quiz' && filteredQuestions.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#B9D5F7] bg-[#F4F9FF] px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={cardIndex <= 0}
                  onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>{isKannada ? 'ಹಿಂದಿನದು' : 'Prev'}</span>
                </button>
                <span className="px-2 text-sm font-extrabold text-[#0B3C7D] tabular-nums">
                  {Math.min(cardIndex + 1, filteredQuestions.length)} / {filteredQuestions.length}
                </span>
                <button
                  type="button"
                  disabled={cardIndex >= filteredQuestions.length - 1}
                  onClick={() => setCardIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-40"
                >
                  <span>{isKannada ? 'ಮುಂದಿನದು' : 'Next'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="h-2.5 min-w-[140px] flex-1 overflow-hidden rounded-full bg-white">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2E9E4A] to-[#FFC93C] transition-all duration-300"
                  style={{
                    width: `${Math.round(((Math.min(cardIndex + 1, filteredQuestions.length)) / filteredQuestions.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
          )}

          {(playMode === 'quiz'
            ? filteredQuestions.slice(
                Math.min(cardIndex, Math.max(0, filteredQuestions.length - 1)),
                Math.min(cardIndex, Math.max(0, filteredQuestions.length - 1)) + 1
              )
            : filteredQuestions
          ).map((q, idx) => {
            const displayNumber = playMode === 'quiz' ? cardIndex + 1 : idx + 1;
            const saved = attempts[q.id];
            const isOralQ = q.isOral || q.marks === 0;
            const isEditing = editingIds[q.id] ?? (!saved || saved.status === 'draft');
            const currentVal = draftAnswers[q.id] ?? saved?.studentAnswer ?? '';
            const qIsKanSubject = /kannada|ಕನ್ನಡ/i.test(q.subjectId || '');
            const qIsKn =
              qIsKanSubject ||
              (isMostlyKannadaText(q.prompt) && !/[A-Za-z]{4,}/.test(q.prompt));
            const primaryPrompt =
              qIsKn && isMostlyKannadaText(q.promptKn) && !isMostlyKannadaText(q.prompt)
                ? q.promptKn!
                : q.prompt;
            const showAltKn =
              qIsKanSubject &&
              showKannadaSupport &&
              !qIsKn &&
              Boolean(q.promptKn) &&
              !isSameDisplayText(primaryPrompt, q.promptKn);
            const showHistory = Boolean(openHistoryIds[q.id]);
            const showModel = Boolean(openModelIds[q.id]);
            const isSaving = savingId === q.id;
            const justSaved = saveFeedbackId === q.id;

            return (
              <article
                key={q.id}
                className={`sh-card space-y-4 border-2 p-5 transition ${
                  saved?.needsRevision || saved?.status === 'submitted_needs_revision'
                    ? 'border-[#E4572E]/50 bg-[#FFFDFC]'
                    : saved?.status === 'submitted_correct'
                      ? 'border-[#7BD389] bg-[#F8FFF9]'
                      : 'border-[#D9E6F5] bg-white'
                }`}
              >
                {/* Meta & Origin Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="sh-display grid h-8 w-8 place-items-center rounded-full bg-[#FFC93C] text-sm font-extrabold text-[#0B3C7D]">
                      {displayNumber}
                    </span>
                    <span className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold text-white ${isOralQ ? 'bg-[#2E9E4A]' : 'bg-[#0B3C7D]'}`}>
                      {isOralQ
                        ? isKannada
                          ? 'ಮೌಖಿಕ'
                          : 'Oral'
                        : `${q.marks} ${q.marks === 1 ? (isKannada ? 'ಅಂಕ' : 'Mark') : isKannada ? 'ಅಂಕಗಳು' : 'Marks'}`}
                    </span>
                    {justCelebratedId === q.id && (
                      <span className="animate-bounce rounded-full bg-[#FFC93C] px-2.5 py-0.5 text-xs font-extrabold text-[#0B3C7D]">
                        {isKannada ? '⭐ ಶಹಬ್ಬಾಶ್!' : '⭐ Awesome!'}
                      </span>
                    )}
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold ${
                        q.origin === 'original_textbook'
                          ? 'border border-[#2E9E4A]/40 bg-[#E3F6E7] text-[#14532D]'
                          : 'border border-[#B9D5F7] bg-[#EEF6FF] text-[#1B5FB0]'
                      }`}
                    >
                      {q.origin === 'original_textbook'
                        ? isKannada
                          ? 'ಮೂಲ ಪಠ್ಯಪುಸ್ತಕದ ಪ್ರಶ್ನೆ'
                          : 'Original Textbook Question'
                        : isKannada
                          ? 'ಹೆಚ್ಚುವರಿ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆ'
                          : 'Additional Practice Question'}
                    </span>
                    <span className="text-xs font-bold text-[#5B6B85]">
                      {isKannada ? q.categoryLabelKn || q.categoryLabel : q.categoryLabel}
                      {q.sourcePage ? ` · ${isKannada ? `ಪುಟ ${q.sourcePage}` : `Page ${q.sourcePage}`}` : ''}
                    </span>
                  </div>

                  {/* Status Label */}
                  <div className="flex items-center gap-2">
                    {justSaved && (
                      <span className="text-xs font-extrabold text-[#2E9E4A]">✓ Saved!</span>
                    )}
                    {saved && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                          saved.status === 'submitted_correct'
                            ? 'bg-[#E3F6E7] text-[#14532D]'
                            : saved.needsRevision || saved.status === 'submitted_needs_revision'
                              ? 'bg-[#FDE4DC] text-[#7A2410]'
                              : saved.status === 'submitted_self_review'
                                ? 'bg-[#EEF6FF] text-[#0B3C7D]'
                                : 'bg-[#FFF8E1] text-[#8A5A00]'
                        }`}
                      >
                        {saved.status === 'submitted_correct'
                          ? isKannada
                            ? 'ಸರಿ ಉತ್ತರ ✓'
                            : 'Completed ✓'
                          : saved.needsRevision || saved.status === 'submitted_needs_revision'
                            ? isKannada
                              ? 'ತಿದ್ದುಪಡಿ ಅಗತ್ಯ ↻'
                              : 'Needs Revision ↻'
                            : saved.status === 'submitted_self_review'
                              ? isKannada
                                ? 'ಸಲ್ಲಿಸಲಾಗಿದೆ · ಪರಿಶೀಲಿಸಿ'
                                : 'Submitted · Self-Review'
                              : isKannada
                                ? 'ಡ್ರಾಫ್ಟ್ ಉಳಿಸಲಾಗಿದೆ'
                                : 'Draft Saved'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Standalone Lesson Context Label */}
                {isStandalone && (
                  <p className="text-xs font-extrabold text-[#1B5FB0]">
                    {q.lessonTitleEn}
                    {q.lessonTitleKn && !isSameDisplayText(q.lessonTitleEn, q.lessonTitleKn)
                      ? ` · ${q.lessonTitleKn}`
                      : ''}
                  </p>
                )}

                {/* Diagram / Visual */}
                {(q.imageUrl || q.visualKey) && (
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-3">
                    {q.visualKey && <PictureBadge visualKey={q.visualKey} size="md" />}
                    {q.imageUrl && (
                      <SafeImage
                        src={q.imageUrl}
                        alt={q.categoryLabel}
                        className="max-h-44 rounded-xl object-contain"
                      />
                    )}
                  </div>
                )}

                {/* Question Prompt + Audio Listen */}
                <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                  <QuestionListenButton
                    text={`${primaryPrompt}${q.instructions ? ` ${q.instructions}` : ''}`}
                    textKn={q.promptKn}
                    preferKannada={qIsKn}
                    compact
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    {q.instructions && !isSameDisplayText(primaryPrompt, q.instructions) && (
                      <p className="text-xs font-bold text-[#5B6B85]">{q.instructions}</p>
                    )}
                    <p
                      className={`text-base font-extrabold leading-relaxed text-[#0B3C7D] sm:text-lg ${
                        isMostlyKannadaText(primaryPrompt) ? 'student-kn' : 'student-en'
                      }`}
                    >
                      {primaryPrompt}
                    </p>
                    {showAltKn && (
                      <p className="student-kn text-sm text-[#8A5A00]">{q.promptKn}</p>
                    )}
                  </div>
                </div>

                {/* Interactive Option Pills — INSTANT single-tap check on 1-mark MCQs! */}
                {q.options && q.options.length > 0 && isEditing && (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(shuffleMcqOptions(q.options, q.expectedAnswer, `qb-${q.id}`) || q.options).map(
                      (opt) => {
                      const picked = normalizeAnswer(currentVal) === normalizeAnswer(opt);
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isSaving}
                          onClick={() => {
                            setDraftAnswers((prev) => ({ ...prev, [q.id]: opt }));
                            if (q.marks === 1) {
                              void persistQuestionAction(q, 'submit', opt);
                            }
                          }}
                          className={`rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition sm:text-base ${
                            picked
                              ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                              : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#1D2B45] hover:border-[#0B3C7D] hover:bg-[#EEF6FF]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Oral Questions Special Joyful Speak-Aloud Card */}
                {isOralQ && isEditing ? (
                  <div className="space-y-3 rounded-2xl border-2 border-[#7BD389] bg-gradient-to-br from-[#F2FFF4] via-white to-[#FFFDF2] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#14532D]">
                          <Mic className="h-4 w-4 text-[#2E9E4A]" />
                          {isKannada
                            ? 'ಶಿಕ್ಷಕರು, ಸ್ನೇಹಿತರು ಅಥವಾ ಪೋಷಕರಿಗೆ ಗಟ್ಟಿಯಾಗಿ ಉತ್ತರ ಹೇಳಿ!'
                            : 'Say your answer out loud with a big smile!'}
                        </p>
                        {q.teacherTip && (
                          <p className="text-xs font-semibold text-[#2E7D32]">
                            {isKannada ? 'ಶಿಕ್ಷಕರ ಸಲಹೆ: ' : 'Parent/Teacher Tip: '}
                            {q.teacherTip}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void persistQuestionAction(q, 'oral_done')}
                        className="inline-flex items-center gap-2 rounded-2xl bg-[#2E9E4A] px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#24803b] disabled:opacity-50"
                      >
                        <Star className="h-4 w-4 fill-[#FFC93C] text-[#FFC93C]" />
                        <span>
                          {isKannada ? 'ನಾನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿದೆ! ⭐' : 'I Said It Out Loud! ⭐'}
                        </span>
                      </button>
                    </div>
                    <VoiceTypingButton
                      currentValue={currentVal}
                      onChange={(nextVal) =>
                        setDraftAnswers((prev) => ({ ...prev, [q.id]: nextVal }))
                      }
                      defaultLang={qIsKn ? 'kn-IN' : 'en-IN'}
                      isKannada={isKannada}
                      compact
                    />
                  </div>
                ) : isEditing && !(q.marks === 1 && q.options && q.options.length > 0) ? (
                  <div className="space-y-2.5">
                    <textarea
                      rows={activeRows}
                      value={currentVal}
                      onChange={(e) =>
                        setDraftAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder={
                        isKannada
                          ? `${q.marks} ಅಂಕದ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಧ್ವನಿ ಟೈಪಿಂಗ್ ಬಳಸಿ...`
                          : `Write your ${q.marks}-mark answer here or use voice typing below...`
                      }
                      className={`w-full rounded-2xl border-2 border-[#D9E6F5] bg-white px-4 py-3 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none ${
                        isKannada ? 'student-kn' : ''
                      }`}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <VoiceTypingButton
                        currentValue={currentVal}
                        onChange={(nextVal) =>
                          setDraftAnswers((prev) => ({ ...prev, [q.id]: nextVal }))
                        }
                        defaultLang={qIsKn ? 'kn-IN' : 'en-IN'}
                        isKannada={isKannada}
                        compact
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isSaving || !currentVal.trim()}
                          onClick={() => void persistQuestionAction(q, 'draft')}
                          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-50"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>{isKannada ? 'ಡ್ರಾಫ್ಟ್ ಉಳಿಸಿ' : 'Save Draft'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSaving || !currentVal.trim()}
                          onClick={() => void persistQuestionAction(q, 'submit')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-50"
                        >
                          <Send className="h-3.5 w-3.5 text-[#FFC93C]" />
                          <span>
                            {isSaving
                              ? isKannada
                                ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...'
                                : 'Submitting...'
                              : isKannada
                                ? 'ಉತ್ತರ ಸಲ್ಲಿಸಿ'
                                : 'Submit Answer'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : isEditing ? null : (
                  /* Submitted Read-Only Answer Card with Edit & Self-Review Controls */
                  <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F8FBFF] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        {isKannada ? 'ನಿಮ್ಮ ಉತ್ತರ:' : 'Your Submitted Answer:'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftAnswers((p) => ({
                            ...p,
                            [q.id]: saved?.studentAnswer || '',
                          }));
                          setEditingIds((p) => ({ ...p, [q.id]: true }));
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{isKannada ? 'ತಿದ್ದುಪಡಿ ಮಾಡಿ' : 'Edit Answer'}</span>
                      </button>
                    </div>
                    <p
                      className={`whitespace-pre-line text-sm font-bold text-[#1D2B45] ${
                        isMostlyKannadaText(saved?.studentAnswer || '') ? 'student-kn' : ''
                      }`}
                    >
                      {saved?.studentAnswer}
                    </p>

                    {saved?.status === 'submitted_self_review' && (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[#E6EFF9] pt-2.5">
                        <span className="text-xs font-bold text-[#5B6B85]">
                          {isKannada
                            ? 'ಕೆಳಗಿನ ಮಾದರಿ ಉತ್ತರ ನೋಡಿ ಪರಿಶೀಲಿಸಿ:'
                            : 'Check against model points below:'}
                        </span>
                        <button
                          type="button"
                          onClick={() => void persistQuestionAction(q, 'mark_correct')}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#2E9E4A] px-3 py-1 text-xs font-extrabold text-white hover:bg-[#24803b]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isKannada ? 'ಸರಿಯಾಗಿದೆ ✓' : 'Got It ✓'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void persistQuestionAction(q, 'mark_revision')}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#E4572E] bg-white px-3 py-1 text-xs font-extrabold text-[#7A2410] hover:bg-[#FDE4DC]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>{isKannada ? 'ಪುನರಾವರ್ತನೆಗೆ ಗುರುತಿಸಿ' : 'Flag for Revision'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Guidance Tip / Model Answer & Previous Attempts Toggles */}
                <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-[#E6EFF9] pt-2.5">
                  {(q.expectedAnswer || q.guidanceTip) && (
                    <button
                      type="button"
                      onClick={() => setOpenModelIds((p) => ({ ...p, [q.id]: !p[q.id] }))}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#8A5A00] hover:underline"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      <span>
                        {showModel
                          ? isKannada
                            ? 'ಮಾದರಿ ಉತ್ತರ / ಸುಳಿವು ಮುಚ್ಚಿ'
                            : 'Hide Reference Answer / Hint'
                          : isKannada
                            ? 'ಮಾದರಿ ಉತ್ತರ / ಸುಳಿವು ನೋಡಿ'
                            : 'Show Reference Answer / Hint'}
                      </span>
                    </button>
                  )}

                  {saved?.previousAnswers && saved.previousAnswers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setOpenHistoryIds((p) => ({ ...p, [q.id]: !p[q.id] }))}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1B5FB0] hover:underline"
                    >
                      <History className="h-3.5 w-3.5" />
                      <span>
                        {isKannada
                          ? `ಹಿಂದಿನ ಪ್ರಯತ್ನಗಳು (${saved.previousAnswers.length})`
                          : `Previous Attempts (${saved.previousAnswers.length})`}
                      </span>
                      {showHistory ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {showModel && (q.expectedAnswer || q.guidanceTip) && (
                  <div className="space-y-1.5 rounded-2xl border border-[#FFC93C] bg-[#FFFBEB] p-3.5 text-xs font-bold text-[#1D2B45]">
                    {saved?.firstAttemptCorrect === false && (
                      <p className="rounded-lg bg-[#FDE4DC] px-2.5 py-1 text-[11px] font-extrabold text-[#7A2410]">
                        {isKannada
                          ? 'ಮೊದಲ ಪ್ರಯತ್ನ ತಪ್ಪಾಗಿದ್ದರಿಂದ ಒಟ್ಟು ಶೇಕಡಾವಾರು ಅಂಕಕ್ಕೆ 0 ಅಂಕ (ಕೆಳಗಿನ ಉತ್ತರ ಮತ್ತು ಸುಳಿವು ನೋಡಿ ಅಭ್ಯಾಸಕ್ಕಾಗಿ ತಿದ್ದುಪಡಿ ಮಾಡಿ).'
                          : '1st attempt was incorrect (0 marks in Total % — use the answer and hint below to revise).'}
                      </p>
                    )}
                    {q.expectedAnswer && (
                      <p className={isMostlyKannadaText(q.expectedAnswer) ? 'student-kn' : ''}>
                        <span className="font-extrabold text-[#8A5A00]">
                          {isKannada ? 'ಉಲ್ಲೇಖ ಉತ್ತರ: ' : 'Reference Answer: '}
                        </span>
                        {q.expectedAnswer}
                      </p>
                    )}
                    {q.guidanceTip && !isSameDisplayText(q.expectedAnswer || '', q.guidanceTip) && (
                      <p className="mt-1 text-[#5B6B85]">
                        <span className="font-extrabold">
                          {isKannada ? 'ಸುಳಿವು: ' : 'Tip: '}
                        </span>
                        {q.guidanceTip}
                      </p>
                    )}
                  </div>
                )}

                {showHistory && saved?.previousAnswers && saved.previousAnswers.length > 0 && (
                  <div className="space-y-1.5 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3 text-xs">
                    <p className="font-extrabold text-[#0B3C7D]">
                      {isKannada ? 'ಹಿಂದಿನ ಉತ್ತರಗಳು:' : 'Earlier Submitted Attempts:'}
                    </p>
                    {saved.previousAnswers.map((prevText, pIdx) => (
                      <p key={pIdx} className="rounded-lg bg-white px-2.5 py-1.5 font-semibold text-[#5B6B85]">
                        #{pIdx + 1}: {prevText}
                      </p>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Sequential Next Navigation inside Lesson Hub: 1. Question Bank -> Next Stage */}
      {(onContinueNextStage || onContinueToLba) && (() => {
        const handleNext = onContinueNextStage || onContinueToLba;
        const canContinue = onContinueNextStage
          ? nextStageUnlocked ?? true
          : lbaUnlocked;
        const btnLabel =
          nextStageLabel ||
          (isKannada ? '2. ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ' : 'Continue to 2. LBA Practice');

        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
            <div className="text-xs font-bold text-[#5B6B85]">
              {canContinue ? (
                <span>
                  {isKannada
                    ? 'ಪ್ರಶ್ನೆ ಕೋಶ ಅಭ್ಯಾಸದ ನಂತರ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಮುಂದುವರಿಯಿರಿ.'
                    : 'Ready for the next step in your learning path.'}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-[#8A5A00]" />
                  {isKannada
                    ? 'ಮುಂದಿನ ಹಂತವನ್ನು ತೆರೆಯಲು ಹಿಂದಿನ ಪಾಠದ ಹಂತಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.'
                    : 'Complete earlier lesson activities (scenes, vocabulary, exercises & games) to unlock the next stage.'}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#ffd562] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{btnLabel}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        );
      })()}
    </div>
  );
}
