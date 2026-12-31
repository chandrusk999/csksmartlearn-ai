import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Star } from 'lucide-react';
import type {
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../../types/step4';
import { getOfficialGameScorePercent } from '../../utils/firstAttemptScoring';

/**
 * Circular conic-gradient completion ring matching the Explorer dashboard hero.
 */
export function ExplorerProgressRing({
  percent,
  label = 'Total progress',
  size = 'lg',
}: {
  percent: number;
  label?: string;
  size?: 'sm' | 'lg';
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const outerCls = size === 'sm' ? 'h-24 w-24' : 'h-32 w-32 sm:h-[146px] sm:w-[146px]';
  const innerCls = size === 'sm' ? 'h-[74px] w-[74px]' : 'h-[100px] w-[100px] sm:h-[114px] sm:w-[114px]';
  const numCls = size === 'sm' ? 'text-2xl' : 'text-3xl sm:text-[34px]';

  return (
    <div
      className={`sh-ring grid shrink-0 place-items-center rounded-full ${outerCls}`}
      style={{ ['--sh-p' as string]: clamped }}
      role="img"
      aria-label={`${label} ${clamped} percent`}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-full bg-[#0B3C7D] text-center text-white ${innerCls}`}
      >
        <span className={`sh-display font-extrabold leading-none tabular-nums ${numCls}`}>
          {clamped}%
        </span>
        <span className="mt-1 px-1 text-[11px] font-bold leading-tight text-white/85">
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * Top-bordered colorful stat tile matching Explorer's .stat cards.
 */
export function ExplorerStatTile({
  value,
  label,
  tone = 'sky',
}: {
  value: React.ReactNode;
  label: string;
  tone?: 'sky' | 'leaf' | 'sun' | 'coral' | 'navy';
}) {
  const topBorder = {
    sky: 'border-t-[#4FC3F7]',
    leaf: 'border-t-[#7BD389]',
    sun: 'border-t-[#FFC93C]',
    coral: 'border-t-[#E4572E]',
    navy: 'border-t-[#0B3C7D]',
  }[tone];

  return (
    <div
      className={`sh-card border-t-[6px] ${topBorder} px-4 py-4 sm:px-5`}
    >
      <div className="sh-display text-2xl font-extrabold leading-tight text-[#0B3C7D] tabular-nums sm:text-[30px]">
        {value}
      </div>
      <div className="mt-1 text-xs font-bold text-[#5B6B85] sm:text-sm">{label}</div>
    </div>
  );
}

/**
 * Numbered square tile card (.nav-card + .gn) used for classes, subjects, units, and lesson stages.
 */
export type ExplorerTileTone = 'sky' | 'yellow' | 'green' | 'blue';

const TILE_BADGE_STYLES: Record<ExplorerTileTone, string> = {
  sky: 'bg-[#4FC3F7] text-[#0B3C7D]',
  yellow: 'bg-[#FFC93C] text-[#0B3C7D]',
  green: 'bg-[#7BD389] text-[#0B3C7D]',
  blue: 'bg-[#0B3C7D] text-white',
};

export function ExplorerTileBadge({
  label,
  tone = 'sky',
  completed = false,
  locked = false,
}: {
  label: React.ReactNode;
  tone?: ExplorerTileTone;
  completed?: boolean;
  locked?: boolean;
}) {
  const cls = locked
    ? 'bg-slate-200 text-slate-500'
    : completed
      ? 'bg-[#7BD389] text-[#0B3C7D]'
      : TILE_BADGE_STYLES[tone];

  return (
    <span
      className={`sh-display grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-xl font-extrabold ${cls}`}
    >
      {locked ? (
        <Lock className="h-5 w-5" />
      ) : completed ? (
        <CheckCircle2 className="h-6 w-6 text-[#0B3C7D]" />
      ) : (
        label
      )}
    </span>
  );
}

/**
 * Warm butter-yellow Kannada Support Box (hidden automatically when showKannada is false).
 */
export function KannadaSupportBox({
  text,
  showKannada,
  label = 'ಕನ್ನಡ',
  className = '',
}: {
  text?: string | null;
  showKannada: boolean;
  label?: string;
  className?: string;
}) {
  if (!showKannada || !text || !text.trim()) return null;
  return (
    <div className={`sh-kn-box px-4 py-3.5 sm:px-5 ${className}`}>
      <span className="student-kn mb-1 block text-xs font-bold tracking-wide text-[#8A5A00]">
        {label}
      </span>
      <p className="student-kn whitespace-pre-line text-base leading-relaxed text-[#1D2B45]">
        {text}
      </p>
    </div>
  );
}

/**
 * Horizontal progress bar matching Explorer's .bar style.
 */
export function ExplorerProgressBar({
  percent,
  thin = false,
}: {
  percent: number;
  thin?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[#E3EEFA] ${thin ? 'h-2' : 'h-3'}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#4FC3F7] via-[#1B5FB0] to-[#7BD389] transition-all duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export interface ExplorerBadgeItem {
  id: string;
  name: string;
  description: string;
  unlocked: boolean;
}

/**
 * Compute dynamic achievement badges from real Firestore progress & unit test attempts.
 */
export function computeExplorerBadges(
  progressList: Array<Pick<StudentLearningProgressRecord, 'completedSceneIds' | 'vocabularyCompleted' | 'grammarCompleted' | 'exercisesCompleted' | 'gamesCompleted' | 'lbaCompleted' | 'gamePlays' | 'overallPercent'>>,
  unitTestAttempts: Array<StudentUnitTestAttemptRecord | null>
): ExplorerBadgeItem[] {
  const totalScenes = progressList.reduce((sum, p) => sum + (p.completedSceneIds?.length || 0), 0);
  const completedLessons = progressList.filter((p) => (p.overallPercent || 0) >= 100).length;
  const vocabDone = progressList.some((p) => p.vocabularyCompleted);
  const grammarDone = progressList.some((p) => p.grammarCompleted);
  const lbaDone = progressList.some((p) => p.lbaCompleted);

  const allGames = progressList.flatMap((p) => Object.values(p.gamePlays || {}));
  const completedGames = allGames.filter((g) => g.completed).length;
  const perfectGame = allGames.some((g) => getOfficialGameScorePercent(g) >= 100);

  const submittedTests = unitTestAttempts.filter(Boolean) as StudentUnitTestAttemptRecord[];
  const starTest = submittedTests.some(
    (t) => (t.finalMarks ?? t.objectiveMarksAwarded ?? 0) >= 24
  );

  return [
    {
      id: 'story-explorer',
      name: 'Lesson Explorer',
      description: 'Completed 3+ interactive lesson scenes',
      unlocked: totalScenes >= 3 || completedLessons >= 1,
    },
    {
      id: 'word-wizard',
      name: 'Word Wizard',
      description: 'Mastered a lesson Vocabulary Zone',
      unlocked: vocabDone,
    },
    {
      id: 'grammar-guru',
      name: 'Grammar Guru',
      description: 'Completed a Grammar Galaxy stage',
      unlocked: grammarDone,
    },
    {
      id: 'game-champion',
      name: 'Game Champion',
      description: 'Completed 3 interactive learning games',
      unlocked: completedGames >= 3,
    },
    {
      id: 'perfect-score',
      name: 'Perfect Score',
      description: 'Scored 100% on 1st try in any learning game',
      unlocked: perfectGame,
    },
    {
      id: 'lba-master',
      name: 'LBA Achiever',
      description: 'Finished all LBA Practice questions in a lesson',
      unlocked: lbaDone,
    },
    {
      id: 'test-taker',
      name: 'Test Taker',
      description: 'Submitted a 30-mark Final Unit Test',
      unlocked: submittedTests.length >= 1,
    },
    {
      id: 'star-scorer',
      name: 'Star Scorer',
      description: 'Scored 24/30 or higher in a Unit Test',
      unlocked: starTest,
    },
  ];
}

export function ExplorerBadgesGrid({ badges }: { badges: ExplorerBadgeItem[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {badges.map((b) => (
        <div
          key={b.id}
          className={`flex items-center gap-3 rounded-2xl p-3.5 transition ${
            b.unlocked
              ? 'border border-[#FFC93C] bg-[#FFFBEB] shadow-xs'
              : 'border border-dashed border-[#D9E6F5] bg-white opacity-65'
          }`}
        >
          <span
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
              b.unlocked
                ? 'bg-[#FFC93C] text-[#0B3C7D]'
                : 'bg-[#E4EEF8] text-[#5B6B85]'
            }`}
          >
            <Star className={`h-5 w-5 ${b.unlocked ? 'fill-[#0B3C7D]' : ''}`} />
          </span>
          <div className="min-w-0">
            <p className="sh-display truncate text-base font-extrabold text-[#0B3C7D]">
              {b.name}
            </p>
            <p className="text-xs font-semibold leading-snug text-[#5B6B85]">
              {b.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

let celebrationCycleIndex = 0;

/**
 * Lightweight joyful celebration overlay that rotates across varied animations
 * (falling stars rain, center firecracker spark burst, and confetti + stars mix)
 * whenever a child completes an activity or scores high.
 */
export function ConfettiBurst({
  active,
  variant,
}: {
  active: boolean;
  variant?: 'stars_rain' | 'spark_burst' | 'confetti_mix';
}) {
  const [chosenVariant, setChosenVariant] = useState<'stars_rain' | 'spark_burst' | 'confetti_mix'>(
    variant || 'stars_rain'
  );

  useEffect(() => {
    if (!active) return;
    if (variant) {
      setChosenVariant(variant);
      return;
    }
    const order: Array<'stars_rain' | 'spark_burst' | 'confetti_mix'> = [
      'stars_rain',
      'spark_burst',
      'confetti_mix',
    ];
    setChosenVariant(order[celebrationCycleIndex % order.length]);
    celebrationCycleIndex += 1;
  }, [active, variant]);

  const confettiPieces = useMemo(() => {
    const colors = ['#FFC93C', '#7BD389', '#4FC3F7', '#0B3C7D', '#E4572E', '#EC4899'];
    return Array.from({ length: 42 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.4) % 97}%`,
      delay: `${((i * 13) % 10) * 0.07}s`,
      color: colors[i % colors.length],
      isStar: i % 4 === 0,
    }));
  }, []);

  const starDrops = useMemo(() => {
    const glyphs = ['⭐', '🌟', '✨', '💛', '⭐'];
    return Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      left: `${(i * 3.6 + 1) % 96}%`,
      delay: `${((i * 11) % 9) * 0.09}s`,
      size: i % 3 === 0 ? 'text-3xl' : i % 2 === 0 ? 'text-2xl' : 'text-xl',
      glyph: glyphs[i % glyphs.length],
    }));
  }, []);

  const sparkRays = useMemo(() => {
    const colors = ['#FFC93C', '#FF5722', '#EC4899', '#22C55E', '#38BDF8', '#A855F7'];
    const outer = Array.from({ length: 24 }).map((_, i) => ({
      id: `o-${i}`,
      angle: `${i * 15}deg`,
      dist: `${140 + (i % 3) * 55}px`,
      delay: `${(i % 4) * 0.05}s`,
      color: colors[i % colors.length],
      glyph: i % 3 === 0 ? '✨' : i % 2 === 0 ? '⭐' : '💥',
    }));
    return outer;
  }, []);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {chosenVariant === 'stars_rain' && (
        <>
          {starDrops.map((s) => (
            <span
              key={s.id}
              className={`sh-star-rain absolute -top-10 ${s.size} drop-shadow-sm`}
              style={{ left: s.left, animationDelay: s.delay }}
            >
              {s.glyph}
            </span>
          ))}
          <div className="sh-celebrate-badge absolute left-1/2 top-1/2 rounded-full border-4 border-[#FFC93C] bg-[#0B3C7D]/95 px-6 py-3 text-center shadow-2xl">
            <span className="sh-display text-lg font-extrabold text-[#FFC93C] sm:text-2xl">
              🌟 Awesome! Great Job! 🌟
            </span>
          </div>
        </>
      )}

      {chosenVariant === 'spark_burst' && (
        <>
          <span
            className="sh-spark-ring absolute left-1/2 top-1/2 h-40 w-40 rounded-full border-4 border-[#FFC93C]"
          />
          <span
            className="sh-spark-ring absolute left-1/2 top-1/2 h-28 w-28 rounded-full border-4 border-[#E4572E]"
            style={{ animationDelay: '0.12s' }}
          />
          {sparkRays.map((r) => (
            <span
              key={r.id}
              className="sh-spark-ray absolute left-1/2 top-1/2 flex items-center gap-1"
              style={
                {
                  '--spark-angle': r.angle,
                  '--spark-dist': r.dist,
                  animationDelay: r.delay,
                } as React.CSSProperties
              }
            >
              <span
                className="inline-block h-3.5 w-3.5 rounded-full shadow-md"
                style={{ backgroundColor: r.color }}
              />
              <span className="text-xl">{r.glyph}</span>
            </span>
          ))}
          <div className="sh-celebrate-badge absolute left-1/2 top-1/2 rounded-full border-4 border-white bg-gradient-to-r from-[#E4572E] via-[#F59E0B] to-[#EC4899] px-6 py-3 text-center shadow-2xl">
            <span className="sh-display text-lg font-extrabold text-white sm:text-2xl">
              🎉 Boom! Completed! 🎉
            </span>
          </div>
        </>
      )}

      {chosenVariant === 'confetti_mix' && (
        <>
          {confettiPieces.map((p) =>
            p.isStar ? (
              <span
                key={p.id}
                className="sh-confetti-piece absolute -top-6 text-2xl"
                style={{ left: p.left, animationDelay: p.delay }}
              >
                ⭐
              </span>
            ) : (
              <span
                key={p.id}
                className="sh-confetti-piece absolute -top-3 h-4 w-2.5 rounded-xs"
                style={{
                  left: p.left,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                }}
              />
            )
          )}
          <div className="sh-celebrate-badge absolute left-1/2 top-1/2 rounded-full border-4 border-[#7BD389] bg-[#14532D]/95 px-6 py-3 text-center shadow-2xl">
            <span className="sh-display text-lg font-extrabold text-white sm:text-2xl">
              🎊 Super Star! Keep Going! 🎊
            </span>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Clickable numbered navigation card linking to any Student Hub destination.
 */
export function ExplorerNavLinkCard({
  to,
  number,
  title,
  subtitle,
  tone = 'sky',
  meta,
}: {
  to: string;
  number: React.ReactNode;
  title: string;
  subtitle: string;
  tone?: ExplorerTileTone;
  meta?: string;
}) {
  return (
    <Link
      to={to}
      className="sh-card group flex items-center gap-3.5 p-4 transition duration-150 hover:-translate-y-0.5 hover:border-[#0B3C7D] hover:bg-[#FBFDFF] focus-visible:outline-2 focus-visible:outline-[#FFC93C]"
    >
      <ExplorerTileBadge label={number} tone={tone} />
      <div className="min-w-0 flex-1">
        <h3 className="sh-display truncate text-lg font-extrabold text-[#0B3C7D] group-hover:text-[#1B5FB0]">
          {title}
        </h3>
        <p className="line-clamp-1 text-sm font-semibold text-[#5B6B85]">{subtitle}</p>
        {meta && (
          <p className="mt-0.5 text-xs font-bold text-[#1B5FB0]">{meta}</p>
        )}
      </div>
    </Link>
  );
}
