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
    logoSize ?? (variant === 'compact' ? 68 : variant === 'modal' ? 76 : 64);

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

  const paperLogoSize = Math.min(resolvedLogoSize, 68);

  return (
    <div
      className={`border-b-2 border-[#0B3C7D] pb-3 ${className}`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="shrink-0">
          <KarnatakaSchoolSealLogo schoolName={cleanName} size={paperLogoSize} />
        </div>
        <div className="min-w-0 flex-1 space-y-0.5 text-left sm:text-center">
          <h2 className="sh-display text-base sm:text-xl font-extrabold uppercase tracking-wide text-[#0B3C7D] leading-tight break-words">
            {cleanName}
          </h2>
          {cleanAddress && (
            <p className="whitespace-pre-line text-[11px] sm:text-xs font-semibold text-slate-700 leading-snug break-words">
              {cleanAddress}
            </p>
          )}
          {subtitle && (
            <p className="pt-0.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#1B5FB0]">
              {subtitle}
            </p>
          )}
          {title && (
            <p className="text-xs sm:text-sm font-extrabold text-[#0B1F3A]">{title}</p>
          )}
          {metaLine && (
            <p className="text-[11px] font-bold text-[#2B4A73]">{metaLine}</p>
          )}
        </div>
        <div
          className="hidden sm:block shrink-0"
          style={{ width: paperLogoSize }}
          aria-hidden="true"
        />
      </div>
      {children && (
        <div className="mt-2 flex flex-col items-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
