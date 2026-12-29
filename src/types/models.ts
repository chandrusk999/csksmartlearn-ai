import type { Timestamp } from 'firebase/firestore';

export type LanguageMode = 'en' | 'kn' | 'kn-en';

export type UserRole = 'super_admin' | 'teacher' | 'student';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export type PublishStatus = 'draft' | 'published' | 'archived';

export type AcademicYearStatus = 'active' | 'archived' | 'upcoming';

export type ContentOrigin = 'manual' | 'ai_generated';

export type ReviewStatus = 'approved' | 'pending_review' | 'needs_revision';

export type TextbookMedium = 'English' | 'Kannada' | 'Bilingual';

export type TeacherScopeRole = 'school_admin' | 'staff_teacher';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  teacherRole?: TeacherScopeRole;
  assignedClassIds?: string[];
  assignedSubjectKeys?: string[];
  assignedClassSubjectPairs?: string[];
  teacherCode?: string;
  teacherKeyId?: string;
  status: AccountStatus;
  schoolId?: string;
  schoolName?: string;
  schoolAddress?: string;
  udiseCode?: string;
  preferredLanguage: LanguageMode;
  approvedBy?: string;
  inviteId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AuthorizedTeacher {
  id: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'teacher';
  teacherRole?: TeacherScopeRole;
  assignedClassIds?: string[];
  assignedSubjectKeys?: string[];
  assignedClassSubjectPairs?: string[];
  teacherCode?: string;
  status: 'active' | 'suspended';
  schoolId?: string;
  schoolName?: string;
  schoolAddress?: string;
  udiseCode?: string;
  approvedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SchoolTeacherProfile {
  id: string;
  teacherKeyId: string;
  teacherCode: string;
  displayName: string;
  email?: string;
  whatsappNumber?: string;
  schoolId: string;
  schoolName: string;
  schoolAddress?: string;
  udiseCode?: string;
  assignedClassIds: string[];
  assignedSubjectKeys: string[];
  assignedClassSubjectPairs?: string[];
  status: 'active' | 'suspended';
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface School {
  id: string;
  name: string;
  code: string;
  udiseCode?: string;
  address?: string;
  district?: string;
  board?: string;
  defaultLanguage: LanguageMode;
  adminEmail?: string;
  adminName?: string;
  planYears?: 1 | 2 | 5;
  subscriptionStart?: string; // YYYY-MM-DD
  subscriptionEnd?: string;   // YYYY-MM-DD
  subscriptionEndAt?: Timestamp;
  subscriptionStatus?: 'active' | 'disabled' | 'revoked';
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SchoolStatusRecord {
  id: string;
  name: string;
  address?: string;
  udiseCode?: string;
  status: 'active' | 'disabled' | 'revoked';
  planYears?: 1 | 2 | 5;
  subscriptionStart?: string; // YYYY-MM-DD
  subscriptionEnd?: string;   // YYYY-MM-DD
  subscriptionEndAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademicYear {
  id: string;
  name: string;
  normalizedName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  status: AcademicYearStatus;
  isActive: boolean;
  schoolId?: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AcademicClass {
  id: string;
  gradeNumber: number;
  slug: string;
  nameEn: string;
  nameKn: string;
  descriptionEn?: string;
  descriptionKn?: string;
  schoolId?: string;
  status?: 'active' | 'inactive';
  isActive: boolean;
  sortOrder: number;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Subject {
  id: string;
  code: string;
  slug?: string;
  nameEn: string;
  nameKn: string;
  descriptionEn?: string;
  descriptionKn?: string;
  iconKey?: string;
  colorKey?: string;
  classId?: string; // legacy optional field
  schoolId?: string;
  status?: 'active' | 'inactive';
  isActive: boolean;
  sortOrder: number;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ClassSubject {
  id: string;
  classId: string;
  subjectId: string;
  academicYearId?: string;
  schoolId?: string;
  isActive: boolean;
  sortOrder: number;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Textbook {
  id: string;
  classId: string;
  subjectId: string;
  academicYearId?: string;
  schoolId?: string;
  titleEn: string;
  titleKn?: string;
  board?: string;
  medium?: TextbookMedium;
  publisher?: string;
  edition?: string;
  publicationYear?: number;
  totalPages?: number;
  description?: string;
  coverImageUrl?: string;
  sourceDocumentId?: string;
  storagePath?: string;
  status: 'draft' | 'published' | 'indexed' | 'archived';
  createdBy: string;
  updatedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type DocumentCategory =
  | 'TEXTBOOK'
  | 'LBA'
  | 'WORKBOOK'
  | 'TEACHER_GUIDE'
  | 'SUPPLEMENTARY'
  | 'OTHER';

export type LegacyDocType = 'textbook' | 'lba' | 'worksheet' | 'reference';

export type DocumentProcessingStatus =
  | 'UPLOADED'
  | 'VALIDATING'
  | 'EXTRACTING_TEXT'
  | 'EXTRACTING_IMAGES'
  | 'OCR_PENDING'
  | 'OCR_RUNNING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'PARTIALLY_COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type OcrStatus =
  | 'NOT_REQUIRED'
  | 'NOT_CONFIGURED'
  | 'OCR_PENDING'
  | 'OCR_RUNNING'
  | 'COMPLETED'
  | 'PARTIALLY_COMPLETED'
  | 'FAILED';

export type PdfContentType = 'SELECTABLE' | 'SCANNED' | 'MIXED' | 'UNKNOWN';

export type PageType = 'SELECTABLE_TEXT' | 'SCANNED_IMAGE' | 'MIXED' | 'EMPTY';

export type DetectedScript = 'english' | 'kannada' | 'bilingual' | 'none';

export type ImageSourceLabel =
  | 'ORIGINAL_TEXTBOOK_IMAGE'
  | 'AI_GENERATED_IMAGE'
  | 'TEACHER_UPLOADED_IMAGE';

export type StorageBackend = 'firebase_storage' | 'server_vault';

export type TextBlockType =
  | 'heading'
  | 'subheading'
  | 'paragraph'
  | 'numbered_list'
  | 'question'
  | 'table';

export interface ExtractedTextBlock {
  blockId: string;
  documentId: string;
  pageNumber: number;
  type: TextBlockType;
  text: string;
  order: number;
}

export interface DocumentRecord {
  id: string;
  title: string;
  docType: DocumentCategory | LegacyDocType;
  classId?: string;
  subjectId?: string;
  academicYearId?: string;
  medium?: TextbookMedium;
  board?: string;
  publisher?: string;
  edition?: string;
  totalPages: number;
  extractedPagesCount: number;
  scannedPagesCount: number;
  extractedImagesCount: number;
  originalFileName: string;
  mimeType?: string;
  fileSizeBytes?: number;
  storagePath: string;
  storageBackend: StorageBackend;
  processingStatus: DocumentProcessingStatus;
  status: 'uploaded' | 'processing' | 'ready' | 'archived' | 'failed';
  pdfContentType?: PdfContentType;
  ocrStatus?: OcrStatus;
  associatedTextbookId?: string;
  associatedLbaDocumentId?: string;
  assessmentType?: string;
  lbaLanguage?: string;
  latestJobId?: string;
  failedPages?: number[];
  lastError?: string;
  uploadedByName?: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DocumentPage {
  id: string;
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
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ExtractedImage {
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
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DocumentProcessingJob {
  id: string;
  documentId: string;
  status: DocumentProcessingStatus;
  totalPages: number;
  batchSize: number;
  lastProcessedPage: number;
  processedPages: number;
  failedPages: number[];
  extractedImagesCount: number;
  scannedPagesCount: number;
  ocrServiceStatus: 'NOT_CONFIGURED' | 'CONFIGURED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  attemptNumber: number;
  errorLog?: string[];
  summaryMessage?: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DocumentRelation {
  id: string;
  relationType:
    | 'TEXTBOOK_DOCUMENT'
    | 'LBA_TEXTBOOK'
    | 'LBA_CLASS_SUBJECT'
    | 'SUPPLEMENTARY_TEXTBOOK';
  documentId: string;
  textbookId?: string;
  relatedDocumentId?: string;
  classId?: string;
  subjectId?: string;
  academicYearId?: string;
  notes?: string;
  createdBy: string;
  updatedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface DocumentReviewLog {
  id: string;
  documentId: string;
  action:
    | 'METADATA_UPDATED'
    | 'EXTRACTION_VERIFIED'
    | 'RETRY_TRIGGERED'
    | 'OCR_TRIGGERED'
    | 'IMAGE_LINKED'
    | 'RELATION_UPDATED'
    | 'PROCESSING_CANCELLED';
  summary: string;
  actorUid: string;
  actorName: string;
  createdAt?: Timestamp;
}

export interface ExternalOcrServiceStatus {
  configured: boolean;
  status: 'CONFIGURED' | 'NOT_CONFIGURED';
  engine: string;
  supportedLanguages: string[];
  endpointHost?: string;
  message: string;
}

export interface Unit {
  id: string;
  classId: string;
  subjectId: string;
  textbookId: string;
  academicYearId?: string;
  schoolId?: string;
  unitNumber: number;
  slug: string;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  summaryEn?: string;
  summaryKn?: string;
  startPage?: number;
  endPage?: number;
  coverImageUrl?: string;
  displayOrder: number;
  status: PublishStatus;
  sourceDocumentId?: string;
  origin: ContentOrigin;
  reviewStatus: ReviewStatus;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Lesson {
  id: string;
  classId: string;
  subjectId: string;
  textbookId?: string;
  unitId: string;
  academicYearId?: string;
  schoolId?: string;
  slug: string;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  summaryEn?: string;
  summaryKn?: string;
  startPage?: number;
  endPage?: number;
  lessonSequence: number;
  learningObjectives?: string[];
  originalImages?: string[];
  contentRef?: string;
  languageMode: LanguageMode;
  status: 'active' | PublishStatus;
  publicationStatus: PublishStatus;
  origin?: ContentOrigin;
  reviewStatus?: ReviewStatus;
  createdBy: string;
  updatedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Activity {
  id: string;
  classId: string;
  subjectId: string;
  lessonId?: string;
  titleEn: string;
  titleKn?: string;
  activityType: 'interactive' | 'game' | 'worksheet' | 'exploration';
  status: PublishStatus;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Assessment {
  id: string;
  classId: string;
  subjectId: string;
  lessonId?: string;
  titleEn: string;
  titleKn?: string;
  assessmentType: 'lba' | 'quiz' | 'practice' | 'unit_test';
  maxScore: number;
  status: PublishStatus;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudentProfile {
  id: string;
  userId?: string;
  displayName: string;
  classId: string;
  schoolId?: string;
  rollNumber?: string;
  preferredLanguage: LanguageMode;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface StudentProgress {
  id: string;
  studentProfileId: string;
  userId?: string;
  classId: string;
  subjectId: string;
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SystemSettings {
  id: string;
  platformName: string;
  defaultLanguage: LanguageMode;
  allowPublicTeacherRegistration: boolean;
  academicYear: string;
  maintenanceMode: boolean;
  updatedBy: string;
  updatedAt?: Timestamp;
}

export interface DashboardStats {
  totalAcademicYears: number;
  totalClasses: number;
  totalSubjects: number;
  totalTextbooks: number;
  totalUnits: number;
  totalLessons: number;
  publishedLessons: number;
  draftLessons: number;
  totalStudents: number;
  totalDocuments: number;
  totalActivities: number;
  totalAssessments: number;
}
