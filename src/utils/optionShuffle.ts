import type { LessonLearningPackage } from '../types/step4';

const BOOLEAN_OPTION_PAIRS = new Set([
  'false|true',
  'no|yes',
  'ತಪ್ಪು|ಸರಿ',
  'ಇಲ್ಲ|ಹೌದು',
]);

function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash || 0x9e3779b9;
}

function nextUint32(state: { value: number }): number {
  let x = state.value >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.value = x >>> 0 || 0x9e3779b9;
  return state.value;
}

export function isFixedBooleanOptionList(options: string[]): boolean {
  if (options.length !== 2) return false;
  const sig = options
    .map((o) => String(o || '').trim().toLowerCase())
    .sort()
    .join('|');
  return BOOLEAN_OPTION_PAIRS.has(sig);
}

/**
 * Deterministically shuffles MCQ options using FNV-1a + Xorshift32 Fisher-Yates
 * so Option 1 is no longer biased as the correct answer while True/False pairs stay intact.
 */
export function shuffleMcqOptions(
  options: string[] | undefined,
  correctAnswer: string | undefined,
  seedKey: string
): string[] | undefined {
  if (!Array.isArray(options) || options.length <= 1) {
    return options;
  }
  const clean = options.map((opt) => String(opt));
  if (isFixedBooleanOptionList(clean)) {
    return clean;
  }

  const arr = [...clean];
  const prng = {
    value: fnv1a32(`${seedKey}::${String(correctAnswer || '')}::${arr.join('|')}`),
  };

  for (let i = arr.length - 1; i > 0; i--) {
    const j = nextUint32(prng) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }

  return arr;
}

/**
 * Deterministically shuffles right-column items for matching exercises.
 */
export function shuffleStringList(items: string[], seedKey: string): string[] {
  if (!Array.isArray(items) || items.length <= 1) return [...(items || [])];
  const arr = [...items];
  const prng = { value: fnv1a32(`${seedKey}::${arr.join('|')}`) };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = nextUint32(prng) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  // Avoid leaving the exact identity order when length >= 3
  if (arr.length >= 3 && arr.every((val, idx) => val === items[idx])) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

/**
 * Applies deterministic MCQ option shuffling across every interactive stage of a LessonLearningPackage.
 */
export function shufflePackageOptions(pkg: LessonLearningPackage): LessonLearningPackage {
  return {
    ...pkg,
    scenes: (pkg.scenes || []).map((sc) => ({
      ...sc,
      questions: (sc.questions || []).map((q) => ({
        ...q,
        options: q.options
          ? shuffleMcqOptions(q.options, q.correctAnswer, `scene-${sc.id}-${q.id}`)
          : q.options,
      })),
    })),
    vocabulary: (pkg.vocabulary || []).map((v) => ({
      ...v,
      practiceQuestion: {
        ...v.practiceQuestion,
        options:
          shuffleMcqOptions(
            v.practiceQuestion.options,
            v.practiceQuestion.correctAnswer,
            `vocab-${v.id}`
          ) || v.practiceQuestion.options,
      },
    })),
    grammarTopics: (pkg.grammarTopics || []).map((g) => ({
      ...g,
      practiceQuestions: (g.practiceQuestions || []).map((pq) => ({
        ...pq,
        options:
          shuffleMcqOptions(pq.options, pq.correctAnswer, `gram-${g.id}-${pq.id}`) ||
          pq.options,
      })),
    })),
    textbookExercises: (pkg.textbookExercises || []).map((ex) => ({
      ...ex,
      options: ex.options
        ? shuffleMcqOptions(ex.options, ex.correctAnswer, `ex-${ex.id}`)
        : ex.options,
    })),
    interactiveGames: (pkg.interactiveGames || []).map((g) => ({
      ...g,
      quizQuestions: g.quizQuestions
        ? g.quizQuestions.map((qq, idx) => ({
            ...qq,
            options:
              shuffleMcqOptions(qq.options, qq.correctAnswer, `game-${g.id}-q${idx}`) ||
              qq.options,
          }))
        : g.quizQuestions,
    })),
    lbaItems: (pkg.lbaItems || []).map((item) => ({
      ...item,
      options: item.options
        ? shuffleMcqOptions(item.options, item.verifiedAnswer, `lba-${item.id}`)
        : item.options,
    })),
    unitTest: pkg.unitTest
      ? {
          ...pkg.unitTest,
          questions: (pkg.unitTest.questions || []).map((q) => ({
            ...q,
            options: q.options
              ? shuffleMcqOptions(q.options, q.correctAnswer, `ut-${q.id}`)
              : q.options,
          })),
        }
      : pkg.unitTest,
  };
}
