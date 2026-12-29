import {
  deleteObject,
  getBlob,
  ref,
  uploadBytes,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { auth, isFirebaseConfigured, storage } from '../firebase/config';
import type {
  DocumentRecord,
  ExternalOcrServiceStatus,
  ExtractedImage,
  StorageBackend,
} from '../types/models';
import {
  cacheImageLocally,
  cachePdfLocally,
  deleteCachedDocumentLocally,
  getCachedImageBlob,
  getCachedPdfBytes,
} from './localVaultCache';

async function getTeacherBearerToken(forceRefresh = false): Promise<string> {
  const user = auth?.currentUser;
  if (!user) {
    throw new Error('Teacher authentication required.');
  }
  return user.getIdToken(forceRefresh);
}

export interface BinaryUploadResult {
  storagePath: string;
  storageBackend: StorageBackend;
  fileSizeBytes: number;
}

const CHUNK_UPLOAD_THRESHOLD_BYTES = 4 * 1024 * 1024; // 4 MB
const UPLOAD_CHUNK_SIZE_BYTES = 6 * 1024 * 1024; // 6 MB per chunk (fast on 5G, well under 32 MB proxy cap)
const CHUNK_UPLOAD_CONCURRENCY = 4; // Upload up to 4 chunks in parallel
const DOWNLOAD_RANGE_CHUNK_BYTES = 6 * 1024 * 1024; // 6 MB per Range GET

// Remember if Firebase Storage bucket timed out / failed in this session so subsequent files don't stall 6.5s
let firebaseStorageUnavailableInSession = false;

async function delayWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    throw new DOMException('Upload cancelled by teacher.', 'AbortError');
  }
  await new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Upload cancelled by teacher.', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

async function fetchWithRetry(
  url: string,
  buildInit: (token: string) => RequestInit,
  signal?: AbortSignal,
  maxAttempts = 4
): Promise<Response> {
  let lastError: unknown;
  let forceRefreshNext = false;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (signal?.aborted) {
      throw new DOMException('Upload cancelled by teacher.', 'AbortError');
    }
    try {
      const token = await getTeacherBearerToken(forceRefreshNext);
      forceRefreshNext = false;
      const resp = await fetch(url, { ...buildInit(token), signal });
      // Auto force-refresh expired Firebase ID tokens on 401 and retry immediately
      if (resp.status === 401 && attempt < maxAttempts) {
        forceRefreshNext = true;
        continue;
      }
      // Retry transient gateway/rate-limit errors
      if (
        (resp.status === 408 ||
          resp.status === 429 ||
          resp.status === 502 ||
          resp.status === 503 ||
          resp.status === 504) &&
        attempt < maxAttempts
      ) {
        await delayWithAbort(700 * Math.pow(2, attempt - 1), signal);
        continue;
      }
      return resp;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      lastError = err;
      if (attempt < maxAttempts) {
        await delayWithAbort(700 * Math.pow(2, attempt - 1), signal);
      }
    }
  }
  throw lastError instanceof Error
    ? new Error(`Network connection interrupted during upload (${lastError.message}). Please click Retry.`)
    : new Error('Network connection interrupted during upload. Please click Retry.');
}

function uploadSingleToServerVault(params: {
  token: string;
  documentId: string;
  kind: 'pdf' | 'image';
  fileName: string;
  file: Blob;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}): Promise<BinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/storage/upload');
    xhr.setRequestHeader('Authorization', `Bearer ${params.token}`);

    const onAbort = () => {
      xhr.abort();
      reject(new DOMException('Upload cancelled by teacher.', 'AbortError'));
    };

    if (params.signal) {
      if (params.signal.aborted) {
        reject(new DOMException('Upload cancelled by teacher.', 'AbortError'));
        return;
      }
      params.signal.addEventListener('abort', onAbort, { once: true });
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && params.onProgress) {
        params.onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };

    xhr.onload = () => {
      params.signal?.removeEventListener('abort', onAbort);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as BinaryUploadResult;
          resolve(parsed);
        } catch {
          reject(new Error('Invalid response from server storage endpoint.'));
        }
      } else {
        try {
          const errObj = JSON.parse(xhr.responseText) as { error?: string };
          reject(new Error(errObj.error || `Upload failed (HTTP ${xhr.status}).`));
        } catch {
          reject(new Error(`Upload failed (HTTP ${xhr.status}).`));
        }
      }
    };

    xhr.onerror = () => {
      params.signal?.removeEventListener('abort', onAbort);
      reject(new Error('Network error while uploading file to server vault.'));
    };

    const form = new FormData();
    form.append('documentId', params.documentId);
    form.append('kind', params.kind);
    form.append('fileName', params.fileName);
    form.append('file', params.file, params.fileName);
    xhr.send(form);
  });
}

async function uploadToServerVaultChunked(params: {
  token: string;
  documentId: string;
  kind: 'pdf' | 'image';
  fileName: string;
  file: Blob;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}): Promise<BinaryUploadResult> {
  if (params.signal?.aborted) {
    throw new DOMException('Upload cancelled by teacher.', 'AbortError');
  }

  const totalSize = params.file.size;
  const totalChunks = Math.max(1, Math.ceil(totalSize / UPLOAD_CHUNK_SIZE_BYTES));

  const initResp = await fetchWithRetry(
    '/api/storage/upload/init',
    (token) => ({
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        documentId: params.documentId,
        kind: params.kind,
        fileName: params.fileName,
        totalSizeBytes: totalSize,
        totalChunks,
      }),
    }),
    params.signal
  );

  if (!initResp.ok) {
    const errBody = (await initResp.json().catch(() => ({}))) as { error?: string };
    throw new Error(
      errBody.error || `Could not start chunked upload (HTTP ${initResp.status}).`
    );
  }

  const { uploadId } = (await initResp.json()) as {
    uploadId: string;
    chunkSizeBytes: number;
  };

  let uploadedBytes = 0;

  const uploadSingleChunk = async (chunkIndex: number) => {
    if (params.signal?.aborted) {
      throw new DOMException('Upload cancelled by teacher.', 'AbortError');
    }

    const start = chunkIndex * UPLOAD_CHUNK_SIZE_BYTES;
    const end = Math.min(totalSize, start + UPLOAD_CHUNK_SIZE_BYTES);
    const slice = params.file.slice(start, end);

    const chunkResp = await fetchWithRetry(
      '/api/storage/upload/chunk',
      (token) => {
        const form = new FormData();
        form.append('uploadId', uploadId);
        form.append('chunkIndex', String(chunkIndex));
        form.append('chunk', slice, `chunk_${chunkIndex}.bin`);
        return {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: form,
        };
      },
      params.signal
    );

    if (!chunkResp.ok) {
      const errBody = (await chunkResp.json().catch(() => ({}))) as {
        error?: string;
      };
      throw new Error(
        errBody.error ||
          `Chunk ${chunkIndex + 1}/${totalChunks} upload failed (HTTP ${chunkResp.status}).`
      );
    }

    uploadedBytes += slice.size;
    if (params.onProgress) {
      const pct = Math.min(98, Math.round((uploadedBytes / totalSize) * 98));
      params.onProgress(pct);
    }
  };

  try {
    // Upload chunk 0 first so the server validates %PDF- magic bytes immediately
    await uploadSingleChunk(0);

    // Upload remaining chunks in parallel (4x faster on 50-150 MB textbooks!)
    let nextIndex = 1;
    const workerCount = Math.min(CHUNK_UPLOAD_CONCURRENCY, Math.max(0, totalChunks - 1));
    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (nextIndex < totalChunks) {
          const idx = nextIndex++;
          await uploadSingleChunk(idx);
        }
      })
    );

    const completeResp = await fetchWithRetry(
      '/api/storage/upload/complete',
      (token) => ({
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ uploadId }),
      }),
      params.signal
    );

    if (!completeResp.ok) {
      const errBody = (await completeResp.json().catch(() => ({}))) as {
        error?: string;
      };
      throw new Error(
        errBody.error ||
          `Failed to finalize uploaded file (HTTP ${completeResp.status}).`
      );
    }

    params.onProgress?.(100);
    return (await completeResp.json()) as BinaryUploadResult;
  } catch (err) {
    // Best-effort cleanup of staged chunks on failure or cancellation
    getTeacherBearerToken()
      .then((token) =>
        fetch('/api/storage/upload/abort', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ uploadId }),
        })
      )
      .catch(() => undefined);

    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new DOMException('Upload cancelled by teacher.', 'AbortError');
    }
    throw err;
  }
}

async function uploadToServerVaultWithProgress(params: {
  token: string;
  documentId: string;
  kind: 'pdf' | 'image';
  fileName: string;
  file: Blob;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}): Promise<BinaryUploadResult> {
  // Always use 2 MB chunked upload for files > 2 MB (prevents HTTP 413 on Cloud Run)
  if (params.file.size > CHUNK_UPLOAD_THRESHOLD_BYTES) {
    return uploadToServerVaultChunked(params);
  }
  try {
    return await uploadSingleToServerVault(params);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    // Retry via resilient chunked endpoint on HTTP 413 or transient network errors
    return uploadToServerVaultChunked(params);
  }
}

function uploadToFirebaseStorageWithTimeout(params: {
  storagePath: string;
  file: Blob;
  contentType: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}): Promise<BinaryUploadResult> {
  if (!isFirebaseConfigured || !storage) {
    return Promise.reject(new Error('Firebase Storage is not configured.'));
  }
  const firebaseStorage = storage;

  return new Promise((resolve, reject) => {
    const fileRef = ref(firebaseStorage, params.storagePath);
    let task: UploadTask;
    try {
      task = uploadBytesResumable(fileRef, params.file, {
        contentType: params.contentType,
      });
    } catch (err) {
      reject(err);
      return;
    }

    let settled = false;
    let sawProgress = false;

    // If Firebase Storage bucket isn't provisioned/CORS-enabled, it stalls before any progress.
    const stallTimer = window.setTimeout(() => {
      if (!settled && !sawProgress) {
        settled = true;
        task.cancel();
        reject(new Error('FIREBASE_STORAGE_UNAVAILABLE_TIMEOUT'));
      }
    }, 6500);

    const onAbort = () => {
      if (!settled) {
        settled = true;
        window.clearTimeout(stallTimer);
        task.cancel();
        reject(new DOMException('Upload cancelled by teacher.', 'AbortError'));
      }
    };

    if (params.signal) {
      if (params.signal.aborted) {
        onAbort();
        return;
      }
      params.signal.addEventListener('abort', onAbort, { once: true });
    }

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.bytesTransferred > 0) {
          sawProgress = true;
          window.clearTimeout(stallTimer);
        }
        if (params.onProgress && snapshot.totalBytes > 0) {
          params.onProgress(
            Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          );
        }
      },
      (err) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(stallTimer);
          params.signal?.removeEventListener('abort', onAbort);
          reject(err);
        }
      },
      () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(stallTimer);
          params.signal?.removeEventListener('abort', onAbort);
          resolve({
            storagePath: params.storagePath,
            storageBackend: 'firebase_storage',
            fileSizeBytes: params.file.size,
          });
        }
      }
    );
  });
}

/**
 * Uploads the original unmodified PDF.
 * Attempts Firebase Storage first; if the Firebase Storage bucket is not yet enabled
 * or rules/CORS are uninitialized in the console, transparently uses the authenticated
 * Teacher-Only server vault so real upload/view/download works without faking anything.
 */
export async function uploadOriginalPdf(
  documentId: string,
  file: File,
  options?: {
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
  }
): Promise<BinaryUploadResult> {
  const storagePath = `teacher-documents/${documentId}/original.pdf`;

  let result: BinaryUploadResult | null = null;

  if (!firebaseStorageUnavailableInSession) {
    try {
      result = await uploadToFirebaseStorageWithTimeout({
        storagePath,
        file,
        contentType: 'application/pdf',
        onProgress: options?.onProgress,
        signal: options?.signal,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      firebaseStorageUnavailableInSession = true;
    }
  }

  if (!result) {
    // Authenticated Teacher-Only server vault (automatically chunked in 2 MB parts with retries)
    const token = await getTeacherBearerToken();
    result = await uploadToServerVaultWithProgress({
      token,
      documentId,
      kind: 'pdf',
      fileName: 'original.pdf',
      file,
      onProgress: options?.onProgress,
      signal: options?.signal,
    });
  }

  // Mirror original PDF in persistent browser IndexedDB so previews & OCR keep working across server restarts
  void cachePdfLocally(documentId, file);
  return result;
}

export async function uploadExtractedImage(
  documentId: string,
  fileName: string,
  blob: Blob,
  preferredBackend: StorageBackend = 'firebase_storage'
): Promise<BinaryUploadResult> {
  const storagePath = `extracted-images/${documentId}/${fileName}`;
  let result: BinaryUploadResult | null = null;

  if (preferredBackend === 'firebase_storage' && isFirebaseConfigured && storage) {
    try {
      const fileRef = ref(storage, storagePath);
      await uploadBytes(fileRef, blob, {
        contentType: blob.type || 'image/png',
      });
      result = {
        storagePath,
        storageBackend: 'firebase_storage',
        fileSizeBytes: blob.size,
      };
    } catch {
      // Fall through to authenticated server vault
    }
  }

  if (!result) {
    const token = await getTeacherBearerToken();
    result = await uploadToServerVaultWithProgress({
      token,
      documentId,
      kind: 'image',
      fileName,
      file: blob,
    });
  }

  void cacheImageLocally(documentId, fileName, blob);
  return result;
}

/**
 * Uploads multiple extracted images for a document in a single batched HTTP request
 * (automatically split into <= 12 MB / 25-file batches), drastically reducing mobile latency.
 */
export async function uploadExtractedImagesBatch(
  documentId: string,
  items: { fileName: string; blob: Blob }[],
  preferredBackend: StorageBackend = 'server_vault',
  signal?: AbortSignal
): Promise<Map<string, BinaryUploadResult>> {
  const results = new Map<string, BinaryUploadResult>();
  if (items.length === 0) return results;

  // If Firebase Storage is explicitly active and working, upload concurrently there
  if (
    preferredBackend === 'firebase_storage' &&
    !firebaseStorageUnavailableInSession &&
    isFirebaseConfigured &&
    storage
  ) {
    await Promise.all(
      items.map(async (item) => {
        const uploaded = await uploadExtractedImage(
          documentId,
          item.fileName,
          item.blob,
          preferredBackend
        );
        results.set(item.fileName, uploaded);
      })
    );
    return results;
  }

  // Split into safe batches (max 24 images or 10 MB per request)
  const MAX_BATCH_FILES = 24;
  const MAX_BATCH_BYTES = 10 * 1024 * 1024;
  const batches: { fileName: string; blob: Blob }[][] = [];
  let current: { fileName: string; blob: Blob }[] = [];
  let currentBytes = 0;

  for (const item of items) {
    if (
      current.length >= MAX_BATCH_FILES ||
      (current.length > 0 && currentBytes + item.blob.size > MAX_BATCH_BYTES)
    ) {
      batches.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(item);
    currentBytes += item.blob.size;
  }
  if (current.length > 0) batches.push(current);

  for (const batch of batches) {
    if (signal?.aborted) {
      throw new DOMException('Upload cancelled by teacher.', 'AbortError');
    }
    try {
      const resp = await fetchWithRetry(
        '/api/storage/upload-images-batch',
        (token) => {
          const form = new FormData();
          form.append('documentId', documentId);
          for (const item of batch) {
            form.append('files', item.blob, item.fileName);
          }
          return {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: form,
          };
        },
        signal,
        3
      );

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const data = (await resp.json()) as {
        uploaded?: (BinaryUploadResult & { fileName: string })[];
      };
      if (Array.isArray(data.uploaded)) {
        for (const entry of data.uploaded) {
          results.set(entry.fileName, {
            storagePath: entry.storagePath,
            storageBackend: entry.storageBackend,
            fileSizeBytes: entry.fileSizeBytes,
          });
        }
      }
      // Mirror in persistent IndexedDB locally (non-blocking)
      for (const item of batch) {
        void cacheImageLocally(documentId, item.fileName, item.blob);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      // Fallback per-image on batch failure
      await Promise.all(
        batch.map(async (item) => {
          const uploaded = await uploadExtractedImage(
            documentId,
            item.fileName,
            item.blob,
            'server_vault'
          );
          results.set(item.fileName, uploaded);
        })
      );
    }
  }

  return results;
}

export class PdfBinaryMissingError extends Error {
  readonly code = 'PDF_BINARY_MISSING';
  constructor(message?: string) {
    super(
      message ||
        'Original PDF file is no longer in temporary server storage (cleared after a server restart). Please re-select the PDF file to resume extraction.'
    );
    this.name = 'PdfBinaryMissingError';
  }
}

export function isPdfBinaryMissingError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof PdfBinaryMissingError) return true;
  if (typeof err === 'object' && (err as { code?: string }).code === 'PDF_BINARY_MISSING') {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('HTTP 404') ||
    msg.includes('not found in storage vault') ||
    msg.includes('storage/object-not-found')
  );
}

export async function fetchOriginalPdfBytes(
  docRecord: Pick<DocumentRecord, 'id' | 'storagePath' | 'storageBackend'>
): Promise<ArrayBuffer> {
  if (docRecord.storageBackend === 'firebase_storage' && storage) {
    try {
      const fileRef = ref(storage, docRecord.storagePath);
      const blob = await getBlob(fileRef);
      return blob.arrayBuffer();
    } catch (err) {
      const localCached = await getCachedPdfBytes(docRecord.id);
      if (localCached) return localCached;
      if (isPdfBinaryMissingError(err)) {
        throw new PdfBinaryMissingError();
      }
      throw err;
    }
  }

  const baseUrl = `/api/storage/pdf/${encodeURIComponent(docRecord.id)}`;

  // Check file size first (with auto 401 refresh); if > 8 MB, download in 4 MB Range chunks
  const metaResp = await fetchWithRetry(
    `${baseUrl}/meta`,
    (token) => ({
      headers: { Authorization: `Bearer ${token}` },
    }),
    undefined,
    3
  ).catch(() => null);

  if (metaResp && metaResp.status === 404) {
    const localCached = await getCachedPdfBytes(docRecord.id);
    if (localCached) return localCached;
    throw new PdfBinaryMissingError();
  }

  if (metaResp && metaResp.ok) {
    const meta = (await metaResp.json().catch(() => null)) as {
      fileSizeBytes?: number;
    } | null;
    const totalBytes = meta?.fileSizeBytes ?? 0;

    if (totalBytes > 8 * 1024 * 1024) {
      const assembled = new Uint8Array(totalBytes);
      let offset = 0;
      while (offset < totalBytes) {
        const end = Math.min(totalBytes - 1, offset + DOWNLOAD_RANGE_CHUNK_BYTES - 1);
        const rangeResp = await fetchWithRetry(
          baseUrl,
          (token) => ({
            headers: {
              Authorization: `Bearer ${token}`,
              Range: `bytes=${offset}-${end}`,
            },
          }),
          undefined,
          3
        );
        if (rangeResp.status === 404) {
          const localCached = await getCachedPdfBytes(docRecord.id);
          if (localCached) return localCached;
          throw new PdfBinaryMissingError();
        }
        if (!rangeResp.ok && rangeResp.status !== 206) {
          throw new Error(`Could not load original PDF chunk (HTTP ${rangeResp.status}).`);
        }
        const part = new Uint8Array(await rangeResp.arrayBuffer());
        assembled.set(part, offset);
        offset += part.length;
        if (part.length === 0) break;
      }
      return assembled.buffer;
    }
  }

  const resp = await fetchWithRetry(
    baseUrl,
    (token) => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    undefined,
    3
  );
  if (resp.status === 404) {
    const localCached = await getCachedPdfBytes(docRecord.id);
    if (localCached) return localCached;
    throw new PdfBinaryMissingError();
  }
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(
      `Could not load original PDF (HTTP ${resp.status})${errText ? `: ${errText.slice(0, 140)}` : ''}`
    );
  }
  return resp.arrayBuffer();
}

export async function fetchExtractedImageBlob(
  img: Pick<ExtractedImage, 'documentId' | 'storagePath' | 'storageBackend'>
): Promise<Blob> {
  const fileName = img.storagePath.split('/').pop() || '';
  if (img.storageBackend === 'firebase_storage' && storage) {
    try {
      const fileRef = ref(storage, img.storagePath);
      return await getBlob(fileRef);
    } catch (err) {
      const localImg = await getCachedImageBlob(img.documentId, fileName);
      if (localImg) return localImg;
      throw err;
    }
  }

  const resp = await fetchWithRetry(
    `/api/storage/image/${encodeURIComponent(img.documentId)}/${encodeURIComponent(fileName)}`,
    (token) => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    undefined,
    3
  );
  if (resp.status === 404) {
    const localImg = await getCachedImageBlob(img.documentId, fileName);
    if (localImg) return localImg;
  }
  if (!resp.ok) {
    throw new Error(`Unable to fetch image (HTTP ${resp.status}).`);
  }
  return resp.blob();
}

export async function deleteDocumentBinaries(
  docRecord: Pick<DocumentRecord, 'id' | 'storagePath' | 'storageBackend'>,
  images: Pick<ExtractedImage, 'storagePath' | 'storageBackend'>[]
): Promise<void> {
  void deleteCachedDocumentLocally(docRecord.id);
  if (docRecord.storageBackend === 'firebase_storage' && storage) {
    await deleteObject(ref(storage, docRecord.storagePath)).catch(() => undefined);
  }
  for (const img of images) {
    if (img.storageBackend === 'firebase_storage' && storage) {
      await deleteObject(ref(storage, img.storagePath)).catch(() => undefined);
    }
  }

  // Always clean up server vault directory if present
  try {
    await fetchWithRetry(
      `/api/storage/document/${encodeURIComponent(docRecord.id)}`,
      (token) => ({
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
      undefined,
      2
    );
  } catch {
    // Non-fatal cleanup
  }
}

export async function fetchExternalOcrStatus(): Promise<ExternalOcrServiceStatus> {
  let lastStatus = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const headers: Record<string, string> = {};
      const token = await getTeacherBearerToken(attempt > 1).catch(() => '');
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const resp = await fetch('/api/ocr/status', {
        headers,
        cache: 'no-store',
      });
      if (!resp.ok) {
        lastStatus = `HTTP ${resp.status}`;
        if (attempt === 1) {
          await new Promise((r) => window.setTimeout(r, 400));
          continue;
        }
        throw new Error(lastStatus);
      }
      return (await resp.json()) as ExternalOcrServiceStatus;
    } catch {
      if (attempt === 1) {
        await new Promise((r) => window.setTimeout(r, 400));
        continue;
      }
    }
  }
  return {
    configured: false,
    status: 'NOT_CONFIGURED',
    engine: 'Server OCR Engine',
    supportedLanguages: ['en', 'kn'],
    message: lastStatus
      ? `OCR status endpoint returned ${lastStatus}. Please refresh the page.`
      : 'OCR service status is currently unavailable on the server. Please refresh the page.',
  };
}

export async function requestExternalOcrForPage(params: {
  documentId: string;
  pageNumber: number;
  imageBase64: string;
  mimeType?: string;
  languages?: string[];
}): Promise<{
  status: 'COMPLETED' | 'NOT_CONFIGURED' | 'FAILED';
  text?: string;
  hasReadableText?: boolean;
  confidence?: number;
  engine?: string;
  error?: string;
}> {
  const resp = await fetchWithRetry(
    '/api/ocr/process',
    (token) => ({
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    }),
    undefined,
    3
  );

  const data = (await resp.json().catch(() => ({}))) as {
    status?: 'COMPLETED' | 'NOT_CONFIGURED' | 'FAILED';
    text?: string;
    hasReadableText?: boolean;
    confidence?: number;
    engine?: string;
    error?: string;
  };

  if (!resp.ok) {
    return {
      status: data.status === 'NOT_CONFIGURED' ? 'NOT_CONFIGURED' : 'FAILED',
      error: data.error || `OCR service error (HTTP ${resp.status})`,
    };
  }

  return {
    status: data.status || 'COMPLETED',
    text: data.text ?? '',
    hasReadableText:
      typeof data.hasReadableText === 'boolean'
        ? data.hasReadableText
        : Boolean(data.text && data.text.trim().length > 0),
    confidence: data.confidence,
    engine: data.engine,
  };
}
