import {
  buildCuratedClass1EnglishPackage,
  isClass1EnglishContext,
} from '../data/class1EnglishCurated';
import {
  buildCuratedClass1KannadaPackage,
  isClass1KannadaContext,
} from '../data/class1KannadaCurated';
import type { AcademicClass, Lesson, Subject } from '../types/models';
import type { LessonLearningPackage } from '../types/step4';

export interface ResolvedLessonSession {
  sessionNumber: number;
  sessionId: string;
  title: string;
  titleKn?: string;
  sourcePage?: number;
  contentSummary: string;
}

export function resolveLessonSessionsForStudio(params: {
  cls?: AcademicClass;
  subject?: Subject;
  lesson: Lesson;
  existingPkg?: LessonLearningPackage;
}): ResolvedLessonSession[] {
  const { cls, subject, lesson, existingPkg } = params;

  // 1. Prefer curated 5E session plan for Class 1 English / Kannada (exact period breakdown!)
  const classToken =
    cls?.gradeNumber === 1 ? 'class-1' : cls?.slug || cls?.nameEn || lesson.classId;
  const subjectToken =
    subject?.nameEn || subject?.slug || subject?.code || lesson.subjectId;

  const isC1Eng = isClass1EnglishContext(classToken, subjectToken);
  const isC1Kan = isClass1KannadaContext(classToken, subjectToken);

  if (isC1Eng || isC1Kan) {
    const curated = isC1Kan
      ? buildCuratedClass1KannadaPackage({
          lesson: {
            id: lesson.id,
            classId: lesson.classId,
            subjectId: lesson.subjectId,
            textbookId: lesson.textbookId || 'class-1-kannada',
            unitId: lesson.unitId || 'unit-1',
            title: lesson.title,
            titleEn: lesson.titleEn || lesson.title,
            titleKn: lesson.titleKn || lesson.title,
            lessonSequence: lesson.lessonSequence || 1,
            startPage: lesson.startPage,
            endPage: lesson.endPage,
          },
          strictKeywordOnly: false,
        })
      : buildCuratedClass1EnglishPackage({
          lesson: {
            id: lesson.id,
            classId: lesson.classId,
            subjectId: lesson.subjectId,
            textbookId: lesson.textbookId || 'class-1-english',
            unitId: lesson.unitId || 'unit-1',
            title: lesson.title,
            titleEn: lesson.titleEn || lesson.title,
            titleKn: lesson.titleKn,
            lessonSequence: lesson.lessonSequence || 1,
            startPage: lesson.startPage,
            endPage: lesson.endPage,
          },
          strictKeywordOnly: false,
        });

    if (curated?.scenes?.length) {
      return curated.scenes.map((sc, idx) => ({
        sessionNumber: sc.sceneNumber || idx + 1,
        sessionId: sc.id || `session-${idx + 1}`,
        title: sc.title || `Session ${idx + 1}`,
        titleKn: sc.titleKn,
        sourcePage: sc.sourcePage,
        contentSummary: [
          sc.title,
          sc.introduction,
          sc.originalSourceText,
          sc.simpleExplanation,
          sc.kannadaSupport,
          sc.keyTerms?.length ? `Key Terms: ${sc.keyTerms.join(', ')}` : '',
        ]
          .filter(Boolean)
          .join('\n')
          .slice(0, 2600),
      }));
    }
  }

  // 2. Otherwise use existing AI/teacher package scenes
  if (existingPkg?.scenes?.length) {
    return existingPkg.scenes.map((sc, idx) => ({
      sessionNumber: sc.sceneNumber || idx + 1,
      sessionId: sc.id || `session-${idx + 1}`,
      title: sc.title || `Session ${idx + 1}`,
      titleKn: sc.titleKn,
      sourcePage: sc.sourcePage,
      contentSummary: [
        sc.title,
        sc.introduction,
        sc.originalSourceText,
        sc.simpleExplanation,
        sc.kannadaSupport,
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2600),
    }));
  }

  // 3. Clean 5E period fallback for manual lessons without scenes yet
  const titleBase = lesson.titleEn || lesson.title;
  const fallbackDesc = lesson.description || lesson.summaryEn || '';
  return [
    {
      sessionNumber: 1,
      sessionId: `${lesson.id}-s1`,
      title: `${titleBase} — Engage & Warm-Up`,
      titleKn: lesson.titleKn ? `${lesson.titleKn} — ಆರಂಭ` : undefined,
      sourcePage: lesson.startPage,
      contentSummary: `Period 1: Introduction and prior knowledge warm-up for ${titleBase}. ${fallbackDesc}`,
    },
    {
      sessionNumber: 2,
      sessionId: `${lesson.id}-s2`,
      title: `${titleBase} — Explore & Vocabulary`,
      titleKn: lesson.titleKn ? `${lesson.titleKn} — ಅನ್ವೇಷಣೆ & ಶಬ್ದಗಳು` : undefined,
      sourcePage: lesson.startPage,
      contentSummary: `Period 2: Key words, pictures, and observation activities for ${titleBase}. ${fallbackDesc}`,
    },
    {
      sessionNumber: 3,
      sessionId: `${lesson.id}-s3`,
      title: `${titleBase} — Explain & Reading`,
      titleKn: lesson.titleKn ? `${lesson.titleKn} — ವಿವರಣೆ & ಓದು` : undefined,
      sourcePage: lesson.startPage,
      contentSummary: `Period 3: Core concept explanation and reading for ${titleBase}. ${fallbackDesc}`,
    },
    {
      sessionNumber: 4,
      sessionId: `${lesson.id}-s4`,
      title: `${titleBase} — Elaborate & Practice`,
      titleKn: lesson.titleKn ? `${lesson.titleKn} — ವಿಸ್ತರಣೆ & ಅಭ್ಯಾಸ` : undefined,
      sourcePage: lesson.endPage || lesson.startPage,
      contentSummary: `Period 4: Hands-on practice and real-life application for ${titleBase}. ${fallbackDesc}`,
    },
    {
      sessionNumber: 5,
      sessionId: `${lesson.id}-s5`,
      title: `${titleBase} — Evaluate & Recap`,
      titleKn: lesson.titleKn ? `${lesson.titleKn} — ಮೌಲ್ಯಮಾಪನ` : undefined,
      sourcePage: lesson.endPage || lesson.startPage,
      contentSummary: `Period 5: Revision, oral checks, and unit assessment readiness for ${titleBase}. ${fallbackDesc}`,
    },
  ];
}
