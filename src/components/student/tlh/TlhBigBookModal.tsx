import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
  Sparkles,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  TLH_TEXTBOOK_PDF_URL,
  type TlhSceneData,
} from '../../../data/twoLittleHandsClassroomData';
import { getFiveEPlanForScene } from '../../../data/twoLittleHands5EPlanData';
import { getStageConversation } from '../../../data/twoLittleHandsDialoguesData';
import { getTeacherGuideForScene } from '../../../data/twoLittleHandsTeacherAssistantData';
import { SafeImage } from '../../SafeImage';
import { PdfPagePreview } from '../PdfPagePreview';
import { Page6HotspotOverlay } from './TlhSceneActivities';
import {
  speakEnglishText,
  TlhAudioControls,
  TlhExplanationAudioBtn,
  TlhVoiceSelectorBar,
  useTlhVoicePrefs,
} from './TlhAudioControls';
import { TlhInteractiveReader } from './TlhInteractiveReader';

interface TlhBigBookModalProps {
  open: boolean;
  scenes: TlhSceneData[];
  initialSceneIndex: number;
  initialSlideIndex?: number;
  onStartAiTeacher?: () => void;
  onClose: () => void;
}

type BigBookAccordionId = 'show' | 'say' | 'answer' | 'explain' | 'action' | 'tips';

export function TlhBigBookModal({
  open,
  scenes,
  initialSceneIndex,
  initialSlideIndex = 0,
  onStartAiTeacher,
  onClose,
}: TlhBigBookModalProps) {
  const [prefs, setPrefs] = useTlhVoicePrefs();
  const [sceneIdx, setSceneIdx] = useState(initialSceneIndex);
  const [slideIdx, setSlideIdx] = useState(initialSlideIndex);
  const [zoom, setZoom] = useState<number>(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(-1);
  const [openPanels, setOpenPanels] = useState<Record<BigBookAccordionId, boolean>>({
    show: true,
    say: true,
    answer: false,
    explain: true,
    action: false,
    tips: false,
  });

  useEffect(() => {
    if (open) {
      setSceneIdx(initialSceneIndex);
      setSlideIdx(initialSlideIndex);
      setZoom(1);
      setAutoPlay(false);
      setActiveWordIdx(-1);
    }
  }, [open, initialSceneIndex, initialSlideIndex]);

  const scene = scenes[sceneIdx] || scenes[0];
  const slides = scene?.bigBookSlides || [];
  const safeSlideIdx = slides.length > 0 ? slideIdx % slides.length : 0;
  const activeSlide = slides[safeSlideIdx];
  const teacherGuide = scene ? getTeacherGuideForScene(scene.id) : null;
  const plan = scene ? getFiveEPlanForScene(scene.id) : null;
  const pageScript =
    teacherGuide?.bigBookScripts.find((bs) => bs.slideId === activeSlide?.id) || null;
  const exploreConv = scene ? getStageConversation(scene.id, 'explore') : null;

  useEffect(() => {
    setActiveWordIdx(-1);
  }, [sceneIdx, safeSlideIdx]);

  useEffect(() => {
    if (!open || !autoPlay || slides.length <= 1) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, [open, autoPlay, slides.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlideIdx((p) => (slides.length ? (p + 1) % slides.length : 0));
      if (e.key === 'ArrowLeft') setSlideIdx((p) => (slides.length ? (p - 1 + slides.length) % slides.length : 0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, slides.length, onClose]);

  if (!open || !scene || !activeSlide) return null;

  const togglePanel = (id: BigBookAccordionId) => {
    setOpenPanels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderAccordion = (id: BigBookAccordionId, title: string, content: React.ReactNode) => (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-white/5">
      <button
        type="button"
        onClick={() => togglePanel(id)}
        className="flex w-full items-center justify-between px-3 py-2 text-left text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C] hover:bg-white/10 cursor-pointer"
      >
        <span>{title}</span>
        {openPanels[id] ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>
      {openPanels[id] && <div className="border-t border-white/10 p-3 text-xs">{content}</div>}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#071A38] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="Teacher's Big Book Full Screen"
    >
      {/* Top Projector Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#0B3C7D] px-4 py-2.5 sm:px-6">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FFC93C]">
            Storybook Big Book · {plan?.periodTitle || '40 Min'}
          </p>
          <h2 className="sh-display truncate text-base font-extrabold sm:text-lg">
            Session {scene.sceneNumber}: {scene.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <TlhVoiceSelectorBar compact />

          <div className="inline-flex rounded-xl border border-white/25 bg-[#082F6B] p-0.5">
            <button
              type="button"
              onClick={() => setPrefs({ ...prefs, explanationLang: 'kn' })}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                prefs.explanationLang === 'kn' ? 'bg-[#047857] text-white' : 'text-white/75'
              }`}
            >
              ಕನ್ನಡ
            </button>
            <button
              type="button"
              onClick={() => setPrefs({ ...prefs, explanationLang: 'hi' })}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold cursor-pointer ${
                prefs.explanationLang === 'hi' ? 'bg-[#B45309] text-white' : 'text-white/75'
              }`}
            >
              हिन्दी
            </button>
          </div>

          {onStartAiTeacher && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartAiTeacher();
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#FFC93C] px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Teacher</span>
            </button>
          )}

          <select
            value={sceneIdx}
            onChange={(e) => {
              setSceneIdx(Number(e.target.value));
              setSlideIdx(0);
            }}
            aria-label="Jump to session"
            className="rounded-xl border border-white/25 bg-[#082F6B] px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            {scenes.map((sc, i) => (
              <option key={sc.id} value={i}>
                Session {sc.sceneNumber} · {sc.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[40px] text-center text-xs font-extrabold tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.75, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          {slides.length > 1 && (
            <button
              type="button"
              onClick={() => setAutoPlay((p) => !p)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                autoPlay
                  ? 'border-[#FFC93C] bg-[#FFC93C] text-[#0B3C7D]'
                  : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{autoPlay ? 'Pause' : 'Slideshow'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Big Book"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Split Stage */}
      <main className="flex flex-1 flex-col gap-4 overflow-auto p-4 lg:flex-row lg:items-stretch lg:p-6">
        {/* Left: Large Visual Canvas */}
        <div className="flex flex-1 items-center justify-center overflow-auto rounded-3xl bg-white p-3 sm:p-5 shadow-2xl">
          <div
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            className="flex w-full items-center justify-center transition-transform duration-200"
          >
            {activeSlide.pdfPage ? (
              <PdfPagePreview
                pdfUrl={TLH_TEXTBOOK_PDF_URL}
                pageNumber={activeSlide.pdfPage}
                alt={activeSlide.title}
                maxWidth={960}
                fallbackImageUrl={scene.coverImage}
                className="mx-auto max-h-[70vh] w-full max-w-xl"
                overlay={activeSlide.pdfPage === 6 ? <Page6HotspotOverlay /> : undefined}
              />
            ) : activeSlide.imageUrl ? (
              <SafeImage
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                className="mx-auto max-h-[70vh] w-auto rounded-2xl object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
                <span className="text-[110px] leading-none sm:text-[140px]">
                  {activeSlide.emoji || '📘'}
                </span>
                {activeSlide.word && (
                  <p className="sh-display text-5xl font-extrabold text-[#0B3C7D] sm:text-6xl">
                    {activeSlide.word}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Reading + 6 Expandable Storybook Guidance Sections */}
        <aside className="flex w-full shrink-0 flex-col gap-2.5 overflow-auto rounded-3xl border border-white/15 bg-[#0D2E5E] p-4 sm:p-5 lg:w-[430px]">
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-[#FFC93C] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0B3C7D]">
              {activeSlide.isOriginalPdf ? `Textbook p.${activeSlide.pdfPage}` : 'Storybook Card'}
            </span>
            <span className="text-xs font-bold text-white/75 tabular-nums">
              Page {safeSlideIdx + 1} / {slides.length}
            </span>
          </div>

          <h3 className="sh-display text-xl font-extrabold leading-snug text-white">
            {activeSlide.word ? activeSlide.word : activeSlide.title}
          </h3>

          <div className="rounded-2xl bg-white/10 p-3.5">
            <TlhInteractiveReader
              text={activeSlide.sentence}
              activeWordIdx={activeWordIdx}
              darkSurface
              size="md"
              newWords={scene.keyWords}
            />
          </div>

          <TlhAudioControls
            text={activeSlide.sentence}
            mode={plan?.contentMode || 'lesson'}
            showWordByWord
            onWordHighlight={setActiveWordIdx}
          />

          {/* 6 Required Expandable Sections under each Big Book page */}
          <div className="space-y-2 pt-1">
            {renderAccordion(
              'show',
              '1. What to Show',
              <p className="font-bold text-sky-100">
                {activeSlide.isOriginalPdf
                  ? `Project Textbook Page ${activeSlide.pdfPage} clearly. Point to the main picture before reading.`
                  : `Show the large visual for "${activeSlide.title}" and let children observe for 5 seconds.`}
              </p>
            )}

            {renderAccordion(
              'say',
              '2. What to Say (Teacher Script)',
              <div className="space-y-1.5">
                {(pageScript?.teacherSaysEn || [activeSlide.question]).map((line) => (
                  <div key={line} className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white">&ldquo;{line}&rdquo;</span>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(line, 0.88)}
                      className="shrink-0 rounded bg-white/15 p-1 text-[#FFC93C] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {renderAccordion(
              'answer',
              '3. What Children May Answer',
              <div className="space-y-1 text-emerald-100 font-bold">
                <p>Question: {activeSlide.question}</p>
                <p className="text-[#86EFAC]">
                  Expected: {pageScript?.answerEn || exploreConv?.turns[1]?.en || 'Children respond clearly.'}
                </p>
              </div>
            )}

            {renderAccordion(
              'explain',
              `4. What to Explain (${prefs.explanationLang === 'hi' ? 'हिन्दी' : 'ಕನ್ನಡ'})`,
              <div className="flex items-start justify-between gap-2">
                <p className="student-kn font-bold text-[#FEF3C7] leading-relaxed">
                  {prefs.explanationLang === 'hi'
                    ? plan?.exploreFocusHi || activeSlide.teacherNoteKn
                    : pageScript?.childrenActionKn || activeSlide.teacherNoteKn}
                </p>
                <TlhExplanationAudioBtn
                  knText={pageScript?.childrenActionKn || activeSlide.teacherNoteKn}
                  hiText={plan?.exploreFocusHi}
                  label="ಕೇಳಿ/सुनें"
                />
              </div>
            )}

            {renderAccordion(
              'action',
              '5. What Action to Demonstrate',
              <p className="student-kn font-bold text-sky-100 leading-relaxed">
                {prefs.explanationLang === 'hi'
                  ? plan?.demoStepsHi?.[0] || 'Demonstrate slowly while children watch and copy.'
                  : plan?.demoStepsKn?.[0] || pageScript?.childrenActionKn || activeSlide.teacherNoteKn}
              </p>
            )}

            {renderAccordion(
              'tips',
              '6. Additional Teaching Tips',
              <ul className="space-y-1 text-sky-100 font-bold">
                {(teacherGuide?.additionalTeachingTipsKn || []).slice(0, 2).map((tip) => (
                  <li key={tip} className="student-kn">• {tip}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSlideIdx((p) => (p - 1 + slides.length) % slides.length)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-2xl border border-white/25 bg-white/10 py-2.5 text-xs font-extrabold hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Previous Page
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((p) => (p + 1) % slides.length)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-2xl bg-[#FFC93C] py-2.5 text-xs font-extrabold text-[#0B3C7D] hover:bg-[#FFD86B] cursor-pointer"
            >
              Next Page <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}
