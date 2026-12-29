import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Languages,
  Lightbulb,
  Palette,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { LessonLearningPackage } from '../../types/step4';
import {
  buildClassroomPack,
  type ClassroomWorksheet,
  type WorksheetQuestion,
} from '../../utils/classroomPackBuilder';
import {
  buildAllWorksheetsPrintHtml,
  buildAnswerKeyPrintHtml,
  buildDictionaryPrintHtml,
  buildProjectPrintHtml,
  buildReadingSheetPrintHtml,
  buildWorksheetPrintHtml,
  downloadHtmlFile,
  downloadPdfFromHtml,
  printHtmlViaIframe,
} from '../../utils/classroomPackPrintHtml';
import { SafeImage } from '../SafeImage';
import { PictureBadge } from './PictureVisuals';
import { QuestionListenButton } from './QuestionListenButton';
import { VoiceReaderBar } from './VoiceReaderBar';
import { VoiceTypingButton } from './VoiceTypingButton';
import { LessonProjectStudio } from './LessonProjectStudio';
import { KarnatakaSchoolSealLogo } from './KarnatakaSchoolSealLogo';
import { SchoolDocumentHeader } from '../common/SchoolDocumentHeader';
import { useAuth } from '../../context/AuthContext';
import { useStudentIdentity } from '../../context/StudentIdentityContext';
import { renderKarnatakaSchoolSealDataUrl } from '../../utils/certificateGenerator';
import { speakStrictIndianText } from '../../services/voiceService';

type PackTab = 'worksheets' | 'dictionary' | 'reading_sheet' | 'project' | 'answer_key';

interface ClassroomPackPanelProps {
  pkg: LessonLearningPackage;
  isKannada?: boolean;
  defaultSchoolName?: string;
  defaultSchoolAddress?: string;
  defaultPreparedBy?: string;
  defaultStudentName?: string;
  nextStageLabel?: string;
  nextStageUnlocked?: boolean;
  onContinueNextStage?: () => void;
}

interface SavedWorksheetState {
  answers: Record<string, string>;
  matchDrafts: Record<string, Record<string, string>>;
  oralDone: Record<string, boolean>;
  checked: boolean;
  score: number;
  maxScore: number;
}

function splitGraphemesSafe(word: string): string[] {
  const clean = word.trim();
  if (!clean) return [];
  try {
    const SegCtor = (Intl as unknown as {
      Segmenter?: new (locale?: string, opts?: { granularity: string }) => {
        segment: (input: string) => Iterable<{ segment: string }>;
      };
    }).Segmenter;
    if (SegCtor) {
      const seg = new SegCtor(undefined, { granularity: 'grapheme' });
      return Array.from(seg.segment(clean), (s) => s.segment).filter((c) => c.trim().length > 0);
    }
  } catch {
    // Fallback below
  }
  return Array.from(clean).filter((c) => c.trim().length > 0);
}

function normalizeAns(v: string): string {
  return v
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-–—]/g, '')
    .replace(/\s+/g, ' ');
}

function maskExactAnswer(text: string, answer?: string): string {
  const cleanAns = (answer || '').trim();
  if (!cleanAns || cleanAns.length < 2) return text;
  const escaped = cleanAns.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(escaped, 'gi'), '_____');
}

function buildWorksheetClue(q: WorksheetQuestion, isKn: boolean): string {
  const raw = isKn ? q.hintKn || q.hint || '' : q.hint || '';
  const hasKannada = /[\u0C80-\u0CFF]/.test(raw);
  if (raw.trim() && (isKn || !hasKannada)) {
    const masked = maskExactAnswer(raw.trim(), q.correctAnswer);
    if (masked.replace(/_/g, '').trim().length >= 4) {
      return masked;
    }
  }

  const ans = (q.correctAnswer || '').trim();
  if (q.type === 'matching') {
    return isKn
      ? 'ಎಡಭಾಗದ ಪ್ರತಿಯೊಂದು ಪದವನ್ನು ಓದಿ, ಬಲಭಾಗದಲ್ಲಿ ಅದಕ್ಕೆ ಹೊಂದುವ ಪದ ಅಥವಾ ಅರ್ಥವನ್ನು ಹುಡುಕಿ.'
      : 'Read each item on the left and find its matching partner or meaning on the right.';
  }
  if (q.type === 'true_false') {
    return isKn
      ? 'ಚಿತ್ರ ಮತ್ತು ವಾಕ್ಯದ ಪ್ರತಿಯೊಂದು ಪದವನ್ನು ಗಮನದಿಂದ ಓದಿ ನಂತರ ಸರಿ/ತಪ್ಪು ಆರಿಸಿ.'
      : 'Look at the picture and read every word of the sentence carefully before choosing.';
  }
  if (q.type === 'drawing') {
    return isKn
      ? 'ಪಾಠದಲ್ಲಿರುವ ಸರಳ ಆಕಾರಗಳು ಮತ್ತು ಬಣ್ಣಗಳನ್ನು ಬಳಸಿ ಸುಂದರವಾದ ಚಿತ್ರ ಬಿಡಿಸಿ.'
      : 'Use simple shapes and bright colours inspired by the lesson story or poem.';
  }
  if (q.type === 'oral') {
    return isKn
      ? 'ಮೊದಲು ಉತ್ತರವನ್ನು ಮನಸ್ಸಿನಲ್ಲಿ ನಿಧಾನವಾಗಿ ಹೇಳಿಕೊಂಡು, ನಂತರ ಸ್ಪಷ್ಟವಾಗಿ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.'
      : 'Say the answer slowly in your mind first, then speak it clearly out loud.';
  }
  if ((q.type === 'fill_blank' || q.type === 'spelling') && ans) {
    const firstChar = splitGraphemesSafe(ans)[0] || ans[0];
    const len = splitGraphemesSafe(ans.replace(/\s+/g, '')).length;
    return isKn
      ? `ಈ ಉತ್ತರ "${firstChar}" ಅಕ್ಷರದಿಂದ ಆರಂಭವಾಗುತ್ತದೆ (${len} ಅಕ್ಷರಗಳು). ಪದಗಳ ಪೆಟ್ಟಿಗೆ ಅಥವಾ ಚಿತ್ರವನ್ನು ನೋಡಿ!`
      : `Starts with "${firstChar}" (${len} letters). Check the picture or Word Box for help!`;
  }
  if (q.type === 'short_answer' && ans) {
    const firstWord = ans.split(/\s+/)[0] || '';
    const firstChar = splitGraphemesSafe(firstWord)[0] || '';
    if (firstChar) {
      return isKn
        ? `ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ. ಮೊದಲ ಅಕ್ಷರ "${firstChar}" ಇಂದ ಆರಂಭವಾಗುತ್ತದೆ.`
        : `Write 1 word or short phrase (starts with "${firstChar}").`;
    }
  }
  return isKn
    ? 'ಪಾಠದ ಚಿತ್ರ ಮತ್ತು ಮುಖ್ಯ ಪದಗಳನ್ನು ಗಮನದಿಂದ ನೋಡಿ ಉತ್ತರ ಹುಡುಕಿ.'
    : 'Look carefully at the lesson picture and eliminate choices that do not fit.';
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ClassroomPackPanel({
  pkg,
  isKannada: forcedKannada,
  defaultSchoolName = '',
  defaultSchoolAddress = '',
  defaultPreparedBy = '',
  defaultStudentName = '',
  nextStageLabel,
  nextStageUnlocked = true,
  onContinueNextStage,
}: ClassroomPackPanelProps) {
  const { profile } = useAuth();
  const { schoolStatus, student } = useStudentIdentity();
  const pack = useMemo(() => buildClassroomPack(pkg), [pkg]);
  const isKn = forcedKannada ?? pack.isKannada;
  // STRICT: Worksheets, reading sheet & answer key ALWAYS match the SUBJECT's language!
  // English lessons = 100% English (never mixed with Kannada even if global toggle is ON).
  // Bilingual Dictionary tab ALWAYS keeps both English and Kannada!
  const wsIsKn = pack.isKannada;

  const [activeTab, setActiveTab] = useState<PackTab>('worksheets');
  const [activeWsIndex, setActiveWsIndex] = useState(0);
  const [wsViewMode, setWsViewMode] = useState<'solve' | 'preview'>('solve');

  const resolvedDefaultSchoolName = (
    defaultSchoolName ||
    schoolStatus?.name ||
    student?.schoolName ||
    profile?.schoolName ||
    ''
  ).trim();
  const resolvedDefaultSchoolAddress = (
    defaultSchoolAddress ||
    schoolStatus?.address ||
    student?.schoolAddress ||
    profile?.schoolAddress ||
    ''
  ).trim();

  // Scope optional school name/address override by assigned login school so switching schools always reflects the active school
  const schoolStorageKey = useMemo(() => {
    const slug = (resolvedDefaultSchoolName || 'default')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 40);
    return `smartlearn_pack_school_${slug || 'default'}`;
  }, [resolvedDefaultSchoolName]);
  const schoolAddrStorageKey = `${schoolStorageKey}_addr`;

  const [schoolName, setSchoolName] = useState(() => {
    const savedForSchool = readJson<string>(schoolStorageKey, '');
    return savedForSchool.trim() || resolvedDefaultSchoolName;
  });
  const [schoolAddress, setSchoolAddress] = useState(() => {
    const savedAddr = readJson<string>(schoolAddrStorageKey, '');
    return savedAddr.trim() || resolvedDefaultSchoolAddress;
  });
  const [preparedBy, setPreparedBy] = useState(() =>
    readJson<string>('smartlearn_pack_teacher', defaultPreparedBy || '')
  );

  // Sync school name whenever the assigned login school loads or changes
  useEffect(() => {
    const savedForSchool = readJson<string>(schoolStorageKey, '');
    if (savedForSchool.trim()) {
      setSchoolName(savedForSchool);
    } else if (resolvedDefaultSchoolName) {
      setSchoolName(resolvedDefaultSchoolName);
    }
  }, [schoolStorageKey, resolvedDefaultSchoolName]);

  useEffect(() => {
    const savedAddr = readJson<string>(schoolAddrStorageKey, '');
    if (savedAddr.trim()) {
      setSchoolAddress(savedAddr);
    } else if (resolvedDefaultSchoolAddress) {
      setSchoolAddress(resolvedDefaultSchoolAddress);
    }
  }, [schoolAddrStorageKey, resolvedDefaultSchoolAddress]);

  useEffect(() => {
    if (!preparedBy && defaultPreparedBy) setPreparedBy(defaultPreparedBy);
  }, [defaultPreparedBy, preparedBy]);

  useEffect(() => {
    try {
      localStorage.setItem('smartlearn_pack_teacher', JSON.stringify(preparedBy));
    } catch {
      // Ignore storage quota issues
    }
  }, [preparedBy]);

  const handleSchoolNameChange = (value: string) => {
    setSchoolName(value);
    try {
      localStorage.setItem(schoolStorageKey, JSON.stringify(value));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleSchoolAddressChange = (value: string) => {
    setSchoolAddress(value);
    try {
      localStorage.setItem(schoolAddrStorageKey, JSON.stringify(value));
    } catch {
      // Ignore storage quota issues
    }
  };

  // Persistent Worksheet Solve State
  const wsStorageKey = `smartlearn_pack_ws_${pkg.lessonId}`;
  const [wsStates, setWsStates] = useState<Record<string, SavedWorksheetState>>(() =>
    readJson<Record<string, SavedWorksheetState>>(wsStorageKey, {})
  );
  // Hidden-by-default per-question Clue & Answer learning helpers (never printed)
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setWsStates(readJson<Record<string, SavedWorksheetState>>(wsStorageKey, {}));
    setRevealedHints({});
    setRevealedAnswers({});
  }, [wsStorageKey]);

  const updateWsState = (
    wsId: string,
    updater: (prev: SavedWorksheetState) => SavedWorksheetState
  ) => {
    setWsStates((prev) => {
      const current = prev[wsId] || {
        answers: {},
        matchDrafts: {},
        oralDone: {},
        checked: false,
        score: 0,
        maxScore: 0,
      };
      const nextAll = { ...prev, [wsId]: updater(current) };
      try {
        localStorage.setItem(wsStorageKey, JSON.stringify(nextAll));
      } catch {
        // Ignore quota error
      }
      return nextAll;
    });
  };

  // Dictionary search & animated Spell state
  const [dictQuery, setDictQuery] = useState('');
  const [spellingId, setSpellingId] = useState<string | null>(null);
  const [spellIdx, setSpellIdx] = useState<number>(-1);

  const filteredDict = useMemo(() => {
    const q = dictQuery.trim().toLowerCase();
    if (!q) return pack.dictionary;
    return pack.dictionary.filter((d) =>
      `${d.word} ${d.kannadaWord || ''} ${d.meaningEn} ${d.meaningKn || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [pack.dictionary, dictQuery]);

  const triggerSpell = (entryId: string, word: string) => {
    const letters = splitGraphemesSafe(word);
    if (letters.length === 0) return;
    setSpellingId(entryId);
    setSpellIdx(0);
    letters.forEach((_, idx) => {
      window.setTimeout(() => {
        setSpellIdx(idx);
      }, idx * 360);
    });
    window.setTimeout(() => {
      setSpellingId((cur) => (cur === entryId ? null : cur));
      setSpellIdx(-1);
    }, letters.length * 360 + 900);

    void speakStrictIndianText({
      text: isKn ? word : `${letters.join(' ')}. ${word}`,
      language: isKn ? 'kn' : 'en',
      speed: 'slow',
    });
  };

  const activeWs: ClassroomWorksheet | undefined = pack.worksheets[activeWsIndex];
  const currentWsState: SavedWorksheetState = (activeWs && wsStates[activeWs.id]) || {
    answers: {},
    matchDrafts: {},
    oralDone: {},
    checked: false,
    score: 0,
    maxScore: 0,
  };

  const effectiveSchoolName =
    schoolName.trim() ||
    resolvedDefaultSchoolName ||
    'My School';
  const effectiveSchoolAddress =
    schoolAddress.trim() || resolvedDefaultSchoolAddress;

  const [schoolLogoDataUrl, setSchoolLogoDataUrl] = useState<string>('');
  useEffect(() => {
    let active = true;
    void renderKarnatakaSchoolSealDataUrl(effectiveSchoolName, 512)
      .then((url) => {
        if (active && url) setSchoolLogoDataUrl(url);
      })
      .catch(() => {
        if (active) setSchoolLogoDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [effectiveSchoolName]);

  const printMeta = useMemo(
    () => ({
      schoolName: effectiveSchoolName,
      schoolAddress: effectiveSchoolAddress,
      preparedBy,
      schoolLogoDataUrl: schoolLogoDataUrl || undefined,
    }),
    [effectiveSchoolName, effectiveSchoolAddress, preparedBy, schoolLogoDataUrl]
  );

  const resolveFreshPrintMeta = async () => {
    try {
      const url = await renderKarnatakaSchoolSealDataUrl(effectiveSchoolName, 512);
      return {
        schoolName: effectiveSchoolName,
        schoolAddress: effectiveSchoolAddress,
        preparedBy,
        schoolLogoDataUrl: url || schoolLogoDataUrl || undefined,
      };
    } catch {
      return printMeta;
    }
  };

  const getActivePrintHtml = (
    metaOverride = printMeta
  ): { html: string; file: string } => {
    if (activeTab === 'worksheets' && activeWs) {
      return {
        html: buildWorksheetPrintHtml(pack, activeWs, metaOverride),
        file: `${pkg.lessonId}-worksheet-${activeWs.worksheetNumber}.html`,
      };
    }
    if (activeTab === 'dictionary') {
      return {
        html: buildDictionaryPrintHtml(pack, metaOverride),
        file: `${pkg.lessonId}-bilingual-dictionary.html`,
      };
    }
    if (activeTab === 'reading_sheet') {
      return {
        html: buildReadingSheetPrintHtml(pack, metaOverride),
        file: `${pkg.lessonId}-${pack.readingSheet.format}-sheet.html`,
      };
    }
    if (activeTab === 'project') {
      return {
        html: buildProjectPrintHtml(pack, metaOverride),
        file: `${pkg.lessonId}-lesson-project.html`,
      };
    }
    return {
      html: buildAnswerKeyPrintHtml(pack, metaOverride),
      file: `${pkg.lessonId}-answer-key.html`,
    };
  };

  const evaluateQuestionCorrect = (q: WorksheetQuestion, st: SavedWorksheetState): boolean | null => {
    if (q.type === 'drawing') {
      return (st.answers[q.id] || '').trim().length > 0 ? true : false;
    }
    if (q.type === 'oral') {
      return st.oralDone[q.id] ? true : false;
    }
    if (q.type === 'matching' && q.matchPairs?.length) {
      const m = st.matchDrafts[q.id] || {};
      return q.matchPairs.every((p) => normalizeAns(m[p.left] || '') === normalizeAns(p.right));
    }
    const val = (st.answers[q.id] || '').trim();
    if (!val) return false;
    if (q.type === 'short_answer') {
      const pool = [q.correctAnswer || '', ...(q.acceptedAnswers || [])]
        .map(normalizeAns)
        .filter(Boolean);
      if (pool.includes(normalizeAns(val))) return true;
      return val.length >= 2 ? true : null;
    }
    const pool = [q.correctAnswer || '', ...(q.acceptedAnswers || [])]
      .map(normalizeAns)
      .filter(Boolean);
    return pool.length > 0 ? pool.includes(normalizeAns(val)) : true;
  };

  const handleCheckWorksheet = () => {
    if (!activeWs) return;
    let earned = 0;
    let maxScore = 0;
    activeWs.questions.forEach((q) => {
      const m = q.marks || 1;
      maxScore += m;
      const res = evaluateQuestionCorrect(q, currentWsState);
      if (res === true) earned += m;
      else if (res === null) earned += Math.ceil(m / 2);
    });
    updateWsState(activeWs.id, (prev) => ({
      ...prev,
      checked: true,
      score: earned,
      maxScore,
    }));
  };

  const handleResetWorksheet = () => {
    if (!activeWs) return;
    updateWsState(activeWs.id, () => ({
      answers: {},
      matchDrafts: {},
      oralDone: {},
      checked: false,
      score: 0,
      maxScore: 0,
    }));
    setRevealedHints({});
    setRevealedAnswers({});
  };

  const fullReadingNarration = useMemo(() => {
    return pack.readingSheet.sections
      .map((s) => `${s.text}.`)
      .join(' ');
  }, [pack.readingSheet.sections]);

  const tabItems: Array<{ id: PackTab; labelEn: string; labelKn: string; icon: React.ReactNode }> = [
    {
      id: 'worksheets',
      labelEn: `Worksheets (${pack.worksheets.length})`,
      labelKn: `ಕಾರ್ಯಪತ್ರಗಳು (${pack.worksheets.length})`,
      icon: <ClipboardList className="h-4 w-4" />,
    },
    {
      id: 'dictionary',
      labelEn: `Bilingual Dictionary`,
      labelKn: `ದ್ವಿಭಾಷಾ ಪದಕೋಶ`,
      icon: <Languages className="h-4 w-4" />,
    },
    {
      id: 'reading_sheet',
      labelEn: pack.readingSheet.format === 'poem' ? 'Poem Sheet' : 'Prose Sheet',
      labelKn: pack.readingSheet.format === 'poem' ? 'ಪದ್ಯದ ಹಾಳೆ' : 'ಪಾಠದ ಹಾಳೆ',
      icon: <FileText className="h-4 w-4" />,
    },
    {
      id: 'project',
      labelEn: 'Lesson Project',
      labelKn: 'ಯೋಜನಾ ಕಾರ್ಯ',
      icon: <Palette className="h-4 w-4" />,
    },
    {
      id: 'answer_key',
      labelEn: 'Answer Key',
      labelKn: 'ಉತ್ತರ ಸೂಚಿ',
      icon: <KeyRound className="h-4 w-4" />,
    },
  ];

  const completedWorksheetsCount = pack.worksheets.filter((w) => wsStates[w.id]?.checked).length;

  return (
    <div className="space-y-5">
      {/* HERO HEADER — common app navy/sky/gold theme */}
      <div className="rounded-3xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <KarnatakaSchoolSealLogo schoolName={effectiveSchoolName} size={86} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B4A73]">
                {pack.classLabel} · {pack.subjectLabel} · {pack.titleEn}
              </p>
              <h2
                className={`mt-0.5 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl ${
                  isKn ? 'student-kn' : 'sh-display'
                }`}
              >
                {isKn
                  ? 'ಕಾರ್ಯಪತ್ರಗಳು (Worksheets)'
                  : 'Worksheets'}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#5B6B85]">
                {isKn
                  ? 'ಪಠ್ಯಪುಸ್ತಕದಲ್ಲಿ ಕಲಿತ ಪ್ರತಿಯೊಂದು ಅಂಶವನ್ನು ಪರೀಕ್ಷಿಸಲು ಮುದ್ರಿಸಬಹುದಾದ ಕಾರ್ಯಪತ್ರಗಳು, ಚಿತ್ರ ಪದಕೋಶ, ಪದ್ಯ/ಪಾಠ ಹಾಳೆ, ಯೋಜನಾ ಕಾರ್ಯ ಮತ್ತು ಉತ್ತರ ಸೂಚಿ.'
                  : 'Test everything learned in the textbook — A4 printable & online worksheets, picture glossary, poem/story sheet, project work, and answer key.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const freshMeta = await resolveFreshPrintMeta();
                const { html, file } = getActivePrintHtml(freshMeta);
                void downloadPdfFromHtml(file, html);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#0B3C7D] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#093268] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>{isKn ? 'PDF ಡೌನ್‌ಲೋಡ್' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const freshMeta = await resolveFreshPrintMeta();
                printHtmlViaIframe(getActivePrintHtml(freshMeta).html);
              }}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#0B3C7D] bg-white px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#EEF5FF] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>{isKn ? 'ಪ್ರಿಂಟ್' : 'Print'}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const freshMeta = await resolveFreshPrintMeta();
                const { html, file } = getActivePrintHtml(freshMeta);
                downloadHtmlFile(file, html);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-[#D9E6F5] bg-white px-3.5 py-2.5 text-xs font-extrabold text-[#5B6B85] transition hover:bg-[#EEF5FF] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>HTML</span>
            </button>
          </div>
        </div>

        {/* Optional School / Teacher Header Fields for Printouts */}
        <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#D9E6F5] bg-white p-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={schoolName}
            onChange={(e) => handleSchoolNameChange(e.target.value)}
            placeholder={isKn ? 'ಶಾಲೆಯ ಹೆಸರು (ಮುದ್ರಣಕ್ಕೆ)' : 'School Name (for A4 print header)'}
            className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
          />
          <input
            type="text"
            maxLength={300}
            value={schoolAddress}
            onChange={(e) => handleSchoolAddressChange(e.target.value)}
            placeholder="Taluk-... Education District-..."
            className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
          />
          <input
            type="text"
            value={preparedBy}
            onChange={(e) => setPreparedBy(e.target.value)}
            placeholder={isKn ? 'ಶಿಕ್ಷಕರ ಹೆಸರು (ಐಚ್ಛಿಕ)' : 'Prepared by (Teacher Name)'}
            className="rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3 py-2 text-xs font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                const freshMeta = await resolveFreshPrintMeta();
                void downloadPdfFromHtml(
                  `${pkg.lessonId}-all-5-worksheets.pdf`,
                  buildAllWorksheetsPrintHtml(pack, freshMeta)
                );
              }}
              className="flex-1 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-white transition hover:bg-[#093268] cursor-pointer"
            >
              {isKn ? 'ಎಲ್ಲಾ 5 ಕಾರ್ಯಪತ್ರ PDF' : 'All 5 WS PDF'}
            </button>
            <button
              type="button"
              onClick={async () => {
                const freshMeta = await resolveFreshPrintMeta();
                printHtmlViaIframe(buildAllWorksheetsPrintHtml(pack, freshMeta));
              }}
              className="rounded-xl border border-[#D9E6F5] bg-[#EEF5FF] px-3 py-2 text-xs font-extrabold text-[#0B3C7D] transition hover:bg-[#DCEBFF] cursor-pointer"
            >
              {isKn ? 'Print' : 'Print'}
            </button>
          </div>
        </div>

        {/* 5 MAIN TAB PILLS */}
        <div
          role="tablist"
          aria-label="Worksheets sections"
          className="flex flex-wrap items-center gap-2 border-t border-[#D9E6F5] pt-3"
        >
          {tabItems.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-extrabold transition ${
                  active
                    ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                    : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#EEF5FF]'
                }`}
              >
                <span className={active ? 'text-[#FFC93C]' : 'text-[#1B5FB0]'}>{tab.icon}</span>
                <span className={isKn ? 'student-kn' : ''}>{isKn ? tab.labelKn : tab.labelEn}</span>
              </button>
            );
          })}
          {completedWorksheetsCount > 0 && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#EEF5FF] border border-[#B9D5F7] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
              <Star className="h-3.5 w-3.5 fill-[#FFC93C] text-[#8A5A00]" />
              {completedWorksheetsCount}/{pack.worksheets.length} {isKn ? 'ಪೂರ್ಣ' : 'Solved'}
            </span>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: 5 PRINTABLE + ONLINE-SOLVABLE WORKSHEETS                       */}
      {/* ===================================================================== */}
      {activeTab === 'worksheets' && activeWs && (
        <div className="space-y-4">
          {/* Worksheet Selector Pills + Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {pack.worksheets.map((ws, idx) => {
                const isSelected = idx === activeWsIndex;
                const solved = wsStates[ws.id]?.checked;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => setActiveWsIndex(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                      isSelected
                        ? 'border-[#0B3C7D] bg-[#FFC93C] text-[#0B3C7D] shadow-sm'
                        : solved
                          ? 'border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                          : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
                    }`}
                  >
                    {solved && <CheckCircle2 className="h-3.5 w-3.5 text-[#2E9E4A]" />}
                    <span>{isKn ? `ಕಾರ್ಯಪತ್ರ ${ws.worksheetNumber}` : `WS ${ws.worksheetNumber}`}</span>
                    <span className="opacity-70">· {ws.badgeEn.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex rounded-2xl border-2 border-[#D9E6F5] bg-white p-1">
              <button
                type="button"
                onClick={() => setWsViewMode('solve')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  wsViewMode === 'solve' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                }`}
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>{isKn ? 'ಇಲ್ಲಿಯೇ ಬಿಡಿಸಿ' : 'Solve Online'}</span>
              </button>
              <button
                type="button"
                onClick={() => setWsViewMode('preview')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  wsViewMode === 'preview' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{isKn ? 'Print Preview' : 'Print Sheet'}</span>
              </button>
            </div>
          </div>

          {/* Printable Paper Sheet Frame (Matches Screenshot Aesthetic) */}
          <div className="space-y-5 rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 shadow-sm sm:p-7">
            {/* Print-style Centered School Header (Logo -> Name -> Address) */}
            <SchoolDocumentHeader
              variant="paper"
              schoolName={effectiveSchoolName}
              schoolAddress={effectiveSchoolAddress}
              subtitle={isKn ? `ಕಾರ್ಯಪತ್ರ ${activeWs.worksheetNumber}` : `Worksheet ${activeWs.worksheetNumber}`}
              metaLine={`${pack.classLabel} · ${pack.subjectLabel} · ${pack.titleEn}${preparedBy.trim() ? ` · Prepared by: ${preparedBy.trim()}` : ''}`}
              logoSize={84}
            />

            {wsViewMode === 'preview' && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] p-3 text-xs font-extrabold text-[#0B3C7D] sm:grid-cols-4">
                <div>Student Name:<div className="mt-3 border-b border-dashed border-[#5B6B85]" /></div>
                <div>Class · Section:<div className="mt-3 border-b border-dashed border-[#5B6B85]" /></div>
                <div>Roll No.:<div className="mt-3 border-b border-dashed border-[#5B6B85]" /></div>
                <div>Date:<div className="mt-3 border-b border-dashed border-[#5B6B85]" /></div>
              </div>
            )}

            {/* Worksheet Title Banner */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-l-4 border-[#0B3C7D] bg-[#EEF5FF] px-4 py-3">
                <div>
                  <h4 className={`text-lg font-extrabold text-[#0B3C7D] ${wsIsKn ? 'student-kn' : ''}`}>
                    {wsIsKn ? activeWs.titleKn : activeWs.titleEn}
                  </h4>
                  <p className={`text-xs font-bold text-[#2B4A73] ${wsIsKn ? 'student-kn' : ''}`}>
                    {wsIsKn ? activeWs.instructionsKn : activeWs.instructionsEn}
                  </p>
                </div>
                <span className="rounded-xl border-2 border-[#0B3C7D] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#0B3C7D]">
                  {wsIsKn ? `ಅಂಕ: ___ / ${activeWs.totalMarks}` : `Marks: ___ / ${activeWs.totalMarks}`}
                </span>
              </div>

              {(activeWs.learningObjectiveEn || activeWs.learningObjectiveKn) && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] px-3.5 py-2 text-xs font-bold text-[#0B3C7D]">
                  <span className="rounded-md bg-[#FFC93C] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#0B3C7D]">
                    {wsIsKn ? 'ಕಲಿಕಾ ಗುರಿ' : 'Learning Goal'}
                  </span>
                  <span className={wsIsKn ? 'student-kn' : ''}>
                    {wsIsKn
                      ? activeWs.learningObjectiveKn || activeWs.learningObjectiveEn
                      : activeWs.learningObjectiveEn}
                  </span>
                </div>
              )}
            </div>

            {/* Word Box (if available) */}
            {activeWs.wordBank && activeWs.wordBank.length > 0 && (
              <div className="rounded-2xl border-2 border-dashed border-[#FFC93C] bg-[#FFFDF4] p-3.5">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
                  {wsIsKn ? 'ಪದಗಳ ಪೆಟ್ಟಿಗೆ:' : 'Word Box:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeWs.wordBank.map((w) => (
                    <span
                      key={w}
                      className="rounded-xl border border-[#F5D06B] bg-white px-3 py-1 text-sm font-extrabold text-[#0B3C7D]"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Score Celebration Banner after Check */}
            {currentWsState.checked && wsViewMode === 'solve' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#7BD389] bg-gradient-to-r from-[#E3F6E7] via-[#F2FFF4] to-[#FFFDF0] p-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#FFC93C] text-[#0B3C7D] shadow-xs">
                    <Star className="h-6 w-6 fill-[#0B3C7D]" />
                  </div>
                  <div>
                    <p className="text-base font-extrabold text-[#14532D]">
                      {isKn
                        ? `ಶಹಬ್ಬಾಶ್! ನಿಮ್ಮ ಅಂಕ: ${currentWsState.score} / ${currentWsState.maxScore}`
                        : `Awesome Job! Score: ${currentWsState.score} / ${currentWsState.maxScore}`}
                    </p>
                    <p className="text-xs font-bold text-[#2E7D32]">
                      {isKn
                        ? 'ಉತ್ತರಗಳನ್ನು ಕೆಳಗೆ ಪರಿಶೀಲಿಸಿ, ತಪ್ಪುಗಳಿದ್ದರೆ ಸರಿಪಡಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ!'
                        : 'Check green & red highlights below. Fix any tricky ones and try again!'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetWorksheet}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0B3C7D] bg-white px-3 py-2 text-xs font-extrabold text-[#0B3C7D]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isKn ? 'ಮತ್ತೆ ಬಿಡಿಸಿ' : 'Try Again'}</span>
                </button>
              </div>
            )}

            {/* Questions List */}
            <div className="space-y-4">
              {activeWs.questions.map((q, qIdx) => {
                const prevSec = qIdx > 0 ? activeWs.questions[qIdx - 1]?.sectionCode : '';
                const showSecBar = Boolean(q.sectionCode && q.sectionCode !== prevSec);
                const prompt = wsIsKn && q.promptKn ? q.promptKn : q.prompt;
                const val = currentWsState.answers[q.id] || '';
                const result = currentWsState.checked
                  ? evaluateQuestionCorrect(q, currentWsState)
                  : undefined;

                return (
                  <React.Fragment key={q.id}>
                    {showSecBar && (
                      <div className="rounded-xl bg-[#0B3C7D] px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-white shadow-xs sm:text-sm">
                        {wsIsKn
                          ? q.sectionTitleKn || q.sectionTitleEn || `Section ${q.sectionCode}`
                          : q.sectionTitleEn || `Section ${q.sectionCode}`}
                      </div>
                    )}
                    <div
                      className={`rounded-2xl border-2 p-4 transition ${
                        result === true
                          ? 'border-[#2E9E4A] bg-[#F2FFF4]'
                          : result === false
                            ? 'border-[#E4572E]/60 bg-[#FFF8F6]'
                            : 'border-[#D9E6F5] bg-[#F4F9FF]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-start gap-2.5">
                          <span className="sh-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#FFC93C] text-xs font-extrabold text-[#0B3C7D]">
                            Q{q.number}
                          </span>
                          {q.visualKey && !q.imageUrl && (
                            <PictureBadge
                              visualKey={q.visualKey}
                              size="md"
                              className="shrink-0"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-extrabold text-[#0B3C7D] sm:text-base ${wsIsKn ? 'student-kn' : ''}`}>
                              {prompt}
                            </p>
                            {wsViewMode === 'solve' && (
                              <div className="mt-1.5">
                                <QuestionListenButton text={prompt} preferKannada={wsIsKn} compact />
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="rounded-lg border border-[#D9E6F5] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D]">
                          {q.marks} {q.marks === 1 ? (isKn ? 'ಅಂಕ' : 'Mark') : isKn ? 'ಅಂಕಗಳು' : 'Marks'}
                        </span>
                      </div>

                      {q.imageUrl && (
                        <div className="mt-3">
                          <SafeImage
                            src={q.imageUrl}
                            alt={`Question ${q.number}`}
                            className="max-h-40 rounded-xl border border-[#D9E6F5] bg-white object-contain p-1"
                          />
                        </div>
                      )}

                      {/* Preview vs Online Interactive Controls */}
                      {wsViewMode === 'preview' ? (
                        <div className="mt-3">
                          {(q.type === 'mcq' || q.type === 'true_false') && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {(q.options || ['True', 'False']).map((opt) => (
                                <div
                                  key={opt}
                                  className="flex items-center gap-2 rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]"
                                >
                                  <span className="inline-block h-4 w-4 shrink-0 rounded border-2 border-[#0B3C7D]" />
                                  <span>{opt}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {q.type === 'spelling' && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <div className="flex min-h-11 items-center rounded-xl border-2 border-dashed border-[#8FAFD4] bg-white px-3.5 text-lg font-extrabold tracking-widest text-[#A9C0DC]">
                                {q.correctAnswer || ''}
                              </div>
                              <div className="min-h-11 rounded-xl border-2 border-dashed border-[#8FAFD4] bg-white px-3.5" />
                            </div>
                          )}
                          {q.type === 'fill_blank' && (
                            <div className="mt-2 h-8 border-b-2 border-dashed border-[#5B6B85]" />
                          )}
                          {q.type === 'short_answer' && (
                            <div className="mt-2 h-8 border-b-2 border-dashed border-[#5B6B85]" />
                          )}
                          {q.type === 'matching' && q.matchPairs && (
                            <div className="grid grid-cols-2 gap-3 text-xs font-bold">
                              <div className="space-y-1.5">
                                {q.matchPairs.map((p, i) => (
                                  <div key={p.left} className="rounded-lg border border-[#D9E6F5] bg-white p-2">
                                    {i + 1}. {p.left}
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-1.5">
                                {[...q.matchPairs].reverse().map((p, i) => (
                                  <div key={p.right} className="rounded-lg border border-[#D9E6F5] bg-white p-2">
                                    {String.fromCharCode(97 + i)}) {p.right}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {q.type === 'drawing' && (
                            <div className="grid h-36 place-items-center rounded-2xl border-2 border-dashed border-[#0B3C7D] bg-white text-xs font-bold text-[#5B6B85]">
                              {isKn ? 'ಇಲ್ಲಿ ಚಿತ್ರ ಬಿಡಿಸಿ ಮತ್ತು ಬಣ್ಣ ತುಂಬಿ' : 'Draw and colour here'}
                            </div>
                          )}
                          {q.type === 'oral' && (
                            <p className="text-xs font-bold text-[#2B4A73]">
                              ★ {isKn ? 'ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ: ☐ ಚೆನ್ನಾಗಿ ಹೇಳಿದೆ   ☐ ಒಳ್ಳೆಯ ಪ್ರಯತ್ನ' : 'Oral Check: ☐ Spoke Clearly   ☐ Good Try!'}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="mt-3 space-y-2.5">
                          {(q.type === 'mcq' || q.type === 'true_false') && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {(q.options || ['True', 'False']).map((opt) => {
                                const picked = normalizeAns(val) === normalizeAns(opt);
                                const isRightOpt =
                                  q.correctAnswer &&
                                  normalizeAns(opt) === normalizeAns(q.correctAnswer);
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() =>
                                      updateWsState(activeWs.id, (prev) => ({
                                        ...prev,
                                        answers: { ...prev.answers, [q.id]: opt },
                                      }))
                                    }
                                    className={`rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-extrabold transition ${
                                      currentWsState.checked && isRightOpt
                                        ? 'border-[#2E9E4A] bg-[#D8F3DC] text-[#0B3C7D]'
                                        : picked
                                          ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white'
                                          : 'border-[#D9E6F5] bg-white text-[#1D2B45] hover:border-[#0B3C7D]'
                                    }`}
                                  >
                                    {picked && !currentWsState.checked ? '✓ ' : ''}
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {(q.type === 'fill_blank' || q.type === 'spelling') && (
                            <div className="space-y-2">
                              {q.type === 'spelling' && q.correctAnswer && (
                                <p className="text-xs font-extrabold tracking-widest text-[#5B6B85]">
                                  {isKn ? 'ನೋಡಿ ಬರೆಯಿರಿ: ' : 'Trace / Copy: '}
                                  <span className="rounded-lg border border-dashed border-[#D9E6F5] bg-white px-2.5 py-0.5 text-sm text-[#0B3C7D]">
                                    {q.correctAnswer}
                                  </span>
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) =>
                                    updateWsState(activeWs.id, (prev) => ({
                                      ...prev,
                                      answers: { ...prev.answers, [q.id]: e.target.value },
                                    }))
                                  }
                                  placeholder={
                                    q.type === 'spelling'
                                      ? isKn
                                        ? 'ಪದವನ್ನು ಸರಿಯಾಗಿ ಇಲ್ಲಿ ಬರೆಯಿರಿ...'
                                        : 'Type the word cleanly here...'
                                      : isKn
                                        ? 'ನಿಮ್ಮ ಉತ್ತರ ಇಲ್ಲಿ ಬರೆಯಿರಿ...'
                                        : 'Type the missing word here...'
                                  }
                                  className="min-w-[200px] flex-1 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2.5 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                                />
                                <VoiceTypingButton
                                  currentValue={val}
                                  onChange={(nextVal) =>
                                    updateWsState(activeWs.id, (prev) => ({
                                      ...prev,
                                      answers: { ...prev.answers, [q.id]: nextVal },
                                    }))
                                  }
                                  defaultLang={isKn ? 'kn-IN' : 'en-IN'}
                                  isKannada={isKn}
                                  compact
                                />
                              </div>
                            </div>
                          )}

                        {q.type === 'matching' && q.matchPairs && (
                          <div className="space-y-2">
                            {q.matchPairs.map((pair) => {
                              const pickedRight = currentWsState.matchDrafts[q.id]?.[pair.left] || '';
                              return (
                                <div
                                  key={pair.left}
                                  className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[#D9E6F5] bg-white p-2.5 sm:grid-cols-2"
                                >
                                  <span className="text-sm font-extrabold text-[#0B3C7D]">{pair.left}</span>
                                  <select
                                    value={pickedRight}
                                    onChange={(e) =>
                                      updateWsState(activeWs.id, (prev) => ({
                                        ...prev,
                                        matchDrafts: {
                                          ...prev.matchDrafts,
                                          [q.id]: {
                                            ...(prev.matchDrafts[q.id] || {}),
                                            [pair.left]: e.target.value,
                                          },
                                        },
                                      }))
                                    }
                                    className="rounded-lg border-2 border-[#D9E6F5] bg-[#F8FBFF] px-3 py-2 text-xs font-bold text-[#1D2B45]"
                                  >
                                    <option value="">
                                      {wsIsKn ? '-- ಸರಿಯಾದ ಜೋಡಿ ಆರಿಸಿ --' : '-- Choose matching pair --'}
                                    </option>
                                    {q.matchPairs!.map((cand) => (
                                      <option key={cand.right} value={cand.right}>
                                        {cand.right}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {q.type === 'short_answer' && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                updateWsState(activeWs.id, (prev) => ({
                                  ...prev,
                                  answers: { ...prev.answers, [q.id]: e.target.value },
                                }))
                              }
                              placeholder={wsIsKn ? 'ಒಂದು ಪದ ಅಥವಾ ಚಿಕ್ಕ ಉತ್ತರ ಬರೆಯಿರಿ...' : 'Write 1 word or short phrase...'}
                              className="w-full rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2.5 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
                            />
                            <VoiceTypingButton
                              currentValue={val}
                              onChange={(nextVal) =>
                                updateWsState(activeWs.id, (prev) => ({
                                  ...prev,
                                  answers: { ...prev.answers, [q.id]: nextVal },
                                }))
                              }
                              defaultLang={wsIsKn ? 'kn-IN' : 'en-IN'}
                              isKannada={wsIsKn}
                              compact
                            />
                          </div>
                        )}

                        {q.type === 'oral' && (
                          <button
                            type="button"
                            onClick={() =>
                              updateWsState(activeWs.id, (prev) => ({
                                ...prev,
                                oralDone: { ...prev.oralDone, [q.id]: !prev.oralDone[q.id] },
                              }))
                            }
                            className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                              currentWsState.oralDone[q.id]
                                ? 'border-[#2E9E4A] bg-[#2E9E4A] text-white'
                                : 'border-[#FFC93C] bg-[#FFFDF4] text-[#0B3C7D] hover:bg-[#FFC93C]'
                            }`}
                          >
                            <Star className={`h-4 w-4 ${currentWsState.oralDone[q.id] ? 'fill-[#FFC93C] text-[#FFC93C]' : ''}`} />
                            <span>
                              {currentWsState.oralDone[q.id]
                                ? wsIsKn
                                  ? 'ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿದೆ! ⭐'
                                  : 'I Said It Out Loud! ⭐'
                                : wsIsKn
                                  ? 'ನಾನು ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿದೆ — ಸ್ಟಾರ್ ಪಡೆಯಿರಿ'
                                  : 'Tap After Saying It Out Loud!'}
                            </span>
                          </button>
                        )}

                        {q.type === 'drawing' && (
                          <div className="space-y-2 rounded-2xl border-2 border-dashed border-[#0B3C7D] bg-[#F4F9FF] p-3">
                            <p className="text-xs font-bold text-[#0B3C7D]">
                              {wsIsKn
                                ? 'ನಿಮ್ಮ ನೋಟ್‌ಬುಕ್ ಅಥವಾ ಪ್ರಿಂಟ್ ಹಾಳೆಯಲ್ಲಿ ಚಿತ್ರ ಬಿಡಿಸಿ, ಕೆಳಗೆ ನೀವು ಏನು ಬಿಡಿಸಿದಿರಿ ಎಂದು ಬರೆಯಿರಿ:'
                                : 'Draw on paper or your printed sheet, then write what you drew below:'}
                            </p>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) =>
                                updateWsState(activeWs.id, (prev) => ({
                                  ...prev,
                                  answers: { ...prev.answers, [q.id]: e.target.value },
                                }))
                              }
                              placeholder={isKn ? 'ಉದಾ: ನಾನು ಮರ ಮತ್ತು ಕೋತಿಯನ್ನು ಬಿಡಿಸಿದೆ!' : 'e.g., I drew a mango tree and a happy duck!'}
                              className="w-full rounded-xl border border-[#D9E6F5] bg-white px-3 py-2 text-sm font-bold text-[#1D2B45]"
                            />
                          </div>
                        )}

                        {currentWsState.checked && result === false && q.correctAnswer && (
                          <p className="rounded-lg bg-[#FFFBEB] px-3 py-1.5 text-xs font-extrabold text-[#8A5A00]">
                            {wsIsKn ? 'ಸರಿಯಾದ ಉತ್ತರ: ' : 'Correct Answer: '}
                            {q.correctAnswer}
                          </p>
                        )}

                        {/* Hidden-by-default Clue & Answer helper controls for self-learning */}
                        <div className="print:hidden space-y-2 border-t border-[#E6EFF9] pt-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                                revealedHints[q.id]
                                  ? 'border-[#D9A728] bg-[#FEF3C7] text-[#78350F]'
                                  : 'border-[#FFC93C] bg-[#FFFDF4] text-[#8A5A00] hover:bg-[#FEF3C7]'
                              }`}
                            >
                              <Lightbulb className="h-3.5 w-3.5" />
                              <span>
                                {revealedHints[q.id]
                                  ? wsIsKn
                                    ? 'ಸುಳಿವು ಮರೆಮಾಡಿ'
                                    : 'Hide Clue'
                                  : wsIsKn
                                    ? 'ಸುಳಿವು (Clue)'
                                    : 'Need a Clue?'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setRevealedAnswers((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition ${
                                revealedAnswers[q.id]
                                  ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                                  : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#EEF5FF]'
                              }`}
                            >
                              {revealedAnswers[q.id] ? (
                                <EyeOff className="h-3.5 w-3.5" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {revealedAnswers[q.id]
                                  ? wsIsKn
                                    ? 'ಉತ್ತರ ಮರೆಮಾಡಿ'
                                    : 'Hide Answer'
                                  : wsIsKn
                                    ? 'ಉತ್ತರ ತೋರಿಸಿ'
                                    : 'Show Answer'}
                              </span>
                            </button>
                          </div>

                          {revealedHints[q.id] && (
                            <div
                              className={`rounded-xl border border-[#FFC93C] bg-[#FFFBEB] px-3.5 py-2 text-xs font-bold text-[#78350F] ${
                                wsIsKn ? 'student-kn' : ''
                              }`}
                            >
                              <span className="mr-1 font-extrabold">
                                {wsIsKn ? 'ಸುಳಿವು:' : 'Clue:'}
                              </span>
                              {buildWorksheetClue(q, wsIsKn)}
                            </div>
                          )}

                          {revealedAnswers[q.id] && (
                            <div
                              className={`rounded-xl border border-[#86EFAC] bg-[#EEF5FF] px-3.5 py-2 text-xs font-extrabold text-[#14532D] ${
                                wsIsKn ? 'student-kn' : ''
                              }`}
                            >
                              <span className="mr-1">
                                {wsIsKn ? 'ಉತ್ತರ:' : 'Answer:'}
                              </span>
                              {q.type === 'matching' && q.matchPairs?.length ? (
                                <ul className="mt-1 space-y-0.5 font-bold">
                                  {q.matchPairs.map((pair, pi) => (
                                    <li key={pair.left}>
                                      {pi + 1}. {pair.left} → {pair.right}
                                    </li>
                                  ))}
                                </ul>
                              ) : q.correctAnswer ? (
                                <span>{q.correctAnswer}</span>
                              ) : q.type === 'drawing' ? (
                                <span className="font-bold">
                                  {wsIsKn
                                    ? 'ಈ ಪ್ರಶ್ನೆಗೆ ನಿಮ್ಮ ಸೃಜನಶೀಲ ಚಿತ್ರವೇ ಉತ್ತರ!'
                                    : 'Your own neat drawing from the lesson is the right answer!'}
                                </span>
                              ) : q.type === 'oral' ? (
                                <span className="font-bold">
                                  {wsIsKn
                                    ? 'ಶಿಕ್ಷಕರು ಅಥವಾ ಪೋಷಕರ ಮುಂದೆ ಸ್ಪಷ್ಟವಾಗಿ ಗಟ್ಟಿಯಾಗಿ ಹೇಳಿ.'
                                    : 'Speak the lesson words clearly aloud to your teacher or parent.'}
                                </span>
                              ) : (
                                <span className="font-bold">
                                  {wsIsKn
                                    ? 'ಪಾಠದ ಪ್ರಕಾರ ಸರಿಯಾದ ಉತ್ತರ ಬರೆಯಿರಿ.'
                                    : 'Write the matching word or line from the lesson.'}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Bottom Check & Print Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EFF9] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void downloadPdfFromHtml(
                      `${pkg.lessonId}-worksheet-${activeWs.worksheetNumber}.pdf`,
                      buildWorksheetPrintHtml(pack, activeWs, printMeta)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#FFC93C]" />
                  <span>{isKn ? 'ಈ ಕಾರ್ಯಪತ್ರ PDF' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => printHtmlViaIframe(buildWorksheetPrintHtml(pack, activeWs, printMeta))}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#D9E6F5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D] cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>{isKn ? 'ಈ ಕಾರ್ಯಪತ್ರ Print' : 'Print'}</span>
                </button>
              </div>

              {wsViewMode === 'solve' && (
                <button
                  type="button"
                  onClick={handleCheckWorksheet}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#0B3C7D] px-6 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#093268]"
                >
                  <Sparkles className="h-4 w-4 text-[#FFC93C]" />
                  <span>{isKn ? 'ನನ್ನ ಉತ್ತರ ಪರಿಶೀಲಿಸಿ!' : 'Check My Answers & Get Stars!'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: BILINGUAL DICTIONARY (SEARCH + LISTEN + SPELL + PRINT)         */}
      {/* ===================================================================== */}
      {activeTab === 'dictionary' && (
        <div className="sh-card space-y-4 border-2 border-[#D9E6F5] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className={`text-xl font-extrabold text-[#0B3C7D] ${isKn ? 'student-kn' : 'sh-display'}`}>
                {isKn ? 'ದ್ವಿಭಾಷಾ ಚಿತ್ರ ಪದಕೋಶ (Dictionary)' : 'Bilingual Picture Dictionary · ಪದಕೋಶ'}
              </h3>
              <p className="text-xs font-bold text-[#5B6B85]">
                {pack.dictionary.length} {isKn ? 'ಹೊಸ ಪದಗಳು, ಅರ್ಥಗಳು ಮತ್ತು ಉಚ್ಚಾರಣೆ' : 'words with meanings, pictures, listen & spelling!'}
              </p>
            </div>
            <div className="relative min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B85]" />
              <input
                type="text"
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                placeholder={isKn ? 'ಪದ ಹುಡುಕಿ...' : 'Search word...'}
                className="w-full rounded-xl border-2 border-[#D9E6F5] bg-[#F8FBFF] py-2 pl-9 pr-3 text-sm font-bold text-[#1D2B45] focus:border-[#0B3C7D] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDict.map((entry) => {
              const letters = splitGraphemesSafe(entry.word);
              const isSpelling = spellingId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#FCFEFF] p-4 transition hover:border-[#0B3C7D]"
                >
                  <div className="flex items-start gap-3">
                    {entry.imageUrl ? (
                      <SafeImage
                        src={entry.imageUrl}
                        alt={entry.word}
                        className="h-16 w-16 shrink-0 rounded-xl border border-[#E6EFF9] bg-white object-cover"
                      />
                    ) : (
                      <PictureBadge
                        textHint={`${entry.word} ${entry.kannadaWord || ''} ${entry.meaningEn || ''} ${entry.meaningKn || ''}`}
                        size="lg"
                        className="!h-16 !w-16"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-1">
                        <h4 className="text-base font-extrabold text-[#0B3C7D]">{entry.word}</h4>
                        <span className="rounded-md bg-[#FFC93C]/50 px-1.5 py-0.5 text-[10px] font-extrabold text-[#0B3C7D]">
                          {entry.letterGroup}
                        </span>
                      </div>
                      {entry.kannadaWord && entry.kannadaWord !== entry.word && (
                        <p className="student-kn text-sm font-extrabold text-[#8A5A00]">
                          {entry.kannadaWord}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-bold text-[#3D5270]">{entry.meaningEn}</p>
                      {entry.meaningKn && entry.meaningKn !== entry.meaningEn && (
                        <p className="student-kn text-xs font-semibold text-[#5B6B85]">
                          {entry.meaningKn}
                        </p>
                      )}
                    </div>
                  </div>

                  {isSpelling && (
                    <div className="flex flex-wrap gap-1 rounded-xl bg-[#FFFBEB] p-2">
                      {letters.map((ch, idx) => (
                        <span
                          key={`${ch}-${idx}`}
                          className={`rounded-lg px-2 py-0.5 text-sm font-extrabold transition ${
                            idx === spellIdx
                              ? 'scale-110 bg-[#0B3C7D] text-[#FFC93C]'
                              : idx < spellIdx
                                ? 'bg-[#E3F6E7] text-[#14532D]'
                                : 'bg-white text-[#5B6B85]'
                          }`}
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  )}

                  {entry.exampleEn && (
                    <p className="rounded-xl bg-[#F4F9FF] px-3 py-1.5 text-xs italic font-semibold text-[#3D5270]">
                      “{entry.exampleEn}”
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    <QuestionListenButton
                      text={`${entry.word}. ${entry.meaningEn}`}
                      textKn={entry.kannadaWord || entry.meaningKn}
                      preferKannada={isKn}
                      compact
                    />
                    <button
                      type="button"
                      onClick={() => triggerSpell(entry.id, entry.word)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D9E6F5] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:border-[#0B3C7D]"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#1B5FB0]" />
                      <span>{isKn ? 'ಅಕ್ಷರ ವಿಭಾಗಿಸಿ' : 'Spell It'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: PROSE / POEM READING SHEET (POSTER + READ ALOUD + PRINT)       */}
      {/* ===================================================================== */}
      {activeTab === 'reading_sheet' && (
        <div className="space-y-5 rounded-3xl border-2 border-[#D9E6F5] bg-[#F4F9FF] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#FFC93C] pb-3">
            <div>
              <span className="inline-block rounded-lg bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#0B3C7D]">
                {pack.readingSheet.format === 'poem'
                  ? wsIsKn
                    ? 'ಪದ್ಯದ ಹಾಳೆ'
                    : 'Poem Reading Sheet'
                  : wsIsKn
                    ? 'ಗದ್ಯ / ಪಾಠದ ಹಾಳೆ'
                    : 'Prose Reading Sheet'}
              </span>
              <h3 className={`mt-1 text-2xl font-extrabold text-[#0B3C7D] ${wsIsKn ? 'student-kn' : 'sh-display'}`}>
                {wsIsKn ? pack.readingSheet.titleKn || pack.readingSheet.titleEn : pack.readingSheet.titleEn}
              </h3>
              {pack.readingSheet.authorName && (
                <p className="text-xs font-bold text-[#8A5A00]">
                  {wsIsKn ? 'ರಚನೆ: ' : 'By: '}
                  {wsIsKn
                    ? pack.readingSheet.authorNameKn || pack.readingSheet.authorName
                    : pack.readingSheet.authorName}
                </p>
              )}
            </div>
            <BookOpen className="h-9 w-9 text-[#0B3C7D]" />
          </div>

          <VoiceReaderBar
            textEn={fullReadingNarration}
            textKn={wsIsKn ? fullReadingNarration : undefined}
            label={wsIsKn ? 'ಸಂಪೂರ್ಣ ಪಾಠ/ಪದ್ಯವನ್ನು ಆಲಿಸಿ' : 'Listen to the Full Sheet'}
            isKannada={wsIsKn}
          />

          <div className="space-y-4">
            {pack.readingSheet.sections.map((sec) => (
              <div
                key={sec.id}
                className="flex flex-col gap-4 rounded-2xl border-2 border-[#D9E6F5] border-l-4 border-l-[#FFC93C] bg-white p-4 sm:flex-row"
              >
                {sec.imageUrl && (
                  <SafeImage
                    src={sec.imageUrl}
                    alt={sec.headingEn}
                    className="h-36 w-full shrink-0 rounded-xl border border-[#E6EFF9] object-contain sm:w-44"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#1B5FB0]">
                      {sec.number}. {isKn && sec.headingKn ? sec.headingKn : sec.headingEn}
                    </h4>
                    {sec.sourcePage && (
                      <span className="rounded-lg bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-extrabold text-[#0B3C7D]">
                        {isKn ? `ಪುಟ ${sec.sourcePage}` : `Page ${sec.sourcePage}`}
                      </span>
                    )}
                  </div>
                  <p className={`whitespace-pre-line text-base font-extrabold leading-relaxed text-[#0B3C7D] ${isKn ? 'student-kn' : ''}`}>
                    {sec.text}
                  </p>
                  {sec.explanationEn && sec.explanationEn !== sec.text && (
                    <p className="text-xs font-semibold text-[#3D5270]">{sec.explanationEn}</p>
                  )}
                  {sec.explanationKn && (
                    <p className="student-kn text-xs font-bold text-[#8A5A00]">{sec.explanationKn}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {pack.readingSheet.sightWords.length > 0 && (
            <div className="rounded-2xl border-2 border-dashed border-[#1B5FB0] bg-[#F4F9FF] p-4">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0B3C7D]">
                {isKn ? 'ಮುಖ್ಯ ಪದಗಳು (Sight Words):' : 'Sight Words to Remember:'}
              </p>
              <div className="flex flex-wrap gap-2">
                {pack.readingSheet.sightWords.map((w) => (
                  <span
                    key={w}
                    className="rounded-xl border border-[#B9D5F7] bg-white px-3 py-1 text-sm font-extrabold text-[#0B3C7D]"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFFBEB] p-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#8A5A00]">
              {isKn ? 'ಪಾಠದ ಸಂದೇಶ (Moral / Takeaway):' : 'What We Learned (Takeaway):'}
            </p>
            <p className={`mt-1 text-sm font-extrabold text-[#1D2B45] ${isKn ? 'student-kn' : ''}`}>
              {isKn ? pack.readingSheet.moralKn : pack.readingSheet.moralEn}
            </p>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: SINGLE LESSON-BASED PROJECT WORK STUDIO (ONLINE + OFFLINE)     */}
      {/* ===================================================================== */}
      {activeTab === 'project' && (
        <LessonProjectStudio
          pack={pack}
          isKn={isKn}
          printMeta={printMeta}
          defaultStudentName={defaultStudentName}
        />
      )}

      {/* ===================================================================== */}
      {/* TAB 5: COMPLETE ANSWER KEY FOR ALL 5 WORKSHEETS                       */}
      {/* ===================================================================== */}
      {activeTab === 'answer_key' && (
        <div className="space-y-4">
          {pack.answerKey.map((sec) => (
            <div key={sec.worksheetId} className="space-y-3 rounded-3xl border-2 border-[#D9E6F5] bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className={`text-base font-extrabold text-[#0B3C7D] ${wsIsKn ? 'student-kn' : ''}`}>
                  {wsIsKn ? sec.titleKn : sec.titleEn}
                </h3>
                <span className="rounded-lg bg-[#EEF5FF] border border-[#B9D5F7] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D]">
                  {sec.totalMarks} {wsIsKn ? 'ಅಂಕಗಳು' : 'Marks'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#EEF5FF] text-[#0B3C7D]">
                      <th className="rounded-tl-lg px-3 py-2 font-extrabold">Q#</th>
                      <th className="px-3 py-2 font-extrabold">{wsIsKn ? 'ಪ್ರಶ್ನೆ' : 'Question'}</th>
                      <th className="px-3 py-2 font-extrabold">{wsIsKn ? 'ಸರಿಯಾದ ಉತ್ತರ' : 'Answer'}</th>
                      <th className="rounded-tr-lg px-3 py-2 text-right font-extrabold">{wsIsKn ? 'ಅಂಕ' : 'Marks'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sec.items.map((it) => (
                      <tr key={it.number} className="border-t border-[#D9E6F5]">
                        <td className="px-3 py-2 font-extrabold text-[#0B3C7D]">Q{it.number}</td>
                        <td className="px-3 py-2 font-semibold text-[#2B4A73]">{it.promptShort}</td>
                        <td className="px-3 py-2 font-extrabold text-[#0B3C7D]">{it.answer}</td>
                        <td className="px-3 py-2 text-right font-bold text-[#5B6B85]">{it.marks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Optional Next Stage Footer */}
      {onContinueNextStage && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#D9E6F5] bg-[#F8FBFF] p-4">
          <span className="text-xs font-bold text-[#5B6B85]">
            {isKn
              ? 'ಕಾರ್ಯಪತ್ರಗಳನ್ನು ಮುದ್ರಿಸಿ ಅಥವಾ ಅಭ್ಯಾಸ ಮಾಡಿ ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ!'
              : 'Solve or print anytime, and jump ahead whenever you are ready!'}
          </span>
          <button
            type="button"
            disabled={!nextStageUnlocked}
            onClick={onContinueNextStage}
            className="inline-flex items-center gap-2 rounded-[14px] bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] transition hover:bg-[#ffd562] disabled:opacity-50"
          >
            <span>{nextStageLabel || (isKn ? 'ಮುಂದಿನ ಹಂತಕ್ಕೆ ಹೋಗಿ' : 'Continue to Next Stage')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
