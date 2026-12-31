import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Star,
  X,
} from 'lucide-react';
import {
  LBA_PDF_URL,
  type LbaChapterWorkbook,
  type LbaMainSection,
} from '../../../types/lbaWorkbook';
import { PdfPagePreview } from '../PdfPagePreview';
import { QuestionListenButton } from '../QuestionListenButton';
import { LbaQuestionCard, type LbaWbSavedEntry } from './LbaQuestionCard';

interface Class1LbaWorkbookModuleProps {
  workbook: LbaChapterWorkbook;
  studentId?: string;
  onContinueToUnitTest?: () => void;
}

export function Class1LbaWorkbookModule({
  workbook,
  studentId,
  onContinueToUnitTest,
}: Class1LbaWorkbookModuleProps) {
  const storageKey = `smartlearn_c1_lba_wb_v1_${studentId || 'guest'}_${workbook.lessonKey}`;

  const [activePart, setActivePart] = useState<'A' | 'B'>('A');
  const [activePartASectionId, setActivePartASectionId] = useState<string>(
    workbook.partA[0]?.id || ''
  );
  const [activePartBSectionId, setActivePartBSectionId] = useState<string>(
    workbook.partB[0]?.id || ''
  );
  const [showAllAnswers, setShowAllAnswers] = useState(false);
  const [showAnswerKeyModal, setShowAnswerKeyModal] = useState(false);
  const [answerPdfPage, setAnswerPdfPage] = useState(workbook.answerStartPdfPage);
  const [savedMap, setSavedMap] = useState<Record<string, LbaWbSavedEntry>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, LbaWbSavedEntry>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setActivePart('A');
    setActivePartASectionId(workbook.partA[0]?.id || '');
    setActivePartBSectionId(workbook.partB[0]?.id || '');
    setShowAllAnswers(false);
    setAnswerPdfPage(workbook.answerStartPdfPage);
    try {
      const raw = window.localStorage.getItem(storageKey);
      setSavedMap(raw ? (JSON.parse(raw) as Record<string, LbaWbSavedEntry>) : {});
    } catch {
      setSavedMap({});
    }
  }, [workbook.lessonKey, storageKey]);

  const handleMark = (itemId: string, entry: LbaWbSavedEntry) => {
    setSavedMap((prev) => {
      const next = { ...prev, [itemId]: entry };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const countSectionDone = (sec: LbaMainSection) =>
    sec.items.filter((it) => savedMap[it.id]?.done).length;

  const partAStats = useMemo(() => {
    const total = workbook.partA.reduce((acc, s) => acc + s.items.length, 0);
    const done = workbook.partA.reduce((acc, s) => acc + countSectionDone(s), 0);
    return { total, done };
  }, [workbook.partA, savedMap]);

  const partBStats = useMemo(() => {
    const total = workbook.partB.reduce((acc, s) => acc + s.items.length, 0);
    const done = workbook.partB.reduce((acc, s) => acc + countSectionDone(s), 0);
    return { total, done };
  }, [workbook.partB, savedMap]);

  const totalInteractive = partAStats.total + partBStats.total;
  const totalDone = partAStats.done + partBStats.done;

  const workbookTopRef = useRef<HTMLDivElement | null>(null);
  const scrollToWorkbookTop = () => {
    requestAnimationFrame(() => {
      workbookTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const activePartAIndex = Math.max(
    0,
    workbook.partA.findIndex((s) => s.id === activePartASectionId)
  );
  const activePartASection = workbook.partA[activePartAIndex] || workbook.partA[0];

  const activePartBIndex = Math.max(
    0,
    workbook.partB.findIndex((s) => s.id === activePartBSectionId)
  );
  const activePartBSection = workbook.partB[activePartBIndex] || workbook.partB[0];

  const renderSectionNavBar = (
    part: 'A' | 'B',
    sections: LbaMainSection[],
    index: number
  ) => {
    const current = sections[index];
    if (!current) return null;
    const done = countSectionDone(current);
    const allDone = done === current.items.length && current.items.length > 0;
    const prevSec = index > 0 ? sections[index - 1] : null;
    const nextSec = index < sections.length - 1 ? sections[index + 1] : null;

    const handlePrev = () => {
      if (prevSec) {
        if (part === 'A') setActivePartASectionId(prevSec.id);
        else setActivePartBSectionId(prevSec.id);
      } else if (part === 'B' && workbook.partA.length > 0) {
        setActivePart('A');
        setActivePartASectionId(workbook.partA[workbook.partA.length - 1].id);
      }
      scrollToWorkbookTop();
    };

    const handleNext = () => {
      if (nextSec) {
        if (part === 'A') setActivePartASectionId(nextSec.id);
        else setActivePartBSectionId(nextSec.id);
        scrollToWorkbookTop();
      } else if (part === 'A' && workbook.partB.length > 0) {
        setActivePart('B');
        setActivePartBSectionId(workbook.partB[0].id);
        scrollToWorkbookTop();
      } else if (part === 'B' && onContinueToUnitTest) {
        onContinueToUnitTest();
      }
    };

    const hasPrev = Boolean(prevSec || (part === 'B' && workbook.partA.length > 0));
    const hasNext = Boolean(
      nextSec ||
        (part === 'A' && workbook.partB.length > 0) ||
        (part === 'B' && onContinueToUnitTest)
    );

    const prevLabel = prevSec
      ? `Previous: ${prevSec.qLabel}`
      : part === 'B'
        ? 'Back to Part A'
        : 'Previous';

    const nextLabel = nextSec
      ? `Next: ${nextSec.qLabel} · ${nextSec.shortTabLabel}`
      : part === 'A'
        ? 'Next: Go to Part B'
        : 'Next: Unit Test';

    return (
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFF9] pt-4">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={handlePrev}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-xs font-extrabold text-[#0B3C7D] transition hover:border-[#0B3C7D] hover:bg-[#EEF6FF] disabled:opacity-40 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{prevLabel}</span>
        </button>

        <span
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold tabular-nums ${
            allDone
              ? 'bg-[#E3F6E7] text-[#14532D]'
              : 'bg-[#EEF4FF] text-[#0B3C7D]'
          }`}
        >
          {allDone && <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />}
          {allDone
            ? `${current.qLabel} Complete! (${done}/${current.items.length})`
            : `${current.qLabel}: ${done}/${current.items.length} Solved`}
        </span>

        {hasNext && (
          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition sm:text-sm ${
              allDone
                ? 'bg-[#2E9E4A] text-white shadow-sm hover:bg-[#25853d]'
                : 'bg-[#0B3C7D] text-white hover:bg-[#093268]'
            }`}
          >
            <span>{nextLabel}</span>
            <ArrowRight className="h-4 w-4 text-[#FFC93C]" />
          </button>
        )}
      </div>
    );
  };

  const renderSectionContent = (section: LbaMainSection, showSectionHeader = true) => {
    const done = countSectionDone(section);
    return (
      <div
        key={section.id}
        id={`lba-sec-${section.id}`}
        className="sh-card space-y-4 p-4 sm:p-6"
      >
        {showSectionHeader && (
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6EFF9] pb-3.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#0B3C7D] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  Part {section.part} · {section.qLabel}
                </span>
                {section.marksPerItem && (
                  <span className="rounded-lg bg-[#FFF3D1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#8A5A00]">
                    {section.marksPerItem}
                  </span>
                )}
                {section.objectiveTag && (
                  <span className="text-[11px] font-bold text-[#64748B]">
                    {section.objectiveTag}
                  </span>
                )}
              </div>
              <h3 className="sh-display mt-1.5 text-lg font-extrabold text-[#0B3C7D] sm:text-xl">
                {section.title}
              </h3>
              <p className="mt-0.5 text-xs font-semibold text-[#5B6B85] sm:text-sm">
                {section.instructions}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <QuestionListenButton
                text={`${section.title}. ${section.instructions}`}
                compact
              />
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#E3F6E7] px-3 py-1 text-xs font-extrabold text-[#14532D] tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E4A]" />
                {done}/{section.items.length}
              </span>
            </div>
          </div>
        )}

        {/* Section-level High-Res Illustration (Full, uncropped) */}
        {section.visualImageUrl ? (
          <div className="overflow-hidden rounded-2xl border-2 border-[#C7DCFA] bg-white p-2 sm:p-3">
            {section.visualCaption && (
              <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                {section.visualCaption}
              </p>
            )}
            <div className="flex justify-center overflow-hidden rounded-xl bg-white p-1">
              <img
                src={section.visualImageUrl}
                alt={section.visualCaption || section.title}
                referrerPolicy="no-referrer"
                className="h-auto w-full rounded-xl object-contain"
                style={{ maxWidth: section.visualMaxWidth ? `${section.visualMaxWidth}px` : '560px' }}
              />
            </div>
          </div>
        ) : section.visualCrop ? (
          <div className="overflow-hidden rounded-2xl border-2 border-[#C7DCFA] bg-white p-2 sm:p-3">
            {section.visualCrop.caption && (
              <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                {section.visualCrop.caption}
              </p>
            )}
            <div className="flex justify-center overflow-hidden rounded-xl bg-white">
              <PdfPagePreview
                pdfUrl={LBA_PDF_URL}
                pageNumber={section.visualCrop.page}
                crop={{
                  x: section.visualCrop.x,
                  y: section.visualCrop.y,
                  w: section.visualCrop.w,
                  h: section.visualCrop.h,
                }}
                alt={section.visualCrop.caption || section.title}
                maxWidth={section.visualCrop.maxWidth || 620}
                className="w-full max-w-2xl"
              />
            </div>
          </div>
        ) : null}

        {/* Section-level Reading Passage / Poem */}
        {section.passage && (
          <div className="rounded-2xl border border-[#C7DCFA] bg-[#F4F9FF] p-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                Read Aloud Passage
              </span>
              <QuestionListenButton text={section.passage} compact />
            </div>
            <p className="student-en whitespace-pre-line text-sm font-semibold leading-relaxed text-[#1D2B45] sm:text-[15px]">
              {section.passage}
            </p>
          </div>
        )}

        {/* Section-level Shared Word Box */}
        {section.wordBox && section.wordBox.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#FFC93C] bg-[#FFFDF2] px-4 py-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wide text-[#8A5A00]">
              Word Box:
            </span>
            {section.wordBox.map((w) => (
              <span
                key={w}
                className="rounded-lg border border-[#F5D67B] bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#0B3C7D]"
              >
                {w}
              </span>
            ))}
          </div>
        )}

        {/* Interactive Sub-Questions */}
        <div className="space-y-3">
          {section.items.map((item) => (
            <LbaQuestionCard
              key={item.id}
              item={item}
              sectionWordBox={section.wordBox}
              saved={savedMap[item.id]}
              forceShowAnswer={showAllAnswers}
              onMark={handleMark}
            />
          ))}
        </div>
      </div>
    );
  };

  const answerPagesList = [];
  for (let p = workbook.answerStartPdfPage; p <= workbook.answerEndPdfPage; p++) {
    answerPagesList.push(p);
  }

  return (
    <div ref={workbookTopRef} className="space-y-5 scroll-mt-4">
      {/* Chapter Header & Blueprint Summary */}
      <div className="sh-card space-y-4 bg-gradient-to-br from-white to-[#F4F9FF] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {workbook.unitTitle} · Official LBA Workbook ({workbook.questionPagesLabel})
            </p>
            <h2 className="sh-display mt-0.5 text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
              Chapter {workbook.chapterNumber}: {workbook.chapterTitle}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#5B6B85] sm:text-sm">
              Exact Part A &amp; Part B questions in interactive mode with Hints and Answer Key ({workbook.answerPagesLabel}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="sh-display inline-flex items-center gap-1.5 rounded-xl bg-[#E3F6E7] px-3.5 py-2 text-sm font-extrabold text-[#14532D] tabular-nums">
              <Star className="h-4 w-4 fill-[#FFC93C] text-[#D97706]" />
              {totalDone} / {totalInteractive} Solved
            </span>
            <button
              type="button"
              onClick={() => setShowAllAnswers((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                showAllAnswers
                  ? 'border-[#2E9E4A] bg-[#E3F6E7] text-[#14532D]'
                  : 'border-[#C7DCFA] bg-white text-[#0B3C7D] hover:bg-[#EEF6FF]'
              }`}
            >
              {showAllAnswers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showAllAnswers ? 'Hide All Answers' : 'Show All Answers'}
            </button>
            <button
              type="button"
              onClick={() => setShowAnswerKeyModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#FFC93C] bg-[#FFF8E1] px-3 py-2 text-xs font-extrabold text-[#8A5A00] hover:bg-[#FFF0B8]"
            >
              <FileText className="h-3.5 w-3.5" />
              Answer Key PDF
            </button>
          </div>
        </div>

        {/* Compact Blueprint Strip */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E6EFF9] pt-3 text-[11px] font-extrabold text-[#5B6B85]">
          <span className="rounded-lg bg-white px-2.5 py-1 text-[#0B3C7D]">
            Total Qs: {workbook.blueprint.total}
          </span>
          <span className="rounded-lg bg-[#EEF6FF] px-2.5 py-1 text-[#0B3C7D]">
            Easy: {workbook.blueprint.easy}
          </span>
          <span className="rounded-lg bg-[#FFF8E1] px-2.5 py-1 text-[#8A5A00]">
            Avg: {workbook.blueprint.average}
          </span>
          <span className="rounded-lg bg-[#FDECEC] px-2.5 py-1 text-[#991B1B]">
            Diff: {workbook.blueprint.difficult}
          </span>
          <span className="ml-auto hidden text-[#1B5FB0] sm:inline">
            K:{workbook.blueprint.knowledge} · C:{workbook.blueprint.comprehension} · E:{workbook.blueprint.expression} · A:{workbook.blueprint.appreciation}
          </span>
        </div>

        {/* Primary Part Switcher: Part A vs Part B */}
        <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActivePart('A')}
            className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition ${
              activePart === 'A'
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-85">
                <BookOpen className="h-3.5 w-3.5" />
                Part A · {workbook.partA.length} Main Qs
              </div>
              <p className="sh-display mt-0.5 truncate text-sm font-extrabold">
                {workbook.partATitle}
              </p>
            </div>
            <span
              className={`sh-display shrink-0 rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                activePart === 'A'
                  ? 'bg-[#FFC93C] text-[#0B3C7D]'
                  : 'bg-[#EEF6FF] text-[#0B3C7D]'
              }`}
            >
              {partAStats.done}/{partAStats.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActivePart('B')}
            className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition ${
              activePart === 'B'
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider opacity-85">
                <Layers className="h-3.5 w-3.5" />
                Part B · {workbook.partB.length} Separate Tabs
              </div>
              <p className="sh-display mt-0.5 truncate text-sm font-extrabold">
                {workbook.partBTitle}
              </p>
            </div>
            <span
              className={`sh-display shrink-0 rounded-xl px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                activePart === 'B'
                  ? 'bg-[#FFC93C] text-[#0B3C7D]'
                  : 'bg-[#EEF6FF] text-[#0B3C7D]'
              }`}
            >
              {partBStats.done}/{partBStats.total}
            </span>
          </button>
        </div>
      </div>

      {/* PART A VIEW: Separate Main Question Tab + Active Section + Prev/Next Bar */}
      {activePart === 'A' && (
        <div className="space-y-4">
          <div className="sh-card p-3 sm:p-4">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Choose a Part A Main Question ({activePartAIndex + 1} of {workbook.partA.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {workbook.partA.map((sec) => {
                const done = countSectionDone(sec);
                const isSelected = activePartASection?.id === sec.id;
                const allDone = done === sec.items.length && sec.items.length > 0;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActivePartASectionId(sec.id)}
                    className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                      isSelected
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : allDone
                          ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <span>
                      {sec.qLabel} · {sec.shortTabLabel}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                        isSelected ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-white text-[#5B6B85]'
                      }`}
                    >
                      {done}/{sec.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activePartASection && (
            <div>
              {renderSectionContent(activePartASection, true)}
              {renderSectionNavBar('A', workbook.partA, activePartAIndex)}
            </div>
          )}
        </div>
      )}

      {/* PART B VIEW: Dedicated Separate Tab Per Main Question + Prev/Next Bar */}
      {activePart === 'B' && (
        <div className="space-y-4">
          <div className="sh-card p-3 sm:p-4">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Choose a Part B Main Question ({activePartBIndex + 1} of {workbook.partB.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {workbook.partB.map((sec) => {
                const done = countSectionDone(sec);
                const allDone = done === sec.items.length && sec.items.length > 0;
                const active = activePartBSection?.id === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActivePartBSectionId(sec.id)}
                    className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                      active
                        ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white ring-2 ring-[#FFC93C]'
                        : allDone
                          ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#D9E6F5] bg-[#F8FBFF] text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    <span>
                      {sec.qLabel} · {sec.shortTabLabel}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                        active ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-white text-[#5B6B85]'
                      }`}
                    >
                      {done}/{sec.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activePartBSection && (
            <div>
              {renderSectionContent(activePartBSection, true)}
              {renderSectionNavBar('B', workbook.partB, activePartBIndex)}
            </div>
          )}
        </div>
      )}

      {/* Bottom Continue CTA */}
      {onContinueToUnitTest && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
          <div className="text-xs font-bold text-[#5B6B85]">
            Completed <span className="font-extrabold text-[#0B3C7D]">{totalDone}/{totalInteractive}</span> interactive LBA questions for {workbook.chapterTitle}.
          </div>
          <button
            type="button"
            onClick={onContinueToUnitTest}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
          >
            Continue to Unit Test
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Official Answer Key PDF Modal */}
      {showAnswerKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3C7D]/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6EFF9] px-5 py-3.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  Official DSERT Answer Key ({workbook.answerPagesLabel})
                </p>
                <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
                  {workbook.chapterTitle} — Textbook Key
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAnswerKeyModal(false)}
                className="grid h-9 w-9 place-items-center rounded-xl bg-[#EEF4FF] text-[#0B3C7D] hover:bg-[#DCEBFF]"
                aria-label="Close answer key"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 border-b border-[#E6EFF9] bg-[#F8FBFF] px-5 py-2.5">
              {answerPagesList.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAnswerPdfPage(p)}
                  className={`rounded-lg border px-3 py-1 text-xs font-extrabold ${
                    answerPdfPage === p
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                      : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
                  }`}
                >
                  PDF p.{p}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto bg-[#F4F9FF] p-4">
              <PdfPagePreview
                pdfUrl={LBA_PDF_URL}
                pageNumber={answerPdfPage}
                alt={`Official LBA Answer Key PDF page ${answerPdfPage}`}
                maxWidth={760}
                className="rounded-xl shadow"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
