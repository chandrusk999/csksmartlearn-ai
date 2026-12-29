import type { AcademicClass } from '../types/models';
import type { StudentIdentityProfile } from '../types/step4';

export type StudentClassAccessStatus =
  | 'active'
  | 'disabled_promoted'
  | 'locked_other'
  | 'graduated'
  | 'left_with_tc'
  | 'inactive'
  | 'requires_login';

/**
 * Normalizes a school display name into a safe Firestore ID slug (max 80 chars).
 */
export function schoolNameToId(schoolName: string): string {
  const cleaned = schoolName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  return cleaned || 'default-school';
}

/**
 * Extracts a canonical class slug/id comparison key (e.g. "class-1").
 */
export function normalizeClassKey(classIdOrSlug?: string): string {
  return (classIdOrSlug || '').trim().toLowerCase();
}

/**
 * Evaluates whether a student can open a given class right now.
 * - Unauthenticated/guest visitors must sign in with a teacher-issued Resume Code.
 * - Graduated (completed Class 8) and inactive students cannot open active lessons.
 * - Active students can ONLY open their currently assigned `student.classId`.
 * - Previously promoted classes in `disabledClassIds` are explicitly disabled.
 */
export function getStudentClassAccessStatus(
  student: StudentIdentityProfile | null,
  targetClassSlugOrId: string
): StudentClassAccessStatus {
  if (!student) return 'requires_login';
  if (student.status === 'graduated') return 'graduated';
  if (student.status === 'left_with_tc') return 'left_with_tc';
  if (student.status === 'inactive') return 'inactive';

  const target = normalizeClassKey(targetClassSlugOrId);
  const current = normalizeClassKey(student.classId);
  const disabled = (student.disabledClassIds || []).map(normalizeClassKey);

  if (target && current && target === current) {
    return 'active';
  }
  if (target && disabled.includes(target)) {
    return 'disabled_promoted';
  }
  return 'locked_other';
}

export function canStudentAccessClass(
  student: StudentIdentityProfile | null,
  targetClassSlugOrId: string
): boolean {
  return getStudentClassAccessStatus(student, targetClassSlugOrId) === 'active';
}

/**
 * Resolves the next grade class for year-end promotion.
 * Returns `'graduated'` when promoting beyond Class 8.
 */
export function getNextPromotionTarget(
  currentClassId: string,
  classes: AcademicClass[]
): { type: 'class'; classObj: AcademicClass } | { type: 'graduated' } {
  const sorted = [...classes].sort((a, b) => a.gradeNumber - b.gradeNumber);
  const currentKey = normalizeClassKey(currentClassId);
  const currentIndex = sorted.findIndex(
    (c) => normalizeClassKey(c.id) === currentKey || normalizeClassKey(c.slug) === currentKey
  );

  if (currentIndex >= 0 && currentIndex + 1 < sorted.length) {
    return { type: 'class', classObj: sorted[currentIndex + 1] };
  }

  // Fallback by parsing grade number from "class-N"
  const match = /class-(\d+)/i.exec(currentClassId);
  if (match) {
    const grade = Number(match[1]);
    if (grade >= 1 && grade < 8) {
      const nextGrade = grade + 1;
      const found = sorted.find((c) => c.gradeNumber === nextGrade);
      if (found) return { type: 'class', classObj: found };
      return {
        type: 'class',
        classObj: {
          id: `class-${nextGrade}`,
          gradeNumber: nextGrade,
          slug: `class-${nextGrade}`,
          nameEn: `Class ${nextGrade}`,
          nameKn: `ತರಗತಿ ${nextGrade}`,
          isActive: true,
          sortOrder: nextGrade,
          createdBy: 'system',
        },
      };
    }
  }

  return { type: 'graduated' };
}

/**
 * Suggests the next academic year string (e.g. "2026-2027" -> "2027-2028").
 */
export function suggestNextAcademicYear(current?: string): string {
  const raw = (current || '').trim();
  const m = /(\d{4})\s*[-–]\s*(\d{2,4})/.exec(raw);
  if (m) {
    const start = Number(m[1]) + 1;
    const endRaw = Number(m[2]);
    const end = endRaw < 100 ? start + 1 : endRaw + 1;
    return `${start}-${end}`;
  }
  const nowYear = new Date().getFullYear();
  return `${nowYear}-${nowYear + 1}`;
}

export function getStudentStatusLabel(status?: StudentIdentityProfile['status']): string {
  if (status === 'graduated') return 'Graduated (Class 8 Completed)';
  if (status === 'left_with_tc') return 'Left with TC';
  if (status === 'inactive') return 'Inactive / Paused';
  return 'Active';
}

export function getAdmissionStatusLabel(student?: Pick<StudentIdentityProfile, 'status' | 'admissionStatus' | 'promotionHistory'> | null): string {
  if (!student) return '';
  if (student.status === 'left_with_tc' || student.admissionStatus === 'left_with_tc') {
    return 'Left with TC';
  }
  if (student.status === 'graduated') {
    return 'Completed Class 8';
  }
  if (student.admissionStatus === 'continuous' || (student.promotionHistory?.length || 0) > 0) {
    return 'Admission Continuous';
  }
  return 'Enrolled';
}
