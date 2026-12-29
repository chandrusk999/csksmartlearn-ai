import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Apple,
  Bird,
  BookOpen,
  Briefcase,
  Bug,
  Carrot,
  Cat,
  Check,
  Cherry,
  Citrus,
  CloudRain,
  Compass,
  Crown,
  CupSoda,
  Dog,
  Droplets,
  Ear,
  Eye,
  Feather,
  Flower,
  Flower2,
  Footprints,
  Glasses,
  Hand,
  Heart,
  Home,
  Layers,
  Leaf,
  Milk,
  Moon,
  Mountain,
  Palette,
  Paintbrush,
  PawPrint,
  RotateCcw,
  Scale,
  Shield,
  ShoppingBag,
  Smile,
  Snowflake,
  Sparkles,
  Square,
  Stethoscope,
  Sun,
  Sunset,
  Tag,
  TreeDeciduous,
  Trees,
  Umbrella,
  User,
  Users,
  Utensils,
  Volume2,
  Waves,
  Wheat,
} from 'lucide-react';
import {
  discoverAvailableVoices,
  getStoredVoicePreferences,
  resolvePreferredVoiceForSlot,
  speakTextWithVoice,
  stopAllVoicePlayback,
  type VoiceServiceStatus,
} from '../../services/voiceService';

export type PictureIconKey =
  | 'apple'
  | 'bird'
  | 'book'
  | 'bag'
  | 'bug'
  | 'carrot'
  | 'cat'
  | 'cherry'
  | 'citrus'
  | 'rain'
  | 'compass'
  | 'crown'
  | 'soda'
  | 'dog'
  | 'water'
  | 'ear'
  | 'eye'
  | 'feather'
  | 'flower'
  | 'flower2'
  | 'foot'
  | 'glasses'
  | 'hand'
  | 'heart'
  | 'home'
  | 'layers'
  | 'leaf'
  | 'milk'
  | 'moon'
  | 'mountain'
  | 'palette'
  | 'brush'
  | 'paw'
  | 'scale'
  | 'shield'
  | 'shopping'
  | 'smile'
  | 'snow'
  | 'sparkles'
  | 'doctor'
  | 'sun'
  | 'sunset'
  | 'tag'
  | 'tree'
  | 'trees'
  | 'umbrella'
  | 'user'
  | 'users'
  | 'food'
  | 'waves'
  | 'wheat';

export interface PictureReadingHotspot {
  id: string;
  /** Horizontal position as percentage of image width (0-100) */
  x: number;
  /** Vertical position as percentage of image height (0-100) */
  y: number;
  icon: PictureIconKey;
  labelEn: string;
  labelKn: string;
  sentenceEn: string;
  sentenceKn: string;
  explanationEn: string;
  explanationKn: string;
  countLabelEn?: string;
  countLabelKn?: string;
  teacherPromptEn?: string;
  teacherPromptKn?: string;
  /** Optional custom word used by Spell Word (defaults to primary label) */
  spellWordEn?: string;
  spellWordKn?: string;
}

export interface PictureReadingScene {
  id: string;
  titleEn: string;
  titleKn: string;
  subtitleEn: string;
  subtitleKn: string;
  imageUrl: string;
  imageAlt: string;
  /** Primary display language of this scene ('en' for English lessons, 'kn' for Kannada lessons) */
  primaryLang: 'en' | 'kn';
  hotspots: PictureReadingHotspot[];
}

interface InteractivePictureReaderProps {
  scenes: PictureReadingScene[];
  isKannada: boolean;
  showKannadaSupport?: boolean;
  className?: string;
  selfLearnMode?: boolean;
}

function renderHotspotIcon(icon: PictureIconKey, className: string) {
  switch (icon) {
    case 'apple':
      return <Apple className={className} />;
    case 'bird':
      return <Bird className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'bag':
      return <Briefcase className={className} />;
    case 'bug':
      return <Bug className={className} />;
    case 'carrot':
      return <Carrot className={className} />;
    case 'cat':
      return <Cat className={className} />;
    case 'cherry':
      return <Cherry className={className} />;
    case 'citrus':
      return <Citrus className={className} />;
    case 'rain':
      return <CloudRain className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'soda':
      return <CupSoda className={className} />;
    case 'dog':
      return <Dog className={className} />;
    case 'water':
      return <Droplets className={className} />;
    case 'ear':
      return <Ear className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'feather':
      return <Feather className={className} />;
    case 'flower':
      return <Flower className={className} />;
    case 'flower2':
      return <Flower2 className={className} />;
    case 'foot':
      return <Footprints className={className} />;
    case 'glasses':
      return <Glasses className={className} />;
    case 'hand':
      return <Hand className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'home':
      return <Home className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'milk':
      return <Milk className={className} />;
    case 'moon':
      return <Moon className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'brush':
      return <Paintbrush className={className} />;
    case 'paw':
      return <PawPrint className={className} />;
    case 'scale':
      return <Scale className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'shopping':
      return <ShoppingBag className={className} />;
    case 'smile':
      return <Smile className={className} />;
    case 'snow':
      return <Snowflake className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'doctor':
      return <Stethoscope className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'sunset':
      return <Sunset className={className} />;
    case 'tag':
      return <Tag className={className} />;
    case 'tree':
      return <TreeDeciduous className={className} />;
    case 'trees':
      return <Trees className={className} />;
    case 'umbrella':
      return <Umbrella className={className} />;
    case 'user':
      return <User className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'food':
      return <Utensils className={className} />;
    case 'waves':
      return <Waves className={className} />;
    case 'wheat':
      return <Wheat className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

let cachedVoicePromise: Promise<VoiceServiceStatus> | null = null;
function getVoicesOnce(): Promise<VoiceServiceStatus> {
  if (!cachedVoicePromise) {
    cachedVoicePromise = discoverAvailableVoices();
  }
  return cachedVoicePromise;
}

/** Splits English letters cleanly or Kannada akshara/grapheme clusters safely. */
function splitSpellUnits(word: string, isKn: boolean): string[] {
  const cleaned = word.replace(/\(.*?\)/g, '').trim();
  if (!cleaned) return [];
  if (isKn) {
    try {
      const SegmenterCtor = (
        Intl as unknown as {
          Segmenter?: new (
            locale: string,
            opts: { granularity: 'grapheme' }
          ) => { segment: (s: string) => Iterable<{ segment: string }> };
        }
      ).Segmenter;
      if (SegmenterCtor) {
        const seg = new SegmenterCtor('kn', { granularity: 'grapheme' });
        return Array.from(seg.segment(cleaned), (part) => part.segment).filter(
          (ch) => ch.trim().length > 0
        );
      }
    } catch {
      // Fallback below
    }
    return Array.from(cleaned).filter((ch) => ch.trim().length > 0);
  }
  return cleaned
    .toUpperCase()
    .split('')
    .filter((ch) => /[A-Z0-9\s-]/.test(ch));
}

export function InteractivePictureReader({
  scenes,
  isKannada,
  showKannadaSupport = true,
  className = '',
  selfLearnMode = false,
}: InteractivePictureReaderProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string>(scenes[0]?.hotspots[0]?.id || '');
  const [foundIdsByScene, setFoundIdsByScene] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    if (scenes[0]?.hotspots[0]) {
      init[scenes[0].id] = [scenes[0].hotspots[0].id];
    }
    return init;
  });
  const [showLabels, setShowLabels] = useState(false);
  const [showSpelling, setShowSpelling] = useState(false);
  const [activeSpellIdx, setActiveSpellIdx] = useState<number | null>(null);
  const [speakingMode, setSpeakingMode] = useState<'none' | 'listen' | 'spell'>('none');
  const spellTimerRef = useRef<number | null>(null);

  const safeSceneIdx = sceneIdx < scenes.length ? sceneIdx : 0;
  const activeScene = scenes[safeSceneIdx];

  useEffect(() => {
    if (!activeScene) return;
    const first = activeScene.hotspots[0];
    setSelectedId((prev) =>
      activeScene.hotspots.some((h) => h.id === prev) ? prev : first?.id || ''
    );
    if (first) {
      setFoundIdsByScene((prev) => {
        const cur = prev[activeScene.id] || [];
        if (cur.length > 0) return prev;
        return { ...prev, [activeScene.id]: [first.id] };
      });
    }
    setShowSpelling(false);
    setActiveSpellIdx(null);
    stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene?.id]);

  useEffect(() => {
    return () => {
      if (spellTimerRef.current) {
        window.clearInterval(spellTimerRef.current);
      }
      stopAllVoicePlayback();
    };
  }, []);

  const stopSpeaking = () => {
    if (spellTimerRef.current) {
      window.clearInterval(spellTimerRef.current);
      spellTimerRef.current = null;
    }
    setActiveSpellIdx(null);
    setSpeakingMode('none');
    stopAllVoicePlayback();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const foundSet = useMemo(
    () => new Set(activeScene ? foundIdsByScene[activeScene.id] || [] : []),
    [activeScene, foundIdsByScene]
  );

  const activeHotspot = useMemo(
    () =>
      activeScene?.hotspots.find((h) => h.id === selectedId) || activeScene?.hotspots[0] || null,
    [activeScene, selectedId]
  );

  if (!activeScene || !activeHotspot) return null;

  // For Kannada lessons, keep Kannada primary; for English lessons, follow the student's toggle
  const knPrimary = activeScene.primaryLang === 'kn' || isKannada;
  const showSecondary = knPrimary ? true : showKannadaSupport || true;

  const primaryLabel = knPrimary ? activeHotspot.labelKn : activeHotspot.labelEn;
  const secondaryLabel = knPrimary ? activeHotspot.labelEn : activeHotspot.labelKn;
  const primarySentence = knPrimary ? activeHotspot.sentenceKn : activeHotspot.sentenceEn;
  const secondarySentence = knPrimary ? activeHotspot.sentenceEn : activeHotspot.sentenceKn;
  const primaryExplanation = knPrimary
    ? activeHotspot.explanationKn
    : activeHotspot.explanationEn;
  const secondaryExplanation = knPrimary
    ? activeHotspot.explanationEn
    : activeHotspot.explanationKn;
  const countLabel = knPrimary ? activeHotspot.countLabelKn : activeHotspot.countLabelEn;
  const teacherPrompt = knPrimary
    ? activeHotspot.teacherPromptKn || activeHotspot.teacherPromptEn
    : activeHotspot.teacherPromptEn;

  const spellSourceWord = knPrimary
    ? activeHotspot.spellWordKn || activeHotspot.labelKn
    : activeHotspot.spellWordEn || activeHotspot.labelEn;
  const spellUnits = splitSpellUnits(spellSourceWord, knPrimary);

  const totalHotspots = activeScene.hotspots.length;
  const foundCount = foundSet.size;
  const allFound = foundCount >= totalHotspots;

  const handleSelectHotspot = (hotspot: PictureReadingHotspot) => {
    stopSpeaking();
    setSelectedId(hotspot.id);
    setShowSpelling(false);
    setFoundIdsByScene((prev) => {
      const existing = prev[activeScene.id] || [];
      if (existing.includes(hotspot.id)) return prev;
      return { ...prev, [activeScene.id]: [...existing, hotspot.id] };
    });
  };

  const handleResetProgress = () => {
    stopSpeaking();
    setShowSpelling(false);
    const first = activeScene.hotspots[0];
    setSelectedId(first.id);
    setFoundIdsByScene((prev) => ({ ...prev, [activeScene.id]: [first.id] }));
  };

  const speakUtterance = async (
    text: string,
    useKn: boolean,
    mode: 'listen' | 'spell',
    onDone?: () => void
  ) => {
    const clean = text.trim();
    if (!clean) {
      onDone?.();
      return;
    }
    setSpeakingMode(mode);
    try {
      const status = await getVoicesOnce();
      const prefs = getStoredVoicePreferences(useKn);
      const targetLang = useKn ? 'kn' : 'en';
      const resolved = resolvePreferredVoiceForSlot(
        status,
        targetLang,
        prefs.gender,
        prefs.selectedVoiceId
      );
      const voice =
        resolved.voice ||
        status.voices.find((v) =>
          targetLang === 'kn'
            ? v.lang.toLowerCase().replace(/_/g, '-').startsWith('kn')
            : v.lang.toLowerCase().replace(/_/g, '-').startsWith('en-in')
        ) ||
        null;

      if (voice) {
        await speakTextWithVoice({
          text: clean,
          voice,
          speed: 'slow',
          volume: prefs.volume ?? 1,
          onStart: () => setSpeakingMode(mode),
          onEnd: () => {
            setSpeakingMode('none');
            onDone?.();
          },
          onError: () => {
            setSpeakingMode('none');
            onDone?.();
          },
        });
        return;
      }
    } catch {
      // Never fall back to a non-Indian browser voice
    }
    setSpeakingMode('none');
    onDone?.();
  };

  const handleListenRepeat = () => {
    if (speakingMode === 'listen') {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    const spoken = `${primaryLabel}. ${primarySentence} ${primaryExplanation}`;
    void speakUtterance(spoken, knPrimary, 'listen');
  };

  const handleSpellWord = () => {
    if (speakingMode === 'spell') {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    setShowSpelling(true);
    const nonSpaceIndices = spellUnits
      .map((u, idx) => ({ u, idx }))
      .filter(({ u }) => u.trim().length > 0 && u !== '-');

    if (nonSpaceIndices.length === 0) return;

    let step = 0;
    setActiveSpellIdx(nonSpaceIndices[0].idx);
    spellTimerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= nonSpaceIndices.length) {
        if (spellTimerRef.current) {
          window.clearInterval(spellTimerRef.current);
          spellTimerRef.current = null;
        }
        setActiveSpellIdx(null);
      } else {
        setActiveSpellIdx(nonSpaceIndices[step].idx);
      }
    }, 520);

    const spellSpoken = knPrimary
      ? `${nonSpaceIndices.map((x) => x.u).join(', ')}. ${primaryLabel}`
      : `${nonSpaceIndices.map((x) => x.u).join('. ')}. ${primaryLabel}`;

    void speakUtterance(spellSpoken, knPrimary, 'spell', () => {
      if (spellTimerRef.current) {
        window.clearInterval(spellTimerRef.current);
        spellTimerRef.current = null;
      }
      setActiveSpellIdx(null);
    });
  };

  return (
    <section
      aria-label={
        selfLearnMode
          ? knPrimary
            ? 'ಚಿತ್ರ ಓದು ಮತ್ತು ಅರ್ಥ'
            : 'Picture Reading & Word Meanings'
          : knPrimary
            ? 'ಚಿತ್ರ ಓದು ಮತ್ತು ಶಿಕ್ಷಕರ ವಿವರಣೆ'
            : 'Picture Reading & Teacher Explanation'
      }
      className={`sh-card overflow-hidden p-4 sm:p-6 ${className}`}
    >
      {/* Header Row */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="sh-display text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
              {knPrimary ? activeScene.titleKn : activeScene.titleEn}
            </h3>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              {knPrimary ? 'ಚಿತ್ರ ಓದು' : 'Picture Reading'}
            </span>
          </div>
          <p className="mt-0.5 text-sm font-semibold text-[#5B6B85]">
            {knPrimary ? activeScene.subtitleKn : activeScene.subtitleEn}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {foundCount > 1 && (
            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#D9E6F5] bg-white px-3 py-1.5 text-xs font-extrabold text-[#5B6B85] transition hover:border-[#0B3C7D] hover:text-[#0B3C7D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{knPrimary ? 'ಮರುಹೊಂದಿಸಿ' : 'Reset'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
              showLabels
                ? 'border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C]'
                : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>
              {showLabels
                ? knPrimary
                  ? 'ಹೆಸರು ಮರೆಮಾಡಿ'
                  : 'Hide Labels'
                : knPrimary
                  ? 'ಹೆಸರು ತೋರಿಸಿ'
                  : 'Show Labels'}
            </span>
          </button>
        </div>
      </div>

      {/* Multi-Scene Switcher (when lesson has 2 picture scenes) */}
      {scenes.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {scenes.map((sc, idx) => {
            const active = idx === safeSceneIdx;
            const scFound = (foundIdsByScene[sc.id] || []).length;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSceneIdx(idx)}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl border-2 px-3.5 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? 'border-[#0B3C7D] bg-[#EEF5FF] text-[#0B3C7D]'
                    : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D]'
                }`}
              >
                <span>{knPrimary ? sc.titleKn : sc.titleEn}</span>
                <span className="tabular-nums opacity-75">
                  {scFound}/{sc.hotspots.length}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Two-Column Picture Reading Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* LEFT COLUMN: Interactive Illustrated Scene + Quick-Select Word Bank */}
        <div className="space-y-3.5 lg:col-span-7">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 border-[#0B3C7D]/20 bg-[#F7FBFF] shadow-inner">
            <img
              src={activeScene.imageUrl}
              alt={activeScene.imageAlt}
              className="h-full w-full select-none object-cover"
              draggable={false}
            />

            {activeScene.hotspots.map((hotspot) => {
              const isSelected = hotspot.id === activeHotspot.id;
              const isFound = foundSet.has(hotspot.id);
              const pinLabel = knPrimary ? hotspot.labelKn : hotspot.labelEn;
              const labelAbove = hotspot.y > 76;

              return (
                <div
                  key={hotspot.id}
                  style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectHotspot(hotspot)}
                    aria-label={pinLabel}
                    title={pinLabel}
                    className={`group relative flex h-9 w-9 items-center justify-center rounded-full border-2 shadow-md transition-transform duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFC93C] sm:h-10 sm:w-10 ${
                      isSelected
                        ? 'z-30 scale-110 border-[#FFC93C] bg-[#0B3C7D] text-white ring-4 ring-[#FFC93C]/50'
                        : isFound
                          ? 'z-20 border-[#15803D] bg-[#DCFCE7] text-[#15803D] hover:scale-105'
                          : 'z-10 border-[#0B3C7D]/70 bg-white/95 text-[#0B3C7D] hover:scale-110 hover:border-[#0B3C7D] hover:bg-[#FFFBEB]'
                    }`}
                  >
                    {isFound && !isSelected ? (
                      <Check className="h-4 w-4 stroke-[3] sm:h-5 sm:w-5" />
                    ) : (
                      renderHotspotIcon(hotspot.icon, 'h-4 w-4 sm:h-[18px] sm:w-[18px]')
                    )}
                  </button>

                  {showLabels && (
                    <span
                      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-extrabold shadow-sm sm:text-[11px] ${
                        labelAbove ? 'bottom-full mb-1' : 'top-full mt-1'
                      } ${
                        isSelected
                          ? 'bg-[#0B3C7D] text-[#FFC93C]'
                          : isFound
                            ? 'border border-[#15803D]/40 bg-[#DCFCE7] text-[#14532D]'
                            : 'border border-[#0B3C7D]/20 bg-white/95 text-[#0B3C7D]'
                      }`}
                    >
                      {pinLabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Word Bank Quick-Select Buttons */}
          <div className="flex flex-wrap gap-2">
            {activeScene.hotspots.map((hotspot) => {
              const isSelected = hotspot.id === activeHotspot.id;
              const isFound = foundSet.has(hotspot.id);
              const chipLabel = knPrimary ? hotspot.labelKn : hotspot.labelEn;

              return (
                <button
                  key={`chip-${hotspot.id}`}
                  type="button"
                  onClick={() => handleSelectHotspot(hotspot)}
                  className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition sm:text-[13px] ${
                    isSelected
                      ? 'border-[#0B3C7D] bg-[#0B3C7D] text-white shadow-sm'
                      : isFound
                        ? 'border-[#15803D] bg-[#DCFCE7]/75 text-[#14532D] hover:bg-[#DCFCE7]'
                        : 'border-[#D9E6F5] bg-white text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#F4F9FF]'
                  }`}
                >
                  {isFound && !isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  <span>{chipLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Detail & Teacher Explanation Card */}
        <aside className="flex flex-col gap-4 rounded-2xl border-2 border-[#0B3C7D]/20 bg-white p-5 shadow-sm lg:col-span-5 lg:sticky lg:top-4 sm:p-6">
          {/* Progress & Icon Header */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-extrabold text-[#5B6B85] tabular-nums">
              {knPrimary
                ? `ಕಂಡುಕೊಂಡಿದ್ದು: ${foundCount} / ${totalHotspots}`
                : `Found ${foundCount} of ${totalHotspots}`}
            </span>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0B3C7D] text-[#FFC93C] shadow-sm">
              {renderHotspotIcon(activeHotspot.icon, 'h-6 w-6')}
            </span>
          </div>

          {/* Primary & Secondary Word Title */}
          <div>
            <h4
              className={`text-3xl font-extrabold leading-tight text-[#0B3C7D] ${
                knPrimary ? 'student-kn' : 'sh-display'
              }`}
            >
              {primaryLabel}
            </h4>
            {showSecondary && secondaryLabel && secondaryLabel !== primaryLabel && (
              <p
                className={`mt-0.5 text-lg font-bold text-[#5B6B85] ${
                  knPrimary ? '' : 'student-kn'
                }`}
              >
                {secondaryLabel}
              </p>
            )}
          </div>

          {/* Highlighted Teacher Sentence & Explanation Box */}
          <div className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-[#EEF5FF]/75 p-4">
            <p
              className={`text-base font-extrabold leading-snug text-[#0B3C7D] sm:text-lg ${
                knPrimary ? 'student-kn' : ''
              }`}
            >
              {primarySentence}
            </p>
            <p
              className={`text-sm font-semibold leading-relaxed text-[#1D2B45] ${
                knPrimary ? 'student-kn' : ''
              }`}
            >
              {primaryExplanation}
            </p>

            {/* Secondary Language Meaning (always helpful for bilingual classroom teaching) */}
            {(showKannadaSupport || activeScene.primaryLang === 'kn') &&
              secondarySentence &&
              secondarySentence !== primarySentence && (
                <div className="border-t border-[#D9E6F5] pt-2.5 text-xs leading-relaxed text-[#475569]">
                  <p className={`font-bold text-[#0B3C7D] ${knPrimary ? '' : 'student-kn'}`}>
                    {secondarySentence}
                  </p>
                  {secondaryExplanation && secondaryExplanation !== secondarySentence && (
                    <p className={`mt-0.5 font-semibold ${knPrimary ? '' : 'student-kn'}`}>
                      {secondaryExplanation}
                    </p>
                  )}
                </div>
              )}

            {countLabel && (
              <p className="pt-0.5 text-xs font-extrabold text-[#15803D]">
                {knPrimary ? `ಚಿತ್ರದಲ್ಲಿ ಎಣಿಕೆ: ${countLabel}` : `Count in picture: ${countLabel}`}
              </p>
            )}
          </div>

          {/* Action Buttons: Listen & Repeat + Spell Word */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleListenRepeat}
              className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition ${
                speakingMode === 'listen'
                  ? 'bg-[#1B5FB0] text-[#FFC93C] ring-2 ring-[#FFC93C]'
                  : 'bg-[#0B3C7D] text-white hover:bg-[#093268]'
              }`}
            >
              {speakingMode === 'listen' ? (
                <>
                  <Square className="h-4 w-4 fill-current" />
                  <span>{knPrimary ? 'ನಿಲ್ಲಿಸಿ' : 'Stop Listening'}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-5 w-5 text-[#FFC93C]" />
                  <span>{knPrimary ? 'ಕೇಳಿ ಮತ್ತು ಪುನರಾವರ್ತಿಸಿ' : 'Listen & Repeat'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSpellWord}
              className={`flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                speakingMode === 'spell' || showSpelling
                  ? 'border-[#0B3C7D] bg-[#FFFBEB] text-[#0B3C7D]'
                  : 'border-[#B9D5F7] bg-[#EEF5FF] text-[#0B3C7D] hover:border-[#0B3C7D] hover:bg-[#E1EEFF]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>
                {speakingMode === 'spell'
                  ? knPrimary
                    ? 'ಅಕ್ಷರ ಓದುತ್ತಿದೆ… ನಿಲ್ಲಿಸಿ'
                    : 'Spelling… Stop'
                  : knPrimary
                    ? 'ಪದ ಉಚ್ಚರಿಸಿ (ಅಕ್ಷರಗಳು)'
                    : 'Spell Word'}
              </span>
            </button>
          </div>

          {/* Animated Spelling Letter Breakdown */}
          {showSpelling && spellUnits.length > 0 && (
            <div className="rounded-xl border border-[#FFC93C] bg-[#FFFBEB] p-3">
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#8A5A00]">
                {knPrimary ? 'ಅಕ್ಷರಗಳನ್ನು ಬಿಡಿಸಿ ಓದಿ:' : 'Say each letter aloud:'}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {spellUnits.map((unit, idx) =>
                  unit.trim().length === 0 ? (
                    <span key={`sp-${idx}`} className="w-2.5" />
                  ) : (
                    <span
                      key={`sp-${idx}`}
                      className={`inline-flex min-w-[30px] items-center justify-center rounded-lg border px-2 py-1 text-sm font-extrabold transition-all ${
                        activeSpellIdx === idx
                          ? 'scale-110 border-[#0B3C7D] bg-[#0B3C7D] text-[#FFC93C] shadow-sm'
                          : 'border-[#F3D37A] bg-white text-[#0B3C7D]'
                      } ${knPrimary ? 'student-kn' : ''}`}
                    >
                      {unit}
                    </span>
                  )
                )}
              </div>
            </div>
          )}

          {/* Optional Classroom Teacher Discussion Prompt */}
          {!selfLearnMode && teacherPrompt && (
            <p className="border-t border-[#E6EFF9] pt-3 text-xs font-bold leading-relaxed text-[#5B6B85]">
              <span className="font-extrabold text-[#0B3C7D]">
                {knPrimary ? 'ಶಿಕ್ಷಕರ ಪ್ರಶ್ನೆ: ' : 'Teacher Prompt: '}
              </span>
              {teacherPrompt}
            </p>
          )}

          {/* Completion Message */}
          {allFound && (
            <div className="flex items-center gap-2 rounded-xl border border-[#15803D]/30 bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-extrabold text-[#14532D]">
              <Check className="h-4 w-4 shrink-0 stroke-[3]" />
              <span>
                {knPrimary
                  ? 'ಶಹಬ್ಬಾಸ್! ಎಲ್ಲಾ ಚಿತ್ರದ ಪದಗಳನ್ನು ಓದಿ ಕಲಿತಿದ್ದೀರಿ.'
                  : 'Great job! You explored every item in this picture.'}
              </span>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
