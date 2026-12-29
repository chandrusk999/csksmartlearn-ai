import type { AcademicClass, Subject, UserProfile } from '../types/models';

export interface ScopeSubjectOption {
  key: string;
  labelEn: string;
  labelKn: string;
  aliases: string[];
}

export const DEFAULT_SCOPE_CLASSES: Array<{ id: string; grade: number; labelEn: string; labelKn: string }> = [
  { id: 'class-1', grade: 1, labelEn: 'Class 1', labelKn: 'ತರಗತಿ 1' },
  { id: 'class-2', grade: 2, labelEn: 'Class 2', labelKn: 'ತರಗತಿ 2' },
  { id: 'class-3', grade: 3, labelEn: 'Class 3', labelKn: 'ತರಗತಿ 3' },
  { id: 'class-4', grade: 4, labelEn: 'Class 4', labelKn: 'ತರಗತಿ 4' },
  { id: 'class-5', grade: 5, labelEn: 'Class 5', labelKn: 'ತರಗತಿ 5' },
  { id: 'class-6', grade: 6, labelEn: 'Class 6', labelKn: 'ತರಗತಿ 6' },
  { id: 'class-7', grade: 7, labelEn: 'Class 7', labelKn: 'ತರಗತಿ 7' },
  { id: 'class-8', grade: 8, labelEn: 'Class 8', labelKn: 'ತರಗತಿ 8' },
];

export const DEFAULT_SCOPE_SUBJECTS: ScopeSubjectOption[] = [
  {
    key: 'kannada',
    labelEn: 'Kannada',
    labelKn: 'ಕನ್ನಡ',
    aliases: ['kannada', 'kan', 'kn', 'ಕನ್ನಡ', 'first language', 'second language kannada'],
  },
  {
    key: 'english',
    labelEn: 'English',
    labelKn: 'ಇಂಗ್ಲಿಷ್',
    aliases: ['english', 'eng', 'en', 'ಇಂಗ್ಲಿಷ್'],
  },
  {
    key: 'hindi',
    labelEn: 'Hindi',
    labelKn: 'ಹಿಂದಿ',
    aliases: ['hindi', 'hin', 'hi', 'ಹಿಂದಿ'],
  },
  {
    key: 'maths',
    labelEn: 'Mathematics',
    labelKn: 'ಗಣಿತ',
    aliases: ['math', 'maths', 'mathematics', 'mat', 'ganita', 'ಗಣಿತ'],
  },
  {
    key: 'evs',
    labelEn: 'EVS',
    labelKn: 'ಪರಿಸರ ಅಧ್ಯಯನ',
    aliases: ['evs', 'environmental', 'parisara', 'ಪರಿಸರ'],
  },
  {
    key: 'science',
    labelEn: 'Science',
    labelKn: 'ವಿಜ್ಞಾನ',
    aliases: ['science', 'sci', 'vijnana', 'ವಿಜ್ಞಾನ'],
  },
  {
    key: 'social-science',
    labelEn: 'Social Science',
    labelKn: 'ಸಮಾಜ ವಿಜ್ಞಾನ',
    aliases: ['social', 'social science', 'soc', 'sst', 'samaja', 'ಸಮಾಜ'],
  },
  {
    key: 'value-education',
    labelEn: 'Value Education',
    labelKn: 'ಮೌಲ್ಯ ಶಿಕ್ಷಣ',
    aliases: ['value education', 'value-education', 'value', 'values', 'moral', 'ved', 'moullya', 'ಮೌಲ್ಯ', 'ಮೌಲ್ಯ ಶಿಕ್ಷಣ'],
  },
  {
    key: 'computer',
    labelEn: 'Computer / IT',
    labelKn: 'ಕಂಪ್ಯೂಟರ್',
    aliases: ['computer', 'ict', 'it', 'coding', 'ಕಂಪ್ಯೂಟರ್'],
  },
];

export function isStaffTeacherProfile(profile?: UserProfile | null): boolean {
  if (!profile) return false;
  if (profile.role === 'super_admin') return false;
  return profile.role === 'teacher' && profile.teacherRole === 'staff_teacher';
}

export function isSchoolAdminProfile(profile?: UserProfile | null): boolean {
  if (!profile) return false;
  if (profile.role === 'super_admin') return true;
  return profile.role === 'teacher' && profile.teacherRole !== 'staff_teacher';
}

export function normalizeClassKey(raw?: string | null): string {
  const s = (raw || '').trim().toLowerCase();
  if (!s) return '';
  const m = /(?:class|grade|std)?[-_\s]*([1-8])\b/.exec(s);
  if (m) return `class-${m[1]}`;
  return s.replace(/[^a-z0-9-]+/g, '-');
}

export function normalizeSubjectKey(raw?: string | null): string {
  const s = (raw || '').trim().toLowerCase();
  if (!s) return '';
  for (const opt of DEFAULT_SCOPE_SUBJECTS) {
    if (s === opt.key) return opt.key;
    if (opt.aliases.some((alias) => s === alias || s.includes(alias))) {
      return opt.key;
    }
  }
  return s.replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
}

export function getSubjectDisplayLabel(key: string, isKn = false): string {
  const norm = key.trim().toLowerCase();
  const match = DEFAULT_SCOPE_SUBJECTS.find((o) => o.key === norm);
  if (match) return isKn ? match.labelKn : match.labelEn;
  return key
    .split('-')
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : p))
    .join(' ');
}

export function getClassDisplayLabel(classId: string, isKn = false): string {
  const norm = normalizeClassKey(classId);
  const m = /^class-([1-8])$/.exec(norm);
  if (m) return isKn ? `ತರಗತಿ ${m[1]}` : `Class ${m[1]}`;
  return classId;
}

export function buildClassSubjectPairsFromMap(
  map: Record<string, string[]>
): string[] {
  const set = new Set<string>();
  for (const [clsRaw, subList] of Object.entries(map)) {
    const cls = normalizeClassKey(clsRaw);
    if (!cls) continue;
    for (const subRaw of subList) {
      const sub = normalizeSubjectKey(subRaw);
      if (sub) set.add(`${cls}:${sub}`);
    }
  }
  return Array.from(set).sort().slice(0, 80);
}

export function parseClassSubjectPairsToMap(
  pairs?: string[],
  fallbackClassIds?: string[],
  fallbackSubjectKeys?: string[]
): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  if (pairs && pairs.length > 0) {
    for (const entry of pairs) {
      const idx = entry.indexOf(':');
      if (idx <= 0) continue;
      const cls = normalizeClassKey(entry.slice(0, idx));
      const sub = normalizeSubjectKey(entry.slice(idx + 1));
      if (!cls || !sub) continue;
      if (!map[cls]) map[cls] = [];
      if (!map[cls].includes(sub)) map[cls].push(sub);
    }
    return map;
  }
  // Backward compatibility for teachers registered before per-class mapping
  const classes = (fallbackClassIds ?? []).map((c) => normalizeClassKey(c)).filter(Boolean);
  const subjects = (fallbackSubjectKeys ?? []).map((s) => normalizeSubjectKey(s)).filter(Boolean);
  for (const cls of classes) {
    map[cls] = [...subjects];
  }
  return map;
}

export function formatClassSubjectSummary(
  pairs?: string[],
  fallbackClassIds?: string[],
  fallbackSubjectKeys?: string[],
  isKn = false
): Array<{ classId: string; classLabel: string; subjects: string[]; subjectLabels: string[] }> {
  const map = parseClassSubjectPairsToMap(pairs, fallbackClassIds, fallbackSubjectKeys);
  return Object.keys(map)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((cls) => ({
      classId: cls,
      classLabel: getClassDisplayLabel(cls, isKn),
      subjects: map[cls],
      subjectLabels: map[cls].map((s) => getSubjectDisplayLabel(s, isKn)),
    }));
}

function resolveClassCandidateKeys(classRef?: string | AcademicClass | null): string[] {
  if (!classRef) return [];
  if (typeof classRef === 'string') {
    const raw = classRef.trim().toLowerCase();
    const norm = normalizeClassKey(classRef);
    return Array.from(new Set([raw, norm].filter(Boolean)));
  }
  return Array.from(
    new Set(
      [
        classRef.id,
        classRef.slug,
        classRef.nameEn,
        classRef.gradeNumber ? `class-${classRef.gradeNumber}` : '',
      ]
        .flatMap((c) => (c ? [c.trim().toLowerCase(), normalizeClassKey(c)] : []))
        .filter(Boolean)
    )
  );
}

function resolveSubjectCandidateKeys(subjectRef?: string | Subject | null): string[] {
  if (!subjectRef) return [];
  if (typeof subjectRef === 'string') {
    const raw = subjectRef.trim().toLowerCase();
    const norm = normalizeSubjectKey(subjectRef);
    return Array.from(new Set([raw, norm].filter(Boolean)));
  }
  return Array.from(
    new Set(
      [subjectRef.id, subjectRef.code, subjectRef.slug, subjectRef.nameEn, subjectRef.nameKn]
        .flatMap((s) => (s ? [s.trim().toLowerCase(), normalizeSubjectKey(s)] : []))
        .filter(Boolean)
    )
  );
}

export function isClassAllowedForTeacher(
  profile: UserProfile | null | undefined,
  classRef: string | AcademicClass | undefined | null
): boolean {
  if (!profile) return false;
  if (!isStaffTeacherProfile(profile)) return true;
  const assigned = profile.assignedClassIds ?? [];
  const pairs = profile.assignedClassSubjectPairs ?? [];
  if (assigned.length === 0 && pairs.length === 0) return false;

  const assignedSet = new Set<string>();
  for (const id of assigned) {
    assignedSet.add(id.trim().toLowerCase());
    const n = normalizeClassKey(id);
    if (n) assignedSet.add(n);
  }
  for (const entry of pairs) {
    const idx = entry.indexOf(':');
    if (idx > 0) {
      const cls = normalizeClassKey(entry.slice(0, idx));
      if (cls) assignedSet.add(cls);
    }
  }

  return resolveClassCandidateKeys(classRef).some((c) => assignedSet.has(c));
}

export function isSubjectAllowedForTeacher(
  profile: UserProfile | null | undefined,
  subjectRef: string | Subject | undefined | null,
  classRef?: string | AcademicClass | null
): boolean {
  if (!profile) return false;
  if (!isStaffTeacherProfile(profile)) return true;

  const subjectKeys = resolveSubjectCandidateKeys(subjectRef);
  if (subjectKeys.length === 0) return false;

  const pairs = profile.assignedClassSubjectPairs ?? [];
  if (pairs.length > 0 && classRef) {
    const classKeys = resolveClassCandidateKeys(classRef);
    const map = parseClassSubjectPairsToMap(pairs);
    for (const ck of classKeys) {
      const allowedForClass = map[ck] || map[normalizeClassKey(ck)];
      if (allowedForClass && allowedForClass.length > 0) {
        const allowedSet = new Set(allowedForClass.map((k) => normalizeSubjectKey(k)));
        return subjectKeys.some((sk) => allowedSet.has(sk) || allowedSet.has(normalizeSubjectKey(sk)));
      }
    }
    return false;
  }

  const assigned = profile.assignedSubjectKeys ?? [];
  if (assigned.length === 0 && pairs.length === 0) return false;

  const assignedSet = new Set<string>();
  for (const k of assigned) {
    assignedSet.add(k.trim().toLowerCase());
    const n = normalizeSubjectKey(k);
    if (n) assignedSet.add(n);
  }
  for (const entry of pairs) {
    const idx = entry.indexOf(':');
    if (idx > 0) {
      const sub = normalizeSubjectKey(entry.slice(idx + 1));
      if (sub) assignedSet.add(sub);
    }
  }
  return subjectKeys.some((sk) => assignedSet.has(sk));
}

export function filterClassesForTeacher(
  profile: UserProfile | null | undefined,
  classes: AcademicClass[]
): AcademicClass[] {
  if (!isStaffTeacherProfile(profile)) return classes;
  return classes.filter((cls) => isClassAllowedForTeacher(profile, cls));
}

export function filterSubjectsForTeacher(
  profile: UserProfile | null | undefined,
  subjects: Subject[],
  classRef?: string | AcademicClass | null
): Subject[] {
  if (!isStaffTeacherProfile(profile)) return subjects;
  return subjects.filter((sub) => isSubjectAllowedForTeacher(profile, sub, classRef));
}
