import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  ScanText,
  Search,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  DOCUMENT_CATEGORIES,
  formatCategoryLabel,
  formatFileSize,
  formatOcrStatusLabel,
  isActiveProcessingStatus,
  ProcessingStatusText,
} from '../../components/documents/DocumentStatusLabel';
import { DocumentUploadModal } from '../../components/documents/DocumentUploadModal';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  listAcademicYears,
  listAllClasses,
  listAllSubjects,
  listAllTextbooks,
} from '../../services/database';
import {
  addDocumentReviewLog,
  deleteDocumentCascade,
  listAllDocuments,
  normalizeDocCategory,
} from '../../services/documentDatabase';
import {
  fetchExternalOcrStatus,
  fetchOriginalPdfBytes,
  isPdfBinaryMissingError,
  uploadOriginalPdf,
} from '../../services/documentStorage';
import {
  runPdfExtractionPipeline,
  validatePdfFile,
  type ProcessingProgressEvent,
} from '../../services/pdfExtractionEngine';
import type {
  AcademicClass,
  AcademicYear,
  DocumentCategory,
  DocumentRecord,
  ExternalOcrServiceStatus,
  Subject,
  Textbook,
} from '../../types/models';

interface PdfLibraryPageProps {
  mode?: 'all' | 'lba';
}

export function PdfLibraryPage({ mode = 'all' }: PdfLibraryPageProps) {
  const { profile } = useAuth();
  const { tc } = useLanguage();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [ocrStatus, setOcrStatus] = useState<ExternalOcrServiceStatus | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(
    mode === 'lba' ? 'LBA' : 'ALL'
  );
  const [classFilter, setClassFilter] = useState<string>('');
  const [subjectFilter, setSubjectFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [missingBinaryDocIds, setMissingBinaryDocIds] = useState<Record<string, boolean>>({});
  const [reattachTarget, setReattachTarget] = useState<DocumentRecord | null>(null);
  const reattachInputRef = useRef<HTMLInputElement | null>(null);
  const [activeExtraction, setActiveExtraction] = useState<{
    docId: string;
    progress: ProcessingProgressEvent;
    controller: AbortController;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setCategoryFilter(mode === 'lba' ? 'LBA' : 'ALL');
  }, [mode]);

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    try {
      const [docs, cls, subs, yrs, tbs, ocr] = await Promise.all([
        listAllDocuments().catch(() => [] as DocumentRecord[]),
        listAllClasses().catch(() => [] as AcademicClass[]),
        listAllSubjects().catch(() => [] as Subject[]),
        listAcademicYears().catch(() => [] as AcademicYear[]),
        listAllTextbooks().catch(() => [] as Textbook[]),
        fetchExternalOcrStatus(),
      ]);
      setDocuments(docs);
      setClasses(cls);
      setSubjects(subs);
      setAcademicYears(yrs);
      setTextbooks(tbs);
      setOcrStatus(ocr);
    } catch {
      showToast('Unable to load PDF Library records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void loadLibrary();
  }, [loadLibrary]);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes]
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );
  const textbookMap = useMemo(
    () => new Map(textbooks.map((t) => [t.id, t])),
    [textbooks]
  );

  // Dashboard Metrics (7 Required KPIs)
  const metrics = useMemo(() => {
    const scopeDocs =
      mode === 'lba'
        ? documents.filter((d) => normalizeDocCategory(d.docType) === 'LBA')
        : documents;

    let textbooksCount = 0;
    let lbaCount = 0;
    let extractedPages = 0;
    let processingCount = 0;
    let completedCount = 0;
    let failedOrPartialCount = 0;

    for (const d of scopeDocs) {
      const cat = normalizeDocCategory(d.docType);
      if (cat === 'TEXTBOOK') textbooksCount++;
      if (cat === 'LBA') lbaCount++;
      extractedPages += d.extractedPagesCount || 0;
      if (isActiveProcessingStatus(d.processingStatus)) {
        processingCount++;
      } else if (d.processingStatus === 'COMPLETED') {
        completedCount++;
      } else if (
        d.processingStatus === 'FAILED' ||
        d.processingStatus === 'PARTIALLY_COMPLETED' ||
        d.processingStatus === 'CANCELLED'
      ) {
        failedOrPartialCount++;
      }
    }

    return {
      totalDocuments: scopeDocs.length,
      textbooksCount,
      lbaCount,
      extractedPages,
      processingCount,
      completedCount,
      failedOrPartialCount,
    };
  }, [documents, mode]);

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return documents.filter((doc) => {
      const cat = normalizeDocCategory(doc.docType);
      if (mode === 'lba' && cat !== 'LBA') return false;
      if (categoryFilter !== 'ALL' && cat !== categoryFilter) return false;
      if (classFilter && doc.classId !== classFilter) return false;
      if (subjectFilter && doc.subjectId !== subjectFilter) return false;
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'PROCESSING' && !isActiveProcessingStatus(doc.processingStatus)) {
          return false;
        } else if (
          statusFilter === 'ISSUES' &&
          doc.processingStatus !== 'FAILED' &&
          doc.processingStatus !== 'PARTIALLY_COMPLETED' &&
          doc.processingStatus !== 'CANCELLED'
        ) {
          return false;
        } else if (
          statusFilter !== 'PROCESSING' &&
          statusFilter !== 'ISSUES' &&
          doc.processingStatus !== statusFilter
        ) {
          return false;
        }
      }
      if (q) {
        const hay = [
          doc.title,
          doc.originalFileName,
          doc.board,
          doc.publisher,
          doc.assessmentType,
          cat,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    documents,
    mode,
    categoryFilter,
    classFilter,
    subjectFilter,
    statusFilter,
    searchTerm,
  ]);

  const handleDownloadOriginal = async (docRecord: DocumentRecord) => {
    setBusyDocId(docRecord.id);
    try {
      const bytes = await fetchOriginalPdfBytes(docRecord);
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = docRecord.originalFileName || `${docRecord.title}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to download original PDF.',
        'error'
      );
    } finally {
      setBusyDocId(null);
    }
  };

  const handleRetryProcessing = async (
    docRecord: DocumentRecord,
    resumeOnly = false
  ) => {
    if (!profile?.uid) return;
    if (activeExtraction) {
      showToast('Another PDF extraction is currently running. Please wait or cancel it first.', 'info');
      return;
    }

    const controller = new AbortController();
    setBusyDocId(docRecord.id);
    setActiveExtraction({
      docId: docRecord.id,
      controller,
      progress: {
        status: 'VALIDATING',
        totalPages: docRecord.totalPages || 0,
        processedPages: docRecord.extractedPagesCount || 0,
        currentBatch: 0,
        totalBatches: 1,
        extractedImagesCount: docRecord.extractedImagesCount || 0,
        scannedPagesCount: docRecord.scannedPagesCount || 0,
        message: resumeOnly
          ? 'Checking already extracted pages and resuming remaining pages...'
          : 'Loading PDF from secure vault...',
      },
    });

    try {
      const targetPages =
        !resumeOnly && docRecord.failedPages && docRecord.failedPages.length > 0
          ? docRecord.failedPages
          : undefined;

      await addDocumentReviewLog({
        documentId: docRecord.id,
        action: 'RETRY_TRIGGERED',
        summary: resumeOnly
          ? 'Resuming extraction for remaining unextracted pages.'
          : targetPages
          ? `Retrying ${targetPages.length} failed page(s).`
          : 'Re-running full PDF text & original image extraction.',
        actorUid: profile.uid,
        actorName: profile.displayName,
      }).catch(() => undefined);

      const res = await runPdfExtractionPipeline({
        documentRecord: docRecord,
        uid: profile.uid,
        actorName: profile.displayName,
        targetPages,
        resumeMissingOnly: resumeOnly,
        signal: controller.signal,
        onProgress: (progress) => {
          setActiveExtraction((prev) =>
            prev && prev.docId === docRecord.id ? { ...prev, progress } : prev
          );
        },
      });

      showToast(
        `Extraction finished (${res.status}): ${res.processedPages}/${res.totalPages} pages, ${res.extractedImagesCount} original image(s).`,
        res.status === 'FAILED' ? 'error' : 'success'
      );
      await loadLibrary();
    } catch (err) {
      if (isPdfBinaryMissingError(err)) {
        setMissingBinaryDocIds((prev) => ({ ...prev, [docRecord.id]: true }));
        showToast(
          `Server restarted and cleared the temporary PDF cache for "${docRecord.title}". Click "Select PDF & Resume" to re-attach the PDF and continue from where it stopped.`,
          'info'
        );
      } else {
        showToast(
          err instanceof Error ? err.message : 'Retry extraction failed.',
          'error'
        );
      }
    } finally {
      setBusyDocId(null);
      setActiveExtraction(null);
    }
  };

  const handleOpenReattachPicker = (docRecord: DocumentRecord) => {
    setReattachTarget(docRecord);
    reattachInputRef.current?.click();
  };

  const handleReattachAndResume = async (docRecord: DocumentRecord, file: File) => {
    if (!profile?.uid) return;
    if (activeExtraction) {
      showToast('Another PDF extraction is currently running. Please wait or cancel it first.', 'info');
      return;
    }

    const validation = await validatePdfFile(file);
    if (!validation.valid) {
      showToast(validation.error || 'Please select a valid PDF file.', 'error');
      return;
    }

    const controller = new AbortController();
    setBusyDocId(docRecord.id);
    setActiveExtraction({
      docId: docRecord.id,
      controller,
      progress: {
        status: 'UPLOADED',
        totalPages: docRecord.totalPages || 0,
        processedPages: docRecord.extractedPagesCount || 0,
        currentBatch: 0,
        totalBatches: 1,
        extractedImagesCount: docRecord.extractedImagesCount || 0,
        scannedPagesCount: docRecord.scannedPagesCount || 0,
        message: `Re-attaching "${file.name}" (0%)...`,
      },
    });

    try {
      const uploaded = await uploadOriginalPdf(docRecord.id, file, {
        signal: controller.signal,
        onProgress: (pct) => {
          setActiveExtraction((prev) =>
            prev && prev.docId === docRecord.id
              ? {
                  ...prev,
                  progress: {
                    ...prev.progress,
                    message: `Re-attaching "${file.name}" (${pct}%)...`,
                  },
                }
              : prev
          );
        },
      });

      const pdfBytes = await file.arrayBuffer();
      setMissingBinaryDocIds((prev) => {
        const next = { ...prev };
        delete next[docRecord.id];
        return next;
      });

      const res = await runPdfExtractionPipeline({
        documentRecord: {
          ...docRecord,
          storagePath: uploaded.storagePath,
          storageBackend: uploaded.storageBackend,
        },
        pdfBytes,
        uid: profile.uid,
        actorName: profile.displayName,
        preferredStorageBackend: uploaded.storageBackend,
        resumeMissingOnly: true,
        signal: controller.signal,
        onProgress: (progress) => {
          setActiveExtraction((prev) =>
            prev && prev.docId === docRecord.id ? { ...prev, progress } : prev
          );
        },
      });

      showToast(
        `Extraction completed (${res.status}): ${res.processedPages}/${res.totalPages} pages, ${res.extractedImagesCount} original image(s).`,
        res.status === 'FAILED' ? 'error' : 'success'
      );
      await loadLibrary();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to re-attach PDF and resume extraction.',
        'error'
      );
    } finally {
      setBusyDocId(null);
      setActiveExtraction(null);
      setReattachTarget(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDocumentCascade(deleteTarget);
      showToast(
        `Deleted "${deleteTarget.title}" and all extracted pages/images.`,
        'success'
      );
      setDeleteTarget(null);
      await loadLibrary();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to delete document.',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-700">
            Teacher Studio · Private Academic Document Engine
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
            {mode === 'lba'
              ? 'LBA Documents & Assessment Library'
              : 'PDF Library & Extraction Studio'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {mode === 'lba'
              ? 'Manage Learning Based Assessment (LBA) PDFs separately from textbooks and connect them to classes, subjects, and textbooks for Step 4 curriculum mapping.'
              : 'Upload textbooks, LBA documents, workbooks, and teacher guides. Automatically extract page-wise text, detect scanned pages, and preserve original textbook images.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadLibrary()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>{mode === 'lba' ? 'Upload LBA PDF' : 'Upload Document'}</span>
          </button>
        </div>
      </div>

      {/* 7 KPI Metric Strip */}
      <section aria-label="PDF Library statistics">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { label: 'Total Documents', value: metrics.totalDocuments, icon: FileText },
            { label: 'Textbooks', value: metrics.textbooksCount, icon: BookOpen },
            { label: 'LBA Docs', value: metrics.lbaCount, icon: FileSpreadsheet },
            { label: 'Extracted Pages', value: metrics.extractedPages, icon: Layers },
            { label: 'Processing', value: metrics.processingCount, icon: Loader2 },
            { label: 'Completed', value: metrics.completedCount, icon: CheckCircle2 },
            { label: 'Partial / Failed', value: metrics.failedOrPartialCount, icon: AlertTriangle },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-500 truncate">
                    {stat.label}
                  </span>
                  <Icon className="w-4 h-4 text-blue-600 shrink-0" />
                </div>
                <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                  {loading ? '—' : stat.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Server-Side External OCR Configuration Banner */}
      {ocrStatus && (
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            ocrStatus.configured
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="flex items-start gap-3">
            <ScanText
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                ocrStatus.configured ? 'text-emerald-700' : 'text-amber-600'
              }`}
            />
            <div className="space-y-0.5">
              <p className="text-xs font-bold">
                Document OCR Engine ({ocrStatus.engine}):{' '}
                <span
                  className={
                    ocrStatus.configured ? 'text-emerald-700' : 'text-amber-700'
                  }
                >
                  {ocrStatus.status === 'CONFIGURED' ? 'CONFIGURED' : 'NOT CONFIGURED'}
                </span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {ocrStatus.message}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-500 shrink-0">
            Languages: {ocrStatus.supportedLanguages.join(', ').toUpperCase()}
          </span>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        {/* Category Tabs */}
        {mode === 'all' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                categoryFilter === 'ALL'
                  ? 'bg-[#0B1F3A] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategoryFilter(cat.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  categoryFilter === cat.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Search + Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title, file name, board..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameEn}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameEn}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PARTIALLY_COMPLETED">Partially Completed</option>
            <option value="PROCESSING">Processing</option>
            <option value="ISSUES">Failed / Partial / Cancelled</option>
          </select>
        </div>
      </section>

      {/* Document Cards List */}
      <section aria-label="Uploaded PDF documents">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-28 rounded-2xl bg-white border border-slate-200 animate-pulse"
              />
            ))}
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              {documents.length === 0
                ? 'No Academic PDFs Uploaded Yet'
                : 'No Documents Match Your Filters'}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {documents.length === 0
                ? 'Upload a textbook PDF, LBA document, or workbook to extract page-wise text and preserve original textbook illustrations.'
                : 'Adjust your search query or category/class filters to find uploaded documents.'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload First PDF</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocs.map((doc) => {
              const cls = doc.classId ? classMap.get(doc.classId) : undefined;
              const sub = doc.subjectId ? subjectMap.get(doc.subjectId) : undefined;
              const linkedTb = doc.associatedTextbookId
                ? textbookMap.get(doc.associatedTextbookId)
                : undefined;
              const isBusy = busyDocId === doc.id;
              const isRunningHere = activeExtraction?.docId === doc.id;
              const liveProgress = isRunningHere ? activeExtraction.progress : null;
              const isInterrupted =
                !isRunningHere &&
                (isActiveProcessingStatus(doc.processingStatus) ||
                  doc.processingStatus === 'UPLOADED' ||
                  doc.processingStatus === 'CANCELLED');
              const progressPct =
                liveProgress && liveProgress.totalPages > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (liveProgress.processedPages / liveProgress.totalPages) * 100
                      )
                    )
                  : 0;

              return (
                <article
                  key={doc.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 transition-colors flex flex-col gap-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* Quiet inline metadata kicker (Zero-Pill Discipline) */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">
                          {formatCategoryLabel(doc.docType)}
                        </span>
                        {cls && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{tc(cls.nameEn, cls.nameKn)}</span>
                          </>
                        )}
                        {sub && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{tc(sub.nameEn, sub.nameKn)}</span>
                          </>
                        )}
                        {doc.medium && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{doc.medium}</span>
                          </>
                        )}
                        {doc.pdfContentType && doc.pdfContentType !== 'UNKNOWN' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-700">
                              {doc.pdfContentType} PDF
                            </span>
                          </>
                        )}
                      </div>

                      <h2 className="font-display text-lg font-bold text-[#0B1F3A] truncate">
                        <Link
                          to={`/teacher/documents/${doc.id}`}
                          className="hover:text-blue-700 transition-colors"
                        >
                          {doc.title}
                        </Link>
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                        <ProcessingStatusText
                          status={liveProgress?.status ?? doc.processingStatus}
                          isRunningLocally={isRunningHere}
                        />
                        <span>
                          {liveProgress?.processedPages ?? doc.extractedPagesCount ?? 0}/
                          {liveProgress?.totalPages || doc.totalPages || 0} pages extracted
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                          {liveProgress?.extractedImagesCount ??
                            doc.extractedImagesCount ??
                            0}{' '}
                          original{' '}
                          {(liveProgress?.extractedImagesCount ??
                            doc.extractedImagesCount) === 1
                            ? 'image'
                            : 'images'}
                        </span>
                        {doc.scannedPagesCount > 0 && (
                          <span
                            className={`font-medium ${
                              doc.ocrStatus === 'COMPLETED'
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {doc.scannedPagesCount} scanned ·{' '}
                            {formatOcrStatusLabel(doc.ocrStatus)}
                          </span>
                        )}
                        <span className="text-slate-400">
                          {doc.originalFileName} ({formatFileSize(doc.fileSizeBytes)})
                        </span>
                      </div>

                      {missingBinaryDocIds[doc.id] && !isRunningHere && (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          Temporary server PDF file was cleared on restart (already extracted
                          pages are safe). Click{' '}
                          <span className="font-semibold">Select PDF &amp; Resume</span> to
                          re-attach <span className="font-mono">{doc.originalFileName}</span>{' '}
                          and finish remaining pages.
                        </p>
                      )}

                      {isInterrupted && !missingBinaryDocIds[doc.id] && (
                        <p className="text-xs text-amber-700">
                          Previous extraction stopped (page refresh or session timeout). Click{' '}
                          <span className="font-semibold">Resume Extraction</span> to finish
                          only remaining pages quickly.
                        </p>
                      )}

                      {linkedTb && (
                        <p className="text-xs text-slate-500">
                          Linked Textbook:{' '}
                          <Link
                            to={`/teacher/textbooks/${linkedTb.id}`}
                            className="font-semibold text-blue-700 hover:underline"
                          >
                            {linkedTb.titleEn}
                          </Link>
                        </p>
                      )}
                    </div>

                    {/* Row Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        to={`/teacher/documents/${doc.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Review &amp; Preview</span>
                      </Link>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDownloadOriginal(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
                        title="Download original unmodified PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">PDF</span>
                      </button>

                      {isRunningHere ? (
                        <button
                          type="button"
                          onClick={() => activeExtraction.controller.abort()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
                          title="Cancel extraction and keep extracted pages"
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>Cancel</span>
                        </button>
                      ) : missingBinaryDocIds[doc.id] ? (
                        <button
                          type="button"
                          disabled={Boolean(activeExtraction) || isBusy}
                          onClick={() => handleOpenReattachPicker(doc)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-300 bg-blue-50 text-xs font-semibold text-blue-800 hover:bg-blue-100 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                          title="Re-attach original PDF file and resume remaining pages"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Select PDF &amp; Resume</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={Boolean(activeExtraction) || isBusy}
                          onClick={() => void handleRetryProcessing(doc, isInterrupted)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                            isInterrupted
                              ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                          title={
                            isInterrupted
                              ? 'Resume extraction for remaining pages only'
                              : 'Retry or re-run extraction'
                          }
                        >
                          <RotateCcw
                            className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`}
                          />
                          <span>
                            {isInterrupted
                              ? 'Resume Extraction'
                              : doc.failedPages && doc.failedPages.length > 0
                              ? 'Retry Failed'
                              : 'Re-Extract'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy || isRunningHere}
                        onClick={() => setDeleteTarget(doc)}
                        className="inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                        title="Delete document"
                        aria-label={`Delete ${doc.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Live Extraction Progress Strip */}
                  {liveProgress && (
                    <div className="pt-3 border-t border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-blue-800 truncate">
                          {liveProgress.message}
                        </span>
                        <span className="font-mono font-semibold text-blue-700 shrink-0 tabular-nums">
                          {progressPct}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-600 transition-all duration-300"
                          style={{ width: `${Math.max(4, progressPct)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Hidden file picker for Re-attach PDF & Resume */}
      <input
        ref={reattachInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.target.value = '';
          if (picked && reattachTarget) {
            void handleReattachAndResume(reattachTarget, picked);
          }
        }}
      />

      {/* Multi-PDF Upload Modal */}
      <DocumentUploadModal
        open={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onCompleted={() => void loadLibrary()}
        defaultCategory={mode === 'lba' ? 'LBA' : 'TEXTBOOK'}
        classes={classes}
        subjects={subjects}
        academicYears={academicYears}
        textbooks={textbooks}
        existingDocuments={documents}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Uploaded Document?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}", its original PDF file, all extracted page records, and all extracted original images? Linked textbooks and units will remain intact.`
            : ''
        }
        confirmLabel="Delete Document"
        busy={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
