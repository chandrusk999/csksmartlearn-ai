import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  BookCheck,
  BookMarked,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Gamepad2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { translations, type BilingualText } from '../../i18n/translations';

export type StudioModuleKey =
  | 'documents'
  | 'textbooks'
  | 'lba'
  | 'aiStudio'
  | 'lessons'
  | 'activities'
  | 'assessments'
  | 'published'
  | 'students'
  | 'reports';

interface ModuleMeta {
  title: BilingualText;
  collectionName: string;
  description: string;
  emptyHeading: string;
  emptyBody: string;
  plannedStep: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MODULE_CONFIG: Record<StudioModuleKey, ModuleMeta> = {
  documents: {
    title: translations.sidebar.documents,
    collectionName: 'documents',
    description: 'Centralized repository for uploaded PDF textbooks, LBA sheets, and teacher reference files.',
    emptyHeading: 'No PDF documents uploaded yet',
    emptyBody: 'The Firestore documents collection and Firebase Storage bucket are provisioned and protected for authorised teachers. File upload and indexing workflows will be activated in Step 2.',
    plannedStep: 'Step 2 · PDF Upload & Document Library',
    icon: FileText,
  },
  textbooks: {
    title: translations.sidebar.textbooks,
    collectionName: 'textbooks',
    description: 'Organize class-wise and subject-wise digital textbooks mapped to Classes 1 to 8.',
    emptyHeading: 'No textbooks registered yet',
    emptyBody: 'Once classes and subjects are configured in Academic Management, Step 2 will connect uploaded textbooks to each subject and unit.',
    plannedStep: 'Step 2 · Textbook Ingestion & Chapter Mapping',
    icon: BookOpen,
  },
  lba: {
    title: translations.sidebar.lba,
    collectionName: 'documents (docType: lba)',
    description: 'Manage Lesson-Based Assessment (LBA) documents aligned to primary learning outcomes.',
    emptyHeading: 'No LBA documents added yet',
    emptyBody: 'LBA storage models and teacher-only security rules are ready. LBA parsing and question mapping will be enabled in Step 2.',
    plannedStep: 'Step 2 · LBA Document Processing',
    icon: FileSpreadsheet,
  },
  aiStudio: {
    title: translations.sidebar.aiStudio,
    collectionName: 'documents + units + lessons',
    description: 'Transform uploaded Kannada and English textbooks and LBA PDFs into structured curriculum outlines.',
    emptyHeading: 'AI Document Studio is ready for Step 2 integration',
    emptyBody: 'Teacher-only access controls and scalable Firestore collections are active. AI extraction and lesson drafting pipelines will be implemented in the next milestone.',
    plannedStep: 'Step 2 · AI Document Extraction & Bilingual Drafting',
    icon: Sparkles,
  },
  lessons: {
    title: translations.sidebar.lessons,
    collectionName: 'units & lessons',
    description: 'Author, review, and organize draft units and bilingual lessons before publishing to students.',
    emptyHeading: 'No units or draft lessons created yet',
    emptyBody: 'Draft lessons remain strictly invisible to students until explicitly published. Unit and lesson authoring tools arrive in Step 2.',
    plannedStep: 'Step 2 · Unit & Bilingual Lesson Generator',
    icon: BookMarked,
  },
  activities: {
    title: translations.sidebar.activities,
    collectionName: 'activities',
    description: 'Design interactive classroom activities, games, and hands-on practice tasks for Classes 1 to 8.',
    emptyHeading: 'No learning activities created yet',
    emptyBody: 'The activities collection enforces published-only student reads. Interactive activity templates will be added in upcoming steps.',
    plannedStep: 'Upcoming · Interactive Activity & Game Builder',
    icon: Gamepad2,
  },
  assessments: {
    title: translations.sidebar.assessments,
    collectionName: 'assessments',
    description: 'Create quizzes, LBA checks, and unit assessments with Kannada and English support.',
    emptyHeading: 'No assessments created yet',
    emptyBody: 'Assessment records are secured in Firestore with draft/published separation. Quiz and LBA builders will be added in upcoming steps.',
    plannedStep: 'Upcoming · Assessment & LBA Builder',
    icon: ClipboardCheck,
  },
  published: {
    title: translations.sidebar.published,
    collectionName: 'lessons (status: published)',
    description: 'Review every lesson currently live and accessible inside the Student Learning Hub.',
    emptyHeading: 'No lessons published yet',
    emptyBody: 'Only lessons marked as published appear to students on /learn. Once lessons are authored and published, they will be listed here for management.',
    plannedStep: 'Step 2 · Publishing Workflow & Live Catalog',
    icon: BookCheck,
  },
  students: {
    title: translations.sidebar.students,
    collectionName: 'studentProfiles & studentProgress',
    description: 'Monitor class-wise student enrollments and completed lesson milestones.',
    emptyHeading: 'No student progress records yet',
    emptyBody: 'Student PII isolation and progress tracking schemas are deployed in Firestore rules. Live roster and mastery analytics will populate once lessons are published.',
    plannedStep: 'Upcoming · Student Roster & Progress Tracking',
    icon: Users,
  },
  reports: {
    title: translations.sidebar.reports,
    collectionName: 'studentProgress & assessments',
    description: 'Exportable academic summaries, class participation metrics, and assessment outcomes.',
    emptyHeading: 'No report data available yet',
    emptyBody: 'SMART LEARN AI avoids fabricated analytics. Real reports will generate automatically from live student progress and assessment records.',
    plannedStep: 'Upcoming · School & Class Reporting',
    icon: BarChart3,
  },
};

export function StudioModulePage({ moduleKey }: { moduleKey: StudioModuleKey }) {
  const { t } = useLanguage();
  const meta = MODULE_CONFIG[moduleKey];
  const Icon = meta.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1F3A] tracking-tight">
            {t(meta.title)}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {meta.description}
          </p>
        </div>
        <Link
          to="/teacher/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-[#0B1F3A] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Honest Empty State Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-5">
          <Icon className="w-7 h-7" />
        </div>

        <h2 className="font-display text-xl font-bold text-[#0B1F3A] mb-2">
          {meta.emptyHeading}
        </h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed mb-6">
          {meta.emptyBody}
        </p>

        <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-4 border-t border-slate-100">
          <span>
            Firestore Collection: <span className="font-mono text-slate-700">{meta.collectionName}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{meta.plannedStep}</span>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/teacher/academic"
            className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            Open Academic Management
          </Link>
          <Link
            to="/teacher/dashboard"
            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </section>
    </div>
  );
}
