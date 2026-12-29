import React from 'react';

interface SceneStorybookArtProps {
  visualSceneKey: string;
  title: string;
  isKannada: boolean;
}

function Frame({
  id,
  skyTop = '#BAE6FD',
  skyBottom = '#FEF9C3',
  groundTop = '#86EFAC',
  groundBottom = '#4ADE80',
  night = false,
  label,
  children,
}: {
  id: string;
  skyTop?: string;
  skyBottom?: string;
  groundTop?: string;
  groundBottom?: string;
  night?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_');
  return (
    <svg
      viewBox="0 0 800 600"
      className="block h-full w-full object-cover"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={`sky-${safeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={skyTop} />
          <stop offset="100%" stopColor={skyBottom} />
        </linearGradient>
        <linearGradient id={`hill-${safeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={groundTop} />
          <stop offset="100%" stopColor={groundBottom} />
        </linearGradient>
        <filter id={`shadow-${safeId}`} x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>
      <rect width="800" height="600" fill={`url(#sky-${safeId})`} />

      {/* Distant soft hills */}
      <path
        d="M0 410 Q180 350 380 398 T800 380 L800 600 L0 600 Z"
        fill={night ? '#1E293B' : '#A7F3D0'}
        opacity="0.55"
      />

      {/* Fluffy clouds (subtle at night) */}
      <g fill={night ? '#475569' : '#FFFFFF'} opacity={night ? '0.35' : '0.9'}>
        <ellipse cx="145" cy="92" rx="54" ry="26" />
        <circle cx="132" cy="80" r="24" />
        <circle cx="164" cy="76" r="28" />
        <ellipse cx="645" cy="96" rx="58" ry="24" />
        <circle cx="626" cy="84" r="24" />
        <circle cx="660" cy="80" r="27" />
      </g>

      {/* Rolling lush ground */}
      <path d="M0 445 Q230 395 445 438 T800 420 L800 600 L0 600 Z" fill={`url(#hill-${safeId})`} />
      <path
        d="M0 502 Q290 462 560 498 T800 482 L800 600 L0 600 Z"
        fill={groundBottom}
        opacity="0.72"
      />
      {!night && (
        <g opacity="0.7">
          {[85, 220, 480, 670, 745].map((tx, idx) => (
            <g key={tx} transform={`translate(${tx}, ${492 + (idx % 2) * 28})`}>
              <path d="M0 0 Q-5 -12 -10 -14 M0 0 Q0 -15 2 -17 M0 0 Q6 -12 10 -14" stroke="#15803D" strokeWidth="3" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      )}
      {children}
      {/* Subtle warm storybook inner frame */}
      <rect
        x="10"
        y="10"
        width="780"
        height="580"
        rx="24"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="6"
      />
    </svg>
  );
}

function Sun({ cx = 690, cy = 92 }: { cx?: number; cy?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="62" fill="#FEF08A" opacity="0.32" />
      <circle cx={cx} cy={cy} r="46" fill="#FDE047" opacity="0.55" />
      <circle cx={cx} cy={cy} r="34" fill="#FACC15" stroke="#D97706" strokeWidth="3.5" />
      <circle cx={cx - 10} cy={cy - 10} r="8" fill="#FEF9C3" opacity="0.75" />
    </g>
  );
}

function StoryChild({
  cx,
  cy,
  shirtColor = '#3B82F6',
  hairBow = false,
  smiling = true,
  waveRight = false,
}: {
  cx: number;
  cy: number;
  shirtColor?: string;
  hairBow?: boolean;
  smiling?: boolean;
  waveRight?: boolean;
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Legs & Shoes */}
      <rect x="-24" y="95" width="16" height="58" rx="8" fill="#F2B880" stroke="#472D1C" strokeWidth="3" />
      <rect x="8" y="95" width="16" height="58" rx="8" fill="#F2B880" stroke="#472D1C" strokeWidth="3" />
      <ellipse cx="-16" cy="154" rx="14" ry="8" fill="#1E293B" />
      <ellipse cx="16" cy="154" rx="14" ry="8" fill="#1E293B" />
      {/* Shirt/Dress */}
      <path
        d="M-36 22 Q0 12 36 22 L44 102 Q0 112 -44 102 Z"
        fill={shirtColor}
        stroke="#0F172A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M-16 20 L0 36 L16 20" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
      {/* Arms */}
      <path
        d="M-36 30 Q-66 52 -58 84"
        fill="none"
        stroke="#F2B880"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d={waveRight ? 'M36 30 Q68 2 62 -28' : 'M36 30 Q66 52 58 84'}
        fill="none"
        stroke="#F2B880"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <circle cx="-58" cy="84" r="9" fill="#F2B880" stroke="#472D1C" strokeWidth="2" />
      <circle cx={waveRight ? 62 : 58} cy={waveRight ? -28 : 84} r="9" fill="#F2B880" stroke="#472D1C" strokeWidth="2" />
      {/* Hair back */}
      <circle cx="0" cy="-24" r="46" fill="#1E1B18" />
      {hairBow && (
        <>
          <circle cx="-38" cy="-42" r="14" fill="#1E1B18" />
          <circle cx="38" cy="-42" r="14" fill="#1E1B18" />
          <circle cx="-34" cy="-42" r="7" fill="#EC4899" />
          <circle cx="34" cy="-42" r="7" fill="#EC4899" />
        </>
      )}
      {/* Face */}
      <circle cx="0" cy="-16" r="39" fill="#F7C59F" stroke="#472D1C" strokeWidth="3.2" />
      <path d="M-38 -24 Q0 -56 38 -24 Q18 -38 -18 -30 Z" fill="#1E1B18" />
      {/* Eyes + rosy cheeks + smile */}
      <circle cx="-14" cy="-18" r="5" fill="#1E293B" />
      <circle cx="14" cy="-18" r="5" fill="#1E293B" />
      <circle cx="-15.5" cy="-19.5" r="1.8" fill="#FFFFFF" />
      <circle cx="12.5" cy="-19.5" r="1.8" fill="#FFFFFF" />
      <ellipse cx="-22" cy="-7" rx="7" ry="4" fill="#FB7185" opacity="0.45" />
      <ellipse cx="22" cy="-7" rx="7" ry="4" fill="#FB7185" opacity="0.45" />
      {smiling ? (
        <path d="M-12 -3 Q0 10 12 -3" stroke="#991B1B" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      ) : (
        <circle cx="0" cy="2" r="5" fill="#991B1B" />
      )}
    </g>
  );
}

function FlowerBloom({ cx, cy, petalColor, scale = 1 }: { cx: number; cy: number; petalColor: string; scale?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path d="M0 16 V135" stroke="#15803D" strokeWidth="8" strokeLinecap="round" />
      <path d="M2 75 C28 58 46 66 44 82 C28 92 10 90 2 75 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
      <path d="M-2 95 C-28 78 -46 86 -44 102 C-28 112 -10 110 -2 95 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2.5" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy="-26"
          rx="16"
          ry="24"
          fill={petalColor}
          stroke="#0F172A"
          strokeOpacity="0.25"
          strokeWidth="2"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle cx="0" cy="0" r="16" fill="#FACC15" stroke="#B45309" strokeWidth="2.5" />
      <circle cx="-4" cy="-4" r="4" fill="#FEF9C3" />
    </g>
  );
}

export function SceneStorybookArt({
  visualSceneKey,
  title,
  isKannada,
}: SceneStorybookArtProps) {
  const key = visualSceneKey.toLowerCase();

  // ---------------------------------------------------------------------------
  // UNIT 1: TWO LITTLE HANDS & GREETINGS
  // ---------------------------------------------------------------------------
  if (key === 'tlh-warmup' || key === 'tlh-trace-hand') {
    return (
      <Frame id={key} skyTop="#FFF8E1" skyBottom="#E0F2FE" label={title}>
        <Sun cx={115} cy={92} />
        <rect x="155" y="75" width="490" height="420" rx="34" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <rect x="175" y="95" width="450" height="380" rx="26" fill="#FFFDF7" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="10 8" />
        {/* Cheerful raised handprint with inner palm detail */}
        <path
          d="M335 418 V262 a18 18 0 0 1 36 0 v76 M371 338 V215 a18 18 0 0 1 36 0 v123 M407 338 V228 a18 18 0 0 1 36 0 v110 M443 348 V265 a18 18 0 0 1 36 0 v98 c0 65-45 102-104 102 c-48 0-84-30-98-78 l-28-55 a18 18 0 0 1 32-18 l24 38"
          fill={key === 'tlh-trace-hand' ? '#FDE047' : '#F7C59F'}
          stroke="#0B3C7D"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M355 375 q35 -18 72 6" stroke="#D97706" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.45" />
        {[
          { x: 228, y: 155, c: '#EF4444' },
          { x: 565, y: 155, c: '#22C55E' },
          { x: 225, y: 410, c: '#F59E0B' },
          { x: 558, y: 405, c: '#3B82F6' },
        ].map((dot, i) => (
          <g key={i} transform={`translate(${dot.x}, ${dot.y})`}>
            <polygon points="0,-20 6,-6 20,-6 9,4 13,18 0,9 -13,18 -9,4 -20,-6 -6,-6" fill={dot.c} />
          </g>
        ))}
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">
          {key === 'tlh-trace-hand' ? 'Trace & Decorate Your Five Fingers!' : 'Wave Both Little Hands!'}
        </text>
      </Frame>
    );
  }

  if (key === 'tlh-actions' || key === 'tlh-head-toes' || key === 'tlh-pair-talk') {
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#FEF9C3" label={title}>
        <Sun cx={680} cy={88} />
        <StoryChild cx={240} cy={275} shirtColor="#2563EB" waveRight={key === 'tlh-head-toes'} />
        <StoryChild cx={560} cy={275} shirtColor="#EC4899" hairBow waveRight />
        {/* Friendly speech bubble in middle */}
        <rect x="278" y="88" width="244" height="84" rx="42" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <text x="400" y="140" textAnchor="middle" fill="#0B3C7D" fontSize="27" fontWeight="900">
          {key === 'tlh-pair-talk' ? 'What is this?' : key === 'tlh-head-toes' ? 'Head & Toes!' : 'Clap & Tap!'}
        </text>
      </Frame>
    );
  }

  if (key === 'tlh-sight' || key === 'tlh-rhyme' || key === 'tlh-az-chant' || key === 'grt-letters-gl' || key === 'grt-vowels') {
    const items =
      key === 'tlh-sight'
        ? [
            { label: 'One · 1', sub: 'nose, mouth', bg: '#FEF3C7', accent: '#D97706' },
            { label: 'Two · 2', sub: 'hands, eyes', bg: '#DBEAFE', accent: '#2563EB' },
            { label: 'Clap', sub: 'hands', bg: '#DCFCE7', accent: '#16A34A' },
            { label: 'Tap', sub: 'legs', bg: '#FCE7F3', accent: '#DB2777' },
          ]
        : key === 'grt-vowels'
          ? [
              { label: 'a · e', sub: 'cat · hen', bg: '#FEE2E2', accent: '#DC2626' },
              { label: 'i', sub: 'pin · big', bg: '#FEF3C7', accent: '#D97706' },
              { label: 'o', sub: 'pot · dog', bg: '#DCFCE7', accent: '#16A34A' },
              { label: 'u', sub: 'cup · sun', bg: '#DBEAFE', accent: '#2563EB' },
            ]
          : key === 'grt-letters-gl'
            ? [
                { label: 'G · H', sub: 'Grapes · Hat', bg: '#FEF3C7', accent: '#D97706' },
                { label: 'I · J', sub: 'Igloo · Jug', bg: '#DBEAFE', accent: '#2563EB' },
                { label: 'K · L', sub: 'Kite · Lion', bg: '#DCFCE7', accent: '#16A34A' },
                { label: 'Hop!', sub: 'Jump & Run', bg: '#FCE7F3', accent: '#DB2777' },
              ]
            : key === 'tlh-az-chant'
              ? [
                  { label: 'A – G', sub: 'Apple to Goat', bg: '#FEF3C7', accent: '#D97706' },
                  { label: 'H – N', sub: 'Hat to Nest', bg: '#DBEAFE', accent: '#2563EB' },
                  { label: 'O – T', sub: 'Owl to Tiger', bg: '#DCFCE7', accent: '#16A34A' },
                  { label: 'U – Z', sub: 'Umbrella to Zebra', bg: '#FCE7F3', accent: '#DB2777' },
                ]
              : [
                  { label: 'walk', sub: 'talk', bg: '#DBEAFE', accent: '#2563EB' },
                  { label: 'see', sub: 'me', bg: '#FEF3C7', accent: '#D97706' },
                  { label: 'clap', sub: 'tap', bg: '#DCFCE7', accent: '#16A34A' },
                  { label: 'wide', sub: 'side', bg: '#FCE7F3', accent: '#DB2777' },
                ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        {items.map((item, i) => {
          const x = 75 + (i % 2) * 335;
          const y = 78 + Math.floor(i / 2) * 225;
          return (
            <g key={item.label}>
              <rect x={x} y={y} width="315" height="196" rx="30" fill="#FFFFFF" stroke={item.accent} strokeWidth="6" />
              <rect x={x + 14} y={y + 14} width="287" height="168" rx="22" fill={item.bg} />
              <text x={x + 158} y={y + 102} textAnchor="middle" fill="#0B3C7D" fontSize="50" fontWeight="900">
                {item.label}
              </text>
              <text x={x + 158} y={y + 150} textAnchor="middle" fill={item.accent} fontSize="26" fontWeight="800">
                {item.sub}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'grt-who-greet' || key === 'grt-magic-words' || key === 'grt-save-water') {
    if (key === 'grt-save-water') {
      return (
        <Frame id={key} skyTop="#E0F2FE" skyBottom="#ECFDF5" label={title}>
          {/* Shiny metallic bathroom tap */}
          <path d="M170 155 H365 Q415 155 415 205 V235 H345 V208 Q345 198 330 198 H170 Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="6" />
          <rect x="330" y="96" width="100" height="36" rx="14" fill="#0284C7" stroke="#0B3C7D" strokeWidth="5" />
          <rect x="368" y="132" width="24" height="24" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
          {/* Smiling sparkling water droplet */}
          <path
            d="M380 260 c0 55-54 115-54 162 a54 54 0 0 0 108 0 c0-47-54-107-54-162 z"
            fill="#38BDF8"
            stroke="#0369A1"
            strokeWidth="6"
          />
          <ellipse cx="362" cy="390" rx="10" ry="22" fill="#E0F2FE" opacity="0.8" transform="rotate(-15 362 390)" />
          <circle cx="364" cy="405" r="5" fill="#0F172A" />
          <circle cx="396" cy="405" r="5" fill="#0F172A" />
          <path d="M368 424 q12 12 24 0" stroke="#0F172A" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Green checkmark badge */}
          <circle cx="575" cy="310" r="68" fill="#16A34A" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M540 310 l24 24 48-48" stroke="#FFFFFF" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
            Turn Off the Tap · Save Clean Water!
          </text>
        </Frame>
      );
    }
    const badges =
      key === 'grt-magic-words'
        ? [
            { label: 'Please', icon: '🙏', bg: '#FCE7F3', c: '#DB2777' },
            { label: 'Thank You', icon: '🌟', bg: '#DCFCE7', c: '#16A34A' },
            { label: 'Sorry', icon: '💛', bg: '#DBEAFE', c: '#2563EB' },
            { label: 'Excuse Me', icon: '😊', bg: '#FEF3C7', c: '#D97706' },
          ]
        : [
            { label: 'Namaste', icon: '🙏', bg: '#FEF3C7', c: '#D97706' },
            { label: 'Teacher', icon: '📚', bg: '#DBEAFE', c: '#2563EB' },
            { label: 'Parents', icon: '🏡', bg: '#FCE7F3', c: '#DB2777' },
            { label: 'Friends', icon: '🤝', bg: '#DCFCE7', c: '#16A34A' },
          ];
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#EEF6FF" label={title}>
        {badges.map((b, i) => {
          const x = 80 + (i % 2) * 335;
          const y = 85 + Math.floor(i / 2) * 218;
          return (
            <g key={b.label}>
              <rect x={x} y={y} width="305" height="190" rx="28" fill="#FFFFFF" stroke={b.c} strokeWidth="6" />
              <rect x={x + 12} y={y + 12} width="281" height="166" rx="20" fill={b.bg} />
              <text x={x + 152} y={y + 84} textAnchor="middle" fontSize="54">{b.icon}</text>
              <text x={x + 152} y={y + 146} textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
                {b.label}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'tlh-sense-cards') {
    const senses = [
      { x: 85, y: 82, label: 'Eyes · See', bg: '#DBEAFE', c: '#2563EB' },
      { x: 425, y: 82, label: 'Ears · Hear', bg: '#FEF3C7', c: '#D97706' },
      { x: 85, y: 310, label: 'Nose · Smell', bg: '#DCFCE7', c: '#16A34A' },
      { x: 425, y: 310, label: 'Mouth · Eat', bg: '#FCE7F3', c: '#EC4899' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        {senses.map((s, idx) => (
          <g key={s.label}>
            <rect x={s.x} y={s.y} width="290" height="198" rx="30" fill="#FFFFFF" stroke={s.c} strokeWidth="6" />
            <rect x={s.x + 12} y={s.y + 12} width="266" height="174" rx="22" fill={s.bg} />
            {idx === 0 && (
              <>
                <ellipse cx={s.x + 114} cy={s.y + 74} rx="26" ry="18" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="4" />
                <ellipse cx={s.x + 176} cy={s.y + 74} rx="26" ry="18" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="4" />
                <circle cx={s.x + 114} cy={s.y + 74} r="9" fill="#0B3C7D" />
                <circle cx={s.x + 176} cy={s.y + 74} r="9" fill="#0B3C7D" />
              </>
            )}
            {idx === 1 && (
              <path d={`M${s.x + 128} ${s.y + 42} c34-16 62 20 46 50 c-12 24-38 28-38 4`} fill="#F7C59F" stroke="#0B3C7D" strokeWidth="5" />
            )}
            {idx === 2 && (
              <path d={`M${s.x + 145} ${s.y + 38} l-22 54 h40`} fill="#F7C59F" stroke="#0B3C7D" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            )}
            {idx === 3 && (
              <path d={`M${s.x + 105} ${s.y + 64} q40 44 80 0 z`} fill="#EF4444" stroke="#0B3C7D" strokeWidth="5" />
            )}
            <text x={s.x + 145} y={s.y + 156} textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              {s.label}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (key === 'grt-self-intro') {
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#FFFBEB" label={title}>
        <Sun cx={680} cy={92} />
        <StoryChild cx={245} cy={290} shirtColor="#2563EB" waveRight />
        <path
          d="M355 150 H675 Q710 150 710 185 V255 Q710 290 675 290 H415 L360 325 L378 290 H355 Q320 290 320 255 V185 Q320 150 355 150 Z"
          fill="#FFFFFF"
          stroke="#0B3C7D"
          strokeWidth="6"
        />
        <text x="515" y="210" textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
          Hello! My name is...
        </text>
        <text x="515" y="255" textAnchor="middle" fill="#16A34A" fontSize="29" fontWeight="800">
          Nice to meet you!
        </text>
      </Frame>
    );
  }

  if (key === 'grt-day-night') {
    const times = [
      { x: 85, y: 80, title: 'Morning', sub: 'Good Morning!', bg: '#FEF3C7', c: '#F59E0B' },
      { x: 425, y: 80, title: 'Afternoon', sub: 'Good Afternoon!', bg: '#DBEAFE', c: '#EAB308' },
      { x: 85, y: 310, title: 'Evening', sub: 'Good Evening!', bg: '#FFEDD5', c: '#EA580C' },
      { x: 425, y: 310, title: 'Night', sub: 'Good Night!', bg: '#1E1B4B', c: '#FEF08A', dark: true },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFBEB" label={title}>
        {times.map((t) => (
          <g key={t.title}>
            <rect x={t.x} y={t.y} width="290" height="200" rx="28" fill={t.bg} stroke="#0B3C7D" strokeWidth="6" />
            <circle cx={t.x + 145} cy={t.y + 68} r="34" fill={t.c} />
            <text x={t.x + 145} y={t.y + 134} textAnchor="middle" fill={t.dark ? '#FFFFFF' : '#0B3C7D'} fontSize="29" fontWeight="900">
              {t.title}
            </text>
            <text x={t.x + 145} y={t.y + 170} textAnchor="middle" fill={t.dark ? '#FDE047' : '#1B5FB0'} fontSize="22" fontWeight="800">
              {t.sub}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (key === 'grt-sleep-night') {
    return (
      <Frame id={key} night skyTop="#0F172A" skyBottom="#1E1B4B" groundTop="#334155" groundBottom="#1E293B" label={title}>
        <circle cx="645" cy="115" r="46" fill="#FEF08A" />
        <circle cx="662" cy="106" r="38" fill="#1E1B4B" />
        {[125, 230, 355, 480, 540, 720].map((sx, idx) => (
          <circle key={sx} cx={sx} cy={88 + (idx % 3) * 32} r="4.5" fill="#FDE047" />
        ))}
        {/* Cozy bed with blanket & sleeping child */}
        <rect x="165" y="295" width="470" height="155" rx="24" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <rect x="180" y="340" width="440" height="110" rx="18" fill="#60A5FA" />
        <rect x="180" y="275" width="128" height="65" rx="18" fill="#FEF3C7" stroke="#0B3C7D" strokeWidth="4" />
        <circle cx="245" cy="272" r="36" fill="#F7C59F" stroke="#472D1C" strokeWidth="3.5" />
        <path d="M230 272 q6 5 12 0 M250 272 q6 5 12 0" stroke="#1E293B" strokeWidth="3" fill="none" />
        <text x="485" y="235" textAnchor="middle" fill="#FEF08A" fontSize="36" fontWeight="900">
          Good Night · Sweet Dreams! Zzz
        </text>
      </Frame>
    );
  }

  if (key === 'grt-family-play') {
    const members = [
      { x: 170, y: 270, c: '#2563EB', bow: false, lbl: 'Father' },
      { x: 325, y: 275, c: '#EC4899', bow: true, lbl: 'Mother' },
      { x: 475, y: 315, c: '#16A34A', bow: false, lbl: 'Brother' },
      { x: 620, y: 320, c: '#F59E0B', bow: true, lbl: 'Sister' },
    ];
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#FFFBEB" label={title}>
        <Sun cx={115} cy={90} />
        {members.map((m) => (
          <g key={m.lbl}>
            <g transform={m.y > 300 ? `translate(${m.x}, ${m.y}) scale(0.82)` : `translate(${m.x}, ${m.y}) scale(0.95)`}>
              <StoryChild cx={0} cy={0} shirtColor={m.c} hairBow={m.bow} />
            </g>
            <rect x={m.x - 58} y="475" width="116" height="40" rx="14" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="3" />
            <text x={m.x} y="502" textAnchor="middle" fill="#0B3C7D" fontSize="22" fontWeight="900">
              {m.lbl}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (key === 'grt-fm-words') {
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        <rect x="75" y="95" width="305" height="390" rx="32" fill="#DBEAFE" stroke="#0B3C7D" strokeWidth="6" />
        <text x="227" y="210" textAnchor="middle" fill="#0B3C7D" fontSize="92" fontWeight="900">f</text>
        <text x="227" y="295" textAnchor="middle" fill="#1D4ED8" fontSize="34" fontWeight="900">fish · fan</text>
        <text x="227" y="348" textAnchor="middle" fill="#1D4ED8" fontSize="34" fontWeight="900">fox · father</text>
        <rect x="420" y="95" width="305" height="390" rx="32" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />
        <text x="572" y="210" textAnchor="middle" fill="#0B3C7D" fontSize="92" fontWeight="900">m</text>
        <text x="572" y="295" textAnchor="middle" fill="#B45309" fontSize="34" fontWeight="900">mug · mat</text>
        <text x="572" y="348" textAnchor="middle" fill="#B45309" fontSize="34" fontWeight="900">milk · mother</text>
      </Frame>
    );
  }

  // ---------------------------------------------------------------------------
  // UNIT 2: PICTURE TIME, CAP-SELLER & MONKEYS, A FARM
  // ---------------------------------------------------------------------------
  if (key === 'cap-monkeys-take') {
    return (
      <Frame id={key} skyTop="#FEF9C3" skyBottom="#DCFCE7" label={title}>
        <Sun cx={685} cy={90} />
        {/* Lush Banyan Tree */}
        <path d="M350 155 Q340 310 325 460 H475 Q455 310 445 155 Z" fill="#92400E" stroke="#451A03" strokeWidth="4" />
        <circle cx="400" cy="145" r="145" fill="#16A34A" />
        <circle cx="285" cy="175" r="95" fill="#22C55E" />
        <circle cx="515" cy="175" r="95" fill="#22C55E" />
        {/* Sleeping cap-seller under tree + open basket */}
        <ellipse cx="220" cy="442" rx="78" ry="28" fill="#0284C7" stroke="#0B3C7D" strokeWidth="4" />
        <circle cx="145" cy="422" r="28" fill="#F7C59F" stroke="#78350F" strokeWidth="4" />
        <path d="M128 408 a24 20 0 0 1 36 -8" fill="#F59E0B" />
        <path d="M335 408 H495 L475 485 H355 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="5" />
        {/* Playful monkeys wearing stolen red & blue caps */}
        {[468, 595].map((mx, i) => (
          <g key={mx} transform={`translate(${mx}, ${245 + i * 48})`}>
            <path d="M-24 25 Q-60 40 -48 68" stroke="#78350F" strokeWidth="9" strokeLinecap="round" fill="none" />
            <ellipse cx="0" cy="40" rx="26" ry="30" fill="#78350F" />
            <circle cx="0" cy="0" r="32" fill="#78350F" />
            <circle cx="-30" cy="-4" r="11" fill="#FDE68A" />
            <circle cx="30" cy="-4" r="11" fill="#FDE68A" />
            <ellipse cx="0" cy="10" rx="21" ry="15" fill="#FDE68A" />
            <circle cx="-9" cy="-4" r="4" fill="#0F172A" />
            <circle cx="9" cy="-4" r="4" fill="#0F172A" />
            <path d="M-10 12 q10 8 20 0" stroke="#78350F" strokeWidth="3" fill="none" />
            <path d="M-28 -18 a28 24 0 0 1 56 0 z" fill={i === 0 ? '#EF4444' : '#3B82F6'} stroke="#0F172A" strokeWidth="3.5" />
          </g>
        ))}
        <text x="400" y="546" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
          Shhh! Naughty Monkeys Take All the Caps!
        </text>
      </Frame>
    );
  }

  if (key === 'cap-sequence') {
    const cards = [
      { n: '1', label: 'Nap under tree', bg: '#FEF3C7', c: '#D97706' },
      { n: '2', label: 'Monkeys take caps', bg: '#FEE2E2', c: '#DC2626' },
      { n: '3', label: 'Seller throws cap', bg: '#DBEAFE', c: '#2563EB' },
      { n: '4', label: 'Caps back in basket', bg: '#DCFCE7', c: '#16A34A' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        {cards.map((card, i) => {
          const x = 65 + (i % 2) * 355;
          const y = 70 + Math.floor(i / 2) * 240;
          return (
            <g key={card.n}>
              <rect x={x} y={y} width="315" height="210" rx="28" fill={card.bg} stroke={card.c} strokeWidth="5" />
              <circle cx={x + 48} cy={y + 48} r="26" fill="#0B3C7D" />
              <text x={x + 48} y={y + 58} textAnchor="middle" fill="#FFC93C" fontSize="28" fontWeight="900">
                {card.n}
              </text>
              {i === 0 && (
                <>
                  <rect x={x + 150} y={y + 85} width="28" height="75" rx="6" fill="#92400E" />
                  <circle cx={x + 164} cy={y + 68} r="44" fill="#22C55E" />
                </>
              )}
              {i === 1 && (
                <>
                  <circle cx={x + 172} cy={y + 94} r="30" fill="#78350F" />
                  <path d={`M${x + 142} ${y + 78} a30 26 0 0 1 60 0 z`} fill="#EF4444" />
                </>
              )}
              {i === 2 && (
                <>
                  <circle cx={x + 140} cy={y + 94} r="26" fill="#F7C59F" />
                  <path d={`M${x + 195} ${y + 115} a26 20 0 0 1 52 0 z`} fill="#EF4444" />
                </>
              )}
              {i === 3 && (
                <>
                  <path d={`M${x + 115} ${y + 100} H${x + 245} L${x + 225} ${y + 152} H${x + 135} Z`} fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
                  <circle cx={x + 165} cy={y + 88} r="18" fill="#EF4444" />
                  <circle cx={x + 195} cy={y + 88} r="18" fill="#3B82F6" />
                </>
              )}
              <text x={x + 158} y={y + 188} textAnchor="middle" fill="#0B3C7D" fontSize="22" fontWeight="900">
                {card.label}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'cap-opposites') {
    return (
      <Frame id={key} skyTop="#FFF8E1" skyBottom="#FEF3C7" label={title}>
        <rect x="65" y="85" width="315" height="400" rx="30" fill="#FFFFFF" stroke="#16A34A" strokeWidth="6" />
        <rect x="420" y="85" width="315" height="400" rx="30" fill="#FFFFFF" stroke="#DC2626" strokeWidth="6" />
        <circle cx="222" cy="220" r="88" fill="#EF4444" />
        <text x="222" y="232" textAnchor="middle" fill="#FFFFFF" fontSize="32" fontWeight="900">BIG · UP</text>
        <circle cx="577" cy="245" r="46" fill="#3B82F6" />
        <text x="577" y="340" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">small · down</text>
        <path d="M222 435 V375 M198 398 L222 375 L246 398" stroke="#16A34A" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M577 375 V435 M553 412 L577 435 L601 412" stroke="#DC2626" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Frame>
    );
  }

  if (key === 'cap-mouse-cat') {
    return (
      <Frame id={key} skyTop="#BAE6FD" skyBottom="#FEF9C3" label={title}>
        <Sun />
        {/* Cute orange cat */}
        <ellipse cx="220" cy="405" rx="52" ry="42" fill="#FB923C" stroke="#9A3412" strokeWidth="4" />
        <circle cx="220" cy="340" r="50" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
        <polygon points="180,305 192,258 214,296" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
        <polygon points="260,305 248,258 226,296" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
        <circle cx="204" cy="332" r="6.5" fill="#0F172A" />
        <circle cx="236" cy="332" r="6.5" fill="#0F172A" />
        <path d="M208 352 q12 10 24 0" stroke="#7C2D12" strokeWidth="3.5" fill="none" />
        {/* Playful little grey mouse */}
        <path d="M510 420 Q470 400 480 375" stroke="#64748B" strokeWidth="6" fill="none" strokeLinecap="round" />
        <ellipse cx="565" cy="410" rx="54" ry="34" fill="#94A3B8" stroke="#334155" strokeWidth="4" />
        <circle cx="525" cy="378" r="18" fill="#CBD5E1" stroke="#334155" strokeWidth="4" />
        <circle cx="560" cy="378" r="18" fill="#CBD5E1" stroke="#334155" strokeWidth="4" />
        <circle cx="617" cy="412" r="7" fill="#FB7185" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          Catch Me If You Can!
        </text>
      </Frame>
    );
  }

  if (key === 'cap-cat-mask') {
    return (
      <Frame id={key} skyTop="#FDF2F8" skyBottom="#FEF9C3" label={title}>
        <polygon points="255,190 275,86 345,165" fill="#FB923C" stroke="#0B3C7D" strokeWidth="5" />
        <polygon points="545,190 525,86 455,165" fill="#FB923C" stroke="#0B3C7D" strokeWidth="5" />
        <ellipse cx="400" cy="280" rx="165" ry="125" fill="#FDBA74" stroke="#0B3C7D" strokeWidth="6" />
        <circle cx="335" cy="260" r="28" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <circle cx="465" cy="260" r="28" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <circle cx="335" cy="260" r="12" fill="#0B3C7D" />
        <circle cx="465" cy="260" r="12" fill="#0B3C7D" />
        <polygon points="382,302 418,302 400,324" fill="#EC4899" />
        <path d="M175 282 H285 M180 318 H285 M515 282 H625 M515 318 H620" stroke="#0B3C7D" strokeWidth="6" strokeLinecap="round" />
        <text x="400" y="510" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          -at Word Family · bat · cat · mat · rat · hat
        </text>
      </Frame>
    );
  }

  if (key === 'cap-basket-walk' || key === 'cap-empty-basket' || key === 'cap-throw-trick' || key === 'cap-full-basket') {
    const isEmpty = key === 'cap-empty-basket';
    const isThrow = key === 'cap-throw-trick';
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#ECFDF5" label={title}>
        <Sun cx={680} cy={90} />
        <rect x="495" y="135" width="75" height="325" rx="18" fill="#92400E" />
        <circle cx="532" cy="145" r="120" fill="#16A34A" />
        <StoryChild cx={245} cy={315} shirtColor="#0284C7" smiling={!isEmpty} />
        <path d="M175 215 H315 L295 275 H195 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="5" />
        {!isEmpty && !isThrow && (
          <>
            <path d="M195 215 a24 22 0 0 1 48 0 z" fill="#EF4444" stroke="#0F172A" strokeWidth="3" />
            <path d="M235 215 a24 22 0 0 1 48 0 z" fill="#3B82F6" stroke="#0F172A" strokeWidth="3" />
            <path d="M215 196 a24 22 0 0 1 48 0 z" fill="#FACC15" stroke="#0F172A" strokeWidth="3" />
          </>
        )}
        {isThrow && (
          <>
            <path d="M365 445 a34 26 0 0 1 68 0 z" fill="#EF4444" stroke="#0F172A" strokeWidth="4" />
            <path d="M282 345 Q340 375 385 415" stroke="#0B3C7D" strokeWidth="6" strokeDasharray="10 8" fill="none" />
          </>
        )}
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          {isEmpty
            ? 'Empty Basket! Where are the caps?'
            : isThrow
              ? 'Clever Trick: Throw Cap Down!'
              : key === 'cap-full-basket'
                ? 'Full Basket of Caps Collected!'
                : 'Red, Blue & Yellow Caps!'}
        </text>
      </Frame>
    );
  }

  // ---------------------------------------------------------------------------
  // UNIT 4: RAINBOW & SEASONS
  // ---------------------------------------------------------------------------
  if (key === 'ana-window-rain') {
    return (
      <Frame id={key} skyTop="#BAE6FD" skyBottom="#E0F2FE" label={title}>
        <rect x="170" y="88" width="460" height="395" rx="26" fill="#FFFDF5" stroke="#92400E" strokeWidth="14" />
        <rect x="200" y="118" width="400" height="335" rx="14" fill="#38BDF8" />
        {[260, 340, 420, 500, 550].map((rx, idx) => (
          <path key={rx} d={`M${rx} ${160 + (idx % 2) * 45} c0 22-14 36-14 50 a14 14 0 0 0 28 0 c0-14-14-28-14-50z`} fill="#E0F2FE" />
        ))}
        <line x1="400" y1="118" x2="400" y2="453" stroke="#92400E" strokeWidth="10" />
        <line x1="200" y1="286" x2="600" y2="286" stroke="#92400E" strokeWidth="10" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
          Watching Cool Raindrops Outside the Window
        </text>
      </Frame>
    );
  }

  if (key === 'rainbow-warmup') {
    return (
      <Frame id={key} skyTop="#E0F2FE" skyBottom="#FEF9C3" label={title}>
        <Sun cx={220} cy={170} />
        {[420, 480, 540, 600].map((rx, i) => (
          <path key={rx} d={`M${rx} ${105 + (i % 2) * 35} c0 22-14 38-14 52 a14 14 0 0 0 28 0 c0-14-14-30-14-52z`} fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
        ))}
        <path d="M160 440 A240 200 0 0 1 640 440" stroke="#EF4444" strokeWidth="18" fill="none" strokeDasharray="18 14" />
        <path d="M195 440 A205 170 0 0 1 605 440" stroke="#FACC15" strokeWidth="18" fill="none" strokeDasharray="18 14" />
        <path d="M230 440 A170 140 0 0 1 570 440" stroke="#22C55E" strokeWidth="18" fill="none" strokeDasharray="18 14" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
          Trace &amp; Colour Your Seven-Colour Rainbow!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('rainbow-')) {
    const colors = ['#7C3AED', '#4F46E5', '#2563EB', '#16A34A', '#FACC15', '#F97316', '#EF4444'];
    return (
      <Frame id={key} skyTop="#E0F2FE" skyBottom="#FFFBEB" label={title}>
        {key === 'rainbow-nature' ? (
          <>
            <Sun cx={110} cy={88} />
            <FlowerBloom cx={140} cy={275} petalColor="#EF4444" scale={0.9} />
            <FlowerBloom cx={265} cy={265} petalColor="#F97316" scale={0.95} />
            <FlowerBloom cx={395} cy={275} petalColor="#FACC15" scale={0.9} />
            <FlowerBloom cx={525} cy={265} petalColor="#22C55E" scale={0.95} />
            <FlowerBloom cx={655} cy={275} petalColor="#8B5CF6" scale={0.9} />
          </>
        ) : (
          <>
            {colors.map((c, idx) => (
              <path
                key={c}
                d={`M${90 + idx * 28} 440 A${310 - idx * 28} ${310 - idx * 28} 0 0 1 ${710 - idx * 28} 440`}
                stroke={c}
                strokeWidth="26"
                fill="none"
                strokeLinecap="round"
              />
            ))}
            <Sun cx={135} cy={120} />
            {key === 'rainbow-vibgyor' && (
              <g>
                {['V', 'I', 'B', 'G', 'Y', 'O', 'R'].map((ch, idx) => (
                  <g key={ch} transform={`translate(${112 + idx * 92}, 498)`}>
                    <circle cx="0" cy="0" r="30" fill={colors[idx]} stroke="#FFFFFF" strokeWidth="4" />
                    <text x="0" y="10" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900">
                      {ch}
                    </text>
                  </g>
                ))}
              </g>
            )}
            {key === 'rainbow-celebrate' && (
              <g>
                <rect x="295" y="340" width="210" height="135" rx="18" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
                <line x1="400" y1="340" x2="400" y2="475" stroke="#0B3C7D" strokeWidth="5" />
                <circle cx="245" cy="145" r="14" fill="#FACC15" />
                <circle cx="570" cy="145" r="14" fill="#EC4899" />
              </g>
            )}
          </>
        )}
      </Frame>
    );
  }

  if (key === 'seasons-warmup') {
    const quadrants = [
      { x: 90, y: 78, icon: '🌸', bg: '#DCFCE7', title: 'Spring', c: '#EC4899' },
      { x: 420, y: 78, icon: '☀️', bg: '#FEF9C3', title: 'Summer', c: '#F59E0B' },
      { x: 90, y: 310, icon: '☔', bg: '#DBEAFE', title: 'Monsoon', c: '#0284C7' },
      { x: 420, y: 310, icon: '🧣', bg: '#EEF2FF', title: 'Winter', c: '#6366F1' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        {quadrants.map((q) => (
          <g key={q.title}>
            <rect x={q.x} y={q.y} width="290" height="202" rx="28" fill="#FFFFFF" stroke={q.c} strokeWidth="6" />
            <rect x={q.x + 12} y={q.y + 12} width="266" height="178" rx="20" fill={q.bg} />
            <text x={q.x + 145} y={q.y + 94} textAnchor="middle" fontSize="60">{q.icon}</text>
            <text x={q.x + 145} y={q.y + 158} textAnchor="middle" fill="#0B3C7D" fontSize="32" fontWeight="900">
              {q.title}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (key === 'seasons-winter-cozy') {
    return (
      <Frame id={key} skyTop="#E0E7FF" skyBottom="#F8FAFC" groundTop="#E2E8F0" groundBottom="#CBD5E1" label={title}>
        <path d="M245 200 H385 L445 280 L405 315 L375 270 V435 H255 V270 L225 315 L185 280 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="6" strokeLinejoin="round" />
        <path d="M255 335 H375" stroke="#FACC15" strokeWidth="16" />
        <circle cx="570" cy="240" r="24" fill="#FACC15" stroke="#7F1D1D" strokeWidth="5" />
        <path d="M490 340 a80 78 0 0 1 160 0 z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="6" />
        <rect x="480" y="340" width="180" height="36" rx="14" fill="#FACC15" stroke="#1E3A8A" strokeWidth="5" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          Cozy Sweater &amp; Woollen Cap in Winter!
        </text>
      </Frame>
    );
  }

  if (key === 'seasons-spring-garden') {
    return (
      <Frame id={key} skyTop="#ECFDF5" skyBottom="#FEF9C3" label={title}>
        <Sun cx={680} cy={90} />
        <FlowerBloom cx={185} cy={270} petalColor="#EC4899" />
        <FlowerBloom cx={400} cy={255} petalColor="#F59E0B" />
        <FlowerBloom cx={615} cy={270} petalColor="#8B5CF6" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="31" fontWeight="900">
          Spring Flowers &amp; Warm Summer Sunshine
        </text>
      </Frame>
    );
  }

  if (key.startsWith('seasons-')) {
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#FEF3C7" label={title}>
        {key === 'seasons-draw' ? (
          <>
            <rect x="200" y="90" width="400" height="310" rx="22" fill="#FFFFFF" stroke="#92400E" strokeWidth="10" />
            <Sun cx={495} cy={170} />
            <path d="M225 355 Q320 290 400 335 T575 325 L575 380 L225 380 Z" fill="#22C55E" />
            <rect x="330" y="400" width="22" height="115" fill="#92400E" />
            <rect x="448" y="400" width="22" height="115" fill="#92400E" />
            <text x="400" y="555" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
              Draw Your Favourite Season!
            </text>
          </>
        ) : key === 'seasons-clothes' ? (
          <>
            <rect x="75" y="120" width="195" height="320" rx="26" fill="#FEF3C7" stroke="#D97706" strokeWidth="5" />
            <text x="172" y="255" textAnchor="middle" fontSize="72">👒</text>
            <text x="172" y="385" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">Summer · Cap</text>
            <rect x="302" y="120" width="195" height="320" rx="26" fill="#DBEAFE" stroke="#0284C7" strokeWidth="5" />
            <text x="400" y="255" textAnchor="middle" fontSize="72">☂️</text>
            <text x="400" y="385" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">Rainy · Umbrella</text>
            <rect x="529" y="120" width="195" height="320" rx="26" fill="#EDE9FE" stroke="#6366F1" strokeWidth="5" />
            <text x="626" y="255" textAnchor="middle" fontSize="72">🧥</text>
            <text x="626" y="385" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">Winter · Coat</text>
          </>
        ) : (
          <>
            <path d="M105 265 a125 110 0 0 1 250 0 z" fill="#EC4899" stroke="#831843" strokeWidth="5" />
            <path d="M230 265 v165 a24 24 0 0 1 -48 0" stroke="#0B3C7D" strokeWidth="10" strokeLinecap="round" fill="none" />
            {[140, 210, 285, 330].map((rx, i) => (
              <path key={rx} d={`M${rx} ${105 + (i % 2) * 35} c0 18-12 30-12 40 a12 12 0 0 0 24 0 c0-10-12-22-12-40z`} fill="#0284C7" />
            ))}
            <path d="M495 190 H625 L685 270 L645 300 L615 260 V415 H505 V260 L475 300 L435 270 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" strokeLinejoin="round" />
            <path d="M505 320 H615" stroke="#FACC15" strokeWidth="14" />
            <circle cx="560" cy="128" r="24" fill="#FACC15" stroke="#7F1D1D" strokeWidth="4" />
            <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              Monsoon Rain &amp; Cozy Winter Warmth
            </text>
          </>
        )}
      </Frame>
    );
  }

  // ---------------------------------------------------------------------------
  // UNIT 3: FOOD & PICTURES
  // ---------------------------------------------------------------------------
  if (key.startsWith('food-') || key.startsWith('fun-')) {
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#ECFDF5" label={title}>
        {key === 'food-meals' ? (
          <>
            {[
              { x: 160, icon: '🌅', label: 'Breakfast', sub: 'Morning', bg: '#FEF3C7', c: '#D97706' },
              { x: 400, icon: '☀️', label: 'Lunch', sub: 'Noon', bg: '#DBEAFE', c: '#0284C7' },
              { x: 640, icon: '🌙', label: 'Dinner', sub: 'Night', bg: '#EDE9FE', c: '#6366F1' },
            ].map((m) => (
              <g key={m.label}>
                <rect x={m.x - 102} y="115" width="204" height="335" rx="30" fill="#FFFFFF" stroke={m.c} strokeWidth="6" />
                <rect x={m.x - 90} y="127" width="180" height="311" rx="22" fill={m.bg} />
                <text x={m.x} y="242" textAnchor="middle" fontSize="72">{m.icon}</text>
                <text x={m.x} y="340" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
                  {m.label}
                </text>
                <text x={m.x} y="388" textAnchor="middle" fill={m.c} fontSize="24" fontWeight="800">
                  {m.sub}
                </text>
              </g>
            ))}
          </>
        ) : key === 'food-a-an' ? (
          <>
            <rect x="75" y="115" width="300" height="340" rx="32" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />
            <rect x="425" y="115" width="300" height="340" rx="32" fill="#DBEAFE" stroke="#2563EB" strokeWidth="6" />
            <text x="225" y="235" textAnchor="middle" fill="#0B3C7D" fontSize="72" fontWeight="900">an</text>
            <text x="225" y="325" textAnchor="middle" fill="#DC2626" fontSize="32" fontWeight="900">an apple · an egg</text>
            <text x="225" y="380" textAnchor="middle" fill="#9A3412" fontSize="26" fontWeight="800">(before a, e, i, o, u)</text>
            <text x="575" y="235" textAnchor="middle" fill="#0B3C7D" fontSize="72" fontWeight="900">a</text>
            <text x="575" y="325" textAnchor="middle" fill="#16A34A" fontSize="32" fontWeight="900">a banana · a dosa</text>
            <text x="575" y="380" textAnchor="middle" fill="#1E40AF" fontSize="26" fontWeight="800">(before consonants)</text>
          </>
        ) : key === 'fun-apple-trace' ? (
          <>
            <rect x="175" y="88" width="450" height="395" rx="34" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
            <path d="M400 200 c-75-30-145 25-145 115 0 90 65 150 120 150 18 0 25-8 25-8 s7 8 25 8 c55 0 120-60 120-150 0-90-70-145-145-115 z" fill="#EF4444" stroke="#991B1B" strokeWidth="8" strokeDasharray="16 10" />
            <ellipse cx="330" cy="275" rx="18" ry="38" fill="#FCA5A5" opacity="0.65" transform="rotate(-18 330 275)" />
            <path d="M400 200 V142" stroke="#78350F" strokeWidth="12" strokeLinecap="round" />
            <path d="M408 162 c35-38 85-28 92 8 c-35 22-70 16-92-8 z" fill="#22C55E" />
            <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              Trace &amp; Colour the Sweet Red Apple!
            </text>
          </>
        ) : key === 'fun-tastes' || key === 'fun-phonics' ? (
          <>
            {[
              { x: 85, y: 85, title: key === 'fun-phonics' ? 'M · Mango' : 'Sweet · Mango', icon: '🥭', bg: '#FEF3C7', c: '#D97706' },
              { x: 425, y: 85, title: key === 'fun-phonics' ? 'P · Peas' : 'Green · Peas', icon: '🫛', bg: '#DCFCE7', c: '#16A34A' },
              { x: 85, y: 310, title: key === 'fun-phonics' ? 'T · Tomato' : 'Red · Tomato', icon: '🍅', bg: '#FEE2E2', c: '#DC2626' },
              { x: 425, y: 310, title: key === 'fun-phonics' ? 'B · Banana' : 'Yellow · Banana', icon: '🍌', bg: '#FFFBEB', c: '#CA8A04' },
            ].map((it) => (
              <g key={it.title}>
                <rect x={it.x} y={it.y} width="290" height="196" rx="28" fill="#FFFFFF" stroke={it.c} strokeWidth="6" />
                <rect x={it.x + 12} y={it.y + 12} width="266" height="172" rx="20" fill={it.bg} />
                <text x={it.x + 145} y={it.y + 92} textAnchor="middle" fontSize="58">{it.icon}</text>
                <text x={it.x + 145} y={it.y + 152} textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
                  {it.title}
                </text>
              </g>
            ))}
          </>
        ) : key === 'food-tiffin-share' ? (
          <>
            {[
              { x: 160, icon: '🥘', bg: '#FEF3C7', lbl: 'Idli · Chutney', c: '#D97706' },
              { x: 400, icon: '🥞', bg: '#DCFCE7', lbl: 'Dosa · Sambar', c: '#16A34A' },
              { x: 640, icon: '🍎', bg: '#DBEAFE', lbl: 'Chapati · Fruit', c: '#2563EB' },
            ].map((card) => (
              <g key={card.lbl}>
                <rect x={card.x - 102} y="125" width="204" height="325" rx="30" fill="#FFFFFF" stroke={card.c} strokeWidth="6" />
                <rect x={card.x - 90} y="137" width="180" height="301" rx="22" fill={card.bg} />
                <text x={card.x} y="255" textAnchor="middle" fontSize="72">{card.icon}</text>
                <text x={card.x} y="388" textAnchor="middle" fill="#0B3C7D" fontSize="24" fontWeight="900">
                  {card.lbl}
                </text>
              </g>
            ))}
          </>
        ) : key === 'food-zero-waste' ? (
          <>
            <circle cx="240" cy="295" r="115" fill="#FFFFFF" stroke="#16A34A" strokeWidth="10" />
            <circle cx="240" cy="295" r="42" fill="#16A34A" />
            <path d="M220 295 l14 14 28-28" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" fill="none" />
            <text x="240" y="465" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">Clean Plate · No Waste</text>
            <text x="565" y="315" textAnchor="middle" fontSize="110">🍎</text>
            <text x="565" y="465" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">Wash Fruits First</text>
          </>
        ) : key === 'food-riddles' ? (
          <>
            <Sun cx={115} cy={88} />
            {[
              { x: 165, bg: '#FEF3C7', c: '#D97706', lbl: 'Sweet Fruit' },
              { x: 400, bg: '#DCFCE7', c: '#16A34A', lbl: 'Crunchy Carrot' },
              { x: 635, bg: '#FCE7F3', c: '#DB2777', lbl: 'Warm Tiffin' },
            ].map((card) => (
              <g key={card.x}>
                <rect x={card.x - 102} y="140" width="204" height="305" rx="28" fill="#FFFFFF" stroke={card.c} strokeWidth="6" />
                <rect x={card.x - 90} y="152" width="180" height="281" rx="20" fill={card.bg} />
                <circle cx={card.x} cy="252" r="52" fill="#FFFFFF" stroke={card.c} strokeWidth="5" />
                <text x={card.x} y="274" textAnchor="middle" fill="#DC2626" fontSize="64" fontWeight="900">?</text>
                <text x={card.x} y="382" textAnchor="middle" fill="#0B3C7D" fontSize="24" fontWeight="900">
                  {card.lbl}
                </text>
              </g>
            ))}
          </>
        ) : (
          <>
            <Sun />
            <circle cx="400" cy="310" r="165" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="8" />
            <text x="345" y="295" textAnchor="middle" fontSize="72">🥭</text>
            <text x="455" y="295" textAnchor="middle" fontSize="72">🍌</text>
            <text x="400" y="385" textAnchor="middle" fontSize="72">🥕</text>
            <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              Welcome to Unit 3: Tasty Healthy Food!
            </text>
          </>
        )}
      </Frame>
    );
  }

  // ---------------------------------------------------------------------------
  // FARM & PICTURE TIME SCENES
  // ---------------------------------------------------------------------------
  if (key === 'pt-rhyme-1to5') {
    const nums = ['1', '2', '3', '4', '5'];
    const cols = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6'];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFBEB" label={title}>
        {nums.map((n, i) => {
          const x = 60 + i * 142;
          return (
            <g key={n}>
              <rect x={x} y={165 - (i % 2) * 32} width="122" height="235" rx="26" fill="#FFFFFF" stroke={cols[i]} strokeWidth="8" />
              <text x={x + 61} y={302 - (i % 2) * 32} textAnchor="middle" fill="#0B3C7D" fontSize="82" fontWeight="900">
                {n}
              </text>
            </g>
          );
        })}
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          One, Two, Three, Four, Five — Let Us Count Alive!
        </text>
      </Frame>
    );
  }

  if (key === 'pt-en-rhymes' || key === 'farm-sounds' || key === 'farm-babies' || key === 'farm-words') {
    const cards =
      key === 'pt-en-rhymes'
        ? [
            { top: 'hen', sub: '-en family', icon: '🐔', bg: '#FEF3C7', c: '#D97706' },
            { top: 'pen', sub: '-en family', icon: '🖊️', bg: '#DBEAFE', c: '#2563EB' },
            { top: 'ten', sub: '-en family', icon: '🔟', bg: '#DCFCE7', c: '#16A34A' },
            { top: 'den', sub: '-en family', icon: '🦁', bg: '#FCE7F3', c: '#DB2777' },
          ]
        : key === 'farm-sounds'
          ? [
              { top: 'Hen', sub: 'Cluck-cluck!', icon: '🐔', bg: '#FEF3C7', c: '#D97706' },
              { top: 'Duck', sub: 'Quack-quack!', icon: '🦆', bg: '#DBEAFE', c: '#0284C7' },
              { top: 'Dog', sub: 'Bow-wow!', icon: '🐶', bg: '#DCFCE7', c: '#16A34A' },
              { top: 'Sheep', sub: 'Baa-baa!', icon: '🐑', bg: '#FCE7F3', c: '#DB2777' },
            ]
          : key === 'farm-babies'
            ? [
                { top: 'Cow → Calf', sub: 'Mother & Baby', icon: '🐄', bg: '#FEF3C7', c: '#D97706' },
                { top: 'Hen → Chick', sub: 'Mother & Baby', icon: '🐣', bg: '#DCFCE7', c: '#16A34A' },
                { top: 'Duck → Duckling', sub: 'Mother & Baby', icon: '🦆', bg: '#DBEAFE', c: '#0284C7' },
                { top: 'Cat → Kitten', sub: 'Mother & Baby', icon: '🐱', bg: '#FCE7F3', c: '#DB2777' },
              ]
            : [
                { top: 'Barn', sub: 'Red Farm Shed', icon: '🏚️', bg: '#FEE2E2', c: '#DC2626' },
                { top: 'Hay', sub: 'Golden Straw', icon: '🌾', bg: '#FEF3C7', c: '#D97706' },
                { top: 'Well', sub: 'Cool Water', icon: '🪣', bg: '#DBEAFE', c: '#2563EB' },
                { top: 'Pond', sub: 'Happy Ducks', icon: '🦆', bg: '#DCFCE7', c: '#16A34A' },
              ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFBEB" label={title}>
        {cards.map((c, i) => {
          const x = 80 + (i % 2) * 335;
          const y = 82 + Math.floor(i / 2) * 218;
          return (
            <g key={c.top}>
              <rect x={x} y={y} width="305" height="190" rx="28" fill="#FFFFFF" stroke={c.c} strokeWidth="6" />
              <rect x={x + 12} y={y + 12} width="281" height="166" rx="20" fill={c.bg} />
              <text x={x + 152} y={y + 74} textAnchor="middle" fontSize="48">{c.icon}</text>
              <text x={x + 152} y={y + 128} textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
                {c.top}
              </text>
              <text x={x + 152} y={y + 162} textAnchor="middle" fill={c.c} fontSize="22" fontWeight="800">
                {c.sub}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'pt-welcome') {
    return (
      <Frame id={key} skyTop="#BAE6FD" skyBottom="#FEF9C3" label={title}>
        <Sun cx={680} cy={92} />
        <rect x="135" y="180" width="52" height="260" rx="14" fill="#92400E" />
        <circle cx="160" cy="175" r="108" fill="#16A34A" />
        <ellipse cx="525" cy="435" rx="170" ry="48" fill="#38BDF8" stroke="#0284C7" strokeWidth="5" />
        <text x="510" y="425" textAnchor="middle" fontSize="64">🦆</text>
        <text x="360" y="210" textAnchor="middle" fontSize="58">🦋</text>
        <text x="530" y="150" textAnchor="middle" fontSize="52">🦜</text>
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          Unit 2 · Life Around Us: Birds, Trees &amp; Animals!
        </text>
      </Frame>
    );
  }

  if (key === 'pt-habitats') {
    const habitats = [
      { x: 160, icon: '🐟', bg: '#E0F2FE', label: 'Water · Fish', c: '#0284C7' },
      { x: 400, icon: '🐦', bg: '#DCFCE7', label: 'Tree · Bird', c: '#16A34A' },
      { x: 640, icon: '🦁', bg: '#FEF3C7', label: 'Den · Lion', c: '#D97706' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFFFF" label={title}>
        {habitats.map((h) => (
          <g key={h.label}>
            <rect x={h.x - 102} y="120" width="204" height="335" rx="28" fill="#FFFFFF" stroke={h.c} strokeWidth="6" />
            <rect x={h.x - 90} y="132" width="180" height="311" rx="20" fill={h.bg} />
            <text x={h.x} y="255" textAnchor="middle" fontSize="78">{h.icon}</text>
            <text x={h.x} y="388" textAnchor="middle" fill="#0B3C7D" fontSize="26" fontWeight="900">
              {h.label}
            </text>
          </g>
        ))}
      </Frame>
    );
  }

  if (key === 'farm-cow-moo') {
    return (
      <Frame id={key} skyTop="#E0F2FE" skyBottom="#DCFCE7" label={title}>
        <Sun cx={115} cy={90} />
        <ellipse cx="355" cy="360" rx="115" ry="72" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <circle cx="325" cy="345" r="24" fill="#1E293B" />
        <circle cx="395" cy="380" r="20" fill="#1E293B" />
        <circle cx="485" cy="295" r="52" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <ellipse cx="515" cy="312" rx="34" ry="22" fill="#FBCFE8" stroke="#0B3C7D" strokeWidth="4" />
        <circle cx="485" cy="285" r="5.5" fill="#0F172A" />
        <ellipse cx="620" cy="185" rx="118" ry="54" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <text x="620" y="196" textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
          Moo-moo!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('farm-') || key.startsWith('pt-')) {
    return (
      <Frame id={key} label={title}>
        <Sun cx={125} cy={90} />
        {key === 'pt-draw-nature' ? (
          <>
            <rect x="190" y="95" width="420" height="325" rx="24" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
            <FlowerBloom cx={400} cy={225} petalColor="#F472B6" scale={1.15} />
            <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              Draw, Colour &amp; Speak About Nature!
            </text>
          </>
        ) : key === 'farm-help' ? (
          <>
            <ellipse cx="400" cy="395" rx="155" ry="48" fill="#38BDF8" stroke="#0284C7" strokeWidth="5" />
            <text x="275" y="340" textAnchor="middle" fontSize="64">🐥</text>
            <text x="400" y="355" textAnchor="middle" fontSize="68">🦆</text>
            <text x="525" y="340" textAnchor="middle" fontSize="64">🐄</text>
            <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
              Feed &amp; Care Kindly for Farm Animals!
            </text>
          </>
        ) : (
          <>
            <polygon points="100,260 250,150 400,260" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" />
            <rect x="125" y="260" width="250" height="190" rx="8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="5" />
            <rect x="210" y="340" width="80" height="110" fill="#78350F" />
            <text x="570" y="405" textAnchor="middle" fontSize="96">🐓</text>
          </>
        )}
      </Frame>
    );
  }

  // ---------------------------------------------------------------------------
  // KANNADA STORYBOOK SCENES
  // ---------------------------------------------------------------------------
  if (key === 'kan-vandane-heroes') {
    const heroes = [
      { x: 160, icon: '🩺', label: 'ವೈದ್ಯರು', bg: '#ECFEFF', c: '#0284C7' },
      { x: 400, icon: '🌾', label: 'ರೈತ', bg: '#F0FDF4', c: '#16A34A' },
      { x: 640, icon: '🎖️', label: 'ಯೋಧ', bg: '#FFFBEB', c: '#D97706' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFFBEB" label={title}>
        {heroes.map((h) => (
          <g key={h.label}>
            <rect x={h.x - 102} y="105" width="204" height="365" rx="30" fill="#FFFFFF" stroke={h.c} strokeWidth="6" />
            <rect x={h.x - 90} y="117" width="180" height="341" rx="22" fill={h.bg} />
            <circle cx={h.x} cy="235" r="64" fill="#FFFFFF" stroke={h.c} strokeWidth="5" />
            <text x={h.x} y="256" textAnchor="middle" fontSize="64">{h.icon}</text>
            <text x={h.x} y="388" textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
              {h.label}
            </text>
          </g>
        ))}
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ದೇಶ ಸೇವಕರಿಗೆ ಪ್ರೀತಿಯ ವಂದನೆ!
        </text>
      </Frame>
    );
  }

  if (key === 'kan-sahakaara-share' || key === 'kan-sahakaara-birds') {
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#FEF9C3" label={title}>
        <Sun cx={680} cy={90} />
        {/* Warm woven basket / plate with golden ragi & grains */}
        <path d="M315 390 H485 L465 475 H335 Z" fill="#D97706" stroke="#78350F" strokeWidth="5" />
        <ellipse cx="400" cy="390" rx="85" ry="26" fill="#F59E0B" />
        {/* Golden ragi balls / grains on top */}
        <circle cx="375" cy="382" r="20" fill="#92400E" />
        <circle cx="420" cy="382" r="20" fill="#92400E" />
        <circle cx="398" cy="364" r="20" fill="#78350F" />
        {/* Red hen on left */}
        <ellipse cx="195" cy="375" rx="68" ry="52" fill="#FB923C" stroke="#9A3412" strokeWidth="4" />
        <circle cx="240" cy="312" r="32" fill="#FDBA74" stroke="#9A3412" strokeWidth="4" />
        <path d="M225 276 c10-18 28-14 28 2" fill="#EF4444" />
        <polygon points="270,308 298,318 270,328" fill="#EF4444" />
        {/* Pigeon & Sparrow on right */}
        <ellipse cx="575" cy="395" rx="46" ry="32" fill="#94A3B8" stroke="#334155" strokeWidth="4" />
        <circle cx="545" cy="355" r="22" fill="#CBD5E1" stroke="#334155" strokeWidth="4" />
        <ellipse cx="675" cy="415" rx="34" ry="24" fill="#D97706" stroke="#78350F" strokeWidth="4" />
        <circle cx="652" cy="382" r="19" fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          {key === 'kan-sahakaara-birds' ? 'ಮಲ್ಲಿಗೆಹಳ್ಳಿಯ ಕೋಳಿ, ಗುಬ್ಬಚ್ಚಿ ಮತ್ತು ಪಾರಿವಾಳ!' : 'ಸಹಕಾರದಿಂದ ದುಡಿದು ಹಂಚಿ ಸವಿದ ಊಟ!'}
        </text>
      </Frame>
    );
  }

  if (key === 'kan-besige-fun') {
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#FEF3C7" label={title}>
        <Sun cx={675} cy={92} />
        {/* Ripe yellow mangoes on lush green branch */}
        <path d="M120 155 Q230 130 330 175" stroke="#78350F" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d="M235 190 c58-22 114 26 92 108 c-16 66-76 112-128 96 c-36-10-44-56-22-116 c16-40 34-76 58-88z" fill="#FACC15" stroke="#D97706" strokeWidth="6" />
        <ellipse cx="222" cy="245" rx="18" ry="38" fill="#FEF08A" opacity="0.7" transform="rotate(-15 222 245)" />
        <path d="M250 185 V150" stroke="#78350F" strokeWidth="9" strokeLinecap="round" />
        <path d="M258 158 c32-24 68-14 72 10 c-28 16-54 12-72-10z" fill="#22C55E" />
        {/* Colourful kite */}
        <polygon points="555,145 645,230 555,335 465,230" fill="#EC4899" stroke="#0B3C7D" strokeWidth="6" />
        <line x1="555" y1="145" x2="555" y2="335" stroke="#FFFFFF" strokeWidth="4" />
        <line x1="465" y1="230" x2="645" y2="230" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M555 335 Q525 395 575 445 T540 515" stroke="#0B3C7D" strokeWidth="5" fill="none" />
        <text x="400" y="546" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಬೇಸಿಗೆಯ ಸಿಹಿ ಮಾವು ಮತ್ತು ಗಾಳಿಪಟದ ಆಟ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-oota')) {
    const numColors = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6'];
    const labels =
      key === 'kan-oota-warmup'
        ? [
            { t: '೧', sub: 'ಒಂದು' },
            { t: '೨', sub: 'ಎರಡು' },
            { t: '೩', sub: 'ಮೂರು' },
            { t: '೪', sub: 'ನಾಲ್ಕು' },
            { t: '೫', sub: 'ಐದು' },
            { t: '೬', sub: 'ಆರು' },
          ]
        : [
            { t: 'ಒಂದು–ಬಂದು', sub: 'ಪ್ರಾಸ' },
            { t: 'ಎರಡು–ಹರಡು', sub: 'ಪ್ರಾಸ' },
            { t: 'ಮೂರು–ತೋರು', sub: 'ಪ್ರಾಸ' },
            { t: 'ನಾಲ್ಕು–ಸಾಕು', sub: 'ಪ್ರಾಸ' },
            { t: 'ಏಳು–ಹೇಳು', sub: 'ಪ್ರಾಸ' },
            { t: 'ಹತ್ತು–ಗೊತ್ತು', sub: 'ಪ್ರಾಸ' },
          ];
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#ECFDF5" label={title}>
        {labels.map((lbl, i) => {
          if (key === 'kan-oota-warmup') {
            const gx = 95 + (i % 3) * 212;
            const gy = 85 + Math.floor(i / 3) * 210;
            return (
              <g key={lbl.t}>
                <rect x={gx} y={gy} width="186" height="182" rx="30" fill="#FFFFFF" stroke={numColors[i]} strokeWidth="8" />
                <text x={gx + 93} y={gy + 108} textAnchor="middle" fill="#0B3C7D" fontSize="68" fontWeight="900">
                  {lbl.t}
                </text>
                <text x={gx + 93} y={gy + 152} textAnchor="middle" fill={numColors[i]} fontSize="24" fontWeight="800">
                  {lbl.sub}
                </text>
              </g>
            );
          }
          const x = 85 + (i % 2) * 330;
          const y = 80 + Math.floor(i / 2) * 148;
          return (
            <g key={lbl.t}>
              <rect x={x} y={y} width="300" height="124" rx="26" fill="#FFFFFF" stroke={numColors[i]} strokeWidth="6" />
              <text x={x + 150} y={y + 74} textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
                {lbl.t}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'kan-hudota-habits') {
    return (
      <Frame id={key} skyTop="#FDF2F8" skyBottom="#DCFCE7" label={title}>
        <Sun cx={680} cy={90} />
        <StoryChild cx={245} cy={290} shirtColor="#EC4899" hairBow waveRight />
        {/* Green watering can + blooming rose & jasmine bushes */}
        <rect x="335" y="340" width="90" height="65" rx="16" fill="#16A34A" stroke="#14532D" strokeWidth="4" />
        <path d="M425 360 L475 330" stroke="#16A34A" strokeWidth="14" strokeLinecap="round" />
        <FlowerBloom cx={535} cy={285} petalColor="#F43F5E" scale={0.95} />
        <FlowerBloom cx={650} cy={270} petalColor="#FACC15" scale={1} />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಗಿಡಗಳಿಗೆ ನೀರು ಹಾಕಿ, ಒಳ್ಳೆಯ ಅಭ್ಯಾಸ ಬೆಳೆಸೋಣ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-hudota')) {
    const blooms = [
      { x: 120, c: '#FFFFFF', name: 'ಮಲ್ಲಿಗೆ' },
      { x: 230, c: '#F43F5E', name: 'ಗುಲಾಬಿ' },
      { x: 340, c: '#DC2626', name: 'ದಾಸವಾಳ' },
      { x: 455, c: '#FACC15', name: 'ಸೇವಂತಿಗೆ' },
      { x: 565, c: '#F97316', name: 'ಸಂಪಿಗೆ' },
      { x: 675, c: '#FB7185', name: 'ಕನಕಾಂಬರ' },
    ];
    return (
      <Frame id={key} skyTop="#FDF2F8" skyBottom="#FEF9C3" label={title}>
        <Sun cx={115} cy={88} />
        {blooms.map((f) => (
          <g key={f.x}>
            <FlowerBloom cx={f.x} cy={255} petalColor={f.c} scale={0.88} />
            <rect x={f.x - 46} y="410" width="92" height="36" rx="12" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="2.5" />
            <text x={f.x} y="435" textAnchor="middle" fill="#0B3C7D" fontSize="19" fontWeight="900">
              {f.name}
            </text>
          </g>
        ))}
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ತೋಟದ ಆರು ಬಣ್ಣದ ಹೂವುಗಳು!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-rekha')) {
    return (
      <Frame id={key} skyTop="#FFFDF5" skyBottom="#EEF6FF" groundTop="#E0F2FE" groundBottom="#BAE6FD" label={title}>
        <rect x="75" y="70" width="650" height="425" rx="34" fill="#1E3A2F" stroke="#92400E" strokeWidth="14" />
        <line x1="95" y1="215" x2="705" y2="215" stroke="#94A3B8" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="12 10" />
        <line x1="95" y1="355" x2="705" y2="355" stroke="#94A3B8" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="12 10" />
        {key === 'kan-rekha-curves' && (
          <>
            <circle cx="195" cy="285" r="68" fill="none" stroke="#FEF08A" strokeWidth="14" strokeDasharray="18 8" />
            <path d="M325 330 a75 85 0 0 1 150 0" fill="none" stroke="#93C5FD" strokeWidth="14" strokeLinecap="round" />
            <path d="M530 220 a75 85 0 0 0 150 0" fill="none" stroke="#86EFAC" strokeWidth="14" strokeLinecap="round" />
          </>
        )}
        {key === 'kan-rekha-zigzags' && (
          <path d="M130 355 L220 185 L310 355 L400 185 L490 355 L580 185 L670 355" fill="none" stroke="#FDBA74" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {key === 'kan-rekha-waves' && (
          <path d="M115 280 Q175 180 235 280 T355 280 T475 280 T595 280 T695 280" fill="none" stroke="#C4B5FD" strokeWidth="14" strokeLinecap="round" />
        )}
        <text x="400" y="546" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಸ್ಲೇಟ್ ಮೇಲೆ ರೇಖಾಭ್ಯಾಸ ಗೆರೆ ತಿದ್ದಿ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-kothi')) {
    return (
      <Frame id={key} label={title}>
        <Sun />
        <rect x="190" y="135" width="85" height="335" rx="20" fill="#92400E" />
        <circle cx="235" cy="145" r="135" fill="#16A34A" />
        {/* Smiling monkey with curly tail */}
        <circle cx="345" cy="210" r="44" fill="#78350F" />
        <circle cx="305" cy="205" r="14" fill="#FDE68A" />
        <circle cx="385" cy="205" r="14" fill="#FDE68A" />
        <ellipse cx="345" cy="222" rx="28" ry="20" fill="#FDE68A" />
        <circle cx="334" cy="205" r="4.5" fill="#0F172A" />
        <circle cx="356" cy="205" r="4.5" fill="#0F172A" />
        <path d="M345 258 Q460 295 490 385" stroke="#78350F" strokeWidth="18" strokeLinecap="round" fill="none" />
        {/* Striped squirrel gently tickling monkey's tail */}
        <ellipse cx="545" cy="395" rx="46" ry="34" fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
        <path d="M575 390 Q638 315 585 268" stroke="#D97706" strokeWidth="28" strokeLinecap="round" fill="none" />
        <circle cx="520" cy="354" r="24" fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
        <ellipse cx="430" cy="145" rx="115" ry="42" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <text x="430" y="155" textAnchor="middle" fill="#0B3C7D" fontSize="26" fontWeight="900">
          ಕ್ಷಮಿಸು ಮಂಗಣ್ಣಾ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-chandira')) {
    return (
      <Frame id={key} night skyTop="#0F172A" skyBottom="#312E81" groundTop="#1E3A8A" groundBottom="#0F172A" label={title}>
        {/* Glowing smiling moon */}
        <circle cx="585" cy="145" r="88" fill="#FEF08A" opacity="0.22" />
        <circle cx="585" cy="145" r="64" fill="#FEF08A" stroke="#FACC15" strokeWidth="4" />
        <circle cx="566" cy="136" r="5" fill="#78350F" />
        <circle cx="600" cy="136" r="5" fill="#78350F" />
        <path d="M570 158 q14 14 28 0" stroke="#78350F" strokeWidth="4" fill="none" strokeLinecap="round" />
        {[
          [150, 105],
          [285, 76],
          [420, 130],
          [705, 225],
          [130, 235],
        ].map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={5 + (i % 3) * 2.5} fill="#FDE047" />
        ))}
        {/* Village roof + child waving to the moon */}
        <polygon points="105,360 225,285 345,360" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="4" />
        <rect x="130" y="360" width="190" height="125" rx="12" fill="#FDE68A" stroke="#0B3C7D" strokeWidth="4" />
        <StoryChild cx={415} cy={355} shirtColor="#38BDF8" waveRight />
        <text x="400" y="548" textAnchor="middle" fill="#FEF08A" fontSize="30" fontWeight="900">
          ಬಾ ಬಾ ಚಂದಿರ ನನ್ನ ಮನೆಯ ಅಂಗಳಕೆ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-akshar') || key.startsWith('kan-gunitha') || key.startsWith('kan-otta')) {
    const tiles = key.startsWith('kan-gunitha')
      ? key === 'kan-gunitha-1'
        ? ['ಕ', 'ಕಾ', 'ಕಿ', 'ಕೀ', 'ಕು', 'ಕೈ']
        : key === 'kan-gunitha-2'
          ? ['ಕೃ', 'ಕೆ', 'ಕೇ', 'ಕೊ', 'ಕೋ', 'ಕೌ']
          : ['ಮ', 'ಮಾ', 'ಮಿ', 'ಮು', 'ಮೆ', 'ಮೌ']
      : key.startsWith('kan-otta')
        ? key === 'kan-otta-same'
          ? ['ಅಮ್ಮ', 'ಅಪ್ಪ', 'ಅಣ್ಣ', 'ಹಕ್ಕಿ', 'ಕಲ್ಲು', 'ಬೆಲ್ಲ']
          : key === 'kan-otta-diff'
            ? ['ಚಂದ್ರ', 'ಸೂರ್ಯ', 'ಹಸ್ತ', 'ಪುಸ್ತಕ', 'ವಿದ್ಯೆ', 'ರಕ್ತ']
            : ['ಶಾಲೆ', 'ಹಬ್ಬ', 'ಮಕ್ಕಳು', 'ಪದ', 'ವಾಕ್ಯ', 'ಸ್ನೇಹ']
        : key === 'kan-akshar-1'
          ? ['ರ', 'ಗ', 'ಸ', 'ದ', 'ಅ', 'ಜ']
          : key === 'kan-akshar-2'
            ? ['ಪ', 'ಯ', 'ಉ', 'ಡ', 'ಟ', 'ಚ']
            : key === 'kan-akshar-3'
              ? ['ಒ', 'ಔ', 'ಹ', 'ಶ', 'ಷ', 'ಐ']
              : ['ಅ', 'ಆ', 'ಇ', 'ಈ', 'ಕ', 'ಳ'];
    const bgColors = ['#FEF3C7', '#DBEAFE', '#DCFCE7', '#FCE7F3', '#FFEDD5', '#EDE9FE'];
    const borderCols = ['#D97706', '#2563EB', '#16A34A', '#DB2777', '#EA580C', '#7C3AED'];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFF8E1" label={title}>
        {tiles.map((t, i) => {
          const x = 95 + (i % 3) * 212;
          const y = 90 + Math.floor(i / 3) * 205;
          return (
            <g key={`${key}-${t}-${i}`}>
              <rect x={x} y={y} width="186" height="178" rx="30" fill="#FFFFFF" stroke={borderCols[i]} strokeWidth="6" />
              <rect x={x + 10} y={y + 10} width="166" height="158" rx="22" fill={bgColors[i]} />
              <text
                x={x + 93}
                y={y + 112}
                textAnchor="middle"
                fill="#0B3C7D"
                fontSize={t.length > 2 ? '40' : '68'}
                fontWeight="800"
              >
                {t}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key === 'kan-vivekananda-speech') {
    return (
      <Frame id={key} skyTop="#FFFBEB" skyBottom="#ECFDF5" label={title}>
        <Sun cx={680} cy={88} />
        <rect x="90" y="120" width="335" height="310" rx="28" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        {/* Mango leaf torana across school stage */}
        <path d="M120 150 Q255 180 395 150" stroke="#15803D" strokeWidth="6" fill="none" />
        <rect x="195" y="255" width="125" height="145" rx="14" fill="#92400E" />
        <line x1="257" y1="205" x2="257" y2="255" stroke="#334155" strokeWidth="8" strokeLinecap="round" />
        <circle cx="257" cy="195" r="16" fill="#0B3C7D" />
        <rect x="465" y="160" width="250" height="255" rx="30" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />
        <circle cx="552" cy="275" r="34" fill="#F59E0B" />
        <circle cx="624" cy="275" r="34" fill="#F59E0B" />
        <circle cx="588" cy="225" r="34" fill="#FBBF24" />
        <text x="590" y="375" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">
          ಭಾಷಣ · ಸಿಹಿ ಲಡ್ಡು
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-national')) {
    return (
      <Frame id={key} skyTop="#FFF7ED" skyBottom="#ECFDF5" label={title}>
        <rect x="85" y="95" width="630" height="395" rx="30" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="6" />
        <rect x="135" y="145" width="530" height="54" rx="10" fill="#FF9933" />
        <rect x="135" y="205" width="530" height="54" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="135" y="265" width="530" height="54" rx="10" fill="#138808" />
        <circle cx="400" cy="232" r="24" fill="none" stroke="#000080" strokeWidth="5" />
        <text x="400" y="405" textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
          ರಾಷ್ಟ್ರೀಯ ಹಬ್ಬಗಳು · ಜಯಂತಿ ದಿನಾಚರಣೆ
        </text>
      </Frame>
    );
  }

  if (key === 'kan-abbas-bag') {
    return (
      <Frame id={key} skyTop="#ECFDF5" skyBottom="#FEF9C3" label={title}>
        <Sun cx={680} cy={90} />
        <path d="M210 215 a65 65 0 0 1 130 0" fill="none" stroke="#15803D" strokeWidth="14" />
        <rect x="175" y="215" width="200" height="225" rx="22" fill="#22C55E" stroke="#14532D" strokeWidth="6" />
        <text x="275" y="335" textAnchor="middle" fill="#FFFFFF" fontSize="32" fontWeight="900">
          ಬಟ್ಟೆ ಚೀಲ
        </text>
        <circle cx="520" cy="230" r="46" fill="#FACC15" stroke="#B45309" strokeWidth="6" />
        <text x="520" y="242" textAnchor="middle" fill="#78350F" fontSize="32" fontWeight="900">₹20</text>
        <circle cx="625" cy="285" r="44" fill="#FDE047" stroke="#B45309" strokeWidth="6" />
        <text x="625" y="297" textAnchor="middle" fill="#78350F" fontSize="30" fontWeight="900">₹20</text>
        <circle cx="535" cy="365" r="36" fill="#FDBA74" stroke="#9A3412" strokeWidth="5" />
        <text x="535" y="376" textAnchor="middle" fill="#7C2D12" fontSize="28" fontWeight="900">₹1</text>
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="29" fontWeight="900">
          ಒಟ್ಟು ₹41 · ಪ್ಲಾಸ್ಟಿಕ್ ಬೇಡ, ಬಟ್ಟೆ ಚೀಲ ಬಳಸಿ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-abbas')) {
    return (
      <Frame id={key} skyTop="#FEF9C3" skyBottom="#ECFDF5" label={title}>
        <Sun cx={115} cy={90} />
        <circle cx="245" cy="295" r="115" fill="#16A34A" stroke="#14532D" strokeWidth="6" />
        <path d="M185 200 Q205 295 185 390 M245 180 Q265 295 245 410 M305 200 Q325 295 305 390" stroke="#14532D" strokeWidth="6" fill="none" />
        <circle cx="565" cy="280" r="26" fill="#9333EA" />
        <circle cx="615" cy="280" r="26" fill="#9333EA" />
        <circle cx="590" cy="325" r="26" fill="#9333EA" />
        <circle cx="590" cy="370" r="26" fill="#7E22CE" />
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="32" fontWeight="900">
          ದೊಡ್ಡ ಕಲ್ಲಂಗಡಿ · ಚಿಕ್ಕ ದ್ರಾಕ್ಷಿ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-mola')) {
    return (
      <Frame id={key} skyTop="#DBEAFE" skyBottom="#DCFCE7" label={title}>
        <Sun />
        <ellipse cx="420" cy="345" rx="88" ry="64" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <circle cx="328" cy="360" r="24" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="4" />
        <circle cx="495" cy="265" r="48" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <ellipse cx="475" cy="172" rx="16" ry="52" transform="rotate(-12 475 172)" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <ellipse cx="515" cy="168" rx="16" ry="52" transform="rotate(10 515 168)" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
        <ellipse cx="515" cy="172" rx="8" ry="34" transform="rotate(10 515 172)" fill="#FDA4AF" />
        <circle cx="514" cy="256" r="6" fill="#0F172A" />
        <circle cx="536" cy="272" r="8" fill="#FB7185" />
        <polygon points="620,395 715,365 645,450" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಗಿಡ್ಡ ಬಾಲ, ದೊಡ್ಡ ಕಿವಿಯ ಮುದ್ದು ಮೊಲದ ಮರಿ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-shankarappa')) {
    return (
      <Frame id={key} skyTop="#FFF7ED" skyBottom="#FEF3C7" label={title}>
        <Sun cx={680} cy={95} />
        <polygon points="175,260 400,125 625,260" fill="#EF4444" stroke="#7F1D1D" strokeWidth="6" />
        <rect x="210" y="260" width="380" height="220" rx="10" fill="#FFFBEB" stroke="#0B3C7D" strokeWidth="6" />
        <rect x="355" y="325" width="90" height="155" rx="8" fill="#92400E" />
        <path d="M330 325 Q400 360 470 325" stroke="#15803D" strokeWidth="8" fill="none" />
        {[350, 385, 420, 450].map((lx) => (
          <ellipse key={lx} cx={lx} cy="350" rx="8" ry="18" fill="#22C55E" />
        ))}
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಮಾವಿನ ತೋರಣದ ಶಂಕರಪ್ಪನ ಮನೆ!
        </text>
      </Frame>
    );
  }

  if (key === 'kan-sigadi-rhymes') {
    const pairs = [
      { word: 'ಕಡಲು – ಮಡಲು', bg: '#E0F2FE', c: '#0284C7' },
      { word: 'ಬೆಸ್ತ – ಹಸ್ತ', bg: '#FEF3C7', c: '#D97706' },
      { word: 'ಮೀನು – ಜೇನು', bg: '#DCFCE7', c: '#16A34A' },
      { word: 'ಬಿಸಿಲು – ಹಸಿರು', bg: '#FCE7F3', c: '#DB2777' },
    ];
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#E0F2FE" label={title}>
        {pairs.map((p, i) => {
          const x = 80 + (i % 2) * 335;
          const y = 85 + Math.floor(i / 2) * 212;
          return (
            <g key={p.word}>
              <rect x={x} y={y} width="305" height="184" rx="28" fill="#FFFFFF" stroke={p.c} strokeWidth="6" />
              <rect x={x + 12} y={y + 12} width="281" height="160" rx="20" fill={p.bg} />
              <text x={x + 152} y={y + 106} textAnchor="middle" fill="#0B3C7D" fontSize="34" fontWeight="900">
                {p.word}
              </text>
            </g>
          );
        })}
      </Frame>
    );
  }

  if (key.startsWith('kan-sigadi')) {
    const chain = [
      { n: '೧', lbl: 'ಸಿಗಡಿ', bg: '#F59E0B' },
      { n: '೨', lbl: 'ಹುಲ್ಲು', bg: '#22C55E' },
      { n: '೩', lbl: 'ಕರು', bg: '#3B82F6' },
      { n: '೪', lbl: 'ಮಗು', bg: '#EF4444' },
    ];
    return (
      <Frame id={key} skyTop="#E0F2FE" skyBottom="#FEF9C3" label={title}>
        <Sun cx={400} cy={96} />
        {chain.map((node, i) => {
          const x = 125 + i * 182;
          return (
            <g key={node.lbl}>
              <circle cx={x} cy="285" r="60" fill={node.bg} stroke="#0B3C7D" strokeWidth="5" />
              <text x={x} y="298" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="900">
                {node.n}
              </text>
              <text x={x} y="395" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="900">
                {node.lbl}
              </text>
              {i < 3 && (
                <path d={`M${x + 68} 285 H${x + 114} M${x + 98} 270 L${x + 115} 285 L${x + 98} 300`} stroke="#0B3C7D" strokeWidth="7" strokeLinecap="round" fill="none" />
              )}
            </g>
          );
        })}
        <text x="400" y="538" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಸಿಗಡಿ → ಹುಲ್ಲು → ಕರು → ತಾಯಿ → ಮಗು ಸರಪಳಿ ಕಥೆ!
        </text>
      </Frame>
    );
  }

  if (key.startsWith('kan-kai')) {
    return (
      <Frame id={key} skyTop="#EEF4FF" skyBottom="#FFF8E1" label={title}>
        <Sun cx={680} cy={90} />
        {/* Warm village school building + Uday & Asha walking home */}
        <polygon points="105,205 245,112 385,205" fill="#EF4444" stroke="#7F1D1D" strokeWidth="5" />
        <rect x="130" y="205" width="230" height="220" rx="14" fill="#FFFBEB" stroke="#0B3C7D" strokeWidth="6" />
        <rect x="208" y="290" width="74" height="135" rx="8" fill="#92400E" />
        <StoryChild cx={510} cy={305} shirtColor="#2563EB" waveRight />
        <StoryChild cx={635} cy={310} shirtColor="#EC4899" hairBow />
        <text x="400" y="542" textAnchor="middle" fill="#0B3C7D" fontSize="30" fontWeight="900">
          ಶಾಲೆಯಿಂದ ಬಂದ ಉದಯ ಮತ್ತು ಆಶಾ — ಕೈ ತೊಳೆಯಬೇಕು!
        </text>
      </Frame>
    );
  }

  // Rich generic fallback
  return (
    <Frame id={key} label={title}>
      <Sun />
      <path
        d="M205 225 Q300 190 400 232 Q500 190 595 225 L615 410 Q505 375 400 418 Q295 375 185 410 Z"
        fill="#FFFFFF"
        stroke="#0B3C7D"
        strokeWidth="7"
      />
      <line x1="400" y1="232" x2="400" y2="418" stroke="#0B3C7D" strokeWidth="5" />
      <line x1="238" y1="268" x2="360" y2="268" stroke="#93C5FD" strokeWidth="10" strokeLinecap="round" />
      <line x1="238" y1="305" x2="350" y2="305" stroke="#93C5FD" strokeWidth="10" strokeLinecap="round" />
      <line x1="238" y1="342" x2="335" y2="342" stroke="#FCD34D" strokeWidth="10" strokeLinecap="round" />
      <circle cx="498" cy="296" r="46" fill="#FFC93C" />
      <path d="M465 362 Q498 332 532 362" stroke="#0B3C7D" strokeWidth="7" fill="none" strokeLinecap="round" />
      {isKannada && (
        <text x="400" y="535" textAnchor="middle" fill="#0B3C7D" fontSize="28" fontWeight="800">
          ಸವಿ ಕನ್ನಡ ಚಿತ್ರ ಕಥೆ
        </text>
      )}
    </Frame>
  );
}
