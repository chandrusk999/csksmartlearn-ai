import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Gamepad2,
  Globe,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ExtractedImage } from '../../types/models';
import type {
  LessonLearningPackage,
  SubjectPedagogyType,
  TeacherCorrectionEntry,
} from '../../types/step4';
import { SafeImage } from '../SafeImage';
import { isSameDisplayText } from '../../utils/kannadaSubject';

interface Props {
  pkg: LessonLearningPackage;
  availableImages: ExtractedImage[];
  actorUid: string;
  actorName: string;
  onSavePackage: (updated: LessonLearningPackage, correctionSummary: string) => Promise<void>;
  onApprovePackage: (pkg: LessonLearningPackage) => Promise<void>;
  onPublishPackage: (pkg: LessonLearningPackage) => Promise<void>;
  onUnpublishPackage: (pkg: LessonLearningPackage) => Promise<void>;
  onDeletePackage?: (pkg: LessonLearningPackage) => Promise<void>;
  canDelete?: boolean;
  onRegenerateGames: () => Promise<void>;
  onRegenerateLba: () => Promise<void>;
  onRegenerateUnitTest: () => Promise<void>;
  onGenerateSceneIllustration?: (sceneIndex: number) => Promise<void>;
  onCapturePdfPageForScene?: (sceneIndex: number) => Promise<void>;
  onGenerateAllMissingIllustrations?: () => Promise<void>;
  onPreviewStudent: () => void;
  busyAction: string | null;
}

type ReviewTab =
  | 'pedagogy'
  | 'scenes'
  | 'vocabulary'
  | 'grammar'
  | 'exercises'
  | 'games'
  | 'lba'
  | 'unit_test'
  | 'history';

export function LessonPackageReviewWorkbench({
  pkg,
  availableImages,
  actorUid,
  actorName,
  onSavePackage,
  onApprovePackage,
  onPublishPackage,
  onUnpublishPackage,
  onDeletePackage,
  canDelete = false,
  onRegenerateGames,
  onRegenerateLba,
  onRegenerateUnitTest,
  onGenerateSceneIllustration,
  onCapturePdfPageForScene,
  onGenerateAllMissingIllustrations,
  onPreviewStudent,
  busyAction,
}: Props) {
  const [draft, setDraft] = useState<LessonLearningPackage>(pkg);
  const [activeTab, setActiveTab] = useState<ReviewTab>('scenes');
  const [dirty, setDirty] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // Sync if parent updates package from AI regeneration
  React.useEffect(() => {
    setDraft(pkg);
    setDirty(false);
    setConfirmDeleteOpen(false);
  }, [pkg]);

  const totalUnitTestMarks = draft.unitTest.questions.reduce(
    (sum, q) => sum + (Number(q.marks) || 0),
    0
  );
  const unapprovedLbaCount = draft.lbaItems.filter(
    (item) => item.needsTeacherReview && !item.teacherApproved
  ).length;
  const isLanguage = draft.pedagogyProfile.pedagogyType === 'language';

  const mutateDraft = (updater: (prev: LessonLearningPackage) => LessonLearningPackage) => {
    setDraft((prev) => updater(prev));
    setDirty(true);
  };

  const handleSave = async (sectionLabel: string) => {
    const entry: TeacherCorrectionEntry = {
      id: `corr-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorUid,
      actorName,
      section: sectionLabel,
      summary: `Teacher reviewed and updated ${sectionLabel}.`,
    };
    const nextPkg: LessonLearningPackage = {
      ...draft,
      teacherCorrections: [...(draft.teacherCorrections || []), entry].slice(-80),
    };
    await onSavePackage(nextPkg, entry.summary);
    setDirty(false);
  };

  const handleApproveAllLba = async () => {
    const entry: TeacherCorrectionEntry = {
      id: `corr-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorUid,
      actorName,
      section: 'lba',
      summary: `Teacher verified and approved all ${draft.lbaItems.length} LBA items.`,
    };
    const nextPkg: LessonLearningPackage = {
      ...draft,
      lbaItems: draft.lbaItems.map((item) => ({
        ...item,
        teacherApproved: true,
        needsTeacherReview: false,
      })),
      teacherCorrections: [...(draft.teacherCorrections || []), entry].slice(-80),
    };
    setDraft(nextPkg);
    await onSavePackage(nextPkg, entry.summary);
    setDirty(false);
  };

  const tabs: Array<{ id: ReviewTab; label: string; count?: number; show?: boolean }> = [
    { id: 'scenes', label: 'Scenes & 5Q', count: draft.scenes.length, show: true },
    { id: 'vocabulary', label: 'Vocabulary / Terms', count: draft.vocabulary.length, show: true },
    { id: 'grammar', label: 'Grammar', count: draft.grammarTopics.length, show: isLanguage },
    { id: 'exercises', label: 'Exercises', count: draft.textbookExercises.length, show: true },
    { id: 'games', label: 'Games', count: draft.interactiveGames.length, show: true },
    { id: 'lba', label: 'LBA Practice', count: draft.lbaItems.length, show: true },
    { id: 'unit_test', label: `Unit Test (${totalUnitTestMarks}/30)`, show: true },
    { id: 'pedagogy', label: 'Pedagogy & Rules', show: true },
    { id: 'history', label: 'Corrections', count: draft.teacherCorrections?.length || 0, show: true },
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      {/* Header Control Bar */}
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-blue-700">
              {draft.publicationStatus === 'published'
                ? 'PUBLISHED IN STUDENT HUB'
                : draft.approvalStatus === 'approved'
                ? 'APPROVED DRAFT'
                : 'NEEDS TEACHER REVIEW'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Pedagogy: {draft.pedagogyProfile.pedagogyType.replace('_', ' ')}</span>
            <span aria-hidden="true">·</span>
            <span>Pages: {draft.sourcePages.join(', ')}</span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#0B1F3A]">
            {isSameDisplayText(draft.titleEn, draft.titleKn)
              ? draft.titleEn || draft.titleKn
              : `${draft.titleEn} · ${draft.titleKn}`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onPreviewStudent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Student Experience</span>
          </button>

          {dirty && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => void handleSave(activeTab)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Edits</span>
            </button>
          )}

          {draft.approvalStatus !== 'approved' && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => void onApprovePackage(draft)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Approve</span>
            </button>
          )}

          {draft.publicationStatus === 'published' ? (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => void onUnpublishPackage(draft)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Unpublish</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={Boolean(busyAction) || totalUnitTestMarks !== 30}
              onClick={() => void onPublishPackage(draft)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Publish to Student Hub</span>
            </button>
          )}

          {onDeletePackage && canDelete && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Safe Inline Delete Confirmation */}
      {confirmDeleteOpen && onDeletePackage && canDelete && (
        <div className="px-5 py-3.5 bg-red-50 border-b border-red-200 flex flex-wrap items-center justify-between gap-3 text-xs text-red-950">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
            <span>
              Delete <strong>{draft.titleEn}</strong> package? It will be removed from AI Lesson Studio and Student Hub so you can create a new version.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => {
                setConfirmDeleteOpen(false);
                void onDeletePackage(draft);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 cursor-pointer disabled:opacity-50"
            >
              {busyAction === `delete-${draft.id}` ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              <span>Confirm Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* Warnings Bar */}
      {(totalUnitTestMarks !== 30 || unapprovedLbaCount > 0 || (draft.unreadablePages?.length ?? 0) > 0) && (
        <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            {totalUnitTestMarks !== 30 && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-red-700">
                <AlertTriangle className="w-3.5 h-3.5" />
                Unit Test marks currently sum to {totalUnitTestMarks} (must be exactly 30 before publishing).
              </span>
            )}
            {unapprovedLbaCount > 0 && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                {unapprovedLbaCount} LBA item(s) marked AI-Proposed or Needs Teacher Review.
              </span>
            )}
            {(draft.unreadablePages?.length ?? 0) > 0 && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                Low-text pages flagged for review: {draft.unreadablePages?.join(', ')}
              </span>
            )}
          </div>
          {unapprovedLbaCount > 0 && (
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => void handleApproveAllLba()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer disabled:opacity-50 shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Approve All {unapprovedLbaCount} Pending LBA Item(s)</span>
            </button>
          )}
        </div>
      )}

      {/* Review Sub-Tabs */}
      <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-1 overflow-x-auto">
        {tabs
          .filter((t) => t.show)
          .map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' ? ` (${tab.count})` : ''}
            </button>
          ))}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* TAB: SCENES & 5Q CHECKS */}
        {activeTab === 'scenes' && (() => {
          const missingImageCount = draft.scenes.filter((sc) => !sc.image?.publicUrl).length;
          return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-[#0B1F3A]">
                  Scene Visuals: {draft.scenes.length - missingImageCount} / {draft.scenes.length} ready
                </span>
                {' · '}
                Use extracted textbook images, capture the real PDF page, or create AI storybook illustrations.
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const nextNum = draft.scenes.length + 1;
                    const page = draft.sourcePages[0] || 1;
                    const stamp = Date.now();
                    mutateDraft((prev) => ({
                      ...prev,
                      scenes: [
                        ...prev.scenes,
                        {
                          id: `scene-custom-${stamp}`,
                          sceneNumber: nextNum,
                          title: `Custom Scene ${nextNum}`,
                          titleKn: '',
                          sceneKind: 'concept',
                          sourcePage: page,
                          introduction: 'Teacher-added learning scene.',
                          originalSourceText: '',
                          stepByStepExplanation: [],
                          simpleExplanation: '',
                          kannadaSupport: '',
                          teacherAddedNote: '',
                          examplesFromTextbook: [],
                          keyTerms: [],
                          interactiveActivity: {
                            title: 'Quick Classroom Check',
                            instructions: 'Read aloud and discuss with the teacher.',
                            activityKind: 'read_aloud',
                            prompts: [],
                            expectedTakeaway: '',
                          },
                          questions: [
                            {
                              id: `q-custom-${stamp}-1`,
                              format: 'multiple_choice',
                              prompt: 'Enter your check question here',
                              instructions: 'Choose the correct answer.',
                              sourcePage: page,
                              options: ['Option A', 'Option B'],
                              correctAnswer: 'Option A',
                              explanation: '',
                              conceptTag: 'teacher_added',
                            },
                          ],
                        },
                      ],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Scene</span>
                </button>
                {onGenerateAllMissingIllustrations && missingImageCount > 0 && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => void onGenerateAllMissingIllustrations()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {busyAction === 'illustrate-all' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {busyAction === 'illustrate-all'
                        ? 'Creating Pictures...'
                        : `Generate AI Pictures for ${missingImageCount} Missing Scene(s)`}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {draft.scenes.map((scene, sIdx) => (
              <div
                key={scene.id}
                className="border border-slate-200 rounded-xl p-5 space-y-4 bg-slate-50/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Layers className="w-4 h-4 text-blue-600" />
                    <span className="font-semibold text-[#0B1F3A]">
                      Scene {scene.sceneNumber} · {scene.sceneKind.replace('_', ' ')}
                    </span>
                    <span>·</span>
                    <span>Source PDF Page {scene.sourcePage}</span>
                    <span>·</span>
                    <span>{scene.questions.length} Question Formats</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {scene.needsTeacherReview && (
                      <span className="text-xs font-semibold text-amber-800">
                        Needs Review: {scene.reviewReason || 'Verify extracted text'}
                      </span>
                    )}
                    {draft.scenes.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            scenes: prev.scenes
                              .filter((_, i) => i !== sIdx)
                              .map((sc, i) => ({ ...sc, sceneNumber: i + 1 })),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove Scene</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Scene Title (English)
                    </label>
                    <input
                      type="text"
                      value={scene.title}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx ? { ...sc, title: e.target.value } : sc
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Scene Title (Kannada)
                    </label>
                    <input
                      type="text"
                      value={scene.titleKn || ''}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx ? { ...sc, titleKn: e.target.value } : sc
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3A] mb-1">
                    ORIGINAL TEXTBOOK CONTENT (Preserved Source Text · Page {scene.sourcePage})
                  </label>
                  <textarea
                    rows={3}
                    value={scene.originalSourceText}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        scenes: prev.scenes.map((sc, i) =>
                          i === sIdx ? { ...sc, originalSourceText: e.target.value } : sc
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-blue-800 mb-1">
                      AI-GENERATED EXPLANATION (Simple Class-Level)
                    </label>
                    <textarea
                      rows={3}
                      value={scene.simpleExplanation}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx ? { ...sc, simpleExplanation: e.target.value } : sc
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-emerald-800 mb-1">
                      Kannada Meaning / Support Explanation
                    </label>
                    <textarea
                      rows={3}
                      value={scene.kannadaSupport || ''}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx ? { ...sc, kannadaSupport: e.target.value } : sc
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      TEACHER-ADDED CONTENT (Optional Classroom Tip)
                    </label>
                    <input
                      type="text"
                      placeholder="Add optional teacher explanation or classroom tip..."
                      value={scene.teacherAddedNote || ''}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx ? { ...sc, teacherAddedNote: e.target.value } : sc
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      <span className="inline-flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                        Linked Original Textbook Image
                      </span>
                    </label>
                    <select
                      value={scene.image?.imageId || ''}
                      onChange={(e) => {
                        const chosen = availableImages.find((img) => img.id === e.target.value);
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx
                              ? {
                                  ...sc,
                                  image: chosen
                                    ? {
                                        imageId: chosen.id,
                                        sourceDocumentId: chosen.documentId,
                                        pdfPageNumber: chosen.pageNumber,
                                        storagePath: chosen.storagePath,
                                        caption: chosen.caption || `Page ${chosen.pageNumber} original illustration`,
                                        label: 'ORIGINAL_TEXTBOOK_IMAGE',
                                      }
                                    : undefined,
                                }
                              : sc
                          ),
                        }));
                      }}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="">No image attached</option>
                      {availableImages.map((img) => (
                        <option key={img.id} value={img.id}>
                          Page {img.pageNumber} · Image #{img.imageIndex} ({img.width}x{img.height})
                        </option>
                      ))}
                    </select>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {onGenerateSceneIllustration && (
                        <button
                          type="button"
                          disabled={Boolean(busyAction)}
                          onClick={() => void onGenerateSceneIllustration(sIdx)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 cursor-pointer disabled:opacity-50"
                        >
                          {busyAction === `illustrate-${sIdx}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {busyAction === `illustrate-${sIdx}`
                              ? 'Generating...'
                              : scene.image?.publicUrl
                                ? 'Regenerate AI Picture'
                                : 'Generate AI Picture'}
                          </span>
                        </button>
                      )}
                      {onCapturePdfPageForScene && draft.sourceDocumentId && (
                        <button
                          type="button"
                          disabled={Boolean(busyAction)}
                          onClick={() => void onCapturePdfPageForScene(sIdx)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                        >
                          {busyAction === `snapshot-${sIdx}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Camera className="w-3.5 h-3.5 text-slate-600" />
                          )}
                          <span>
                            {busyAction === `snapshot-${sIdx}`
                              ? 'Capturing...'
                              : `Use PDF Page ${scene.sourcePage}`}
                          </span>
                        </button>
                      )}
                    </div>
                    {scene.image?.publicUrl && (
                      <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 flex items-center gap-3">
                        <SafeImage
                          src={scene.image.publicUrl}
                          alt={scene.image.caption || scene.title}
                          className="h-16 w-24 rounded object-contain bg-slate-50 shrink-0"
                        />
                        <div className="text-xs text-slate-600 min-w-0">
                          <p className="font-semibold text-[#0B1F3A] truncate">
                            {scene.image.caption || `Page ${scene.image.pdfPageNumber} Textbook Visual`}
                          </p>
                          <p className="text-emerald-700 font-medium">
                            {scene.image.label === 'ORIGINAL_TEXTBOOK_IMAGE'
                              ? 'Textbook Page Visual · Ready for Student Hub'
                              : 'AI Storybook Illustration · Ready for Student Hub'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Scene Questions (Editable + Add/Remove) */}
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#0B1F3A]">
                      Scene {scene.sceneNumber} Check Questions ({scene.questions.length} formats)
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((sc, i) =>
                            i === sIdx
                              ? {
                                  ...sc,
                                  questions: [
                                    ...sc.questions,
                                    {
                                      id: `q-custom-${Date.now()}`,
                                      format: 'short_answer',
                                      prompt: 'New check question',
                                      instructions: 'Write or select the answer.',
                                      sourcePage: sc.sourcePage,
                                      correctAnswer: '',
                                      explanation: '',
                                      conceptTag: 'teacher_added',
                                    },
                                  ],
                                }
                              : sc
                          ),
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Question</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {scene.questions.map((q, qIdx) => (
                      <div key={q.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-semibold text-blue-700">
                            Q{qIdx + 1} · {q.format.replace(/_/g, ' ')}
                          </span>
                          <div className="flex items-center gap-2">
                            <span>Page {q.sourcePage}</span>
                            <button
                              type="button"
                              aria-label="Remove question"
                              onClick={() =>
                                mutateDraft((prev) => ({
                                  ...prev,
                                  scenes: prev.scenes.map((sc, i) =>
                                    i === sIdx
                                      ? { ...sc, questions: sc.questions.filter((_, qi) => qi !== qIdx) }
                                      : sc
                                  ),
                                }))
                              }
                              className="text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={q.prompt}
                          onChange={(e) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              scenes: prev.scenes.map((sc, i) =>
                                i === sIdx
                                  ? {
                                      ...sc,
                                      questions: sc.questions.map((item, qi) =>
                                        qi === qIdx ? { ...item, prompt: e.target.value } : item
                                      ),
                                    }
                                  : sc
                              ),
                            }))
                          }
                          className="w-full px-2.5 py-1 text-xs font-medium text-slate-900 border border-slate-200 rounded-md"
                        />
                        <input
                          type="text"
                          placeholder="Correct answer"
                          value={q.correctAnswer}
                          onChange={(e) =>
                            mutateDraft((prev) => ({
                              ...prev,
                              scenes: prev.scenes.map((sc, i) =>
                                i === sIdx
                                  ? {
                                      ...sc,
                                      questions: sc.questions.map((item, qi) =>
                                        qi === qIdx ? { ...item, correctAnswer: e.target.value } : item
                                      ),
                                    }
                                  : sc
                              ),
                            }))
                          }
                          className="w-full px-2.5 py-1 text-xs text-emerald-800 border border-emerald-200 bg-emerald-50/40 rounded-md"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          );
        })()}

        {/* TAB: VOCABULARY / KEY CONCEPTS */}
        {activeTab === 'vocabulary' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Edit or add new vocabulary words and Kannada meanings for students.
              </p>
              <button
                type="button"
                onClick={() => {
                  const page = draft.sourcePages[0] || 1;
                  mutateDraft((prev) => ({
                    ...prev,
                    vocabulary: [
                      ...prev.vocabulary,
                      {
                        id: `vocab-custom-${Date.now()}`,
                        word: '',
                        meaning: '',
                        simpleExplanation: '',
                        kannadaMeaning: '',
                        sourcePage: page,
                        practiceQuestion: {
                          prompt: 'Choose the right meaning.',
                          options: ['Option A', 'Option B'],
                          correctAnswer: 'Option A',
                          explanation: '',
                        },
                      },
                    ],
                  }));
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Word / Term</span>
              </button>
            </div>
            {draft.vocabulary.length === 0 ? (
              <p className="text-sm text-slate-500">No vocabulary or key concept items yet. Click &quot;Add Word / Term&quot; above.</p>
            ) : (
              draft.vocabulary.map((item, idx) => (
                <div key={item.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Word #{idx + 1} · Page {item.sourcePage}</span>
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((prev) => ({
                          ...prev,
                          vocabulary: prev.vocabulary.filter((_, i) => i !== idx),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Word / Key Term
                      </label>
                      <input
                        type="text"
                        value={item.word}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            vocabulary: prev.vocabulary.map((v, i) =>
                              i === idx ? { ...v, word: e.target.value } : v
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Meaning</label>
                      <input
                        type="text"
                        value={item.meaning}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            vocabulary: prev.vocabulary.map((v, i) =>
                              i === idx ? { ...v, meaning: e.target.value } : v
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Kannada Meaning</label>
                      <input
                        type="text"
                        value={item.kannadaMeaning || ''}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            vocabulary: prev.vocabulary.map((v, i) =>
                              i === idx ? { ...v, kannadaMeaning: e.target.value } : v
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: GRAMMAR (LANGUAGE SUBJECTS ONLY) */}
        {activeTab === 'grammar' && isLanguage && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Add or update contextual grammar topics supported by this lesson.
              </p>
              <button
                type="button"
                onClick={() => {
                  const page = draft.sourcePages[0] || 1;
                  mutateDraft((prev) => ({
                    ...prev,
                    grammarTopics: [
                      ...prev.grammarTopics,
                      {
                        id: `gram-custom-${Date.now()}`,
                        topicName: 'New Grammar Topic',
                        simpleExplanation: '',
                        kannadaSupport: '',
                        sourceExamples: [],
                        sourcePage: page,
                        practiceQuestions: [],
                      },
                    ],
                  }));
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Grammar Topic</span>
              </button>
            </div>
            {draft.grammarTopics.length === 0 ? (
              <p className="text-sm text-slate-600">
                No grammar topics added yet. Click &quot;Add Grammar Topic&quot; to add one.
              </p>
            ) : (
              draft.grammarTopics.map((g, idx) => (
                <div key={g.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <input
                      type="text"
                      value={g.topicName}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          grammarTopics: prev.grammarTopics.map((item, i) =>
                            i === idx ? { ...item, topicName: e.target.value } : item
                          ),
                        }))
                      }
                      className="text-sm font-bold text-[#0B1F3A] border border-slate-200 rounded-lg px-2.5 py-1 min-w-[200px]"
                    />
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Source Page {g.sourcePage}</span>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            grammarTopics: prev.grammarTopics.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <textarea
                      rows={2}
                      value={g.simpleExplanation}
                      placeholder="Simple explanation..."
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          grammarTopics: prev.grammarTopics.map((item, i) =>
                            i === idx ? { ...item, simpleExplanation: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={g.kannadaSupport || ''}
                      placeholder="Kannada support..."
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          grammarTopics: prev.grammarTopics.map((item, i) =>
                            i === idx ? { ...item, kannadaSupport: e.target.value } : item
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: TEXTBOOK EXERCISES */}
        {activeTab === 'exercises' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600">
                Add custom classroom exercises or edit textbook exercises.
              </p>
              <button
                type="button"
                onClick={() => {
                  const page = draft.sourcePages[0] || 1;
                  const num = String(draft.textbookExercises.length + 1);
                  mutateDraft((prev) => ({
                    ...prev,
                    textbookExercises: [
                      ...prev.textbookExercises,
                      {
                        id: `ex-custom-${Date.now()}`,
                        exerciseNumber: num,
                        sectionTitle: 'Teacher Exercise',
                        originalInstructions: 'Read and answer.',
                        originalQuestion: '',
                        interactionType: 'open_response',
                        correctAnswer: '',
                        sourcePage: page,
                        needsTeacherReview: true,
                        teacherApproved: true,
                      },
                    ],
                  }));
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Exercise</span>
              </button>
            </div>
            {draft.textbookExercises.length === 0 ? (
              <p className="text-sm text-slate-500">No textbook exercises yet. Click &quot;Add Exercise&quot; above.</p>
            ) : (
              draft.textbookExercises.map((ex, idx) => (
                <div key={ex.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-[#0B1F3A]">
                      Exercise {ex.exerciseNumber} · {ex.sectionTitle} ({ex.interactionType.replace(/_/g, ' ')})
                    </span>
                    <div className="flex items-center gap-3">
                      <span>
                        Page {ex.sourcePage} · {ex.needsTeacherReview ? 'Manual / Teacher Review' : 'Auto-Checked'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            textbookExercises: prev.textbookExercises.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Enter exercise question..."
                    value={ex.originalQuestion}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        textbookExercises: prev.textbookExercises.map((item, i) =>
                          i === idx ? { ...item, originalQuestion: e.target.value } : item
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm text-slate-800 border border-slate-200 rounded-lg"
                  />
                  {ex.imageUrl && ex.imageUrl.startsWith('/api/') && (
                    <SafeImage
                      src={ex.imageUrl}
                      alt={ex.sectionTitle}
                      className="max-h-36 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <input
                      type="text"
                      placeholder="Verified answer (optional for open response)"
                      value={ex.correctAnswer || ''}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          textbookExercises: prev.textbookExercises.map((item, i) =>
                            i === idx ? { ...item, correctAnswer: e.target.value } : item
                          ),
                        }))
                      }
                      className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ex.needsTeacherReview}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            textbookExercises: prev.textbookExercises.map((item, i) =>
                              i === idx ? { ...item, needsTeacherReview: e.target.checked } : item
                            ),
                          }))
                        }
                      />
                      <span>Requires Teacher Review</span>
                    </label>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: INTERACTIVE GAMES */}
        {activeTab === 'games' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-600">
                Playable interactive games generated from this lesson&apos;s verified content.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const page = draft.sourcePages[0] || 1;
                    mutateDraft((prev) => ({
                      ...prev,
                      interactiveGames: [
                        ...prev.interactiveGames,
                        {
                          id: `game-custom-${Date.now()}`,
                          title: 'Teacher Quick Quiz Game',
                          gameType: 'quiz_challenge',
                          category: 'Teacher Added',
                          instructions: 'Pick the correct answer for each question.',
                          sourcePages: [page],
                          quizQuestions: [
                            {
                              prompt: 'Enter your question here',
                              options: ['Option A', 'Option B'],
                              correctAnswer: 'Option A',
                              explanation: '',
                            },
                          ],
                        },
                      ],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Custom Game</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => void onRegenerateGames()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer disabled:opacity-50"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>{busyAction === 'games' ? 'Generating Games...' : 'Regenerate Games'}</span>
                </button>
              </div>
            </div>
            {draft.interactiveGames.length === 0 ? (
              <p className="text-sm text-slate-500">No games yet. Click Add Custom Game or Regenerate Games above.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.interactiveGames.map((game, idx) => (
                  <div key={game.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">
                        {game.sectionLabel ? `${game.sectionLabel} · ` : ''}
                        {game.gameType.replace(/_/g, ' ')}
                      </span>
                      <div className="flex items-center gap-2">
                        <span>Pages: {game.sourcePages.join(', ')}</span>
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((prev) => ({
                              ...prev,
                              interactiveGames: prev.interactiveGames.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-red-600 hover:text-red-800 cursor-pointer"
                          aria-label="Remove game"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    {game.imageUrl && game.imageUrl.startsWith('/api/') && (
                      <SafeImage
                        src={game.imageUrl}
                        alt={game.title}
                        className="h-24 w-full rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                      />
                    )}
                    <input
                      type="text"
                      value={game.title}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          interactiveGames: prev.interactiveGames.map((g, i) =>
                            i === idx ? { ...g, title: e.target.value } : g
                          ),
                        }))
                      }
                      className="w-full px-3 py-1.5 text-sm font-semibold border border-slate-200 rounded-lg"
                    />
                    <textarea
                      rows={2}
                      value={game.instructions}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          interactiveGames: prev.interactiveGames.map((g, i) =>
                            i === idx ? { ...g, instructions: e.target.value } : g
                          ),
                        }))
                      }
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: LBA PRACTICE & 5-LEVEL ANSWER VERIFICATION */}
        {activeTab === 'lba' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Strict LBA Rule active: difficulty levels, printed marks, and LO/competency codes are excluded. Approve AI-Proposed answers before publishing.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const page = draft.sourcePages[0] || 1;
                    const qNum = String(draft.lbaItems.length + 1);
                    mutateDraft((prev) => ({
                      ...prev,
                      lbaItems: [
                        ...prev.lbaItems,
                        {
                          id: `lba-custom-${Date.now()}`,
                          sourceLbaDocumentId: prev.sourceLbaDocumentId || 'teacher-custom',
                          sourcePage: page,
                          sectionTitle: 'Teacher Added',
                          originalQuestionNumber: qNum,
                          originalQuestionText: '',
                          interactionType: 'writing',
                          verificationLevel: 'LEVEL_1_SOURCE_KEY',
                          verifiedAnswer: '',
                          explanation: '',
                          needsTeacherReview: false,
                          teacherApproved: true,
                        },
                      ],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add LBA Question</span>
                </button>
                {unapprovedLbaCount > 0 && (
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={() => void handleApproveAllLba()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Approve All Pending ({unapprovedLbaCount})</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => void onRegenerateLba()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer disabled:opacity-50"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{busyAction === 'lba' ? 'Analysing LBA...' : 'Extract / Refresh LBA'}</span>
                </button>
              </div>
            </div>

            {draft.lbaItems.length === 0 ? (
              <p className="text-sm text-slate-500">
                No LBA questions linked yet. Click &quot;Add LBA Question&quot; or select an LBA document and click Extract / Refresh LBA.
              </p>
            ) : (
              draft.lbaItems.map((item, idx) => (
                <div key={item.id} className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#0B1F3A]">
                      {item.sectionTitle ? `${item.sectionTitle} · ` : ''}
                      LBA Q.{item.originalQuestionNumber} · {item.interactionType.replace(/_/g, ' ')} · Page {item.sourcePage}
                    </span>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-semibold ${
                          item.teacherApproved ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {item.verificationLevel.replace(/_/g, ' ')} {item.teacherApproved ? '· Approved' : '· Pending Approval'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            lbaItems: prev.lbaItems.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  {item.imageUrl && item.imageUrl.startsWith('/api/') && (
                    <SafeImage
                      src={item.imageUrl}
                      alt={`LBA Q.${item.originalQuestionNumber}`}
                      className="max-h-36 rounded-lg border border-slate-200 bg-slate-50 object-contain p-1"
                    />
                  )}

                  <input
                    type="text"
                    placeholder="Enter LBA question..."
                    value={item.originalQuestionText}
                    onChange={(e) =>
                      mutateDraft((prev) => ({
                        ...prev,
                        lbaItems: prev.lbaItems.map((q, i) =>
                          i === idx ? { ...q, originalQuestionText: e.target.value } : q
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm font-medium text-slate-900 border border-slate-200 rounded-lg"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Verified / Acceptable Answer
                      </label>
                      <input
                        type="text"
                        value={item.verifiedAnswer || ''}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            lbaItems: prev.lbaItems.map((q, i) =>
                              i === idx ? { ...q, verifiedAnswer: e.target.value } : q
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Explanation
                      </label>
                      <input
                        type="text"
                        value={item.explanation}
                        onChange={(e) =>
                          mutateDraft((prev) => ({
                            ...prev,
                            lbaItems: prev.lbaItems.map((q, i) =>
                              i === idx ? { ...q, explanation: e.target.value } : q
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.teacherApproved}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          lbaItems: prev.lbaItems.map((q, i) =>
                            i === idx
                              ? {
                                  ...q,
                                  teacherApproved: e.target.checked,
                                  needsTeacherReview: e.target.checked ? false : q.needsTeacherReview,
                                }
                              : q
                          ),
                        }))
                      }
                    />
                    <span>Teacher Verified &amp; Approved for LBA Practice</span>
                  </label>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB: 30-MARK UNIT TEST */}
        {activeTab === 'unit_test' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-700 tabular-nums">
                Total Marks:{' '}
                <strong className={totalUnitTestMarks === 30 ? 'text-emerald-700' : 'text-red-700'}>
                  {totalUnitTestMarks} / 30
                </strong>
                {' · '}
                {draft.unitTest.questions.length} Questions
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const page = draft.sourcePages[0] || 1;
                    const qNum = draft.unitTest.questions.length + 1;
                    const diff = 30 - totalUnitTestMarks;
                    const defaultMarks = diff > 0 ? Math.min(5, diff) : 1;
                    mutateDraft((prev) => ({
                      ...prev,
                      unitTest: {
                        ...prev.unitTest,
                        questions: [
                          ...prev.unitTest.questions,
                          {
                            id: `ut-custom-${Date.now()}`,
                            sectionTitle: 'Teacher Section',
                            questionNumber: qNum,
                            marks: defaultMarks,
                            questionType: 'short_answer',
                            prompt: '',
                            isSubjective: true,
                            sourcePage: page,
                          },
                        ],
                      },
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Test Question</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={() => void onRegenerateUnitTest()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold hover:bg-blue-100 cursor-pointer disabled:opacity-50"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>{busyAction === 'unit_test' ? 'Generating 30-Mark Test...' : 'Regenerate 30-Mark Test'}</span>
                </button>
              </div>
            </div>

            {draft.unitTest.questions.map((q, idx) => (
              <div key={q.id} className="border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0B1F3A]">
                    Q{q.questionNumber} · {q.sectionTitle} · {q.questionType.replace(/_/g, ' ')}
                  </span>
                  <div className="flex items-center gap-2">
                    <span>{q.isSubjective ? 'Subjective (Teacher Graded)' : 'Objective (Auto-Scored)'}</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={q.marks}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                        mutateDraft((prev) => ({
                          ...prev,
                          unitTest: {
                            ...prev.unitTest,
                            questions: prev.unitTest.questions.map((item, i) =>
                              i === idx ? { ...item, marks: val } : item
                            ),
                          },
                        }));
                      }}
                      className="w-16 px-2 py-1 text-xs font-mono border border-slate-200 rounded-md text-right"
                    />
                    <span>marks</span>
                    {draft.unitTest.questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((prev) => ({
                            ...prev,
                            unitTest: {
                              ...prev.unitTest,
                              questions: prev.unitTest.questions
                                .filter((_, i) => i !== idx)
                                .map((item, i) => ({ ...item, questionNumber: i + 1 })),
                            },
                          }))
                        }
                        className="text-red-600 hover:text-red-800 cursor-pointer ml-1"
                        aria-label="Remove test question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Enter question..."
                  value={q.prompt}
                  onChange={(e) =>
                    mutateDraft((prev) => ({
                      ...prev,
                      unitTest: {
                        ...prev.unitTest,
                        questions: prev.unitTest.questions.map((item, i) =>
                          i === idx ? { ...item, prompt: e.target.value } : item
                        ),
                      },
                    }))
                  }
                  className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB: PEDAGOGY & STAGE RULES */}
        {activeTab === 'pedagogy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                Subject Pedagogy Approach
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pedagogy Mode
                </label>
                <select
                  value={draft.pedagogyProfile.pedagogyType}
                  onChange={(e) => {
                    const nextType = e.target.value as SubjectPedagogyType;
                    mutateDraft((prev) => ({
                      ...prev,
                      pedagogyProfile: {
                        ...prev.pedagogyProfile,
                        pedagogyType: nextType,
                        includeGrammarSection: nextType === 'language',
                        teacherOverridden: true,
                      },
                      grammarTopics: nextType === 'language' ? prev.grammarTopics : [],
                    }));
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option value="language">Language (Reading, Stanzas, Vocabulary, Contextual Grammar)</option>
                  <option value="mathematics">Mathematics (Concepts, Worked Examples, Numerical Puzzles)</option>
                  <option value="science_evs">Science / EVS (Observation, Diagrams, Processes, Classification)</option>
                  <option value="social_science">Social Science (Maps, Timelines, Cause &amp; Effect)</option>
                  <option value="other">Other Subject (Source-Adaptive)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-blue-600" />
                    Bilingual Support Language
                  </span>
                </label>
                <select
                  value={draft.pedagogyProfile.supportLanguage}
                  onChange={(e) =>
                    mutateDraft((prev) => ({
                      ...prev,
                      pedagogyProfile: {
                        ...prev.pedagogyProfile,
                        supportLanguage: e.target.value as 'kn' | 'en' | 'none',
                        teacherOverridden: true,
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                >
                  <option value="kn">Kannada Support</option>
                  <option value="en">English Support</option>
                  <option value="none">Source Language Only</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#0B1F3A] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" />
                Sequential Workflow &amp; Mastery Rule
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scene Mastery Threshold (%) — Default 80%
                </label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={draft.stageConfig.masteryThresholdPercent}
                  onChange={(e) =>
                    mutateDraft((prev) => ({
                      ...prev,
                      stageConfig: {
                        ...prev.stageConfig,
                        masteryThresholdPercent: Math.max(50, Math.min(100, Number(e.target.value) || 80)),
                      },
                    }))
                  }
                  className="w-32 px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                {(
                  [
                    ['vocabularyRequired', 'Vocabulary / Key Concepts Compulsory'],
                    ['grammarRequired', 'Grammar Section Compulsory (Language only)'],
                    ['exercisesRequired', 'Textbook Exercises Compulsory'],
                    ['gamesRequired', 'Interactive Games Compulsory'],
                    ['lbaRequired', 'Complete LBA Practice Compulsory before Unit Test'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.stageConfig[key]}
                      onChange={(e) =>
                        mutateDraft((prev) => ({
                          ...prev,
                          stageConfig: {
                            ...prev.stageConfig,
                            [key]: e.target.checked,
                          },
                        }))
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: TEACHER CORRECTION LOG */}
        {activeTab === 'history' && (
          <div className="space-y-2.5">
            {(!draft.teacherCorrections || draft.teacherCorrections.length === 0) ? (
              <p className="text-sm text-slate-500">No teacher edits recorded yet.</p>
            ) : (
              draft.teacherCorrections
                .slice()
                .reverse()
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-4 border border-slate-200 rounded-lg px-4 py-3 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <History className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[#0B1F3A]">{entry.summary}</p>
                        <p className="text-slate-500">
                          {entry.actorName} · Section: {entry.section}
                        </p>
                      </div>
                    </div>
                    <span className="text-slate-400 tabular-nums shrink-0">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
