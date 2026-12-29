import React from 'react';
import { KarnatakaSchoolSealLogo } from '../student/KarnatakaSchoolSealLogo';

export interface SchoolDocumentHeaderProps {
  schoolName?: string;
  schoolAddress?: string;
  subtitle?: string;
  title?: string;
  metaLine?: string;
  logoSize?: number;
  variant?: 'paper' | 'modal' | 'compact';
  className?: string;
  children?: React.ReactNode;
}

/**
 * Unified centered school branding header:
 *   1. Official school seal logo on top
 *   2. School Name directly below
 *   3. School Address directly below school name (e.g. Taluk-..., Education District-...)
 * Used on Student Login, Question Papers, Unit Tests, and Worksheets.
 */
export function SchoolDocumentHeader({
  schoolName,
  schoolAddress,
  subtitle,
  title,
  metaLine,
  logoSize,
  variant = 'paper',
  className = '',
  children,
}: SchoolDocumentHeaderProps) {
  const cleanName = (schoolName || '').trim() || 'My School';
  const cleanAddress = (schoolAddress || '').trim();
  const resolvedLogoSize =
    logoSize ?? (variant === 'compact' ? 68 : variant === 'modal' ? 76 : 84);

  if (variant === 'modal' || variant === 'compact') {
    return (
      <div
        className={`flex flex-col items-center text-center gap-1.5 ${className}`}
      >
        <KarnatakaSchoolSealLogo schoolName={cleanName} size={resolvedLogoSize} />
        <div className="space-y-0.5 max-w-full">
          {subtitle && (
            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B5FB0]">
              {subtitle}
            </p>
          )}
          <h3
            className={`font-extrabold text-[#0B3C7D] leading-snug break-words ${
              variant === 'compact' ? 'text-sm' : 'text-base sm:text-lg'
            }`}
          >
            {cleanName}
          </h3>
          {cleanAddress && (
            <p
              className={`whitespace-pre-line font-semibold text-slate-600 leading-snug break-words ${
                variant === 'compact' ? 'text-[11px]' : 'text-xs'
              }`}
            >
              {cleanAddress}
            </p>
          )}
          {metaLine && (
            <p className="pt-0.5 text-[11px] font-bold text-[#2B4A73]">{metaLine}</p>
          )}
        </div>
        {children}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center text-center gap-2 border-b-2 border-[#0B3C7D] pb-4 ${className}`}
    >
      <KarnatakaSchoolSealLogo schoolName={cleanName} size={resolvedLogoSize} />
      <div className="space-y-0.5 max-w-2xl">
        <h2 className="sh-display text-lg sm:text-2xl font-extrabold uppercase tracking-wide text-[#0B3C7D] leading-tight break-words">
          {cleanName}
        </h2>
        {cleanAddress && (
          <p className="whitespace-pre-line text-xs sm:text-sm font-semibold text-slate-700 leading-snug break-words">
            {cleanAddress}
          </p>
        )}
        {subtitle && (
          <p className="pt-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#1B5FB0]">
            {subtitle}
          </p>
        )}
        {title && (
          <p className="text-sm sm:text-base font-extrabold text-[#0B1F3A]">{title}</p>
        )}
        {metaLine && (
          <p className="text-xs font-bold text-[#2B4A73]">{metaLine}</p>
        )}
      </div>
      {children}
    </div>
  );
}
