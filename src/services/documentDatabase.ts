import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import type {
  DetectedScript,
  DocumentCategory,
  DocumentPage,
  DocumentProcessingJob,
  DocumentProcessingStatus,
  DocumentRecord,
  DocumentRelation,
  DocumentReviewLog,
  ExtractedImage,
  ExtractedTextBlock,
  ImageSourceLabel,
  OcrStatus,
  PageType,
  PdfContentType,
  StorageBackend,
  TextbookMedium,
} from '../types/models';
import { COLLECTIONS, sanitizeId } from './database';
import { deleteDocumentBinaries } from './documentStorage';
import { cachedRead, invalidateReadCache, READ_CACHE_TTL } from './firestoreReadCache';

export const DOC_COLLECTIONS = {
  documents: COLLECTIONS.documents,
  documentPages: 'documentPages',
  extractedImages: 'extractedImages',
  documentProcessingJobs: 'documentProcessingJobs',
  documentRelations: 'documentRelations',
  documentReviewLogs: 'documentReviewLogs',
} as const;

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Please connect Firebase before saving documents.');
  }
  return db;
}

function resolveUid(fallbackUid: string): string {
  return auth?.currentUser?.uid || fallbackUid;
}

function sanitizeOptionalId(val?: string): string | undefined {
  if (!val || !val.trim()) return undefined;
  const cleaned = sanitizeId(val);
  return cleaned || undefined;
}

function normalizeDocTitle(raw: string, fallback = 'Untitled PDF Document'): string {
  const trimmed = raw.trim().slice(0, 200);
  if (trimmed.length >= 2) return trimmed;
  return trimmed.length === 1 ? `${trimmed} PDF` : fallback;
}

function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code || '';
  const msg = err instanceof Error ? err.message : String(err);
  return (
    code === 'permission-denied' ||
    msg.toLowerCase().includes('missing or insufficient permissions') ||
    msg.toLowerCase().includes('permission-denied')
  );
}

/**
 * Retries a Firestore mutation once after forcing a fresh Firebase ID token if a
 * long extraction session crosses the 60-minute JWT expiry boundary.
 */
async function runWithAuthRefreshRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isPermissionDeniedError(err) && auth?.currentUser) {
      try {
        await auth.currentUser.getIdToken(true);
        await new Promise((r) => window.setTimeout(r, 450));
        return await fn();
      } catch {
        throw err;
      }
    }
    throw err;
  }
}

function stripEmpty<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== '') {
      out[k] = v;
    }
  }
  return out;
}

export function normalizeDocCategory(
  raw: string | undefined
): DocumentCategory {
  const upper = (raw || 'OTHER').toUpperCase();
  if (
    upper === 'TEXTBOOK' ||
    upper === 'LBA' ||
    upper === 'WORKBOOK' ||
    upper === 'TEACHER_GUIDE' ||
    upper === 'SUPPLEMENTARY' ||
    upper === 'OTHER'
  ) {
    return upper;
  }
  if (upper === 'WORKSHEET') return 'WORKBOOK';
  if (upper === 'REFERENCE') return 'SUPPLEMENTARY';
  return 'OTHER';
}

export function mapProcessingStatusToLegacyStatus(
  status: DocumentProcessingStatus
): 'uploaded' | 'processing' | 'ready' | 'archived' | 'failed' {
  switch (status) {
    case 'COMPLETED':
    case 'PARTIALLY_COMPLETED':
      return 'ready';
    case 'FAILED':
    case 'CANCELLED':
      return 'failed';
    case 'UPLOADED':
      return 'uploaded';
    default:
      return 'processing';
  }
}

// =============================================================================
// DOCUMENTS
// =============================================================================

export async function listAllDocuments(): Promise<DocumentRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = DOC_COLLECTIONS.documents;
  return cachedRead('documents:all', READ_CACHE_TTL.documents, async () => {
    try {
      const snap = await getDocs(query(collection(firestore, path), limit(250)));
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentRecord, 'id'>) }))
        .sort((a, b) => {
          const at = a.createdAt?.toMillis?.() ?? 0;
          const bt = b.createdAt?.toMillis?.() ?? 0;
          return bt - at;
        });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function getDocumentById(documentId: string): Promise<DocumentRecord | null> {
  if (!isFirebaseConfigured || !db) return null;
  const path = `${DOC_COLLECTIONS.documents}/${documentId}`;
  try {
    const snap = await getDoc(doc(db, DOC_COLLECTIONS.documents, documentId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<DocumentRecord, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CreateDocumentRecordInput {
  id: string;
  title: string;
  docType: DocumentCategory;
  classId?: string;
  subjectId?: string;
  academicYearId?: string;
  medium?: TextbookMedium;
  board?: string;
  publisher?: string;
  edition?: string;
  originalFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  storagePath: string;
  storageBackend: StorageBackend;
  associatedTextbookId?: string;
  associatedLbaDocumentId?: string;
  assessmentType?: string;
  lbaLanguage?: string;
  uploadedByName?: string;
  uid: string;
}

export async function createDocumentRecord(
  input: CreateDocumentRecordInput
): Promise<DocumentRecord> {
  const firestore = ensureDb();
  const id = sanitizeId(input.id);
  const path = `${DOC_COLLECTIONS.documents}/${id}`;

  const effectiveUid = resolveUid(input.uid);

  const payload = stripEmpty({
    title: normalizeDocTitle(input.title),
    docType: input.docType,
    classId: sanitizeOptionalId(input.classId),
    subjectId: sanitizeOptionalId(input.subjectId),
    academicYearId: sanitizeOptionalId(input.academicYearId),
    medium: input.medium,
    board: input.board?.trim().slice(0, 120),
    publisher: input.publisher?.trim().slice(0, 140),
    edition: input.edition?.trim().slice(0, 80),
    totalPages: 0,
    extractedPagesCount: 0,
    scannedPagesCount: 0,
    extractedImagesCount: 0,
    originalFileName: input.originalFileName.trim().slice(0, 255) || 'document.pdf',
    mimeType: input.mimeType.slice(0, 100),
    fileSizeBytes: Math.max(0, Math.min(209715200, Math.round(input.fileSizeBytes))),
    storagePath: input.storagePath.slice(0, 512),
    storageBackend: input.storageBackend,
    processingStatus: 'UPLOADED' as DocumentProcessingStatus,
    status: 'uploaded' as const,
    pdfContentType: 'UNKNOWN' as PdfContentType,
    ocrStatus: 'NOT_REQUIRED' as OcrStatus,
    associatedTextbookId: sanitizeOptionalId(input.associatedTextbookId),
    associatedLbaDocumentId: sanitizeOptionalId(input.associatedLbaDocumentId),
    assessmentType: input.assessmentType?.trim().slice(0, 100),
    lbaLanguage: input.lbaLanguage?.trim().slice(0, 60),
    failedPages: [],
    uploadedByName: input.uploadedByName?.trim().slice(0, 120),
    createdBy: effectiveUid,
    updatedBy: effectiveUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await runWithAuthRefreshRetry(() =>
      setDoc(doc(firestore, DOC_COLLECTIONS.documents, id), payload)
    );

    // Sync explicit academic relationships if provided
    if (input.associatedTextbookId) {
      if (input.docType === 'TEXTBOOK') {
        await updateDoc(doc(firestore, COLLECTIONS.textbooks, input.associatedTextbookId), {
          sourceDocumentId: id,
          storagePath: input.storagePath.slice(0, 512),
          updatedBy: input.uid,
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);

        await upsertDocumentRelation({
          relationType: 'TEXTBOOK_DOCUMENT',
          documentId: id,
          textbookId: input.associatedTextbookId,
          classId: input.classId,
          subjectId: input.subjectId,
          academicYearId: input.academicYearId,
          uid: input.uid,
        });
      } else if (input.docType === 'LBA') {
        await upsertDocumentRelation({
          relationType: 'LBA_TEXTBOOK',
          documentId: id,
          textbookId: input.associatedTextbookId,
          classId: input.classId,
          subjectId: input.subjectId,
          academicYearId: input.academicYearId,
          uid: input.uid,
        });
      } else {
        await upsertDocumentRelation({
          relationType: 'SUPPLEMENTARY_TEXTBOOK',
          documentId: id,
          textbookId: input.associatedTextbookId,
          classId: input.classId,
          subjectId: input.subjectId,
          academicYearId: input.academicYearId,
          uid: input.uid,
        });
      }
    }

    invalidateReadCache('documents', 'textbooks');
    const created = await getDocumentById(id);
    if (!created) throw new Error('Document record could not be read back after creation.');
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function safeBoundedInt(val: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export async function updateDocumentProcessingFields(
  documentId: string,
  updates: {
    processingStatus?: DocumentProcessingStatus;
    totalPages?: number;
    extractedPagesCount?: number;
    scannedPagesCount?: number;
    extractedImagesCount?: number;
    pdfContentType?: PdfContentType;
    ocrStatus?: OcrStatus;
    storagePath?: string;
    storageBackend?: StorageBackend;
    latestJobId?: string;
    failedPages?: number[];
    lastError?: string;
    uid: string;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.documents}/${documentId}`;
  try {
    const effectiveUid = resolveUid(updates.uid);
    const payload: Record<string, unknown> = {
      updatedBy: effectiveUid,
      updatedAt: serverTimestamp(),
    };
    if (updates.processingStatus !== undefined) {
      payload.processingStatus = updates.processingStatus;
      payload.status = mapProcessingStatusToLegacyStatus(updates.processingStatus);
    }
    if (updates.totalPages !== undefined) {
      payload.totalPages = safeBoundedInt(updates.totalPages, 0, 5000);
    }
    if (updates.extractedPagesCount !== undefined) {
      payload.extractedPagesCount = safeBoundedInt(updates.extractedPagesCount, 0, 5000);
    }
    if (updates.scannedPagesCount !== undefined) {
      payload.scannedPagesCount = safeBoundedInt(updates.scannedPagesCount, 0, 5000);
    }
    if (updates.extractedImagesCount !== undefined) {
      payload.extractedImagesCount = safeBoundedInt(updates.extractedImagesCount, 0, 50000);
    }
    if (updates.pdfContentType !== undefined) {
      payload.pdfContentType = updates.pdfContentType;
    }
    if (updates.ocrStatus !== undefined) {
      payload.ocrStatus = updates.ocrStatus;
    }
    if (updates.storagePath !== undefined && updates.storagePath.trim()) {
      payload.storagePath = updates.storagePath.slice(0, 512);
    }
    if (updates.storageBackend !== undefined) {
      payload.storageBackend = updates.storageBackend;
    }
    if (updates.latestJobId !== undefined) {
      payload.latestJobId = sanitizeOptionalId(updates.latestJobId) ?? '';
    }
    if (updates.failedPages !== undefined) {
      payload.failedPages = updates.failedPages
        .slice(0, 500)
        .map((n) => Math.round(Number(n)))
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 5000);
    }
    if (updates.lastError !== undefined) {
      payload.lastError = String(updates.lastError).slice(0, 750);
    }

    await runWithAuthRefreshRetry(() =>
      updateDoc(doc(firestore, DOC_COLLECTIONS.documents, documentId), payload)
    );
    invalidateReadCache('documents');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDocumentMetadata(
  documentId: string,
  input: {
    title: string;
    docType: DocumentCategory;
    classId?: string;
    subjectId?: string;
    academicYearId?: string;
    medium?: TextbookMedium;
    board?: string;
    publisher?: string;
    edition?: string;
    associatedTextbookId?: string;
    associatedLbaDocumentId?: string;
    assessmentType?: string;
    lbaLanguage?: string;
    uid: string;
    actorName: string;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.documents}/${documentId}`;
  try {
    const effectiveUid = resolveUid(input.uid);
    const cleanPayload: Record<string, unknown> = {
      title: normalizeDocTitle(input.title),
      docType: input.docType,
      classId: sanitizeOptionalId(input.classId) ?? '',
      subjectId: sanitizeOptionalId(input.subjectId) ?? '',
      academicYearId: sanitizeOptionalId(input.academicYearId) ?? '',
      associatedTextbookId: sanitizeOptionalId(input.associatedTextbookId) ?? '',
      associatedLbaDocumentId: sanitizeOptionalId(input.associatedLbaDocumentId) ?? '',
      board: (input.board ?? '').trim().slice(0, 120),
      publisher: (input.publisher ?? '').trim().slice(0, 140),
      edition: (input.edition ?? '').trim().slice(0, 80),
      assessmentType: (input.assessmentType ?? '').trim().slice(0, 100),
      lbaLanguage: (input.lbaLanguage ?? '').trim().slice(0, 60),
      updatedBy: effectiveUid,
      updatedAt: serverTimestamp(),
    };
    if (input.medium) {
      cleanPayload.medium = input.medium;
    }

    await runWithAuthRefreshRetry(() =>
      updateDoc(doc(firestore, DOC_COLLECTIONS.documents, documentId), cleanPayload)
    );

    if (input.associatedTextbookId) {
      if (input.docType === 'TEXTBOOK') {
        await updateDoc(doc(firestore, COLLECTIONS.textbooks, input.associatedTextbookId), {
          sourceDocumentId: documentId,
          updatedBy: input.uid,
          updatedAt: serverTimestamp(),
        }).catch(() => undefined);
      }
      await upsertDocumentRelation({
        relationType:
          input.docType === 'LBA'
            ? 'LBA_TEXTBOOK'
            : input.docType === 'TEXTBOOK'
            ? 'TEXTBOOK_DOCUMENT'
            : 'SUPPLEMENTARY_TEXTBOOK',
        documentId,
        textbookId: input.associatedTextbookId,
        relatedDocumentId: input.associatedLbaDocumentId,
        classId: input.classId,
        subjectId: input.subjectId,
        academicYearId: input.academicYearId,
        uid: input.uid,
      });
    }

    await addDocumentReviewLog({
      documentId,
      action: 'METADATA_UPDATED',
      summary: `Updated metadata for "${input.title.trim()}" (${input.docType}).`,
      actorUid: input.uid,
      actorName: input.actorName,
    });
    invalidateReadCache('documents', 'textbooks');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function archiveDocumentRecord(documentId: string, uid: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.documents}/${documentId}`;
  try {
    const effectiveUid = resolveUid(uid);
    await runWithAuthRefreshRetry(() =>
      updateDoc(doc(firestore, DOC_COLLECTIONS.documents, documentId), {
        status: 'archived',
        updatedBy: effectiveUid,
        updatedAt: serverTimestamp(),
      })
    );
    invalidateReadCache('documents', 'textbooks');
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDocumentCascade(docRecord: DocumentRecord): Promise<void> {
  const firestore = ensureDb();
  const docId = docRecord.id;

  const [pages, images, jobs, relations, logs] = await Promise.all([
    listDocumentPages(docId).catch(() => [] as DocumentPage[]),
    listExtractedImagesByDocument(docId).catch(() => [] as ExtractedImage[]),
    listProcessingJobsByDocument(docId).catch(() => [] as DocumentProcessingJob[]),
    listDocumentRelationsByDocument(docId).catch(() => [] as DocumentRelation[]),
    listDocumentReviewLogs(docId).catch(() => [] as DocumentReviewLog[]),
  ]);

  // 1. Delete binary files (Firebase Storage and/or Server Vault)
  await deleteDocumentBinaries(docRecord, images);

  // 2. Delete Firestore child records in safe chunks of <= 400
  const refsToDelete = [
    ...pages.map((p) => doc(firestore, DOC_COLLECTIONS.documentPages, p.id)),
    ...images.map((i) => doc(firestore, DOC_COLLECTIONS.extractedImages, i.id)),
    ...jobs.map((j) => doc(firestore, DOC_COLLECTIONS.documentProcessingJobs, j.id)),
    ...relations.map((r) => doc(firestore, DOC_COLLECTIONS.documentRelations, r.id)),
    ...logs.map((l) => doc(firestore, DOC_COLLECTIONS.documentReviewLogs, l.id)),
    doc(firestore, DOC_COLLECTIONS.documents, docId),
  ];

  try {
    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(firestore);
      for (const ref of refsToDelete.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }
    invalidateReadCache('documents', `documentPages:${docId}`, `extractedImages:${docId}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${DOC_COLLECTIONS.documents}/${docId}`);
  }
}

// =============================================================================
// DOCUMENT PAGES (Page-Wise Extracted Text & Blocks)
// =============================================================================

export interface SaveDocumentPageInput {
  documentId: string;
  pageNumber: number;
  pageType: PageType;
  processingStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'OCR_PENDING' | 'OCR_COMPLETED';
  ocrStatus: OcrStatus;
  detectedScript: DetectedScript;
  rawText: string;
  ocrText?: string;
  ocrConfidence?: number;
  ocrEngine?: string;
  characterCount: number;
  wordCount: number;
  imageCount: number;
  tablesCount?: number;
  questionsCount?: number;
  blocks: ExtractedTextBlock[];
  errorMessage?: string;
  uid: string;
}

export async function upsertDocumentPage(input: SaveDocumentPageInput): Promise<string> {
  const firestore = ensureDb();
  const pageDocId = sanitizeId(`${input.documentId}_p${input.pageNumber}`);
  const path = `${DOC_COLLECTIONS.documentPages}/${pageDocId}`;

  const boundedBlocks = input.blocks.slice(0, 120).map((b, idx) => ({
    blockId: sanitizeId(b.blockId || `${pageDocId}_b${idx + 1}`),
    documentId: input.documentId,
    pageNumber: input.pageNumber,
    type: b.type,
    text: b.text.slice(0, 3900),
    order: idx + 1,
  }));

  try {
    const effectiveUid = resolveUid(input.uid);
    const ref = doc(firestore, DOC_COLLECTIONS.documentPages, pageDocId);
    const existing = await runWithAuthRefreshRetry(() => getDoc(ref));

    const commonFields = stripEmpty({
      pageType: input.pageType,
      processingStatus: input.processingStatus,
      ocrStatus: input.ocrStatus,
      detectedScript: input.detectedScript,
      rawText: input.rawText.slice(0, 40000),
      ocrText: input.ocrText ? input.ocrText.slice(0, 40000) : undefined,
      ocrConfidence:
        typeof input.ocrConfidence === 'number'
          ? Math.max(0, Math.min(100, input.ocrConfidence))
          : undefined,
      ocrEngine: input.ocrEngine?.slice(0, 100),
      characterCount: Math.max(0, Math.min(100000, Math.round(input.characterCount))),
      wordCount: Math.max(0, Math.min(30000, Math.round(input.wordCount))),
      imageCount: Math.max(0, Math.min(200, Math.round(input.imageCount))),
      tablesCount: Math.max(0, Math.min(50, Math.round(input.tablesCount ?? 0))),
      questionsCount: Math.max(0, Math.min(200, Math.round(input.questionsCount ?? 0))),
      blocks: boundedBlocks,
      errorMessage: input.errorMessage?.slice(0, 500),
      updatedBy: effectiveUid,
      updatedAt: serverTimestamp(),
    });
    // Ensure required rawText is always present even if empty string
    commonFields.rawText = input.rawText.slice(0, 40000);
    commonFields.blocks = boundedBlocks;

    if (existing.exists()) {
      await runWithAuthRefreshRetry(() => updateDoc(ref, commonFields));
    } else {
      await runWithAuthRefreshRetry(() =>
        setDoc(ref, {
          ...commonFields,
          documentId: input.documentId,
          pageNumber: input.pageNumber,
          createdBy: effectiveUid,
          createdAt: serverTimestamp(),
        })
      );
    }
    invalidateReadCache(`documentPages:${input.documentId}`);
    return pageDocId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listDocumentPages(documentId: string): Promise<DocumentPage[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = DOC_COLLECTIONS.documentPages;
  return cachedRead(`documentPages:${documentId}`, READ_CACHE_TTL.documentPages, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('documentId', '==', documentId),
          limit(1000)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentPage, 'id'>) }))
        .sort((a, b) => a.pageNumber - b.pageNumber);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

// =============================================================================
// EXTRACTED IMAGES (Original Textbook Images Gallery)
// =============================================================================

export interface SaveExtractedImageInput {
  id: string;
  documentId: string;
  pageNumber: number;
  imageIndex: number;
  storagePath: string;
  storageBackend: StorageBackend;
  width: number;
  height: number;
  format: 'png' | 'jpeg' | 'webp';
  fileSizeBytes: number;
  imageSourceLabel: ImageSourceLabel;
  associatedText?: string;
  caption?: string;
  processingStatus: 'COMPLETED' | 'FAILED';
  classId?: string;
  subjectId?: string;
  linkedTextbookId?: string;
  linkedUnitId?: string;
  linkedLessonId?: string;
  errorMessage?: string;
  uid: string;
}

export async function upsertExtractedImage(
  input: SaveExtractedImageInput
): Promise<string> {
  const firestore = ensureDb();
  const imageId = sanitizeId(input.id);
  const path = `${DOC_COLLECTIONS.extractedImages}/${imageId}`;

  try {
    const effectiveUid = resolveUid(input.uid);
    const ref = doc(firestore, DOC_COLLECTIONS.extractedImages, imageId);
    const existing = await runWithAuthRefreshRetry(() => getDoc(ref));

    if (existing.exists()) {
      await runWithAuthRefreshRetry(() =>
        updateDoc(
          ref,
          stripEmpty({
            associatedText: input.associatedText?.slice(0, 600),
            caption: input.caption?.slice(0, 300),
            processingStatus: input.processingStatus,
            classId: sanitizeOptionalId(input.classId),
            subjectId: sanitizeOptionalId(input.subjectId),
            linkedTextbookId: sanitizeOptionalId(input.linkedTextbookId),
            linkedUnitId: sanitizeOptionalId(input.linkedUnitId),
            linkedLessonId: sanitizeOptionalId(input.linkedLessonId),
            errorMessage: input.errorMessage?.slice(0, 500),
            updatedBy: effectiveUid,
            updatedAt: serverTimestamp(),
          })
        )
      );
    } else {
      await runWithAuthRefreshRetry(() =>
        setDoc(
          ref,
          stripEmpty({
            documentId: input.documentId,
            pageNumber: Math.max(1, Math.min(5000, Math.round(input.pageNumber))),
            imageIndex: Math.max(1, Math.min(500, Math.round(input.imageIndex))),
            storagePath: input.storagePath.slice(0, 512),
            storageBackend: input.storageBackend,
            width: Math.max(1, Math.min(20000, Math.round(input.width))),
            height: Math.max(1, Math.min(20000, Math.round(input.height))),
            format: input.format,
            fileSizeBytes: Math.max(0, Math.min(52428800, Math.round(input.fileSizeBytes))),
            imageSourceLabel: input.imageSourceLabel,
            associatedText: input.associatedText?.slice(0, 600),
            caption: input.caption?.slice(0, 300),
            processingStatus: input.processingStatus,
            classId: sanitizeOptionalId(input.classId),
            subjectId: sanitizeOptionalId(input.subjectId),
            linkedTextbookId: sanitizeOptionalId(input.linkedTextbookId),
            linkedUnitId: sanitizeOptionalId(input.linkedUnitId),
            linkedLessonId: sanitizeOptionalId(input.linkedLessonId),
            errorMessage: input.errorMessage?.slice(0, 500),
            createdBy: effectiveUid,
            updatedBy: effectiveUid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        )
      );
    }
    invalidateReadCache(`extractedImages:${input.documentId}`);
    return imageId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listExtractedImagesByDocument(
  documentId: string
): Promise<ExtractedImage[]> {
  if (!isFirebaseConfigured || !db) return [];
  const firestore = db;
  const path = DOC_COLLECTIONS.extractedImages;
  return cachedRead(`extractedImages:${documentId}`, READ_CACHE_TTL.documentPages, async () => {
    try {
      const snap = await getDocs(
        query(
          collection(firestore, path),
          where('documentId', '==', documentId),
          limit(500)
        )
      );
      return snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ExtractedImage, 'id'>) }))
        .sort((a, b) => a.pageNumber - b.pageNumber || a.imageIndex - b.imageIndex);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  });
}

export async function linkExtractedImageToAcademic(params: {
  imageId: string;
  documentId: string;
  linkedTextbookId?: string;
  linkedUnitId?: string;
  linkedLessonId?: string;
  caption?: string;
  uid: string;
  actorName: string;
}): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.extractedImages}/${params.imageId}`;
  try {
    await updateDoc(doc(firestore, DOC_COLLECTIONS.extractedImages, params.imageId), {
      linkedTextbookId: params.linkedTextbookId || '',
      linkedUnitId: params.linkedUnitId || '',
      linkedLessonId: params.linkedLessonId || '',
      caption: (params.caption ?? '').trim().slice(0, 300),
      updatedBy: params.uid,
      updatedAt: serverTimestamp(),
    });

    await addDocumentReviewLog({
      documentId: params.documentId,
      action: 'IMAGE_LINKED',
      summary: `Linked original image ${params.imageId} to academic unit/lesson metadata.`,
      actorUid: params.uid,
      actorName: params.actorName,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// =============================================================================
// PROCESSING JOBS (Checkpoints, Retries & Error Logs)
// =============================================================================

export async function createProcessingJob(params: {
  documentId: string;
  totalPages: number;
  batchSize: number;
  ocrServiceStatus: 'NOT_CONFIGURED' | 'CONFIGURED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  attemptNumber: number;
  uid: string;
}): Promise<string> {
  const firestore = ensureDb();
  const jobId = sanitizeId(
    `job-${params.documentId.slice(0, 24)}-${Date.now().toString(36)}`
  );
  const path = `${DOC_COLLECTIONS.documentProcessingJobs}/${jobId}`;
  try {
    const effectiveUid = resolveUid(params.uid);
    await runWithAuthRefreshRetry(() =>
      setDoc(doc(firestore, DOC_COLLECTIONS.documentProcessingJobs, jobId), {
        documentId: params.documentId,
        status: 'VALIDATING',
        totalPages: Math.max(0, Math.min(5000, Math.round(params.totalPages))),
        batchSize: Math.max(1, Math.min(50, Math.round(params.batchSize))),
        lastProcessedPage: 0,
        processedPages: 0,
        failedPages: [],
        extractedImagesCount: 0,
        scannedPagesCount: 0,
        ocrServiceStatus: params.ocrServiceStatus,
        attemptNumber: Math.max(1, Math.min(50, Math.round(params.attemptNumber))),
        errorLog: [],
        summaryMessage: 'Validating PDF structure and preparing batch extraction.',
        createdBy: effectiveUid,
        updatedBy: effectiveUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return jobId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProcessingJob(
  jobId: string,
  updates: {
    status: DocumentProcessingStatus;
    totalPages: number;
    lastProcessedPage: number;
    processedPages: number;
    failedPages: number[];
    extractedImagesCount: number;
    scannedPagesCount: number;
    ocrServiceStatus: 'NOT_CONFIGURED' | 'CONFIGURED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
    errorLog?: string[];
    summaryMessage?: string;
    uid: string;
  }
): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.documentProcessingJobs}/${jobId}`;
  try {
    const effectiveUid = resolveUid(updates.uid);
    await runWithAuthRefreshRetry(() =>
      updateDoc(doc(firestore, DOC_COLLECTIONS.documentProcessingJobs, jobId), {
        status: updates.status,
        totalPages: Math.max(0, Math.min(5000, Math.round(updates.totalPages))),
        lastProcessedPage: Math.max(0, Math.min(5000, Math.round(updates.lastProcessedPage))),
        processedPages: Math.max(0, Math.min(5000, Math.round(updates.processedPages))),
        failedPages: updates.failedPages.slice(0, 500),
        extractedImagesCount: Math.max(
          0,
          Math.min(5000, Math.round(updates.extractedImagesCount))
        ),
        scannedPagesCount: Math.max(
          0,
          Math.min(5000, Math.round(updates.scannedPagesCount))
        ),
        ocrServiceStatus: updates.ocrServiceStatus,
        errorLog: (updates.errorLog ?? []).slice(0, 50).map((m) => m.slice(0, 400)),
        summaryMessage: (updates.summaryMessage ?? '').slice(0, 600),
        updatedBy: effectiveUid,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listProcessingJobsByDocument(
  documentId: string
): Promise<DocumentProcessingJob[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = DOC_COLLECTIONS.documentProcessingJobs;
  try {
    const snap = await getDocs(
      query(collection(db, path), where('documentId', '==', documentId), limit(30))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentProcessingJob, 'id'>) }))
      .sort((a, b) => (b.attemptNumber ?? 0) - (a.attemptNumber ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// =============================================================================
// DOCUMENT RELATIONS & REVIEW LOGS
// =============================================================================

export async function upsertDocumentRelation(params: {
  relationType: DocumentRelation['relationType'];
  documentId: string;
  textbookId?: string;
  relatedDocumentId?: string;
  classId?: string;
  subjectId?: string;
  academicYearId?: string;
  notes?: string;
  uid: string;
}): Promise<string> {
  const firestore = ensureDb();
  const relId = sanitizeId(
    `rel_${params.relationType.toLowerCase()}_${params.documentId}_${
      params.textbookId || params.relatedDocumentId || 'base'
    }`.slice(0, 120)
  );
  const path = `${DOC_COLLECTIONS.documentRelations}/${relId}`;
  try {
    const effectiveUid = resolveUid(params.uid);
    const ref = doc(firestore, DOC_COLLECTIONS.documentRelations, relId);
    const snap = await runWithAuthRefreshRetry(() => getDoc(ref));
    const fields = stripEmpty({
      relationType: params.relationType,
      textbookId: sanitizeOptionalId(params.textbookId),
      relatedDocumentId: sanitizeOptionalId(params.relatedDocumentId),
      classId: sanitizeOptionalId(params.classId),
      subjectId: sanitizeOptionalId(params.subjectId),
      academicYearId: sanitizeOptionalId(params.academicYearId),
      notes: params.notes?.trim().slice(0, 400),
      updatedBy: effectiveUid,
      updatedAt: serverTimestamp(),
    });
    if (snap.exists()) {
      await runWithAuthRefreshRetry(() => updateDoc(ref, fields));
    } else {
      await runWithAuthRefreshRetry(() =>
        setDoc(ref, {
          ...fields,
          documentId: params.documentId,
          createdBy: effectiveUid,
          createdAt: serverTimestamp(),
        })
      );
    }
    return relId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listDocumentRelationsByDocument(
  documentId: string
): Promise<DocumentRelation[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = DOC_COLLECTIONS.documentRelations;
  try {
    const snap = await getDocs(
      query(collection(db, path), where('documentId', '==', documentId), limit(50))
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DocumentRelation, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteDocumentRelation(relationId: string): Promise<void> {
  const firestore = ensureDb();
  const path = `${DOC_COLLECTIONS.documentRelations}/${relationId}`;
  try {
    await deleteDoc(doc(firestore, DOC_COLLECTIONS.documentRelations, relationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addDocumentReviewLog(params: {
  documentId: string;
  action: DocumentReviewLog['action'];
  summary: string;
  actorUid: string;
  actorName: string;
}): Promise<string> {
  const firestore = ensureDb();
  const logId = sanitizeId(
    `log_${params.documentId.slice(0, 20)}_${Date.now().toString(36)}`
  );
  const path = `${DOC_COLLECTIONS.documentReviewLogs}/${logId}`;
  try {
    const effectiveUid = resolveUid(params.actorUid);
    await runWithAuthRefreshRetry(() =>
      setDoc(doc(firestore, DOC_COLLECTIONS.documentReviewLogs, logId), {
        documentId: params.documentId,
        action: params.action,
        summary: params.summary.trim().slice(0, 500),
        actorUid: effectiveUid,
        actorName: (params.actorName || 'Educator').trim().slice(0, 120),
        createdAt: serverTimestamp(),
      })
    );
    return logId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listDocumentReviewLogs(
  documentId: string
): Promise<DocumentReviewLog[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = DOC_COLLECTIONS.documentReviewLogs;
  try {
    const snap = await getDocs(
      query(collection(db, path), where('documentId', '==', documentId), limit(50))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DocumentReviewLog, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
