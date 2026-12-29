import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Feather,
  GraduationCap,
  Info,
  Sparkles,
  User,
} from 'lucide-react';
import type { PoetIntroductionInfo } from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { VoiceReaderBar } from './VoiceReaderBar';

interface PoetIntroductionPanelProps {
  poet: PoetIntroductionInfo;
  poemTitleEn: string;
  poemTitleKn?: string;
  isKannada?: boolean;
  completed?: boolean;
  onMarkCompleted?: () => Promise<void> | void;
}

export function PoetIntroductionPanel({
  poet,
  poemTitleEn,
  poemTitleKn,
  isKannada = false,
  completed = false,
  onMarkCompleted,
}: PoetIntroductionPanelProps) {
  const [viewLang, setViewLang] = useState<'kn' | 'en'>(isKannada ? 'kn' : 'en');
  const [saving, setSaving] = useState(false);

  const kn = viewLang === 'kn';
  const displayName = kn ? poet.poetNameKn || poet.poetName : poet.poetName || poet.poetNameKn || '';
  const altName = kn ? (poet.poetNameKn ? poet.poetName : '') : poet.poetNameKn || '';

  const lifeIntro = kn ? poet.lifeIntroductionKn || poet.lifeIntroduction : poet.lifeIntroduction;
  const childhood = kn
    ? poet.childhoodAndEducationKn || poet.childhoodAndEducation
    : poet.childhoodAndEducation;
  const contribution = kn
    ? poet.literaryContributionKn || poet.literaryContribution
    : poet.literaryContribution;
  const works = kn ? poet.importantWorksKn || poet.importantWorks : poet.importantWorks;
  const facts = kn
    ? poet.achievementsAndFactsKn || poet.achievementsAndFacts
    : poet.achievementsAndFacts;
  const connection = kn ? poet.connectionWithPoemKn || poet.connectionWithPoem : poet.connectionWithPoem;
  const availNote = kn ? poet.availabilityNoteKn || poet.availabilityNote : poet.availabilityNote;

  const narrationEn = [
    `Poet Introduction: ${poet.poetName}.`,
    poet.lifePeriod ? `Life period: ${poet.lifePeriod}.` : '',
    poet.lifeIntroduction || '',
    poet.childhoodAndEducation || '',
    poet.literaryContribution || '',
    poet.connectionWithPoem,
  ]
    .filter(Boolean)
    .join(' ');

  const narrationKn = [
    `ಕವಿಗಳ ಪರಿಚಯ: ${poet.poetNameKn || poet.poetName}.`,
    poet.lifePeriodKn ? `ಕಾಲ: ${poet.lifePeriodKn}.` : '',
    poet.lifeIntroductionKn || '',
    poet.childhoodAndEducationKn || '',
    poet.literaryContributionKn || '',
    poet.connectionWithPoemKn || '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleMarkDone = async () => {
    if (!onMarkCompleted) return;
    setSaving(true);
    try {
      await onMarkCompleted();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-[24px] border-2 border-[#D9E6F5] bg-gradient-to-br from-[#FFFDF7] via-white to-[#EEF6FF] p-5 shadow-[0_8px_22px_rgba(11,60,125,0.06)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            {poet.portraitUrl ? (
              <SafeImage
                src={poet.portraitUrl}
                alt={displayName}
                className="h-24 w-24 shrink-0 rounded-2xl border-2 border-[#D9E6F5] object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#B9D5F7] bg-[#F4F9FF] px-2 text-center">
                <User className="h-8 w-8 text-[#1B5FB0]" />
                <span className="mt-1 text-[10px] font-bold leading-tight text-[#5B6B85]">
                  {kn ? 'ಭಾವಚಿತ್ರ ಲಭ್ಯವಿಲ್ಲ' : 'Portrait N/A'}
                </span>
              </div>
            )}

            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E1] px-3 py-1 text-[11px] font-extrabold text-[#8A5A00]">
                <Feather className="h-3.5 w-3.5" />
                <span>{kn ? 'ಕವಿಗಳ ಪರಿಚಯ' : 'Poet Introduction'}</span>
              </div>
              <h2
                className={`mt-2 text-2xl font-extrabold text-[#0B3C7D] sm:text-3xl ${
                  kn ? 'student-kn' : 'student-en'
                }`}
              >
                {displayName}
              </h2>
              {altName && altName !== displayName && (
                <p className="mt-0.5 text-sm font-bold text-[#5B6B85]">{altName}</p>
              )}
              {(poet.lifePeriod || poet.lifePeriodKn) && (
                <p className="mt-1 text-xs font-extrabold text-[#1B5FB0]">
                  {kn ? poet.lifePeriodKn || poet.lifePeriod : poet.lifePeriod}
                </p>
              )}
              <p className="mt-1 text-xs font-semibold text-[#5B6B85]">
                {kn
                  ? `ಪದ್ಯ: ${poemTitleKn || poemTitleEn} • ಮೂಲ: ${poet.sourceAttribution}`
                  : `Poem: ${poemTitleEn} • Source: ${poet.sourceAttribution}`}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {/* Language Switcher for Poet Story */}
            <div className="inline-flex overflow-hidden rounded-xl border-2 border-[#D9E6F5] bg-white text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setViewLang('kn')}
                className={`student-kn px-3 py-1.5 transition ${
                  viewLang === 'kn' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
                }`}
              >
                ಕನ್ನಡ ವಿವರಣೆ
              </button>
              <button
                type="button"
                onClick={() => setViewLang('en')}
                className={`px-3 py-1.5 transition ${
                  viewLang === 'en' ? 'bg-[#0B3C7D] text-white' : 'text-[#5B6B85] hover:bg-[#F4F9FF]'
                }`}
              >
                English Story
              </button>
            </div>

            {onMarkCompleted && (
              <button
                type="button"
                disabled={saving || completed}
                onClick={() => void handleMarkDone()}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  completed
                    ? 'border border-[#7BD389] bg-[#E3F6E7] text-[#14532D]'
                    : 'bg-[#0B3C7D] text-white hover:bg-[#093268] disabled:opacity-50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {completed
                    ? kn
                      ? 'ಕವಿ ಪರಿಚಯ ಓದಲಾಗಿದೆ ✓'
                      : 'Poet Story Read ✓'
                    : saving
                      ? kn
                        ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ...'
                        : 'Saving...'
                      : kn
                        ? 'ಓದಿ ಮುಗಿಸಿದೆ ಎಂದು ಗುರುತಿಸಿ ⭐'
                        : 'Mark Poet Story Read ⭐'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reusable Common Voice Narration */}
      <VoiceReaderBar
        textEn={narrationEn}
        textKn={narrationKn}
        isKannada={kn}
        label={kn ? 'ಕವಿ ಪರಿಚಯ ಕೇಳಿ (Listen to Poet Story)' : 'Listen to Poet Story'}
      />

      {/* Storytelling Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Connection With Poem (Always Verified) */}
        <div className="rounded-2xl border-2 border-[#FFD76A] bg-[#FFFDF4] p-4 md:col-span-2">
          <h3 className={`flex items-center gap-2 text-sm font-extrabold text-[#8A5A00] ${kn ? 'student-kn' : ''}`}>
            <Sparkles className="h-4 w-4 text-[#D97706]" />
            <span>{kn ? 'ಈ ಪದ್ಯದೊಂದಿಗೆ ಕವಿಯ ನಂಟು' : 'How This Connects With Our Poem'}</span>
          </h3>
          <p className={`mt-2 text-base font-bold leading-relaxed text-[#1D2B45] ${kn ? 'student-kn' : 'student-en'}`}>
            {connection}
          </p>
        </div>

        {/* Life Introduction */}
        <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
          <h3 className={`flex items-center gap-2 text-sm font-extrabold text-[#0B3C7D] ${kn ? 'student-kn' : ''}`}>
            <User className="h-4 w-4 text-[#1B5FB0]" />
            <span>{kn ? 'ಕವಿಯ ಪರಿಚಯ' : 'About the Poet'}</span>
          </h3>
          {lifeIntro ? (
            <p className={`mt-2 text-sm font-bold leading-relaxed text-[#334155] ${kn ? 'student-kn' : 'student-en'}`}>
              {lifeIntro}
            </p>
          ) : (
            <p className="mt-2 text-xs font-semibold italic text-[#64748B]">
              {kn
                ? 'ಪಠ್ಯಪುಸ್ತಕ ಅಥವಾ ಪರಿಶೀಲಿತ ದಾಖಲೆಗಳಲ್ಲಿ ಕವಿಯ ವಿವರವಾದ ಜೀವನ ಪರಿಚಯ ಲಭ್ಯವಿಲ್ಲ.'
                : 'Detailed biographical life introduction is not available in verified textbook records.'}
            </p>
          )}
        </div>

        {/* Childhood & Education */}
        <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
          <h3 className={`flex items-center gap-2 text-sm font-extrabold text-[#0B3C7D] ${kn ? 'student-kn' : ''}`}>
            <GraduationCap className="h-4 w-4 text-[#1B5FB0]" />
            <span>{kn ? 'ಬಾಲ್ಯ ಮತ್ತು ವಿದ್ಯಾಭ್ಯಾಸ' : 'Childhood & Education'}</span>
          </h3>
          {childhood ? (
            <p className={`mt-2 text-sm font-bold leading-relaxed text-[#334155] ${kn ? 'student-kn' : 'student-en'}`}>
              {childhood}
            </p>
          ) : (
            <p className="mt-2 text-xs font-semibold italic text-[#64748B]">
              {kn
                ? 'ಬಾಲ್ಯ ಮತ್ತು ವಿದ್ಯಾಭ್ಯಾಸದ ಮಾಹಿತಿ ಪಠ್ಯಪುಸ್ತಕದಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.'
                : 'Childhood and education details are unavailable in textbook/teacher records.'}
            </p>
          )}
        </div>

        {/* Literary Contribution & Works */}
        <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
          <h3 className={`flex items-center gap-2 text-sm font-extrabold text-[#0B3C7D] ${kn ? 'student-kn' : ''}`}>
            <BookOpen className="h-4 w-4 text-[#1B5FB0]" />
            <span>{kn ? 'ಸಾಹಿತ್ಯ ಸೇವೆ ಮತ್ತು ಪ್ರಮುಖ ಕೃತಿಗಳು' : 'Literary Contribution & Important Works'}</span>
          </h3>
          {contribution && (
            <p className={`mt-2 text-sm font-bold leading-relaxed text-[#334155] ${kn ? 'student-kn' : 'student-en'}`}>
              {contribution}
            </p>
          )}
          {works && works.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {works.map((work) => (
                <li
                  key={work}
                  className={`flex items-start gap-2 rounded-xl bg-[#F4F9FF] px-3 py-1.5 text-xs font-extrabold text-[#0B3C7D] ${
                    kn ? 'student-kn' : 'student-en'
                  }`}
                >
                  <span>•</span>
                  <span>{work}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Achievements & Fun Facts */}
        <div className="rounded-2xl border-2 border-[#D9E6F5] bg-white p-4">
          <h3 className={`flex items-center gap-2 text-sm font-extrabold text-[#0B3C7D] ${kn ? 'student-kn' : ''}`}>
            <Award className="h-4 w-4 text-[#D97706]" />
            <span>{kn ? 'ಸಾಧನೆಗಳು ಮತ್ತು ಸ್ವಾರಸ್ಯಕರ ಸಂಗತಿಗಳು' : 'Achievements & Interesting Facts'}</span>
          </h3>
          {facts && facts.length > 0 ? (
            <ul className="mt-2 space-y-2">
              {facts.map((fact) => (
                <li
                  key={fact}
                  className={`flex items-start gap-2 text-sm font-bold leading-relaxed text-[#334155] ${
                    kn ? 'student-kn' : 'student-en'
                  }`}
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#FFC93C]" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs font-semibold italic text-[#64748B]">
              {kn
                ? 'ಪ್ರಶಸ್ತಿಗಳು ಮತ್ತು ಇತರ ಸಾಧನೆಗಳ ಮಾಹಿತಿ ಪರಿಶೀಲಿತ ಪಠ್ಯದಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.'
                : 'Additional awards or achievements are not listed in the verified textbook records.'}
            </p>
          )}
        </div>
      </div>

      {/* Honest Data Availability Footer */}
      {availNote && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] px-4 py-3 text-xs font-semibold text-[#5B6B85]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5FB0]" />
          <span className={kn ? 'student-kn' : ''}>{availNote}</span>
        </div>
      )}
    </div>
  );
}
