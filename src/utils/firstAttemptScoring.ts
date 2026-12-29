import type { StudentLearningProgressRecord } from '../types/step4';

export const STAGE_FIRST_ATTEMPTS_KEY = 'stage_first_attempts_meta';
export const LEGACY_STAGE_FIRST_ATTEMPTS_KEY = '__stage_first_attempts__';

export function isReservedStageMetaKey(key: string): boolean {
  return (
    key === STAGE_FIRST_ATTEMPTS_KEY ||
    key === LEGACY_STAGE_FIRST_ATTEMPTS_KEY ||
    (key.startsWith('__') && key.endsWith('__'))
  );
}

export interface FirstAttemptScoreBreakdown {
  hasAttempts: boolean;
  firstAttemptPercent: number;
  earnedMarks: number;
  totalMarks: number;
  scenesPercent: number | null;
  vocabPercent: number | null;
  grammarPercent: number | null;
  exercisesPercent: number | null;
  gamesPercent: number | null;
  lbaPercent: number | null;
  questionBankPercent: number | null;
}

export function getOfficialGameScorePercent(play: {
  firstAttemptScorePercent?: number;
  bestScorePercent: number;
}): number {
  return typeof play.firstAttemptScorePercent === 'number'
    ? play.firstAttemptScorePercent
    : play.bestScorePercent;
}

export function getOfficialSceneScorePercent(attempt: {
  firstAttemptScorePercent?: number;
  scorePercent: number;
}): number {
  return typeof attempt.firstAttemptScorePercent === 'number'
    ? attempt.firstAttemptScorePercent
    : attempt.scorePercent;
}

export function getVocabFirstAttempts(
  progress?: Pick<StudentLearningProgressRecord, 'sceneAttempts'> | null
): Record<string, boolean> {
  return {
    ...(progress?.sceneAttempts?.[LEGACY_STAGE_FIRST_ATTEMPTS_KEY]?.vocabFirstAttempts || {}),
    ...(progress?.sceneAttempts?.[STAGE_FIRST_ATTEMPTS_KEY]?.vocabFirstAttempts || {}),
  };
}

export function getGrammarFirstAttempts(
  progress?: Pick<StudentLearningProgressRecord, 'sceneAttempts'> | null
): Record<string, boolean> {
  return {
    ...(progress?.sceneAttempts?.[LEGACY_STAGE_FIRST_ATTEMPTS_KEY]?.grammarFirstAttempts || {}),
    ...(progress?.sceneAttempts?.[STAGE_FIRST_ATTEMPTS_KEY]?.grammarFirstAttempts || {}),
  };
}

/**
 * Computes the student's honest Total Percentage strictly from their FIRST attempt
 * at every question, exercise, game, Question Bank item, and LBA question.
 * Later retries unlock progress and help the student learn from hints/answers,
 * without inflating their official percentage.
 */
export function computeFirstAttemptScoreSummary(
  progress?: Pick<
    StudentLearningProgressRecord,
    | 'sceneAttempts'
    | 'exerciseAnswers'
    | 'gamePlays'
    | 'questionBankAttempts'
    | 'lbaAttempts'
  > | null
): FirstAttemptScoreBreakdown {
  if (!progress) {
    return {
      hasAttempts: false,
      firstAttemptPercent: 0,
      earnedMarks: 0,
      totalMarks: 0,
      scenesPercent: null,
      vocabPercent: null,
      grammarPercent: null,
      exercisesPercent: null,
      gamesPercent: null,
      lbaPercent: null,
      questionBankPercent: null,
    };
  }

  let totalEarned = 0;
  let totalPossible = 0;

  // 1. Scene checks (only real scene entries, skip internal metadata entry)
  let sceneEarned = 0;
  let sceneTotal = 0;
  for (const [key, sa] of Object.entries(progress.sceneAttempts || {})) {
    if (isReservedStageMetaKey(key) || key.startsWith('__') || !sa || typeof sa !== 'object') continue;
    if (sa.firstAttemptResults && Object.keys(sa.firstAttemptResults).length > 0) {
      const vals = Object.values(sa.firstAttemptResults);
      sceneTotal += vals.length;
      sceneEarned += vals.filter(Boolean).length;
    } else if ((sa.totalQuestions || 0) > 0) {
      const pct = getOfficialSceneScorePercent(sa);
      sceneTotal += sa.totalQuestions;
      sceneEarned += Math.round((pct / 100) * sa.totalQuestions);
    }
  }
  totalEarned += sceneEarned;
  totalPossible += sceneTotal;

  // 2. Vocabulary quick checks
  const vocabMap = getVocabFirstAttempts(progress);
  const vocabVals = Object.values(vocabMap);
  const vocabEarned = vocabVals.filter(Boolean).length;
  const vocabTotal = vocabVals.length;
  totalEarned += vocabEarned;
  totalPossible += vocabTotal;

  // 3. Grammar quick checks
  const grammarMap = getGrammarFirstAttempts(progress);
  const grammarVals = Object.values(grammarMap);
  const grammarEarned = grammarVals.filter(Boolean).length;
  const grammarTotal = grammarVals.length;
  totalEarned += grammarEarned;
  totalPossible += grammarTotal;

  // 4. Practice & Textbook Exercises (objective items only; open/pending_review excluded from penalty)
  let exEarned = 0;
  let exTotal = 0;
  for (const ex of Object.values(progress.exerciseAnswers || {})) {
    if (!ex) continue;
    if (typeof ex.firstAttemptCorrect === 'boolean') {
      exTotal += 1;
      exEarned += ex.firstAttemptCorrect ? 1 : 0;
    } else if (ex.status === 'correct' || ex.status === 'incorrect') {
      exTotal += 1;
      exEarned += ex.status === 'correct' ? 1 : 0;
    }
  }
  totalEarned += exEarned;
  totalPossible += exTotal;

  // 5. Interactive Games (each completed game weighted at 5 marks using 1st-attempt score)
  let gameEarned = 0;
  let gameTotal = 0;
  for (const play of Object.values(progress.gamePlays || {})) {
    if (!play || !play.completed) continue;
    const pct = getOfficialGameScorePercent(play);
    gameTotal += 5;
    gameEarned += (pct / 100) * 5;
  }
  totalEarned += gameEarned;
  totalPossible += gameTotal;

  // 6. Question Bank (objective questions with firstAttemptCorrect boolean or auto status)
  let qbEarned = 0;
  let qbTotal = 0;
  for (const qb of Object.values(progress.questionBankAttempts || {})) {
    if (!qb || qb.status === 'draft') continue;
    if (typeof qb.firstAttemptCorrect === 'boolean') {
      qbTotal += 1;
      qbEarned += qb.firstAttemptCorrect ? 1 : 0;
    } else if (qb.status === 'submitted_correct' || qb.status === 'submitted_needs_revision') {
      qbTotal += 1;
      qbEarned += qb.status === 'submitted_correct' ? 1 : 0;
    }
  }
  totalEarned += qbEarned;
  totalPossible += qbTotal;

  // 7. LBA Practice (objective questions)
  let lbaEarned = 0;
  let lbaTotal = 0;
  for (const lba of Object.values(progress.lbaAttempts || {})) {
    if (!lba) continue;
    if (typeof lba.firstAttemptCorrect === 'boolean') {
      lbaTotal += 1;
      lbaEarned += lba.firstAttemptCorrect ? 1 : 0;
    } else if (lba.status === 'correct' || lba.status === 'incorrect') {
      lbaTotal += 1;
      lbaEarned += lba.status === 'correct' ? 1 : 0;
    }
  }
  totalEarned += lbaEarned;
  totalPossible += lbaTotal;

  const pctOrNull = (earned: number, total: number): number | null =>
    total > 0 ? Math.round((earned / total) * 100) : null;

  return {
    hasAttempts: totalPossible > 0,
    firstAttemptPercent: totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0,
    earnedMarks: Math.round(totalEarned * 10) / 10,
    totalMarks: totalPossible,
    scenesPercent: pctOrNull(sceneEarned, sceneTotal),
    vocabPercent: pctOrNull(vocabEarned, vocabTotal),
    grammarPercent: pctOrNull(grammarEarned, grammarTotal),
    exercisesPercent: pctOrNull(exEarned, exTotal),
    gamesPercent: pctOrNull(gameEarned, gameTotal),
    lbaPercent: pctOrNull(lbaEarned, lbaTotal),
    questionBankPercent: pctOrNull(qbEarned, qbTotal),
  };
}
