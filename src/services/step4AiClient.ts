import { auth } from '../firebase/config';
import type {
  GrammarTopic,
  IdentifiedUnitPlan,
  InteractiveGameConfig,
  LbaQuestionItem,
  LessonScene,
  SubjectPedagogyProfile,
  TextbookExerciseItem,
  UnitTestConfig,
  VocabularyItem,
} from '../types/step4';

async function getTeacherToken(forceRefresh = false): Promise<string> {
  const user = auth?.currentUser;
  if (!user) {
    throw new Error('Teacher authentication required. Please sign in to Teacher Studio.');
  }
  return user.getIdToken(forceRefresh);
}

function formatApiErrorText(raw: string, status: number): string {
  const trimmed = (raw || '').trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string; code?: number }; message?: string };
      if (parsed.error?.code === 503 || parsed.error?.message?.toLowerCase().includes('high demand')) {
        return 'The AI model is temporarily busy due to high demand. Please wait a few seconds and try again.';
      }
      if (parsed.error?.message) return parsed.error.message;
      if (parsed.message) return parsed.message;
    } catch {
      // fall through
    }
  }
  if (status === 503) {
    return trimmed || 'The AI service is temporarily experiencing high demand. Please wait a few seconds and tap Retry.';
  }
  return trimmed || `Request failed (${status}).`;
}

async function postAuthedJson<T>(
  url: string,
  body: unknown,
  opts?: { timeoutMs?: number; maxAttempts?: number }
): Promise<T> {
  const maxAttempts = opts?.maxAttempts ?? 3;
  const timeoutMs = opts?.timeoutMs ?? 90000;
  let lastErr: Error | null = null;
  let tokenRefreshed = false;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const token = await getTeacherToken(tokenRefreshed);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let resp: Response;
    try {
      resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === 'AbortError') {
        lastErr = new Error('Request timed out. Skipping slow step.');
        throw lastErr;
      }
      lastErr = err instanceof Error ? err : new Error('Network request failed.');
      throw lastErr;
    } finally {
      clearTimeout(timer);
    }

    if (resp.status === 401 && !tokenRefreshed && attempt + 1 < maxAttempts) {
      tokenRefreshed = true;
      continue;
    }

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const rawMsg = (data as { error?: string })?.error || '';
      const isTransient = resp.status === 503 || resp.status === 502 || resp.status === 504;
      if (isTransient && attempt < 1 && attempt + 1 < maxAttempts) {
        await new Promise((r) => setTimeout(r, 3000));
        continue;
      }
      lastErr = new Error(formatApiErrorText(rawMsg, resp.status));
      throw lastErr;
    }
    return data as T;
  }
  throw lastErr || new Error('Request failed.');
}

export interface PageDigestPayload {
  pageNumber: number;
  text: string;
  imageCount?: number;
  pageType?: string;
}

export interface ImageCatalogPayload {
  imageId: string;
  documentId: string;
  pageNumber: number;
  storagePath: string;
  caption?: string;
}

export async function analyzeCurriculumStructureApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  medium?: string;
  textbookTitle: string;
  textbookPages: PageDigestPayload[];
  lbaPages?: PageDigestPayload[];
  pedagogyOverride?: Partial<SubjectPedagogyProfile>;
}): Promise<{
  pedagogyProfile: SubjectPedagogyProfile;
  identifiedUnits: IdentifiedUnitPlan[];
  unreadablePages: number[];
  summaryMessage: string;
}> {
  return postAuthedJson('/api/ai/curriculum/analyze-structure', payload);
}

export async function generateLessonContentApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  medium?: string;
  lessonTitle: string;
  lessonTitleKn?: string;
  lessonFormat: string;
  pedagogyProfile: SubjectPedagogyProfile;
  textbookPages: PageDigestPayload[];
  availableImages: ImageCatalogPayload[];
}): Promise<{
  titleEn: string;
  titleKn?: string;
  scenes: LessonScene[];
  vocabulary: VocabularyItem[];
  grammarTopics: GrammarTopic[];
  textbookExercises: TextbookExerciseItem[];
  unreadablePages: number[];
}> {
  return postAuthedJson('/api/ai/curriculum/generate-lesson-content', payload);
}

export async function generateInteractiveGamesApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  lessonTitle: string;
  pedagogyProfile: SubjectPedagogyProfile;
  scenesSummary: string;
  vocabulary: Array<{ word: string; meaning: string; kannadaMeaning?: string }>;
  grammarTopics?: Array<{ topicName: string; simpleExplanation: string; sourceExamples?: string[] }>;
  textbookExercises?: Array<{
    sectionTitle: string;
    originalQuestion: string;
    interactionType: string;
    correctAnswer?: string;
  }>;
  lbaItems?: Array<{
    sectionTitle?: string;
    originalQuestionNumber: string;
    originalQuestionText: string;
    interactionType: string;
    verifiedAnswer?: string;
    options?: string[];
  }>;
  availableImages?: ImageCatalogPayload[];
  sourcePages: number[];
}): Promise<{ games: InteractiveGameConfig[] }> {
  return postAuthedJson('/api/ai/curriculum/generate-games', payload);
}

export async function analyzeLbaDocumentApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  lessonTitle?: string;
  lessonTitleKn?: string;
  unitTitle?: string;
  unitNumber?: number;
  lbaDocumentId: string;
  lbaPages: PageDigestPayload[];
  textbookPages?: PageDigestPayload[];
  availableLbaImages?: ImageCatalogPayload[];
}): Promise<{ lbaItems: LbaQuestionItem[]; unreadablePages: number[]; matchedLbaPages?: number[] }> {
  return postAuthedJson('/api/ai/curriculum/analyze-lba', payload);
}

export async function generateUnitTestApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  lessonTitle: string;
  pedagogyProfile: SubjectPedagogyProfile;
  lessonContentSummary: string;
  sourcePages: number[];
}): Promise<{ unitTest: UnitTestConfig }> {
  return postAuthedJson('/api/ai/curriculum/generate-unit-test', payload);
}

export async function publishLessonMediaApi(
  lessonId: string,
  images: Array<{ sourceDocumentId?: string; storagePath?: string }>
): Promise<{ publishedUrls: Record<string, string> }> {
  return postAuthedJson('/api/storage/publish-lesson-media', { lessonId, images });
}

export async function generateSceneIllustrationApi(payload: {
  lessonId: string;
  sceneNumber: number;
  lessonTitle: string;
  sceneTitle: string;
  subjectName: string;
  className: string;
  sourceText?: string;
  simpleExplanation?: string;
  captionHint?: string;
}): Promise<{
  publicUrl: string;
  fileName: string;
  caption: string;
  origin: 'ai_illustration';
}> {
  return postAuthedJson('/api/ai/curriculum/generate-scene-illustration', payload, {
    timeoutMs: 14000,
    maxAttempts: 1,
  });
}

export async function publishPageSnapshotApi(payload: {
  lessonId: string;
  pageNumber: number;
  dataUrl: string;
}): Promise<{ publicUrl: string; fileName: string }> {
  return postAuthedJson('/api/storage/publish-page-snapshot', payload);
}

export async function generateSessionActivityApi(payload: {
  className: string;
  gradeNumber: number;
  subjectName: string;
  lessonTitle: string;
  lessonTitleKn?: string;
  sessionNumber: number;
  sessionTitle?: string;
  sessionContent?: string;
  fiveEStage: string;
  activityType: string;
  difficulty: string;
  languageMode: string;
  customPrompt?: string;
  itemCount?: number;
}): Promise<{
  title: string;
  titleKn?: string;
  instructions?: string;
  instructionsKn?: string;
  estimatedMinutes: number;
  teacherNote?: string;
  items: Array<{
    id: string;
    itemType:
      | 'mcq'
      | 'true_false'
      | 'fill_blank'
      | 'short_answer'
      | 'oral'
      | 'matching'
      | 'drawing'
      | 'flashcard'
      | 'task';
    prompt: string;
    promptKn?: string;
    options?: string[];
    correctAnswer?: string;
    hint?: string;
  }>;
}> {
  return postAuthedJson('/api/ai/curriculum/generate-session-activity', payload, {
    timeoutMs: 32000,
    maxAttempts: 2,
  });
}

export async function sendHomeworkParentMessagesApi(payload: {
  message: string;
  recipients: Array<{ studentId: string; studentName: string; phone: string }>;
}): Promise<{
  providerConfigured: boolean;
  sentCount: number;
  failedCount: number;
  results: Array<{ studentId: string; phone: string; sent: boolean; error?: string }>;
  note?: string;
}> {
  return postAuthedJson('/api/homework/send-parent-messages', payload, {
    timeoutMs: 45000,
    maxAttempts: 1,
  });
}


