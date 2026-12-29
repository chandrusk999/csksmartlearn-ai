import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

export const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = 'chandrusk999@gmail.com';

export interface FirebaseConfigStatus {
  configured: boolean;
  projectId: string;
  databaseId: string;
  storageBucket: string;
  authDomain: string;
}

function validateFirebaseConfig(): FirebaseConfigStatus {
  const projectId = firebaseConfig?.projectId ?? '';
  const apiKey = firebaseConfig?.apiKey ?? '';
  const databaseId = firebaseConfig?.firestoreDatabaseId ?? '';
  const storageBucket = firebaseConfig?.storageBucket ?? '';
  const authDomain = firebaseConfig?.authDomain ?? '';

  const configured = Boolean(
    projectId &&
      apiKey &&
      projectId !== 'remixed-project-id' &&
      !apiKey.includes('YOUR_')
  );

  return {
    configured,
    projectId,
    databaseId: databaseId || '(default)',
    storageBucket,
    authDomain,
  };
}

export const firebaseConfigStatus = validateFirebaseConfig();
export const isFirebaseConfigured = firebaseConfigStatus.configured;

export const FIRESTORE_UPGRADE_URL = firebaseConfigStatus.projectId
  ? `https://console.firebase.google.com/project/${encodeURIComponent(firebaseConfigStatus.projectId)}/firestore/databases/${encodeURIComponent(firebaseConfigStatus.databaseId)}/data?openUpgradeDialog=true`
  : 'https://firebase.google.com/pricing#cloud-firestore';

export function isFirestoreQuotaError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : String(error ?? '');
  const lower = msg.toLowerCase();
  return (
    lower.includes('quota limit exceeded') ||
    lower.includes('quota exceeded') ||
    lower.includes('free daily read units') ||
    lower.includes('free daily write units') ||
    lower.includes('resource-exhausted')
  );
}

export function isFirestoreOfflineError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : String(error ?? '');
  const lower = msg.toLowerCase();
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  return (
    code === 'unavailable' ||
    lower.includes('client is offline') ||
    lower.includes('could not reach cloud firestore backend') ||
    lower.includes('failed to get document because the client is offline')
  );
}

let app: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  authInstance = getAuth(app);
  try {
    dbInstance = initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        localCache: memoryLocalCache(),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
  storageInstance = getStorage(app);
}

export const firebaseApp = app;
export const auth = authInstance;
export const db = dbInstance;
export const storage = storageInstance;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testFirestoreConnection(): Promise<'online' | 'offline' | 'unconfigured'> {
  if (!isFirebaseConfigured || !db) {
    return 'unconfigured';
  }
  if (connectionTested) {
    return 'online';
  }
  connectionTested = true;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return 'online';
    } catch (error) {
      if (isFirestoreOfflineError(error)) {
        if (attempt === 0) {
          // Give Firestore's auto-detect transport a moment to settle on initial boot.
          await new Promise((resolve) => setTimeout(resolve, 2500));
          continue;
        }
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          return 'offline';
        }
        console.warn(
          'Firestore startup check could not reach the server (the client appears offline). Check your network, VPN, or browser privacy extensions if data fails to load.'
        );
        return 'offline';
      }
      // Permission denied or not-found confirms the Firestore backend is reachable.
      return 'online';
    }
  }
  return 'offline';
}

void testFirestoreConnection();
