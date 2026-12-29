import type { LanguageMode } from '../types/models';
import { createLesson, createUnit } from './database';

/**
 * STEP 3 PDF INTEGRATION CONTRACT
 *
 * Clean, source-aware service interfaces prepared for Step 3 PDF processing.
 * All AI-imported units and lessons are persisted as drafts with
 * origin = 'ai_generated' and reviewStatus = 'pending_review' so teachers
 * always review extracted textbook structure before publishing to students.
 */

export interface PdfExtractedLesson {
  lessonSequence: number;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  startPage?: number;
  endPage?: number;
  learningObjectives?: string[];
  originalImages?: string[];
  contentRef?: string;
  languageMode?: LanguageMode;
}

export interface PdfExtractedUnit {
  unitNumber: number;
  title: string;
  titleEn: string;
  titleKn?: string;
  description?: string;
  startPage?: number;
  endPage?: number;
  coverImageUrl?: string;
  lessons?: PdfExtractedLesson[];
}

export interface PdfTextbookExtractionPayload {
  sourceDocumentId: string;
  classId: string;
  subjectId: string;
  textbookId: string;
  academicYearId?: string;
  extractedUnits: PdfExtractedUnit[];
}

export interface PdfImportSummary {
  importedUnitIds: string[];
  importedLessonIds: string[];
}

/**
 * Persists verified unit & lesson structures extracted from an uploaded PDF textbook.
 * Marks every created record as 'ai_generated', 'pending_review', and 'draft'.
 */
export async function importExtractedPdfStructure(
  payload: PdfTextbookExtractionPayload,
  reviewerUid: string
): Promise<PdfImportSummary> {
  const importedUnitIds: string[] = [];
  const importedLessonIds: string[] = [];

  for (let i = 0; i < payload.extractedUnits.length; i += 1) {
    const u = payload.extractedUnits[i];
    const unitId = await createUnit({
      classId: payload.classId,
      subjectId: payload.subjectId,
      textbookId: payload.textbookId,
      academicYearId: payload.academicYearId,
      unitNumber: u.unitNumber,
      title: u.title,
      titleEn: u.titleEn || u.title,
      titleKn: u.titleKn,
      description: u.description,
      startPage: u.startPage,
      endPage: u.endPage,
      coverImageUrl: u.coverImageUrl,
      displayOrder: i + 1,
      status: 'draft',
      sourceDocumentId: payload.sourceDocumentId,
      origin: 'ai_generated',
      reviewStatus: 'pending_review',
      uid: reviewerUid,
    });
    importedUnitIds.push(unitId);

    if (u.lessons && u.lessons.length > 0) {
      for (let j = 0; j < u.lessons.length; j += 1) {
        const l = u.lessons[j];
        const lessonId = await createLesson({
          classId: payload.classId,
          subjectId: payload.subjectId,
          textbookId: payload.textbookId,
          unitId,
          academicYearId: payload.academicYearId,
          title: l.title,
          titleEn: l.titleEn || l.title,
          titleKn: l.titleKn,
          description: l.description,
          startPage: l.startPage,
          endPage: l.endPage,
          lessonSequence: l.lessonSequence || j + 1,
          learningObjectives: l.learningObjectives,
          originalImages: l.originalImages,
          contentRef: l.contentRef,
          languageMode: l.languageMode ?? 'en',
          publicationStatus: 'draft',
          origin: 'ai_generated',
          reviewStatus: 'pending_review',
          uid: reviewerUid,
        });
        importedLessonIds.push(lessonId);
      }
    }
  }

  return { importedUnitIds, importedLessonIds };
}
