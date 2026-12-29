import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, FileText, Images, Maximize2, X } from 'lucide-react';
import type { LessonScene, SceneImageAttachment, SubjectPedagogyType } from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { PdfPagePreview } from './PdfPagePreview';
import { QuestionListenButton } from './QuestionListenButton';
import { SceneStorybookArt } from './SceneStorybookArt';
import { SceneStorybookFallback } from './SceneStorybookFallback';

interface ScenePictureSeriesPanelProps {
  scene: LessonScene;
  totalScenes: number;
  isKannada: boolean;
  pedagogyType: SubjectPedagogyType;
  keywords: string[];
  activeStepIndex?: number | null;
  onSelectStep?: (stepIdx: number) => void;
  hideBigBook?: boolean;
}

function cleanNoBigBook(text: string): string {
  return text
    .replace(/\bbig\s*book\s+(visual|illustration|picture|slide|page|chart)\b/gi, 'Scene $1')
    .replace(/\bbig\s*book\b/gi, 'Scene Picture')
    .replace(/ಬಿಗ್\s*ಬುಕ್/g, 'ಚಿತ್ರ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isOriginalBookAttachment(item?: SceneImageAttachment): boolean {
  if (!item) return false;
  return Boolean(item.pdfUrl || item.publicUrl?.includes('/textbook_pages/'));
}

export function ScenePictureSeriesPanel({
  scene,
  totalScenes,
  isKannada,
  pedagogyType,
  keywords,
  activeStepIndex,
  onSelectStep,
  hideBigBook = false,
}: ScenePictureSeriesPanelProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const gallery: SceneImageAttachment[] =
    scene.images && scene.images.length > 0
      ? scene.images
      : scene.image
        ? [scene.image]
        : [];

  useEffect(() => {
    setImageIndex(0);
    setZoomOpen(false);
  }, [scene.id]);

  // Sync Big Book slide automatically when the student taps a paragraph/step on the left
  useEffect(() => {
    if (typeof activeStepIndex !== 'number' || activeStepIndex < 0 || gallery.length <= 1) return;
    setImageIndex(activeStepIndex % gallery.length);
  }, [activeStepIndex, gallery.length]);

  const safeIdx = gallery.length > 0 ? imageIndex % gallery.length : 0;
  const activeImage = gallery[safeIdx];
  const hasMultipleImages = gallery.length > 1;
  const activeIsBookPage = isOriginalBookAttachment(activeImage);

  // Locate a companion Big Book slide and a companion Book Page slide so BOTH are always visibly accessible
  const firstBigBookIdx = gallery.findIndex((g) => !isOriginalBookAttachment(g));
  const firstBookPageIdx = gallery.findIndex((g) => isOriginalBookAttachment(g));
  const hasBothBookAndBigBook = firstBigBookIdx >= 0 && firstBookPageIdx >= 0;

  // Fallback JPEG for PdfPagePreview so nothing ever looks blank/broken while streaming or on slow networks
  const fallbackPreviewUrl =
    gallery.find(
      (g, i) => i !== safeIdx && g.publicUrl && g.publicUrl.includes('/textbook_pages/')
    )?.publicUrl ||
    gallery.find((g) => !isOriginalBookAttachment(g) && Boolean(g.publicUrl))?.publicUrl;

  const companionIdx = hasBothBookAndBigBook
    ? activeIsBookPage
      ? firstBigBookIdx
      : firstBookPageIdx
    : -1;
  const companionImage = companionIdx >= 0 ? gallery[companionIdx] : undefined;

  const pageLabel = (() => {
    if (activeImage?.printedPageNumber) return activeImage.printedPageNumber;
    if (activeImage?.pdfPageNumber) return activeImage.pdfPageNumber;
    const capMatch = /Page\s+(\d+)/i.exec(activeImage?.caption || '');
    if (capMatch) return Number(capMatch[1]);
    return scene.sourcePage;
  })();

  const handlePrevImage = () => {
    if (gallery.length <= 1) return;
    const next = (safeIdx - 1 + gallery.length) % gallery.length;
    setImageIndex(next);
    onSelectStep?.(next);
  };

  const handleNextImage = () => {
    if (gallery.length <= 1) return;
    const next = (safeIdx + 1) % gallery.length;
    setImageIndex(next);
    onSelectStep?.(next);
  };

  return (
    <>
      <aside
        aria-label={hideBigBook ? 'Textbook Page & Scene Picture' : 'Big Book & Textbook Page'}
        className="space-y-3 rounded-2xl border border-[#D9E6F5] bg-white p-4 sm:p-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#E6EFF9] pb-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#FFC93C] text-[#0B3C7D]">
              <Images className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h3 className="sh-display truncate text-base font-extrabold text-[#0B3C7D]">
                {hideBigBook
                  ? isKannada
                    ? 'ಪಠ್ಯಪುಸ್ತಕ ಚಿತ್ರ'
                    : 'Textbook Picture'
                  : isKannada
                    ? 'ಬಿಗ್ ಬುಕ್'
                    : 'Big Book'}
                {pageLabel ? ` · ${isKannada ? 'ಪುಟ' : 'p.'}${pageLabel}` : ''}
              </h3>
              <p className="truncate text-[11px] font-bold text-[#5B6B85] tabular-nums">
                {activeIsBookPage
                  ? isKannada
                    ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${pageLabel} · ಹಂತ ${scene.sceneNumber} / ${totalScenes}`
                    : `Textbook Page ${pageLabel} · Step ${scene.sceneNumber} of ${totalScenes}`
                  : hideBigBook
                    ? isKannada
                      ? `ದೃಶ್ಯ ಚಿತ್ರ · ಹಂತ ${scene.sceneNumber} / ${totalScenes}`
                      : `Scene Picture · Step ${scene.sceneNumber} of ${totalScenes}`
                    : isKannada
                      ? `ಬಿಗ್ ಬುಕ್ ಚಿತ್ರ · ಹಂತ ${scene.sceneNumber} / ${totalScenes}`
                      : `Big Book Illustration · Step ${scene.sceneNumber} of ${totalScenes}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {(activeImage?.pdfUrl || activeImage?.publicUrl) && (
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={isKannada ? 'ದೊಡ್ಡದಾಗಿ ನೋಡಿ' : 'Zoom textbook page'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E6EFF9] cursor-pointer"
                title={isKannada ? 'ತರಗತಿ ಪರದೆಯಲ್ಲಿ ದೊಡ್ಡದಾಗಿ ನೋಡಿ' : 'Full-screen classroom view'}
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
            <QuestionListenButton
              text={`${scene.title}. ${activeImage?.caption || scene.simpleExplanation}`}
              textKn={scene.kannadaSupport || scene.simpleExplanation}
              preferKannada={isKannada}
              compact
              label={isKannada ? 'ಕೇಳಿ' : 'Hear'}
            />
          </div>
        </div>

        {/* Prominent Slide Switcher: Original Textbook Page vs Big Book */}
        {hasMultipleImages && (
          <div className="flex flex-wrap items-center gap-1.5">
            {gallery.map((item, idx) => {
              const isActive = idx === safeIdx;
              const isBook = isOriginalBookAttachment(item);
              const shortPage = item.printedPageNumber || item.pdfPageNumber;
              const bigBookCount = gallery.filter((g) => !isOriginalBookAttachment(g)).length;
              const bigBookOrdinal = gallery
                .slice(0, idx + 1)
                .filter((g) => !isOriginalBookAttachment(g)).length;
              return (
                <button
                  key={`${scene.id}-tab-${idx}`}
                  type="button"
                  onClick={() => {
                    setImageIndex(idx);
                    onSelectStep?.(idx);
                  }}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold transition tabular-nums cursor-pointer ${
                    isActive
                      ? 'bg-[#0B3C7D] text-white shadow-xs'
                      : 'border border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D] hover:bg-[#E6EFF9]'
                  }`}
                >
                  {isBook ? (
                    <FileText className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>
                    {isBook
                      ? isKannada
                        ? `ಪುಸ್ತಕ ಪು.${shortPage || scene.sourcePage}`
                        : `Book p.${shortPage || scene.sourcePage}`
                      : hideBigBook
                        ? isKannada
                          ? bigBookCount > 1
                            ? `ಚಿತ್ರ ${bigBookOrdinal}`
                            : 'ಚಿತ್ರ'
                          : bigBookCount > 1
                            ? `Picture ${bigBookOrdinal}`
                            : 'Picture'
                        : isKannada
                          ? bigBookCount > 1
                            ? `ಬಿಗ್ ಬುಕ್ ${bigBookOrdinal}`
                            : 'ಬಿಗ್ ಬುಕ್'
                          : bigBookCount > 1
                            ? `Big Book ${bigBookOrdinal}`
                            : 'Big Book'}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Visual Container */}
        <div className="relative overflow-hidden rounded-xl border border-[#D9E6F5] bg-[#F7FBFF]">
          {activeImage?.pdfUrl ? (
            <div
              className="aspect-[3/4] w-full overflow-hidden bg-white cursor-zoom-in"
              onClick={() => setZoomOpen(true)}
            >
              <PdfPagePreview
                key={`${scene.id}-pdf-${activeImage.pdfUrl}-${activeImage.pdfPageNumber || scene.sourcePage}`}
                pdfUrl={activeImage.pdfUrl}
                pageNumber={activeImage.pdfPageNumber || scene.sourcePage}
                alt={activeImage.caption || scene.title}
                fallbackImageUrl={fallbackPreviewUrl}
                className="h-full w-full"
              />
            </div>
          ) : activeImage?.publicUrl ? (
            <div
              className={`${activeIsBookPage ? 'aspect-[3/4]' : 'aspect-[4/3]'} w-full overflow-hidden bg-white cursor-zoom-in`}
              onClick={() => setZoomOpen(true)}
            >
              <SafeImage
                key={`${scene.id}-img-${safeIdx}-${activeImage.publicUrl}`}
                src={activeImage.publicUrl}
                alt={activeImage.caption || scene.title}
                className="h-full w-full object-contain"
              />
            </div>
          ) : activeImage?.visualSceneKey ? (
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F7FBFF]">
              <SceneStorybookArt
                key={`${scene.id}-svg-${safeIdx}-${activeImage.visualSceneKey}`}
                visualSceneKey={activeImage.visualSceneKey}
                title={
                  isKannada
                    ? scene.titleKn || scene.title
                    : activeImage.caption || scene.title
                }
                isKannada={isKannada}
              />
            </div>
          ) : (
            <SceneStorybookFallback
              sceneNumber={scene.sceneNumber}
              title={scene.titleKn || scene.title}
              pedagogyType={pedagogyType}
              keywords={keywords}
            />
          )}

          {hasMultipleImages && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label={isKannada ? 'ಹಿಂದಿನ ಚಿತ್ರ' : 'Previous image'}
                className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl border-2 border-white/80 bg-[#0B3C7D]/95 px-3 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-[#1B5FB0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC93C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 text-[#FFC93C]" />
                <span>{isKannada ? 'ಹಿಂದಿನದು' : 'Prev'}</span>
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl border-2 border-[#FFC93C] bg-[#0B3C7D]/95 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-lg transition hover:bg-[#1B5FB0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC93C] whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
              >
                <span>
                  {isKannada
                    ? `ಮುಂದಿನದು (${safeIdx + 1}/${gallery.length})`
                    : `Next (${safeIdx + 1}/${gallery.length})`}
                </span>
                <ChevronRight className="h-4 w-4 text-[#FFC93C]" />
              </button>
            </div>
          )}
        </div>

        {/* Caption */}
        {activeImage?.caption && (
          <p className="rounded-xl bg-[#F4F9FF] px-3 py-2 text-xs font-bold leading-snug text-[#1E3A5F]">
            {hideBigBook ? cleanNoBigBook(activeImage.caption) : activeImage.caption}
          </p>
        )}

        {/* Companion Preview Card so BOTH Big Book & Original Textbook Page are ALWAYS visibly shown */}
        {companionImage && (
          <button
            type="button"
            onClick={() => {
              setImageIndex(companionIdx);
              onSelectStep?.(companionIdx);
            }}
            className="flex w-full items-center gap-3 rounded-xl border border-[#D9E6F5] bg-[#FFFBEB] p-2.5 text-left transition hover:border-[#F59E0B] hover:bg-[#FEF3C7] cursor-pointer"
          >
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-[#FDE68A] bg-white">
              {companionImage.publicUrl ? (
                <SafeImage
                  src={companionImage.publicUrl}
                  alt={
                    companionImage.caption
                      ? hideBigBook
                        ? cleanNoBigBook(companionImage.caption)
                        : companionImage.caption
                      : hideBigBook
                        ? 'Scene picture preview'
                        : 'Big Book preview'
                  }
                  className="h-full w-full object-cover"
                />
              ) : companionImage.visualSceneKey ? (
                <SceneStorybookArt
                  visualSceneKey={companionImage.visualSceneKey}
                  title={companionImage.caption || scene.title}
                  isKannada={isKannada}
                />
              ) : (
                <div className="grid h-full w-full place-items-center bg-[#F4F9FF] text-[#0B3C7D]">
                  <FileText className="h-6 w-6" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#92400E]">
                {activeIsBookPage
                  ? hideBigBook
                    ? isKannada
                      ? 'ದೃಶ್ಯ ಚಿತ್ರ ನೋಡಿ'
                      : 'View Scene Picture'
                    : isKannada
                      ? 'ಬಿಗ್ ಬುಕ್ ಚಿತ್ರ ನೋಡಿ'
                      : 'View Big Book Illustration'
                  : isKannada
                    ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${companionImage.printedPageNumber || companionImage.pdfPageNumber || scene.sourcePage} ನೋಡಿ`
                    : `View Textbook Page ${companionImage.printedPageNumber || companionImage.pdfPageNumber || scene.sourcePage}`}
              </p>
              <p className="line-clamp-1 text-xs font-bold text-[#1D2B45]">
                {companionImage.caption
                  ? hideBigBook
                    ? cleanNoBigBook(companionImage.caption)
                    : companionImage.caption
                  : scene.title}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#92400E]" />
          </button>
        )}
      </aside>

      {/* Classroom Fullscreen Zoom Modal */}
      {zoomOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#0B3C7D] px-4 py-3 text-white">
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold">
                  {activeImage.caption
                    ? hideBigBook
                      ? cleanNoBigBook(activeImage.caption)
                      : activeImage.caption
                    : scene.title}
                </p>
                <p className="text-[11px] font-semibold text-[#FFC93C]">
                  {activeIsBookPage
                    ? isKannada
                      ? `ಪಠ್ಯಪುಸ್ತಕ ಪುಟ ${pageLabel} · ತರಗತಿ ವೀಕ್ಷಣೆ`
                      : `Textbook Page ${pageLabel} · Classroom View`
                    : hideBigBook
                      ? isKannada
                        ? 'ದೃಶ್ಯ ಚಿತ್ರ · ಪೂರ್ಣ ವೀಕ್ಷಣೆ'
                        : 'Scene Picture · Full View'
                      : isKannada
                        ? 'ಬಿಗ್ ಬುಕ್ ಚಿತ್ರ · ತರಗತಿ ವೀಕ್ಷಣೆ'
                        : 'Big Book Illustration · Classroom View'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white hover:bg-white/25 cursor-pointer"
                aria-label="Close zoom view"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100 p-3 sm:p-5">
              {activeImage.pdfUrl ? (
                <PdfPagePreview
                  pdfUrl={activeImage.pdfUrl}
                  pageNumber={activeImage.pdfPageNumber || scene.sourcePage}
                  alt={activeImage.caption || scene.title}
                  maxWidth={1100}
                  fallbackImageUrl={fallbackPreviewUrl}
                  className="mx-auto max-w-3xl rounded-lg border border-slate-200 shadow"
                />
              ) : activeImage.publicUrl ? (
                <SafeImage
                  src={activeImage.publicUrl}
                  alt={activeImage.caption || scene.title}
                  className="mx-auto max-h-[82vh] w-auto rounded-lg object-contain bg-white shadow"
                />
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
