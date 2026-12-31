import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FilePlus2,
  FileText,
  Layers,
  Lightbulb,
  Mic,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildQuestionHint,
  getMaxMarksPerQuestionForGrade,
  QB_ONE_MARK_TYPES,
  QB_ORAL_TYPES,
  QB_TWO_MARK_TYPES,
  QB_TYPE_LABELS,
  suggestValidPaperCombinations,
  TLH_LESSON_META,
  TLH_SESSIONS,
  TWO_LITTLE_HANDS_BASE_QUESTIONS,
  type Class1QBQuestion,
  type QBQuestionCategory,
  type QBQuestionType,
} from '../../data/twoLittleHandsQuestionBankData';
import {
  deleteCustomQuestionOverlay,
  loadQuestionBankOverlays,
  mergeBaseWithOverlays,
  resolveQuestionBankScopeId,
  saveQuestionBankOverlay,
  type QuestionBankOverlayRecord,
} from '../../services/questionBankService';
import {
  buildAnswerKeyHtml,
  buildQuestionListPrintHtml,
  buildQuestionPaperHtml,
  downloadQuestionBankPdf,
  printQuestionBankHtml,
} from '../../utils/questionBankPrintHtml';
import { useAuth } from '../../context/AuthContext';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { renderKarnatakaSchoolSealDataUrl } from '../../utils/certificateGenerator';

type QBActiveTab = 'all' | 'oral' | 'one_mark' | 'two_marks' | 'paper_builder';
type PaperMode = 'written' | 'oral' | 'both';

interface LessonMetaLike {
  classNumber: number;
  classLabel: string;
  subject: string;
  textbook: string;
  unit: string;
  chapter: string;
  totalPages: string;
}

interface TwoLittleHandsQuestionBankProps {
  lessonId: string;
  defaultSchoolName?: string;
  defaultSchoolAddress?: string;
  lessonMeta?: LessonMetaLike;
  sessions?: typeof TLH_SESSIONS;
  baseQuestions?: Class1QBQuestion[];
  chapterTitle?: string;
}

interface QuestionFormState {
  id?: string;
  isBaseQuestion: boolean;
  category: QBQuestionCategory;
  questionType: QBQuestionType;
  sessionNumber: number;
  textbookPage: string;
  questionText: string;
  optionsText: string;
  correctAnswer: string;
  markingScheme: string;
  teacherGuidance: string;
}

interface SavedSolveRecord {
  answer: string;
  checked: boolean;
  status: 'correct' | 'partial' | 'wrong' | 'oral_done' | 'self_check';
  marksEarned: number;
  starsEarned: number;
}

function defaultTypeForCategory(cat: QBQuestionCategory): QBQuestionType {
  if (cat === 'oral') return 'oral_response';
  if (cat === 'one_mark') return 'mcq';
  return 'two_words';
}

function typesForCategory(cat: QBQuestionCategory | 'all'): QBQuestionType[] {
  if (cat === 'oral') return QB_ORAL_TYPES;
  if (cat === 'one_mark') return QB_ONE_MARK_TYPES;
  if (cat === 'two_marks') return QB_TWO_MARK_TYPES;
  return [...QB_ORAL_TYPES, ...QB_ONE_MARK_TYPES, ...QB_TWO_MARK_TYPES];
}

function marksForCategory(cat: QBQuestionCategory): 0 | 1 | 2 {
  if (cat === 'oral') return 0;
  if (cat === 'one_mark') return 1;
  return 2;
}

function normalizeAns(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-–—_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function evaluateOneMarkAnswer(q: Class1QBQuestion, userAns: string): boolean {
  const cleanUser = normalizeAns(userAns);
  const cleanRight = normalizeAns(q.correctAnswer);
  if (!cleanUser || !cleanRight) return false;
  if (cleanUser === cleanRight) return true;
  // Handle "tap, tap, tap" vs "tap" gently if single word repeated
  const rightTokens = Array.from(new Set(cleanRight.split(' ').filter(Boolean)));
  if (rightTokens.length === 1 && cleanUser === rightTokens[0]) return true;
  return false;
}

function evaluateTwoMarkKeywords(q: Class1QBQuestion, userAns: string): 'correct' | 'partial' | 'self_check' {
  const cleanUser = normalizeAns(userAns);
  if (!cleanUser) return 'self_check';
  const cleanRight = normalizeAns(q.correctAnswer);
  if (cleanUser === cleanRight) return 'correct';

  // Extract meaningful words from the answer key (ignoring helper words)
  const stop = new Set(['any', 'two', 'from', 'and', 'the', 'with', 'my', 'for', '1', '2', 'a', 'b', 'to', 'is', 'are', 'in', 'of', 'at', 'end', 'below', 'or']);
  const tokens = Array.from(new Set(cleanRight.split(' ').filter((w) => w.length >= 2 && !stop.has(w))));
  if (tokens.length === 0) return 'self_check';
  const hits = tokens.filter((t) => cleanUser.includes(t)).length;
  if (hits >= 2) return 'correct';
  if (hits === 1) return 'partial';
  return 'self_check';
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const hash = ((i + 1) * 2654435761 + (seed + 1) * 97) >>> 0;
    const j = hash % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function loadSavedSolves(storageKey: string): Record<string, SavedSolveRecord> {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SavedSolveRecord>) : {};
  } catch {
    return {};
  }
}

export function TwoLittleHandsQuestionBank({
  lessonId,
  defaultSchoolName = '',
  defaultSchoolAddress = '',
  lessonMeta = TLH_LESSON_META,
  sessions = TLH_SESSIONS,
  baseQuestions = TWO_LITTLE_HANDS_BASE_QUESTIONS,
  chapterTitle = 'Two Little Hands',
}: TwoLittleHandsQuestionBankProps) {
  const { profile, firebaseUser, isSuperAdmin } = useAuth();
  const maxMarksAllowed = getMaxMarksPerQuestionForGrade(lessonMeta.classNumber); // 2 for Class 1

  const scopeId = useMemo(
    () =>
      resolveQuestionBankScopeId({
        schoolId: profile?.schoolId,
        userId: firebaseUser?.uid || profile?.uid,
        isSuperAdmin,
      }),
    [profile?.schoolId, profile?.uid, firebaseUser?.uid, isSuperAdmin]
  );

  const accountSchoolName = (profile?.schoolName || defaultSchoolName || '').trim();
  const accountSchoolAddress = (profile?.schoolAddress || defaultSchoolAddress || '').trim();
  const [schoolName, setSchoolName] = useState(accountSchoolName || 'My School');
  const [schoolAddress, setSchoolAddress] = useState(accountSchoolAddress);
  const [schoolLogoDataUrl, setSchoolLogoDataUrl] = useState<string>('');

  useEffect(() => {
    if (accountSchoolName) {
      setSchoolName(accountSchoolName);
    }
  }, [accountSchoolName]);

  useEffect(() => {
    if (accountSchoolAddress) {
      setSchoolAddress(accountSchoolAddress);
    }
  }, [accountSchoolAddress]);

  useEffect(() => {
    let active = true;
    const label = schoolName.trim() || 'My School';
    void renderKarnatakaSchoolSealDataUrl(label, 512)
      .then((url) => {
        if (active && url) setSchoolLogoDataUrl(url);
      })
      .catch(() => {
        if (active) setSchoolLogoDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [schoolName]);

  const [overlays, setOverlays] = useState<QuestionBankOverlayRecord[]>([]);
  const [loadingOverlays, setLoadingOverlays] = useState(true);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((cur) => (cur?.text === text ? null : cur));
    }, 3200);
  };

  useEffect(() => {
    let active = true;
    setLoadingOverlays(true);
    void loadQuestionBankOverlays({ scopeId, lessonId })
      .then((res) => {
        if (active) setOverlays(res.records);
      })
      .finally(() => {
        if (active) setLoadingOverlays(false);
      });
    return () => {
      active = false;
    };
  }, [scopeId, lessonId]);

  const baseIdSet = useMemo(
    () => new Set(baseQuestions.map((q) => q.id)),
    [baseQuestions]
  );

  const overlayByQid = useMemo(() => {
    const map = new Map<string, QuestionBankOverlayRecord>();
    overlays.forEach((o) => map.set(o.questionId, o));
    return map;
  }, [overlays]);

  const allQuestions = useMemo(
    () => mergeBaseWithOverlays(baseQuestions, overlays),
    [baseQuestions, overlays]
  );

  // Interactive Solve State (marks, stars, drafts, per-question hint & answer toggles)
  const solveStorageKey = `smartlearn_tlh_qb_solve_v1_${scopeId}_${lessonId}`;
  const [solves, setSolves] = useState<Record<string, SavedSolveRecord>>(() =>
    loadSavedSolves(solveStorageKey)
  );
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [justEarnedId, setJustEarnedId] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setSolves(loadSavedSolves(solveStorageKey));
    setDraftInputs({});
    setRevealedHints({});
    setRevealedAnswers({});
  }, [solveStorageKey]);

  const saveSolve = (questionId: string, nextRec: SavedSolveRecord) => {
    setSolves((prev) => {
      const updated = { ...prev, [questionId]: nextRec };
      try {
        window.localStorage.setItem(solveStorageKey, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
    if (nextRec.starsEarned > 0) {
      setJustEarnedId(questionId);
      window.setTimeout(() => {
        setJustEarnedId((cur) => (cur === questionId ? null : cur));
      }, 1700);
    }
  };

  const resetOneSolve = (questionId: string) => {
    setSolves((prev) => {
      const next = { ...prev };
      delete next[questionId];
      try {
        window.localStorage.setItem(solveStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setDraftInputs((prev) => ({ ...prev, [questionId]: '' }));
  };

  const handleResetAllProgress = () => {
    setSolves({});
    setDraftInputs({});
    setRevealedHints({});
    setRevealedAnswers({});
    try {
      window.localStorage.removeItem(solveStorageKey);
    } catch {
      // Ignore storage quota errors
    }
    setConfirmResetOpen(false);
    showToast('success', 'All practice marks and stars have been cleared.');
  };

  const rewards = useMemo(() => {
    let earnedMarks = 0;
    let totalWrittenMarks = 0;
    let earnedStars = 0;
    let maxStars = 0;
    let solvedCount = 0;

    for (const q of allQuestions) {
      const qMaxMarks = q.category === 'oral' ? 0 : q.marks;
      const qMaxStars = q.category === 'oral' ? 1 : q.marks;
      totalWrittenMarks += qMaxMarks;
      maxStars += qMaxStars;

      const s = solves[q.id];
      if (s && s.checked) {
        earnedMarks += Math.min(qMaxMarks, s.marksEarned);
        earnedStars += Math.min(qMaxStars, s.starsEarned);
        if (s.status !== 'wrong') solvedCount += 1;
      }
    }
    return { earnedMarks, totalWrittenMarks, earnedStars, maxStars, solvedCount };
  }, [allQuestions, solves]);

  const counts = useMemo(() => {
    const oral = allQuestions.filter((q) => q.category === 'oral').length;
    const one = allQuestions.filter((q) => q.category === 'one_mark').length;
    const two = allQuestions.filter((q) => q.category === 'two_marks').length;
    return { all: allQuestions.length, oral, one, two };
  }, [allQuestions]);

  // Browse & filter state
  const [activeTab, setActiveTab] = useState<QBActiveTab>('all');
  const [sessionFilter, setSessionFilter] = useState<number | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<QBQuestionType | 'ALL'>('ALL');
  const [marksFilter, setMarksFilter] = useState<'ALL' | 0 | 1 | 2>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formSaving, setFormSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formState, setFormState] = useState<QuestionFormState>({
    isBaseQuestion: false,
    category: 'one_mark',
    questionType: 'mcq',
    sessionNumber: 1,
    textbookPage: '1',
    questionText: '',
    optionsText: '',
    correctAnswer: '',
    markingScheme: '',
    teacherGuidance: '',
  });

  // Delete confirmation modal state (NO window.confirm!)
  const [pendingDelete, setPendingDelete] = useState<Class1QBQuestion | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Paper Builder state
  const [paperScope, setPaperScope] = useState<'full' | 'selected'>('full');
  const [selectedSessions, setSelectedSessions] = useState<number[]>(() =>
    sessions.map((s) => s.sessionNumber)
  );
  const [paperMode, setPaperMode] = useState<PaperMode>('both');
  const [includeOralInTotal, setIncludeOralInTotal] = useState(false);
  const [oralMarksEach, setOralMarksEach] = useState<1 | 2>(1);
  const [oralCount, setOralCount] = useState(3);
  const [oneMarkCount, setOneMarkCount] = useState(6);
  const [twoMarkCount, setTwoMarkCount] = useState(4);
  const [targetTotalMarks, setTargetTotalMarks] = useState(14);
  const [paperTitle, setPaperTitle] = useState(`Unit Test – ${chapterTitle}`);
  const [paperDate, setPaperDate] = useState(() => new Date().toLocaleDateString('en-IN'));
  const [paperInstructions, setPaperInstructions] = useState(
    'Read each question carefully. Write neat and simple answers. Oral questions are assessed verbally.'
  );
  const [paperShuffleSeed, setPaperShuffleSeed] = useState(0);
  const [generatedPaper, setGeneratedPaper] = useState<Class1QBQuestion[] | null>(null);
  const [showPaperAnswers, setShowPaperAnswers] = useState(false);
  const [pdfBusy, setPdfBusy] = useState<null | 'paper' | 'key'>(null);

  const availableTypeOptions = useMemo(() => {
    if (activeTab === 'oral' || activeTab === 'one_mark' || activeTab === 'two_marks') {
      return typesForCategory(activeTab);
    }
    return typesForCategory('all');
  }, [activeTab]);

  useEffect(() => {
    if (typeFilter !== 'ALL' && !availableTypeOptions.includes(typeFilter)) {
      setTypeFilter('ALL');
    }
  }, [availableTypeOptions, typeFilter]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (activeTab === 'oral' && item.category !== 'oral') return false;
      if (activeTab === 'one_mark' && item.category !== 'one_mark') return false;
      if (activeTab === 'two_marks' && item.category !== 'two_marks') return false;
      if (sessionFilter !== 'ALL' && item.sessionNumber !== sessionFilter) return false;
      if (typeFilter !== 'ALL' && item.questionType !== typeFilter) return false;
      if (marksFilter !== 'ALL' && item.marks !== marksFilter) return false;
      if (qLower) {
        const hay = `${item.questionText} ${item.correctAnswer} ${item.sessionTitle} ${QB_TYPE_LABELS[item.questionType]} ${item.markingScheme || ''} ${item.teacherGuidance || ''} ${(item.options || []).join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [allQuestions, activeTab, sessionFilter, typeFilter, marksFilter, searchQuery]);

  // Open Add / Edit Modal
  const openAddModal = (presetCat?: QBQuestionCategory) => {
    const cat: QBQuestionCategory =
      presetCat ||
      (activeTab === 'oral' || activeTab === 'one_mark' || activeTab === 'two_marks'
        ? activeTab
        : 'one_mark');
    const sessNum = typeof sessionFilter === 'number' ? sessionFilter : 1;
    const sess = sessions[sessNum - 1] || sessions[0];
    setFormError(null);
    setFormState({
      isBaseQuestion: false,
      category: cat,
      questionType: defaultTypeForCategory(cat),
      sessionNumber: sessNum,
      textbookPage: sess.pages,
      questionText: '',
      optionsText: '',
      correctAnswer: '',
      markingScheme: cat === 'two_marks' ? '1 mark for first point + 1 mark for second point.' : '',
      teacherGuidance: '',
    });
    setFormOpen(true);
  };

  const openEditModal = (q: Class1QBQuestion) => {
    setFormError(null);
    setFormState({
      id: q.id,
      isBaseQuestion: baseIdSet.has(q.id),
      category: q.category,
      questionType: q.questionType,
      sessionNumber: q.sessionNumber,
      textbookPage: q.textbookPage,
      questionText: q.questionText,
      optionsText: (q.options || []).join('\n'),
      correctAnswer: q.correctAnswer,
      markingScheme: q.markingScheme || '',
      teacherGuidance: q.teacherGuidance || '',
    });
    setFormOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = formState.questionText.trim();
    const answer = formState.correctAnswer.trim();
    if (!text) {
      setFormError('Please enter the question text.');
      return;
    }
    if (!answer) {
      setFormError('Please enter the expected/correct answer.');
      return;
    }

    const marks = marksForCategory(formState.category);
    if (marks > maxMarksAllowed) {
      setFormError(`For Class 1, maximum allowed marks per question is ${maxMarksAllowed}.`);
      return;
    }

    const sess = sessions[formState.sessionNumber - 1] || sessions[0];
    const parsedOptions = formState.optionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    const questionId =
      formState.id || `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existingRecord =
      overlayByQid.get(questionId) ||
      overlayByQid.get(questionId.replace(/[^a-zA-Z0-9_-]+/g, '_'));
    const recordKind = formState.isBaseQuestion ? 'override' : 'custom';

    const payload: Class1QBQuestion = {
      id: questionId,
      classNumber: lessonMeta.classNumber,
      subject: lessonMeta.subject,
      textbook: lessonMeta.textbook,
      unit: lessonMeta.unit,
      chapter: lessonMeta.chapter,
      sceneId: sess.sceneId,
      sessionNumber: sess.sessionNumber,
      sessionTitle: sess.title,
      category: formState.category,
      questionType: formState.questionType,
      questionText: text,
      options: parsedOptions.length > 0 ? parsedOptions : undefined,
      correctAnswer: answer,
      markingScheme:
        formState.category === 'two_marks'
          ? formState.markingScheme.trim() || '1 mark for first point + 1 mark for second point.'
          : undefined,
      teacherGuidance:
        formState.category === 'oral' ? formState.teacherGuidance.trim() || undefined : undefined,
      marks,
      textbookPage: formState.textbookPage.trim() || sess.pages,
      isCustom: !formState.isBaseQuestion,
      isModified: formState.isBaseQuestion,
    };

    setFormSaving(true);
    try {
      const { record, savedTo } = await saveQuestionBankOverlay({
        scopeId,
        lessonId,
        question: payload,
        recordKind,
        existingRecord,
      });
      setOverlays((prev) => [...prev.filter((r) => r.id !== record.id), record]);
      setFormOpen(false);
      showToast(
        'success',
        savedTo === 'firestore'
          ? 'Question saved securely to your school Question Bank.'
          : 'Question saved locally for this session.'
      );
    } catch {
      setFormError('Could not save the question right now. Please try again.');
    } finally {
      setFormSaving(false);
    }
  };

  const confirmDeleteQuestion = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const isBase = baseIdSet.has(pendingDelete.id);
      if (isBase) {
        const existingRecord = overlayByQid.get(pendingDelete.id);
        const { record } = await saveQuestionBankOverlay({
          scopeId,
          lessonId,
          question: pendingDelete,
          recordKind: 'tombstone',
          existingRecord,
        });
        setOverlays((prev) => [...prev.filter((r) => r.id !== record.id), record]);
      } else {
        await deleteCustomQuestionOverlay({
          scopeId,
          lessonId,
          questionId: pendingDelete.id,
        });
        setOverlays((prev) => prev.filter((r) => r.questionId !== pendingDelete.id));
      }
      setPendingDelete(null);
      showToast('success', 'Question removed from your school Question Bank.');
    } finally {
      setDeleting(false);
    }
  };

  // Paper Builder pools & calculations
  const paperPool = useMemo(() => {
    const activeNums =
      paperScope === 'full' ? sessions.map((s) => s.sessionNumber) : selectedSessions;
    const allowed = new Set(activeNums);
    const items = allQuestions.filter((q) => allowed.has(q.sessionNumber));
    return {
      oral: items.filter((q) => q.category === 'oral'),
      one: items.filter((q) => q.category === 'one_mark'),
      two: items.filter((q) => q.category === 'two_marks'),
    };
  }, [allQuestions, paperScope, selectedSessions, sessions]);

  const effectiveOralCount = paperMode === 'written' ? 0 : Math.max(0, oralCount);
  const effectiveOneCount = paperMode === 'oral' ? 0 : Math.max(0, oneMarkCount);
  const effectiveTwoCount = paperMode === 'oral' ? 0 : Math.max(0, twoMarkCount);

  const writtenMarksTotal = effectiveOneCount * 1 + effectiveTwoCount * 2;
  const oralMarksTotal =
    includeOralInTotal && effectiveOralCount > 0 ? effectiveOralCount * oralMarksEach : 0;
  const computedPaperTotal = writtenMarksTotal + oralMarksTotal;

  const poolExceededErrors = useMemo(() => {
    const errs: string[] = [];
    if (paperScope === 'selected' && selectedSessions.length === 0) {
      errs.push('Select at least one session to generate a paper.');
    }
    if (effectiveOralCount > paperPool.oral.length) {
      errs.push(`Only ${paperPool.oral.length} Oral questions available in selected sessions.`);
    }
    if (effectiveOneCount > paperPool.one.length) {
      errs.push(`Only ${paperPool.one.length} 1-Mark questions available in selected sessions.`);
    }
    if (effectiveTwoCount > paperPool.two.length) {
      errs.push(`Only ${paperPool.two.length} 2-Mark questions available in selected sessions.`);
    }
    return errs;
  }, [
    paperScope,
    selectedSessions.length,
    effectiveOralCount,
    effectiveOneCount,
    effectiveTwoCount,
    paperPool,
  ]);

  const writtenTargetMarks =
    paperMode === 'oral'
      ? 0
      : Math.max(0, targetTotalMarks - (includeOralInTotal ? oralMarksTotal : 0));

  const marksMismatch =
    paperMode !== 'oral' && targetTotalMarks > 0 && computedPaperTotal !== targetTotalMarks;

  const validSuggestions = useMemo(() => {
    if (!marksMismatch) return [];
    return suggestValidPaperCombinations(
      writtenTargetMarks,
      paperPool.one.length,
      paperPool.two.length,
      effectiveOneCount,
      effectiveTwoCount
    );
  }, [
    marksMismatch,
    writtenTargetMarks,
    paperPool.one.length,
    paperPool.two.length,
    effectiveOneCount,
    effectiveTwoCount,
  ]);

  const canGeneratePaper =
    poolExceededErrors.length === 0 &&
    effectiveOralCount + effectiveOneCount + effectiveTwoCount > 0 &&
    !marksMismatch;

  const handleGeneratePaper = (seedOverride?: number) => {
    if (!canGeneratePaper) return;
    const seed = seedOverride ?? paperShuffleSeed;
    const pickedOral = deterministicShuffle(paperPool.oral, seed + 1).slice(0, effectiveOralCount);
    const pickedOne = deterministicShuffle(paperPool.one, seed + 7).slice(0, effectiveOneCount);
    const pickedTwo = deterministicShuffle(paperPool.two, seed + 13).slice(0, effectiveTwoCount);
    setGeneratedPaper([...pickedOral, ...pickedOne, ...pickedTwo]);
    showToast('success', 'Question Paper generated! Preview, Print, or Download PDF below.');
  };

  const paperHeaderMeta = useMemo(
    () => ({
      schoolName: schoolName.trim() || 'My School',
      schoolAddress: schoolAddress.trim(),
      schoolLogoDataUrl: schoolLogoDataUrl || undefined,
      dateLabel: paperDate.trim() || new Date().toLocaleDateString('en-IN'),
      titleLabel: paperTitle.trim() || 'Question Paper',
      instructions: paperInstructions.trim(),
      includeOralInTotal,
      oralMarksEach,
    }),
    [schoolName, schoolAddress, schoolLogoDataUrl, paperDate, paperTitle, paperInstructions, includeOralInTotal, oralMarksEach]
  );

  const toggleSessionSelection = (num: number) => {
    setSelectedSessions((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handlePrintFiltered = async () => {
    const html = buildQuestionListPrintHtml(filteredQuestions, {
      schoolName: schoolName.trim() || 'My School',
      schoolAddress: schoolAddress.trim(),
      schoolLogoDataUrl: schoolLogoDataUrl || undefined,
      filterSummary:
        sessionFilter === 'ALL'
          ? `${activeTab === 'all' ? 'All Categories' : activeTab === 'oral' ? 'Oral Questions' : activeTab === 'one_mark' ? '1 Mark Questions' : '2 Marks Questions'} · ${filteredQuestions.length} Questions`
          : `Session ${sessionFilter}: ${sessions[sessionFilter - 1]?.title || ''} · ${filteredQuestions.length} Questions`,
      includeAnswers: showAnswerKey,
    });
    await printQuestionBankHtml(html);
  };

  const tabs: Array<{ id: QBActiveTab; label: string; count?: number; icon: React.ReactNode }> = [
    { id: 'all', label: 'All Questions', count: counts.all, icon: <Layers className="h-4 w-4" /> },
    { id: 'oral', label: 'A. Oral Questions', count: counts.oral, icon: <Mic className="h-4 w-4" /> },
    { id: 'one_mark', label: 'B. 1 Mark Questions', count: counts.one, icon: <CheckCircle2 className="h-4 w-4" /> },
    { id: 'two_marks', label: 'C. 2 Marks Questions', count: counts.two, icon: <BookOpen className="h-4 w-4" /> },
    { id: 'paper_builder', label: 'Create Question Paper', icon: <FilePlus2 className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold shadow-sm ${
            toast.kind === 'success'
              ? 'border-[#1B5FB0] bg-[#EEF5FF] text-[#0B3C7D]'
              : 'border-[#E4572E] bg-[#FFF5F2] text-[#7A2410]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded-lg p-1 hover:bg-white/60"
            aria-label="Close notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* HEADER — Exact Existing App Theme (#0B3C7D / #1B5FB0 / #EEF5FF / #FFC93C) */}
      <div className="sh-card space-y-4 border-2 border-[#D9E6F5] bg-gradient-to-br from-white via-[#F4F9FF] to-[#FFFDF4] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {lessonMeta.classLabel} – {lessonMeta.subject} · {lessonMeta.textbook} – {chapterTitle}
            </p>
            <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl">
              Question Bank
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              Solve interactively to earn marks and stars! Use Hints whenever you need help, or hide/show answers anytime. Max {maxMarksAllowed} marks per question.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Marks & Stars Scoreboard */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FFC93C] bg-[#FFFDF4] px-3.5 py-2 text-xs font-extrabold text-[#8A5A00] tabular-nums">
              <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
              <span>
                {rewards.earnedStars} / {rewards.maxStars} Stars
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#B9D5F7] bg-[#EEF5FF] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] tabular-nums">
              <Award className="h-4 w-4 text-[#1B5FB0]" />
              <span>
                Marks: {rewards.earnedMarks} / {rewards.totalWrittenMarks}
              </span>
            </div>
            {rewards.solvedCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D] cursor-pointer"
                title="Reset solved marks and stars"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Teacher Actions Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#5B6B85]">
            <span className="rounded-lg bg-[#EEF5FF] px-2.5 py-1 font-extrabold text-[#0B3C7D]">
              Solved: {rewards.solvedCount} / {counts.all}
            </span>
            {loadingOverlays && <span className="text-[#1B5FB0]">· Syncing school updates...</span>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openAddModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#093268] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#FFC93C]" />
              <span>Add New Question</span>
            </button>
            {activeTab !== 'paper_builder' && (
              <button
                type="button"
                onClick={() => void handlePrintFiltered()}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-4 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:bg-[#EEF5FF] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Print Questions</span>
              </button>
            )}
          </div>
        </div>

        {/* Independent Accessible Tabs — ONLY Oral, 1 Mark, 2 Marks (NO 3 or 4 Mark categories for Class 1!) */}
        <div
          role="tablist"
          aria-label="Class 1 Question Bank sections"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const isBuilder = tab.id === 'paper_builder';
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-start gap-1 rounded-2xl border-2 px-3.5 py-3 text-left transition cursor-pointer ${
                  active
                    ? isBuilder
                      ? 'border-[#0B3C7D] bg-[#FFC93C] text-[#0B3C7D] shadow-md'
                      : 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-md'
                    : isBuilder
                      ? 'border-[#FFC93C] bg-[#FFFDF4] text-[#0B3C7D] hover:bg-[#FFF5CC]'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#1B5FB0] hover:bg-[#EEF5FF]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold sm:text-sm">
                  <span
                    className={
                      active ? (isBuilder ? 'text-[#0B3C7D]' : 'text-[#FFC93C]') : 'text-[#1B5FB0]'
                    }
                  >
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </span>
                <span
                  className={`text-xs font-bold tabular-nums ${
                    active ? (isBuilder ? 'text-[#0B3C7D]' : 'text-[#FFC93C]') : 'text-[#5B6B85]'
                  }`}
                >
                  {typeof tab.count === 'number' ? `${tab.count} Questions` : 'A4 Print & PDF'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* INTERACTIVE QUESTION BANK BROWSE, SOLVE, FILTER, SEARCH, CRUD         */}
      {/* ===================================================================== */}
      {activeTab !== 'paper_builder' && (
        <>
          {/* Filter & Search Bar */}
          <div className="sh-card space-y-3 border-2 border-[#D9E6F5] bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B85]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions, answers, session..."
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] py-2 pl-9 pr-3 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>

              {/* Filter by Session */}
              <select
                aria-label="Filter by Session"
                value={sessionFilter}
                onChange={(e) =>
                  setSessionFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                }
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              >
                <option value="ALL">All {sessions.length} Sessions</option>
                {sessions.map((s) => (
                  <option key={s.sceneId} value={s.sessionNumber}>
                    Session {s.sessionNumber}: {s.title}
                  </option>
                ))}
              </select>

              {/* Filter by Question Type */}
              <select
                aria-label="Filter by Question Type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as QBQuestionType | 'ALL')}
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              >
                <option value="ALL">All Question Types</option>
                {availableTypeOptions.map((t) => (
                  <option key={t} value={t}>
                    {QB_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>

              {/* Filter by Marks (Oral / 1 / 2 ONLY) */}
              <select
                aria-label="Filter by Marks"
                value={marksFilter}
                onChange={(e) =>
                  setMarksFilter(
                    e.target.value === 'ALL' ? 'ALL' : (Number(e.target.value) as 0 | 1 | 2)
                  )
                }
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              >
                <option value="ALL">All Marks (Oral, 1, 2)</option>
                <option value={0}>Oral (1 Star)</option>
                <option value={1}>1 Mark (1 Star)</option>
                <option value={2}>2 Marks (2 Stars)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] pt-2.5">
              <span className="text-xs font-extrabold text-[#5B6B85]">
                Showing <strong className="text-[#0B3C7D]">{filteredQuestions.length}</strong> of{' '}
                {counts.all} questions
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnswerKey((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    showAnswerKey
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-[#EEF5FF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                  }`}
                >
                  {showAnswerKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showAnswerKey ? 'Hide All Answers' : 'Show All Answers'}</span>
                </button>

                {(sessionFilter !== 'ALL' ||
                  typeFilter !== 'ALL' ||
                  marksFilter !== 'ALL' ||
                  searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSessionFilter('ALL');
                      setTypeFilter('ALL');
                      setMarksFilter('ALL');
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-bold text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Question Cards */}
          {filteredQuestions.length === 0 ? (
            <div className="sh-card border-2 border-[#D9E6F5] bg-white p-10 text-center">
              <FileText className="mx-auto h-9 w-9 text-[#1B5FB0]" />
              <p className="mt-2 text-base font-extrabold text-[#0B3C7D]">
                No questions match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSessionFilter('ALL');
                  setTypeFilter('ALL');
                  setMarksFilter('ALL');
                  setSearchQuery('');
                  setActiveTab('all');
                }}
                className="mt-3 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
              >
                Show All Questions
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredQuestions.map((q, idx) => {
                const solve = solves[q.id];
                const draft = draftInputs[q.id] ?? solve?.answer ?? '';
                const hintOpen = Boolean(revealedHints[q.id]);
                const answerOpen = showAnswerKey || Boolean(revealedAnswers[q.id]);
                const isCelebrated = justEarnedId === q.id;
                const qMaxMarks = q.category === 'oral' ? 0 : q.marks;
                const qMaxStars = q.category === 'oral' ? 1 : q.marks;

                return (
                  <article
                    key={q.id}
                    className={`sh-card space-y-3.5 border-2 p-4 transition sm:p-5 ${
                      solve?.status === 'correct' || solve?.status === 'oral_done'
                        ? 'border-[#2E9E4A] bg-[#F5FFF7]'
                        : solve?.status === 'partial'
                          ? 'border-[#FFC93C] bg-[#FFFDF4]'
                          : solve?.status === 'wrong'
                            ? 'border-[#E4572E]/60 bg-[#FFF8F6]'
                            : 'border-[#D9E6F5] bg-white hover:border-[#1B5FB0]'
                    }`}
                  >
                    {/* Header Meta & Teacher Controls */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="sh-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-xs font-extrabold text-[#0B3C7D]">
                          {idx + 1}
                        </span>
                        <span className="rounded-lg bg-[#0B3C7D] px-2.5 py-1 text-[11px] font-extrabold text-white">
                          {q.category === 'oral'
                            ? 'A. Oral'
                            : q.category === 'one_mark'
                              ? 'B. 1 Mark'
                              : 'C. 2 Marks'}
                        </span>
                        <span className="rounded-lg border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D]">
                          {QB_TYPE_LABELS[q.questionType]}
                        </span>
                        <span className="text-xs font-bold text-[#5B6B85]">
                          Session {q.sessionNumber}: {q.sessionTitle}
                        </span>

                        {solve?.checked && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              solve.status === 'correct' || solve.status === 'oral_done'
                                ? 'bg-[#D8F3DC] text-[#14532D]'
                                : solve.status === 'partial'
                                  ? 'bg-[#FEF3C7] text-[#8A5A00]'
                                  : solve.status === 'wrong'
                                    ? 'bg-[#FDE4DC] text-[#9A2E14]'
                                    : 'bg-[#EEF5FF] text-[#0B3C7D]'
                            }`}
                          >
                            {solve.starsEarned > 0 && (
                              <Star className="h-3 w-3 fill-[#FFC93C] text-[#D97706]" />
                            )}
                            {q.category === 'oral'
                              ? 'Spoken! 1★'
                              : solve.status === 'self_check'
                                ? 'Compare & Score'
                                : `${solve.marksEarned}/${qMaxMarks} M · ${solve.starsEarned}/${qMaxStars}★`}
                          </span>
                        )}

                        {isCelebrated && (
                          <span className="animate-bounce rounded-full bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B3C7D]">
                            ⭐ Great Job!
                          </span>
                        )}

                        {q.isCustom && (
                          <span className="rounded-md bg-[#FFC93C]/40 px-2 py-0.5 text-[10px] font-extrabold text-[#8A5A00]">
                            Custom
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(q)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D9E6F5] bg-[#F4F9FF] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] cursor-pointer"
                          title="Edit question"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(q)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#F3C5BA] bg-[#FFF5F2] px-2.5 py-1 text-xs font-extrabold text-[#9A2E14] hover:border-[#E4572E] cursor-pointer"
                          title="Delete question"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>

                    {/* Question Text */}
                    <p className="whitespace-pre-line text-sm font-extrabold leading-relaxed text-[#1D2B45] sm:text-base">
                      {q.questionText}
                    </p>

                    {/* Attached Question Image (high-resolution visual prompt) */}
                    {q.imageUrl && (
                      <div className="flex flex-col items-center rounded-2xl border border-[#D9E6F5] bg-[#FAFCFF] p-3">
                        <img
                          src={q.imageUrl}
                          alt={q.imageCaption || q.questionText}
                          className="max-h-52 w-full max-w-[300px] rounded-xl object-contain"
                        />
                        {q.imageCaption && (
                          <p className="mt-1.5 text-center text-[11px] font-bold text-[#5B6B85]">
                            {q.imageCaption}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Professional Match the Following Table (Column A <-> Column B) */}
                    {q.matchPairs && q.matchPairs.length > 0 && (
                      <div className="overflow-hidden rounded-xl border-2 border-[#B9D5F7] bg-white">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead className="bg-[#0B3C7D] text-white">
                            <tr>
                              <th className="w-1/2 border-r border-white/20 px-3 py-2 font-extrabold">
                                {q.matchHeaders?.[0] || 'Column A'}
                              </th>
                              <th className="w-1/2 px-3 py-2 font-extrabold">
                                {q.matchHeaders?.[1] || 'Column B'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D9E6F5]">
                            {q.matchPairs.map((pair, pi) => (
                              <tr key={`${q.id}-mp-${pi}`}>
                                <td className="border-r border-[#D9E6F5] px-3 py-2.5 font-bold text-[#0B3C7D]">
                                  <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF5FF] text-[11px] font-extrabold text-[#0B3C7D]">
                                    {pi + 1}
                                  </span>
                                  {pair.left}
                                  <span className="float-right font-semibold text-[#64748B]">
                                    ( ___ )
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 font-bold text-[#1D2B45]">
                                  <span className="mr-2 font-extrabold text-[#15803D]">
                                    {String.fromCharCode(97 + pi)})
                                  </span>
                                  {pair.right}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* ============================================================= */}
                    {/* INTERACTIVE SOLVE AREA                                        */}
                    {/* ============================================================= */}
                    {q.category === 'oral' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9D5F7] bg-[#F4F9FF] p-3.5">
                        <div className="space-y-0.5">
                          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B3C7D]">
                            <Mic className="h-4 w-4 text-[#1B5FB0]" />
                            <span>Say your answer out loud with a big smile!</span>
                          </p>
                          <p className="text-[11px] font-semibold text-[#5B6B85]">
                            Tap the button below after speaking to earn 1 Star!
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (solve?.status === 'oral_done') {
                              resetOneSolve(q.id);
                            } else {
                              saveSolve(q.id, {
                                answer: 'Spoke aloud',
                                checked: true,
                                status: 'oral_done',
                                marksEarned: 0,
                                starsEarned: 1,
                              });
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                            solve?.status === 'oral_done'
                              ? 'bg-[#2E9E4A] text-white'
                              : 'bg-[#FFC93C] text-[#0B3C7D] hover:bg-[#ffd562]'
                          }`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              solve?.status === 'oral_done' ? 'fill-[#FFC93C] text-[#FFC93C]' : 'fill-[#0B3C7D]'
                            }`}
                          />
                          <span>
                            {solve?.status === 'oral_done'
                              ? 'I Said It Out Loud! ★'
                              : 'Mark as Spoken (+1 Star)'}
                          </span>
                        </button>
                      </div>
                    )}

                    {q.category === 'one_mark' && q.options && q.options.length > 0 && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.options.map((opt, oi) => {
                            const picked =
                              Boolean(solve?.checked) &&
                              normalizeAns(solve?.answer || '') === normalizeAns(opt);
                            const isRightOpt =
                              normalizeAns(opt) === normalizeAns(q.correctAnswer);
                            return (
                              <button
                                key={`${q.id}-opt-${oi}`}
                                type="button"
                                onClick={() => {
                                  const isRight = evaluateOneMarkAnswer(q, opt);
                                  setDraftInputs((p) => ({ ...p, [q.id]: opt }));
                                  saveSolve(q.id, {
                                    answer: opt,
                                    checked: true,
                                    status: isRight ? 'correct' : 'wrong',
                                    marksEarned: isRight ? 1 : 0,
                                    starsEarned: isRight ? 1 : 0,
                                  });
                                }}
                                className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-extrabold transition sm:text-sm cursor-pointer ${
                                  solve?.checked && picked && isRightOpt
                                    ? 'border-[#2E9E4A] bg-[#D8F3DC] text-[#14532D]'
                                    : solve?.checked && picked && !isRightOpt
                                      ? 'border-[#E4572E] bg-[#FDE4DC] text-[#9A2E14]'
                                      : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#1D2B45] hover:border-[#0B3C7D] hover:bg-[#EEF5FF]'
                                }`}
                              >
                                <span className="mr-1.5 text-[#1B5FB0]">
                                  {String.fromCharCode(65 + oi)}.
                                </span>
                                {opt}
                                {solve?.checked && picked && (isRightOpt ? ' ✓' : ' ✗')}
                              </button>
                            );
                          })}
                        </div>
                        {solve?.checked && solve.status === 'wrong' && (
                          <p className="text-xs font-extrabold text-[#9A2E14]">
                            Nice try! Tap &ldquo;Show Hint&rdquo; below and pick again.
                          </p>
                        )}
                      </div>
                    )}

                    {q.category === 'one_mark' && (!q.options || q.options.length === 0) && (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) =>
                            setDraftInputs((p) => ({ ...p, [q.id]: e.target.value }))
                          }
                          placeholder="Type your 1-mark answer here..."
                          className="min-w-[200px] flex-1 rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={!draft.trim()}
                          onClick={() => {
                            const isRight = evaluateOneMarkAnswer(q, draft);
                            saveSolve(q.id, {
                              answer: draft,
                              checked: true,
                              status: isRight ? 'correct' : 'wrong',
                              marksEarned: isRight ? 1 : 0,
                              starsEarned: isRight ? 1 : 0,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-45 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#FFC93C]" />
                          <span>Check Answer</span>
                        </button>
                        {solve?.checked && (
                          <button
                            type="button"
                            onClick={() => resetOneSolve(q.id)}
                            className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#5B6B85] hover:border-[#0B3C7D] cursor-pointer"
                          >
                            Try Again
                          </button>
                        )}
                      </div>
                    )}

                    {q.category === 'two_marks' && (
                      <div className="space-y-2.5">
                        <textarea
                          rows={2}
                          value={draft}
                          onChange={(e) =>
                            setDraftInputs((p) => ({ ...p, [q.id]: e.target.value }))
                          }
                          placeholder="Write your 2 short words or answer here..."
                          className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={!draft.trim()}
                            onClick={() => {
                              const res = evaluateTwoMarkKeywords(q, draft);
                              saveSolve(q.id, {
                                answer: draft,
                                checked: true,
                                status: res,
                                marksEarned: res === 'correct' ? 2 : res === 'partial' ? 1 : 0,
                                starsEarned: res === 'correct' ? 2 : res === 'partial' ? 1 : 0,
                              });
                              if (res === 'self_check') {
                                setRevealedAnswers((p) => ({ ...p, [q.id]: true }));
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-45 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#FFC93C]" />
                            <span>Check My Answer</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              saveSolve(q.id, {
                                answer: draft || 'Self-checked (2/2)',
                                checked: true,
                                status: 'correct',
                                marksEarned: 2,
                                starsEarned: 2,
                              })
                            }
                            className="rounded-xl border border-[#2E9E4A]/50 bg-[#F2FFF4] px-3 py-1.5 text-[11px] font-extrabold text-[#14532D] hover:bg-[#D8F3DC] cursor-pointer"
                          >
                            Both Right (2★)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              saveSolve(q.id, {
                                answer: draft || 'Self-checked (1/2)',
                                checked: true,
                                status: 'partial',
                                marksEarned: 1,
                                starsEarned: 1,
                              })
                            }
                            className="rounded-xl border border-[#F5D06B] bg-[#FFFDF4] px-3 py-1.5 text-[11px] font-extrabold text-[#8A5A00] hover:bg-[#FEF3C7] cursor-pointer"
                          >
                            1 Right (1★)
                          </button>
                          {solve?.checked && (
                            <button
                              type="button"
                              onClick={() => resetOneSolve(q.id)}
                              className="rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-[11px] font-bold text-[#5B6B85] hover:border-[#0B3C7D] cursor-pointer"
                            >
                              Try Again
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Per-question Hint & Hide/Show Answer Controls */}
                    <div className="space-y-2 border-t border-[#E6EFF9] pt-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedHints((p) => ({ ...p, [q.id]: !p[q.id] }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                            hintOpen
                              ? 'border-[#D9A728] bg-[#FEF3C7] text-[#78350F]'
                              : 'border-[#F5D06B] bg-[#FFFDF4] text-[#8A5A00] hover:bg-[#FEF3C7]'
                          }`}
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setRevealedAnswers((p) => ({
                              ...p,
                              [q.id]: !answerOpen || showAnswerKey ? false : true,
                            }))
                          }
                          disabled={showAnswerKey}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition cursor-pointer disabled:opacity-60 ${
                            answerOpen
                              ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                              : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
                          }`}
                        >
                          {answerOpen ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {showAnswerKey
                              ? 'Answer Visible'
                              : answerOpen
                                ? 'Hide Answer'
                                : 'Show Answer'}
                          </span>
                        </button>
                      </div>

                      {hintOpen && (
                        <div className="rounded-xl border border-[#F5D06B] bg-[#FFFDF4] px-3.5 py-2 text-xs font-bold text-[#78350F]">
                          <strong className="mr-1">Hint:</strong>
                          {buildQuestionHint(q)}
                        </div>
                      )}

                      {answerOpen && (
                        <div className="space-y-1.5 rounded-2xl border border-[#B9D5F7] bg-[#EEF5FF] p-3 text-xs">
                          <p className="font-extrabold text-[#0B3C7D]">
                            {q.category === 'oral' ? 'Expected Answer: ' : 'Correct Answer: '}
                            <span className="font-bold text-[#1D2B45]">{q.correctAnswer}</span>
                          </p>
                          {q.category === 'two_marks' && q.markingScheme && (
                            <p className="rounded-lg border border-[#F5D06B] bg-[#FFFDF4] px-2.5 py-1 font-extrabold text-[#8A5A00]">
                              Marking Scheme (2 Marks): {q.markingScheme}
                            </p>
                          )}
                          {q.category === 'oral' && q.teacherGuidance && (
                            <p className="font-semibold text-[#2B4A73]">
                              <strong>Teacher Guidance:</strong> {q.teacherGuidance}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ===================================================================== */}
      {/* CREATE QUESTION PAPER BUILDER (A4 PRINT & PDF)                        */}
      {/* ===================================================================== */}
      {activeTab === 'paper_builder' && (
        <div className="space-y-5">
          <div className="sh-card space-y-5 border-2 border-[#D9E6F5] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EFF9] pb-3">
              <div>
                <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D]">
                  Create Question Paper (A4 Printable & PDF)
                </h3>
                <p className="text-xs font-bold text-[#5B6B85]">
                  Class 1 rule enforced: maximum 2 marks per question. Oral questions remain separate from written marks unless you enable inclusion below.
                </p>
              </div>
              <span className="rounded-xl border border-[#B9D5F7] bg-[#EEF5FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
                School: {schoolName.trim() || 'My School'}
              </span>
            </div>

            {/* Paper Header Info */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">School Name</label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="My School"
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">School Address</label>
                <input
                  type="text"
                  maxLength={300}
                  value={schoolAddress}
                  onChange={(e) => setSchoolAddress(e.target.value)}
                  placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">Paper Title</label>
                <input
                  type="text"
                  value={paperTitle}
                  onChange={(e) => setPaperTitle(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">Date</label>
                <input
                  type="text"
                  value={paperDate}
                  onChange={(e) => setPaperDate(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
            </div>

            {/* Scope Selector */}
            <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
                  Lesson Scope:
                </span>
                <button
                  type="button"
                  onClick={() => setPaperScope('full')}
                  className={`rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    paperScope === 'full'
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                  }`}
                >
                  Full Lesson (All 11 Sessions)
                </button>
                <button
                  type="button"
                  onClick={() => setPaperScope('selected')}
                  className={`rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                    paperScope === 'selected'
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                  }`}
                >
                  Select Individual Sessions ({selectedSessions.length})
                </button>
              </div>

              {paperScope === 'selected' && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {sessions.map((s) => {
                    const checked = selectedSessions.includes(s.sessionNumber);
                    return (
                      <label
                        key={s.sceneId}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          checked
                            ? 'border-[#0B3C7D] bg-white text-[#0B3C7D]'
                            : 'border-[#D9E6F5] bg-white/60 text-[#5B6B85]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSessionSelection(s.sessionNumber)}
                          className="h-4 w-4 accent-[#0B3C7D]"
                        />
                        <span>
                          S{s.sessionNumber}: {s.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              <p className="text-xs font-bold text-[#2B4A73]">
                Available pool: <strong>{paperPool.oral.length}</strong> Oral ·{' '}
                <strong>{paperPool.one.length}</strong> 1-Mark ·{' '}
                <strong>{paperPool.two.length}</strong> 2-Mark questions
              </p>
            </div>

            {/* Assessment Mode + Counts + Target Marks */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-white p-4">
                <span className="block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
                  Assessment Mode
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'written', label: 'Written Only' },
                      { id: 'oral', label: 'Oral Only' },
                      { id: 'both', label: 'Oral + Written' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaperMode(m.id)}
                      className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                        paperMode === m.id
                          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                          : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {paperMode !== 'written' && (
                  <div className="space-y-2 border-t border-[#E6EFF9] pt-3">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#0B3C7D]">
                      <input
                        type="checkbox"
                        checked={includeOralInTotal}
                        onChange={(e) => setIncludeOralInTotal(e.target.checked)}
                        className="h-4 w-4 accent-[#0B3C7D]"
                      />
                      <span>Include oral marks in total marks (otherwise kept separate)</span>
                    </label>
                    {includeOralInTotal && (
                      <div className="flex items-center gap-2 text-xs font-bold text-[#2B4A73]">
                        <span>Marks per oral question:</span>
                        <select
                          value={oralMarksEach}
                          onChange={(e) => setOralMarksEach(Number(e.target.value) as 1 | 2)}
                          className="rounded-lg border border-[#D9E6F5] px-2 py-1 text-xs font-bold"
                        >
                          <option value={1}>1 Mark</option>
                          <option value={2}>2 Marks</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#D9E6F5] bg-white p-4">
                {paperMode !== 'written' && (
                  <div>
                    <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                      Oral Questions
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={paperPool.oral.length}
                      value={oralCount}
                      onChange={(e) => setOralCount(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-extrabold text-[#0B3C7D]"
                    />
                  </div>
                )}

                {paperMode !== 'oral' && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                        1-Mark Questions
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={paperPool.one.length}
                        value={oneMarkCount}
                        onChange={(e) => setOneMarkCount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-extrabold text-[#0B3C7D]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                        2-Mark Questions
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={paperPool.two.length}
                        value={twoMarkCount}
                        onChange={(e) => setTwoMarkCount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-sm font-extrabold text-[#0B3C7D]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                        Target Total Marks
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={targetTotalMarks}
                        onChange={(e) =>
                          setTargetTotalMarks(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-full rounded-xl border-2 border-[#FFC93C] bg-[#FFFDF4] px-3 py-2 text-sm font-extrabold text-[#0B3C7D]"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                Instructions on Question Paper
              </label>
              <input
                type="text"
                value={paperInstructions}
                onChange={(e) => setPaperInstructions(e.target.value)}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>

            {/* Live Validation */}
            <div
              className={`space-y-2 rounded-2xl border-2 p-4 ${
                poolExceededErrors.length > 0 || marksMismatch
                  ? 'border-[#E4572E] bg-[#FFF5F2]'
                  : 'border-[#1B5FB0] bg-[#EEF5FF]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold text-[#0B3C7D]">
                <span>
                  Calculated Total: {computedPaperTotal} Marks
                  {effectiveOralCount > 0 && !includeOralInTotal && (
                    <span className="ml-1.5 text-xs font-bold text-[#5B6B85]">
                      (+ {effectiveOralCount} Oral assessed separately)
                    </span>
                  )}
                </span>
                <span className="text-xs font-bold text-[#2B4A73]">
                  {effectiveOneCount} × 1 ({effectiveOneCount}) + {effectiveTwoCount} × 2 ({effectiveTwoCount * 2})
                  {includeOralInTotal && effectiveOralCount > 0
                    ? ` + ${effectiveOralCount} × ${oralMarksEach} (${oralMarksTotal})`
                    : ''}
                </span>
              </div>

              {poolExceededErrors.map((err) => (
                <p key={err} className="flex items-center gap-1.5 text-xs font-extrabold text-[#9A2E14]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{err}</span>
                </p>
              ))}

              {marksMismatch && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#9A2E14]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      Your selected counts total {computedPaperTotal} marks, which does not match your target total of {targetTotalMarks} marks
                      ({computedPaperTotal < targetTotalMarks
                        ? `short by ${targetTotalMarks - computedPaperTotal} marks`
                        : `over by ${computedPaperTotal - targetTotalMarks} marks`}
                      ). Counts were not changed automatically.
                    </span>
                  </p>
                  {validSuggestions.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#2B4A73]">Suggested valid combinations:</span>
                      {validSuggestions.map((sug, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setOneMarkCount(sug.oneMark);
                            setTwoMarkCount(sug.twoMark);
                          }}
                          className="rounded-xl border border-[#0B3C7D] bg-white px-3 py-1 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
                        >
                          Use {sug.oneMark} × 1M + {sug.twoMark} × 2M
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-[#9A2E14]">
                      Not enough questions in the selected sessions to reach {targetTotalMarks} marks. Select more sessions or lower the target total.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!canGeneratePaper}
                onClick={() => handleGeneratePaper()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#093268] disabled:opacity-45 cursor-pointer"
              >
                <FilePlus2 className="h-4 w-4 text-[#FFC93C]" />
                <span>Generate Question Paper</span>
              </button>
              {generatedPaper && (
                <button
                  type="button"
                  disabled={!canGeneratePaper}
                  onClick={() => {
                    const nextSeed = paperShuffleSeed + 1;
                    setPaperShuffleSeed(nextSeed);
                    handleGeneratePaper(nextSeed);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0B3C7D] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] cursor-pointer"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Shuffle Questions</span>
                </button>
              )}
            </div>
          </div>

          {generatedPaper && (
            <div className="sh-card space-y-4 border-2 border-[#0B3C7D] bg-white p-5 sm:p-6">
              <SchoolDocumentHeader
                variant="paper"
                schoolName={paperHeaderMeta.schoolName}
                schoolAddress={paperHeaderMeta.schoolAddress}
                subtitle={paperHeaderMeta.titleLabel}
                metaLine={`${lessonMeta.classLabel} · ${lessonMeta.subject} · ${lessonMeta.textbook} · ${lessonMeta.unit} · Chapter ${lessonMeta.chapter} · ${paperHeaderMeta.dateLabel}`}
                logoSize={82}
              >
                <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void printQuestionBankHtml(
                        buildQuestionPaperHtml(generatedPaper, paperHeaderMeta)
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#FFC93C]" />
                    <span>Print Question Paper</span>
                  </button>
                  <button
                    type="button"
                    disabled={pdfBusy !== null}
                    onClick={async () => {
                      setPdfBusy('paper');
                      try {
                        await downloadQuestionBankPdf(
                          `class1-two-little-hands-question-paper.pdf`,
                          buildQuestionPaperHtml(generatedPaper, paperHeaderMeta)
                        );
                      } finally {
                        setPdfBusy(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#EEF5FF] disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{pdfBusy === 'paper' ? 'Preparing PDF...' : 'Download PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void printQuestionBankHtml(buildAnswerKeyHtml(generatedPaper, paperHeaderMeta))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFC93C] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print Answer Key</span>
                  </button>
                  <button
                    type="button"
                    disabled={pdfBusy !== null}
                    onClick={async () => {
                      setPdfBusy('key');
                      try {
                        await downloadQuestionBankPdf(
                          `class1-two-little-hands-answer-key.pdf`,
                          buildAnswerKeyHtml(generatedPaper, paperHeaderMeta)
                        );
                      } finally {
                        setPdfBusy(null);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FFC93C] bg-[#FFFDF4] px-3.5 py-2 text-xs font-extrabold text-[#8A5A00] hover:bg-[#FFF3BF] disabled:opacity-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{pdfBusy === 'key' ? 'Preparing PDF...' : 'Download Answer Key PDF'}</span>
                  </button>
                </div>
              </SchoolDocumentHeader>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-4 py-2.5 text-xs font-bold text-[#0B3C7D]">
                <div className="flex flex-wrap gap-4">
                  <span>Student Name: ______________________</span>
                  <span>Roll No.: _______</span>
                  <span>Date: {paperHeaderMeta.dateLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPaperAnswers((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#B9D5F7] bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D] cursor-pointer"
                >
                  {showPaperAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showPaperAnswers ? 'Hide Answer Key' : 'Preview Answer Key'}</span>
                </button>
              </div>

              <div className="space-y-3">
                {generatedPaper.map((q, idx) => (
                  <div key={`gp-${q.id}`} className="rounded-xl border border-[#D9E6F5] bg-white p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="whitespace-pre-line text-sm font-extrabold text-[#1D2B45]">
                        {idx + 1}. {q.questionText}
                      </p>
                      <span className="shrink-0 rounded-lg bg-[#EEF5FF] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D]">
                        {q.category === 'oral'
                          ? includeOralInTotal
                            ? `${oralMarksEach}M (Oral)`
                            : 'Oral'
                          : `${q.marks} ${q.marks === 1 ? 'Mark' : 'Marks'}`}
                      </span>
                    </div>
                    {q.imageUrl && (
                      <div className="mt-2.5 flex flex-col items-center rounded-xl border border-[#D9E6F5] bg-[#FAFCFF] p-2.5">
                        <img
                          src={q.imageUrl}
                          alt={q.imageCaption || q.questionText}
                          className="max-h-40 w-full max-w-[240px] rounded-lg object-contain"
                        />
                        {q.imageCaption && (
                          <span className="mt-1 text-[10px] font-bold text-[#5B6B85]">
                            {q.imageCaption}
                          </span>
                        )}
                      </div>
                    )}
                    {q.matchPairs && q.matchPairs.length > 0 && (
                      <div className="mt-2.5 overflow-hidden rounded-lg border border-[#B9D5F7]">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#EEF5FF] text-[#0B3C7D]">
                            <tr>
                              <th className="w-1/2 border-r border-[#B9D5F7] px-3 py-1.5 font-extrabold">
                                {q.matchHeaders?.[0] || 'Column A'}
                              </th>
                              <th className="w-1/2 px-3 py-1.5 font-extrabold">
                                {q.matchHeaders?.[1] || 'Column B'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#D9E6F5]">
                            {q.matchPairs.map((pair, pi) => (
                              <tr key={`gp-${q.id}-mp-${pi}`}>
                                <td className="border-r border-[#D9E6F5] px-3 py-2 font-bold text-[#0B3C7D]">
                                  {pi + 1}. {pair.left}
                                  <span className="float-right font-semibold text-[#64748B]">
                                    ( ___ )
                                  </span>
                                </td>
                                <td className="px-3 py-2 font-bold text-[#1D2B45]">
                                  {String.fromCharCode(97 + pi)}) {pair.right}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {q.options && q.options.length > 0 && (
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="text-xs font-semibold text-[#2B4A73]">
                            ☐ {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {showPaperAnswers && (
                      <div className="mt-2 rounded-lg bg-[#EEF5FF] px-3 py-1.5 text-xs font-bold text-[#0B3C7D]">
                        Answer: {q.correctAnswer}
                        {q.markingScheme ? ` — Scheme: ${q.markingScheme}` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT QUESTION MODAL */}
      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? 'Edit Question' : 'Add New Question'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3C7D]/50 p-4"
        >
          <form
            onSubmit={handleSaveQuestion}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto space-y-4 rounded-3xl border-2 border-[#0B3C7D] bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#E6EFF9] pb-3">
              <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                {formState.id ? 'Edit Question' : 'Add New Question'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg p-1.5 text-[#5B6B85] hover:bg-[#EEF5FF] hover:text-[#0B3C7D]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <p className="rounded-xl border border-[#E4572E] bg-[#FFF5F2] px-3 py-2 text-xs font-extrabold text-[#9A2E14]">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                  Category (Class 1 Max: 2 Marks)
                </label>
                <select
                  value={formState.category}
                  onChange={(e) => {
                    const cat = e.target.value as QBQuestionCategory;
                    setFormState((prev) => ({
                      ...prev,
                      category: cat,
                      questionType: defaultTypeForCategory(cat),
                    }));
                  }}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                >
                  <option value="oral">A. Oral Question (0 Marks)</option>
                  <option value="one_mark">B. 1 Mark Question</option>
                  <option value="two_marks">C. 2 Marks Question</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">Question Type</label>
                <select
                  value={formState.questionType}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      questionType: e.target.value as QBQuestionType,
                    }))
                  }
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                >
                  {typesForCategory(formState.category).map((t) => (
                    <option key={t} value={t}>
                      {QB_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">Related Session</label>
                <select
                  value={formState.sessionNumber}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    const s = sessions[num - 1];
                    setFormState((prev) => ({
                      ...prev,
                      sessionNumber: num,
                      textbookPage: s?.pages || prev.textbookPage,
                    }));
                  }}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                >
                  {sessions.map((s) => (
                    <option key={s.sceneId} value={s.sessionNumber}>
                      Session {s.sessionNumber}: {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                  Reference Tag (Optional)
                </label>
                <input
                  type="text"
                  value={formState.textbookPage}
                  onChange={(e) => setFormState((prev) => ({ ...prev, textbookPage: e.target.value }))}
                  placeholder="e.g., 1–2"
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">Question Text *</label>
              <textarea
                rows={3}
                value={formState.questionText}
                onChange={(e) => setFormState((prev) => ({ ...prev, questionText: e.target.value }))}
                placeholder="Write a clear, specific question without saying 'on page X'..."
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>

            {formState.category === 'one_mark' && (
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                  Options (Optional — one per line)
                </label>
                <textarea
                  rows={3}
                  value={formState.optionsText}
                  onChange={(e) => setFormState((prev) => ({ ...prev, optionsText: e.target.value }))}
                  placeholder={'hands\nlegs\neyes'}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                {formState.category === 'oral' ? 'Expected Answer *' : 'Correct Answer *'}
              </label>
              <input
                type="text"
                value={formState.correctAnswer}
                onChange={(e) => setFormState((prev) => ({ ...prev, correctAnswer: e.target.value }))}
                placeholder="Enter the correct or expected answer..."
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>

            {formState.category === 'two_marks' && (
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#8A5A00]">
                  Marking Scheme (1 + 1 Split)
                </label>
                <input
                  type="text"
                  value={formState.markingScheme}
                  onChange={(e) => setFormState((prev) => ({ ...prev, markingScheme: e.target.value }))}
                  placeholder="1 mark for first item + 1 mark for second item."
                  className="w-full rounded-xl border-2 border-[#F5D06B] bg-[#FFFDF4] px-3 py-2 text-xs font-bold text-[#5C4300]"
                />
              </div>
            )}

            {formState.category === 'oral' && (
              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#0B3C7D]">
                  Teacher Guidance / Hint (Optional)
                </label>
                <input
                  type="text"
                  value={formState.teacherGuidance}
                  onChange={(e) => setFormState((prev) => ({ ...prev, teacherGuidance: e.target.value }))}
                  placeholder="Short classroom tip or clue for this oral question..."
                  className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-[#E6EFF9] pt-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#5B6B85] hover:border-[#0B3C7D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={formSaving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5 text-[#FFC93C]" />
                <span>{formSaving ? 'Saving...' : 'Save Question'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* IN-APP DELETE CONFIRMATION MODAL */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Delete Question"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3C7D]/50 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border-2 border-[#0B3C7D] bg-white p-6 shadow-2xl">
            <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">Delete Question?</h3>
            <p className="text-sm font-semibold text-[#2B4A73]">
              Are you sure you want to remove this question from your school Question Bank?
            </p>
            <p className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3 text-xs font-bold text-[#1D2B45]">
              {pendingDelete.questionText}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDeleteQuestion()}
                className="rounded-xl bg-[#C23B1B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#9E2D13] disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IN-APP RESET PROGRESS MODAL */}
      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Reset Progress"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3C7D]/50 p-4"
        >
          <div className="w-full max-w-md space-y-4 rounded-3xl border-2 border-[#0B3C7D] bg-white p-6 shadow-2xl">
            <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">Reset Stars &amp; Marks?</h3>
            <p className="text-sm font-semibold text-[#2B4A73]">
              This will clear all saved practice answers, marks, and stars so you can solve the Question Bank fresh from the beginning.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2 text-xs font-extrabold text-[#5B6B85]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetAllProgress}
                className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#093268] cursor-pointer"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
