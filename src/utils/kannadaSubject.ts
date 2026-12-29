import type { Subject } from '../types/models';

const KANNADA_SCRIPT_RE = /[\u0C80-\u0CFF]/;

/**
 * Returns true if the given subject object or slug represents the Kannada subject.
 */
export function isKannadaSubject(
  subjectOrSlug?:
    | Pick<Subject, 'id' | 'slug' | 'nameEn' | 'nameKn'>
    | string
    | null
): boolean {
  if (!subjectOrSlug) return false;
  if (typeof subjectOrSlug === 'string') {
    const low = subjectOrSlug.trim().toLowerCase();
    return low === 'kannada' || low.includes('kannada') || low.includes('ಕನ್ನಡ');
  }
  const combined = `${subjectOrSlug.id || ''} ${subjectOrSlug.slug || ''} ${subjectOrSlug.nameEn || ''} ${subjectOrSlug.nameKn || ''}`.toLowerCase();
  return combined.includes('kannada') || combined.includes('ಕನ್ನಡ');
}

export function hasKannadaScript(value?: string | null): boolean {
  return Boolean(value && KANNADA_SCRIPT_RE.test(value));
}

export function isMostlyKannadaText(value?: string | null): boolean {
  if (!value) return false;
  const knCount = (value.match(/[\u0C80-\u0CFF]/g) || []).length;
  if (knCount === 0) return false;
  const latinCount = (value.match(/[A-Za-z]/g) || []).length;
  return knCount >= latinCount;
}

function normalizeDisplayCompare(val?: string | null): string {
  return (val || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-–—।]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Returns true if secondary text is empty, identical to primary text, or repeats it.
 * Used to guarantee Kannada prompts/explanations/titles are never rendered twice verbatim.
 */
export function isSameDisplayText(
  primary?: string | null,
  secondary?: string | null
): boolean {
  const cleanSec = normalizeDisplayCompare(secondary);
  if (!cleanSec) return true;
  const cleanPri = normalizeDisplayCompare(primary);
  if (!cleanPri) return false;
  if (cleanPri === cleanSec) return true;
  if (
    hasKannadaScript(primary) &&
    hasKannadaScript(secondary) &&
    cleanPri.length >= 6 &&
    cleanSec.length >= 6 &&
    (cleanPri.includes(cleanSec) || cleanSec.includes(cleanPri))
  ) {
    return true;
  }
  return false;
}

export function isKannadaPackage(
  pkg?: {
    subjectId?: string | null;
    languageMode?: string | null;
    sourceDocumentId?: string | null;
    titleEn?: string | null;
    titleKn?: string | null;
  } | null,
  subjectSlug?: string | null
): boolean {
  if (isKannadaSubject(subjectSlug)) return true;
  if (!pkg) return false;
  if (pkg.languageMode === 'kn') return true;
  if (isKannadaSubject(pkg.subjectId)) return true;
  if ((pkg.sourceDocumentId || '').toLowerCase().includes('kan')) return true;
  if (
    isMostlyKannadaText(pkg.titleEn) &&
    (!pkg.titleKn || isSameDisplayText(pkg.titleEn, pkg.titleKn))
  ) {
    return true;
  }
  return false;
}

/**
 * Strips Latin-only suffixes or translates common structural prefixes (Unit, Lesson, Part, Class)
 * so Kannada subject screens display pure Kannada text without English mixing.
 */
export function toKannadaOnlyText(
  knText?: string | null,
  enFallback?: string | null,
  defaultKn = ''
): string {
  const cleanKn = (knText || '').trim();
  if (cleanKn && hasKannadaScript(cleanKn)) {
    return cleanKn;
  }

  const raw = (enFallback || cleanKn || '').trim();
  if (!raw) return defaultKn;

  // If mixed "English · ಕನ್ನಡ" or "English (ಕನ್ನಡ)", extract the Kannada part cleanly
  if (hasKannadaScript(raw)) {
    const parenMatch = raw.match(/\(([^)]*[\u0C80-\u0CFF][^)]*)\)/);
    if (parenMatch && parenMatch[1].trim().length >= 2) {
      // Check if the whole string is predominantly Kannada already
      const latinCount = (raw.match(/[A-Za-z]/g) || []).length;
      const knCount = (raw.match(/[\u0C80-\u0CFF]/g) || []).length;
      if (latinCount > knCount) {
        return parenMatch[1].trim();
      }
    }
    const parts = raw.split(/[·|/]/).map((p) => p.trim()).filter(Boolean);
    const knParts = parts.filter((p) => hasKannadaScript(p));
    if (knParts.length > 0 && knParts.length < parts.length) {
      return knParts.join(' · ');
    }
    return raw;
  }

  // Translate common structural labels if only English was stored
  const replaced = raw
    .replace(/\bClass\s*(\d+)/gi, '$1ನೇ ತರಗತಿ')
    .replace(/\bGrade\s*(\d+)/gi, '$1ನೇ ತರಗತಿ')
    .replace(/\bUnit\s*(\d+)/gi, 'ಘಟಕ $1')
    .replace(/\bChapter\s*(\d+)/gi, 'ಅಧ್ಯಾಯ $1')
    .replace(/\bLesson\s*(\d+)/gi, 'ಪಾಠ $1')
    .replace(/\bPart\s*[-–:]?\s*(\d+)/gi, 'ಭಾಗ $1')
    .replace(/\bKannada\b/gi, 'ಕನ್ನಡ')
    .replace(/\bTextbook\b/gi, 'ಪಠ್ಯಪುಸ್ತಕ')
    .replace(/\bPages?\b/gi, 'ಪುಟ')
    .trim();

  if (hasKannadaScript(replaced)) {
    return replaced;
  }

  return defaultKn || raw;
}

export function formatKannadaClassLabel(gradeNumber: number): string {
  return `${gradeNumber}ನೇ ತರಗತಿ`;
}

export const KN_SUBJECT_UI = {
  hubTitle: 'ವಿದ್ಯಾರ್ಥಿ ಕಲಿಕಾ ಕೇಂದ್ರ',
  allClasses: 'ಎಲ್ಲಾ ತರಗತಿಗಳು',
  subjectTitle: 'ಕನ್ನಡ',
  subjectSubtitle: 'ಘಟಕದ ಹೆಸರು ಮತ್ತು ಪಾಠವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ — ಕನ್ನಡದಲ್ಲಿಯೇ ಸ್ವಯಂ ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ.',
  textbookSingular: 'ಪಠ್ಯಪುಸ್ತಕ',
  textbookPlural: 'ಪಠ್ಯಪುಸ್ತಕಗಳು',
  allParts: (count: number) => `ಎಲ್ಲಾ ಭಾಗಗಳು (ಭಾಗ 1 ಮತ್ತು ಭಾಗ ${count})`,
  choosePart: 'ಪಠ್ಯಪುಸ್ತಕದ ಭಾಗವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ:',
  totalUnits: 'ಒಟ್ಟು ಘಟಕಗಳು',
  totalLessons: 'ಒಟ್ಟು ಪಾಠಗಳು',
  completedLessons: 'ಪೂರ್ಣಗೊಂಡ ಪಾಠಗಳು',
  unitLabel: (num: number) => `ಘಟಕ ${num}`,
  lessonLabel: (num: number) => `ಪಾಠ ${num}`,
  pagesRange: (start: number, end?: number) =>
    end && end !== start ? `ಪುಟಗಳು ${start}–${end}` : `ಪುಟ ${start}`,
  unitDetails: 'ಘಟಕದ ವಿವರ',
  backToSubject: 'ಕನ್ನಡ ವಿಷಯಕ್ಕೆ ಹಿಂತಿರುಗಿ',
  backToUnit: 'ಘಟಕಕ್ಕೆ ಹಿಂತಿರುಗಿ',
  startSelfLearning: 'ಸ್ವಯಂ ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ',
  continueLearning: 'ಕಲಿಕೆ ಮುಂದುವರಿಸಿ',
  openLesson: 'ಪಾಠ ತೆರೆಯಿರಿ',
  completed: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
  scenesCount: (n: number) => `${n} ದೃಶ್ಯಗಳು`,
  gamesCount: (n: number) => `${n} ಆಟಗಳು`,
  lbaCount: (n: number) => `${n} ಎಲ್.ಬಿ.ಎ ಚಟುವಟಿಕೆ`,
  guidedPath: 'ನಿಮ್ಮ ಸ್ವಯಂ ಕಲಿಕಾ ಹಾದಿ',
  stepsCompleted: (done: number, total: number) => `${total} ರಲ್ಲಿ ${done} ಹಂತಗಳು ಪೂರ್ಣ`,
  stageScenes: 'ಓದಿ ಮತ್ತು ಕಲಿಯಿರಿ',
  stageVocabulary: 'ಹೊಸ ಪದಗಳು',
  stageGrammar: 'ವ್ಯಾಕರಣ ಅಭ್ಯಾಸ',
  stageExercises: 'ಪಠ್ಯಪುಸ್ತಕ ಅಭ್ಯಾಸ',
  stageGames: 'ಕಲಿಕಾ ಆಟಗಳು',
  stageLba: 'ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ',
  stageUnitTest: 'ಘಟಕ ಪರೀಕ್ಷೆ (30 ಅಂಕ)',
  stageExtra: 'ಹೋಮ್‌ವರ್ಕ್',
  extraActivitiesHeading: 'ಇಂದಿನ ಹೋಮ್‌ವರ್ಕ್',
  noUnitsYet: 'ಈ ಪಠ್ಯಪುಸ್ತಕದ ಘಟಕಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
  noLessonsYet: 'ಈ ಘಟಕದ ಪಾಠಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
  lessonNotReadyTitle: 'ಸಂವಾದಾತ್ಮಕ ಪಾಠ ಸಿದ್ಧವಾಗುತ್ತಿದೆ',
  lessonNotReadyDesc: 'ಈ ಪಾಠದ ದೃಶ್ಯಗಳು, ಚಟುವಟಿಕೆಗಳು, ಆಟಗಳು ಮತ್ತು ಘಟಕ ಪರೀಕ್ಷೆಯನ್ನು ಶಿಕ್ಷಕರು ಸಿದ್ಧಪಡಿಸುತ್ತಿದ್ದಾರೆ.',
} as const;
