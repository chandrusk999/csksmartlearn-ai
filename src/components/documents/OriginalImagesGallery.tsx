import React, { useEffect, useMemo, useState } from 'react';
import JSZip from 'jszip';
import {
  Archive,
  Download,
  Eye,
  Image as ImageIcon,
  Link2,
  Loader2,
  X,
} from 'lucide-react';
import { Modal } from '../Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { linkExtractedImageToAcademic } from '../../services/documentDatabase';
import { fetchExtractedImageBlob } from '../../services/documentStorage';
import type {
  DocumentRecord,
  ExtractedImage,
  Lesson,
  Unit,
} from '../../types/models';
import { formatFileSize, formatImageSourceLabel } from './DocumentStatusLabel';

interface OriginalImagesGalleryProps {
  documentRecord: DocumentRecord;
  images: ExtractedImage[];
  units: Unit[];
  lessons: Lesson[];
  onJumpToPage?: (pageNumber: number) => void;
  onImageUpdated: () => void;
}

export function OriginalImagesGallery({
  documentRecord,
  images,
  units,
  lessons,
  onJumpToPage,
  onImageUpdated,
}: OriginalImagesGalleryProps) {
  const { profile } = useAuth();
  const { showToast } = useToast();

  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [pageFilter, setPageFilter] = useState<string>('ALL');
  const [previewImg, setPreviewImg] = useState<ExtractedImage | null>(null);
  const [zipping, setZipping] = useState(false);

  // Link-to-Unit/Lesson modal state
  const [linkTarget, setLinkTarget] = useState<ExtractedImage | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [captionInput, setCaptionInput] = useState('');
  const [savingLink, setSavingLink] = useState(false);

  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];

    const loadImages = async () => {
      for (const img of images) {
        if (!active) return;
        setLoadingMap((prev) => ({ ...prev, [img.id]: true }));
        try {
          const blob = await fetchExtractedImageBlob(img);
          if (!active) return;
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          setBlobUrls((prev) => ({ ...prev, [img.id]: url }));
        } catch {
          // Handled cleanly by fallback card
        } finally {
          if (active) {
            setLoadingMap((prev) => ({ ...prev, [img.id]: false }));
          }
        }
      }
    };

    void loadImages();

    return () => {
      active = false;
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [images]);

  const distinctPages = useMemo(() => {
    return Array.from(new Set(images.map((i) => i.pageNumber))).sort((a, b) => a - b);
  }, [images]);

  const filteredImages = useMemo(() => {
    if (pageFilter === 'ALL') return images;
    const targetPage = Number(pageFilter);
    return images.filter((i) => i.pageNumber === targetPage);
  }, [images, pageFilter]);

  const unitMap = useMemo(() => new Map(units.map((u) => [u.id, u])), [units]);
  const lessonMap = useMemo(() => new Map(lessons.map((l) => [l.id, l])), [lessons]);

  const filteredLessonsForSelectedUnit = useMemo(() => {
    if (!selectedUnitId) return lessons;
    return lessons.filter((l) => l.unitId === selectedUnitId);
  }, [lessons, selectedUnitId]);

  const handleDownloadSingle = async (img: ExtractedImage) => {
    try {
      const blob = await fetchExtractedImageBlob(img);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const ext = img.format === 'jpeg' ? 'jpg' : img.format;
      a.download = `${documentRecord.id}_page-${img.pageNumber}_img-${img.imageIndex}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      showToast('Failed to download image.', 'error');
    }
  };

  const handleDownloadAllZip = async () => {
    if (images.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const img of images) {
        try {
          const blob = await fetchExtractedImageBlob(img);
          const ext = img.format === 'jpeg' ? 'jpg' : img.format;
          zip.file(`page-${img.pageNumber}_image-${img.imageIndex}.${ext}`, blob);
        } catch {
          // Skip unavailable image
        }
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${documentRecord.id}_original_images.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      showToast(`Downloaded ${images.length} original image(s) as ZIP.`, 'success');
    } catch {
      showToast('Could not create ZIP archive of images.', 'error');
    } finally {
      setZipping(false);
    }
  };

  const openLinkModal = (img: ExtractedImage) => {
    setLinkTarget(img);
    setSelectedUnitId(img.linkedUnitId || '');
    setSelectedLessonId(img.linkedLessonId || '');
    setCaptionInput(img.caption || '');
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTarget || !profile?.uid) return;
    setSavingLink(true);
    try {
      await linkExtractedImageToAcademic({
        imageId: linkTarget.id,
        documentId: documentRecord.id,
        linkedTextbookId: documentRecord.associatedTextbookId,
        linkedUnitId: selectedUnitId || undefined,
        linkedLessonId: selectedLessonId || undefined,
        caption: captionInput,
        uid: profile.uid,
        actorName: profile.displayName,
      });
      showToast('Saved original image unit/lesson association.', 'success');
      setLinkTarget(null);
      onImageUpdated();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to save image link.',
        'error'
      );
    } finally {
      setSavingLink(false);
    }
  };

  if (images.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <ImageIcon className="w-6 h-6" />
        </div>
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
          No Extractable Embedded Images Found
        </h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
          This PDF did not contain extractable embedded raster images (minimum 32×32 px). Original textbook pictures are never fabricated or replaced with AI-generated pictures.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Gallery Header Toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-[#0B1F3A] tabular-nums">
            Original Images Gallery ({images.length} extracted)
          </p>
          <p className="text-xs text-slate-500">
            Strictly labeled as <span className="font-mono font-semibold text-[#0B1F3A]">ORIGINAL_TEXTBOOK_IMAGE</span> — extracted directly from uploaded PDF XObjects.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            value={pageFilter}
            onChange={(e) => setPageFilter(e.target.value)}
            aria-label="Filter images by PDF page"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Pages ({images.length})</option>
            {distinctPages.map((p) => (
              <option key={p} value={String(p)}>
                Page {p}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={zipping}
            onClick={() => void handleDownloadAllZip()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
          >
            {zipping ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Archive className="w-3.5 h-3.5" />
            )}
            <span>Download All (.zip)</span>
          </button>
        </div>
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredImages.map((img) => {
          const url = blobUrls[img.id];
          const isLoading = loadingMap[img.id];
          const linkedUnit = img.linkedUnitId ? unitMap.get(img.linkedUnitId) : undefined;
          const linkedLesson = img.linkedLessonId
            ? lessonMap.get(img.linkedLessonId)
            : undefined;

          return (
            <article
              key={img.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
            >
              {/* Thumbnail Viewport */}
              <div className="h-48 bg-slate-100 border-b border-slate-200 flex items-center justify-center relative overflow-hidden p-2">
                {url ? (
                  <img
                    src={url}
                    alt={img.caption || `Original textbook image from page ${img.pageNumber}`}
                    className="max-h-full max-w-full object-contain rounded-sm cursor-pointer"
                    onClick={() => setPreviewImg(img)}
                  />
                ) : isLoading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                ) : (
                  <div className="text-center text-xs text-slate-400 space-y-1">
                    <ImageIcon className="w-6 h-6 mx-auto" />
                    <p>Image binary unavailable</p>
                  </div>
                )}
              </div>

              {/* Metadata Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => onJumpToPage?.(img.pageNumber)}
                      className="font-mono font-bold text-blue-700 hover:underline cursor-pointer"
                    >
                      PDF Page {img.pageNumber} · #{img.imageIndex}
                    </button>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {img.width}×{img.height} · {img.format.toUpperCase()}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] font-semibold text-emerald-700">
                    {formatImageSourceLabel(img.imageSourceLabel)}
                  </p>

                  {img.caption && (
                    <p className="text-xs font-semibold text-[#0B1F3A]">{img.caption}</p>
                  )}

                  {img.associatedText && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      Page context: {img.associatedText}
                    </p>
                  )}

                  {(linkedUnit || linkedLesson) && (
                    <p className="text-xs text-blue-700 font-medium">
                      Linked:{' '}
                      {linkedUnit ? `Unit ${linkedUnit.unitNumber} (${linkedUnit.titleEn})` : ''}
                      {linkedLesson ? ` → ${linkedLesson.titleEn}` : ''}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400 tabular-nums">
                    Size: {formatFileSize(img.fileSizeBytes)} · Status: {img.processingStatus}
                  </p>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewImg(img)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-blue-700 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openLinkModal(img)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Link</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDownloadSingle(img)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Image Preview */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0B1F3A] truncate">
                  PDF Page {previewImg.pageNumber} · Image #{previewImg.imageIndex} ({previewImg.width}×{previewImg.height} {previewImg.format.toUpperCase()})
                </p>
                <p className="font-mono text-xs text-emerald-700">
                  {formatImageSourceLabel(previewImg.imageSourceLabel)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleDownloadSingle(previewImg)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImg(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close image preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 bg-slate-100 flex-1 overflow-auto flex items-center justify-center">
              {blobUrls[previewImg.id] ? (
                <img
                  src={blobUrls[previewImg.id]}
                  alt={`Original textbook image page ${previewImg.pageNumber}`}
                  className="max-h-[65vh] max-w-full object-contain rounded-sm shadow-sm bg-white"
                />
              ) : (
                <p className="text-sm text-slate-500">Loading image...</p>
              )}
            </div>

            {previewImg.associatedText && (
              <div className="px-5 py-3 border-t border-slate-200 bg-white text-xs text-slate-600">
                <span className="font-semibold text-[#0B1F3A]">Associated Page Text: </span>
                {previewImg.associatedText}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Link Image to Unit / Lesson Modal */}
      <Modal
        open={Boolean(linkTarget)}
        onClose={() => setLinkTarget(null)}
        title="Associate Original Image with Unit or Lesson"
        subtitle={
          linkTarget
            ? `PDF Page ${linkTarget.pageNumber} · Image #${linkTarget.imageIndex} (${linkTarget.imageSourceLabel})`
            : ''
        }
      >
        <form onSubmit={handleSaveLink} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teacher Caption / Note (optional)
            </label>
            <input
              type="text"
              value={captionInput}
              onChange={(e) => setCaptionInput(e.target.value)}
              placeholder="e.g., Parts of a plant diagram — Unit 2"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Associate with Textbook Unit
            </label>
            <select
              value={selectedUnitId}
              onChange={(e) => {
                setSelectedUnitId(e.target.value);
                setSelectedLessonId('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
            >
              <option value="">None</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.unitNumber}: {u.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Associate with Lesson
            </label>
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1F3A] focus:outline-none focus:border-blue-600"
            >
              <option value="">None</option>
              {filteredLessonsForSelectedUnit.map((l) => (
                <option key={l.id} value={l.id}>
                  Lesson {l.lessonSequence}: {l.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setLinkTarget(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingLink}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              {savingLink ? 'Saving...' : 'Save Association'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
