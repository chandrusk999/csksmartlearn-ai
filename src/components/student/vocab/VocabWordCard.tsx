import React from 'react';
import {
  CheckCircle2,
  Heart,
  Maximize2,
  Repeat,
  Turtle,
  Volume2,
} from 'lucide-react';
import type { BilingualVocabWord } from '../../../data/vocabZoneTypes';
import { speakEnglishText } from '../tlh/TlhAudioControls';
import { HighlightedSentence } from './HighlightedSentence';

interface VocabWordCardProps {
  item: BilingualVocabWord;
  isFavourite: boolean;
  isLearned: boolean;
  showKannada: boolean;
  showEnglishMeaning: boolean;
  showSentence: boolean;
  onToggleFavourite: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onOpenLearningScreen: (item: BilingualVocabWord) => void;
}

export function VocabWordCard({
  item,
  isFavourite,
  isLearned,
  showKannada,
  showEnglishMeaning,
  showSentence,
  onToggleFavourite,
  onToggleLearned,
  onOpenLearningScreen,
}: VocabWordCardProps) {
  const speakRepeat = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakEnglishText(`${item.word}. ${item.word}.`, 0.85);
  };

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-3xl border-2 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        isLearned ? 'border-[#7BD389]' : 'border-[#D9E6F5] hover:border-[#0B3C7D]'
      }`}
    >
      {/* Top Picture & Badges Header */}
      <div
        onClick={() => onOpenLearningScreen(item)}
        style={{ backgroundColor: item.accentBg || '#EEF5FF' }}
        className="relative flex cursor-pointer items-center justify-between gap-2 px-4 py-4"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/80 bg-white text-4xl shadow-sm sm:h-[72px] sm:w-[72px] sm:text-5xl">
            {item.pictureEmoji}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {item.letter && (
                <span className="rounded-lg bg-[#0B3C7D] px-2 py-0.5 text-[11px] font-extrabold text-[#FFC93C]">
                  {item.letter}{item.letter.toLowerCase()}
                </span>
              )}
              {item.isSightWord && (
                <span className="rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-extrabold text-[#92400E]">
                  Sight Word
                </span>
              )}
              {item.isSenseOrgan && (
                <span className="rounded-lg bg-white/80 px-2 py-0.5 text-[10px] font-extrabold text-[#0B3C7D]">
                  Sense
                </span>
              )}
            </div>
            <h3 className="sh-display mt-0.5 truncate text-2xl font-extrabold uppercase tracking-wide text-[#0B3C7D] sm:text-[26px]">
              {item.word}
            </h3>
            {item.pdfPageRef && (
              <p className="text-[11px] font-bold text-[#5B6B85]">
                Book Page {item.pdfPageRef}
              </p>
            )}
          </div>
        </div>

        {/* Favourite & Open Big Controls */}
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavourite(item.id);
            }}
            aria-label={isFavourite ? `Remove ${item.word} from favourites` : `Add ${item.word} to favourites`}
            className={`grid h-9 w-9 place-items-center rounded-full border transition cursor-pointer ${
              isFavourite
                ? 'border-rose-300 bg-rose-500 text-white'
                : 'border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-rose-300 hover:text-rose-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavourite ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLearningScreen(item);
            }}
            aria-label={`Open ${item.word} learning screen`}
            className="grid h-8 w-8 place-items-center rounded-full border border-[#D9E6F5] bg-white text-[#0B3C7D] hover:bg-[#0B3C7D] hover:text-white cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        {/* Pronunciation Controls */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => speakEnglishText(item.word, 0.92)}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" /> Listen
          </button>
          <button
            type="button"
            onClick={speakRepeat}
            className="inline-flex items-center gap-1 rounded-xl border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
          >
            <Repeat className="h-3.5 w-3.5" /> Repeat
          </button>
          <button
            type="button"
            onClick={() => speakEnglishText(item.word, 0.58)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#FDE68A] bg-[#FFF8E1] px-2.5 py-1.5 text-xs font-extrabold text-[#92400E] hover:bg-[#FEF3C7] cursor-pointer"
          >
            <Turtle className="h-3.5 w-3.5" /> Slow
          </button>
        </div>

        {/* Meanings */}
        <div className="space-y-1.5 rounded-2xl border border-[#E6EFF9] bg-[#F7FBFF] p-3">
          {showEnglishMeaning && (
            <p className="text-xs font-bold leading-snug text-[#1E3A5F]">
              <span className="font-extrabold uppercase tracking-wide text-[#1B5FB0]">
                English:{' '}
              </span>
              {item.englishMeaning}
            </p>
          )}
          {showKannada && (
            <p
              className="text-base font-extrabold leading-snug text-[#0B3C7D]"
              style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
            >
              <span className="mr-1 text-xs font-extrabold uppercase tracking-wide text-[#8A5A00]">
                ಕನ್ನಡ:
              </span>
              {item.kannadaMeaning}
            </p>
          )}
          {!showEnglishMeaning && !showKannada && (
            <p className="text-xs font-bold text-[#5B6B85] italic">
              Meanings hidden — ask the class first!
            </p>
          )}
        </div>

        {/* Example Sentence */}
        {showSentence && (
          <div className="mt-auto space-y-1.5 rounded-2xl border border-[#D9E6F5] bg-white p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-bold leading-relaxed text-[#0B3C7D]">
                <HighlightedSentence
                  sentence={item.exampleSentence}
                  highlightTerms={item.highlightTerms || [item.word]}
                />
              </p>
              <button
                type="button"
                onClick={() => speakEnglishText(item.exampleSentence, 0.88)}
                aria-label={`Play sentence for ${item.word}`}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#0B3C7D] hover:bg-[#0B3C7D] hover:text-white cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>
            {showKannada && (
              <p
                className="text-xs font-bold leading-relaxed text-[#475569]"
                style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
              >
                {item.kannadaSentence}
              </p>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onToggleLearned(item.id)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition cursor-pointer ${
              isLearned
                ? 'bg-[#DCFCE7] text-[#166534]'
                : 'border border-[#D9E6F5] bg-white text-[#5B6B85] hover:border-[#0B3C7D] hover:text-[#0B3C7D]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isLearned ? 'Learned!' : 'Mark Learned'}
          </button>
          <button
            type="button"
            onClick={() => onOpenLearningScreen(item)}
            className="text-xs font-extrabold text-[#1B5FB0] hover:underline cursor-pointer"
          >
            Open Word Card →
          </button>
        </div>
      </div>
    </article>
  );
}
