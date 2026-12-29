import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  COMMON_CLASSROOM_ENGLISH_BANK,
  RESPONSE_HANDLING_GUIDE,
  type SceneTeacherGuide,
} from '../../../data/twoLittleHandsTeacherAssistantData';
import { speakEnglishText } from './TlhAudioControls';

function SpeakBtn({ text, label = 'Play' }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => speakEnglishText(text, 0.88)}
      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#B9D5F7] bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D] hover:bg-[#DCEBFF] cursor-pointer"
      title="Listen to pronunciation"
    >
      <Volume2 className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}

interface GuideTabProps {
  guide: SceneTeacherGuide;
  sceneTitle: string;
}

export function TlhTeachingGuideTab({ guide, sceneTitle }: GuideTabProps) {
  const [checkedReflection, setCheckedReflection] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      {/* 1. Scene Intro & Before You Teach */}
      <section className="sh-card space-y-3 border-2 border-[#D9E6F5] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Teaching Guide · Scene {guide.sceneNumber}
            </p>
            <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
              {sceneTitle}
            </h4>
          </div>
          <span className="rounded-lg bg-[#FFF3CD] px-2.5 py-1 text-[11px] font-extrabold text-[#8A5A00]">
            Teacher Only
          </span>
        </div>

        <p className="student-kn rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-sm font-bold leading-relaxed text-[#78350F]">
          <strong>Scene ಪರಿಚಯ (ಕನ್ನಡ):</strong> {guide.sceneIntroKn}
        </p>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3.5 space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
              1. Before You Teach — Preparation
            </p>
            <ul className="space-y-1 text-xs font-bold text-[#1D2B45]">
              {guide.beforeYouTeach.preparationKn.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3.5 space-y-1.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
              2. Teaching Materials Needed
            </p>
            <div className="flex flex-wrap gap-1.5">
              {guide.beforeYouTeach.materialsNeeded.map((m) => (
                <span
                  key={m}
                  className="rounded-lg border border-[#B9D5F7] bg-white px-2.5 py-1 text-xs font-bold text-[#0B3C7D]"
                >
                  {m}
                </span>
              ))}
            </div>
            <p className="pt-1 text-[11px] font-bold text-[#5B6B85]">
              <strong>First Images:</strong> {guide.beforeYouTeach.firstImages}
            </p>
            <p className="text-[11px] font-bold text-[#5B6B85]">
              <strong>First Audio:</strong> {guide.beforeYouTeach.firstAudio}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#1B5FB0]">
              3. How to Start the Lesson
            </p>
            <p className="student-kn mt-1 text-xs font-bold leading-relaxed text-[#1D2B45]">
              {guide.howToStartKn}
            </p>
          </div>
          <div className="rounded-xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#047857]">
              4. How to Demonstrate
            </p>
            <p className="student-kn mt-1 text-xs font-bold leading-relaxed text-[#1D2B45]">
              {guide.howToDemonstrateKn}
            </p>
          </div>
          <div className="rounded-xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#7C3AED]">
              5. How to Interact with Children
            </p>
            <p className="student-kn mt-1 text-xs font-bold leading-relaxed text-[#1D2B45]">
              {guide.howToInteractKn}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {guide.interactionTechniques.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-extrabold text-[#6B21A8]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-[#D9E6F5] bg-white p-3">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#0B3C7D]">
              6. Expected Student Responses
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {guide.expectedResponsesEn.map((r) => (
                <span
                  key={r}
                  className="rounded-lg bg-[#E3F6E7] px-2.5 py-1 text-xs font-extrabold text-[#14532D]"
                >
                  &ldquo;{r}&rdquo;
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Page-wise Textbook Teacher Instruction (Clearly Separated!) */}
      <section className="sh-card space-y-3 border-2 border-[#7BD389] bg-[#F0FDF4] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="sh-display text-base font-extrabold text-[#14532D]">
            Textbook Teacher Instructions
          </h4>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#166534] border border-[#BBF7D0]">
            {guide.textbookTeacherInstructions.hasOfficialNote
              ? 'Includes Official PDF Note'
              : 'Based on Textbook Activity'}
          </span>
        </div>

        {guide.textbookTeacherInstructions.hasOfficialNote &&
          guide.textbookTeacherInstructions.officialNoteText && (
            <div className="rounded-xl border border-[#BBF7D0] bg-white p-3">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#166534]">
                Textbook Teacher Instruction (Original Note)
              </p>
              <p className="mt-1 text-xs font-extrabold text-[#14532D]">
                {guide.textbookTeacherInstructions.officialNoteText}
              </p>
            </div>
          )}

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-[#BBF7D0] bg-white p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#047857]">
              How to Implement (ಕನ್ನಡ)
            </p>
            <p className="student-kn mt-1 text-xs font-bold leading-relaxed text-[#1D2B45]">
              {guide.textbookTeacherInstructions.howToImplementKn}
            </p>
          </div>
          <div className="rounded-xl border border-[#BBF7D0] bg-white p-3 space-y-1.5">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Teacher English Script
            </p>
            {guide.textbookTeacherInstructions.teacherEnglishScript.map((line) => (
              <div key={line} className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0B3C7D]">&ldquo;{line}&rdquo;</p>
                <SpeakBtn text={line} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. If Children Do Not Respond & Conclude */}
      <section className="grid gap-3 md:grid-cols-2">
        <div className="sh-card space-y-2 border border-amber-200 bg-[#FFF8E1] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#92400E]">
            If Children Do Not Respond
          </p>
          <div className="space-y-1.5">
            {guide.ifNoResponse.teacherSaysEn.map((line) => (
              <div key={line} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5">
                <span className="text-xs font-extrabold text-[#0B3C7D]">&ldquo;{line}&rdquo;</span>
                <SpeakBtn text={line} />
              </div>
            ))}
          </div>
          <p className="student-kn text-xs font-bold text-[#78350F]">
            {guide.ifNoResponse.teacherTipKn}
          </p>
        </div>

        <div className="sh-card space-y-2 border border-[#D9E6F5] bg-[#F4F9FF] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wide text-[#0B3C7D]">
            How to Conclude the Scene
          </p>
          <p className="student-kn text-xs font-bold leading-relaxed text-[#1D2B45]">
            {guide.howToConcludeKn}
          </p>
          <div className="pt-2">
            <p className="mb-1.5 inline-flex items-center gap-1 text-[11px] font-extrabold text-[#166534]">
              <ClipboardCheck className="h-3.5 w-3.5" />
              Teacher Reflection Check
            </p>
            <div className="space-y-1">
              {guide.teacherReflectionChecklistKn.map((item, i) => (
                <label
                  key={item}
                  className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-[#1D2B45]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedReflection[i])}
                    onChange={() =>
                      setCheckedReflection((p) => ({ ...p, [i]: !p[i] }))
                    }
                    className="h-3.5 w-3.5 accent-[#047857]"
                  />
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TlhTeacherEnglishTab({ guide }: { guide: SceneTeacherGuide }) {
  const [bankCat, setBankCat] = useState<'starting' | 'instructions' | 'questions' | 'encouraging'>('starting');
  const activeCat =
    COMMON_CLASSROOM_ENGLISH_BANK.find((c) => c.id === bankCat) || COMMON_CLASSROOM_ENGLISH_BANK[0];

  return (
    <div className="space-y-4">
      {/* Scene-specific English Sentences */}
      <section className="sh-card space-y-3 border-2 border-[#B9D5F7] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
              Teacher&apos;s English Speaking Assistant
            </p>
            <h4 className="sh-display text-lg font-extrabold text-[#0B3C7D]">
              What to Say in Scene {guide.sceneNumber}
            </h4>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-extrabold text-[#0B3C7D]">
            <MessageSquare className="h-3.5 w-3.5" />
            Tap Play to practice
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {guide.whatToSayEn.map((p) => (
            <div
              key={p.en}
              className="flex items-start justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-[#F8FBFF] p-3"
            >
              <div className="min-w-0">
                <span className="rounded bg-[#FFC93C]/50 px-1.5 py-0.5 text-[10px] font-extrabold text-[#0B3C7D]">
                  {p.whenToUse}
                </span>
                <p className="mt-1 text-sm font-extrabold text-[#0B3C7D]">
                  &ldquo;{p.en}&rdquo;
                </p>
                <p className="student-kn text-xs font-semibold text-[#5B6B85]">{p.kn}</p>
              </div>
              <div className="flex flex-col gap-1">
                <SpeakBtn text={p.en} />
                <button
                  type="button"
                  onClick={() => speakEnglishText(p.en, 0.68)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-1 text-[10px] font-extrabold text-[#065F46] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Slow
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Scene Classroom Conversation Script */}
      <section className="sh-card space-y-3 p-4 sm:p-5">
        <h4 className="sh-display text-base font-extrabold text-[#0B3C7D]">
          Step-by-Step Classroom Conversation Script
        </h4>
        <div className="space-y-3">
          {guide.conversationScript.map((cs) => (
            <div
              key={cs.stepTitle}
              className="space-y-2.5 rounded-2xl border border-[#D9E6F5] bg-[#F4F9FF] p-4"
            >
              <p className="text-sm font-extrabold text-[#0B3C7D]">{cs.stepTitle}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <p className="rounded-xl bg-[#FFFBEB] px-3 py-2 text-xs font-bold text-[#78350F]">
                  <strong>Teacher Instruction (ಕನ್ನಡ):</strong> {cs.teacherInstructionKn}
                </p>
                <p className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#1D2B45]">
                  <strong>Action:</strong> {cs.teacherActionKn}
                </p>
              </div>
              <div className="space-y-1.5 rounded-xl border border-[#B9D5F7] bg-white p-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B5FB0]">
                  Teacher Says (English)
                </p>
                {cs.teacherSaysEn.map((line) => (
                  <div key={line} className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-[#0B3C7D]">&ldquo;{line}&rdquo;</p>
                    <SpeakBtn text={line} />
                  </div>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                <div className="rounded-xl bg-[#E3F6E7] p-2.5 text-[#14532D]">
                  <p className="text-[10px] font-extrabold uppercase">Expected Response</p>
                  <p className="mt-0.5 font-extrabold">&ldquo;{cs.expectedStudentResponse}&rdquo;</p>
                </div>
                <div className="rounded-xl bg-white p-2.5 text-[#0B3C7D] border border-[#D9E6F5]">
                  <p className="text-[10px] font-extrabold uppercase">Follow-Up</p>
                  <p className="mt-0.5 font-bold">&ldquo;{cs.followUpEn}&rdquo;</p>
                </div>
                <div className="rounded-xl bg-[#FFF8E1] p-2.5 text-[#78350F] border border-[#FDE68A]">
                  <p className="text-[10px] font-extrabold uppercase">If No Response</p>
                  <p className="mt-0.5 font-bold">&ldquo;{cs.ifNoResponseEn}&rdquo;</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Common Classroom English Sentence Bank */}
      <section className="sh-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="sh-display text-base font-extrabold text-[#0B3C7D]">
            Everyday Classroom English Bank
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_CLASSROOM_ENGLISH_BANK.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setBankCat(cat.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
                  bankCat === cat.id
                    ? 'bg-[#0B3C7D] text-white'
                    : 'border border-[#D9E6F5] bg-[#F4F9FF] text-[#0B3C7D]'
                }`}
              >
                {cat.titleEn}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {activeCat.phrases.map((p) => (
            <div
              key={p.en}
              className="flex items-start justify-between gap-2 rounded-xl border border-[#D9E6F5] bg-white p-3"
            >
              <div>
                <p className="text-xs font-extrabold text-[#0B3C7D]">&ldquo;{p.en}&rdquo;</p>
                <p className="student-kn text-xs font-semibold text-[#5B6B85]">{p.kn}</p>
                <p className="mt-0.5 text-[10px] font-bold text-[#94A3B8]">{p.whenToUse}</p>
              </div>
              <SpeakBtn text={p.en} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function TlhTeachingTipsTab({ guide }: { guide: SceneTeacherGuide }) {
  return (
    <div className="space-y-4">
      {/* Response Handling */}
      <section className="sh-card space-y-3 p-4 sm:p-5">
        <h4 className="sh-display text-base font-extrabold text-[#0B3C7D]">
          How to Handle Children&apos;s Responses
        </h4>
        <div className="grid gap-3 md:grid-cols-3">
          {RESPONSE_HANDLING_GUIDE.map((item) => (
            <div
              key={item.id}
              className={`space-y-2 rounded-2xl border p-4 ${item.toneClass}`}
            >
              <div>
                <p className="text-xs font-extrabold">{item.titleEn}</p>
                <p className="student-kn text-xs font-semibold opacity-85">{item.titleKn}</p>
              </div>
              <div className="space-y-1.5">
                {item.sayEn.map((line) => (
                  <div
                    key={line}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5"
                  >
                    <span className="text-xs font-extrabold text-[#0B3C7D]">&ldquo;{line}&rdquo;</span>
                    <SpeakBtn text={line} />
                  </div>
                ))}
              </div>
              <p className="student-kn text-xs font-bold leading-relaxed">{item.guidanceKn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Additional Teaching Tips (Clearly Marked!) */}
      <section className="sh-card space-y-3 border-2 border-[#FDE68A] bg-[#FFFBEB] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#B45309]" />
          <h4 className="sh-display text-base font-extrabold text-[#78350F]">
            Additional Teaching Tips — Scene {guide.sceneNumber}
          </h4>
        </div>
        <ul className="space-y-2">
          {guide.additionalTeachingTipsKn.map((tip) => (
            <li
              key={tip}
              className="student-kn rounded-xl border border-[#FDE68A] bg-white px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[#78350F]"
            >
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
