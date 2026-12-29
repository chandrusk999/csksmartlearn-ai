import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileDown,
  FileText,
  Image as ImageIcon,
  Printer,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { SCHOOL_HEADER_DEFAULT } from '../../data/class1EnglishIndex';
import {
  downloadAnswerKeyPdf,
  downloadAnswerKeyWord,
  downloadBlueprintPdf,
  downloadStudentPaperPdf,
  downloadStudentPaperWord,
  printStudentPaperDirect,
} from '../../utils/class1EnglishExport';
import type { GeneratedEnglishPaper } from '../../utils/class1EnglishPaperEngine';
import type { ImageFocusCrop } from '../../utils/tieredUnitTestBuilder';
import {
  buildFaSaExamPaper,
  FA_MARK_OPTIONS,
  getSuggestedDuration,
  isLowerClassName,
  SA_MARK_OPTIONS,
  type ExamAssessmentType,
  type ExamSourceLessonPackage,
} from '../../utils/faSaExamBuilder';
import {
  deleteSavedExamPaper,
  saveExamPaperToBank,
  type SavedPaperRecord,
} from '../../services/generatedPapersService';

/** Renders a focused/cropped picture matching the exact PDF & Word export framing. */
function PaperPictureThumb({
  imageUrl,
  focus,
  alt,
  className = 'h-20 w-28',
}: {
  imageUrl: string;
  focus?: ImageFocusCrop;
  alt: string;
  className?: string;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !focus || focus.zoom <= 1.05) return;
    let alive = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!alive || !canvasRef.current) return;
      const outW = 320;
      const outH = 240;
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const z = Math.min(4.6, Math.max(1.2, focus.zoom));
      const sw = img.naturalWidth / z;
      const sh = img.naturalHeight / z;
      const cx = (focus.x / 100) * img.naturalWidth;
      const cy = (focus.y / 100) * img.naturalHeight;
      const sx = Math.min(img.naturalWidth - sw, Math.max(0, cx - sw / 2));
      const sy = Math.min(img.naturalHeight - sh, Math.max(0, cy - sh / 2));
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
      if (focus.showHighlight) {
        const rx = ((cx - sx) / sw) * outW;
        const ry = ((cy - sy) / sh) * outH;
        const clampedX = Math.min(outW - 34, Math.max(34, rx));
        const clampedY = Math.min(outH - 34, Math.max(34, ry));
        ctx.save();
        ctx.beginPath();
        ctx.arc(clampedX, clampedY, 48, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.14)';
        ctx.fill();
        ctx.lineWidth = 8;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#E11D48';
        ctx.stroke();
        ctx.restore();
      }
    };
    img.src = imageUrl;
    return () => {
      alive = false;
    };
  }, [imageUrl, focus]);

  if (focus && focus.zoom > 1.05) {
    return (
      <canvas
        ref={canvasRef}
        aria-label={alt}
        className={`${className} shrink-0 rounded-lg border border-slate-300 bg-slate-50 object-cover`}
      />
    );
  }
  return (
    <img
      src={imageUrl}
      alt={alt}
      className={`${className} shrink-0 rounded-lg border border-slate-300 bg-slate-50 object-cover`}
    />
  );
}

export interface UnitLessonGroup {
  unitKey: string;
  unitNumber: number;
  unitTitle: string;
  lessons: ExamSourceLessonPackage[];
}

interface FaSaExamBuilderPanelProps {
  examType: ExamAssessmentType;
  classId: string;
  classNameEn: string;
  subjectId: string;
  subjectNameEn: string;
  isKannada: boolean;
  isUiKannada: boolean;
  unitGroups: UnitLessonGroup[];
  onSavedOrPublished?: (record: SavedPaperRecord) => void;
  initialPaper?: GeneratedEnglishPaper | null;
}

export function FaSaExamBuilderPanel({
  examType,
  classId,
  classNameEn,
  subjectId,
  subjectNameEn,
  isKannada,
  isUiKannada,
  unitGroups,
  onSavedOrPublished,
  initialPaper = null,
}: FaSaExamBuilderPanelProps) {
  const { firebaseUser, profile } = useAuth();
  const { showToast } = useToast();

  const markOptions = examType === 'FA' ? FA_MARK_OPTIONS : SA_MARK_OPTIONS;
  const [selectedMarks, setSelectedMarks] = useState<number>(examType === 'FA' ? 20 : 40);
  const [schoolName, setSchoolName] = useState<string>(
    profile?.schoolName || SCHOOL_HEADER_DEFAULT.schoolName
  );
  const [schoolAddress, setSchoolAddress] = useState<string>(
    profile?.schoolAddress || ''
  );
  const [examTitle, setExamTitle] = useState<string>(
    examType === 'FA' ? 'FA-1 Examination' : 'SA-1 Examination'
  );
  const [paperDate, setPaperDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [durationLabel, setDurationLabel] = useState<string>(() =>
    getSuggestedDuration(examType === 'FA' ? 20 : 40).label
  );

  const allLessons = useMemo(
    () => unitGroups.flatMap((g) => g.lessons),
    [unitGroups]
  );

  const [selectedLessonIds, setSelectedLessonIds] = useState<string[]>(() =>
    allLessons.slice(0, Math.min(3, allLessons.length)).map((l) => l.lessonId)
  );
  const isLowerClass = isLowerClassName(classNameEn);
  const [includePictures, setIncludePictures] = useState<boolean>(() => isLowerClass);
  const [seed, setSeed] = useState<number>(101);
  const [paper, setPaper] = useState<GeneratedEnglishPaper | null>(initialPaper);
  const [showInitialPaper, setShowInitialPaper] = useState<boolean>(Boolean(initialPaper));
  const [previewTab, setPreviewTab] = useState<'paper' | 'answer_key' | 'blueprint'>('paper');
  const [savingStatus, setSavingStatus] = useState<'idle' | 'draft' | 'published'>('idle');
  const [exporting, setExporting] = useState<string | null>(null);
  const [publishedBadge, setPublishedBadge] = useState<'draft' | 'published' | null>(null);

  // Sync when a saved paper is opened
  useEffect(() => {
    if (initialPaper) {
      setShowInitialPaper(true);
      setPaper(initialPaper);
      setSelectedMarks(initialPaper.targetMarks || (examType === 'FA' ? 20 : 40));
      setExamTitle(initialPaper.title || (examType === 'FA' ? 'FA-1 Examination' : 'SA-1 Examination'));
      setSchoolName(initialPaper.schoolName || profile?.schoolName || SCHOOL_HEADER_DEFAULT.schoolName);
      setSchoolAddress(initialPaper.schoolAddress || profile?.schoolAddress || '');
      if (initialPaper.paperDate) setPaperDate(initialPaper.paperDate);
      if (initialPaper.timeLabel) setDurationLabel(initialPaper.timeLabel);
      if (initialPaper.selectedLessonKeys?.length) {
        setSelectedLessonIds(initialPaper.selectedLessonKeys);
      }
    } else {
      setShowInitialPaper(false);
    }
  }, [initialPaper, examType, profile?.schoolName, profile?.schoolAddress]);

  // Sync defaults cleanly when examType / class / subject switches (only if not viewing reopened paper)
  useEffect(() => {
    if (initialPaper) return;
    const nextMarks = examType === 'FA' ? 20 : 40;
    setSelectedMarks(nextMarks);
    setExamTitle(examType === 'FA' ? 'FA-1 Examination' : 'SA-1 Examination');
    setDurationLabel(getSuggestedDuration(nextMarks).label);
    setIncludePictures(isLowerClassName(classNameEn));
    setPublishedBadge(null);
  }, [examType, classId, subjectId, classNameEn, initialPaper]);

  useEffect(() => {
    if (showInitialPaper) return;
    const validIds = new Set(allLessons.map((l) => l.lessonId));
    setSelectedLessonIds((prev) => {
      const kept = prev.filter((id) => validIds.has(id));
      if (kept.length > 0) return kept;
      return allLessons
        .slice(0, Math.min(examType === 'FA' ? 2 : 4, allLessons.length))
        .map((l) => l.lessonId);
    });
  }, [allLessons, examType, showInitialPaper]);

  // Keep paper generated automatically on selection / metadata changes
  useEffect(() => {
    if (showInitialPaper && initialPaper) {
      setPaper(initialPaper);
      return;
    }
    const chosen = allLessons.filter((l) => selectedLessonIds.includes(l.lessonId));
    if (chosen.length === 0) {
      setPaper(null);
      return;
    }
    const built = buildFaSaExamPaper({
      examType,
      targetMarks: selectedMarks,
      classId,
      className: classNameEn,
      subjectId,
      subjectName: subjectNameEn,
      schoolName,
      schoolAddress,
      examTitle,
      paperDate,
      durationLabel,
      isKannada,
      includePictures,
      selectedLessons: chosen,
      seed,
    });
    setPaper(built);
  }, [
    examType,
    selectedMarks,
    classId,
    classNameEn,
    subjectId,
    subjectNameEn,
    schoolName,
    schoolAddress,
    examTitle,
    paperDate,
    durationLabel,
    isKannada,
    includePictures,
    allLessons,
    selectedLessonIds,
    seed,
    showInitialPaper,
    initialPaper,
  ]);

  const handleToggleLesson = (lessonId: string) => {
    setShowInitialPaper(false);
    setPublishedBadge(null);
    setSelectedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleToggleUnit = (group: UnitLessonGroup) => {
    setShowInitialPaper(false);
    setPublishedBadge(null);
    const ids = group.lessons.map((l) => l.lessonId);
    const allChecked = ids.every((id) => selectedLessonIds.includes(id));
    if (allChecked) {
      setSelectedLessonIds((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelectedLessonIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleSelectMarks = (m: number) => {
    setShowInitialPaper(false);
    setSelectedMarks(m);
    setDurationLabel(getSuggestedDuration(m).label);
    setPublishedBadge(null);
  };

  const handleSaveOrPublish = async (status: 'draft' | 'published') => {
    if (!paper) return;
    setSavingStatus(status);
    try {
      const saved = await saveExamPaperToBank({
        paper: { ...paper, schoolName, schoolAddress: schoolAddress.trim() || undefined, title: examTitle, timeLabel: durationLabel, paperDate },
        classId,
        subjectId,
        examType,
        status,
        teacherUid: firebaseUser?.uid || null,
      });
      setPublishedBadge(status);
      onSavedOrPublished?.(saved);
      showToast(
        status === 'published'
          ? `${examTitle} (${selectedMarks} marks) published successfully!`
          : `${examTitle} saved as draft.`,
        'success'
      );
    } catch {
      showToast('Could not save paper. Please try again.', 'error');
    } finally {
      setSavingStatus('idle');
    }
  };

  const handleExport = async (kind: 'pdf' | 'word' | 'print' | 'key_pdf' | 'key_word' | 'bp_pdf') => {
    if (!paper) return;
    setExporting(kind);
    try {
      const ready: GeneratedEnglishPaper = {
        ...paper,
        schoolName,
        schoolAddress: schoolAddress.trim() || undefined,
        title: examTitle,
        timeLabel: durationLabel,
        paperDate,
      };
      if (kind === 'pdf') await downloadStudentPaperPdf(ready, '2page', true);
      else if (kind === 'word') await downloadStudentPaperWord(ready, '2page', true);
      else if (kind === 'print') await printStudentPaperDirect(ready, '2page', true);
      else if (kind === 'key_pdf') downloadAnswerKeyPdf(ready);
      else if (kind === 'key_word') downloadAnswerKeyWord(ready);
      else if (kind === 'bp_pdf') downloadBlueprintPdf(ready);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* LEFT CONTROL PANEL: Marks, Metadata & Multi-Unit / Multi-Lesson Checkboxes */}
      <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span
              className={`inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${
                examType === 'FA'
                  ? 'bg-indigo-50 text-indigo-800'
                  : 'bg-amber-50 text-amber-800'
              }`}
            >
              {examType === 'FA' ? 'Formative Assessment (FA)' : 'Summative Assessment (SA)'}
            </span>
            <h2 className="mt-1 text-base font-extrabold text-[#0B1F3A]">
              {examType} Exam Paper Builder
            </h2>
          </div>
          {publishedBadge && (
            <span
              className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold uppercase ${
                publishedBadge === 'published'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {publishedBadge}
            </span>
          )}
        </div>

        {/* Marks Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
            {isUiKannada
              ? `1. ${examType} ಪರೀಕ್ಷೆಯ ಅಂಕಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ`
              : `1. Select ${examType} Total Marks`}
          </label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
            {markOptions.map((m) => {
              const active = selectedMarks === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleSelectMarks(m)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-[#0B1F3A] hover:border-[#0B3C7D]'
                  }`}
                >
                  {m} Marks
                </button>
              );
            })}
          </div>
          <label className="mt-2 flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-bold text-[#0B1F3A] hover:border-[#0B3C7D]/50">
            <input
              type="checkbox"
              checked={includePictures}
              onChange={(e) => {
                setShowInitialPaper(false);
                setPublishedBadge(null);
                setIncludePictures(e.target.checked);
              }}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#0B3C7D]"
            />
            <span className="flex flex-col">
              <span className="inline-flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-[#0B3C7D]" />
                {isUiKannada
                  ? 'ಚಿತ್ರ ಆಧಾರಿತ ಪ್ರಶ್ನೆಗಳನ್ನು ಸೇರಿಸಿ'
                  : 'Include Picture-Based Questions'}
              </span>
              <span className="mt-0.5 text-[10px] font-medium text-slate-500">
                {isLowerClass
                  ? isUiKannada
                    ? 'ಕೆಳ ತರಗತಿಗಳಿಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಆನ್ ಆಗಿದೆ'
                    : 'Auto-enabled for lower classes (LKG–Class 4)'
                  : isUiKannada
                    ? 'ಚಿತ್ರಗಳೊಂದಿಗೆ ಪ್ರಶ್ನೆಗಳನ್ನು ಸೇರಿಸಲು ಆಯ್ಕೆ ಮಾಡಿ'
                    : 'Optional visual questions with images'}
              </span>
            </span>
          </label>
        </div>

        {/* Exam Metadata */}
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isUiKannada ? 'ಪರೀಕ್ಷೆಯ ಹೆಸರು' : 'Exam Title'}
            </label>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder={examType === 'FA' ? 'FA-1 Examination' : 'SA-1 Examination'}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-[#0B1F3A] focus:border-[#0B3C7D] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isUiKannada ? 'ಶಾಲೆಯ ಹೆಸರು' : 'School Name'}
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#0B3C7D] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isUiKannada ? 'ಶಾಲೆಯ ವಿಳಾಸ' : 'School Address'}
            </label>
            <input
              type="text"
              maxLength={300}
              value={schoolAddress}
              onChange={(e) => setSchoolAddress(e.target.value)}
              placeholder="e.g. Taluk-Yallapur Education District-Sirsi (U.K)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#0B3C7D] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                {isUiKannada ? 'ದಿನಾಂಕ' : 'Exam Date'}
              </label>
              <input
                type="date"
                value={paperDate}
                onChange={(e) => setPaperDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                {isUiKannada ? 'ಸಮಯ' : 'Duration'}
              </label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold text-[#0B1F3A] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Multi-Unit & Multi-Lesson Selector */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
              {isUiKannada
                ? `2. ಘಟಕ & ಪಾಠಗಳನ್ನು ಆರಿಸಿ (${selectedLessonIds.length}/${allLessons.length})`
                : `2. Select Units & Lessons (${selectedLessonIds.length}/${allLessons.length})`}
            </label>
            <div className="flex items-center gap-2 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setShowInitialPaper(false);
                  setPublishedBadge(null);
                  setSelectedLessonIds(allLessons.map((l) => l.lessonId));
                }}
                className="text-blue-700 hover:underline"
              >
                All
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => {
                  setShowInitialPaper(false);
                  setPublishedBadge(null);
                  setSelectedLessonIds([]);
                }}
                className="text-slate-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {unitGroups.map((group) => {
              const unitLessonIds = group.lessons.map((l) => l.lessonId);
              const checkedCount = unitLessonIds.filter((id) =>
                selectedLessonIds.includes(id)
              ).length;
              const allChecked = unitLessonIds.length > 0 && checkedCount === unitLessonIds.length;
              return (
                <div
                  key={group.unitKey}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-2.5"
                >
                  <label className="flex cursor-pointer items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-xs font-extrabold text-[#0B1F3A]">
                      <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={() => handleToggleUnit(group)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#0B3C7D]"
                      />
                      <span>
                        Unit {group.unitNumber}: {group.unitTitle}
                      </span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 tabular-nums">
                      {checkedCount}/{unitLessonIds.length}
                    </span>
                  </label>
                  <div className="mt-2 space-y-1.5 pl-6">
                    {group.lessons.map((les) => {
                      const checked = selectedLessonIds.includes(les.lessonId);
                      return (
                        <label
                          key={les.lessonId}
                          className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-slate-700 hover:text-[#0B3C7D]"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleLesson(les.lessonId)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-[#0B3C7D]"
                          />
                          <span>{les.lessonTitle}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          disabled={selectedLessonIds.length === 0}
          onClick={() => {
            setShowInitialPaper(false);
            setSeed((s) => s + 17);
            setPublishedBadge(null);
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0B3C7D] bg-[#F4F9FF] px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] transition hover:bg-[#E6EFF9] disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{isUiKannada ? 'ಹೊಸ ಪ್ರಶ್ನೆ ಸೆಟ್ ರಚಿಸಿ' : 'Shuffle / Regenerate Paper'}</span>
        </button>
      </aside>

      {/* RIGHT PREVIEW, PUBLISH & EXPORT PANEL */}
      <div className="space-y-4 xl:col-span-8">
        {!paper ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-bold text-slate-700">
              {isUiKannada
                ? 'ಪ್ರಶ್ನೆಪತ್ರಿಕೆ ರಚಿಸಲು ಕನಿಷ್ಠ ಒಂದು ಪಾಠವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.'
                : 'Select at least one unit or lesson on the left to build your exam paper.'}
            </p>
          </div>
        ) : (
          <>
            {/* Action Toolbar: Publish, Save Draft, PDF, Word, Print, Answer Key */}
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {paper.totalMarks} / {paper.targetMarks} Marks
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {paper.validation.totalQuestions} questions · {paper.selectedLessonTitles.length} lesson(s)
                    {(() => {
                      const picCount = paper.groups.reduce(
                        (sum, g) => sum + g.items.filter((it) => Boolean(it.imageUrl)).length,
                        0
                      );
                      return picCount > 0 ? ` · ${picCount} picture Qs` : '';
                    })()}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingStatus !== 'idle'}
                    onClick={() => handleSaveOrPublish('draft')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{savingStatus === 'draft' ? 'Saving…' : 'Save Draft'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingStatus !== 'idle'}
                    onClick={() => handleSaveOrPublish('published')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{savingStatus === 'published' ? 'Publishing…' : 'Publish Paper'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('pdf')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exporting === 'pdf' ? 'Building PDF…' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('word')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-blue-100 disabled:opacity-60"
                >
                  <FileDown className="h-3.5 w-3.5" />
                  <span>{exporting === 'word' ? 'Building Word…' : 'Download Word'}</span>
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('print')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print</span>
                </button>
                <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:inline-block" />
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('key_pdf')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  Answer Key PDF
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('key_word')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  Answer Key Word
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport('bp_pdf')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                >
                  Blueprint PDF
                </button>
              </div>
            </div>

            {/* Preview Mode Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
              {([
                ['paper', 'Question Paper Preview'],
                ['answer_key', 'Answer Key'],
                ['blueprint', 'Blueprint'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreviewTab(key)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                    previewTab === key
                      ? 'bg-[#0B3C7D] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* PAPER PREVIEW */}
            {previewTab === 'paper' && (
              <div className="space-y-5 rounded-2xl border border-slate-300 bg-white p-6 shadow-sm sm:p-8">
                {/* Centered School Header (Logo -> Name -> Address) */}
                <div className="space-y-3 border-b-2 border-slate-900 pb-3">
                  <SchoolDocumentHeader
                    variant="paper"
                    schoolName={schoolName}
                    schoolAddress={schoolAddress}
                    subtitle={examTitle}
                    logoSize={80}
                    className="!border-b-0 !pb-0"
                  />
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-300 pt-2 text-left text-xs font-semibold text-slate-800 sm:grid-cols-4">
                    <span>Class: {paper.className}</span>
                    <span>Subject: {paper.subjectName}</span>
                    <span>Time: {durationLabel}</span>
                    <span className="sm:text-right">Max. Marks: {paper.totalMarks}</span>
                  </div>
                </div>

                {/* Question Groups */}
                <div className="space-y-6">
                  {paper.groups.map((grp) => (
                    <div key={grp.heading} className="space-y-3">
                      <div className="flex items-center justify-between border-y border-slate-400 bg-slate-100 px-3 py-1.5 text-sm font-extrabold text-slate-900">
                        <span>
                          {grp.heading}. {grp.instruction}
                        </span>
                        <span className="shrink-0 tabular-nums">{grp.totalMarks} Marks</span>
                      </div>
                      <div className="space-y-3 pl-1">
                        {grp.items.map((q) => (
                          <div key={q.id} className="space-y-1.5 border-b border-dashed border-slate-200 pb-2.5">
                            <div className="flex items-start gap-3">
                              {q.imageUrl && (
                                <PaperPictureThumb
                                  imageUrl={q.imageUrl}
                                  focus={q.imageFocus}
                                  alt={q.imageCaption || 'Question picture'}
                                  className="h-20 w-28"
                                />
                              )}
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex items-start justify-between gap-3">
                                  <p className="text-[15px] font-medium leading-relaxed text-slate-900">
                                    <strong className="mr-1.5">{q.questionNumber}.</strong>
                                    {q.prompt}
                                  </p>
                                  <span className="shrink-0 text-xs font-bold text-slate-600 tabular-nums">
                                    [{q.marks}]
                                  </span>
                                </div>
                                {q.options && q.options.length > 0 && (
                                  <div className="flex flex-wrap gap-x-5 gap-y-1 pl-1 text-sm text-slate-800">
                                    {q.options.map((opt, idx) => (
                                      <span key={idx}>
                                        □ {String.fromCharCode(97 + idx)}) {opt}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {q.matchPairs && q.matchPairs.length > 0 && (
                                  <table className="w-full border-collapse border border-slate-400 text-xs">
                                    <thead>
                                      <tr className="bg-slate-50">
                                        <th className="border border-slate-400 px-2.5 py-1.5 text-left">Column A</th>
                                        <th className="border border-slate-400 px-2.5 py-1.5 text-center">Ans</th>
                                        <th className="border border-slate-400 px-2.5 py-1.5 text-left">Column B</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {q.matchPairs.map((pair, idx) => (
                                        <tr key={idx}>
                                          <td className="border border-slate-400 px-2.5 py-1.5">
                                            <div className="flex items-center gap-2">
                                              {pair.imageUrl && (
                                                <PaperPictureThumb
                                                  imageUrl={pair.imageUrl}
                                                  focus={pair.imageFocus}
                                                  alt={pair.left}
                                                  className="h-9 w-12"
                                                />
                                              )}
                                              <span>
                                                {idx + 1}. {pair.left}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="border border-slate-400 px-2.5 py-1.5 text-center">( &nbsp;&nbsp; )</td>
                                          <td className="border border-slate-400 px-2.5 py-1.5">
                                            {String.fromCharCode(97 + idx)}) {pair.right}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                )}
                                {(!q.options || q.options.length === 0) &&
                                  (!q.matchPairs || q.matchPairs.length === 0) && (
                                    <div className="space-y-4 pt-2">
                                      {Array.from({ length: Math.min(3, q.linesForAnswer || 1) }).map(
                                        (_, li) => (
                                          <div key={li} className="border-b border-dotted border-slate-400" />
                                        )
                                      )}
                                    </div>
                                  )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ANSWER KEY */}
            {previewTab === 'answer_key' && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="border border-slate-200 px-3 py-2">Q.No</th>
                      <th className="border border-slate-200 px-3 py-2">Section</th>
                      <th className="border border-slate-200 px-3 py-2">Answer</th>
                      <th className="border border-slate-200 px-3 py-2">Lesson</th>
                      <th className="border border-slate-200 px-3 py-2 text-right">Marks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paper.groups.flatMap((g) =>
                      g.items.map((q) => (
                        <tr key={q.id}>
                          <td className="border border-slate-200 px-3 py-2 font-bold">{q.questionNumber}</td>
                          <td className="border border-slate-200 px-3 py-2">{g.heading}</td>
                          <td className="border border-slate-200 px-3 py-2 font-semibold text-slate-900">
                            {q.correctAnswer}
                          </td>
                          <td className="border border-slate-200 px-3 py-2 text-slate-600">{q.lessonTitle}</td>
                          <td className="border border-slate-200 px-3 py-2 text-right font-bold tabular-nums">
                            {q.marks}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* BLUEPRINT */}
            {previewTab === 'blueprint' && (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700">
                      <th className="border border-slate-200 px-3 py-2">Main Q.NO</th>
                      <th className="border border-slate-200 px-3 py-2">Sub-Questions</th>
                      <th className="border border-slate-200 px-3 py-2">Type</th>
                      <th className="border border-slate-200 px-3 py-2 text-right">Marks</th>
                      <th className="border border-slate-200 px-3 py-2 text-right">Weightage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paper.blueprint.map((row) => (
                      <tr key={row.mainQNo}>
                        <td className="border border-slate-200 px-3 py-2 font-bold">{row.mainQNo}</td>
                        <td className="border border-slate-200 px-3 py-2">{row.subQuestionNumbers}</td>
                        <td className="border border-slate-200 px-3 py-2">{row.questionType}</td>
                        <td className="border border-slate-200 px-3 py-2 text-right font-bold tabular-nums">
                          {row.marks}
                        </td>
                        <td className="border border-slate-200 px-3 py-2 text-right tabular-nums">
                          {row.weightagePercent.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Saved & Published papers list for all classes & subjects. */
export function SavedExamPapersBankPanel({
  records,
  loading,
  classLookup,
  subjectLookup,
  onOpenPaper,
  onDeleted,
  onPublishToggle,
}: {
  records: SavedPaperRecord[];
  loading: boolean;
  classLookup: Map<string, string>;
  subjectLookup: Map<string, string>;
  onOpenPaper: (rec: SavedPaperRecord) => void;
  onDeleted: (id: string) => void;
  onPublishToggle: (rec: SavedPaperRecord) => Promise<void>;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);

  if (loading) {
    return <div className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white" />;
  }

  if (records.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <FileText className="mx-auto h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm font-bold text-slate-700">
          No saved or published FA/SA Exam papers yet.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Build an FA or SA Exam paper and click Publish Paper or Save Draft to store it here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {records.map((rec) => {
        const clsName = classLookup.get(rec.classId) || rec.classId;
        const subjName = subjectLookup.get(rec.subjectId) || rec.subjectId;
        const isPub = rec.status === 'published';
        return (
          <div
            key={rec.id}
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      isPub
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isPub ? 'Published' : 'Draft'}
                  </span>
                  {rec.examType && (
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-[#0B3C7D]">
                      {rec.examType} Exam
                    </span>
                  )}
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                    {rec.totalMarks} Marks
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold text-[#0B1F3A]">{rec.title}</h3>
                <p className="text-xs text-slate-500">
                  {clsName} · {subjName} · {rec.paperDate} · {rec.lessonTitles.length} lesson(s)
                </p>
              </div>
              <button
                type="button"
                aria-label="Delete saved paper"
                onClick={async () => {
                  setBusyId(rec.id);
                  try {
                    await deleteSavedExamPaper(rec.id);
                    onDeleted(rec.id);
                  } finally {
                    setBusyId(null);
                  }
                }}
                disabled={busyId === rec.id}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
              <button
                type="button"
                onClick={() => onOpenPaper(rec)}
                className="rounded-lg bg-[#0B3C7D] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#093268]"
              >
                Open
              </button>
              <button
                type="button"
                onClick={() => downloadStudentPaperPdf(rec.paper, '2page', true)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3 w-3" /> PDF
              </button>
              <button
                type="button"
                onClick={() => downloadStudentPaperWord(rec.paper, '2page', true)}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0B3C7D] hover:bg-blue-100"
              >
                <FileDown className="h-3 w-3" /> Word
              </button>
              <button
                type="button"
                onClick={() => printStudentPaperDirect(rec.paper, '2page', true)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3 w-3" /> Print
              </button>
              <button
                type="button"
                disabled={busyId === rec.id}
                onClick={async () => {
                  setBusyId(rec.id);
                  try {
                    await onPublishToggle(rec);
                  } finally {
                    setBusyId(null);
                  }
                }}
                className="ml-auto rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
              >
                {isPub ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
