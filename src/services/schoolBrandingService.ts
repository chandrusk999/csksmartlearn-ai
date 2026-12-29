import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';
import { schoolNameToId } from '../utils/studentAccess';

export interface SchoolBranding {
  schoolId: string;
  schoolName: string;
  schoolAddress?: string;
  headmasterName: string;
  headmasterTitle: string;
  headmasterSignatureDataUrl: string;
  updatedAtIso?: string;
}

const COLLECTION = 'schoolBranding';
const LOCAL_CACHE_KEY = 'smart_learn_school_branding_v1';
export const DEFAULT_SCHOOL_ID = 'default-school';
export const DEFAULT_HEADMASTER_TITLE = 'Headmaster';

function readLocalMap(): Record<string, SchoolBranding> {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SchoolBranding>) : {};
  } catch {
    return {};
  }
}

function writeLocalEntry(entry: SchoolBranding): void {
  try {
    const map = readLocalMap();
    map[entry.schoolId] = entry;
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export function resolveSchoolBrandingId(schoolId?: string, schoolName?: string): string {
  const cleanId = (schoolId || '').trim();
  if (cleanId) return cleanId.slice(0, 80);
  const cleanName = (schoolName || '').trim();
  if (cleanName) return schoolNameToId(cleanName).slice(0, 80) || DEFAULT_SCHOOL_ID;
  return DEFAULT_SCHOOL_ID;
}

export function normalizeWhatsAppDigits(raw?: string): string {
  const digits = (raw || '').replace(/\D+/g, '');
  if (!digits) return '';
  // Default Indian country code (91) when teacher enters a 10-digit mobile number
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

export function buildWhatsAppShareUrl(phone?: string, message?: string): string {
  const digits = normalizeWhatsAppDigits(phone);
  const text = encodeURIComponent(message || '');
  if (digits) return `https://wa.me/${digits}?text=${text}`;
  return `https://wa.me/?text=${text}`;
}

/**
 * Compresses an uploaded signature image (PNG/JPG/WebP) to a crisp, lightweight
 * transparent-background PNG data URL (white pixels knocked out) bounded under 120 KB
 * so it embeds seamlessly on the certificate and satisfies Firestore limits.
 */
export async function compressSignatureImageToDataUrl(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read signature file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid signature image.'));
    el.src = dataUrl;
  });

  const maxW = 460;
  const maxH = 160;
  const scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);

  // Knock out near-white paper backgrounds so scanned signatures blend naturally onto the certificate
  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const lum = (r + g + b) / 3;
      if (lum > 230 && Math.abs(r - g) < 20 && Math.abs(g - b) < 20) {
        d[i + 3] = 0;
      } else if (lum > 195 && Math.abs(r - g) < 18 && Math.abs(g - b) < 18) {
        d[i + 3] = Math.round(((230 - lum) / 35) * d[i + 3]);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // ignore pixel errors
  }

  let out = canvas.toDataURL('image/png');
  if (out.length > 130000) {
    // Fallback to smaller JPEG on white if PNG is unexpectedly huge
    const sm = document.createElement('canvas');
    sm.width = Math.round(w * 0.65);
    sm.height = Math.round(h * 0.65);
    const sctx = sm.getContext('2d');
    if (sctx) {
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, sm.width, sm.height);
      sctx.drawImage(canvas, 0, 0, sm.width, sm.height);
      out = sm.toDataURL('image/jpeg', 0.8);
    }
  }
  return out;
}

export async function getSchoolBranding(
  schoolId?: string,
  schoolNameFallback?: string
): Promise<SchoolBranding> {
  const id = resolveSchoolBrandingId(schoolId, schoolNameFallback);
  const localMap = readLocalMap();
  const cached = localMap[id];

  const fallback: SchoolBranding = {
    schoolId: id,
    schoolName: cached?.schoolName || (schoolNameFallback || '').trim() || 'Smart Learn School',
    schoolAddress: cached?.schoolAddress || '',
    headmasterName: cached?.headmasterName || '',
    headmasterTitle: cached?.headmasterTitle || DEFAULT_HEADMASTER_TITLE,
    headmasterSignatureDataUrl: cached?.headmasterSignatureDataUrl || '',
    updatedAtIso: cached?.updatedAtIso,
  };

  if (!isFirebaseConfigured || !db) return fallback;

  try {
    const snap = await getDoc(doc(db, COLLECTION, id));
    if (!snap.exists()) return fallback;
    const data = snap.data() as Record<string, unknown>;
    const merged: SchoolBranding = {
      schoolId: id,
      schoolName: String(data.schoolName || fallback.schoolName),
      schoolAddress: String(data.schoolAddress || cached?.schoolAddress || ''),
      headmasterName: String(data.headmasterName || ''),
      headmasterTitle: String(data.headmasterTitle || DEFAULT_HEADMASTER_TITLE),
      headmasterSignatureDataUrl: String(data.headmasterSignatureDataUrl || ''),
      updatedAtIso: new Date().toISOString(),
    };
    writeLocalEntry(merged);
    return merged;
  } catch {
    return fallback;
  }
}

export async function saveSchoolBranding(
  input: {
    schoolId?: string;
    schoolName: string;
    schoolAddress?: string;
    headmasterName: string;
    headmasterTitle?: string;
    headmasterSignatureDataUrl?: string;
  },
  teacherUid: string
): Promise<SchoolBranding> {
  const id = resolveSchoolBrandingId(input.schoolId, input.schoolName);
  const entry: SchoolBranding = {
    schoolId: id,
    schoolName: (input.schoolName || 'Smart Learn School').trim().slice(0, 160),
    schoolAddress: (input.schoolAddress || '').trim().slice(0, 300),
    headmasterName: (input.headmasterName || '').trim().slice(0, 120),
    headmasterTitle: (input.headmasterTitle || DEFAULT_HEADMASTER_TITLE).trim().slice(0, 80),
    headmasterSignatureDataUrl: (input.headmasterSignatureDataUrl || '').slice(0, 138000),
    updatedAtIso: new Date().toISOString(),
  };

  // Always cache locally first for instant availability
  writeLocalEntry(entry);

  if (!isFirebaseConfigured || !db) return entry;

  const path = `${COLLECTION}/${id}`;
  try {
    const ref = doc(db, COLLECTION, id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await setDoc(
        ref,
        {
          schoolName: entry.schoolName,
          schoolAddress: entry.schoolAddress,
          headmasterName: entry.headmasterName,
          headmasterTitle: entry.headmasterTitle,
          headmasterSignatureDataUrl: entry.headmasterSignatureDataUrl,
          updatedBy: teacherUid,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(ref, {
        schoolId: entry.schoolId,
        schoolName: entry.schoolName,
        schoolAddress: entry.schoolAddress,
        headmasterName: entry.headmasterName,
        headmasterTitle: entry.headmasterTitle,
        headmasterSignatureDataUrl: entry.headmasterSignatureDataUrl,
        createdBy: teacherUid,
        updatedBy: teacherUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return entry;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
    return entry;
  }
}
