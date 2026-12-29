import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  FileDown,
  FileText,
  FolderOpen,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SchoolDocumentHeader } from '../../components/common/SchoolDocumentHeader';
import {
  ALL_LO_CATEGORIES,
  CLASS_1_ENGLISH_LESSONS,
  CLASS_1_ENGLISH_PDF_ID,
  CLASS_1_ENGLISH_UNITS,
  getStructuredClass1EnglishIndex,
  type LearningOutcomeCategory,
} from '../../data/class1EnglishIndex';
import {
  calculateLoPerformanceAnalysis,
  formatGroupMarksFormula,
  generateClass1EnglishPaper,
  generateThreeIndependent20MarkPapers,
  recalculateAndValidatePaper,
  splitGroupsForTwoPages,
  WORKSHEET_MODES,
  type GeneratedEnglishPaper,
  type GeneratedQuestionGroup,
  type GeneratedSubQuestion,
  type PaperKind,
  type WorksheetMode,
} from '../../utils/class1EnglishPaperEngine';
import {
  downloadAnswerKeyPdf,
  downloadAnswerKeyWord,
  downloadBlueprintPdf,
  downloadLoAnalysisPdf,
  downloadStudentPaperPdf,
  downloadStudentPaperWord,
  type ExamPageLayout,
} from '../../utils/class1EnglishExport';
import type { ImageFocusCrop } from '../../utils/tieredUnitTestBuilder';
import {
  deleteSavedClass1EnglishPaper,
  listSavedClass1EnglishPapers,
  loadLessonPacingOverrides,
  saveGeneratedPaperToBank,
  saveLessonPacingOverrides,
  type LessonPacingOverride,
  type SavedPaperRecord,
} from '../../services/generatedPapersService';

type WorkspaceTab =
  | 'preview'
  | 'edit'
  | 'answer_key'
  | 'blueprint'
  | 'lo_analysis'
  | 'saved_bank';

const PAPER_KIND_OPTIONS: Array<{ value: PaperKind; label: string; marksHint: string }> = [
  { value: 'worksheet', label: 'Worksheet', marksHint: 'Lesson-wise practice' },
  { value: 'paper_20_easy', label: '20 Marks – Easy', marksHint: 'Paper 1 · Recall & ID' },
  { value: 'paper_20_medium', label: '20 Marks – Medium', marksHint: 'Paper 2 · Application' },
  { value: 'paper_20_difficult', label: '20 Marks – Difficult', marksHint: 'Paper 3 · Comprehension' },
  { value: 'unit_test_30', label: '30 Marks Unit Test', marksHint: 'Complete unit test' },
];

function ZoomedPreviewImage({
  url,
  focus,
  alt,
  className = 'w-28 h-[84px]',
}: {
  url: string;
  focus?: ImageFocusCrop;
  alt: string;
  className?: string;
}) {
  if (!focus || focus.zoom <= 1.05) {
    return (
      <img
        src={url}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`${className} object-cover rounded border border-slate-300 shrink-0`}
      />
    );
  }
  const zoom = Math.min(4.6, Math.max(1.2, focus.zoom));
  const leftPct = Math.min(0, Math.max((1 - zoom) * 100, 50 - focus.x * zoom));
  const topPct = Math.min(0, Math.max((1 - zoom) * 100, 50 - focus.y * zoom));
  const ringLeftPct = Math.min(86, Math.max(14, leftPct + focus.x * zoom));
  const ringTopPct = Math.min(80, Math.max(20, topPct + focus.y * zoom));

  return (
    <div
      className={`${className} relative overflow-hidden rounded border border-slate-300 bg-slate-100 shrink-0`}
    >
      <img
        src={url}
        alt={alt}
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
          style={{
            position: 'absolute',
            left: `${ringLeftPct}%`,
            top: `${ringTopPct}%`,
            width: '40px',
            height: '40px',
            transform: 'translate(-50%, -50%)',
            borderRadius: '9999px',
            border: '3px solid #E11D48',
            boxShadow: '0 0 0 2px rgba(255,255,255,0.92)',
            background: 'rgba(253,224,71,0.14)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}

export function Class1EnglishPaperGeneratorPage({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const { firebaseUser, profile } = useAuth();
  const { showToast } = useToast();

  const [pacing, setPacing] = useState<Record<string, LessonPacingOverride>>(() =>
    loadLessonPacingOverrides()
  );
  const [selectedLessonKeys, setSelectedLessonKeys] = useState<string[]>([
    CLASS_1_ENGLISH_LESSONS[0].lessonKey,
  ]);
  const [cutoffDate, setCutoffDate] = useState<string>('2026-09-30');
  const [paperDate, setPaperDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [paperKind, setPaperKind] = useState<PaperKind>('unit_test_30');
  const [worksheetMode, setWorksheetMode] = useState<WorksheetMode>('Mixed Practice');
  const [useAlphaSubLabels, setUseAlphaSubLabels] = useState(false);
  const [pageLayout, setPageLayout] = useState<ExamPageLayout>('2page');

  const [paper, setPaper] = useState<GeneratedEnglishPaper>(() => {
    const built = generateClass1EnglishPaper({
      paperKind: 'unit_test_30',
      selectedLessonKeys: [CLASS_1_ENGLISH_LESSONS[0].lessonKey],
      paperDate: new Date().toISOString().slice(0, 10),
      useAlphaSubLabels: false,
    });
    return {
      ...built,
      schoolName: profile?.schoolName?.trim() || built.schoolName,
      schoolAddress: profile?.schoolAddress?.trim() || built.schoolAddress,
    };
  });

  useEffect(() => {
    const nextName = profile?.schoolName?.trim();
    const nextAddr = profile?.schoolAddress?.trim();
    if (!nextName && !nextAddr) return;
    setPaper((prev) => ({
      ...prev,
      schoolName: nextName || prev.schoolName,
      schoolAddress: nextAddr || prev.schoolAddress,
    }));
  }, [profile?.schoolName, profile?.schoolAddress]);
  const [threePaperBundle, setThreePaperBundle] = useState<{
    easy: GeneratedEnglishPaper;
    medium: GeneratedEnglishPaper;
    difficult: GeneratedEnglishPaper;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('preview');
  const [scoredMarks, setScoredMarks] = useState<Record<string, number>>({});
  const [showIndexDrawer, setShowIndexDrawer] = useState(false);

  const [savedPapers, setSavedPapers] = useState<SavedPaperRecord[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSaved = async () => {
    setLoadingSaved(true);
    try {
      const list = await listSavedClass1EnglishPapers();
      setSavedPapers(list);
    } catch {
      setSavedPapers([]);
    } finally {
      setLoadingSaved(false);
    }
  };

  useEffect(() => {
    void loadSaved();
  }, []);

  const getLessonPacing = (lessonKey: string): LessonPacingOverride => {
    if (pacing[lessonKey]) return pacing[lessonKey];
    const meta = CLASS_1_ENGLISH_LESSONS.find((l) => l.lessonKey === lessonKey);
    return {
      completed: Boolean(meta?.defaultCompleted),
      date: meta?.defaultTargetDate || '2026-12-01',
    };
  };

  const toggleLessonCompleted = (lessonKey: string) => {
    const cur = getLessonPacing(lessonKey);
    const next = { ...pacing, [lessonKey]: { ...cur, completed: !cur.completed } };
    setPacing(next);
    saveLessonPacingOverrides(next);
  };

  const toggleLesson = (lessonKey: string) => {
    setSelectedLessonKeys((prev) => {
      if (prev.includes(lessonKey)) {
        return prev.length > 1 ? prev.filter((k) => k !== lessonKey) : prev;
      }
      return [...prev, lessonKey];
    });
  };

  const toggleUnit = (unitNumber: number) => {
    const unitLessonKeys = CLASS_1_ENGLISH_LESSONS.filter(
      (l) => l.unitNumber === unitNumber
    ).map((l) => l.lessonKey);
    const allSelected = unitLessonKeys.every((k) => selectedLessonKeys.includes(k));
    if (allSelected) {
      const remaining = selectedLessonKeys.filter((k) => !unitLessonKeys.includes(k));
      setSelectedLessonKeys(remaining.length ? remaining : [unitLessonKeys[0]]);
    } else {
      setSelectedLessonKeys(Array.from(new Set([...selectedLessonKeys, ...unitLessonKeys])));
    }
  };

  const handleSelectAll = () => {
    setSelectedLessonKeys(CLASS_1_ENGLISH_LESSONS.map((l) => l.lessonKey));
  };

  const handleSelectCompletedOnly = () => {
    const completed = CLASS_1_ENGLISH_LESSONS.filter(
      (l) => getLessonPacing(l.lessonKey).completed
    ).map((l) => l.lessonKey);
    if (completed.length === 0) {
      showToast('Mark at least one lesson as completed first.', 'info');
      return;
    }
    setSelectedLessonKeys(completed);
    showToast(`Selected ${completed.length} completed lesson(s).`, 'success');
  };

  const handleSelectUpToDate = () => {
    const matched = CLASS_1_ENGLISH_LESSONS.filter(
      (l) => getLessonPacing(l.lessonKey).date <= cutoffDate
    ).map((l) => l.lessonKey);
    if (matched.length === 0) {
      showToast('No lessons scheduled on or before that date.', 'info');
      return;
    }
    setSelectedLessonKeys(matched);
    showToast(`Selected ${matched.length} lesson(s) up to ${cutoffDate}.`, 'success');
  };

  const handleGenerate = () => {
    const raw = generateClass1EnglishPaper({
      paperKind,
      worksheetMode,
      selectedLessonKeys,
      paperDate,
      useAlphaSubLabels,
      seedSuffix: Date.now().toString(36),
    });
    const next: GeneratedEnglishPaper = {
      ...raw,
      schoolName: profile?.schoolName?.trim() || raw.schoolName,
      schoolAddress: profile?.schoolAddress?.trim() || raw.schoolAddress,
    };
    setPaper(next);
    setThreePaperBundle(null);
    setScoredMarks({});
    setActiveTab('preview');
    showToast(
      `${next.title} generated (${next.totalMarks} marks, ${next.validation.totalQuestions} questions).`,
      'success'
    );
  };

  const handleGenerateAllThree = () => {
    const applyBrand = (p: GeneratedEnglishPaper): GeneratedEnglishPaper => ({
      ...p,
      schoolName: profile?.schoolName?.trim() || p.schoolName,
      schoolAddress: profile?.schoolAddress?.trim() || p.schoolAddress,
    });
    const rawBundle = generateThreeIndependent20MarkPapers({
      selectedLessonKeys,
      paperDate,
      useAlphaSubLabels,
      seedSuffix: Date.now().toString(36),
    });
    const bundle = {
      easy: applyBrand(rawBundle.easy),
      medium: applyBrand(rawBundle.medium),
      difficult: applyBrand(rawBundle.difficult),
    };
    setThreePaperBundle(bundle);
    setPaper(bundle.easy);
    setPaperKind('paper_20_easy');
    setScoredMarks({});
    setActiveTab('preview');
    showToast(
      'Generated 3 independent 20-mark papers (Easy, Medium, Difficult).',
      'success'
    );
  };

  const updateQuestionField = (
    groupIdx: number,
    itemIdx: number,
    patch: Partial<GeneratedSubQuestion>
  ) => {
    const clonedGroups = paper.groups.map((g, gi) =>
      gi === groupIdx
        ? {
            ...g,
            items: g.items.map((it, ii) => (ii === itemIdx ? { ...it, ...patch } : it)),
          }
        : g
    );
    setPaper(recalculateAndValidatePaper({ ...paper, groups: clonedGroups }));
  };

  const updateGroupInstruction = (groupIdx: number, instruction: string) => {
    const clonedGroups = paper.groups.map((g, gi) =>
      gi === groupIdx ? { ...g, instruction } : g
    );
    setPaper(recalculateAndValidatePaper({ ...paper, groups: clonedGroups }));
  };

  const moveQuestion = (groupIdx: number, itemIdx: number, dir: -1 | 1) => {
    const g = paper.groups[groupIdx];
    const targetIdx = itemIdx + dir;
    if (!g || targetIdx < 0 || targetIdx >= g.items.length) return;
    const nextItems = [...g.items];
    [nextItems[itemIdx], nextItems[targetIdx]] = [nextItems[targetIdx], nextItems[itemIdx]];
    const clonedGroups = paper.groups.map((grp, gi) =>
      gi === groupIdx ? { ...grp, items: nextItems } : grp
    );
    setPaper(recalculateAndValidatePaper({ ...paper, groups: clonedGroups }));
  };

  const deleteQuestion = (groupIdx: number, itemIdx: number) => {
    const clonedGroups = paper.groups
      .map((g, gi) =>
        gi === groupIdx ? { ...g, items: g.items.filter((_, ii) => ii !== itemIdx) } : g
      )
      .filter((g) => g.items.length > 0);
    setPaper(recalculateAndValidatePaper({ ...paper, groups: clonedGroups }));
  };

  const addQuestionToGroup = (groupIdx: number) => {
    const firstLesson =
      CLASS_1_ENGLISH_LESSONS.find((l) => l.lessonKey === selectedLessonKeys[0]) ||
      CLASS_1_ENGLISH_LESSONS[0];
    const newQ: GeneratedSubQuestion = {
      id: `custom-${Date.now().toString(36)}`,
      questionNumber: 1,
      qNoGroupIndex: groupIdx,
      questionType: 'short_answer',
      typeLabel: 'Short Answer',
      prompt: 'Write one simple sentence from this lesson.',
      correctAnswer: 'Sample answer based on the lesson.',
      sampleAnswer: 'Sample answer based on the lesson.',
      marks: 1,
      learningOutcome: 'Writing',
      lessonKey: firstLesson.lessonKey,
      lessonTitle: firstLesson.titleEn,
      unitTitle: firstLesson.unitTitle,
      sourcePage: firstLesson.sourcePages[0] || 1,
      difficulty: 'Medium',
      linesForAnswer: 1,
      dedupeKey: `custom-${Date.now()}`,
    };
    const clonedGroups = paper.groups.map((g, gi) =>
      gi === groupIdx ? { ...g, items: [...g.items, newQ] } : g
    );
    setPaper(recalculateAndValidatePaper({ ...paper, groups: clonedGroups }));
  };

  const handleSaveToBank = async () => {
    setSaving(true);
    try {
      const saved = await saveGeneratedPaperToBank(paper, firebaseUser?.uid || null);
      await loadSaved();
      showToast(
        saved.storageSource === 'firestore'
          ? 'Saved paper to Question Bank (Cloud Firestore).'
          : 'Saved paper locally in Question Bank.',
        'success'
      );
    } catch {
      showToast('Could not save paper. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteSavedClass1EnglishPaper(id);
      setSavedPapers((prev) => prev.filter((p) => p.id !== id));
      showToast('Removed paper from Question Bank.', 'info');
    } catch {
      showToast('Could not delete saved paper.', 'error');
    }
  };

  const indexRows = useMemo(
    () => getStructuredClass1EnglishIndex(selectedLessonKeys),
    [selectedLessonKeys]
  );

  const loAnalysis = useMemo(
    () => calculateLoPerformanceAnalysis(paper, scoredMarks),
    [paper, scoredMarks]
  );

  const overlapStats = useMemo(() => {
    if (!threePaperBundle) return null;
    const setE = new Set(threePaperBundle.easy.groups.flatMap((g) => g.items.map((i) => i.dedupeKey)));
    const setM = new Set(threePaperBundle.medium.groups.flatMap((g) => g.items.map((i) => i.dedupeKey)));
    const setD = new Set(threePaperBundle.difficult.groups.flatMap((g) => g.items.map((i) => i.dedupeKey)));
    const emOverlap = Array.from(setE).filter((k) => setM.has(k)).length;
    const edOverlap = Array.from(setE).filter((k) => setD.has(k)).length;
    const mdOverlap = Array.from(setM).filter((k) => setD.has(k)).length;
    return {
      uniqueEasy: setE.size,
      uniqueMedium: setM.size,
      uniqueDifficult: setD.size,
      totalOverlap: emOverlap + edOverlap + mdOverlap,
    };
  }, [threePaperBundle]);

  return (
    <div className="space-y-6">
      {/* Page Header — compact toolbar when embedded inside Question Paper hub */}
      {embedded ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="text-xs font-semibold text-slate-600">
            <span className="font-bold text-[#0B1F3A]">Class 1 · English</span>
            <span className="mx-1.5 text-slate-300">|</span>
            <span>Mridang Part 1 — Worksheets, 20-Mark Papers &amp; 30-Mark Unit Tests</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowIndexDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showIndexDrawer ? 'Hide Textbook Index' : 'Textbook Index'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveToBank}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving…' : 'Save to Bank'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Class 1 <span aria-hidden="true">·</span> English <span aria-hidden="true">·</span> Academic Year 2026–27 <span aria-hidden="true">·</span> Source: Mridang Part 1
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              Class 1 English Paper &amp; Worksheet Generator
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">
              Build lesson-wise worksheets, three independent 20-mark papers, and 30-mark unit tests from the uploaded textbook using Q.NO Roman headings and continuous numbering.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowIndexDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showIndexDrawer ? 'Hide Textbook Index' : 'Textbook Index'}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveToBank}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving…' : 'Save to Bank'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Structured Textbook Index */}
      {showIndexDrawer && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0B1F3A]">
                Structured Textbook Index ({indexRows.length} entries)
              </h2>
              <p className="text-xs text-slate-500">
                PDF ID: <span className="font-mono">{CLASS_1_ENGLISH_PDF_ID}</span>
              </p>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-3 font-semibold">Unit</th>
                  <th className="py-2 px-3 font-semibold">Lesson</th>
                  <th className="py-2 px-3 font-semibold">Page</th>
                  <th className="py-2 px-3 font-semibold">Content Type</th>
                  <th className="py-2 px-3 font-semibold">Learning Outcome</th>
                  <th className="py-2 px-3 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {indexRows.slice(0, 80).map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-1.5 px-3 whitespace-nowrap text-slate-700">U{row.unitNumber}</td>
                    <td className="py-1.5 px-3 font-medium text-slate-900 whitespace-nowrap">{row.lessonName}</td>
                    <td className="py-1.5 px-3 font-mono tabular-nums text-slate-600">p.{row.pageNumber}</td>
                    <td className="py-1.5 px-3 text-slate-700 whitespace-nowrap">{row.contentType}</td>
                    <td className="py-1.5 px-3 text-slate-700 whitespace-nowrap">{row.learningOutcome}</td>
                    <td className="py-1.5 px-3 text-slate-500 truncate max-w-xs">{row.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Main 2-Zone Teacher Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT CONTROL DECK */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          {/* Fixed Class & Subject (shown only in standalone mode) */}
          {!embedded && (
            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Class (Fixed)
                </label>
                <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-[#0B1F3A]">
                  Class 1
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Subject (Fixed)
                </label>
                <div className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm font-semibold text-[#0B1F3A]">
                  English
                </div>
              </div>
            </div>
          )}

          {/* Paper Type */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#0B1F3A]">Question Paper Type</p>
            <div className="space-y-1.5">
              {PAPER_KIND_OPTIONS.map((opt) => {
                const active = paperKind === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPaperKind(opt.value)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 text-[#0B1F3A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-semibold">{opt.label}</span>
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">{opt.marksHint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Worksheet Difficulty Selector (only when Worksheet selected) */}
          {paperKind === 'worksheet' && (
            <div className="space-y-2">
              <label
                htmlFor="ws-mode-select"
                className="block text-xs font-bold text-[#0B1F3A]"
              >
                Worksheet Mode / Difficulty
              </label>
              <select
                id="ws-mode-select"
                value={worksheetMode}
                onChange={(e) => setWorksheetMode(e.target.value as WorksheetMode)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {WORKSHEET_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Unit Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#0B1F3A]">Unit Selection</p>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {selectedLessonKeys.length} / {CLASS_1_ENGLISH_LESSONS.length} lessons
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CLASS_1_ENGLISH_UNITS.map((unit) => {
                const keys = CLASS_1_ENGLISH_LESSONS.filter(
                  (l) => l.unitNumber === unit.unitNumber
                ).map((l) => l.lessonKey);
                const selectedCount = keys.filter((k) => selectedLessonKeys.includes(k)).length;
                const allSel = selectedCount === keys.length;
                return (
                  <button
                    key={unit.unitId}
                    type="button"
                    onClick={() => toggleUnit(unit.unitNumber)}
                    className={`px-2.5 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                      allSel
                        ? 'border-blue-600 bg-blue-50 text-[#0B1F3A] font-semibold'
                        : selectedCount > 0
                          ? 'border-blue-300 bg-white text-slate-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <p className="truncate">Unit {unit.unitNumber}</p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {unit.unitTitle.replace(/^Unit \d+:\s*/, '')}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Selection Helpers */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleSelectAll}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Select All Lessons
              </button>
              <button
                type="button"
                onClick={handleSelectCompletedOnly}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Completed Only
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={cutoffDate}
                onChange={(e) => setCutoffDate(e.target.value)}
                aria-label="Select lessons up to date"
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs text-slate-800"
              />
              <button
                type="button"
                onClick={handleSelectUpToDate}
                className="px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-[11px] font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Up to Date
              </button>
            </div>
          </div>

          {/* Lesson Checklist */}
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {CLASS_1_ENGLISH_LESSONS.map((lesson) => {
              const checked = selectedLessonKeys.includes(lesson.lessonKey);
              const meta = getLessonPacing(lesson.lessonKey);
              return (
                <div
                  key={lesson.lessonKey}
                  className={`flex items-start gap-2.5 p-2 rounded-lg border transition-colors ${
                    checked ? 'border-blue-200 bg-blue-50/40' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    id={`sel-${lesson.lessonKey}`}
                    checked={checked}
                    onChange={() => toggleLesson(lesson.lessonKey)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor={`sel-${lesson.lessonKey}`}
                      className="block text-xs font-semibold text-slate-900 truncate cursor-pointer"
                    >
                      {lesson.titleEn}
                    </label>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      U{lesson.unitNumber} · {lesson.pageRangeLabel} · {meta.date}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLessonCompleted(lesson.lessonKey)}
                    title={meta.completed ? 'Marked Completed (click to unmark)' : 'Mark Completed'}
                    className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap cursor-pointer ${
                      meta.completed
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-500'
                    }`}
                  >
                    {meta.completed ? 'Done' : 'Pending'}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Paper Date & Optional Alpha Sub-labels */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div>
              <label htmlFor="paper-date-input" className="block text-[11px] font-semibold text-slate-600 mb-1">
                Question Paper Date
              </label>
              <input
                id="paper-date-input"
                type="date"
                value={paperDate}
                onChange={(e) => setPaperDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-800"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={useAlphaSubLabels}
                onChange={(e) => setUseAlphaSubLabels(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
              />
              <span>Also display a), b), c) beside continuous Arabic numbers (off by default)</span>
            </label>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={handleGenerate}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Selected Paper</span>
            </button>
            <button
              type="button"
              onClick={handleGenerateAllThree}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Generate 3 Independent 20-Mark Papers</span>
            </button>
          </div>
        </aside>

        {/* RIGHT WORKSPACE */}
        <section className="xl:col-span-8 space-y-4 min-w-0">
          {/* Paper Switcher when 3 Independent Papers were generated */}
          {threePaperBundle && (
            <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { key: 'easy', label: 'Paper 1 · Easy (20m)', obj: threePaperBundle.easy },
                    { key: 'medium', label: 'Paper 2 · Medium (20m)', obj: threePaperBundle.medium },
                    { key: 'difficult', label: 'Paper 3 · Difficult (20m)', obj: threePaperBundle.difficult },
                  ] as const
                ).map((item) => {
                  const isActive = paper.id === item.obj.id;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setPaper(item.obj);
                        setPaperKind(item.obj.paperKind);
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#0B1F3A] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              {overlapStats && (
                <p className="text-[11px] text-slate-600 tabular-nums">
                  Unique Qs: {overlapStats.uniqueEasy} / {overlapStats.uniqueMedium} / {overlapStats.uniqueDifficult} · Cross-paper overlap: {overlapStats.totalOverlap}
                </p>
              )}
            </div>
          )}

          {/* Segmented Tabs + Quick Validation Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'preview', label: 'Paper Preview' },
                  { id: 'edit', label: 'Edit Questions & Marks' },
                  { id: 'answer_key', label: 'Answer Key' },
                  { id: 'blueprint', label: 'Blueprint & Validation' },
                  { id: 'lo_analysis', label: 'LO Analysis' },
                  { id: 'saved_bank', label: `Saved Bank (${savedPapers.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-xs font-semibold tabular-nums flex items-center gap-1.5">
              {paper.validation.allPassed ? (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  10/10 Checks Passed · {paper.totalMarks} Marks
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <AlertTriangle className="w-4 h-4" />
                  {paper.totalMarks} / {paper.validation.targetMarks} Marks — Review Validation
                </span>
              )}
            </div>
          </div>

          {/* 6 Separate Download Buttons + A4 Page Count Selector */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-slate-500">
                Download &amp; Print Exports (Official A4 School Exam Format)
              </p>
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPageLayout('2page')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    pageLayout === '2page'
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2 Pages (Official A4)
                </button>
                <button
                  type="button"
                  onClick={() => setPageLayout('1page')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    pageLayout === '1page'
                      ? 'bg-[#0B1F3A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1 Page (Compact A4)
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              <button
                type="button"
                onClick={() => void downloadStudentPaperPdf(paper, pageLayout)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>Paper PDF ({pageLayout === '1page' ? '1P' : '2P'})</span>
              </button>
              <button
                type="button"
                onClick={() => void downloadStudentPaperWord(paper, pageLayout)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Paper Word ({pageLayout === '1page' ? '1P' : '2P'})</span>
              </button>
              <button
                type="button"
                onClick={() => downloadAnswerKeyPdf(paper)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5 shrink-0" />
                <span>Key PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadAnswerKeyWord(paper)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Key Word</span>
              </button>
              <button
                type="button"
                onClick={() => downloadBlueprintPdf(paper)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                <span>Blueprint PDF</span>
              </button>
              <button
                type="button"
                onClick={() => downloadLoAnalysisPdf(paper, scoredMarks)}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>LO Analysis PDF</span>
              </button>
            </div>
          </div>

          {/* TAB 1: OFFICIAL A4 PAPER PREVIEW (1-PAGE OR 2-PAGE) */}
          {activeTab === 'preview' && (() => {
            const isOnePage = pageLayout === '1page';
            const split = isOnePage
              ? { page1: paper.groups, page2: [] as GeneratedQuestionGroup[] }
              : splitGroupsForTwoPages(paper.groups);
            const hasPage2 = split.page2.length > 0;

            const renderPreviewGroup = (group: GeneratedQuestionGroup) => {
              const formula = formatGroupMarksFormula(group);
              const canTwoCol =
                isOnePage &&
                group.items.length >= 3 &&
                group.items.every(
                  (it) =>
                    !it.imageUrl &&
                    !it.passageText &&
                    it.questionType !== 'match_pairs' &&
                    (it.questionType === 'true_false' ||
                      it.questionType === 'missing_letters' ||
                      it.questionType === 'unscramble' ||
                      it.questionType === 'opposites' ||
                      it.questionType === 'word_meaning')
                );

              return (
                <div key={group.heading} className={isOnePage ? 'space-y-1' : 'space-y-2'}>
                  <div
                    className={`flex items-baseline justify-between gap-3 border-t border-b border-slate-800 bg-slate-100 font-sans ${
                      isOnePage ? 'px-2 py-0.5' : 'px-2.5 py-1'
                    }`}
                  >
                    <h3
                      className={`font-bold text-slate-900 ${
                        isOnePage ? 'text-[11px]' : 'text-[12.5px]'
                      }`}
                    >
                      {group.heading}. {group.instruction}
                    </h3>
                    <span
                      className={`font-bold text-slate-900 tabular-nums whitespace-nowrap ${
                        isOnePage ? 'text-[10.5px]' : 'text-xs'
                      }`}
                    >
                      {formula}
                    </span>
                  </div>

                  <div
                    className={
                      canTwoCol
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 px-0.5'
                        : isOnePage
                          ? 'space-y-1 px-0.5'
                          : 'space-y-2 px-0.5'
                    }
                  >
                    {group.items.map((q, idxInGroup) => {
                      const subLabel = paper.useAlphaSubLabels
                        ? `${q.questionNumber}. (${String.fromCharCode(97 + idxInGroup)})`
                        : `${q.questionNumber}.`;

                      if (q.questionType === 'match_pairs' && q.matchPairs?.length) {
                        const shuffledRight = [...q.matchPairs]
                          .map((p, pi) => ({ right: p.right, key: (pi * 3 + 1) % q.matchPairs!.length }))
                          .sort((a, b) => a.key - b.key);
                        return (
                          <div key={q.id} className="space-y-1">
                            <div className="flex items-start justify-between gap-3">
                              <p className={isOnePage ? 'text-[11px] leading-tight' : 'text-[12.5px] leading-snug'}>
                                <strong>{subLabel}</strong> {q.prompt}
                              </p>
                              <span
                                className={`font-sans font-bold tabular-nums whitespace-nowrap ${
                                  isOnePage ? 'text-[10px]' : 'text-[11px]'
                                }`}
                              >
                                [{q.marks}]
                              </span>
                            </div>
                            <div className="overflow-x-auto">
                              <table
                                className={`w-full font-sans border-collapse ${
                                  isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                                }`}
                              >
                                <thead>
                                  <tr className="bg-slate-100">
                                    <th className="border border-slate-500 px-2 py-0.5 text-left">Column A</th>
                                    <th className="border border-slate-500 px-1.5 py-0.5 text-center w-14">Ans</th>
                                    <th className="border border-slate-500 px-2 py-0.5 text-left">Column B</th>
                                    <th className="border border-slate-500 px-1.5 py-0.5 text-center w-10">M</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {q.matchPairs.map((p, pi) => (
                                    <tr key={`${q.id}-m-${pi}`}>
                                      <td className="border border-slate-500 px-2 py-1">
                                        <div className="flex items-center gap-2">
                                          {p.imageUrl && (
                                            <ZoomedPreviewImage
                                              url={p.imageUrl}
                                              focus={p.imageFocus}
                                              alt={p.left}
                                              className={isOnePage ? 'w-9 h-7' : 'w-12 h-9'}
                                            />
                                          )}
                                          <span><strong>{pi + 1}.</strong> {p.left}</span>
                                        </div>
                                      </td>
                                      <td className="border border-slate-500 px-1.5 py-1 text-center">( &nbsp; )</td>
                                      <td className="border border-slate-500 px-2 py-1">
                                        <strong>{String.fromCharCode(97 + pi)})</strong> {shuffledRight[pi].right}
                                      </td>
                                      <td className="border border-slate-500 px-1.5 py-1 text-center tabular-nums">1</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={q.id} className="flex items-start gap-2.5">
                          {q.imageUrl && (
                            <ZoomedPreviewImage
                              url={q.imageUrl}
                              focus={q.imageFocus}
                              alt={q.imageCaption || 'Lesson picture'}
                              className={isOnePage ? 'w-16 h-12 shrink-0' : 'w-24 h-[68px] shrink-0'}
                            />
                          )}
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-start justify-between gap-3">
                              <p className={isOnePage ? 'text-[11px] leading-tight' : 'text-[12.5px] leading-snug'}>
                                <strong>{subLabel}</strong> {q.prompt}
                              </p>
                              <span
                                className={`font-sans font-bold tabular-nums whitespace-nowrap ${
                                  isOnePage ? 'text-[10px]' : 'text-[11px]'
                                }`}
                              >
                                [{q.marks}]
                              </span>
                            </div>

                            {q.passageText && (
                              <div
                                className={`border border-slate-400 bg-slate-50 px-2.5 py-1 italic text-slate-800 ${
                                  isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                                }`}
                              >
                                {q.passageText}
                              </div>
                            )}

                            {q.wordBank && q.wordBank.length > 0 && (
                              <div
                                className={`border border-dashed border-slate-400 px-2 py-0.5 font-sans text-slate-700 ${
                                  isOnePage ? 'text-[9.5px]' : 'text-[10.5px]'
                                }`}
                              >
                                <strong>Word Bank:</strong> {q.wordBank.join('  |  ')}
                              </div>
                            )}

                            {q.questionType === 'drawing' ? (
                              <div
                                className={`ml-3 mt-1 rounded border-2 border-dashed border-slate-500 bg-white flex items-center justify-center font-sans text-slate-400 ${
                                  isOnePage ? 'h-14 text-[10px]' : 'h-28 text-xs'
                                }`}
                              >
                                Draw &amp; colour neatly in this box
                              </div>
                            ) : q.options && q.options.length > 0 ? (
                              <div
                                className={`flex flex-wrap gap-x-4 gap-y-0.5 pl-3 font-sans ${
                                  isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                                }`}
                              >
                                {q.options.map((opt, oi) => (
                                  <div key={oi} className="inline-flex items-center gap-1 whitespace-nowrap">
                                    <span
                                      className={`inline-block border border-slate-600 shrink-0 ${
                                        isOnePage ? 'w-2 h-2' : 'w-2.5 h-2.5'
                                      }`}
                                    />
                                    <span>
                                      <strong>{String.fromCharCode(97 + oi)})</strong> {opt}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className={`pl-3 ${isOnePage ? 'space-y-1' : 'space-y-1.5'}`}>
                                {Array.from({
                                  length: isOnePage
                                    ? 1
                                    : Math.min(2, q.linesForAnswer || (q.marks >= 2 ? 2 : 1)),
                                }).map((_, li) => (
                                  <div
                                    key={li}
                                    className={`border-b border-dotted border-slate-500 ${
                                      isOnePage ? 'h-2.5' : 'h-4'
                                    }`}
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
              <div className={isOnePage ? 'pt-2' : 'pt-4'}>
                <p
                  className={`text-center font-sans font-bold tracking-widest text-slate-900 ${
                    isOnePage ? 'text-[10px]' : 'text-xs'
                  }`}
                >
                  *** ALL THE BEST ***
                </p>
                <div
                  className={`grid grid-cols-3 gap-4 font-sans font-bold text-center text-slate-800 ${
                    isOnePage ? 'mt-4 text-[9.5px]' : 'mt-7 text-[11px]'
                  }`}
                >
                  <div className="border-t border-slate-500 pt-1">Class Teacher Signature</div>
                  <div className="border-t border-slate-500 pt-1">Parent / Guardian Signature</div>
                  <div className="border-t border-slate-500 pt-1">Headmaster Signature</div>
                </div>
              </div>
            );

            return (
              <div className="space-y-5">
                {/* Sheet 1 (or Single Compact A4 Sheet) */}
                <div
                  className={`mx-auto max-w-[794px] bg-white border border-slate-300 rounded-md shadow-sm font-serif text-slate-900 flex flex-col justify-between ${
                    isOnePage ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
                  }`}
                >
                  <div className={isOnePage ? 'space-y-2' : 'space-y-3.5'}>
                    {/* Official School Exam Header + Marks Evaluation Box */}
                    <div className={isOnePage ? 'px-0.5 py-1' : 'px-0.5 py-1.5'}>
                      <SchoolDocumentHeader
                        variant="paper"
                        schoolName={paper.schoolName}
                        schoolAddress={paper.schoolAddress}
                        subtitle={paper.title}
                        logoSize={isOnePage ? 56 : 74}
                        className="!border-b-0 !pb-1"
                      />

                      <div
                        className={`mt-1.5 pt-1 border-t border-slate-300 grid grid-cols-3 gap-2 font-sans ${
                          isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                        }`}
                      >
                        <div><strong>CLASS:</strong> {paper.className}</div>
                        <div className="text-center"><strong>SUBJECT:</strong> {paper.subjectName}</div>
                        <div className="text-right"><strong>ACADEMIC YEAR:</strong> {paper.academicYear}</div>
                      </div>
                      <div
                        className={`mt-1 pt-1 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-1.5 font-sans ${
                          isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                        }`}
                      >
                        <div className="sm:col-span-2">
                          <strong>Student Name:</strong> _______________________ &nbsp; <strong>Roll No.:</strong> _____
                        </div>
                        <div className="sm:text-right">
                          <strong>Date:</strong> {paper.paperDate}
                        </div>
                      </div>
                      <div
                        className={`mt-1 pt-1 border-t border-slate-200 grid grid-cols-2 gap-2 font-sans ${
                          isOnePage ? 'text-[10px]' : 'text-[11.5px]'
                        }`}
                      >
                        <div><strong>Time:</strong> {paper.timeLabel}</div>
                        <div className="text-right"><strong>Max. Marks:</strong> {paper.totalMarks}</div>
                      </div>

                      {/* Examiner Main-Question Marks Summary Box */}
                      <div className="mt-1.5 overflow-x-auto">
                        <table
                          className={`w-full border-collapse font-sans text-center ${
                            isOnePage ? 'text-[9.5px]' : 'text-[10.5px]'
                          }`}
                        >
                          <thead>
                            <tr className="bg-slate-100">
                              <th className="border border-slate-600 px-1.5 py-0.5 text-left w-20">Q.NO</th>
                              {paper.groups.map((g) => (
                                <th key={g.romanNumeral} className="border border-slate-600 px-1.5 py-0.5">
                                  {g.romanNumeral}
                                </th>
                              ))}
                              <th className="border border-slate-600 px-1.5 py-0.5 w-14">TOTAL</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td className="border border-slate-600 px-1.5 py-0.5 text-left font-bold">
                                Max. Marks
                              </td>
                              {paper.groups.map((g) => (
                                <td key={g.romanNumeral} className="border border-slate-600 px-1.5 py-0.5 tabular-nums">
                                  {g.totalMarks}
                                </td>
                              ))}
                              <td className="border border-slate-600 px-1.5 py-0.5 font-bold tabular-nums">
                                {paper.totalMarks}
                              </td>
                            </tr>
                            <tr>
                              <td className="border border-slate-600 px-1.5 py-0.5 text-left font-bold">
                                Obtained
                              </td>
                              {paper.groups.map((g) => (
                                <td key={g.romanNumeral} className="border border-slate-600 px-1.5 py-1.5">&nbsp;</td>
                              ))}
                              <td className="border border-slate-600 px-1.5 py-1.5">&nbsp;</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {split.page1.map(renderPreviewGroup)}
                    {!hasPage2 && officialClosing}
                  </div>

                  <div className="mt-4 pt-2 border-t border-slate-300 flex items-center justify-between font-sans text-[10.5px] text-slate-600">
                    <span>{hasPage2 ? 'Page 1 of 2' : 'Page 1 of 1'}</span>
                    <span className="font-bold text-slate-800">
                      {hasPage2 ? 'P.T.O. (Please Turn Over) →' : `Total Marks: ${paper.totalMarks}`}
                    </span>
                  </div>
                </div>

                {/* Sheet 2 (Official 2-Page A4 Layout) */}
                {hasPage2 && (
                  <div className="mx-auto max-w-[794px] bg-white border border-slate-300 rounded-md p-5 sm:p-7 shadow-sm font-serif text-slate-900 flex flex-col justify-between">
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900 pb-1.5 font-sans text-[11px] font-bold text-slate-800">
                        <span>GHPS, DEHALLI · CLASS {paper.className} {paper.subjectName}</span>
                        <span>{paper.title}</span>
                        <span>Roll No.: ______</span>
                      </div>

                      {split.page2.map(renderPreviewGroup)}
                      {officialClosing}
                    </div>

                    <div className="mt-5 pt-2 border-t border-slate-300 flex items-center justify-between font-sans text-[10.5px] text-slate-600">
                      <span>Page 2 of 2</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        Total Marks: {paper.totalMarks}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 2: INLINE EDITOR */}
          {activeTab === 'edit' && (
            <div className="space-y-4">
              {paper.groups.map((group, gIdx) => (
                <div key={group.heading} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2 flex-1 min-w-[240px]">
                      <span className="text-sm font-bold text-[#0B1F3A] whitespace-nowrap">
                        {group.heading}
                      </span>
                      <input
                        type="text"
                        value={group.instruction}
                        onChange={(e) => updateGroupInstruction(gIdx, e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1 rounded border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600 tabular-nums">
                        Group: {group.totalMarks}m
                      </span>
                      <button
                        type="button"
                        onClick={() => addQuestionToGroup(gIdx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Q</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((q, iIdx) => (
                      <div key={q.id} className="border border-slate-200 rounded-lg p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0B1F3A] tabular-nums">
                            Q.{q.questionNumber} · {q.typeLabel} · p.{q.sourcePage}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveQuestion(gIdx, iIdx, -1)}
                              disabled={iIdx === 0}
                              className="p-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                              aria-label="Move up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveQuestion(gIdx, iIdx, 1)}
                              disabled={iIdx === group.items.length - 1}
                              className="p-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteQuestion(gIdx, iIdx)}
                              className="p-1 rounded border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                              aria-label="Delete question"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <textarea
                          rows={2}
                          value={q.prompt}
                          onChange={(e) => updateQuestionField(gIdx, iIdx, { prompt: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] text-slate-500 mb-0.5">Correct / Sample Answer</label>
                            <input
                              type="text"
                              value={q.correctAnswer}
                              onChange={(e) =>
                                updateQuestionField(gIdx, iIdx, { correctAnswer: e.target.value })
                              }
                              className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Learning Outcome</label>
                            <select
                              value={q.learningOutcome}
                              onChange={(e) =>
                                updateQuestionField(gIdx, iIdx, {
                                  learningOutcome: e.target.value as LearningOutcomeCategory,
                                })
                              }
                              className="w-full px-2 py-1 rounded border border-slate-300 text-xs"
                            >
                              {ALL_LO_CATEGORIES.map((lo) => (
                                <option key={lo} value={lo}>
                                  {lo}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Marks</label>
                            <input
                              type="number"
                              min={1}
                              max={10}
                              value={q.marks}
                              onChange={(e) =>
                                updateQuestionField(gIdx, iIdx, {
                                  marks: Math.max(1, Math.round(Number(e.target.value) || 1)),
                                })
                              }
                              className="w-full px-2.5 py-1 rounded border border-slate-300 text-xs font-mono tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: SEPARATE ANSWER KEY */}
          {activeTab === 'answer_key' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#0B1F3A]">Teacher Answer Key</h2>
                  <p className="text-xs text-slate-500">
                    Separate from the student question paper · Exact 1:1 numbering
                  </p>
                </div>
                <span className="text-xs font-bold tabular-nums text-[#0B1F3A]">
                  Total: {paper.totalMarks} Marks
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <tr>
                      <th className="py-2.5 px-3 font-semibold text-center w-14">Q.No</th>
                      <th className="py-2.5 px-3 font-semibold text-center w-20">Main</th>
                      <th className="py-2.5 px-3 font-semibold">Correct / Sample Answer</th>
                      <th className="py-2.5 px-3 font-semibold">LO</th>
                      <th className="py-2.5 px-3 font-semibold text-center">Page</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paper.groups.flatMap((g) =>
                      g.items.map((q) => (
                        <tr key={q.id} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 text-center font-bold tabular-nums">{q.questionNumber}</td>
                          <td className="py-2.5 px-3 text-center text-slate-600 whitespace-nowrap">{g.heading}</td>
                          <td className="py-2.5 px-3">
                            <p className="font-semibold text-slate-900">{q.correctAnswer}</p>
                            {q.imageCaption && (
                              <p className="text-[11px] text-slate-500">Picture: {q.imageCaption}</p>
                            )}
                            {q.answerExplanation && (
                              <p className="text-[11px] text-slate-500">{q.answerExplanation}</p>
                            )}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">{q.learningOutcome}</td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-600">p.{q.sourcePage}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">{q.marks}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: BLUEPRINT & 10-POINT VALIDATION */}
          {activeTab === 'blueprint' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200">
                  <h2 className="text-sm font-bold text-[#0B1F3A]">Question Paper Blueprint</h2>
                  <p className="text-xs text-slate-500">All marks and weightages computed using TypeScript arithmetic only</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Main Q.NO</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Sub-Qs</th>
                        <th className="py-2.5 px-3 font-semibold">Question Type</th>
                        <th className="py-2.5 px-3 font-semibold">LO</th>
                        <th className="py-2.5 px-3 font-semibold">Lesson</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Difficulty</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Marks</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Weightage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paper.blueprint.map((row) => (
                        <tr key={row.mainQNo}>
                          <td className="py-2.5 px-3 font-bold text-[#0B1F3A] whitespace-nowrap">{row.mainQNo}</td>
                          <td className="py-2.5 px-3 text-center font-mono tabular-nums">{row.subQuestionNumbers}</td>
                          <td className="py-2.5 px-3 text-slate-700">{row.questionType}</td>
                          <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{row.learningOutcome}</td>
                          <td className="py-2.5 px-3 text-slate-700">{row.lessonUnit}</td>
                          <td className="py-2.5 px-3 text-center text-slate-600">{row.difficulty}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">{row.marks}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-600">{row.weightagePercent.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-300 font-bold">
                      <tr>
                        <td colSpan={6} className="py-2.5 px-3 text-right">TOTAL</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">{paper.totalMarks}</td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">100.0%</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B1F3A]">Automated 10-Point Validation</h2>
                  <span className={`text-xs font-bold ${paper.validation.allPassed ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {paper.validation.rules.filter((r) => r.passed).length} / 10 Passed
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {paper.validation.rules.map((rule) => (
                    <div key={rule.ruleNumber} className="px-5 py-2.5 flex items-center justify-between gap-4 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {rule.passed ? (
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <span className="font-semibold text-slate-900">
                          {rule.ruleNumber}. {rule.label}
                        </span>
                      </div>
                      <span className="text-slate-600 text-right">{rule.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LO ANALYSIS */}
          {activeTab === 'lo_analysis' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-[#0B1F3A]">LO-Wise Performance Analysis</h2>
                  <p className="text-xs text-slate-500">
                    Enter marks scored by a student below to calculate exact Learning Outcome mastery percentages.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {paper.groups.flatMap((g) =>
                    g.items.map((q) => (
                      <div key={q.id} className="flex items-center justify-between gap-2 px-3 py-2 border border-slate-200 rounded-lg text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 tabular-nums">Q.{q.questionNumber}</p>
                          <p className="text-[11px] text-slate-500 truncate">{q.learningOutcome}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <input
                            type="number"
                            min={0}
                            max={q.marks}
                            value={scoredMarks[q.id] ?? q.marks}
                            onChange={(e) => {
                              const v = Math.min(q.marks, Math.max(0, Number(e.target.value) || 0));
                              setScoredMarks((prev) => ({ ...prev, [q.id]: v }));
                            }}
                            className="w-12 px-1.5 py-1 border border-slate-300 rounded text-center font-mono tabular-nums"
                          />
                          <span className="text-slate-500 font-mono tabular-nums">/{q.marks}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Learning Outcome</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Scored</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Max</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Percentage</th>
                        <th className="py-2.5 px-3 font-semibold">Mastery Band</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loAnalysis.map((row) => (
                        <tr key={row.learningOutcome}>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">{row.learningOutcome}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.scoredMarks}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{row.maxMarks}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">{row.percentage.toFixed(1)}%</td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`font-semibold ${
                                row.level === 'Strong'
                                  ? 'text-emerald-700'
                                  : row.level === 'Developing'
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                              }`}
                            >
                              {row.level}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SAVED PAPER BANK */}
          {activeTab === 'saved_bank' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0B1F3A]">Saved Question Bank (Class 1 English)</h2>
                <button
                  type="button"
                  onClick={() => void loadSaved()}
                  className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Refresh
                </button>
              </div>
              {loadingSaved ? (
                <div className="p-8 text-center text-xs text-slate-500">Loading saved papers…</div>
              ) : savedPapers.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <FolderOpen className="w-8 h-8 mx-auto text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700">No saved papers yet</p>
                  <p className="text-xs text-slate-500">
                    Click “Save to Bank” to store generated papers with class, subject, unit, lesson, and date metadata.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {savedPapers.map((rec) => (
                    <div key={rec.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{rec.title}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          Class 1 · English · {rec.paperDate} · {rec.totalMarks} Marks · {rec.totalQuestions} Qs · {rec.lessonTitles.join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setPaper(rec.paper);
                            setSelectedLessonKeys(rec.lessonKeys.length ? rec.lessonKeys : selectedLessonKeys);
                            setActiveTab('preview');
                            showToast('Loaded saved paper into preview.', 'success');
                          }}
                          className="px-3 py-1.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteSaved(rec.id)}
                          className="px-2.5 py-1.5 rounded-md border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
