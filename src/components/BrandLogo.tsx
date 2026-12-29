import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export function BrandLogo({
  variant = 'light',
  size = 'md',
  showWordmark = true,
}: BrandLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  const wordmarkColor = variant === 'dark' ? 'text-white' : 'text-[#0B1F3A]';
  const accentColor = variant === 'dark' ? 'text-sky-300' : 'text-blue-600';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {/* Custom Geometric Logo: Open Book + Graduation Cap + AI Neural Spark */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimensions} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="slai-bg" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B1F3A" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="slai-spark" x1="30" y1="4" x2="40" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        <rect width="44" height="44" rx="12" fill="url(#slai-bg)" />

        {/* Graduation Cap Mortarboard */}
        <path
          d="M22 9L9 15.2L22 21.4L35 15.2L22 9Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        {/* Cap Tassel */}
        <path
          d="M32.5 16.5V22.2"
          stroke="#93C5FD"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="32.5" cy="23.4" r="1.4" fill="#93C5FD" />

        {/* Open Book Pages beneath Cap */}
        <path
          d="M11 21.5C14.8 21.5 18.6 22.8 21.2 25.1V34.2C18.5 32.1 14.8 31.1 11 31.1V21.5Z"
          fill="#DBEAFE"
        />
        <path
          d="M33 21.5C29.2 21.5 25.4 22.8 22.8 25.1V34.2C25.5 32.1 29.2 31.1 33 31.1V21.5Z"
          fill="#FFFFFF"
        />
        {/* Book Spine */}
        <path
          d="M22 24.4V34.6"
          stroke="#1D4ED8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* AI Geometric 4-Point Neural Star */}
        <path
          d="M35.5 5.5L36.7 8.8L40 10L36.7 11.2L35.5 14.5L34.3 11.2L31 10L34.3 8.8L35.5 5.5Z"
          fill="url(#slai-spark)"
        />
      </svg>

      {showWordmark && (
        <span className={`font-display font-bold tracking-tight ${textSize} ${wordmarkColor}`}>
          SMART LEARN <span className={accentColor}>AI</span>
        </span>
      )}
    </span>
  );
}
