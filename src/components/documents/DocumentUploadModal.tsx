import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { Modal } from '../Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { createTextbook, sanitizeId } from '../../services/database';
import { createDocumentRecord } from '../../services/documentDatabase';
import { uploadOriginalPdf } from '../../services/documentStorage';
import {
  runPdfExtractionPipeline,
  validatePdfFile,
} from '../../services/pdfExtractionEngine';
import type {
  AcademicClass,
  AcademicYear,
  DocumentCategory,
  DocumentRecord,
  Subject,
  Textbook,
  TextbookMedium,
} from '../../types/models';
import { DOCUMENT_CATEGORIES, formatFileSize } from './DocumentStatusLabel';

interface QueuedPdfItem {
  localId: string;
  file: File;
  title: string;
  state: 'queued' | 'uploading' | 'extracting' | 'completed' | 'partial' | 'failed' | 'cancelled';
  uploadPercent: number;
  extractPercent: number;
  message: string;
  documentId?: string;
}

interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
  onCompleted: () => void;
  defaultCategory?: DocumentCategory;
  classes: AcademicClass[];
  subjects: Subject[];
  academicYears: AcademicYear[];
  textbooks: Textbook[];
  existingDocuments: DocumentRecord[];
}

export function DocumentUploadModal({
  open,
  onClose,
  onCompleted,
  defaultCategory = 'TEXTBOOK',
  classes,
  subjects,
  academicYears,
  textbooks,
  existingDocuments,
}: DocumentUploadModalProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeYear = academicYears.find((y) => y.isActive) ?? academicYears[0];

  const [docType, setDocType] = useState<DocumentCategory>(defaultCategory);
  const [classId, setClassId] = useState<string>('');
  const [subjectId, setSubjectId] = useState<string>('');
  const [academicYearId, setAcademicYearId] = useState<string>(activeYear?.id ?? '');
  const [medium, setMedium] = useState<TextbookMedium>('English');
  const [board, setBoard] = useState<string>('Karnataka State / DSERT');
  const [publisher, setPublisher] = useState<string>('');
  const [edition, setEdition] = useState<string>('');
  const [associatedTextbookId, setAssociatedTextbookId] = useState<string>('');
  const [associatedLbaDocumentId, setAssociatedLbaDocumentId] = useState<string>('');

  // LBA-specific metadata fields
  const [assessmentType, setAssessmentType] = useState<string>('Formative LBA');
  const [lbaLanguage, setLbaLanguage] = useState<string>('Kannada + English');

  const [queue, setQueue] = useState<QueuedPdfItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  // Filter textbooks to matching Class & Subject so teachers aren't forced into mismatched links
  const matchingTextbooks = useMemo(() => {
    return textbooks.filter((tb) => {
      if (classId && tb.classId !== classId) return false;
      if (subjectId && tb.subjectId !== subjectId) return false;
      return tb.status !== 'archived';
    });
  }, [textbooks, classId, subjectId]);

  const existingLbaDocs = useMemo(() => {
    return existingDocuments.filter((d) => {
      const cat = String(d.docType).toUpperCase();
      if (cat !== 'LBA') return false;
      if (classId && d.classId && d.classId !== classId) return false;
      if (subjectId && d.subjectId && d.subjectId !== subjectId) return false;
      return true;
    });
  }, [existingDocuments, classId, subjectId]);

  const addFilesToQueue = async (filesList: FileList | File[]) => {
    const incoming = Array.from(filesList);
    if (incoming.length === 0) return;

    const errors: string[] = [];
    const accepted: QueuedPdfItem[] = [];

    for (const file of incoming) {
      const check = await validatePdfFile(file);
      if (!check.valid) {
        errors.push(check.error || `Invalid file: ${file.name}`);
        continue;
      }
      const cleanTitle = file.name
        .replace(/\.pdf$/i, '')
        .replace(/[_-]+/g, ' ')
        .trim()
        .slice(0, 180);
      accepted.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        title: cleanTitle || 'Untitled PDF Document',
        state: 'queued',
        uploadPercent: 0,
        extractPercent: 0,
        message: 'Validated PDF ready to upload',
      });
    }

    setValidationErrors(errors);
    if (accepted.length > 0) {
      setQueue((prev) => [...prev, ...accepted]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (running) return;
    if (e.dataTransfer.files?.length) {
      void addFilesToQueue(e.dataTransfer.files);
    }
  };

  const removeQueueItem = (localId: string) => {
    if (running) return;
    setQueue((prev) => prev.filter((item) => item.localId !== localId));
  };

  const updateItemTitle = (localId: string, newTitle: string) => {
    setQueue((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, title: newTitle } : item
      )
    );
  };

  const handleCancelActive = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      showToast('Cancelling active upload / extraction batch...', 'info');
    }
  };

  const handleStartUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid) {
      showToast('You must be signed in as an authorised teacher.', 'error');
      return;
    }
    const pendingItems = queue.filter((q) => q.state === 'queued' || q.state === 'failed');
    if (pendingItems.length === 0) {
      showToast('Please add at least one valid PDF file.', 'error');
      return;
    }

    setRunning(true);
    const controller = new AbortController();
    abortControllerRef.current = controller;

    let completedCount = 0;
    let partialCount = 0;
    let failedCount = 0;

    for (const item of pendingItems) {
      if (controller.signal.aborted) {
        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? { ...q, state: 'cancelled', message: 'Cancelled before upload' }
              : q
          )
        );
        continue;
      }

      const documentId = sanitizeId(
        `doc-${docType.toLowerCase()}-${Date.now().toString(36)}-${Math.random()
          .toString(36)
          .slice(2, 6)}`
      );

      setQueue((prev) =>
        prev.map((q) =>
          q.localId === item.localId
            ? {
                ...q,
                documentId,
                state: 'uploading',
                uploadPercent: 5,
                message: 'Uploading original unmodified PDF...',
              }
            : q
        )
      );

      try {
        // 1. Upload unmodified PDF binary first (streams 2 MB slices from disk without loading entire PDF into RAM yet)
        const uploadResult = await uploadOriginalPdf(documentId, item.file, {
          signal: controller.signal,
          onProgress: (pct) => {
            setQueue((prev) =>
              prev.map((q) =>
                q.localId === item.localId
                  ? {
                      ...q,
                      uploadPercent: pct,
                      message: `Uploading PDF (${pct}%)...`,
                    }
                  : q
              )
            );
          },
        });

        // 2. Auto-register in Textbook Manager for new TEXTBOOK PDFs with Class & Subject
        const cleanDocTitle =
          item.title.trim() || item.file.name.replace(/\.pdf$/i, '').trim() || 'Uploaded Textbook';
        let effectiveTextbookId = associatedTextbookId || undefined;
        if (docType === 'TEXTBOOK' && !effectiveTextbookId && classId && subjectId) {
          const safeTitleEn = cleanDocTitle.length >= 2 ? cleanDocTitle : `Textbook ${cleanDocTitle}`;
          try {
            effectiveTextbookId = await createTextbook({
              classId,
              subjectId,
              academicYearId: academicYearId || undefined,
              titleEn: safeTitleEn,
              board: board.trim() || undefined,
              medium,
              publisher: publisher.trim() || undefined,
              edition: edition.trim() || undefined,
              sourceDocumentId: documentId,
              status: 'published',
              uid: profile.uid,
            });
          } catch {
            // Non-blocking: Textbook Manager can still sync from this PDF later
          }
        }

        // 3. Create Firestore DocumentRecord
        const createdDoc = await createDocumentRecord({
          id: documentId,
          title: cleanDocTitle,
          docType,
          classId: classId || undefined,
          subjectId: subjectId || undefined,
          academicYearId: academicYearId || undefined,
          medium,
          board: board.trim() || undefined,
          publisher: publisher.trim() || undefined,
          edition: edition.trim() || undefined,
          originalFileName: item.file.name,
          mimeType: item.file.type || 'application/pdf',
          fileSizeBytes: uploadResult.fileSizeBytes,
          storagePath: uploadResult.storagePath,
          storageBackend: uploadResult.storageBackend,
          associatedTextbookId: effectiveTextbookId,
          associatedLbaDocumentId:
            docType === 'TEXTBOOK' ? associatedLbaDocumentId || undefined : undefined,
          assessmentType: docType === 'LBA' ? assessmentType.trim() || undefined : undefined,
          lbaLanguage: docType === 'LBA' ? lbaLanguage.trim() || undefined : undefined,
          uploadedByName: profile.displayName,
          uid: profile.uid,
        });

        setQueue((prev) =>
          prev.map((q) =>
            q.localId === item.localId
              ? {
                  ...q,
                  state: 'extracting',
                  uploadPercent: 100,
                  extractPercent: 2,
                  message: 'Uploaded. Starting fast page-wise text & image extraction...',
                }
              : q
          )
        );

        // Read bytes right before extraction (avoids holding multiple huge PDFs in memory during upload)
        const pdfBytes = await item.file.arrayBuffer();

        // 3. Run real PDF.js batch extraction pipeline
        const result = await runPdfExtractionPipeline({
          documentRecord: createdDoc,
          pdfBytes,
          uid: profile.uid,
          actorName: profile.displayName,
          preferredStorageBackend: uploadResult.storageBackend,
          signal: controller.signal,
          onProgress: (prog) => {
            const pct =
              prog.totalPages > 0
                ? Math.min(99, Math.max(4, Math.round((prog.processedPages / prog.totalPages) * 100)))
                : 10;
            setQueue((prev) =>
              prev.map((q) =>
                q.localId === item.localId
                  ? { ...q, extractPercent: pct, message: prog.message }
                  : q
              )
            );
          },
        });

        if (result.status === 'CANCELLED') {
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId
                ? {
                    ...q,
                    state: 'cancelled',
                    message: `Cancelled. Preserved ${result.processedPages}/${result.totalPages} extracted pages.`,
                  }
                : q
            )
          );
        } else if (result.status === 'PARTIALLY_COMPLETED') {
          partialCount++;
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId
                ? {
                    ...q,
                    state: 'partial',
                    message:
                      result.scannedPagesCount > 0 && result.ocrStatus === 'NOT_CONFIGURED'
                        ? `Saved! Extracted ${result.processedPages}/${result.totalPages} pages · ${result.extractedImagesCount} original image(s) (${result.scannedPagesCount} picture-only/scanned page noted for optional OCR)`
                        : `Partially completed (${result.processedPages}/${result.totalPages} pages, ${result.failedPages.length} failed)`,
                  }
                : q
            )
          );
        } else if (result.status === 'FAILED') {
          failedCount++;
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId
                ? { ...q, state: 'failed', message: 'Extraction failed.' }
                : q
            )
          );
        } else {
          completedCount++;
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId
                ? {
                    ...q,
                    state: 'completed',
                    message: `Completed: ${result.processedPages}/${result.totalPages} page(s) extracted · ${result.extractedImagesCount} original image(s) saved.`,
                  }
                : q
            )
          );
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId
                ? { ...q, state: 'cancelled', message: 'Upload cancelled by teacher.' }
                : q
            )
          );
        } else {
          failedCount++;
          let msg = err instanceof Error ? err.message : 'Upload or extraction failed.';
          if (msg.startsWith('{') && msg.includes('"error"')) {
            try {
              const parsed = JSON.parse(msg) as { error?: string; operationType?: string };
              msg = parsed.error
                ? `${parsed.error} Please retry this document.`
                : 'Database permission error during extraction. Please retry.';
            } catch {
              // keep original message
            }
          }
          setQueue((prev) =>
            prev.map((q) =>
              q.localId === item.localId ? { ...q, state: 'failed', message: msg } : q
            )
          );
        }
      }
    }

    abortControllerRef.current = null;
    setRunning(false);
    onCompleted();

    if (completedCount > 0 || partialCount > 0) {
      showToast(
        `Processed ${completedCount + partialCount} PDF(s)${
          failedCount > 0 ? ` (${failedCount} failed)` : ''
        }.`,
        'success'
      );
    } else if (failedCount > 0) {
      showToast(`${failedCount} document(s) failed to upload or extract.`, 'error');
    }
  };

  const handleCloseSafe = () => {
    if (running) {
      showToast('Please wait for processing to finish or click Cancel first.', 'info');
      return;
    }
    setQueue([]);
    setValidationErrors([]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleCloseSafe}
      title="Upload Academic PDF Documents"
      subtitle="Upload one or multiple PDFs (Textbooks, LBA documents, Workbooks, Teacher Guides) for page-wise text and original image extraction."
      size="xl"
    >
      <form onSubmit={handleStartUpload} className="space-y-6">
        {/* Drag & Drop Multi-PDF Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!running) setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
            dragActive
              ? 'border-blue-600 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-400'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            disabled={running}
            onChange={(e) => {
              if (e.target.files) {
                void addFilesToQueue(e.target.files);
                e.target.value = '';
              }
            }}
            className="hidden"
          />
          <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#0B1F3A]">
            Drag and drop single or multiple PDF files here
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Validates PDF signature (%PDF-) · Up to 200 MB per file · Original PDFs are preserved unmodified
          </p>
          <button
            type="button"
            disabled={running}
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-[#0B1F3A] hover:border-blue-500 hover:text-blue-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Select PDF Files</span>
          </button>
        </div>

        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1">
            {validationErrors.map((err, i) => (
              <p key={i} className="text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{err}</span>
              </p>
            ))}
          </div>
        )}

        {/* Queued Files List */}
        {queue.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#0B1F3A] tabular-nums">
                Selected PDF Queue ({queue.length})
              </p>
              {!running && (
                <button
                  type="button"
                  onClick={() => setQueue([])}
                  className="text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  Clear Queue
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
              {queue.map((item) => (
                <div key={item.localId} className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <input
                        type="text"
                        value={item.title}
                        disabled={running || item.state !== 'queued'}
                        onChange={(e) => updateItemTitle(item.localId, e.target.value)}
                        aria-label="Document title"
                        className="w-full text-sm font-semibold text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-blue-500 disabled:bg-transparent disabled:border-transparent disabled:px-0"
                      />
                      <p className="text-xs text-slate-500 truncate tabular-nums">
                        {item.file.name} · {formatFileSize(item.file.size)}
                      </p>
                    </div>
                    {!running && item.state === 'queued' && (
                      <button
                        type="button"
                        onClick={() => removeQueueItem(item.localId)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Remove ${item.file.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {item.state === 'completed' && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-1" />
                    )}
                    {item.state === 'partial' && (
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-1" />
                    )}
                    {(item.state === 'failed' || item.state === 'cancelled') && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-1" />
                    )}
                    {(item.state === 'uploading' || item.state === 'extracting') && (
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0 mt-1" />
                    )}
                  </div>

                  {(item.state === 'uploading' || item.state === 'extracting') && (
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          item.state === 'extracting' ? 'bg-emerald-600' : 'bg-blue-600'
                        }`}
                        style={{
                          width: `${
                            item.state === 'extracting'
                              ? item.extractPercent
                              : item.uploadPercent
                          }%`,
                        }}
                      />
                    </div>
                  )}

                  <p
                    className={`text-xs ${
                      item.state === 'failed' || item.state === 'cancelled'
                        ? 'text-red-700'
                        : item.state === 'partial'
                        ? 'text-amber-700'
                        : item.state === 'completed'
                        ? 'text-emerald-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {item.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata Classification Grid */}
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <h3 className="text-sm font-bold text-[#0B1F3A]">
            Academic Metadata &amp; Classification
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Category *
              </label>
              <select
                value={docType}
                disabled={running}
                onChange={(e) => setDocType(e.target.value as DocumentCategory)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                {DOCUMENT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label} ({c.value})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {docType === 'LBA' ? 'Applicable Class' : 'Class'}
              </label>
              <select
                value={classId}
                disabled={running}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setAssociatedTextbookId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="">Select Class (optional)</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn} ({c.nameKn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {docType === 'LBA' ? 'Applicable Subject' : 'Subject'}
              </label>
              <select
                value={subjectId}
                disabled={running}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setAssociatedTextbookId('');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="">Select Subject (optional)</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn} ({s.nameKn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {docType === 'LBA' ? 'Applicable Academic Year' : 'Academic Year'}
              </label>
              <select
                value={academicYearId}
                disabled={running}
                onChange={(e) => setAcademicYearId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="">Select Academic Year</option>
                {academicYears.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name} {y.isActive ? '(Active)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Medium
              </label>
              <select
                value={medium}
                disabled={running}
                onChange={(e) => setMedium(e.target.value as TextbookMedium)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="English">English</option>
                <option value="Kannada">Kannada</option>
                <option value="Bilingual">Bilingual (Kannada + English)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Board / Curriculum
              </label>
              <input
                type="text"
                value={board}
                disabled={running}
                onChange={(e) => setBoard(e.target.value)}
                placeholder="e.g., Karnataka State / NCERT"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Publisher (optional)
              </label>
              <input
                type="text"
                value={publisher}
                disabled={running}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="e.g., KTBS / NCERT"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Edition (optional)
              </label>
              <input
                type="text"
                value={edition}
                disabled={running}
                onChange={(e) => setEdition(e.target.value)}
                placeholder="e.g., 2026 Revised"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associate with Textbook (optional)
              </label>
              <select
                value={associatedTextbookId}
                disabled={running}
                onChange={(e) => setAssociatedTextbookId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="">None (Do not force link)</option>
                {matchingTextbooks.map((tb) => (
                  <option key={tb.id} value={tb.id}>
                    {tb.titleEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* LBA-specific fields */}
          {docType === 'LBA' && (
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  LBA Assessment Type
                </label>
                <input
                  type="text"
                  value={assessmentType}
                  disabled={running}
                  onChange={(e) => setAssessmentType(e.target.value)}
                  placeholder="e.g., Formative LBA / Unit Assessment / FA1"
                  className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                  LBA Language
                </label>
                <input
                  type="text"
                  value={lbaLanguage}
                  disabled={running}
                  onChange={(e) => setLbaLanguage(e.target.value)}
                  placeholder="e.g., Kannada, English, Kannada + English"
                  className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>
          )}

          {/* Optional LBA link when uploading a Textbook */}
          {docType === 'TEXTBOOK' && existingLbaDocs.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated LBA Document (optional)
              </label>
              <select
                value={associatedLbaDocumentId}
                disabled={running}
                onChange={(e) => setAssociatedLbaDocumentId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
              >
                <option value="">None</option>
                {existingLbaDocs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Stored privately for authorised teachers only. Never visible in Student Hub.
          </p>

          <div className="flex items-center gap-3">
            {running ? (
              <button
                type="button"
                onClick={handleCancelActive}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
              >
                Cancel Upload / Extraction
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCloseSafe}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={queue.filter((q) => q.state === 'queued' || q.state === 'failed').length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>
                    {queue.some((q) => q.state === 'failed') &&
                    !queue.some((q) => q.state === 'queued')
                      ? `Retry Failed (${queue.filter((q) => q.state === 'failed').length})`
                      : `Upload & Extract (${queue.filter((q) => q.state === 'queued' || q.state === 'failed').length})`}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
}
