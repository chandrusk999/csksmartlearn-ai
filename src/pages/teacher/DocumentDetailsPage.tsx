import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Image as ImageIcon,
  Layers,
  Loader2,
  RotateCcw,
  Save,
  ScanText,
  Settings2,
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
import { OriginalImagesGallery } from '../../components/documents/OriginalImagesGallery';
import { PdfCanvasViewer } from '../../components/documents/PdfCanvasViewer';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  listAcademicYears,
  listAllClasses,
  listAllLessons,
  listAllSubjects,
  listAllTextbooks,
  listAllUnits,
} from '../../services/database';
import {
  addDocumentReviewLog,
  deleteDocumentCascade,
  getDocumentById,
  listAllDocuments,
  listDocumentPages,
  listDocumentRelationsByDocument,
  listDocumentReviewLogs,
  listExtractedImagesByDocument,
  listProcessingJobsByDocument,
  normalizeDocCategory,
  updateDocumentMetadata,
} from '../../services/documentDatabase';
import {
  fetchExternalOcrStatus,
  isPdfBinaryMissingError,
  uploadOriginalPdf,
} from '../../services/documentStorage';
import {
  runExternalOcrOnScannedPages,
  runPdfExtractionPipeline,
  validatePdfFile,
  type ProcessingProgressEvent,
} from '../../services/pdfExtractionEngine';
import type {
  AcademicClass,
  AcademicYear,
  DocumentCategory,
  DocumentPage,
  DocumentProcessingJob,
  DocumentRecord,
  DocumentRelation,
  DocumentReviewLog,
  ExternalOcrServiceStatus,
  ExtractedImage,
  Lesson,
  Subject,
  Textbook,
  TextbookMedium,
  Unit,
} from '../../types/models';

type DetailTab = 'preview' | 'images' | 'ocr' | 'metadata' | 'processing';

export function DocumentDetailsPage() {
  const { documentId = '' } = useParams<{ documentId: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DetailTab>('preview');
  const [currentPage, setCurrentPage] = useState(1);
  const [showRawText, setShowRawText] = useState(false);

  const [docRecord, setDocRecord] = useState<DocumentRecord | null>(null);
  const [pages, setPages] = useState<DocumentPage[]>([]);
  const [images, setImages] = useState<ExtractedImage[]>([]);
  const [jobs, setJobs] = useState<DocumentProcessingJob[]>([]);
  const [relations, setRelations] = useState<DocumentRelation[]>([]);
  const [reviewLogs, setReviewLogs] = useState<DocumentReviewLog[]>([]);
  const [ocrStatus, setOcrStatus] = useState<ExternalOcrServiceStatus | null>(null);

  // Reference academic entities
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [textbooks, setTextbooks] = useState<Textbook[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [allDocuments, setAllDocuments] = useState<DocumentRecord[]>([]);

  // Metadata edit form state
  const [mTitle, setMTitle] = useState('');
  const [mDocType, setMDocType] = useState<DocumentCategory>('TEXTBOOK');
  const [mClassId, setMClassId] = useState('');
  const [mSubjectId, setMSubjectId] = useState('');
  const [mYearId, setMYearId] = useState('');
  const [mMedium, setMMedium] = useState<TextbookMedium>('English');
  const [mBoard, setMBoard] = useState('');
  const [mPublisher, setMPublisher] = useState('');
  const [mEdition, setMEdition] = useState('');
  const [mTextbookId, setMTextbookId] = useState('');
  const [mLbaDocId, setMLbaDocId] = useState('');
  const [mAssessmentType, setMAssessmentType] = useState('');
  const [mLbaLanguage, setMLbaLanguage] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  const [reprocessing, setReprocessing] = useState(false);
  const [liveProgress, setLiveProgress] = useState<ProcessingProgressEvent | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [missingBinary, setMissingBinary] = useState(false);
  const [pdfReloadKey, setPdfReloadKey] = useState(0);
  const reattachInputRef = useRef<HTMLInputElement | null>(null);
  const [runningOcr, setRunningOcr] = useState(false);
  const [ocrProgressText, setOcrProgressText] = useState<string>('');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const [
        docData,
        pageRows,
        imgRows,
        jobRows,
        relRows,
        logRows,
        ocr,
        cls,
        subs,
        yrs,
        tbs,
        unitRows,
        lessonRows,
        allDocs,
      ] = await Promise.all([
        getDocumentById(documentId),
        listDocumentPages(documentId).catch(() => [] as DocumentPage[]),
        listExtractedImagesByDocument(documentId).catch(() => [] as ExtractedImage[]),
        listProcessingJobsByDocument(documentId).catch(() => [] as DocumentProcessingJob[]),
        listDocumentRelationsByDocument(documentId).catch(() => [] as DocumentRelation[]),
        listDocumentReviewLogs(documentId).catch(() => [] as DocumentReviewLog[]),
        fetchExternalOcrStatus(),
        listAllClasses().catch(() => [] as AcademicClass[]),
        listAllSubjects().catch(() => [] as Subject[]),
        listAcademicYears().catch(() => [] as AcademicYear[]),
        listAllTextbooks().catch(() => [] as Textbook[]),
        listAllUnits().catch(() => [] as Unit[]),
        listAllLessons().catch(() => [] as Lesson[]),
        listAllDocuments().catch(() => [] as DocumentRecord[]),
      ]);

      setDocRecord(docData);
      setPages(pageRows);
      setImages(imgRows);
      setJobs(jobRows);
      setRelations(relRows);
      setReviewLogs(logRows);
      setOcrStatus(ocr);
      setClasses(cls);
      setSubjects(subs);
      setAcademicYears(yrs);
      setTextbooks(tbs);
      setUnits(unitRows);
      setLessons(lessonRows);
      setAllDocuments(allDocs);

      if (docData) {
        setMTitle(docData.title);
        setMDocType(normalizeDocCategory(docData.docType));
        setMClassId(docData.classId || '');
        setMSubjectId(docData.subjectId || '');
        setMYearId(docData.academicYearId || '');
        setMMedium(docData.medium || 'English');
        setMBoard(docData.board || '');
        setMPublisher(docData.publisher || '');
        setMEdition(docData.edition || '');
        setMTextbookId(docData.associatedTextbookId || '');
        setMLbaDocId(docData.associatedLbaDocumentId || '');
        setMAssessmentType(docData.assessmentType || '');
        setMLbaLanguage(docData.lbaLanguage || '');
      }
    } catch {
      showToast('Failed to load document details.', 'error');
    } finally {
      setLoading(false);
    }
  }, [documentId, showToast]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const currentPageData = useMemo(
    () => pages.find((p) => p.pageNumber === currentPage) ?? null,
    [pages, currentPage]
  );

  const scannedPages = useMemo(
    () => pages.filter((p) => p.pageType === 'SCANNED_IMAGE'),
    [pages]
  );

  const failedPages = useMemo(
    () => pages.filter((p) => p.processingStatus === 'FAILED'),
    [pages]
  );

  const relevantUnits = useMemo(() => {
    if (!docRecord) return units;
    if (docRecord.associatedTextbookId) {
      return units.filter((u) => u.textbookId === docRecord.associatedTextbookId);
    }
    if (docRecord.classId && docRecord.subjectId) {
      return units.filter(
        (u) => u.classId === docRecord.classId && u.subjectId === docRecord.subjectId
      );
    }
    return units;
  }, [docRecord, units]);

  const relevantLessons = useMemo(() => {
    const unitIds = new Set(relevantUnits.map((u) => u.id));
    return lessons.filter((l) => unitIds.has(l.unitId));
  }, [lessons, relevantUnits]);

  const handleSaveMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docRecord || !profile?.uid) return;
    if (mTitle.trim().length < 2) {
      showToast('Document title must be at least 2 characters.', 'error');
      return;
    }
    setSavingMeta(true);
    try {
      await updateDocumentMetadata(docRecord.id, {
        title: mTitle,
        docType: mDocType,
        classId: mClassId || undefined,
        subjectId: mSubjectId || undefined,
        academicYearId: mYearId || undefined,
        medium: mMedium,
        board: mBoard,
        publisher: mPublisher,
        edition: mEdition,
        associatedTextbookId: mTextbookId || undefined,
        associatedLbaDocumentId: mLbaDocId || undefined,
        assessmentType: mDocType === 'LBA' ? mAssessmentType : undefined,
        lbaLanguage: mDocType === 'LBA' ? mLbaLanguage : undefined,
        uid: profile.uid,
        actorName: profile.displayName,
      });
      showToast(
        'Document metadata updated (original PDF preserved unmodified).',
        'success'
      );
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to save metadata.',
        'error'
      );
    } finally {
      setSavingMeta(false);
    }
  };

  const handleReprocess = async (mode: 'failed' | 'resume' | 'full') => {
    if (!docRecord || !profile?.uid) return;
    const controller = new AbortController();
    setAbortController(controller);
    setReprocessing(true);
    setLiveProgress({
      status: 'VALIDATING',
      totalPages: docRecord.totalPages || 0,
      processedPages: docRecord.extractedPagesCount || 0,
      currentBatch: 0,
      totalBatches: 1,
      extractedImagesCount: docRecord.extractedImagesCount || 0,
      scannedPagesCount: docRecord.scannedPagesCount || 0,
      message:
        mode === 'resume'
          ? 'Checking already extracted pages and resuming remaining pages...'
          : 'Loading PDF from secure vault...',
    });
    try {
      const targetPages =
        mode === 'failed' ? failedPages.map((p) => p.pageNumber) : undefined;

      await addDocumentReviewLog({
        documentId: docRecord.id,
        action: 'RETRY_TRIGGERED',
        summary:
          mode === 'resume'
            ? 'Resuming extraction for remaining unextracted pages.'
            : mode === 'failed'
            ? `Retried ${targetPages?.length ?? 0} failed page(s).`
            : 'Triggered full document re-extraction.',
        actorUid: profile.uid,
        actorName: profile.displayName,
      }).catch(() => undefined);

      const res = await runPdfExtractionPipeline({
        documentRecord: docRecord,
        uid: profile.uid,
        actorName: profile.displayName,
        targetPages,
        resumeMissingOnly: mode === 'resume',
        signal: controller.signal,
        onProgress: (p) => setLiveProgress(p),
      });

      showToast(
        `Extraction complete (${res.status}): ${res.processedPages}/${res.totalPages} pages, ${res.extractedImagesCount} original image(s).`,
        res.status === 'FAILED' ? 'error' : 'success'
      );
      await loadAll();
    } catch (err) {
      if (isPdfBinaryMissingError(err)) {
        setMissingBinary(true);
        showToast(
          'Temporary server PDF cache was cleared after restart. Click "Select PDF & Resume" to re-attach the PDF and finish remaining pages.',
          'info'
        );
      } else {
        showToast(
          err instanceof Error ? err.message : 'Extraction retry failed.',
          'error'
        );
      }
    } finally {
      setReprocessing(false);
      setLiveProgress(null);
      setAbortController(null);
    }
  };

  const handleReattachAndResume = async (file: File) => {
    if (!docRecord || !profile?.uid) return;
    const validation = await validatePdfFile(file);
    if (!validation.valid) {
      showToast(validation.error || 'Please select a valid PDF file.', 'error');
      return;
    }

    const controller = new AbortController();
    setAbortController(controller);
    setReprocessing(true);
    setLiveProgress({
      status: 'UPLOADED',
      totalPages: docRecord.totalPages || 0,
      processedPages: docRecord.extractedPagesCount || 0,
      currentBatch: 0,
      totalBatches: 1,
      extractedImagesCount: docRecord.extractedImagesCount || 0,
      scannedPagesCount: docRecord.scannedPagesCount || 0,
      message: `Re-attaching "${file.name}" (0%)...`,
    });

    try {
      const uploaded = await uploadOriginalPdf(docRecord.id, file, {
        signal: controller.signal,
        onProgress: (pct) => {
          setLiveProgress((prev) =>
            prev
              ? { ...prev, message: `Re-attaching "${file.name}" (${pct}%)...` }
              : prev
          );
        },
      });

      const pdfBytes = await file.arrayBuffer();
      setMissingBinary(false);

      const updatedDocRecord: DocumentRecord = {
        ...docRecord,
        storagePath: uploaded.storagePath,
        storageBackend: uploaded.storageBackend,
      };

      const res = await runPdfExtractionPipeline({
        documentRecord: updatedDocRecord,
        pdfBytes,
        uid: profile.uid,
        actorName: profile.displayName,
        preferredStorageBackend: uploaded.storageBackend,
        resumeMissingOnly: true,
        signal: controller.signal,
        onProgress: (p) => setLiveProgress(p),
      });

      // Always check live OCR status so scanned pages are immediately OCR'd in the same step
      let ocrSummary = '';
      if (!controller.signal.aborted) {
        const liveOcrStatus = await fetchExternalOcrStatus();
        setOcrStatus(liveOcrStatus);
        if (liveOcrStatus.configured) {
          const refreshedPages = await listDocumentPages(docRecord.id).catch(() => pages);
          const pendingOcrPageNums = refreshedPages
            .filter((p) => p.pageType === 'SCANNED_IMAGE' && p.ocrStatus !== 'COMPLETED')
            .map((p) => p.pageNumber);

          if (pendingOcrPageNums.length > 0) {
            setLiveProgress({
              status: 'OCR_RUNNING',
              totalPages: pendingOcrPageNums.length,
              processedPages: 0,
              currentBatch: 1,
              totalBatches: 1,
              extractedImagesCount: res.extractedImagesCount,
              scannedPagesCount: pendingOcrPageNums.length,
              message: `Running OCR on ${pendingOcrPageNums.length} scanned page(s)...`,
            });

            const ocrRes = await runExternalOcrOnScannedPages({
              documentRecord: updatedDocRecord,
              pageNumbers: pendingOcrPageNums,
              pdfBytes,
              uid: profile.uid,
              actorName: profile.displayName,
              onProgress: (current, total, pageNumber) => {
                setLiveProgress({
                  status: 'OCR_RUNNING',
                  totalPages: total,
                  processedPages: current,
                  currentBatch: 1,
                  totalBatches: 1,
                  extractedImagesCount: res.extractedImagesCount,
                  scannedPagesCount: total,
                  message: `Running Kannada + English OCR (${current}/${total}) — Page ${pageNumber}...`,
                });
              },
            });

            ocrSummary = ` · OCR done on ${ocrRes.processed}/${pendingOcrPageNums.length} scanned page(s)`;
          }
        }
      }

      setPdfReloadKey((k) => k + 1);
      showToast(
        `PDF restored & completed: ${res.processedPages}/${res.totalPages} pages, ${res.extractedImagesCount} original image(s)${ocrSummary}.`,
        res.status === 'FAILED' ? 'error' : 'success'
      );
      await loadAll();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to re-attach PDF and resume.',
        'error'
      );
    } finally {
      setReprocessing(false);
      setLiveProgress(null);
      setAbortController(null);
    }
  };

  const handleTriggerExternalOcr = async (specificPageNumbers?: number[]) => {
    if (!docRecord || !profile?.uid) return;
    const targetPageNumbers =
      specificPageNumbers && specificPageNumbers.length > 0
        ? specificPageNumbers
        : scannedPages.map((p) => p.pageNumber);

    if (targetPageNumbers.length === 0) {
      showToast('No scanned pages require OCR in this document.', 'info');
      return;
    }
    setRunningOcr(true);
    setOcrProgressText(`Preparing OCR for ${targetPageNumbers.length} page(s)...`);
    try {
      const result = await runExternalOcrOnScannedPages({
        documentRecord: docRecord,
        pageNumbers: targetPageNumbers,
        uid: profile.uid,
        actorName: profile.displayName,
        onProgress: (current, total, pageNumber) => {
          setOcrProgressText(`Running OCR (${current}/${total}) — Page ${pageNumber}...`);
        },
      });
      if (result.notConfigured) {
        showToast(
          'OCR engine is NOT CONFIGURED on the server. Set GEMINI_API_KEY or EXTERNAL_OCR_SERVICE_URL first.',
          'error'
        );
      } else {
        const artworkNote =
          result.artworkOnly > 0
            ? ` (${result.artworkOnly} illustration-only)`
            : '';
        showToast(
          `OCR completed: ${result.processed} page(s) processed${artworkNote}${
            result.failed > 0 ? `, ${result.failed} failed` : ''
          }.`,
          result.failed > 0 ? 'info' : 'success'
        );
        await loadAll();
      }
    } catch (err) {
      if (isPdfBinaryMissingError(err)) {
        setMissingBinary(true);
        showToast(
          'This older PDF was cleared from temporary server cache. Tap "Select PDF & Run OCR" once to pick the file — OCR will run automatically.',
          'info'
        );
      } else {
        showToast(
          err instanceof Error ? err.message : 'OCR processing failed.',
          'error'
        );
      }
    } finally {
      setRunningOcr(false);
      setOcrProgressText('');
    }
  };

  const handleVerifyExtraction = async () => {
    if (!docRecord || !profile?.uid) return;
    try {
      await addDocumentReviewLog({
        documentId: docRecord.id,
        action: 'EXTRACTION_VERIFIED',
        summary: `Teacher verified page-wise extraction (${docRecord.extractedPagesCount} pages, ${docRecord.extractedImagesCount} original images).`,
        actorUid: profile.uid,
        actorName: profile.displayName,
      });
      showToast('Document extraction marked as teacher-verified.', 'success');
      await loadAll();
    } catch {
      showToast('Could not save verification log.', 'error');
    }
  };

  const handleDelete = async () => {
    if (!docRecord) return;
    setDeleting(true);
    try {
      await deleteDocumentCascade(docRecord);
      showToast(`Deleted "${docRecord.title}".`, 'success');
      navigate('/teacher/documents', { replace: true });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        <div className="h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!docRecord) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <h1 className="font-display text-xl font-bold text-[#0B1F3A]">
          Document Not Found
        </h1>
        <p className="text-sm text-slate-600">
          This document record does not exist or was deleted.
        </p>
        <Link
          to="/teacher/documents"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to PDF Library</span>
        </Link>
      </div>
    );
  }

  const tabs: { id: DetailTab; label: string; count?: number; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'preview', label: 'PDF & Extracted Text', count: pages.length, icon: FileText },
    { id: 'images', label: 'Original Images', count: images.length, icon: ImageIcon },
    { id: 'ocr', label: 'Scanned & OCR', count: scannedPages.length, icon: ScanText },
    { id: 'metadata', label: 'Metadata & Links', icon: Settings2 },
    { id: 'processing', label: 'Processing & Errors', count: jobs.length, icon: Layers },
  ];

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        <Link
          to="/teacher/documents"
          className="inline-flex items-center gap-1 text-blue-700 hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>PDF Library</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="text-slate-500">{formatCategoryLabel(docRecord.docType)}</span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="text-[#0B1F3A] truncate max-w-md">{docRecord.title}</span>
      </nav>

      {/* Document Summary Header */}
      {(() => {
        const isInterrupted =
          !reprocessing &&
          (isActiveProcessingStatus(docRecord.processingStatus) ||
            docRecord.processingStatus === 'UPLOADED' ||
            docRecord.processingStatus === 'CANCELLED');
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
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-blue-700">
                    {formatCategoryLabel(docRecord.docType)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{docRecord.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{docRecord.pdfContentType || 'UNKNOWN'} PDF</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Storage:{' '}
                    {docRecord.storageBackend === 'firebase_storage'
                      ? 'Firebase Storage'
                      : 'Authenticated Teacher Vault'}
                  </span>
                </div>

                <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
                  {docRecord.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <ProcessingStatusText
                    status={liveProgress?.status ?? docRecord.processingStatus}
                    isRunningLocally={reprocessing}
                  />
                  <span>
                    {liveProgress?.processedPages ?? docRecord.extractedPagesCount}/
                    {liveProgress?.totalPages || docRecord.totalPages} pages extracted
                  </span>
                  <span>
                    {liveProgress?.extractedImagesCount ?? images.length} original images
                  </span>
                  <span>{scannedPages.length} scanned pages</span>
                  <span>
                    {docRecord.originalFileName} ({formatFileSize(docRecord.fileSizeBytes)})
                  </span>
                </div>

                {missingBinary && !reprocessing && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    Temporary server PDF cache was cleared after a server restart. Already
                    extracted pages are safely preserved. Click{' '}
                    <span className="font-semibold">Select PDF &amp; Resume</span> to
                    re-attach <span className="font-mono">{docRecord.originalFileName}</span>{' '}
                    and complete remaining pages.
                  </p>
                )}

                {isInterrupted && !missingBinary && (
                  <p className="text-xs text-amber-700">
                    Previous extraction was interrupted. Click{' '}
                    <span className="font-semibold">Resume Extraction</span> to finish only
                    the remaining pages without re-extracting saved pages.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={reattachInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const picked = e.target.files?.[0];
                    e.target.value = '';
                    if (picked) void handleReattachAndResume(picked);
                  }}
                />
                <button
                  type="button"
                  onClick={() => void handleVerifyExtraction()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Verified</span>
                </button>

                {reprocessing ? (
                  <button
                    type="button"
                    onClick={() => abortController?.abort()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>Cancel Extraction</span>
                  </button>
                ) : missingBinary ? (
                  <button
                    type="button"
                    onClick={() => reattachInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-300 bg-blue-50 text-xs font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Select PDF &amp; Resume</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      void handleReprocess(
                        isInterrupted
                          ? 'resume'
                          : failedPages.length > 0
                          ? 'failed'
                          : 'full'
                      )
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      isInterrupted
                        ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>
                      {isInterrupted
                        ? 'Resume Extraction'
                        : failedPages.length > 0
                        ? `Retry ${failedPages.length} Failed`
                        : 'Re-Extract'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={reprocessing}
                  onClick={() => setDeleteOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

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
          </section>
        );
      })()}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Side-by-Side Original PDF Viewer + Page-Wise Extracted Text */}
      {activeTab === 'preview' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Original Unmodified PDF Viewer */}
          <div className="xl:col-span-6">
            <PdfCanvasViewer
              documentRecord={docRecord}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              reloadKey={pdfReloadKey}
              onReattachFile={(file) => void handleReattachAndResume(file)}
              reattaching={reprocessing}
            />
          </div>

          {/* Right: Page-Wise Extracted Text & Structure */}
          <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#0B1F3A] tabular-nums">
                  Extracted Content · Page {currentPage} of {docRecord.totalPages || pages.length}
                </h2>
                {currentPageData && (
                  <p className="text-xs text-slate-500 tabular-nums">
                    Type: {currentPageData.pageType} · Script: {currentPageData.detectedScript} ·{' '}
                    {currentPageData.wordCount} words · {currentPageData.blocks.length} blocks ·{' '}
                    {currentPageData.imageCount} embedded image(s)
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  type="button"
                  onClick={() => setShowRawText(false)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    !showRawText
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Structured Blocks
                </button>
                <button
                  type="button"
                  onClick={() => setShowRawText(true)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                    showRawText
                      ? 'bg-white text-[#0B1F3A] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Raw Page Text
                </button>
              </div>
            </div>

            {/* Page Strip Quick Jump */}
            {pages.length > 0 && (
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto">
                {pages.map((p) => {
                  const isCurrent = p.pageNumber === currentPage;
                  const isScanned = p.pageType === 'SCANNED_IMAGE';
                  const isFailed = p.processingStatus === 'FAILED';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setCurrentPage(p.pageNumber)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold shrink-0 cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-blue-600 text-white'
                          : isFailed
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : isScanned
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      P{p.pageNumber}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Page Extracted Content Body */}
            <div className="p-5 min-h-[420px] max-h-[680px] overflow-y-auto space-y-4">
              {!currentPageData ? (
                <div className="py-16 text-center space-y-2 text-slate-500">
                  <p className="text-sm font-semibold text-[#0B1F3A]">
                    No extraction record for Page {currentPage}
                  </p>
                  <p className="text-xs">
                    Click Re-Extract above to process this page.
                  </p>
                </div>
              ) : currentPageData.processingStatus === 'FAILED' ? (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1">
                  <p className="font-bold">Page {currentPage} Extraction Failed</p>
                  <p>{currentPageData.errorMessage || 'Unknown page processing error.'}</p>
                </div>
              ) : currentPageData.pageType === 'SCANNED_IMAGE' &&
                !currentPageData.ocrText ? (
                currentPageData.ocrStatus === 'COMPLETED' ? (
                  <div className="p-5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                    <p className="text-sm font-bold text-emerald-950 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Illustration / Artwork Page — OCR Completed</span>
                    </p>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      OCR inspected Page {currentPage} ({currentPageData.ocrEngine || 'Server OCR'}) and verified that it is an artwork or picture-only page with no readable printed text.
                    </p>
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                    <p className="text-sm font-bold text-amber-950 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <span>
                        Scanned Page Detected — {formatOcrStatusLabel(currentPageData.ocrStatus)}
                      </span>
                    </p>
                    <p className="text-xs text-amber-900 leading-relaxed">
                      {ocrStatus?.configured
                        ? `Page ${currentPage} contains scanned raster imagery (${currentPageData.characterCount} selectable chars). Click below to transcribe Kannada & English text with ${ocrStatus.engine}.`
                        : `Page ${currentPage} contains scanned raster imagery with insufficient selectable text (${currentPageData.characterCount} chars). No fake OCR output has been generated.`}
                    </p>
                    {ocrStatus?.configured && (
                      <button
                        type="button"
                        disabled={runningOcr || reprocessing}
                        onClick={() =>
                          missingBinary
                            ? reattachInputRef.current?.click()
                            : void handleTriggerExternalOcr([currentPage])
                        }
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {runningOcr || reprocessing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : missingBinary ? (
                          <Upload className="w-3.5 h-3.5" />
                        ) : (
                          <ScanText className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {runningOcr
                            ? ocrProgressText || 'Running OCR...'
                            : reprocessing
                            ? liveProgress?.message || 'Processing...'
                            : missingBinary
                            ? 'Select PDF & Run OCR'
                            : `Run OCR on Page ${currentPage}`}
                        </span>
                      </button>
                    )}
                  </div>
                )
              ) : showRawText ? (
                <div className="space-y-3">
                  <p className="text-[11px] font-mono text-slate-500">
                    Source: {docRecord.id} · Page {currentPageData.pageNumber}
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-4">
                    {currentPageData.ocrText || currentPageData.rawText || '(Empty page)'}
                  </pre>
                </div>
              ) : currentPageData.blocks.length > 0 ? (
                <div className="space-y-3">
                  {currentPageData.blocks.map((block) => (
                    <div
                      key={block.blockId}
                      className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/40 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
                        <span className="font-semibold text-blue-700 uppercase">
                          {block.type.replace('_', ' ')}
                        </span>
                        <span>
                          {block.documentId} · Page {block.pageNumber} · #{block.order}
                        </span>
                      </div>
                      <p
                        className={`text-sm text-[#0B1F3A] leading-relaxed whitespace-pre-wrap ${
                          block.type === 'heading'
                            ? 'font-display font-bold text-base'
                            : block.type === 'subheading'
                            ? 'font-semibold'
                            : block.type === 'table'
                            ? 'font-mono text-xs bg-white p-2 rounded-lg border border-slate-200'
                            : ''
                        }`}
                      >
                        {block.text}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    {currentPageData.ocrText
                      ? `OCR Text (${currentPageData.ocrEngine || 'External OCR'})`
                      : 'No structured text blocks found on this page.'}
                  </p>
                  {currentPageData.ocrText && (
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4">
                      {currentPageData.ocrText}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Original Images Gallery */}
      {activeTab === 'images' && (
        <OriginalImagesGallery
          documentRecord={docRecord}
          images={images}
          units={relevantUnits}
          lessons={relevantLessons}
          onJumpToPage={(pageNum) => {
            setCurrentPage(pageNum);
            setActiveTab('preview');
          }}
          onImageUpdated={() => void loadAll()}
        />
      )}

      {/* TAB 3: Scanned PDF Detection & Server OCR Inspector */}
      {activeTab === 'ocr' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0B1F3A]">
                  Document OCR Engine Status:{' '}
                  <span
                    className={
                      ocrStatus?.configured ? 'text-emerald-700' : 'text-amber-700'
                    }
                  >
                    {ocrStatus?.configured
                      ? `CONFIGURED · ${ocrStatus.engine}`
                      : 'NOT CONFIGURED'}
                  </span>
                </p>
                <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                  {missingBinary
                    ? `This older PDF is no longer in temporary server cache. Select "${docRecord.originalFileName}" once below — it will be saved locally on your device and OCR will run automatically.`
                    : ocrStatus?.message ||
                      'Server-side Kannada and English OCR for scanned textbook and LBA pages.'}
                </p>
                {runningOcr && ocrProgressText && (
                  <p className="text-xs font-semibold text-blue-700 pt-1">
                    {ocrProgressText}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {missingBinary ? (
                  <button
                    type="button"
                    disabled={reprocessing || runningOcr || scannedPages.length === 0}
                    onClick={() => reattachInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {reprocessing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {reprocessing
                        ? 'Uploading & Running OCR...'
                        : `Select PDF & Run OCR (${scannedPages.length} Scanned)`}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={runningOcr || reprocessing || scannedPages.length === 0}
                    onClick={() => void handleTriggerExternalOcr()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {runningOcr || reprocessing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ScanText className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {runningOcr || reprocessing
                        ? 'Running OCR...'
                        : `Run OCR (${scannedPages.length} Scanned)`}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {liveProgress && (
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-blue-800 truncate">
                    {liveProgress.message}
                  </span>
                  <span className="font-mono font-semibold text-blue-700 shrink-0 tabular-nums">
                    {liveProgress.totalPages > 0
                      ? `${Math.min(
                          100,
                          Math.round(
                            (liveProgress.processedPages / liveProgress.totalPages) * 100
                          )
                        )}%`
                      : '...'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        6,
                        liveProgress.totalPages > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (liveProgress.processedPages / liveProgress.totalPages) * 100
                              )
                            )
                          : 15
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {scannedPages.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-display text-base font-bold text-[#0B1F3A]">
                No Scanned-Only Pages Detected
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                All extracted pages in this PDF contain selectable digital text or are blank. OCR is not required.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scannedPages.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentPage(p.pageNumber);
                          setActiveTab('preview');
                        }}
                        className="font-mono font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        Page {p.pageNumber}
                      </button>
                      <span className="text-slate-400">·</span>
                      <span
                        className={`font-semibold ${
                          p.ocrStatus === 'COMPLETED'
                            ? 'text-emerald-700'
                            : p.ocrStatus === 'FAILED'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {formatOcrStatusLabel(p.ocrStatus)}
                      </span>
                      {typeof p.ocrConfidence === 'number' && (
                        <>
                          <span className="text-slate-400">·</span>
                          <span className="font-mono text-emerald-700 tabular-nums">
                            Confidence: {p.ocrConfidence.toFixed(1)}%
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {p.imageCount} raster image(s) · {p.characterCount} chars
                    </span>
                  </div>

                  {p.ocrText ? (
                    <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4">
                      {p.ocrText}
                    </pre>
                  ) : p.ocrStatus === 'COMPLETED' ? (
                    <p className="text-xs text-emerald-800 bg-emerald-50/70 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                      OCR completed — verified as an illustration / cover artwork page with no printed text.
                    </p>
                  ) : (
                    <p className="text-xs text-slate-600">
                      OCR text has not been extracted yet (status:{' '}
                      <span className="font-semibold">
                        {ocrStatus?.configured ? 'ready to run' : 'NOT CONFIGURED'}
                      </span>
                      ). Click <span className="font-semibold">Run OCR</span> above to transcribe this page.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Metadata & Academic Relationship Editor */}
      {activeTab === 'metadata' && (
        <form
          onSubmit={handleSaveMetadata}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
        >
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#0B1F3A]">
              Edit Document Metadata &amp; Curriculum Associations
            </h2>
            <p className="text-xs text-slate-500">
              Correct document titles, academic classification, and Textbook/LBA links. The original uploaded PDF binary is never altered.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Title *
              </label>
              <input
                type="text"
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Category *
              </label>
              <select
                value={mDocType}
                onChange={(e) => setMDocType(e.target.value as DocumentCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Class
              </label>
              <select
                value={mClassId}
                onChange={(e) => setMClassId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
              >
                <option value="">Unassigned</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subject
              </label>
              <select
                value={mSubjectId}
                onChange={(e) => setMSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
              >
                <option value="">Unassigned</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Academic Year
              </label>
              <select
                value={mYearId}
                onChange={(e) => setMYearId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
              >
                <option value="">Unassigned</option>
                {academicYears.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Medium
              </label>
              <select
                value={mMedium}
                onChange={(e) => setMMedium(e.target.value as TextbookMedium)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
              >
                <option value="English">English</option>
                <option value="Kannada">Kannada</option>
                <option value="Bilingual">Bilingual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Board / Curriculum
              </label>
              <input
                type="text"
                value={mBoard}
                onChange={(e) => setMBoard(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Publisher
              </label>
              <input
                type="text"
                value={mPublisher}
                onChange={(e) => setMPublisher(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Edition
              </label>
              <input
                type="text"
                value={mEdition}
                onChange={(e) => setMEdition(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated Textbook
              </label>
              <select
                value={mTextbookId}
                onChange={(e) => setMTextbookId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
              >
                <option value="">None</option>
                {textbooks
                  .filter(
                    (tb) =>
                      (!mClassId || tb.classId === mClassId) &&
                      (!mSubjectId || tb.subjectId === mSubjectId)
                  )
                  .map((tb) => (
                    <option key={tb.id} value={tb.id}>
                      {tb.titleEn}
                    </option>
                  ))}
              </select>
            </div>

            {mDocType === 'TEXTBOOK' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Associated LBA Document
                </label>
                <select
                  value={mLbaDocId}
                  onChange={(e) => setMLbaDocId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                >
                  <option value="">None</option>
                  {allDocuments
                    .filter(
                      (d) =>
                        d.id !== docRecord.id &&
                        normalizeDocCategory(d.docType) === 'LBA'
                    )
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {mDocType === 'LBA' && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  Assessment Type
                </label>
                <input
                  type="text"
                  value={mAssessmentType}
                  onChange={(e) => setMAssessmentType(e.target.value)}
                  className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  LBA Language
                </label>
                <input
                  type="text"
                  value={mLbaLanguage}
                  onChange={(e) => setMLbaLanguage(e.target.value)}
                  className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm text-[#0B1F3A]"
                />
              </div>
            </div>
          )}

          {/* Read-only File & Storage Metadata */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div>
              <dt className="text-slate-500">Original File Name</dt>
              <dd className="font-mono text-[#0B1F3A] mt-0.5 truncate">
                {docRecord.originalFileName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">File Size</dt>
              <dd className="font-mono text-[#0B1F3A] mt-0.5 tabular-nums">
                {formatFileSize(docRecord.fileSizeBytes)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Storage Path</dt>
              <dd className="font-mono text-[#0B1F3A] mt-0.5 truncate">
                {docRecord.storagePath}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Uploaded By</dt>
              <dd className="text-[#0B1F3A] font-medium mt-0.5">
                {docRecord.uploadedByName || docRecord.createdBy}
              </dd>
            </div>
          </dl>

          {relations.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-[#0B1F3A]">
                Active Academic Relations ({relations.length})
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                {relations.map((r) => (
                  <li key={r.id} className="font-mono">
                    {r.relationType}
                    {r.textbookId ? ` → Textbook: ${r.textbookId}` : ''}
                    {r.classId ? ` · Class: ${r.classId}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingMeta}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingMeta ? 'Saving...' : 'Save Metadata'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: Processing Jobs, Checkpoints, Errors & Audit Trail */}
      {activeTab === 'processing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                  Batch Processing Jobs &amp; Checkpoints ({jobs.length})
                </h2>
                {failedPages.length > 0 && (
                  <button
                    type="button"
                    disabled={reprocessing}
                    onClick={() => void handleReprocess('failed')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Failed Pages ({failedPages.length})</span>
                  </button>
                )}
              </div>

              {jobs.length === 0 ? (
                <p className="text-xs text-slate-500">No processing jobs recorded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <div key={job.id} className="py-3.5 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B1F3A]">
                          Attempt #{job.attemptNumber} · {job.id}
                        </span>
                        <ProcessingStatusText status={job.status} />
                      </div>
                      <p className="text-xs text-slate-600 tabular-nums">
                        Checkpoint: Page {job.lastProcessedPage}/{job.totalPages} · Batch size{' '}
                        {job.batchSize} · Processed {job.processedPages} · Scanned{' '}
                        {job.scannedPagesCount} · Images {job.extractedImagesCount} · OCR:{' '}
                        {job.ocrServiceStatus}
                      </p>
                      {job.summaryMessage && (
                        <p className="text-xs text-slate-700">{job.summaryMessage}</p>
                      )}
                      {job.failedPages.length > 0 && (
                        <p className="text-xs font-semibold text-red-700">
                          Failed pages: {job.failedPages.join(', ')}
                        </p>
                      )}
                      {job.errorLog && job.errorLog.length > 0 && (
                        <ul className="mt-1 space-y-1 bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-800">
                          {job.errorLog.map((e, idx) => (
                            <li key={idx} className="font-mono">
                              {e}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0B1F3A]">
                Teacher Review &amp; Activity Log ({reviewLogs.length})
              </h2>
              {reviewLogs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No teacher review actions logged yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {reviewLogs.map((log) => (
                    <li key={log.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-blue-700">
                          {log.action}
                        </span>
                        <span className="text-slate-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {log.actorName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{log.summary}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteOpen}
        title="Delete Document and Extracted Records?"
        description={`Permanently delete "${docRecord.title}", the original PDF binary, ${pages.length} extracted page record(s), and ${images.length} extracted original image(s)?`}
        confirmLabel="Delete Permanently"
        busy={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
