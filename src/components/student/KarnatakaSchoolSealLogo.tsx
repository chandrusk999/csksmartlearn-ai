import React, { useId } from 'react';
import { KARNATAKA_SEAL_URL } from '../../utils/certificateGenerator';

interface KarnatakaSchoolSealLogoProps {
  schoolName: string;
  size?: number;
  className?: string;
}

function getSealTopTextConfig(rawName: string): {
  label: string;
  fontSize: number;
  letterSpacing: number;
} {
  const clean = (rawName || 'Government Higher Primary School')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  // Keep full school name whenever possible; only abbreviate if extremely long
  let label = clean;
  if (label.length > 44) {
    label = label
      .replace(/\bGOVERNMENT\b/g, 'GOVT.')
      .replace(/\bHIGHER PRIMARY SCHOOL\b/g, 'H.P.S.');
  }
  if (label.length > 52) {
    label = `${label.slice(0, 50).trim()}…`;
  }

  const len = label.length;
  // Calibrated for arc length ~392px on viewBox 260x260 (r = 97, span ~232°)
  if (len <= 16) return { label, fontSize: 18.5, letterSpacing: 1.6 };
  if (len <= 24) return { label, fontSize: 16.5, letterSpacing: 1.1 };
  if (len <= 32) return { label, fontSize: 15, letterSpacing: 0.7 };
  if (len <= 40) return { label, fontSize: 13.8, letterSpacing: 0.35 };
  if (len <= 46) return { label, fontSize: 12.6, letterSpacing: 0.2 };
  return { label, fontSize: 11.4, letterSpacing: 0.1 };
}

function fivePointStarPath(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

export function KarnatakaSchoolSealLogo({
  schoolName,
  size = 92,
  className = '',
}: KarnatakaSchoolSealLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const topArcId = `seal-top-${uid}`;
  const botArcId = `seal-bot-${uid}`;
  const innerClipId = `seal-clip-${uid}`;
  const ringGradId = `seal-gold-${uid}`;

  const { label, fontSize, letterSpacing } = getSealTopTextConfig(schoolName);
  const fullName = (schoolName || 'Government Higher Primary School').trim();

  // Symmetric divider stars placed neatly in the open gap between top & bottom arcs
  // Top arc: 156° -> 270° -> 24° (clockwise); bottom label sits around 126°..54°
  const leftStarAngle = (141 * Math.PI) / 180;
  const rightStarAngle = (39 * Math.PI) / 180;
  const starR = 98;
  const leftStar = fivePointStarPath(
    130 + Math.cos(leftStarAngle) * starR,
    130 + Math.sin(leftStarAngle) * starR,
    6.8,
    3.0
  );
  const rightStar = fivePointStarPath(
    130 + Math.cos(rightStarAngle) * starR,
    130 + Math.sin(rightStarAngle) * starR,
    6.8,
    3.0
  );

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${fullName} official Karnataka school seal logo`}
      title={fullName}
    >
      <svg
        viewBox="0 0 260 260"
        className="h-full w-full drop-shadow-sm"
        role="img"
        aria-label={`${fullName} circular emblem`}
      >
        <defs>
          <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE89A" />
            <stop offset="50%" stopColor="#F5CF6A" />
            <stop offset="100%" stopColor="#C9962B" />
          </linearGradient>

          {/* Top clockwise arc (r = 97) centered cleanly at 12 o'clock */}
          <path
            id={topArcId}
            d="M 41.4 169.5 A 97 97 0 1 1 218.6 169.5"
            fill="none"
          />

          {/* Bottom counter-clockwise arc (r = 104) so text reads upright left-to-right */}
          <path
            id={botArcId}
            d="M 38.2 178.8 A 104 104 0 0 0 221.8 178.8"
            fill="none"
          />

          <clipPath id={innerClipId}>
            <circle cx="130" cy="130" r="66" />
          </clipPath>
        </defs>

        {/* Outer deep navy circular band */}
        <circle cx="130" cy="130" r="124" fill="#072D5E" />

        {/* Outer double metallic gold rings */}
        <circle cx="130" cy="130" r="124" fill="none" stroke={`url(#${ringGradId})`} strokeWidth="5" />
        <circle cx="130" cy="130" r="117.5" fill="none" stroke="#C9962B" strokeWidth="1.6" />

        {/* Inner double gold border around emblem medallion */}
        <circle cx="130" cy="130" r="73" fill="none" stroke={`url(#${ringGradId})`} strokeWidth="3.5" />
        <circle cx="130" cy="130" r="68.5" fill="none" stroke="#C9962B" strokeWidth="1.3" />

        {/* Pure white inner medallion so colored Seal of Karnataka stands out vividly */}
        <circle cx="130" cy="130" r="67" fill="#FFFFFF" />

        {/* Curved assigned school name along the top arc */}
        <text
          fill="#FFE99A"
          fontSize={fontSize}
          fontWeight="800"
          fontFamily='Arial, "Noto Sans Kannada", sans-serif'
          letterSpacing={letterSpacing}
          textLength={label.length > 36 ? '374' : undefined}
          lengthAdjust={label.length > 36 ? 'spacingAndGlyphs' : undefined}
        >
          <textPath href={`#${topArcId}`} startOffset="50%" textAnchor="middle">
            {label}
          </textPath>
        </text>

        {/* Symmetrical metallic gold divider stars */}
        <path d={leftStar} fill="#F5CF6A" />
        <path d={rightStar} fill="#F5CF6A" />

        {/* Curved Government of Karnataka label upright along bottom arc */}
        <text
          fill="#F5CF6A"
          fontSize="12.5"
          fontWeight="800"
          fontFamily='Arial, "Noto Sans Kannada", sans-serif'
          letterSpacing="1.2"
        >
          <textPath href={`#${botArcId}`} startOffset="50%" textAnchor="middle">
            GOVT. OF KARNATAKA
          </textPath>
        </text>
      </svg>

      {/* Official Seal of Karnataka rendered as standard HTML img for 100% reliable screen/print/PDF rendering */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full bg-white"
        style={{ width: '49%', height: '49%' }}
      >
        <img
          src={KARNATAKA_SEAL_URL}
          alt="Government of Karnataka Emblem"
          className="h-[92%] w-[92%] object-contain"
          draggable={false}
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallbackApplied) {
              img.dataset.fallbackApplied = '1';
              img.src = '/assets/aistudio/Seal_of_Karnataka_c0b42aca.png';
            }
          }}
        />
      </div>
    </div>
  );
}
