import React from 'react';
import type { SubjectPedagogyType } from '../../types/step4';

interface SceneStorybookFallbackProps {
  sceneNumber: number;
  title: string;
  pedagogyType: SubjectPedagogyType;
  keywords?: string[];
}

export function SceneStorybookFallback({
  sceneNumber,
  title,
  pedagogyType,
  keywords = [],
}: SceneStorybookFallbackProps) {
  const safeKeywords = keywords.filter(Boolean).slice(0, 4);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D9E6F5] bg-white">
      <div className="relative bg-gradient-to-b from-[#EAF6FF] to-[#F7FBFF]">
        {pedagogyType === 'mathematics' ? (
          <svg
            viewBox="0 0 800 320"
            className="block h-52 w-full object-cover sm:h-64"
            role="img"
            aria-label={`Storybook illustration for ${title}`}
          >
            <defs>
              <linearGradient id={`mathSky-${sceneNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E0F2FE" />
                <stop offset="100%" stopColor="#FEF9C3" />
              </linearGradient>
            </defs>
            <rect width="800" height="320" fill={`url(#mathSky-${sceneNumber})`} />
            <circle cx="690" cy="68" r="36" fill="#FDE047" />
            <circle cx="690" cy="68" r="48" fill="#FDE047" opacity="0.22" />
            <path d="M0 250 Q200 215 410 245 T800 232 L800 320 L0 320 Z" fill="#86EFAC" />
            <path d="M0 272 Q260 248 530 272 T800 264 L800 320 L0 320 Z" fill="#4ADE80" />
            {/* Playful counting blocks & shapes */}
            <rect x="110" y="138" width="84" height="84" rx="18" fill="#3B82F6" />
            <text x="152" y="194" textAnchor="middle" fill="#FFFFFF" fontSize="42" fontWeight="800" fontFamily="sans-serif">
              1
            </text>
            <rect x="212" y="114" width="84" height="108" rx="18" fill="#F59E0B" />
            <text x="254" y="182" textAnchor="middle" fill="#0B3C7D" fontSize="42" fontWeight="800" fontFamily="sans-serif">
              2
            </text>
            <rect x="314" y="90" width="84" height="132" rx="18" fill="#10B981" />
            <text x="356" y="170" textAnchor="middle" fill="#FFFFFF" fontSize="42" fontWeight="800" fontFamily="sans-serif">
              3
            </text>
            <polygon points="510,104 568,214 452,214" fill="#FB7185" />
            <circle cx="628" cy="172" r="46" fill="#0B3C7D" />
            <text x="628" y="186" textAnchor="middle" fill="#FFC93C" fontSize="34" fontWeight="800" fontFamily="sans-serif">
              + =
            </text>
            {/* Floating stars */}
            <circle cx="155" cy="70" r="8" fill="#F59E0B" />
            <circle cx="450" cy="64" r="6" fill="#3B82F6" />
            <circle cx="570" cy="84" r="7" fill="#10B981" />
          </svg>
        ) : pedagogyType === 'science_evs' ? (
          <svg
            viewBox="0 0 800 320"
            className="block h-52 w-full object-cover sm:h-64"
            role="img"
            aria-label={`Storybook illustration for ${title}`}
          >
            <defs>
              <linearGradient id={`evsSky-${sceneNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="100%" stopColor="#ECFDF5" />
              </linearGradient>
            </defs>
            <rect width="800" height="320" fill={`url(#evsSky-${sceneNumber})`} />
            <circle cx="120" cy="72" r="38" fill="#FACC15" />
            <circle cx="120" cy="72" r="52" fill="#FACC15" opacity="0.22" />
            {/* Soft clouds */}
            <g fill="#FFFFFF" opacity="0.9">
              <circle cx="300" cy="68" r="22" />
              <circle cx="326" cy="62" r="26" />
              <circle cx="352" cy="70" r="20" />
              <circle cx="590" cy="78" r="20" />
              <circle cx="614" cy="70" r="25" />
              <circle cx="640" cy="78" r="19" />
            </g>
            {/* Rolling hills */}
            <path d="M0 232 Q210 185 430 226 T800 212 L800 320 L0 320 Z" fill="#86EFAC" />
            <path d="M0 264 Q270 230 560 264 T800 250 L800 320 L0 320 Z" fill="#22C55E" />
            {/* Sprouting tree & flower */}
            <rect x="208" y="156" width="24" height="84" rx="10" fill="#92400E" />
            <circle cx="220" cy="134" r="46" fill="#16A34A" />
            <circle cx="188" cy="150" r="30" fill="#22C55E" />
            <circle cx="252" cy="148" r="30" fill="#22C55E" />
            {/* Earth / Science globe */}
            <circle cx="515" cy="176" r="54" fill="#0284C7" />
            <path d="M482 160 Q502 138 532 150 Q552 162 536 190 Q512 204 492 188 Z" fill="#4ADE80" />
            <circle cx="646" cy="196" r="18" fill="#FB7185" />
            <circle cx="646" cy="196" r="8" fill="#FDE047" />
            <rect x="643" y="212" width="6" height="44" rx="3" fill="#15803D" />
          </svg>
        ) : pedagogyType === 'social_science' ? (
          <svg
            viewBox="0 0 800 320"
            className="block h-52 w-full object-cover sm:h-64"
            role="img"
            aria-label={`Storybook illustration for ${title}`}
          >
            <defs>
              <linearGradient id={`socSky-${sceneNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="100%" stopColor="#E0F2FE" />
              </linearGradient>
            </defs>
            <rect width="800" height="320" fill={`url(#socSky-${sceneNumber})`} />
            <circle cx="668" cy="70" r="34" fill="#F59E0B" />
            <path d="M0 242 Q180 182 370 226 T800 205 L800 320 L0 320 Z" fill="#A7F3D0" />
            <path d="M0 268 Q260 232 540 266 T800 254 L800 320 L0 320 Z" fill="#34D399" />
            {/* Schoolhouse / Community */}
            <rect x="150" y="156" width="150" height="94" rx="10" fill="#FFFBEB" stroke="#0B3C7D" strokeWidth="4" />
            <polygon points="136,162 225,104 314,162" fill="#EF4444" />
            <rect x="206" y="196" width="38" height="54" rx="6" fill="#0B3C7D" />
            <rect x="166" y="178" width="24" height="24" rx="4" fill="#38BDF8" />
            <rect x="260" y="178" width="24" height="24" rx="4" fill="#38BDF8" />
            {/* Compass */}
            <circle cx="520" cy="174" r="52" fill="#FFFFFF" stroke="#0B3C7D" strokeWidth="5" />
            <polygon points="520,132 532,174 520,186 508,174" fill="#EF4444" />
            <polygon points="520,216 532,174 520,162 508,174" fill="#0B3C7D" />
            <circle cx="520" cy="174" r="7" fill="#FFC93C" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 800 320"
            className="block h-52 w-full object-cover sm:h-64"
            role="img"
            aria-label={`Storybook illustration for ${title}`}
          >
            <defs>
              <linearGradient id={`langSky-${sceneNumber}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#BAE6FD" />
                <stop offset="100%" stopColor="#FEF9C3" />
              </linearGradient>
            </defs>
            <rect width="800" height="320" fill={`url(#langSky-${sceneNumber})`} />
            {/* Warm sun */}
            <circle cx="670" cy="68" r="38" fill="#FFC93C" />
            <circle cx="670" cy="68" r="54" fill="#FFC93C" opacity="0.24" />
            {/* Fluffy clouds */}
            <g fill="#FFFFFF" opacity="0.92">
              <circle cx="150" cy="74" r="22" />
              <circle cx="176" cy="66" r="28" />
              <circle cx="204" cy="76" r="20" />
              <circle cx="445" cy="58" r="18" />
              <circle cx="468" cy="52" r="24" />
              <circle cx="492" cy="60" r="17" />
            </g>
            {/* Cheerful hills */}
            <path d="M0 236 Q210 184 420 228 T800 208 L800 320 L0 320 Z" fill="#86EFAC" />
            <path d="M0 268 Q270 234 540 268 T800 252 L800 320 L0 320 Z" fill="#4ADE80" />
            {/* Open Storybook in center */}
            <path
              d="M275 152 Q335 134 400 156 Q465 134 525 152 L538 238 Q468 220 400 242 Q332 220 262 238 Z"
              fill="#FFFFFF"
              stroke="#0B3C7D"
              strokeWidth="4"
            />
            <line x1="400" y1="156" x2="400" y2="242" stroke="#0B3C7D" strokeWidth="3" />
            <line x1="302" y1="176" x2="372" y2="176" stroke="#93C5FD" strokeWidth="5" strokeLinecap="round" />
            <line x1="302" y1="196" x2="365" y2="196" stroke="#93C5FD" strokeWidth="5" strokeLinecap="round" />
            <line x1="302" y1="216" x2="352" y2="216" stroke="#93C5FD" strokeWidth="5" strokeLinecap="round" />
            <circle cx="462" cy="190" r="22" fill="#FFC93C" />
            <path d="M446 218 Q462 204 478 218" stroke="#0B3C7D" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Playful tree & butterfly */}
            <rect x="118" y="168" width="20" height="72" rx="8" fill="#92400E" />
            <circle cx="128" cy="148" r="38" fill="#16A34A" />
            <circle cx="622" cy="162" r="14" fill="#FB7185" />
            <circle cx="644" cy="162" r="14" fill="#F59E0B" />
            <rect x="631" y="148" width="4" height="28" rx="2" fill="#0B3C7D" />
          </svg>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EFF9] bg-white px-4 py-2.5 text-xs font-bold text-[#5B6B85]">
        <span>Scene {sceneNumber} Story Visual · {title}</span>
        {safeKeywords.length > 0 && (
          <span className="text-[#0B3C7D]">
            Key words: {safeKeywords.join(' · ')}
          </span>
        )}
      </div>
    </div>
  );
}
