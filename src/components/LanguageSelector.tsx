import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { LanguageMode } from '../types/models';

interface LanguageSelectorProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

const OPTIONS: { value: LanguageMode; label: string; shortLabel: string }[] = [
  { value: 'en', label: 'English', shortLabel: 'EN' },
  { value: 'kn', label: 'ಕನ್ನಡ', shortLabel: 'ಕನ್ನಡ' },
  { value: 'kn-en', label: 'ಕನ್ನಡ + EN', shortLabel: 'ಕ + EN' },
];

export function LanguageSelector({
  variant = 'light',
  compact = false,
}: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();

  const containerClass =
    variant === 'dark'
      ? 'bg-white/10 border border-white/15'
      : 'bg-blue-50/80 border border-blue-100';

  return (
    <div
      className={`inline-flex items-center gap-0.5 p-1 rounded-xl shrink-0 ${containerClass}`}
      role="group"
      aria-label="Language selector"
    >
      <Globe
        className={`w-3.5 h-3.5 mx-1.5 shrink-0 ${
          variant === 'dark' ? 'text-sky-200' : 'text-blue-700'
        }`}
        aria-hidden="true"
      />
      {OPTIONS.map((opt) => {
        const active = language === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setLanguage(opt.value)}
            aria-pressed={active}
            className={`${opt.value !== 'en' ? 'student-kn ' : ''}px-2.5 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              active
                ? variant === 'dark'
                  ? 'bg-white text-[#0B1F3A] shadow-xs'
                  : 'bg-[#0B1F3A] text-white shadow-xs'
                : variant === 'dark'
                  ? 'text-sky-100 hover:text-white hover:bg-white/10'
                  : 'text-slate-700 hover:text-[#0B1F3A] hover:bg-white/70'
            }`}
          >
            {compact ? opt.shortLabel : opt.label}
          </button>
        );
      })}
    </div>
  );
}
