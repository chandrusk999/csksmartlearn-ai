/**
 * Persistent browser-side IndexedDB mirror for Teacher Studio PDFs and extracted images.
 * Prevents "PDF cache cleared after server restart" errors when the temporary server vault
 * resets between container sessions, while keeping all writes non-fatal if storage quota is tight.
 */

const DB_NAME = 'smart_learn_teacher_vault_v1';
const DB_VERSION = 1;
const STORE_PDFS = 'pdfs';
const STORE_IMAGES = 'images';

interface StoredPdfEntry {
  documentId: string;
  blob: Blob;
  updatedAt: number;
}

interface StoredImageEntry {
  key: string; // `${documentId}/${fileName}`
  documentId: string;
  blob: Blob;
  updatedAt: number;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PDFS)) {
          db.createObjectStore(STORE_PDFS, { keyPath: 'documentId' });
        }
        if (!db.objectStoreNames.contains(STORE_IMAGES)) {
          const imgStore = db.createObjectStore(STORE_IMAGES, { keyPath: 'key' });
          imgStore.createIndex('by_documentId', 'documentId', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function cachePdfLocally(documentId: string, blob: Blob): Promise<void> {
  try {
    const db = await openVaultDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_PDFS, 'readwrite');
      const entry: StoredPdfEntry = {
        documentId,
        blob,
        updatedAt: Date.now(),
      };
      tx.objectStore(STORE_PDFS).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Non-fatal if device storage quota is limited
  }
}

export async function getCachedPdfBytes(documentId: string): Promise<ArrayBuffer | null> {
  try {
    const db = await openVaultDb();
    if (!db) return null;
    const entry = await new Promise<StoredPdfEntry | undefined>((resolve) => {
      const tx = db.transaction(STORE_PDFS, 'readonly');
      const req = tx.objectStore(STORE_PDFS).get(documentId);
      req.onsuccess = () => resolve(req.result as StoredPdfEntry | undefined);
      req.onerror = () => resolve(undefined);
    });
    if (!entry?.blob) return null;
    return await entry.blob.arrayBuffer();
  } catch {
    return null;
  }
}

export async function cacheImageLocally(
  documentId: string,
  fileName: string,
  blob: Blob
): Promise<void> {
  try {
    const db = await openVaultDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_IMAGES, 'readwrite');
      const entry: StoredImageEntry = {
        key: `${documentId}/${fileName}`,
        documentId,
        blob,
        updatedAt: Date.now(),
      };
      tx.objectStore(STORE_IMAGES).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Non-fatal
  }
}

export async function getCachedImageBlob(
  documentId: string,
  fileName: string
): Promise<Blob | null> {
  try {
    const db = await openVaultDb();
    if (!db) return null;
    const entry = await new Promise<StoredImageEntry | undefined>((resolve) => {
      const tx = db.transaction(STORE_IMAGES, 'readonly');
      const req = tx.objectStore(STORE_IMAGES).get(`${documentId}/${fileName}`);
      req.onsuccess = () => resolve(req.result as StoredImageEntry | undefined);
      req.onerror = () => resolve(undefined);
    });
    return entry?.blob ?? null;
  } catch {
    return null;
  }
}

export async function deleteCachedDocumentLocally(documentId: string): Promise<void> {
  try {
    const db = await openVaultDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      const tx = db.transaction([STORE_PDFS, STORE_IMAGES], 'readwrite');
      tx.objectStore(STORE_PDFS).delete(documentId);
      const imgStore = tx.objectStore(STORE_IMAGES);
      const idx = imgStore.index('by_documentId');
      const cursorReq = idx.openKeyCursor(IDBKeyRange.only(documentId));
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          imgStore.delete(cursor.primaryKey);
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
  } catch {
    // Non-fatal cleanup
  }
}
