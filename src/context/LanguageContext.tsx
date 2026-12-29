import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  formatBilingual,
  formatCustomBilingual,
  type BilingualText,
} from '../i18n/translations';
import type { LanguageMode } from '../types/models';

const STORAGE_KEY = 'smart_learn_ai_language';

interface LanguageContextValue {
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  t: (text: BilingualText, separator?: string) => string;
  tc: (en: string, kn?: string, separator?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function getInitialLanguage(): LanguageMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'kn' || saved === 'kn-en') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageMode>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language === 'kn' ? 'kn' : 'en';
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
  }, [language]);

  const setLanguage = (lang: LanguageMode) => {
    setLanguageState(lang);
  };

  const t = (text: BilingualText, separator = ' / ') =>
    formatBilingual(text, language, separator);

  const tc = (en: string, kn?: string, separator = ' · ') =>
    formatCustomBilingual(en, kn, language, separator);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tc }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
