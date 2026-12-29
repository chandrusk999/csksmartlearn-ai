import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  Repeat,
  Turtle,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BilingualVocabWord } from '../../../data/vocabZoneTypes';
import { PdfPagePreview } from '../PdfPagePreview';
import { speakEnglishText } from '../tlh/TlhAudioControls';
import { HighlightedSentence } from './HighlightedSentence';

interface VocabLearningModalProps {
  words: BilingualVocabWord[];
  initialWordId: string;
  pdfUrl: string;
  isFavourite: (id: string) => boolean;
  isLearned: (id: string) => boolean;
  defaultShowKannada: boolean;
  defaultShowEnglishMeaning: boolean;
  defaultShowSentence: boolean;
  onToggleFavourite: (id: string) => void;
  onToggleLearned: (id: string) => void;
  onClose: () => void;
}

export function VocabLearningModal({
  words,
  initialWordId,
  pdfUrl,
  isFavourite,
  isLearned,
  defaultShowKannada,
  defaultShowEnglishMeaning,
  defaultShowSentence,
  onToggleFavourite,
  onToggleLearned,
  onClose,
}: VocabLearningModalProps) {
  const [idx, setIdx] = useState(() =>
    Math.max(
      0,
      words.findIndex((w) => w.id === initialWordId)
    )
  );
  const [showKannada, setShowKannada] = useState(defaultShowKannada);
  const [showEnglish, setShowEnglish] = useState(defaultShowEnglishMeaning);
  const [showSentence, setShowSentence] = useState(defaultShowSentence);
  const [showPdfPage, setShowPdfPage] = useState(false);
  const [bigZoom, setBigZoom] = useState(false);

  const item = words[idx] || words[0];

  useEffect(() => {
    setShowPdfPage(false);
  }, [idx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIdx((i) => Math.min(words.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [words.length, onClose]);

  if (!item) return null;

  const fav = isFavourite(item.id);
  const learned = isLearned(item.id);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#08224A]/95 text-white backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Vocabulary learning screen: ${item.word}`}
    >
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#061A38] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2 min-w-0">
          <span className="rounded-xl bg-[#FFC93C] px-2.5 py-1 text-xs font-extrabold text-[#0B3C7D]">
            {idx + 1} / {words.length}
          </span>
          <h2 className="sh-display truncate text-base font-extrabold sm:text-lg">
            Word Learning Screen — {item.word.toUpperCase()}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowKannada((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              showKannada ? 'bg-[#FFC93C] text-[#0B3C7D]' : 'bg-white/15 text-white'
            }`}
          >
            {showKannada ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            ಕನ್ನಡ
          </button>
          <button
            type="button"
            onClick={() => setShowEnglish((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              showEnglish ? 'bg-white text-[#0B3C7D]' : 'bg-white/15 text-white'
            }`}
          >
            EN Meaning
          </button>
          <button
            type="button"
            onClick={() => setShowSentence((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold cursor-pointer ${
              showSentence ? 'bg-white text-[#0B3C7D]' : 'bg-white/15 text-white'
            }`}
          >
            Sentence
          </button>
          <button
            type="button"
            onClick={() => setBigZoom((z) => !z)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
            aria-label="Toggle Big Picture Zoom"
          >
            {bigZoom ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
            aria-label="Close Word Learning Screen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-12 lg:items-center">
          {/* Left: Big Picture */}
          <div className="lg:col-span-5">
            <div
              style={{ backgroundColor: item.accentBg || '#EEF5FF' }}
              className="flex min-h-[290px] flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-4 border-white/25 p-5 text-center shadow-2xl sm:min-h-[360px]"
            >
              {showPdfPage && item.pdfPageRef ? (
                <PdfPagePreview
                  pdfUrl={pdfUrl}
                  pageNumber={item.pdfPageRef}
                  alt={`Textbook Page ${item.pdfPageRef}`}
                  maxWidth={680}
                  className="max-h-[340px] w-full rounded-2xl"
                />
              ) : (
                <>
                  <span
                    className={`leading-none transition-transform duration-200 ${
                      bigZoom ? 'scale-125 text-[150px]' : 'text-[120px] sm:text-[140px]'
                    }`}
                  >
                    {item.pictureEmoji}
                  </span>
                  {item.letter && (
                    <span className="rounded-2xl bg-[#0B3C7D] px-4 py-1 text-xl font-extrabold text-[#FFC93C]">
                      {item.letter} {item.letter.toLowerCase()}
                    </span>
                  )}
                </>
              )}

              {item.pdfPageRef && (
                <button
                  type="button"
                  onClick={() => setShowPdfPage((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {showPdfPage
                    ? 'Show Big Picture'
                    : `Show Original Book Page ${item.pdfPageRef}`}
                </button>
              )}
            </div>
          </div>

          {/* Right: Word, Audio, Meanings & Sentence */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-3xl bg-white p-5 text-[#0B3C7D] shadow-2xl sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                    {item.isSightWord ? 'Sight Word' : item.letter ? 'Alphabet Word' : 'Vocabulary Word'}
                  </p>
                  <h1 className="sh-display text-4xl font-extrabold uppercase tracking-wide text-[#0B3C7D] sm:text-6xl">
                    {item.word}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(item.id)}
                    aria-label="Remember this word"
                    className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-xs font-extrabold cursor-pointer ${
                      fav
                        ? 'border-rose-400 bg-rose-500 text-white'
                        : 'border-[#D9E6F5] bg-[#F7FBFF] text-[#0B3C7D]'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
                    {fav ? 'Saved' : 'Favourite'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLearned(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-extrabold cursor-pointer ${
                      learned
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'border-2 border-[#D9E6F5] bg-[#F7FBFF] text-[#0B3C7D]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {learned ? 'Learned' : 'Mark Learned'}
                  </button>
                </div>
              </div>

              {/* Word Pronunciation Controls */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishText(item.word, 0.92)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0B3C7D] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" /> Listen
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglishText(`${item.word}. ${item.word}.`, 0.85)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#B9D5F7] bg-[#EEF5FF] px-4 py-2.5 text-sm font-extrabold text-[#0B3C7D] cursor-pointer"
                >
                  <Repeat className="h-4 w-4" /> Repeat
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglishText(item.word, 0.56)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-[#FDE68A] bg-[#FFF8E1] px-4 py-2.5 text-sm font-extrabold text-[#92400E] cursor-pointer"
                >
                  <Turtle className="h-4 w-4" /> Slow
                </button>
              </div>

              {/* Meanings */}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {showEnglish && (
                  <div className="rounded-2xl border border-[#D9E6F5] bg-[#F7FBFF] p-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                      English Meaning
                    </p>
                    <p className="mt-1 text-base font-bold text-[#1E3A5F]">
                      {item.englishMeaning}
                    </p>
                  </div>
                )}
                {showKannada && (
                  <div className="rounded-2xl border-2 border-[#FFC93C] bg-[#FFF8E1] p-4">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A5A00]">
                      Kannada Meaning · ಕನ್ನಡ ಅರ್ಥ
                    </p>
                    <p
                      className="mt-1 text-2xl font-extrabold text-[#0B3C7D]"
                      style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                    >
                      {item.kannadaMeaning}
                    </p>
                  </div>
                )}
              </div>

              {/* Example Sentence */}
              {showSentence && (
                <div className="mt-4 space-y-2 rounded-2xl border-2 border-[#B9D5F7] bg-[#EEF5FF] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                        Example Sentence
                      </p>
                      <p className="mt-1 text-xl font-extrabold text-[#0B3C7D] sm:text-2xl">
                        <HighlightedSentence
                          sentence={item.exampleSentence}
                          highlightTerms={item.highlightTerms || [item.word]}
                        />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(item.exampleSentence, 0.86)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0B3C7D] px-3 py-2 text-xs font-extrabold text-white hover:bg-[#1B5FB0] cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" /> Sentence Audio
                    </button>
                  </div>
                  {showKannada && (
                    <p
                      className="text-base font-bold text-[#1E3A5F]"
                      style={{ fontFamily: "'Noto Sans Kannada', sans-serif" }}
                    >
                      {item.kannadaSentence}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Prev / Next Word Navigation */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 bg-[#061A38] px-4 py-3 sm:px-6">
        <button
          type="button"
          disabled={idx <= 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-white/25 disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Previous Word
        </button>

        <span className="text-xs font-bold text-white/80 tabular-nums">
          Word {idx + 1} of {words.length} · Use ← / → arrow keys
        </span>

        <button
          type="button"
          disabled={idx >= words.length - 1}
          onClick={() => setIdx((i) => Math.min(words.length - 1, i + 1))}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFC93C] px-5 py-2.5 text-sm font-extrabold text-[#0B3C7D] hover:bg-[#ffd562] disabled:opacity-40 cursor-pointer"
        >
          Next Word <ArrowRight className="h-4 w-4" />
        </button>
      </footer>
    </div>
  );
}
