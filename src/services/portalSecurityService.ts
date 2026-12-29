import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase/config';

export interface PortalSecurityConfig {
  strictPortalLock: boolean;
  contentProtectionEnabled: boolean;
  watermarkEnabled: boolean;
  blockStudentPrinting: boolean;
  blockDevToolsShortcuts: boolean;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface SecurityAuditLogEntry {
  id: string;
  action: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  actorRole: 'super_admin' | 'teacher';
  targetSchoolId?: string;
  createdAt?: unknown;
}

export const DEFAULT_PORTAL_SECURITY_CONFIG: PortalSecurityConfig = {
  strictPortalLock: true,
  contentProtectionEnabled: true,
  watermarkEnabled: true,
  blockStudentPrinting: true,
  blockDevToolsShortcuts: true,
};

const SECURITY_CONFIG_COLLECTION = 'portalSecurityConfig';
const SECURITY_CONFIG_DOC_ID = 'default';
const SECURITY_AUDIT_COLLECTION = 'securityAuditLogs';

export async function getPortalSecurityConfig(): Promise<PortalSecurityConfig> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_PORTAL_SECURITY_CONFIG;
  }
  try {
    const snap = await getDoc(doc(db, SECURITY_CONFIG_COLLECTION, SECURITY_CONFIG_DOC_ID));
    if (!snap.exists()) {
      return DEFAULT_PORTAL_SECURITY_CONFIG;
    }
    const data = snap.data() as Partial<PortalSecurityConfig>;
    return {
      strictPortalLock:
        typeof data.strictPortalLock === 'boolean'
          ? data.strictPortalLock
          : DEFAULT_PORTAL_SECURITY_CONFIG.strictPortalLock,
      contentProtectionEnabled:
        typeof data.contentProtectionEnabled === 'boolean'
          ? data.contentProtectionEnabled
          : DEFAULT_PORTAL_SECURITY_CONFIG.contentProtectionEnabled,
      watermarkEnabled:
        typeof data.watermarkEnabled === 'boolean'
          ? data.watermarkEnabled
          : DEFAULT_PORTAL_SECURITY_CONFIG.watermarkEnabled,
      blockStudentPrinting:
        typeof data.blockStudentPrinting === 'boolean'
          ? data.blockStudentPrinting
          : DEFAULT_PORTAL_SECURITY_CONFIG.blockStudentPrinting,
      blockDevToolsShortcuts:
        typeof data.blockDevToolsShortcuts === 'boolean'
          ? data.blockDevToolsShortcuts
          : DEFAULT_PORTAL_SECURITY_CONFIG.blockDevToolsShortcuts,
      updatedBy: typeof data.updatedBy === 'string' ? data.updatedBy : undefined,
      updatedAt: data.updatedAt,
    };
  } catch {
    // Always fail closed (all protections stay ON) if offline or restricted
    return DEFAULT_PORTAL_SECURITY_CONFIG;
  }
}

export async function savePortalSecurityConfig(
  config: Omit<PortalSecurityConfig, 'updatedBy' | 'updatedAt'>,
  superAdminUid: string
): Promise<PortalSecurityConfig> {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  const path = `${SECURITY_CONFIG_COLLECTION}/${SECURITY_CONFIG_DOC_ID}`;
  const payload = {
    strictPortalLock: Boolean(config.strictPortalLock),
    contentProtectionEnabled: Boolean(config.contentProtectionEnabled),
    watermarkEnabled: Boolean(config.watermarkEnabled),
    blockStudentPrinting: Boolean(config.blockStudentPrinting),
    blockDevToolsShortcuts: Boolean(config.blockDevToolsShortcuts),
    updatedBy: superAdminUid,
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, SECURITY_CONFIG_COLLECTION, SECURITY_CONFIG_DOC_ID), payload, {
      merge: true,
    });
    return { ...config, updatedBy: superAdminUid };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function logSecurityAuditEvent(input: {
  action: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  actorRole: 'super_admin' | 'teacher';
  targetSchoolId?: string;
}): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    const cleanAction = input.action.trim().slice(0, 80);
    const cleanSummary = input.summary.trim().slice(0, 400);
    const cleanEmail = input.actorEmail.trim().toLowerCase().slice(0, 254);
    if (cleanAction.length < 2 || cleanSummary.length < 2 || cleanEmail.length < 3) {
      return;
    }
    const payload: Record<string, unknown> = {
      action: cleanAction,
      summary: cleanSummary,
      actorUid: input.actorUid,
      actorEmail: cleanEmail,
      actorRole: input.actorRole,
      createdAt: serverTimestamp(),
    };
    if (input.targetSchoolId && /^[a-zA-Z0-9_-]{1,128}$/.test(input.targetSchoolId)) {
      payload.targetSchoolId = input.targetSchoolId;
    }
    await addDoc(collection(db, SECURITY_AUDIT_COLLECTION), payload);
  } catch {
    // Non-blocking audit logging; never break user action if offline
  }
}

export async function listSecurityAuditLogs(maxCount = 40): Promise<SecurityAuditLogEntry[]> {
  if (!isFirebaseConfigured || !db) return [];
  const path = SECURITY_AUDIT_COLLECTION;
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(Math.max(1, Math.min(100, maxCount)))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SecurityAuditLogEntry, 'id'>),
    }));
  } catch {
    return [];
  }
}
