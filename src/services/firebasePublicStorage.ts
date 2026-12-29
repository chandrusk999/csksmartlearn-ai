import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  auth,
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
  storage,
} from '../firebase/config';

export type PublicAssetGroup =
  | 'textbooks'
  | 'lba'
  | 'images'
  | 'audio'
  | 'certificates'
  | 'resources';

export interface PublicMediaUrlRecord {
  id: string;
  localPath?: string;
  fileName: string;
  assetGroup: PublicAssetGroup;
  storagePath: string;
  downloadUrl: string;
  contentType: string;
  sizeBytes: number;
  label?: string;
  updatedBy: string;
  updatedAt?: Timestamp;
}

export interface LocalPublicAssetEntry {
  id: string;
  localPath: string;
  fileName: string;
  assetGroup: PublicAssetGroup;
  contentType: string;
  label: string;
}

export const PUBLIC_MEDIA_COLLECTION = 'publicMediaUrls';
const MANIFEST_STORAGE_KEY = 'sl_public_media_manifest_v1';

/**
 * Exact catalog of local assets currently bundled under public/assets/aistudio/.
 * Super Admin can migrate all of these into Firebase Storage with one click,
 * after which Student Hub & Landing Page automatically serve them from Firebase CDN.
 */
export const LOCAL_PUBLIC_ASSETS: LocalPublicAssetEntry[] = [
  {
    id: 'kan-fl-part2',
    localPath: '/assets/aistudio/1st_Kan_FL_Part-_2_2025-26__Savi_Kannada__37a1fc7e.pdf',
    fileName: '1st_Kan_FL_Part-_2_2025-26__Savi_Kannada__37a1fc7e.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Class 1 Kannada Part 2 (Savi Kannada)',
  },
  {
    id: 'kan-fl-part1',
    localPath: '/assets/aistudio/1st_Kan_FL_Part-_1_2025-26__savi_Kannada__344734e2.pdf',
    fileName: '1st_Kan_FL_Part-_1_2025-26__savi_Kannada__344734e2.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Class 1 Kannada Part 1 (Savi Kannada)',
  },
  {
    id: 'eng-mridang-part1',
    localPath: '/assets/aistudio/1st_Eng_Mridang_Part_-1_2025-26__Mrudang__0f3d6568.pdf',
    fileName: '1st_Eng_Mridang_Part_-1_2025-26__Mrudang__0f3d6568.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Class 1 English Mridang Part 1',
  },
  {
    id: 'eng-lba-revised',
    localPath: '/assets/aistudio/1stEnglishLBARevised_1749ef33.pdf',
    fileName: '1stEnglishLBARevised_1749ef33.pdf',
    assetGroup: 'lba',
    contentType: 'application/pdf',
    label: 'Class 1 English LBA Revised Workbook',
  },
  {
    id: 'aemr101',
    localPath: '/assets/aistudio/aemr101__2__e980949c.pdf',
    fileName: 'aemr101__2__e980949c.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 1 Lesson 1 (Two Little Hands)',
  },
  {
    id: 'aemr102',
    localPath: '/assets/aistudio/aemr102_d33e8501.pdf',
    fileName: 'aemr102_d33e8501.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 1 Lesson 2 (Greetings)',
  },
  {
    id: 'aemr103',
    localPath: '/assets/aistudio/aemr103_a0a6ca47.pdf',
    fileName: 'aemr103_a0a6ca47.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 2 Lesson 1 (Picture Time)',
  },
  {
    id: 'aemr104',
    localPath: '/assets/aistudio/aemr104_3a03cde4.pdf',
    fileName: 'aemr104_3a03cde4.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 2 Lesson 2 (The Cap-seller and the Monkeys)',
  },
  {
    id: 'aemr105',
    localPath: '/assets/aistudio/aemr105_71b95273.pdf',
    fileName: 'aemr105_71b95273.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 2 Lesson 3 (A Farm)',
  },
  {
    id: 'aemr106',
    localPath: '/assets/aistudio/aemr106_b1109285.pdf',
    fileName: 'aemr106_b1109285.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 3 Lesson 1 (Fun with Pictures)',
  },
  {
    id: 'aemr107',
    localPath: '/assets/aistudio/aemr107_0947c9c6.pdf',
    fileName: 'aemr107_0947c9c6.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 3 Lesson 2 (The Food We Eat)',
  },
  {
    id: 'aemr108',
    localPath: '/assets/aistudio/aemr108_c30602b5.pdf',
    fileName: 'aemr108_c30602b5.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 4 Lesson 1 (The Four Seasons)',
  },
  {
    id: 'aemr109',
    localPath: '/assets/aistudio/aemr109_2b036ce7.pdf',
    fileName: 'aemr109_2b036ce7.pdf',
    assetGroup: 'textbooks',
    contentType: 'application/pdf',
    label: 'Mridang Unit 4 Lesson 2 (Anandi’s Rainbow)',
  },
  {
    id: 'landing-hero',
    localPath: '/assets/aistudio/Joyful_Classroom_Learning_Together_72770411.jpg',
    fileName: 'Joyful_Classroom_Learning_Together_72770411.jpg',
    assetGroup: 'images',
    contentType: 'image/jpeg',
    label: 'Landing Hero Image',
  },
  {
    id: 'landing-teacher',
    localPath: '/assets/aistudio/Bright_Classroom_Learning_Workspace_d3164abc.jpg',
    fileName: 'Bright_Classroom_Learning_Workspace_d3164abc.jpg',
    assetGroup: 'images',
    contentType: 'image/jpeg',
    label: 'Landing Teacher Workspace Image',
  },
  {
    id: 'landing-student',
    localPath: '/assets/aistudio/Learning_Together_with_Bright_Ideas_37ec7463.jpg',
    fileName: 'Learning_Together_with_Bright_Ideas_37ec7463.jpg',
    assetGroup: 'images',
    contentType: 'image/jpeg',
    label: 'Landing Student Hub Image',
  },
  {
    id: 'landing-educator',
    localPath: '/assets/aistudio/WhatsApp_Image_2026-08-09_at_15.05.43_6a1adbae.jpeg',
    fileName: 'WhatsApp_Image_2026-08-09_at_15.05.43_6a1adbae.jpeg',
    assetGroup: 'images',
    contentType: 'image/jpeg',
    label: 'Educator Photo',
  },
  {
    id: 'cert-frame',
    localPath: '/assets/aistudio/Blue_Gold_and_White_Professional_Distinction_Award_Certificate_2791a2b3.jpg',
    fileName: 'Blue_Gold_and_White_Professional_Distinction_Award_Certificate_2791a2b3.jpg',
    assetGroup: 'certificates',
    contentType: 'image/jpeg',
    label: 'Certificate Template Background',
  },
  {
    id: 'karnataka-seal',
    localPath: '/assets/aistudio/Seal_of_Karnataka_c0b42aca.png',
    fileName: 'Seal_of_Karnataka_c0b42aca.png',
    assetGroup: 'certificates',
    contentType: 'image/png',
    label: 'Karnataka Emblem Seal (PNG)',
  },
];

// In-memory map: localPath -> Firebase Storage HTTPS URL
const manifestByLocalPath = new Map<string, string>();
const listeners = new Set<() => void>();
let manifestLoaded = false;
let manifestLoadPromise: Promise<PublicMediaUrlRecord[]> | null = null;

function hydrateFromLocalCache() {
  if (typeof window === 'undefined' || manifestByLocalPath.size > 0) return;
  try {
    const raw = window.localStorage.getItem(MANIFEST_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, string>;
    if (parsed && typeof parsed === 'object') {
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.startsWith('https://firebasestorage.googleapis.com/')) {
          manifestByLocalPath.set(k, v);
        }
      }
    }
  } catch {
    // ignore storage quota/parse errors
  }
}

function persistLocalCache() {
  if (typeof window === 'undefined') return;
  try {
    const obj: Record<string, string> = {};
    manifestByLocalPath.forEach((v, k) => {
      obj[k] = v;
    });
    window.localStorage.setItem(MANIFEST_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore
  }
}

function notifyManifestListeners() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

hydrateFromLocalCache();

export function subscribePublicMediaManifest(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/**
 * Synchronously resolves a local asset path (e.g. "/assets/aistudio/foo.pdf")
 * to its Firebase Storage CDN URL if migrated, otherwise returns the original path.
 */
export function resolvePublicAssetUrl(urlOrPath?: string): string {
  const raw = String(urlOrPath || '').trim();
  if (!raw) return '';
  if (raw.startsWith('https://') || raw.startsWith('http://') || raw.startsWith('data:')) {
    return raw;
  }
  const hit = manifestByLocalPath.get(raw);
  if (hit) return hit;
  return raw;
}

export async function loadPublicMediaManifest(forceRefresh = false): Promise<PublicMediaUrlRecord[]> {
  if (!isFirebaseConfigured || !db) return [];
  if (manifestLoaded && !forceRefresh && manifestLoadPromise) {
    return manifestLoadPromise;
  }
  if (!forceRefresh && manifestLoadPromise) {
    return manifestLoadPromise;
  }

  manifestLoadPromise = (async () => {
    try {
      const snap = await getDocs(
        query(collection(db, PUBLIC_MEDIA_COLLECTION), limit(300))
      );
      const records: PublicMediaUrlRecord[] = [];
      manifestByLocalPath.clear();
      for (const d of snap.docs) {
        const data = d.data() as Omit<PublicMediaUrlRecord, 'id'>;
        const rec: PublicMediaUrlRecord = { id: d.id, ...data };
        records.push(rec);
        if (rec.localPath && rec.downloadUrl?.startsWith('https://firebasestorage.googleapis.com/')) {
          manifestByLocalPath.set(rec.localPath, rec.downloadUrl);
        }
      }
      manifestLoaded = true;
      persistLocalCache();
      notifyManifestListeners();
      return records.sort((a, b) => a.fileName.localeCompare(b.fileName));
    } catch (err) {
      // Non-fatal fallback so local assets keep loading seamlessly
      console.warn('Could not load publicMediaUrls manifest:', err);
      manifestLoaded = false;
      manifestLoadPromise = null;
      return [];
    }
  })();

  return manifestLoadPromise;
}

export function sanitizeStorageFileName(name: string): string {
  return name
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 160) || `asset-${Date.now()}`;
}

export function sanitizeAssetDocId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120) || `asset-${Date.now()}`;
}

export function formatStorageError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const msg = err instanceof Error ? err.message : String(err || 'Upload failed.');
  if (code === 'storage/unauthorized' || msg.includes('storage/unauthorized')) {
    return 'Permission denied by Firebase Storage rules. Deploy the updated storage.rules in Firebase Console → Storage → Rules (Super Admin account required).';
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/unknown' || msg.includes('not found')) {
    return 'Firebase Storage bucket is not enabled yet. Open Firebase Console → Storage → Get Started on your project (Blaze plan may be required for Storage).';
  }
  if (code === 'storage/canceled') {
    return 'Upload cancelled.';
  }
  return msg;
}

export async function uploadPublicAssetToFirebaseStorage(params: {
  id?: string;
  localPath?: string;
  fileName: string;
  assetGroup: PublicAssetGroup;
  file: Blob;
  contentType: string;
  label?: string;
  onProgress?: (percent: number) => void;
}): Promise<PublicMediaUrlRecord> {
  if (!isFirebaseConfigured || !db || !storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  const uid = auth?.currentUser?.uid;
  if (!uid) {
    throw new Error('Sign in as Super Admin before uploading to Firebase Storage.');
  }

  const safeName = sanitizeStorageFileName(params.fileName);
  const storagePath = `public-assets/${params.assetGroup}/${safeName}`;
  const fileRef = ref(storage, storagePath);

  const downloadUrl = await new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(fileRef, params.file, {
      contentType: params.contentType,
      cacheControl: 'public,max-age=31536000,immutable',
    });
    task.on(
      'state_changed',
      (snap) => {
        if (params.onProgress && snap.totalBytes > 0) {
          params.onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      }
    );
  });

  const docId = sanitizeAssetDocId(params.id || `${params.assetGroup}-${safeName}`);
  const payload = {
    id: docId,
    ...(params.localPath ? { localPath: params.localPath } : {}),
    fileName: safeName,
    assetGroup: params.assetGroup,
    storagePath,
    downloadUrl,
    contentType: params.contentType,
    sizeBytes: Math.round(params.file.size || 0),
    ...(params.label ? { label: params.label.trim().slice(0, 160) } : {}),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, PUBLIC_MEDIA_COLLECTION, docId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${PUBLIC_MEDIA_COLLECTION}/${docId}`);
  }

  const record: PublicMediaUrlRecord = {
    id: docId,
    localPath: params.localPath,
    fileName: safeName,
    assetGroup: params.assetGroup,
    storagePath,
    downloadUrl,
    contentType: params.contentType,
    sizeBytes: Math.round(params.file.size || 0),
    label: params.label?.trim().slice(0, 160),
    updatedBy: uid,
  };

  if (record.localPath) {
    manifestByLocalPath.set(record.localPath, record.downloadUrl);
    persistLocalCache();
    notifyManifestListeners();
  }
  return record;
}

export async function deletePublicAssetFromFirebaseStorage(record: PublicMediaUrlRecord): Promise<void> {
  if (!isFirebaseConfigured || !db || !storage) {
    throw new Error('Firebase Storage is not configured.');
  }
  try {
    await deleteObject(ref(storage, record.storagePath));
  } catch (err) {
    const code = (err as { code?: string })?.code || '';
    if (code !== 'storage/object-not-found') {
      throw err;
    }
  }
  try {
    await deleteDoc(doc(db, PUBLIC_MEDIA_COLLECTION, record.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${PUBLIC_MEDIA_COLLECTION}/${record.id}`);
  }
  if (record.localPath) {
    manifestByLocalPath.delete(record.localPath);
    persistLocalCache();
    notifyManifestListeners();
  }
}

export function formatBytesCompact(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

// Kick off non-blocking manifest load on startup so Student Hub & Landing Page switch seamlessly
if (typeof window !== 'undefined' && isFirebaseConfigured) {
  void loadPublicMediaManifest();
}
