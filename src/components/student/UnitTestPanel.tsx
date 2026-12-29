import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Grid2x2,
  Lock,
  Play,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  getStudentUnitTestAttempt,
  submitStudentUnitTestAttempt,
} from '../../services/step4Database';
import type {
  LessonLearningPackage,
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
  UnitTestResponseItem,
} from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { ConfettiBurst, ExplorerProgressBar, KannadaSupportBox } from './ExplorerPrimitives';
import { OfficialUnitTestPaperView } from './OfficialUnitTestPaperView';
import { QuestionListenButton } from './QuestionListenButton';
import { TieredUnitTestStudio } from './TieredUnitTestStudio';
import { TwoLittleHandsUnitTest20Panel } from './TwoLittleHandsUnitTest20Panel';
import {
  GREETINGS_UT20_PAPERS,
  GRT_UT20_LESSON_META,
} from '../../data/greetingsUnitTest20Data';
import {
  PICTURE_TIME_UT20_PAPERS,
  PT_UT20_LESSON_META,
} from '../../data/pictureTimeUnitTest20Data';
import {
  CAP_SELLER_UT20_PAPERS,
  CAP_UT20_LESSON_META,
} from '../../data/capSellerUnitTest20Data';
import {
  A_FARM_UT20_PAPERS,
  FARM_UT20_LESSON_META,
} from '../../data/aFarmUnitTest20Data';
import {
  FUN_WITH_PICTURES_UT20_PAPERS,
  FWP_UT20_LESSON_META,
} from '../../data/funWithPicturesUnitTest20Data';
import {
  FOOD_WE_EAT_UT20_PAPERS,
  FWE_UT20_LESSON_META,
} from '../../data/foodWeEatUnitTest20Data';
import {
  FOUR_SEASONS_UT20_PAPERS,
  TFS_UT20_LESSON_META,
} from '../../data/fourSeasonsUnitTest20Data';
import {
  ANANDIS_RAINBOW_UT20_PAPERS,
  AR_UT20_LESSON_META,
} from '../../data/anandisRainbowUnitTest20Data';
import { buildUniversalUnitTest20Papers } from '../../utils/universalLesson5EBuilder';
import { VoiceTypingButton } from './VoiceTypingButton';
import {
  isKannadaPackage,
  isMostlyKannadaText,
  isSameDisplayText,
} from '../../utils/kannadaSubject';
import { shuffleMcqOptions, shuffleStringList } from '../../utils/optionShuffle';
import { resolveBalancedOfficialUnitTest } from '../../utils/officialUnitTestBuilder';

interface UnitTestPanelProps {
  pkg: LessonLearningPackage;
  student: StudentIdentityProfile | null;
  progress: Omit<StudentLearningProgressRecord, 'createdAt' | 'updatedAt'>;
  previewMode?: boolean;
  isKannada?: boolean;
  isTwoLittleHandsLesson?: boolean;
  isGreetingsLesson?: boolean;
  isPictureTimeLesson?: boolean;
  isCapSellerLesson?: boolean;
  isAFarmLesson?: boolean;
  isFunWithPicturesLesson?: boolean;
  isFoodWeEatLesson?: boolean;
  isFourSeasonsLesson?: boolean;
  isAnandisRainbowLesson?: boolean;
  useUniversalUnit20?: boolean;
  unitTitle?: string;
  schoolName?: string;
  onSubmitted: (attemptId: string) => Promise<void>;
}

const EXAM_DURATION_SECONDS = 45 * 60;

function normalize(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()]/g, '')
    .replace(/\s+/g, ' ');
}

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getPerformanceLevel(
  marks: number,
  knMode = false
): {
  label: string;
  badgeCls: string;
  feedback: string;
} {
  if (marks >= 27) {
    return {
      label: knMode ? 'ಅತ್ಯುತ್ತಮ!' : 'Excellent!',
      badgeCls: 'bg-[#E3F6E7] text-[#14532D]',
      feedback: knMode
        ? 'ಅದ್ಭುತ ಸಾಧನೆ! ಪಾಠ, ಪದಗಳು ಮತ್ತು ಅಭ್ಯಾಸಗಳನ್ನು ನೀವು ಚೆನ್ನಾಗಿ ಕಲಿತಿದ್ದೀರಿ.'
        : 'Outstanding work! You understood the lesson, key words, and exercises very well.',
    };
  }
  if (marks >= 24) {
    return {
      label: knMode ? 'ಬಹಳ ಚೆನ್ನಾಗಿದೆ!' : 'Very Good!',
      badgeCls: 'bg-[#E3F6E7] text-[#14532D]',
      feedback: knMode
        ? 'ಬಹಳ ಒಳ್ಳೆಯದು! ನೀವು ಪಾಠವನ್ನು ಚೆನ್ನಾಗಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೀರಿ.'
        : 'Very good! You know this lesson well. A quick revision will make it perfect.',
    };
  }
  if (marks >= 18) {
    return {
      label: knMode ? 'ಚೆನ್ನಾಗಿದೆ!' : 'Good!',
      badgeCls: 'bg-[#E4F3FF] text-[#0B3C7D]',
      feedback: knMode
        ? 'ಉತ್ತಮ ಪ್ರಯತ್ನ! ತಪ್ಪಾದ ಭಾಗಗಳನ್ನು ಮತ್ತೊಮ್ಮೆ ಓದಿ ಮತ್ತು ಆಟಗಳನ್ನು ಆಡಿ.'
        : 'Good effort! Revise the sections where you lost marks and try the games again.',
    };
  }
  if (marks >= 12) {
    return {
      label: knMode ? 'ಅಭ್ಯಾಸ ಮುಂದುವರಿಸಿ!' : 'Keep Practising!',
      badgeCls: 'bg-[#FFF3CF] text-[#8A5A00]',
      feedback: knMode
        ? 'ಚೆನ್ನಾಗಿ ಅಭ್ಯಾಸ ಮಾಡಿ! ಪ್ರತಿ ದೃಶ್ಯ ಮತ್ತು ಅಭ್ಯಾಸವನ್ನು ಮತ್ತೊಮ್ಮೆ ನೋಡಿ.'
        : 'Keep practising! Re-read each scene and work through the practice exercises.',
    };
  }
  return {
    label: knMode ? 'ಮತ್ತಷ್ಟು ಕಲಿಕೆ ಅಗತ್ಯವಿದೆ!' : 'More Learning Required!',
    badgeCls: 'bg-[#FDE4DC] text-[#7A2410]',
    feedback: knMode
      ? 'ದೃಶ್ಯಗಳು ಮತ್ತು ಅಭ್ಯಾಸಗಳಿಂದ ಮತ್ತೆ ಹಂತ-ಹಂತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ.'
      : 'Start again with the lesson scenes and practice exercises step by step.',
  };
}

export function UnitTestPanel({
  pkg,
  student,
  progress,
  previewMode = false,
  isKannada = false,
  isTwoLittleHandsLesson = false,
  isGreetingsLesson = false,
  isPictureTimeLesson = false,
  isCapSellerLesson = false,
  isAFarmLesson = false,
  isFunWithPicturesLesson = false,
  isFoodWeEatLesson = false,
  isFourSeasonsLesson = false,
  isAnandisRainbowLesson = false,
  useUniversalUnit20 = false,
  unitTitle,
  schoolName = '',
  onSubmitted,
}: UnitTestPanelProps) {
  const isUniversalActive =
    useUniversalUnit20 &&
    !isTwoLittleHandsLesson &&
    !isGreetingsLesson &&
    !isPictureTimeLesson &&
    !isCapSellerLesson &&
    !isAFarmLesson &&
    !isFunWithPicturesLesson &&
    !isFoodWeEatLesson &&
    !isFourSeasonsLesson &&
    !isAnandisRainbowLesson;
  const hasUnit20 =
    isTwoLittleHandsLesson ||
    isGreetingsLesson ||
    isPictureTimeLesson ||
    isCapSellerLesson ||
    isAFarmLesson ||
    isFunWithPicturesLesson ||
    isFoodWeEatLesson ||
    isFourSeasonsLesson ||
    isAnandisRainbowLesson ||
    isUniversalActive;
  const universalUt20 = useMemo(
    () => (isUniversalActive ? buildUniversalUnitTest20Papers(pkg, unitTitle) : null),
    [isUniversalActive, pkg, unitTitle]
  );
  const { language } = useLanguage();
  const knMode =
    isKannada ||
    isKannadaPackage(pkg) ||
    isMostlyKannadaText(pkg.unitTest.title);
  const showKannada = !knMode && language !== 'en';

  const [existingAttempt, setExistingAttempt] =
    useState<StudentUnitTestAttemptRecord | null>(null);
  const [loadingAttempt, setLoadingAttempt] = useState(false);
  const [retakeMode, setRetakeMode] = useState(false);

  // Canva-style Exam Phase: intro -> taking -> review
  const [examPhase, setExamPhase] = useState<'intro' | 'taking' | 'review'>('intro');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showAnswerKey, setShowAnswerKey] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [unitTab, setUnitTab] = useState<'tiered' | 'official' | 'unit20'>(
    hasUnit20 ? 'unit20' : 'tiered'
  );
  const [officialSubView, setOfficialSubView] = useState<'paper' | 'exam'>('paper');

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [matchAnswers, setMatchAnswers] = useState<Record<string, Record<string, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const autoSubmitTriggeredRef = useRef(false);

  const resolvedOfficial = useMemo(
    () => resolveBalancedOfficialUnitTest({ pkg, knMode }),
    [pkg, knMode]
  );
  const questions = resolvedOfficial.unitTest.questions;

  useEffect(() => {
    if (!progress.unitTestAttemptId) {
      setExistingAttempt(null);
      return;
    }
    setLoadingAttempt(true);
    void getStudentUnitTestAttempt(progress.unitTestAttemptId)
      .then((res) => setExistingAttempt(res))
      .finally(() => setLoadingAttempt(false));
  }, [progress.unitTestAttemptId]);

  const checklist = useMemo(
    () => [
      {
        label: knMode ? 'ಎಲ್ಲಾ ಪಾಠದ ದೃಶ್ಯಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ' : 'All Lesson Scenes Completed',
        done:
          pkg.scenes.length === 0 ||
          pkg.scenes.every((s) => progress.completedSceneIds.includes(s.id)),
      },
      ...(pkg.vocabulary.length > 0
        ? [
            {
              label: knMode ? 'ಹೊಸ ಪದಗಳ ವಲಯ' : 'Vocabulary / Key Terms',
              done: progress.vocabularyCompleted,
            },
          ]
        : []),
      ...(pkg.pedagogyProfile.pedagogyType === 'language' && pkg.grammarTopics.length > 0
        ? [
            {
              label: knMode ? 'ವ್ಯಾಕರಣ ಅಭ್ಯಾಸ' : 'Grammar Practice',
              done: progress.grammarCompleted,
            },
          ]
        : []),
      ...(pkg.textbookExercises.length > 0
        ? [
            {
              label: knMode ? 'ಪಠ್ಯಪುಸ್ತಕ ಚಟುವಟಿಕೆಗಳು' : 'Textbook Exercises',
              done: progress.exercisesCompleted,
            },
          ]
        : []),
      ...(pkg.interactiveGames.length > 0
        ? [
            {
              label: knMode ? 'ಕಲಿಕಾ ಆಟಗಳು' : 'Interactive Games',
              done: progress.gamesCompleted,
            },
          ]
        : []),
      ...(pkg.lbaItems.length > 0
        ? [
            {
              label: knMode ? 'ಎಲ್ಲಾ ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು' : 'All LBA Practice Questions Completed',
              done: progress.lbaCompleted,
            },
          ]
        : []),
    ],
    [pkg, progress, knMode]
  );

  const totalConfiguredMarks = useMemo(
    () => questions.reduce((s, q) => s + (Number(q.marks) || 0), 0),
    [questions]
  );

  const sectionsSummary = useMemo(() => {
    const map = new Map<string, { title: string; count: number; marks: number }>();
    for (const q of questions) {
      const cur = map.get(q.sectionTitle) || { title: q.sectionTitle, count: 0, marks: 0 };
      cur.count += 1;
      cur.marks += Number(q.marks) || 0;
      map.set(q.sectionTitle, cur);
    }
    return Array.from(map.values());
  }, [questions]);

  const isQuestionAnswered = (qId: string): boolean => {
    const q = questions.find((item) => item.id === qId);
    if (!q) return false;
    if (q.questionType === 'matching' && q.matchPairs?.length) {
      const picked = matchAnswers[q.id] || {};
      return q.matchPairs.some((p) => Boolean(picked[p.left]));
    }
    return Boolean((answers[q.id] || '').trim());
  };

  const answeredCount = useMemo(
    () => questions.filter((q) => isQuestionAnswered(q.id)).length,
    [questions, answers, matchAnswers]
  );

  const handleSubmitTest = async () => {
    setError('');
    setShowConfirmModal(false);
    if (totalConfiguredMarks !== 30) {
      setError(
        `This Unit Test is configured for ${totalConfiguredMarks} marks instead of 30. Ask your teacher to finalize it.`
      );
      return;
    }

    const responses: UnitTestResponseItem[] = questions.map((q) => {
      let studentAnswer = answers[q.id] || '';
      if (q.questionType === 'matching' && q.matchPairs?.length) {
        const picked = matchAnswers[q.id] || {};
        studentAnswer = q.matchPairs
          .map((p) => `${p.left} -> ${picked[p.left] || ''}`)
          .join(' | ');
      }

      if (q.isSubjective) {
        return {
          questionId: q.id,
          sectionTitle: q.sectionTitle,
          questionNumber: q.questionNumber,
          maxMarks: q.marks,
          isSubjective: true,
          studentAnswer: studentAnswer.trim(),
          awardedMarks: null,
          evaluationStatus: 'pending_teacher_review',
        };
      }

      let awarded = 0;
      if (q.questionType === 'matching' && q.matchPairs?.length) {
        const picked = matchAnswers[q.id] || {};
        const matchedCount = q.matchPairs.filter(
          (p) => normalize(picked[p.left] || '') === normalize(p.right)
        ).length;
        awarded = Math.round((matchedCount / q.matchPairs.length) * q.marks * 10) / 10;
      } else {
        const accepted = [q.correctAnswer || '', ...(q.acceptedAnswers || [])]
          .map(normalize)
          .filter(Boolean);
        if (accepted.includes(normalize(studentAnswer))) {
          awarded = q.marks;
        }
      }

      return {
        questionId: q.id,
        sectionTitle: q.sectionTitle,
        questionNumber: q.questionNumber,
        maxMarks: q.marks,
        isSubjective: false,
        studentAnswer: studentAnswer.trim(),
        awardedMarks: awarded,
        evaluationStatus: 'auto_scored',
      };
    });

    const pendingCount = responses.filter(
      (r) => r.evaluationStatus === 'pending_teacher_review'
    ).length;
    const objectiveAwarded =
      Math.round(
        responses
          .filter((r) => !r.isSubjective)
          .reduce((sum, r) => sum + (r.awardedMarks || 0), 0) * 10
      ) / 10;

    const sectionMarks: Record<string, { awarded: number; max: number }> = {};
    for (const r of responses) {
      if (!sectionMarks[r.sectionTitle]) {
        sectionMarks[r.sectionTitle] = { awarded: 0, max: 0 };
      }
      sectionMarks[r.sectionTitle].max += r.maxMarks;
      sectionMarks[r.sectionTitle].awarded += r.awardedMarks || 0;
    }

    const finalMarks = pendingCount === 0 ? objectiveAwarded : null;
    if ((finalMarks ?? objectiveAwarded) >= 24) {
      setCelebrating(true);
      window.setTimeout(() => setCelebrating(false), 2800);
    }

    if (previewMode || !student) {
      setExistingAttempt({
        id: 'preview-attempt',
        studentProfileId: 'preview',
        studentName: 'Teacher Preview',
        rollNumber: '—',
        section: '—',
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        textbookId: pkg.textbookId,
        unitId: pkg.unitId,
        lessonId: pkg.lessonId,
        lessonTitle: pkg.titleEn,
        attemptNumber: 1,
        totalMarks: 30,
        objectiveMarksAwarded: objectiveAwarded,
        subjectiveMarksAwarded: 0,
        finalMarks,
        sectionMarks,
        responses,
        evaluationStatus: pendingCount === 0 ? 'auto_evaluated' : 'pending_teacher_review',
        pendingTeacherReviewCount: pendingCount,
        retakeAllowed: true,
        submittedAt: new Date().toISOString(),
      });
      setRetakeMode(false);
      setExamPhase('intro');
      return;
    }

    setSubmitting(true);
    try {
      const nextAttemptNumber = (existingAttempt?.attemptNumber || 0) + 1;
      const attemptPayload: Omit<StudentUnitTestAttemptRecord, 'createdAt' | 'updatedAt'> = {
        id: '',
        studentProfileId: student.resumeKeyId,
        studentName: student.displayName,
        rollNumber: student.rollNumber || '',
        section: student.section || '',
        classId: pkg.classId,
        subjectId: pkg.subjectId,
        textbookId: pkg.textbookId,
        unitId: pkg.unitId,
        lessonId: pkg.lessonId,
        lessonTitle: pkg.titleEn,
        academicYearId: pkg.academicYearId || student.academicYearId,
        attemptNumber: nextAttemptNumber,
        totalMarks: 30,
        objectiveMarksAwarded: objectiveAwarded,
        subjectiveMarksAwarded: 0,
        finalMarks,
        sectionMarks,
        responses,
        evaluationStatus: pendingCount === 0 ? 'auto_evaluated' : 'pending_teacher_review',
        pendingTeacherReviewCount: pendingCount,
        retakeAllowed: false,
        submittedAt: new Date().toISOString(),
      };
      const attemptId = await submitStudentUnitTestAttempt(attemptPayload);
      await onSubmitted(attemptId);
      setExistingAttempt({ ...attemptPayload, id: attemptId });
      setRetakeMode(false);
      setExamPhase('intro');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit Unit Test.');
    } finally {
      setSubmitting(false);
    }
  };

  // Live countdown timer while taking or reviewing exam
  useEffect(() => {
    const isActivelyTaking =
      (!existingAttempt || retakeMode) && (examPhase === 'taking' || examPhase === 'review');
    if (!isActivelyTaking) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!autoSubmitTriggeredRef.current) {
            autoSubmitTriggeredRef.current = true;
            void handleSubmitTest();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [existingAttempt, retakeMode, examPhase]);

  const tabSwitcher = (
    <div className="print:hidden mb-4 flex flex-wrap gap-2 rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-2">
      {hasUnit20 ? (
        <button
          type="button"
          onClick={() => setUnitTab('unit20')}
          className={`flex-1 min-w-[200px] rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
            unitTab === 'unit20'
              ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-sm'
              : 'bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
          }`}
        >
          Unit Test – 20 Marks (Easy · Avg · Diff)
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setUnitTab('tiered')}
          className={`flex-1 min-w-[200px] rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
            unitTab === 'tiered'
              ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-sm'
              : 'bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
          }`}
        >
          {knMode
            ? '3 ಮಟ್ಟದ ಚಿತ್ರ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಗಳು (ಸರಳ · ಮಧ್ಯಮ · ಕಠಿಣ)'
            : '3-Level Papers (Easy · Medium · Difficult)'}
        </button>
      )}
      <button
        type="button"
        onClick={() => setUnitTab('official')}
        className={`flex-1 min-w-[200px] rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
          unitTab === 'official'
            ? 'bg-[#0B3C7D] text-[#FFC93C] shadow-sm'
            : 'bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
        }`}
      >
        {knMode ? 'ಅಧಿಕೃತ 30 ಅಂಕಗಳ ಅಂತಿಮ ಪರೀಕ್ಷೆ' : 'Official Final 30-Mark Exam'}
      </button>
    </div>
  );

  if (hasUnit20 && unitTab === 'unit20') {
    return (
      <div className="space-y-4">
        {tabSwitcher}
        <TwoLittleHandsUnitTest20Panel
          student={student}
          schoolName={schoolName}
          defaultTeacherMode={previewMode}
          papers={
            isGreetingsLesson
              ? GREETINGS_UT20_PAPERS
              : isPictureTimeLesson
                ? PICTURE_TIME_UT20_PAPERS
                : isCapSellerLesson
                  ? CAP_SELLER_UT20_PAPERS
                  : isAFarmLesson
                    ? A_FARM_UT20_PAPERS
                    : isFunWithPicturesLesson
                      ? FUN_WITH_PICTURES_UT20_PAPERS
                      : isFoodWeEatLesson
                        ? FOOD_WE_EAT_UT20_PAPERS
                        : isFourSeasonsLesson
                          ? FOUR_SEASONS_UT20_PAPERS
                          : isAnandisRainbowLesson
                            ? ANANDIS_RAINBOW_UT20_PAPERS
                            : universalUt20?.papers
          }
          lessonMeta={
            isGreetingsLesson
              ? GRT_UT20_LESSON_META
              : isPictureTimeLesson
                ? PT_UT20_LESSON_META
                : isCapSellerLesson
                  ? CAP_UT20_LESSON_META
                  : isAFarmLesson
                    ? FARM_UT20_LESSON_META
                    : isFunWithPicturesLesson
                      ? FWP_UT20_LESSON_META
                      : isFoodWeEatLesson
                        ? FWE_UT20_LESSON_META
                        : isFourSeasonsLesson
                          ? TFS_UT20_LESSON_META
                          : isAnandisRainbowLesson
                            ? AR_UT20_LESSON_META
                            : universalUt20?.lessonMeta
          }
          storagePrefix={
            isGreetingsLesson
              ? 'smartlearn_grt_ut20_v1'
              : isPictureTimeLesson
                ? 'smartlearn_pt_ut20_v1'
                : isCapSellerLesson
                  ? 'smartlearn_cap_ut20_v1'
                  : isAFarmLesson
                    ? 'smartlearn_farm_ut20_v1'
                    : isFunWithPicturesLesson
                      ? 'smartlearn_fwp_ut20_v1'
                      : isFoodWeEatLesson
                        ? 'smartlearn_fwe_ut20_v1'
                        : isFourSeasonsLesson
                          ? 'smartlearn_tfs_ut20_v1'
                          : isAnandisRainbowLesson
                            ? 'smartlearn_ar_ut20_v1'
                            : universalUt20
                              ? `smartlearn_ut20_${pkg.lessonId}`
                              : 'smartlearn_tlh_ut20_v1'
          }
        />
      </div>
    );
  }

  if (unitTab === 'tiered') {
    return (
      <div className="space-y-4">
        {tabSwitcher}
        <TieredUnitTestStudio
          pkg={pkg}
          student={student}
          isKannada={knMode}
          schoolName={student?.schoolName || 'SMART LEARN AI School'}
          classLabel={student?.className || 'Class 1'}
          defaultMode={previewMode ? 'paper' : 'exam'}
        />
      </div>
    );
  }

  if (!progress.unitTestUnlocked && !previewMode) {
    return (
      <div className="space-y-4">
        {tabSwitcher}
        <div className="sh-card border-l-[6px] border-l-[#FFC93C] p-6">
        <div className="flex items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
            <Lock className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
              {knMode
                ? '30 ಅಂಕಗಳ ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆ ಇನ್ನೂ ತೆರೆದಿಲ್ಲ'
                : 'Final 30-Mark Unit Test is Locked'}
            </h3>
            <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
              {knMode
                ? 'ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆಯನ್ನು ತೆರೆಯಲು ಮೊದಲು ಎಲ್ಲಾ ಕಲಿಕಾ ಹಂತಗಳು ಮತ್ತು ಎಲ್.ಬಿ.ಎ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.'
                : 'Complete every learning stage and all LBA Practice questions first to unlock your final assessment.'}
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 rounded-xl border-2 px-3.5 py-2.5 text-xs font-extrabold ${
                    item.done
                      ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                      : 'border-[#D9E6F5] bg-[#F4F9FF] text-[#5B6B85]'
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#2E9E4A]" />
                  ) : (
                    <Lock className="h-4 w-4 text-[#8A5A00]" />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </div>
    );
  }

  if (loadingAttempt) {
    return (
      <div className="sh-card p-8 text-center text-sm font-bold text-[#5B6B85]">
        {knMode ? 'ನಿಮ್ಮ ಘಟಕ ಪರೀಕ್ಷೆಯ ವಿವರ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Loading your Unit Test record...'}
      </div>
    );
  }

  // RESULT VIEW
  if (existingAttempt && !retakeMode) {
    const displayedMarks =
      existingAttempt.finalMarks !== null
        ? existingAttempt.finalMarks
        : existingAttempt.objectiveMarksAwarded;
    const pctVal = Math.round((displayedMarks / 30) * 100);
    const perf = getPerformanceLevel(displayedMarks, knMode);

    const sectionEntries = Object.entries(existingAttempt.sectionMarks || {});
    const weakestSection = [...sectionEntries]
      .map(([sec, v]) => ({ sec, pct: v.max > 0 ? Math.round((v.awarded / v.max) * 100) : 100 }))
      .sort((a, b) => a.pct - b.pct)[0];

    const correctResponsesCount = existingAttempt.responses.filter(
      (r) => !r.isSubjective && (r.awardedMarks || 0) >= r.maxMarks
    ).length;

    const unitTestDisplayTitle =
      knMode && pkg.unitTest.titleKn ? pkg.unitTest.titleKn : pkg.unitTest.title;

    return (
      <div className="space-y-5">
        {tabSwitcher}
        <ConfettiBurst active={celebrating} />

        {/* Big Explorer Result Card */}
        <section className="sh-card space-y-4 p-6 text-center sm:p-8">
          <span className="inline-block rounded-full bg-[#FFC93C] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
            {knMode ? 'ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆ · ಫಲಿತಾಂಶ' : 'Final Unit Test · Result'}
          </span>
          <h2 className="sh-display text-3xl font-extrabold text-[#0B3C7D]">
            {existingAttempt.studentName}
          </h2>
          <p className="text-sm font-bold text-[#5B6B85]">
            {unitTestDisplayTitle} ·{' '}
            {knMode
              ? `ಪ್ರಯತ್ನ #${existingAttempt.attemptNumber} · ಸಲ್ಲಿಕೆ ${new Date(existingAttempt.submittedAt).toLocaleString()}`
              : `Attempt #${existingAttempt.attemptNumber} · Submitted ${new Date(existingAttempt.submittedAt).toLocaleString()}`}
          </p>

          <div className="sh-display py-2 text-7xl font-extrabold leading-none text-[#0B3C7D] sm:text-[88px]">
            {displayedMarks}
            <span className="text-2xl font-bold text-[#5B6B85] sm:text-3xl">
              {knMode ? ' / 30 ಅಂಕಗಳು' : ' / 30 marks'}
            </span>
          </div>

          {existingAttempt.finalMarks !== null ? (
            <div className={`sh-display inline-block rounded-full px-6 py-1.5 text-2xl font-extrabold ${perf.badgeCls}`}>
              {perf.label}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF3CF] px-5 py-2 text-sm font-extrabold text-[#8A5A00]">
              <Clock className="h-4 w-4" />
              <span>
                {knMode
                  ? `ವಸ್ತುನಿಷ್ಠ ಅಂಕ ಉಳಿಸಲಾಗಿದೆ · ${existingAttempt.pendingTeacherReviewCount} ಬರಹದ ಉತ್ತರ(ಗಳು) ಶಿಕ್ಷಕರ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ ಇವೆ`
                  : `Objective Score Saved · ${existingAttempt.pendingTeacherReviewCount} written answer(s) pending teacher review`}
              </span>
            </div>
          )}

          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F4F9FF] p-4">
              <strong className="sh-display block text-3xl font-extrabold text-[#0B3C7D]">
                {pctVal}%
              </strong>
              <span className="text-xs font-bold text-[#5B6B85]">
                {knMode ? 'ಶೇಕಡಾವಾರು ಅಂಕ' : 'Score Percentage'}
              </span>
            </div>
            <div className="rounded-2xl bg-[#F4F9FF] p-4">
              <strong className="sh-display block text-3xl font-extrabold text-[#14532D]">
                {correctResponsesCount}
              </strong>
              <span className="text-xs font-bold text-[#5B6B85]">
                {knMode ? 'ಪೂರ್ಣ ಅಂಕಗಳ ಉತ್ತರಗಳು' : 'Full-Mark Objective'}
              </span>
            </div>
            <div className="rounded-2xl bg-[#F4F9FF] p-4">
              <strong className="sh-display block text-3xl font-extrabold text-[#0B3C7D]">
                {existingAttempt.responses.filter((r) => Boolean(r.studentAnswer)).length} /{' '}
                {existingAttempt.responses.length}
              </strong>
              <span className="text-xs font-bold text-[#5B6B85]">
                {knMode ? 'ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು' : 'Questions Answered'}
              </span>
            </div>
          </div>
        </section>

        {/* Section-wise Marks Table */}
        <section className="sh-card space-y-3 p-5 sm:p-6">
          <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
            {knMode ? 'ವಿಭಾಗವಾರು ಅಂಕಗಳು' : 'Section-wise Marks'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#F4F9FF] text-[#0B3C7D]">
                  <th className="rounded-l-xl px-4 py-3 font-extrabold">
                    {knMode ? 'ವಿಭಾಗ' : 'Section'}
                  </th>
                  <th className="rounded-r-xl px-4 py-3 text-right font-extrabold">
                    {knMode ? 'ಅಂಕಗಳು' : 'Marks'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sectionEntries.map(([sec, vals]) => (
                  <tr key={sec} className="border-b border-[#E6EFF9]">
                    <td className="px-4 py-3 font-bold text-[#1D2B45]">{sec}</td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#0B3C7D] tabular-nums">
                      {vals.awarded} / {vals.max}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Performance Feedback */}
        <section className="sh-card space-y-2 p-5 sm:p-6">
          <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
            {knMode ? 'ಸಾಧನೆಯ ಹಿಮ್ಮಾಹಿತಿ' : 'Performance Feedback'}
          </h3>
          <p className="text-base font-bold text-[#1D2B45]">{perf.feedback}</p>
          {weakestSection && weakestSection.pct < 100 && (
            <p className="text-sm font-semibold text-[#5B6B85]">
              {knMode ? (
                <>
                  ಸಲಹೆ: ಮೊದಲು <strong className="text-[#0B3C7D]">{weakestSection.sec}</strong> ವಿಭಾಗವನ್ನು ಪುನರವಲೋಕಿಸಿ ({weakestSection.pct}%).
                </>
              ) : (
                <>
                  Tip: Revise <strong className="text-[#0B3C7D]">{weakestSection.sec}</strong> first — it
                  is your lowest-scoring section ({weakestSection.pct}%).
                </>
              )}
            </p>
          )}
          {existingAttempt.teacherRemarks && (
            <div className="mt-3 rounded-2xl border border-[#D9E6F5] bg-[#EEF4FF] p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                {knMode ? 'ಶಿಕ್ಷಕರ ಟಿಪ್ಪಣಿ' : 'Teacher Remarks'}
              </p>
              <p className="mt-1 text-sm font-bold text-[#1D2B45]">
                {existingAttempt.teacherRemarks}
              </p>
            </div>
          )}
        </section>

        {/* Action Row */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowAnswerKey((v) => !v)}
            className="rounded-[14px] bg-[#0B3C7D] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#093268]"
          >
            {knMode
              ? showAnswerKey
                ? 'ಉತ್ತರ ಕೀಲಿ ಮುಚ್ಚಿ'
                : 'ಸರಿಯಾದ ಉತ್ತರಗಳು ಮತ್ತು ಪರಿಶೀಲನೆ ನೋಡಿ'
              : showAnswerKey
                ? 'Hide Answer Key'
                : 'Show Correct Answers & Review'}
          </button>

          {existingAttempt.retakeAllowed && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setMatchAnswers({});
                setQuestionIdx(0);
                setSecondsLeft(EXAM_DURATION_SECONDS);
                autoSubmitTriggeredRef.current = false;
                setExamPhase('intro');
                setRetakeMode(true);
              }}
              className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-3 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562]"
            >
              <RotateCcw className="h-4 w-4" />
              {knMode ? 'ಮರು ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ' : 'Teacher Enabled Retake — Start New Attempt'}
            </button>
          )}
        </div>

        {/* Detailed Answer Key */}
        {showAnswerKey && (
          <div className="space-y-3">
            {existingAttempt.responses.map((resp) => {
              const q = questions.find((item) => item.id === resp.questionId);
              const isFull = resp.awardedMarks !== null && resp.awardedMarks >= resp.maxMarks;
              const isPartial =
                resp.awardedMarks !== null && resp.awardedMarks > 0 && resp.awardedMarks < resp.maxMarks;
              const borderCls = resp.isSubjective
                ? 'border-[#FFC93C]'
                : isFull
                  ? 'border-[#7BD389]'
                  : isPartial
                    ? 'border-[#FFC93C]'
                    : 'border-[#F2B8A6]';

              return (
                <article
                  key={resp.questionId}
                  className={`sh-card space-y-2 border-2 ${borderCls} p-4 sm:p-5`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="sh-display inline-flex items-center gap-2 text-base font-extrabold text-[#0B3C7D]">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#4FC3F7] text-sm">
                        {resp.questionNumber}
                      </span>
                      {resp.sectionTitle}
                    </span>
                    <span className="rounded-full bg-[#F4F9FF] px-3 py-1 text-xs font-extrabold text-[#0B3C7D]">
                      {resp.awardedMarks === null
                        ? knMode
                          ? `ಶಿಕ್ಷಕರ ಪರಿಶೀಲನೆಗೆ ಬಾಕಿ (/${resp.maxMarks})`
                          : `Pending Review (/${resp.maxMarks})`
                        : knMode
                          ? `${resp.awardedMarks} / ${resp.maxMarks} ಅಂಕಗಳು`
                          : `${resp.awardedMarks} / ${resp.maxMarks} marks`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap">
                    <QuestionListenButton
                      text={q?.prompt || resp.sectionTitle}
                      textKn={q?.promptKn}
                      preferKannada={knMode}
                      compact
                    />
                    <p className="text-base font-extrabold text-[#1D2B45]">
                      {q?.prompt || resp.sectionTitle}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#5B6B85]">
                    <strong className="text-[#1D2B45]">
                      {knMode ? 'ನಿಮ್ಮ ಉತ್ತರ:' : 'Your answer:'}
                    </strong>{' '}
                    {resp.studentAnswer || <em>{knMode ? 'ಉತ್ತರ ನೀಡಿಲ್ಲ' : 'Not answered'}</em>}
                  </p>
                  {q?.correctAnswer && (
                    <p className="text-sm font-semibold text-[#14532D]">
                      <strong>{knMode ? 'ಸರಿಯಾದ ಉತ್ತರ:' : 'Correct answer:'}</strong> {q.correctAnswer}
                    </p>
                  )}
                  {resp.teacherComment && (
                    <p className="text-xs font-bold text-[#1B5FB0]">
                      {knMode ? 'ಶಿಕ್ಷಕರ ಟಿಪ್ಪಣಿ:' : 'Teacher Note:'} {resp.teacherComment}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // EXAM INTRO / OFFICIAL QUESTION PAPER SCREEN
  if (examPhase === 'intro') {
    const introTitle = knMode && pkg.unitTest.titleKn ? pkg.unitTest.titleKn : pkg.unitTest.title;
    const introInstr =
      knMode && pkg.unitTest.instructionsKn
        ? pkg.unitTest.instructionsKn
        : pkg.unitTest.instructions;

    const officialViewToggle = (
      <div className="print:hidden mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-white p-2">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOfficialSubView('paper')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              officialSubView === 'paper'
                ? 'bg-[#0B3C7D] text-[#FFC93C]'
                : 'bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E5F0FF]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{knMode ? 'ಅಧಿಕೃತ ಪ್ರಶ್ನೆಪತ್ರಿಕೆ (1P / 2P)' : 'Official Question Paper (1P / 2P)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setOfficialSubView('exam')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              officialSubView === 'exam'
                ? 'bg-[#0B3C7D] text-[#FFC93C]'
                : 'bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E5F0FF]'
            }`}
          >
            <Play className="h-3.5 w-3.5" />
            <span>{knMode ? 'ಆನ್‌ಲೈನ್ ಪರೀಕ್ಷೆ' : 'Online Timed Exam'}</span>
          </button>
        </div>
        {officialSubView === 'paper' && (
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(EXAM_DURATION_SECONDS);
              setQuestionIdx(0);
              autoSubmitTriggeredRef.current = false;
              setExamPhase('taking');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFC93C] px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            <span>{knMode ? 'ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ' : 'Start Online Test'}</span>
          </button>
        )}
      </div>
    );

    if (officialSubView === 'paper') {
      return (
        <div className="space-y-4">
          {tabSwitcher}
          {officialViewToggle}
          <OfficialUnitTestPaperView
            pkg={pkg}
            schoolName={student?.schoolName}
            classLabel={student?.className}
            subjectLabel={knMode ? 'KANNADA' : 'ENGLISH'}
            knMode={knMode}
            showAnswerKeyDownload={previewMode}
          />
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {tabSwitcher}
        {officialViewToggle}
        <div className="sh-card mx-auto max-w-3xl space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              {knMode
                ? `ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆ · ${totalConfiguredMarks} ಅಂಕಗಳು`
                : `Final Unit Test · ${totalConfiguredMarks} Marks`}
            </span>
            <h2 className="sh-display mt-2 text-3xl font-extrabold text-[#0B3C7D]">
              {introTitle}
            </h2>
            {!knMode &&
              showKannada &&
              pkg.unitTest.titleKn &&
              !isSameDisplayText(introTitle, pkg.unitTest.titleKn) && (
                <p className="student-kn text-base text-[#5B6B85]">{pkg.unitTest.titleKn}</p>
              )}
          </div>
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#0B3C7D] text-[#FFC93C]">
            <FileCheck2 className="h-7 w-7" />
          </span>
        </div>

        <p className="text-base font-bold text-[#1D2B45]">{introInstr}</p>
        {!knMode && !isSameDisplayText(introInstr, pkg.unitTest.instructionsKn) && (
          <KannadaSupportBox
            text={pkg.unitTest.instructionsKn}
            showKannada={showKannada}
            label="ಪರೀಕ್ಷೆಯ ಸೂಚನೆಗಳು"
          />
        )}

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5 text-center">
            <strong className="sh-display block text-2xl font-extrabold text-[#0B3C7D]">
              {totalConfiguredMarks}
            </strong>
            <span className="text-xs font-bold text-[#5B6B85]">
              {knMode ? 'ಒಟ್ಟು ಅಂಕಗಳು' : 'Total Marks'}
            </span>
          </div>
          <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5 text-center">
            <strong className="sh-display block text-2xl font-extrabold text-[#0B3C7D]">
              {knMode ? '45 ನಿಮಿಷ' : '45 min'}
            </strong>
            <span className="text-xs font-bold text-[#5B6B85]">
              {knMode ? 'ಸಮಯ' : 'Time Limit'}
            </span>
          </div>
          <div className="rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-3.5 text-center">
            <strong className="sh-display block text-2xl font-extrabold text-[#0B3C7D]">
              {questions.length}
            </strong>
            <span className="text-xs font-bold text-[#5B6B85]">
              {knMode ? 'ಪ್ರಶ್ನೆಗಳು' : 'Questions'}
            </span>
          </div>
        </div>

        {sectionsSummary.length > 0 && (
          <div className="space-y-2">
            <h3 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
              {knMode ? 'ಪರೀಕ್ಷಾ ವಿಭಾಗಗಳು' : 'Test Sections'}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {sectionsSummary.map((sec) => (
                <div
                  key={sec.title}
                  className="flex items-center justify-between rounded-xl border border-[#D9E6F5] bg-white px-4 py-2.5 text-sm font-bold"
                >
                  <span className="text-[#1D2B45]">{sec.title}</span>
                  <span className="text-[#0B3C7D]">
                    {knMode
                      ? `${sec.count} ಪ್ರಶ್ನೆ · ${sec.marks} ಅಂಕ`
                      : `${sec.count} Q · ${sec.marks} marks`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <ul className="list-disc space-y-1.5 pl-5 text-sm font-semibold text-[#5B6B85]">
          {knMode ? (
            <>
              <li>ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸುವ ಮೊದಲು ನೀವು ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳ ನಡುವೆ ಚಲಿಸಿ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.</li>
              <li>ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸು ಒತ್ತಿದ ತಕ್ಷಣ 45 ನಿಮಿಷಗಳ ಸಮಯ ಆರಂಭವಾಗುತ್ತದೆ.</li>
              <li>ವಸ್ತುನಿಷ್ಠ ಉತ್ತರಗಳು ತಕ್ಷಣ ಅಂಕ ಪಡೆಯುತ್ತವೆ; ಬರಹದ ಉತ್ತರಗಳು ಶಿಕ್ಷಕರ ಪರಿಶೀಲನೆಗೆ ಹೋಗುತ್ತವೆ.</li>
            </>
          ) : (
            <>
              <li>You can move between questions and review all your answers before submitting.</li>
              <li>The 45-minute countdown timer begins as soon as you click Start Unit Test.</li>
              <li>Objective answers are graded immediately; written answers are sent to your teacher.</li>
            </>
          )}
        </ul>

        <button
          type="button"
          onClick={() => {
            setSecondsLeft(EXAM_DURATION_SECONDS);
            setQuestionIdx(0);
            autoSubmitTriggeredRef.current = false;
            setExamPhase('taking');
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#0B3C7D] px-6 py-3.5 text-base font-extrabold text-white transition hover:bg-[#093268]"
        >
          <Play className="h-5 w-5 text-[#FFC93C]" />
          <span>{knMode ? '30 ಅಂಕಗಳ ಘಟಕ ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ' : 'Start 30-Mark Unit Test'}</span>
        </button>
      </div>
      </div>
    );
  }

  // REVIEW SCREEN
  if (examPhase === 'review') {
    const unanswered = questions.length - answeredCount;
    const isLowTime = secondsLeft <= 300;
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {tabSwitcher}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
              {knMode ? 'ಅಂತಿಮ ಘಟಕ ಪರೀಕ್ಷೆ' : 'Final Unit Test'}
            </span>
            <h2 className="sh-display mt-1 text-3xl font-extrabold text-[#0B3C7D]">
              {knMode ? 'ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ' : 'Review Your Answers'}
            </h2>
          </div>
          <div
            className={`sh-display rounded-[14px] border-2 px-4 py-1 text-2xl font-extrabold tabular-nums ${
              isLowTime
                ? 'animate-pulse border-[#E4572E] bg-[#FDE4DC] text-[#E4572E]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
            }`}
          >
            {formatTimer(secondsLeft)}
          </div>
        </div>

        <p className="text-base font-bold text-[#5B6B85]">
          {knMode
            ? `${questions.length} ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ${answeredCount} ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿದ್ದೀರಿ. ಆ ಪ್ರಶ್ನೆಗೆ ಹೋಗಲು ಸಂಖ್ಯೆಯನ್ನು ಒತ್ತಿ.`
            : `${answeredCount} of ${questions.length} questions answered. Tap any number to jump back to that question.`}
        </p>

        {error && (
          <div className="rounded-xl bg-[#FDE4DC] px-4 py-3 text-sm font-bold text-[#7A2410]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8">
          {questions.map((q, k) => {
            const done = isQuestionAnswered(q.id);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setQuestionIdx(k);
                  setExamPhase('taking');
                }}
                className={`sh-display h-14 rounded-[14px] border-2 text-lg font-extrabold transition ${
                  done
                    ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D]'
                }`}
              >
                {k + 1}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setExamPhase('taking')}
            className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-5 py-3 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{knMode ? 'ಪ್ರಶ್ನೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ' : 'Back to Questions'}</span>
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => setShowConfirmModal(true)}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#0B3C7D] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#093268] disabled:opacity-50"
          >
            <Send className="h-4 w-4 text-[#FFC93C]" />
            <span>
              {knMode
                ? submitting
                  ? 'ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...'
                  : 'ಘಟಕ ಪರೀಕ್ಷೆ ಸಲ್ಲಿಸಿ'
                : submitting
                  ? 'Submitting...'
                  : 'Submit Unit Test'}
            </span>
          </button>
        </div>

        {/* Confirm Submit Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 grid place-items-center bg-[#0B1E3C]/50 p-4">
            <div className="sh-card w-full max-w-md space-y-4 p-6">
              <h3 className="sh-display text-2xl font-extrabold text-[#0B3C7D]">
                {knMode ? 'ಘಟಕ ಪರೀಕ್ಷೆಯನ್ನು ಸಲ್ಲಿಸುವಿರಾ?' : 'Submit Your Unit Test?'}
              </h3>
              <p className="text-sm font-semibold text-[#5B6B85]">
                {knMode ? (
                  <>
                    {unanswered > 0 ? (
                      <>
                        <strong className="text-[#E4572E]">
                          {unanswered} ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿಲ್ಲ.{' '}
                        </strong>
                      </>
                    ) : (
                      'ಭೇಷ್! ನೀವು ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿದ್ದೀರಿ. '
                    )}
                    ಸಲ್ಲಿಸಿದ ನಂತರ ಉತ್ತರಗಳನ್ನು ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.
                  </>
                ) : (
                  <>
                    {unanswered > 0 ? (
                      <>
                        <strong className="text-[#E4572E]">
                          {unanswered} question{unanswered > 1 ? 's are' : ' is'} not answered
                        </strong>{' '}
                        and will receive 0 marks.{' '}
                      </>
                    ) : (
                      'Great job! You answered every question. '
                    )}
                    You cannot change your answers after you submit.
                  </>
                )}
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="rounded-xl border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D]"
                >
                  {knMode ? 'ಹಿಂದೆ ಹೋಗಿ' : 'Go Back'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmitTest()}
                  className="rounded-xl bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
                >
                  {knMode ? 'ಹೌದು, ಸಲ್ಲಿಸಿ' : 'Yes, Submit Now'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ACTIVE QUESTION-BY-QUESTION EXAM SCREEN
  const q = questions[questionIdx] || questions[0];
  const isLowTime = secondsLeft <= 300;
  const pctDone = Math.round(((questionIdx + 1) / Math.max(1, questions.length)) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {tabSwitcher}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
            {q?.sectionTitle || (knMode ? 'ಘಟಕ ಪರೀಕ್ಷೆ' : 'Unit Test')}
          </span>
          <h2 className="sh-display mt-1 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl">
            {knMode
              ? `ಪ್ರಶ್ನೆ ${questionIdx + 1} / ${questions.length}`
              : `Question ${questionIdx + 1} of ${questions.length}`}
          </h2>
        </div>
        <div
          className={`sh-display rounded-[14px] border-2 px-4 py-1 text-2xl font-extrabold tabular-nums ${
            isLowTime
              ? 'animate-pulse border-[#E4572E] bg-[#FDE4DC] text-[#E4572E]'
              : 'border-[#D9E6F5] bg-white text-[#0B3C7D]'
          }`}
        >
          {formatTimer(secondsLeft)}
        </div>
      </div>

      <ExplorerProgressBar percent={pctDone} thin />

      {error && (
        <div className="rounded-xl bg-[#FDE4DC] px-4 py-3 text-sm font-bold text-[#7A2410]">
          {error}
        </div>
      )}

      {q && (
        <article className="sh-card relative space-y-4 p-5 sm:p-7">
          <span className="inline-block rounded-full bg-[#FFC93C] px-3 py-1 text-xs font-extrabold text-[#0B3C7D] sm:absolute sm:top-5 sm:right-5">
            {knMode
              ? `${q.marks} ಅಂಕ${q.isSubjective ? ' · ಶಿಕ್ಷಕರ ಪರಿಶೀಲನೆ' : ''}`
              : `${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}${q.isSubjective ? ' · Teacher Reviewed' : ''}`}
          </span>

          <div className="flex flex-wrap items-start gap-2.5 sm:flex-nowrap sm:pr-32">
            <QuestionListenButton
              text={q.prompt}
              textKn={q.promptKn}
              preferKannada={knMode}
              compact
            />
            <div className="min-w-0 flex-1">
              {(() => {
                const primaryPrompt =
                  knMode && isMostlyKannadaText(q.promptKn) && !isMostlyKannadaText(q.prompt)
                    ? q.promptKn!
                    : q.prompt;
                return (
                  <>
                    <p className="text-xl font-extrabold leading-snug text-[#1D2B45]">
                      {primaryPrompt}
                    </p>
                    {!knMode &&
                      showKannada &&
                      q.promptKn &&
                      !isSameDisplayText(primaryPrompt, q.promptKn) && (
                        <p className="student-kn mt-1.5 text-base text-[#8A5A00]">{q.promptKn}</p>
                      )}
                  </>
                );
              })()}
            </div>
          </div>

          {q.imageUrl && (
            <SafeImage
              src={q.imageUrl}
              alt={`Question ${q.questionNumber}`}
              className="max-h-56 rounded-xl border border-[#D9E6F5] object-contain"
            />
          )}

          <div className="pt-1">
            {(q.questionType === 'multiple_choice' || q.questionType === 'true_false') && (
              <div className="grid grid-cols-1 gap-2.5">
                {(q.options?.length
                  ? shuffleMcqOptions(q.options, q.correctAnswer, `ut-${q.id}`) || q.options
                  : knMode
                    ? ['ಸರಿ', 'ತಪ್ಪು']
                    : ['True', 'False']
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                    className={`rounded-[14px] border-2 px-4 py-3.5 text-left text-base font-bold transition ${
                      answers[q.id] === opt
                        ? 'border-[#0B3C7D] bg-[#EEF6FF] text-[#0B3C7D]'
                        : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.questionType === 'matching' && q.matchPairs && (
              <div className="space-y-2.5">
                {q.matchPairs.map((pair) => (
                  <div
                    key={pair.left}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-3"
                  >
                    <span className="text-sm font-bold text-[#1D2B45]">{pair.left}</span>
                    <select
                      value={matchAnswers[q.id]?.[pair.left] || ''}
                      onChange={(e) =>
                        setMatchAnswers((prev) => ({
                          ...prev,
                          [q.id]: {
                            ...(prev[q.id] || {}),
                            [pair.left]: e.target.value,
                          },
                        }))
                      }
                      className="rounded-xl border-2 border-[#D9E6F5] bg-white px-3 py-1.5 text-sm font-bold"
                    >
                      <option value="">{knMode ? 'ಜೋಡಿ ಆರಿಸಿ...' : 'Choose match...'}</option>
                      {shuffleStringList(
                        q.matchPairs!.map((opt) => opt.right),
                        `ut-match-${q.id}`
                      ).map((rightVal) => (
                        <option key={rightVal} value={rightVal}>
                          {rightVal}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {(q.questionType === 'fill_in_blanks' || q.questionType === 'numerical') && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={knMode ? 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...' : 'Type your answer...'}
                  className="w-full rounded-xl border-2 border-[#D9E6F5] px-4 py-3 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
                <VoiceTypingButton
                  currentValue={answers[q.id] || ''}
                  onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                  defaultLang={knMode ? 'kn-IN' : 'en-IN'}
                  isKannada={knMode}
                  compact
                />
              </div>
            )}

            {(q.questionType === 'short_answer' || q.questionType === 'writing_application') && (
              <div className="space-y-2">
                {/^\s*(draw|trace and colour|colour)\b/i.test(q.prompt || '') && (
                  <div className="rounded-xl border-2 border-dashed border-[#93B4E8] bg-[#F4F8FF] p-3 text-sm font-bold text-[#0B3C7D]">
                    {knMode
                      ? 'ಈ ಚಿತ್ರವನ್ನು ನಿಮ್ಮ ನೋಟ್‌ಬುಕ್ ಅಥವಾ ಡ್ರಾಯಿಂಗ್ ಹಾಳೆಯಲ್ಲಿ ಬಿಡಿಸಿ ಬಣ್ಣ ಹಚ್ಚಿ, ಶಿಕ್ಷಕರಿಗೆ ತೋರಿಸಿ.'
                      : 'Draw and colour this picture neatly in your notebook or on the printed exam sheet, then type "Done" below for your teacher to award 3 marks.'}
                  </div>
                )}
                <textarea
                  rows={/^\s*(draw|trace and colour|colour)\b/i.test(q.prompt || '') ? 2 : 4}
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder={
                    /^\s*(draw|trace and colour|colour)\b/i.test(q.prompt || '')
                      ? 'Type "Drawn in notebook" or describe the colours you used...'
                      : knMode
                        ? 'ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಉತ್ತರವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ...'
                        : 'Write your complete answer clearly...'
                  }
                  className="w-full rounded-xl border-2 border-[#D9E6F5] p-3.5 text-base font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                />
                <VoiceTypingButton
                  currentValue={answers[q.id] || ''}
                  onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                  defaultLang={knMode ? 'kn-IN' : 'en-IN'}
                  isKannada={knMode}
                  compact
                />
              </div>
            )}
          </div>
        </article>
      )}

      {/* Exam Navigation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <button
          type="button"
          disabled={questionIdx === 0}
          onClick={() => setQuestionIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] disabled:opacity-45"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{knMode ? 'ಹಿಂದಿನದು' : 'Previous'}</span>
        </button>

        <button
          type="button"
          onClick={() => setExamPhase('review')}
          className="inline-flex items-center gap-1.5 rounded-[14px] border-2 border-[#D9E6F5] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
        >
          <Grid2x2 className="h-4 w-4" />
          <span>
            {knMode ? 'ಪರಿಶೀಲಿಸಿ' : 'Review'} ({answeredCount}/{questions.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (questionIdx + 1 < questions.length) {
              setQuestionIdx((i) => i + 1);
            } else {
              setExamPhase('review');
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#093268]"
        >
          <span>
            {knMode
              ? questionIdx + 1 < questions.length
                ? 'ಉಳಿಸಿ ಮತ್ತು ಮುಂದೆ'
                : 'ಉಳಿಸಿ ಮತ್ತು ಪರಿಶೀಲಿಸಿ'
              : questionIdx + 1 < questions.length
                ? 'Save & Next'
                : 'Save & Review'}
          </span>
          <ArrowRight className="h-4 w-4 text-[#FFC93C]" />
        </button>
      </div>
    </div>
  );
}
