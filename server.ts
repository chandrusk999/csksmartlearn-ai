import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import {
  handleAnalyzeLba,
  handleAnalyzeStructure,
  handleGenerateGames,
  handleGenerateLessonContent,
  handleGenerateSceneIllustration,
  handleGenerateSessionActivity,
  handleGenerateUnitTest,
  handleTranscribeAudio,
  handleTtsSpeak,
  handleTtsStatus,
} from './server/aiCurriculumEngine.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
let VAULT_ROOT = path.resolve(ROOT_DIR, '.data', 'teacher-vault');
const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = 'chandrusk999@gmail.com';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  try {
    const raw = fs.readFileSync(
      path.resolve(ROOT_DIR, 'firebase-applet-config.json'),
      'utf8'
    );
    return JSON.parse(raw) as FirebaseAppletConfig;
  } catch {
    return {};
  }
}

const firebaseConfig = loadFirebaseConfig();
const FIREBASE_PROJECT_ID = firebaseConfig.projectId || '';
const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId || '(default)';

// =============================================================================
// CRYPTOGRAPHIC FIREBASE ID TOKEN VERIFICATION & SERVER-SIDE TEACHER RBAC
// =============================================================================

interface CachedCerts {
  certs: Record<string, string>;
  expiresAt: number;
}

let cachedCerts: CachedCerts | null = null;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAt > now) {
    return cachedCerts.certs;
  }
  const resp = await fetch(GOOGLE_CERTS_URL);
  if (!resp.ok) {
    throw new Error(`Unable to fetch Google Auth certificates (${resp.status})`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = {
    certs,
    expiresAt: now + Math.max(60, maxAgeSec) * 1000,
  };
  return certs;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const decoded = Buffer.from(normalized + pad, 'base64').toString('utf8');
  return JSON.parse(decoded) as T;
}

function decodeBase64UrlBuffer(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

interface VerifiedTeacherUser {
  uid: string;
  email: string;
  role: 'super_admin' | 'teacher';
  idToken: string;
}

interface AuthenticatedRequest extends Request {
  teacherUser?: VerifiedTeacherUser;
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  uid: string;
  email: string;
  emailVerified: boolean;
}> {
  if (!FIREBASE_PROJECT_ID) {
    throw new Error('Firebase project configuration is missing on the server.');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed authentication token.');
  }

  const [headerSeg, payloadSeg, sigSeg] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerSeg);
  const payload = decodeBase64UrlJson<{
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  }>(payloadSeg);

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported JWT algorithm or missing key ID.');
  }

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Token signing key is invalid or expired.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerSeg}.${payloadSeg}`);
  verifier.end();

  const signature = decodeBase64UrlBuffer(sigSeg);
  const validSig = verifier.verify(certPem, signature);
  if (!validSig) {
    throw new Error('Invalid authentication token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIss = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  if (payload.aud !== FIREBASE_PROJECT_ID || payload.iss !== expectedIss) {
    throw new Error('Authentication token audience or issuer mismatch.');
  }
  if (!payload.sub || typeof payload.sub !== 'string') {
    throw new Error('Authentication token subject missing.');
  }
  if (!payload.exp || payload.exp <= nowSec - 60) {
    throw new Error('Authentication token has expired.');
  }
  if (payload.iat && payload.iat > nowSec + 300) {
    throw new Error('Authentication token issued-at timestamp is invalid.');
  }
  if (payload.email_verified !== true || !payload.email) {
    throw new Error('Verified email address is required.');
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: true,
  };
}

async function verifyTeacherRoleInFirestore(
  uid: string,
  email: string,
  idToken: string
): Promise<'super_admin' | 'teacher' | null> {
  if (email.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
    return 'super_admin';
  }

  // Query users/{uid} via Firestore REST API using the caller's own verified ID token
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${encodeURIComponent(
    FIREBASE_DATABASE_ID
  )}/documents/users/${encodeURIComponent(uid)}`;

  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!resp.ok) {
    return null;
  }

  const docJson = (await resp.json()) as {
    fields?: {
      role?: { stringValue?: string };
      status?: { stringValue?: string };
    };
  };

  const role = docJson.fields?.role?.stringValue;
  const status = docJson.fields?.status?.stringValue;
  if (status === 'active' && (role === 'super_admin' || role === 'teacher')) {
    return role;
  }
  return null;
}

interface CachedVerifiedTeacher {
  user: Omit<VerifiedTeacherUser, 'idToken'>;
  expiresAtMs: number;
}

const verifiedTeacherCache = new Map<string, CachedVerifiedTeacher>();

async function requireAuthorizedTeacher(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authorised teacher sign-in is required.' });
      return;
    }
    const idToken = authHeader.slice(7).trim();
    if (!idToken || idToken.length > 8192) {
      res.status(401).json({ error: 'Invalid authorization header.' });
      return;
    }

    const tokenHash = crypto.createHash('sha256').update(idToken).digest('hex');
    const cached = verifiedTeacherCache.get(tokenHash);
    if (cached && cached.expiresAtMs > Date.now()) {
      req.teacherUser = {
        ...cached.user,
        idToken,
      };
      next();
      return;
    }

    const verified = await verifyFirebaseIdToken(idToken);
    const role = await verifyTeacherRoleInFirestore(
      verified.uid,
      verified.email,
      idToken
    );

    if (!role) {
      res.status(403).json({
        error: 'Access denied. Only active, authorised teachers can access PDF Library APIs.',
      });
      return;
    }

    if (verifiedTeacherCache.size >= 200) {
      verifiedTeacherCache.clear();
    }
    verifiedTeacherCache.set(tokenHash, {
      user: {
        uid: verified.uid,
        email: verified.email,
        role,
      },
      expiresAtMs: Date.now() + 5 * 60 * 1000,
    });

    req.teacherUser = {
      uid: verified.uid,
      email: verified.email,
      role,
      idToken,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

// =============================================================================
// INPUT VALIDATION, MAGIC BYTES, PATH CONFINEMENT & SSRF GUARDS
// =============================================================================

function isSafeId(val: string): boolean {
  return typeof val === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(val);
}

function isSafeFileName(val: string): boolean {
  return typeof val === 'string' && /^[a-zA-Z0-9._-]{1,180}$/.test(val) && !val.includes('..');
}

function isValidPdfMagicBytes(buf: Buffer): boolean {
  if (buf.length < 5) return false;
  return (
    buf[0] === 0x25 && // %
    buf[1] === 0x50 && // P
    buf[2] === 0x44 && // D
    buf[3] === 0x46 && // F
    buf[4] === 0x2d // -
  );
}

function detectImageFormatFromMagicBytes(buf: Buffer): 'png' | 'jpeg' | 'webp' | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg';
  }
  // WEBP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }
  return null;
}

function resolveConfinedVaultPath(...segments: string[]): string {
  const target = path.resolve(VAULT_ROOT, ...segments);
  const boundary = VAULT_ROOT.endsWith(path.sep) ? VAULT_ROOT : VAULT_ROOT + path.sep;
  if (!target.startsWith(boundary)) {
    throw new Error('Blocked unsafe storage path.');
  }
  return target;
}

function isPrivateOrBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipVersion = net.isIP(lower);
  if (ipVersion === 4) {
    const parts = lower.split('.').map(Number);
    if (parts[0] === 127) return true; // 127.0.0.0/8
    if (parts[0] === 10) return true; // 10.0.0.0/8
    if (parts[0] === 169 && parts[1] === 254) return true; // link-local / cloud metadata
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true; // 172.16.0.0/12
    if (parts[0] === 192 && parts[1] === 168) return true; // 192.168.0.0/16
    if (parts[0] === 0) return true;
  }
  if (ipVersion === 6) {
    if (lower === '::1' || lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

function getValidatedExternalOcrConfig(): {
  configured: boolean;
  url?: URL;
  apiKey?: string;
  engine: string;
  error?: string;
} {
  const rawUrl = (process.env.EXTERNAL_OCR_SERVICE_URL || '').trim();
  const engine =
    (process.env.EXTERNAL_OCR_ENGINE || '').trim() || 'PyMuPDF + PaddleOCR / Docling';
  const apiKey = (process.env.EXTERNAL_OCR_API_KEY || '').trim() || undefined;

  if (!rawUrl) {
    return { configured: false, engine };
  }

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        configured: false,
        engine,
        error: 'EXTERNAL_OCR_SERVICE_URL must use https:// or http:// protocol.',
      };
    }
    if (isPrivateOrBlockedHost(parsed.hostname)) {
      return {
        configured: false,
        engine,
        error: 'EXTERNAL_OCR_SERVICE_URL cannot target localhost or private network addresses.',
      };
    }
    return { configured: true, url: parsed, apiKey, engine };
  } catch {
    return {
      configured: false,
      engine,
      error: 'EXTERNAL_OCR_SERVICE_URL is not a valid URL.',
    };
  }
}

let cachedGeminiOcrClient: GoogleGenAI | null = null;
let cachedGeminiOcrKey = '';

function getGeminiOcrClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  if (!cachedGeminiOcrClient || cachedGeminiOcrKey !== apiKey) {
    cachedGeminiOcrClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedGeminiOcrKey = apiKey;
  }
  return cachedGeminiOcrClient;
}

type ResolvedOcrConfig =
  | {
      provider: 'external';
      configured: true;
      url: URL;
      apiKey?: string;
      engine: string;
    }
  | {
      provider: 'gemini';
      configured: true;
      engine: string;
    }
  | {
      provider: 'none';
      configured: false;
      engine: string;
      error?: string;
    };

function getResolvedOcrConfig(): ResolvedOcrConfig {
  const ext = getValidatedExternalOcrConfig();
  if (ext.configured && ext.url) {
    return {
      provider: 'external',
      configured: true,
      url: ext.url,
      apiKey: ext.apiKey,
      engine: ext.engine,
    };
  }
  if ((process.env.GEMINI_API_KEY || '').trim().length > 0) {
    return {
      provider: 'gemini',
      configured: true,
      engine: 'Built-in Vision OCR (Kannada + English)',
    };
  }
  return {
    provider: 'none',
    configured: false,
    engine: ext.engine,
    error: ext.error,
  };
}

async function runBuiltInVisionOcr(params: {
  imageBase64: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp';
  pageNumber: number;
  languages: string[];
}): Promise<{
  text: string;
  hasReadableText: boolean;
  confidence: number;
}> {
  const ai = getGeminiOcrClient();
  if (!ai) {
    throw new Error('Server OCR API key is not configured.');
  }

  const langHint = params.languages
    .map((l) => (l === 'kn' ? 'Kannada (ಕನ್ನಡ)' : l === 'en' ? 'English' : l))
    .join(' and ');

  const ocrModels = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  let lastError: unknown;

  for (const modelName of ocrModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: params.mimeType,
                  data: params.imageBase64,
                },
              },
              {
                text: `Transcribe all visible printed or handwritten text from scanned textbook/assessment page ${params.pageNumber} in its original language(s) (${langHint}). Preserve headings, numbered questions, tables, and exact Kannada/English spelling. Return JSON matching the schema.`,
              },
            ],
          },
          config: {
            systemInstruction:
              'You are a strict verbatim OCR transcription engine for Karnataka school textbooks and Learning Based Assessment (LBA) PDFs in Kannada (ಕನ್ನಡ) and English. Transcribe ONLY text visibly present on the page, preserving reading order, line breaks, headings, tables, and exact Kannada Unicode script. NEVER hallucinate, summarize, translate, or add commentary. If the page is purely decorative artwork, a cover illustration without readable text, or blank, return an empty string for text and set hasReadableText to false.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                text: {
                  type: Type.STRING,
                  description:
                    'Exact verbatim text visible on the page in original script(s). Empty string if no readable text exists.',
                },
                hasReadableText: {
                  type: Type.BOOLEAN,
                  description:
                    'True if readable printed or handwritten text exists on the page; false if pure illustration/artwork or blank.',
                },
                confidence: {
                  type: Type.NUMBER,
                  description: 'Estimated OCR transcription confidence percentage (0 to 100).',
                },
              },
              required: ['text', 'hasReadableText', 'confidence'],
            },
          },
        });

        const rawOutput = (response.text || '').trim();
        if (!rawOutput) {
          return { text: '', hasReadableText: false, confidence: 100 };
        }

        try {
          const parsed = JSON.parse(rawOutput) as {
            text?: unknown;
            hasReadableText?: unknown;
            confidence?: unknown;
          };
          const text =
            typeof parsed.text === 'string' ? parsed.text.trim().slice(0, 40000) : '';
          const hasReadableText =
            typeof parsed.hasReadableText === 'boolean'
              ? parsed.hasReadableText && text.length > 0
              : text.length > 0;
          const rawConfidence =
            typeof parsed.confidence === 'number' && Number.isFinite(parsed.confidence)
              ? parsed.confidence
              : hasReadableText
              ? 92
              : 100;
          const confidence = Math.max(0, Math.min(100, Math.round(rawConfidence * 10) / 10));
          return { text: hasReadableText ? text : '', hasReadableText, confidence };
        } catch {
          const cleaned = rawOutput.slice(0, 40000);
          return {
            text: cleaned,
            hasReadableText: cleaned.length > 0,
            confidence: cleaned.length > 0 ? 88 : 100,
          };
        }
      } catch (err) {
        lastError = err;
        const errMsg = err instanceof Error ? err.message : String(err);
        if (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
          break; // Immediately try next model
        }
        const isTransient =
          errMsg.includes('503') ||
          errMsg.includes('UNAVAILABLE') ||
          errMsg.includes('fetch failed') ||
          errMsg.includes('timeout');
        if (isTransient && attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
          continue;
        }
        throw err;
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Built-in OCR failed.');
}

// =============================================================================
// EXPRESS APPLICATION & ROUTES
// =============================================================================

async function startServer() {
  try {
    await fsp.mkdir(VAULT_ROOT, { recursive: true });
  } catch {
    VAULT_ROOT = path.join(os.tmpdir(), 'smartlearn-teacher-vault');
    await fsp.mkdir(VAULT_ROOT, { recursive: true }).catch(() => undefined);
  }

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    const pathLower = req.path.toLowerCase();
    if (
      pathLower.startsWith('/api/') ||
      pathLower === '/api' ||
      pathLower.startsWith('/teacher') ||
      pathLower.startsWith('/admin') ||
      pathLower.startsWith('/login')
    ) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
    }
    res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
    next();
  });
  app.use(express.json({ limit: '25mb' }));

  const isSameOriginMediaRequest = (req: Request): boolean => {
    const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
    if (fetchSite === 'cross-site') {
      return false;
    }
    const origin = String(req.headers.origin || '').trim();
    const referer = String(req.headers.referer || '').trim();
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (!host) return true;
    if (origin) {
      try {
        if (new URL(origin).host.toLowerCase() !== host) return false;
      } catch {
        return false;
      }
    }
    if (referer) {
      try {
        if (new URL(referer).host.toLowerCase() !== host) return false;
      } catch {
        return false;
      }
    }
    return true;
  };

  const MAX_TOTAL_UPLOAD_BYTES = 200 * 1024 * 1024; // 200 MB max per PDF
  const DEFAULT_CHUNK_SIZE_BYTES = 6 * 1024 * 1024; // 6 MB chunks (fast on 5G, well under 32 MB proxy cap)

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 20 * 1024 * 1024, // 20 MB ceiling for single-shot uploads
      files: 1,
    },
  });

  const chunkUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 12 * 1024 * 1024, // 12 MB ceiling per chunk
      files: 1,
    },
  });

  const batchImageUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 8 * 1024 * 1024, // 8 MB ceiling per extracted image
      files: 30,
    },
  });

  interface ChunkUploadSession {
    uploadId: string;
    uid: string;
    documentId: string;
    kind: 'pdf' | 'image';
    safeFileName: string;
    totalSizeBytes: number;
    totalChunks: number;
    receivedChunks: Set<number>;
    createdAt: number;
  }

  const chunkSessions = new Map<string, ChunkUploadSession>();

  const cleanupStaleChunkSessions = async () => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    for (const [id, session] of chunkSessions.entries()) {
      if (session.createdAt < cutoff) {
        chunkSessions.delete(id);
        const stagingDir = resolveConfinedVaultPath('_staging', id);
        await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  };

  // Public health check (no secrets exposed)
  app.get('/api/health', (_req: Request, res: Response) => {
    const ocr = getResolvedOcrConfig();
    res.json({
      ok: true,
      service: 'smart-learn-ai-server',
      ocrConfigured: ocr.configured,
    });
  });

  // ---------------------------------------------------------------------------
  // 1. SERVER-SIDE OCR SERVICE STATUS & PROCESSOR
  // Status endpoint exposes only non-sensitive capability flags (like /api/health);
  // OCR processing endpoint (/api/ocr/process) is strictly Teacher-Only.
  // ---------------------------------------------------------------------------
  app.get('/api/ocr/status', (_req: Request, res: Response) => {
    const cfg = getResolvedOcrConfig();
    if (!cfg.configured) {
      res.json({
        configured: false,
        status: 'NOT_CONFIGURED',
        engine: cfg.engine,
        supportedLanguages: ['en', 'kn'],
        message:
          cfg.error ||
          'No OCR engine is configured on the server. Set GEMINI_API_KEY or EXTERNAL_OCR_SERVICE_URL on the server to enable Kannada & English OCR.',
      });
      return;
    }

    if (cfg.provider === 'external') {
      res.json({
        configured: true,
        status: 'CONFIGURED',
        engine: cfg.engine,
        supportedLanguages: ['en', 'kn'],
        message: `Connected to external document OCR engine (${cfg.engine}).`,
      });
      return;
    }

    res.json({
      configured: true,
      status: 'CONFIGURED',
      engine: cfg.engine,
      supportedLanguages: ['en', 'kn'],
      message:
        'Built-in server-side Kannada & English OCR is active. Scanned textbook and LBA pages are automatically transcribed during extraction or on demand.',
    });
  });

  app.post(
    '/api/ocr/process',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      const cfg = getResolvedOcrConfig();
      if (!cfg.configured) {
        res.status(503).json({
          status: 'NOT_CONFIGURED',
          error:
            cfg.error ||
            'OCR engine is NOT CONFIGURED on the server. Set GEMINI_API_KEY or EXTERNAL_OCR_SERVICE_URL.',
        });
        return;
      }

      try {
        const body = req.body as {
          documentId?: string;
          pageNumber?: number;
          imageBase64?: string;
          mimeType?: string;
          languages?: string[];
        };

        if (
          !body.documentId ||
          !isSafeId(body.documentId) ||
          typeof body.pageNumber !== 'number' ||
          !Number.isInteger(body.pageNumber) ||
          body.pageNumber < 1 ||
          body.pageNumber > 5000 ||
          typeof body.imageBase64 !== 'string' ||
          body.imageBase64.length < 32 ||
          body.imageBase64.length > 20_000_000
        ) {
          res.status(400).json({ error: 'Invalid OCR page payload.' });
          return;
        }

        const safeMime: 'image/png' | 'image/jpeg' | 'image/webp' =
          body.mimeType === 'image/jpeg'
            ? 'image/jpeg'
            : body.mimeType === 'image/webp'
            ? 'image/webp'
            : 'image/png';

        const languages = Array.isArray(body.languages)
          ? body.languages.filter((l): l is string => typeof l === 'string').slice(0, 4)
          : ['en', 'kn'];

        if (cfg.provider === 'gemini') {
          const ocrResult = await runBuiltInVisionOcr({
            imageBase64: body.imageBase64,
            mimeType: safeMime,
            pageNumber: body.pageNumber,
            languages: languages.length > 0 ? languages : ['en', 'kn'],
          });

          res.json({
            status: 'COMPLETED',
            text: ocrResult.text,
            hasReadableText: ocrResult.hasReadableText,
            confidence: ocrResult.confidence,
            engine: cfg.engine,
          });
          return;
        }

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (cfg.apiKey) {
          headers.Authorization = `Bearer ${cfg.apiKey}`;
        }

        const upstream = await fetch(cfg.url.toString(), {
          method: 'POST',
          headers,
          body: JSON.stringify({
            documentId: body.documentId,
            pageNumber: body.pageNumber,
            imageBase64: body.imageBase64,
            mimeType: safeMime,
            languages: languages.length > 0 ? languages : ['en', 'kn'],
          }),
          signal: AbortSignal.timeout(45000),
        });

        if (!upstream.ok) {
          const text = await upstream.text().catch(() => '');
          res.status(502).json({
            status: 'FAILED',
            error: `External OCR service returned HTTP ${upstream.status}${
              text ? `: ${text.slice(0, 240)}` : ''
            }`,
          });
          return;
        }

        const result = (await upstream.json()) as {
          text?: string;
          hasReadableText?: boolean;
          confidence?: number;
          engine?: string;
        };

        const extractedText =
          typeof result.text === 'string' ? result.text.trim().slice(0, 40000) : '';

        res.json({
          status: 'COMPLETED',
          text: extractedText,
          hasReadableText:
            typeof result.hasReadableText === 'boolean'
              ? result.hasReadableText
              : extractedText.length > 0,
          confidence:
            typeof result.confidence === 'number'
              ? Math.max(0, Math.min(100, result.confidence))
              : undefined,
          engine: typeof result.engine === 'string' ? result.engine.slice(0, 100) : cfg.engine,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'OCR processing request failed.';
        res.status(502).json({ status: 'FAILED', error: message });
      }
    }
  );

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED PRIVATE TEACHER VAULT STORAGE (Teacher-Only)
  // Used seamlessly when Firebase Storage bucket is not yet activated in console.
  // Never exposes public URLs; strictly requires verified teacher Bearer token.
  // ---------------------------------------------------------------------------
  app.post(
    '/api/storage/upload',
    requireAuthorizedTeacher,
    upload.single('file'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const file = req.file;
        const documentId = String(req.body.documentId || '').trim();
        const kind = String(req.body.kind || 'pdf').trim();
        const requestedName = String(req.body.fileName || file?.originalname || '').trim();

        if (!file || !file.buffer || file.buffer.length === 0) {
          res.status(400).json({ error: 'No file data received.' });
          return;
        }
        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        if (kind !== 'pdf' && kind !== 'image') {
          res.status(400).json({ error: 'Unsupported asset kind.' });
          return;
        }

        let safeFileName = requestedName
          .replace(/[^a-zA-Z0-9._-]/g, '_')
          .replace(/\.{2,}/g, '.')
          .slice(0, 140);

        if (kind === 'pdf') {
          if (!isValidPdfMagicBytes(file.buffer)) {
            res.status(400).json({
              error: 'Uploaded file is not a valid PDF document (invalid %PDF header).',
            });
            return;
          }
          safeFileName = 'original.pdf';
        } else {
          const detectedFormat = detectImageFormatFromMagicBytes(file.buffer);
          if (!detectedFormat) {
            res.status(400).json({
              error: 'Extracted image must be a valid PNG, JPEG, or WEBP binary.',
            });
            return;
          }
          if (!safeFileName || !isSafeFileName(safeFileName)) {
            safeFileName = `img_${Date.now()}.${detectedFormat === 'jpeg' ? 'jpg' : detectedFormat}`;
          }
        }

        const dirPath = resolveConfinedVaultPath(kind, documentId);
        await fsp.mkdir(dirPath, { recursive: true });
        const fullPath = resolveConfinedVaultPath(kind, documentId, safeFileName);
        await fsp.writeFile(fullPath, file.buffer);

        const storagePath =
          kind === 'pdf'
            ? `teacher-documents/${documentId}/${safeFileName}`
            : `extracted-images/${documentId}/${safeFileName}`;

        res.status(201).json({
          storagePath,
          storageBackend: 'server_vault',
          fileSizeBytes: file.buffer.length,
          fileName: safeFileName,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Vault upload failed.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Batched extracted-image upload endpoint (uploads up to 30 page images in 1 HTTP request)
  app.post(
    '/api/storage/upload-images-batch',
    requireAuthorizedTeacher,
    batchImageUpload.array('files', 30),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const documentId = String(req.body.documentId || '').trim();
        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        const files = Array.isArray(req.files) ? req.files : [];
        if (files.length === 0) {
          res.status(400).json({ error: 'No image files received.' });
          return;
        }

        const dirPath = resolveConfinedVaultPath('image', documentId);
        await fsp.mkdir(dirPath, { recursive: true });

        const results = await Promise.all(
          files.map(async (file, idx) => {
            if (!file.buffer || file.buffer.length === 0) {
              throw new Error(`Empty image payload at index ${idx}.`);
            }
            const detectedFormat = detectImageFormatFromMagicBytes(file.buffer);
            if (!detectedFormat) {
              throw new Error(`Image "${file.originalname}" is not a valid PNG, JPEG, or WEBP.`);
            }
            let safeFileName = String(file.originalname || '')
              .replace(/[^a-zA-Z0-9._-]/g, '_')
              .replace(/\.{2,}/g, '.')
              .slice(0, 140);
            if (!safeFileName || !isSafeFileName(safeFileName)) {
              safeFileName = `img_${Date.now()}_${idx}.${detectedFormat === 'jpeg' ? 'jpg' : detectedFormat}`;
            }

            const fullPath = resolveConfinedVaultPath('image', documentId, safeFileName);
            await fsp.writeFile(fullPath, file.buffer);
            return {
              storagePath: `extracted-images/${documentId}/${safeFileName}`,
              storageBackend: 'server_vault' as const,
              fileSizeBytes: file.buffer.length,
              fileName: safeFileName,
            };
          })
        );

        res.status(201).json({ uploaded: results });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Batch image upload failed.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Chunked upload endpoints for large PDFs & images (eliminates HTTP 413 behind Cloud Run / reverse proxies)
  app.post(
    '/api/storage/upload/init',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        void cleanupStaleChunkSessions();
        const body = req.body as {
          documentId?: string;
          kind?: string;
          fileName?: string;
          totalSizeBytes?: number;
          totalChunks?: number;
        };

        const documentId = String(body.documentId || '').trim();
        const kind = String(body.kind || 'pdf').trim();
        const requestedName = String(body.fileName || '').trim();
        const totalSizeBytes = Number(body.totalSizeBytes || 0);
        const totalChunks = Number(body.totalChunks || 0);

        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        if (kind !== 'pdf' && kind !== 'image') {
          res.status(400).json({ error: 'Unsupported asset kind.' });
          return;
        }
        if (
          !Number.isFinite(totalSizeBytes) ||
          totalSizeBytes <= 0 ||
          totalSizeBytes > MAX_TOTAL_UPLOAD_BYTES
        ) {
          res.status(400).json({
            error: 'File size must be between 1 byte and 200 MB.',
          });
          return;
        }
        if (
          !Number.isInteger(totalChunks) ||
          totalChunks < 1 ||
          totalChunks > 250
        ) {
          res.status(400).json({ error: 'Invalid chunk count.' });
          return;
        }

        let safeFileName = requestedName
          .replace(/[^a-zA-Z0-9._-]/g, '_')
          .replace(/\.{2,}/g, '.')
          .slice(0, 140);

        if (kind === 'pdf') {
          safeFileName = 'original.pdf';
        } else if (!safeFileName || !isSafeFileName(safeFileName)) {
          safeFileName = `img_${Date.now()}.png`;
        }

        const uploadId = `upl_${crypto.randomBytes(12).toString('hex')}`;
        const stagingDir = resolveConfinedVaultPath('_staging', uploadId);
        await fsp.mkdir(stagingDir, { recursive: true });

        chunkSessions.set(uploadId, {
          uploadId,
          uid: req.teacherUser!.uid,
          documentId,
          kind,
          safeFileName,
          totalSizeBytes,
          totalChunks,
          receivedChunks: new Set<number>(),
          createdAt: Date.now(),
        });

        res.status(201).json({
          uploadId,
          chunkSizeBytes: DEFAULT_CHUNK_SIZE_BYTES,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to initialize chunked upload.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/storage/upload/chunk',
    requireAuthorizedTeacher,
    chunkUpload.single('chunk'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const uploadId = String(req.body.uploadId || '').trim();
        const chunkIndex = Number(req.body.chunkIndex);
        const file = req.file;

        if (!isSafeId(uploadId)) {
          res.status(400).json({ error: 'Invalid upload session ID.' });
          return;
        }
        const session = chunkSessions.get(uploadId);
        if (!session || session.uid !== req.teacherUser!.uid) {
          res.status(404).json({ error: 'Upload session not found or expired.' });
          return;
        }
        if (
          !Number.isInteger(chunkIndex) ||
          chunkIndex < 0 ||
          chunkIndex >= session.totalChunks
        ) {
          res.status(400).json({ error: 'Invalid chunk index.' });
          return;
        }
        if (!file || !file.buffer || file.buffer.length === 0) {
          res.status(400).json({ error: 'Empty chunk payload.' });
          return;
        }

        // Validate file signature immediately on the very first chunk
        if (chunkIndex === 0) {
          if (session.kind === 'pdf' && !isValidPdfMagicBytes(file.buffer)) {
            chunkSessions.delete(uploadId);
            const stagingDir = resolveConfinedVaultPath('_staging', uploadId);
            await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);
            res.status(400).json({
              error: 'Uploaded file is not a valid PDF document (invalid %PDF header).',
            });
            return;
          }
          if (session.kind === 'image' && !detectImageFormatFromMagicBytes(file.buffer)) {
            chunkSessions.delete(uploadId);
            const stagingDir = resolveConfinedVaultPath('_staging', uploadId);
            await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);
            res.status(400).json({
              error: 'Extracted image must be a valid PNG, JPEG, or WEBP binary.',
            });
            return;
          }
        }

        const partPath = resolveConfinedVaultPath(
          '_staging',
          uploadId,
          `part_${String(chunkIndex).padStart(5, '0')}`
        );
        await fsp.writeFile(partPath, file.buffer);
        session.receivedChunks.add(chunkIndex);

        res.json({
          ok: true,
          chunkIndex,
          receivedChunks: session.receivedChunks.size,
          totalChunks: session.totalChunks,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Chunk upload failed.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/storage/upload/complete',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      const uploadId = String((req.body as { uploadId?: string })?.uploadId || '').trim();
      if (!isSafeId(uploadId)) {
        res.status(400).json({ error: 'Invalid upload session ID.' });
        return;
      }
      const session = chunkSessions.get(uploadId);
      if (!session || session.uid !== req.teacherUser!.uid) {
        res.status(404).json({ error: 'Upload session not found or expired.' });
        return;
      }

      const stagingDir = resolveConfinedVaultPath('_staging', uploadId);
      try {
        if (session.receivedChunks.size !== session.totalChunks) {
          res.status(400).json({
            error: `Upload incomplete: received ${session.receivedChunks.size} of ${session.totalChunks} chunks.`,
          });
          return;
        }

        const dirPath = resolveConfinedVaultPath(session.kind, session.documentId);
        await fsp.mkdir(dirPath, { recursive: true });
        const finalPath = resolveConfinedVaultPath(
          session.kind,
          session.documentId,
          session.safeFileName
        );

        let totalWritten = 0;
        const fileHandle = await fsp.open(finalPath, 'w');
        let writeFailed = false;
        try {
          for (let i = 0; i < session.totalChunks; i++) {
            const partPath = resolveConfinedVaultPath(
              '_staging',
              uploadId,
              `part_${String(i).padStart(5, '0')}`
            );
            const partBuf = await fsp.readFile(partPath);
            if (i === 0) {
              if (session.kind === 'pdf' && !isValidPdfMagicBytes(partBuf)) {
                throw new Error('Uploaded file is not a valid PDF document.');
              }
              if (session.kind === 'image' && !detectImageFormatFromMagicBytes(partBuf)) {
                throw new Error('Uploaded image is not a valid PNG, JPEG, or WEBP.');
              }
            }
            if (totalWritten + partBuf.length > MAX_TOTAL_UPLOAD_BYTES) {
              throw new Error('Combined file exceeds the 200 MB limit.');
            }
            let offset = 0;
            while (offset < partBuf.length) {
              const { bytesWritten } = await fileHandle.write(
                partBuf,
                offset,
                partBuf.length - offset,
                totalWritten
              );
              if (bytesWritten <= 0) {
                throw new Error('Unable to write PDF chunk to server vault.');
              }
              offset += bytesWritten;
              totalWritten += bytesWritten;
            }
          }
        } catch (writeErr) {
          writeFailed = true;
          throw writeErr;
        } finally {
          await fileHandle.close().catch(() => undefined);
          if (writeFailed) {
            await fsp.rm(finalPath, { force: true }).catch(() => undefined);
          }
        }

        chunkSessions.delete(uploadId);
        await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);

        const storagePath =
          session.kind === 'pdf'
            ? `teacher-documents/${session.documentId}/${session.safeFileName}`
            : `extracted-images/${session.documentId}/${session.safeFileName}`;

        res.status(201).json({
          storagePath,
          storageBackend: 'server_vault',
          fileSizeBytes: totalWritten,
          fileName: session.safeFileName,
        });
      } catch (err) {
        chunkSessions.delete(uploadId);
        await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);
        const message =
          err instanceof Error ? err.message : 'Unable to finalize uploaded file.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/storage/upload/abort',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      const uploadId = String((req.body as { uploadId?: string })?.uploadId || '').trim();
      if (!isSafeId(uploadId)) {
        res.status(400).json({ error: 'Invalid upload session ID.' });
        return;
      }
      const session = chunkSessions.get(uploadId);
      if (session && session.uid === req.teacherUser!.uid) {
        chunkSessions.delete(uploadId);
        const stagingDir = resolveConfinedVaultPath('_staging', uploadId);
        await fsp.rm(stagingDir, { recursive: true, force: true }).catch(() => undefined);
      }
      res.json({ aborted: true });
    }
  );

  app.get(
    '/api/storage/pdf/:documentId/meta',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const documentId = String(req.params.documentId || '');
        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        const filePath = resolveConfinedVaultPath('pdf', documentId, 'original.pdf');
        if (!fs.existsSync(filePath)) {
          res.status(404).json({ error: 'Original PDF not found in server vault.' });
          return;
        }
        const stat = await fsp.stat(filePath);
        res.json({ fileSizeBytes: stat.size });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to inspect PDF.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.get(
    '/api/storage/pdf/:documentId',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const documentId = String(req.params.documentId || '');
        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        const filePath = resolveConfinedVaultPath('pdf', documentId, 'original.pdf');
        if (!fs.existsSync(filePath)) {
          res.status(404).json({ error: 'Original PDF not found in server vault.' });
          return;
        }
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.sendFile(filePath);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to read PDF.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.get(
    '/api/storage/image/:documentId/:fileName',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const documentId = String(req.params.documentId || '');
        const fileName = String(req.params.fileName || '');
        if (!isSafeId(documentId) || !isSafeFileName(fileName)) {
          res.status(400).json({ error: 'Invalid image path parameters.' });
          return;
        }
        const filePath = resolveConfinedVaultPath('image', documentId, fileName);
        if (!fs.existsSync(filePath)) {
          res.status(404).json({ error: 'Extracted image not found.' });
          return;
        }
        const ext = path.extname(fileName).toLowerCase();
        const contentType =
          ext === '.jpg' || ext === '.jpeg'
            ? 'image/jpeg'
            : ext === '.webp'
            ? 'image/webp'
            : 'image/png';
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'private, max-age=300');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.sendFile(filePath);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to read image.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/storage/document/:documentId',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const documentId = String(req.params.documentId || '');
        if (!isSafeId(documentId)) {
          res.status(400).json({ error: 'Invalid document ID.' });
          return;
        }
        const pdfDir = resolveConfinedVaultPath('pdf', documentId);
        const imgDir = resolveConfinedVaultPath('image', documentId);
        await fsp.rm(pdfDir, { recursive: true, force: true });
        await fsp.rm(imgDir, { recursive: true, force: true });
        res.json({ deleted: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to delete files.';
        res.status(500).json({ error: message });
      }
    }
  );

  // ---------------------------------------------------------------------------
  // 2c. STEP 4: TEACHER-ONLY AI CURRICULUM INTELLIGENCE, TTS & PUBLISHED MEDIA
  // ---------------------------------------------------------------------------
  app.post('/api/ai/curriculum/analyze-structure', requireAuthorizedTeacher, handleAnalyzeStructure);
  app.post('/api/ai/curriculum/generate-lesson-content', requireAuthorizedTeacher, handleGenerateLessonContent);
  app.post('/api/ai/curriculum/generate-games', requireAuthorizedTeacher, handleGenerateGames);
  app.post('/api/ai/curriculum/analyze-lba', requireAuthorizedTeacher, handleAnalyzeLba);
  app.post('/api/ai/curriculum/generate-unit-test', requireAuthorizedTeacher, handleGenerateUnitTest);
  app.post(
    '/api/ai/curriculum/generate-scene-illustration',
    requireAuthorizedTeacher,
    handleGenerateSceneIllustration
  );
  app.post(
    '/api/ai/curriculum/generate-session-activity',
    requireAuthorizedTeacher,
    handleGenerateSessionActivity
  );

  // Send parent homework SMS alerts when Twilio credentials are configured on the server
  app.post(
    '/api/homework/send-parent-messages',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = (req.body || {}) as {
          message?: string;
          recipients?: Array<{ studentId?: string; studentName?: string; phone?: string }>;
        };
        const message = String(body.message || '').trim().slice(0, 1200);
        const recipients = Array.isArray(body.recipients) ? body.recipients.slice(0, 150) : [];

        if (!message) {
          res.status(400).json({ error: 'Message text is required.' });
          return;
        }

        const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
        const token = (process.env.TWILIO_AUTH_TOKEN || '').trim();
        const fromNumber = (process.env.TWILIO_FROM_NUMBER || '').trim();

        if (!sid || !token || !fromNumber) {
          res.status(200).json({
            providerConfigured: false,
            sentCount: 0,
            failedCount: 0,
            results: [],
            note: 'SMS gateway is not configured on the server. Use the direct WhatsApp buttons below to message each parent.',
          });
          return;
        }

        const normalizeE164 = (raw: string): string | null => {
          const digits = raw.replace(/\D/g, '');
          if (digits.length === 10) return `+91${digits}`;
          if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
          if (digits.length >= 10 && digits.length <= 15) return `+${digits}`;
          return null;
        };

        const authHeader = `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`;
        const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`;

        const results: Array<{ studentId: string; phone: string; sent: boolean; error?: string }> = [];
        let sentCount = 0;
        let failedCount = 0;

        for (const r of recipients) {
          const studentId = String(r.studentId || '').slice(0, 128);
          const toPhone = normalizeE164(String(r.phone || ''));
          if (!toPhone) {
            failedCount += 1;
            results.push({ studentId, phone: String(r.phone || ''), sent: false, error: 'Invalid mobile number' });
            continue;
          }
          try {
            const form = new URLSearchParams({ To: toPhone, From: fromNumber, Body: message });
            const twResp = await fetch(endpoint, {
              method: 'POST',
              headers: {
                Authorization: authHeader,
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: form.toString(),
            });
            if (twResp.ok) {
              sentCount += 1;
              results.push({ studentId, phone: toPhone, sent: true });
            } else {
              const errText = await twResp.text().catch(() => '');
              failedCount += 1;
              results.push({
                studentId,
                phone: toPhone,
                sent: false,
                error: errText.slice(0, 160) || `HTTP ${twResp.status}`,
              });
            }
          } catch (err) {
            failedCount += 1;
            results.push({
              studentId,
              phone: toPhone,
              sent: false,
              error: err instanceof Error ? err.message.slice(0, 140) : 'Network error',
            });
          }
        }

        res.status(200).json({
          providerConfigured: true,
          sentCount,
          failedCount,
          results,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to process parent messages.',
        });
      }
    }
  );

  app.get('/api/tts/status', handleTtsStatus);
  app.post('/api/tts/speak', handleTtsSpeak);
  app.post('/api/public/transcribe-audio', handleTranscribeAudio);

  app.post(
    '/api/storage/publish-page-snapshot',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = (req.body || {}) as {
          lessonId?: string;
          pageNumber?: number;
          dataUrl?: string;
        };
        const lessonId = String(body.lessonId || '').trim();
        const pageNumber = Math.max(1, Math.min(2000, Math.round(Number(body.pageNumber) || 1)));
        const dataUrl = String(body.dataUrl || '').trim();

        if (!isSafeId(lessonId)) {
          res.status(400).json({ error: 'Invalid lessonId.' });
          return;
        }
        const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
        if (!m) {
          res.status(400).json({ error: 'Snapshot must be a valid JPEG, PNG, or WEBP data URL.' });
          return;
        }
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length === 0 || buf.length > 6 * 1024 * 1024) {
          res.status(400).json({ error: 'Snapshot image exceeds 6 MB limit.' });
          return;
        }
        const detected = detectImageFormatFromMagicBytes(buf);
        if (!detected) {
          res.status(400).json({ error: 'Invalid image binary signature.' });
          return;
        }
        const ext = detected === 'png' ? 'png' : detected === 'webp' ? 'webp' : 'jpg';
        const fileName = `pdf_page_${pageNumber}_${Date.now().toString(36).slice(-4)}.${ext}`;
        const pubDir = resolveConfinedVaultPath('published-media', lessonId);
        await fsp.mkdir(pubDir, { recursive: true });
        await fsp.writeFile(resolveConfinedVaultPath('published-media', lessonId, fileName), buf);
        res.json({
          publicUrl: `/api/public/media/${encodeURIComponent(lessonId)}/${encodeURIComponent(fileName)}`,
          fileName,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to save page snapshot.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/storage/publish-lesson-media',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const body = req.body as {
          lessonId?: string;
          images?: Array<{ sourceDocumentId?: string; storagePath?: string }>;
        };
        const lessonId = String(body.lessonId || '').trim();
        if (!isSafeId(lessonId)) {
          res.status(400).json({ error: 'Invalid lessonId.' });
          return;
        }
        const items = Array.isArray(body.images) ? body.images.slice(0, 60) : [];
        const publishedUrls: Record<string, string> = {};
        const pubDir = resolveConfinedVaultPath('published-media', lessonId);
        await fsp.mkdir(pubDir, { recursive: true });

        for (const item of items) {
          const storagePath = String(item.storagePath || '').trim();
          const m = /^extracted-images\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9._-]+)$/.exec(storagePath);
          if (!m) continue;
          const [, docId, fileName] = m;
          if (!isSafeId(docId) || !isSafeFileName(fileName)) continue;

          const srcPath = resolveConfinedVaultPath('image', docId, fileName);
          if (!fs.existsSync(srcPath)) continue;

          const outName = `${docId}_${fileName}`.slice(0, 120);
          if (!isSafeFileName(outName)) continue;
          const destPath = resolveConfinedVaultPath('published-media', lessonId, outName);
          await fsp.copyFile(srcPath, destPath);
          publishedUrls[storagePath] = `/api/public/media/${encodeURIComponent(lessonId)}/${encodeURIComponent(outName)}`;
        }

        res.json({ publishedUrls });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to publish lesson media.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.get('/api/public/media/:lessonId/:fileName', async (req: Request, res: Response) => {
    try {
      if (!isSameOriginMediaRequest(req)) {
        res.status(403).json({ error: 'Cross-site access to protected lesson media is blocked.' });
        return;
      }
      const lessonId = String(req.params.lessonId || '');
      const fileName = String(req.params.fileName || '');
      if (!isSafeId(lessonId) || !isSafeFileName(fileName)) {
        res.status(400).json({ error: 'Invalid media path.' });
        return;
      }
      const filePath = resolveConfinedVaultPath('published-media', lessonId, fileName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Published media not found.' });
        return;
      }
      const ext = path.extname(fileName).toLowerCase();
      const contentType =
        ext === '.svg'
          ? 'image/svg+xml; charset=utf-8'
          : ext === '.jpg' || ext === '.jpeg'
            ? 'image/jpeg'
            : ext === '.webp'
              ? 'image/webp'
              : 'image/png';
      res.setHeader('Content-Type', contentType);
      if (ext === '.svg') {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'none'; style-src 'unsafe-inline'; sandbox"
        );
      }
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(filePath);
    } catch {
      res.status(500).json({ error: 'Unable to load media.' });
    }
  });

  app.get('/api/public/extracted-images/:documentId', async (req: Request, res: Response) => {
    try {
      if (!isSameOriginMediaRequest(req)) {
        res.status(403).json({ error: 'Cross-site access to protected lesson images is blocked.' });
        return;
      }
      const documentId = String(req.params.documentId || '');
      if (!isSafeId(documentId)) {
        res.status(400).json({ error: 'Invalid document ID.' });
        return;
      }

      const startPageParam = Number(req.query.startPage);
      const endPageParam = Number(req.query.endPage);
      const hasStart = Number.isFinite(startPageParam) && startPageParam > 0;
      const hasEnd = Number.isFinite(endPageParam) && endPageParam > 0;

      const docDir = resolveConfinedVaultPath('image', documentId);
      if (!fs.existsSync(docDir)) {
        res.json({ images: [] });
        return;
      }

      const entries = await fsp.readdir(docDir, { withFileTypes: true });
      const parsedImages: Array<{
        imageId: string;
        documentId: string;
        pageNumber: number;
        imgIndex: number;
        fileName: string;
        storagePath: string;
        publicUrl: string;
      }> = [];

      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const fileName = entry.name;
        if (!isSafeFileName(fileName)) continue;
        const ext = path.extname(fileName).toLowerCase();
        if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg' && ext !== '.webp') {
          continue;
        }

        const pImgMatch = /^p(\d+)_img(\d+)/i.exec(fileName);
        const pageFallback = /page[_-]?(\d+)/i.exec(fileName);
        const pageNumber = pImgMatch
          ? Number(pImgMatch[1])
          : pageFallback
            ? Number(pageFallback[1])
            : 0;
        const imgIndex = pImgMatch ? Number(pImgMatch[2]) : 0;

        if (hasStart && pageNumber > 0 && pageNumber < startPageParam) continue;
        if (hasEnd && pageNumber > 0 && pageNumber > endPageParam) continue;

        parsedImages.push({
          imageId: `img-${documentId}-p${pageNumber}-${imgIndex || fileName.replace(/[^a-zA-Z0-9]/g, '')}`,
          documentId,
          pageNumber,
          imgIndex,
          fileName,
          storagePath: `extracted-images/${documentId}/${fileName}`,
          publicUrl: `/api/public/extracted-image/${encodeURIComponent(documentId)}/${encodeURIComponent(fileName)}`,
        });
      }

      parsedImages.sort(
        (a, b) =>
          a.pageNumber - b.pageNumber ||
          a.imgIndex - b.imgIndex ||
          a.fileName.localeCompare(b.fileName)
      );

      res.setHeader('Cache-Control', 'private, max-age=300');
      res.json({
        images: parsedImages.map(({ imgIndex: _omit, ...rest }) => rest),
      });
    } catch {
      res.status(500).json({ error: 'Unable to list extracted textbook images.' });
    }
  });

  app.get('/api/public/extracted-image/:documentId/:fileName', async (req: Request, res: Response) => {
    try {
      if (!isSameOriginMediaRequest(req)) {
        res.status(403).json({ error: 'Cross-site access to protected lesson images is blocked.' });
        return;
      }
      const documentId = String(req.params.documentId || '');
      const fileName = String(req.params.fileName || '');
      if (!isSafeId(documentId) || !isSafeFileName(fileName)) {
        res.status(400).json({ error: 'Invalid extracted image path.' });
        return;
      }

      const ext = path.extname(fileName).toLowerCase();
      if (ext !== '.png' && ext !== '.jpg' && ext !== '.jpeg' && ext !== '.webp') {
        res.status(400).json({ error: 'Unsupported extracted image format.' });
        return;
      }

      const filePath = resolveConfinedVaultPath('image', documentId, fileName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Extracted textbook image not found.' });
        return;
      }

      const contentType =
        ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.webp'
            ? 'image/webp'
            : 'image/png';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('Content-Disposition', 'inline');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.sendFile(filePath);
    } catch {
      res.status(500).json({ error: 'Unable to load extracted textbook image.' });
    }
  });

  // ---------------------------------------------------------------------------
  // 2B. DIRECT PUBLIC ASSETS SERVING (homepage uploads, PDFs, textbook pages, favicon)
  // ---------------------------------------------------------------------------
  const publicFaviconPath = path.resolve(ROOT_DIR, 'public', 'favicon.ico');
  const rootFaviconPath = path.resolve(ROOT_DIR, 'favicon.ico');
  app.get('/favicon.ico', (_req: Request, res: Response) => {
    const icoPath = fs.existsSync(publicFaviconPath)
      ? publicFaviconPath
      : fs.existsSync(rootFaviconPath)
        ? rootFaviconPath
        : '';
    if (!icoPath) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'image/x-icon');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(icoPath);
  });

  const publicAssetsDir = path.resolve(ROOT_DIR, 'public', 'assets');
  if (fs.existsSync(publicAssetsDir)) {
    app.use(
      '/assets',
      express.static(publicAssetsDir, {
        acceptRanges: true,
        etag: true,
        maxAge: '1h',
      })
    );
  }

  const publicRobotsPath = path.resolve(ROOT_DIR, 'public', 'robots.txt');
  app.get('/robots.txt', (_req: Request, res: Response) => {
    if (!fs.existsSync(publicRobotsPath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(publicRobotsPath);
  });

  const publicSitemapPath = path.resolve(ROOT_DIR, 'public', 'sitemap.xml');
  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    if (!fs.existsSync(publicSitemapPath)) {
      res.status(404).end();
      return;
    }
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(publicSitemapPath);
  });

  // ---------------------------------------------------------------------------
  // 3. VITE MIDDLEWARE (DEV) OR STATIC DIST SERVING (PROD)
  // ---------------------------------------------------------------------------
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    process.env.RENDER === 'true' ||
    Boolean(process.env.RENDER_EXTERNAL_URL);

  if (!isProduction) {
    const disableHmr =
      process.env.DISABLE_HMR === 'true' ||
      Boolean(process.env.APP_URL || process.env.K_SERVICE);
    const viteReady = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: !disableHmr,
          ws: disableHmr ? false : undefined,
          watch: disableHmr ? null : {},
        },
        appType: 'spa',
      })
    );
    viteReady.catch((err) => {
      console.error('Failed to initialize Vite dev middleware:', err);
    });
    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(503).send('App build is not ready yet. Please ensure "npm run build" completed.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SMART LEARN AI server listening on http://0.0.0.0:${PORT} (prod=${isProduction})`);
  });
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

startServer().catch((err) => {
  console.error('Failed to start SMART LEARN AI server:', err);
  process.exit(1);
});
