import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FolderArchive,
  Layers,
  Loader2,
  MessageCircle,
  PenTool,
  Send,
  X,
} from 'lucide-react';
import type { AcademicClass, Subject } from '../../types/models';
import type {
  StudentIdentityProfile,
  StudentLearningProgressRecord,
  StudentUnitTestAttemptRecord,
} from '../../types/step4';
import type { SchoolBranding } from '../../services/schoolBrandingService';
import {
  buildCertificateDataFromProgress,
  buildCertificateWhatsAppUrl,
  downloadBulkCertificatesPdf,
  downloadBulkCertificatesZip,
  downloadCertificatePdf,
  downloadCertificatePng,
  hasValidWhatsAppNumber,
  shareCertificateToWhatsApp,
  type CertificateData,
} from '../../utils/certificateGenerator';
import { CertificatePreviewModal } from '../common/CertificatePreviewModal';

interface TeacherCertificatesTabProps {
  students: StudentIdentityProfile[];
  progressRows: StudentLearningProgressRecord[];
  unitTests: StudentUnitTestAttemptRecord[];
  classes: AcademicClass[];
  subjects: Subject[];
  branding: SchoolBranding;
  onOpenHeadmasterSetup: () => void;
  isKn?: boolean;
}

interface CertEntry {
  prog: StudentLearningProgressRecord;
  stu: StudentIdentityProfile;
  cert: CertificateData;
  hasWa: boolean;
}

interface LessonGroup {
  key: string;
  classId: string;
  classLabel: string;
  subjectId: string;
  subjectLabel: string;
  lessonId: string;
  lessonTitle: string;
  entries: CertEntry[];
  waEntries: CertEntry[];
  skippedCount: number;
}

export function TeacherCertificatesTab({
  students,
  progressRows,
  unitTests,
  classes,
  subjects,
  branding,
  onOpenHeadmasterSetup,
  isKn = false,
}: TeacherCertificatesTabProps) {
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('');
  const [selectedLessonFilter, setSelectedLessonFilter] = useState<string>('');
  const [minProgressFilter, setMinProgressFilter] = useState<number>(0);
  const [whatsAppOnlyFilter, setWhatsAppOnlyFilter] = useState<boolean>(false);
  const [previewCert, setPreviewCert] = useState<CertificateData | null>(null);
  const [bulkStatus, setBulkStatus] = useState<{
    mode: 'pdf' | 'zip';
    done: number;
    total: number;
  } | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  // Bulk WhatsApp Dispatch Queue Modal — strictly students WITH a registered WhatsApp number
  const [bulkWaTitle, setBulkWaTitle] = useState<string>('');
  const [bulkWaQueue, setBulkWaQueue] = useState<CertEntry[] | null>(null);
  const [bulkWaSkipped, setBulkWaSkipped] = useState<CertEntry[]>([]);
  const [bulkWaBusyId, setBulkWaBusyId] = useState<string | null>(null);
  const [bulkWaSentIds, setBulkWaSentIds] = useState<Record<string, boolean>>({});
  const [bulkWaFallbackUrls, setBulkWaFallbackUrls] = useState<Record<string, string>>({});
  const [bulkWaNote, setBulkWaNote] = useState<string | null>(null);

  const studentById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students]
  );
  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.nameEn])),
    [classes]
  );
  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s.nameEn])),
    [subjects]
  );
  const attemptById = useMemo(
    () => new Map(unitTests.map((t) => [t.id, t])),
    [unitTests]
  );

  // All valid certificate entries from current scope
  const allEntries = useMemo<CertEntry[]>(() => {
    return progressRows
      .filter((p) => studentById.has(p.studentProfileId))
      .sort((a, b) => (a.rollNumber || '').localeCompare(b.rollNumber || '', undefined, { numeric: true }))
      .map((prog) => {
        const stu = studentById.get(prog.studentProfileId)!;
        const attempt = prog.unitTestAttemptId ? attemptById.get(prog.unitTestAttemptId) : null;
        const cert = buildCertificateDataFromProgress({
          student: stu,
          progress: prog,
          unitTestAttempt: attempt,
          classLabel: classMap.get(prog.classId) || stu.className || prog.classId,
          subjectLabel: subjectMap.get(prog.subjectId) || prog.subjectId,
          branding,
        });
        return { prog, stu, cert, hasWa: hasValidWhatsAppNumber(stu.whatsappNumber) };
      });
  }, [progressRows, studentById, attemptById, classMap, subjectMap, branding]);

  // Cascading filter dropdown options: Class -> Subject -> Lesson
  const classOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of allEntries) {
      if (!map.has(e.prog.classId)) map.set(e.prog.classId, e.cert.className);
    }
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
  }, [allEntries]);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of allEntries) {
      if (selectedClassFilter && e.prog.classId !== selectedClassFilter) continue;
      if (!map.has(e.prog.subjectId)) map.set(e.prog.subjectId, e.cert.subjectName);
    }
    return Array.from(map.entries())
      .map(([id, label]) => ({ id, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [allEntries, selectedClassFilter]);

  const lessonOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of allEntries) {
      if (selectedClassFilter && e.prog.classId !== selectedClassFilter) continue;
      if (selectedSubjectFilter && e.prog.subjectId !== selectedSubjectFilter) continue;
      if (!map.has(e.prog.lessonId)) map.set(e.prog.lessonId, e.prog.lessonTitle);
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [allEntries, selectedClassFilter, selectedSubjectFilter]);

  const baseCertificateEntries = useMemo(() => {
    return allEntries.filter((e) => {
      if (selectedClassFilter && e.prog.classId !== selectedClassFilter) return false;
      if (selectedSubjectFilter && e.prog.subjectId !== selectedSubjectFilter) return false;
      if (selectedLessonFilter && e.prog.lessonId !== selectedLessonFilter) return false;
      if ((e.prog.overallPercent || 0) < minProgressFilter) return false;
      return true;
    });
  }, [allEntries, selectedClassFilter, selectedSubjectFilter, selectedLessonFilter, minProgressFilter]);

  // Grouped Class-wise → Subject-wise → Lesson-wise cards for effortless one-click bulk sharing
  const lessonGroups = useMemo<LessonGroup[]>(() => {
    const map = new Map<string, LessonGroup>();
    for (const e of baseCertificateEntries) {
      const key = `${e.prog.classId}__${e.prog.subjectId}__${e.prog.lessonId}`;
      let g = map.get(key);
      if (!g) {
        g = {
          key,
          classId: e.prog.classId,
          classLabel: e.cert.className,
          subjectId: e.prog.subjectId,
          subjectLabel: e.cert.subjectName,
          lessonId: e.prog.lessonId,
          lessonTitle: e.prog.lessonTitle,
          entries: [],
          waEntries: [],
          skippedCount: 0,
        };
        map.set(key, g);
      }
      g.entries.push(e);
      if (e.hasWa) g.waEntries.push(e);
      else g.skippedCount += 1;
    }
    return Array.from(map.values()).sort((a, b) =>
      `${a.classLabel} ${a.subjectLabel} ${a.lessonTitle}`.localeCompare(
        `${b.classLabel} ${b.subjectLabel} ${b.lessonTitle}`,
        undefined,
        { numeric: true }
      )
    );
  }, [baseCertificateEntries]);

  const waEligibleEntries = useMemo(
    () => baseCertificateEntries.filter((e) => e.hasWa),
    [baseCertificateEntries]
  );
  const waSkippedEntries = useMemo(
    () => baseCertificateEntries.filter((e) => !e.hasWa),
    [baseCertificateEntries]
  );

  const certificateEntries = useMemo(
    () => (whatsAppOnlyFilter ? waEligibleEntries : baseCertificateEntries),
    [whatsAppOnlyFilter, waEligibleEntries, baseCertificateEntries]
  );

  const bundleNameBase = selectedLessonFilter
    ? lessonOptions.find((l) => l.id === selectedLessonFilter)?.title || 'class-lesson'
    : [
        selectedClassFilter ? classMap.get(selectedClassFilter) || selectedClassFilter : 'all-classes',
        selectedSubjectFilter ? subjectMap.get(selectedSubjectFilter) || selectedSubjectFilter : 'all-subjects',
      ].join('-');

  const handleBulkPdf = async (entries = certificateEntries, nameOverride?: string) => {
    if (entries.length === 0) return;
    setBulkStatus({ mode: 'pdf', done: 0, total: entries.length });
    try {
      await downloadBulkCertificatesPdf(
        entries.map((e) => e.cert),
        nameOverride || `${bundleNameBase}${whatsAppOnlyFilter ? '-whatsapp-only' : ''}`,
        (done, total) => setBulkStatus({ mode: 'pdf', done, total })
      );
    } finally {
      setBulkStatus(null);
    }
  };

  const handleBulkZip = async (entries = certificateEntries, nameOverride?: string) => {
    if (entries.length === 0) return;
    setBulkStatus({ mode: 'zip', done: 0, total: entries.length });
    try {
      await downloadBulkCertificatesZip(
        entries.map((e) => e.cert),
        nameOverride || `${bundleNameBase}${whatsAppOnlyFilter ? '-whatsapp-only' : ''}`,
        (done, total) => setBulkStatus({ mode: 'zip', done, total })
      );
    } finally {
      setBulkStatus(null);
    }
  };

  const openBulkWhatsAppQueue = (entries: CertEntry[], title: string) => {
    const eligible = entries.filter((e) => e.hasWa);
    const skipped = entries.filter((e) => !e.hasWa);
    setBulkWaTitle(title);
    setBulkWaQueue(eligible);
    setBulkWaSkipped(skipped);
    setBulkWaNote(null);
  };

  const handleSendQueueItem = async (entry: CertEntry) => {
    if (!entry.hasWa) return;
    setBulkWaBusyId(entry.prog.id);
    setBulkWaNote(null);
    try {
      const res = await shareCertificateToWhatsApp(entry.cert);
      setBulkWaSentIds((prev) => ({ ...prev, [entry.prog.id]: true }));
      if (res.mode === 'native_share') {
        setBulkWaNote(`Shared ${entry.stu.displayName}'s PDF certificate to WhatsApp (${entry.stu.whatsappNumber}).`);
      } else {
        setBulkWaFallbackUrls((prev) => ({ ...prev, [entry.prog.id]: res.waUrl }));
        setBulkWaNote(
          `Downloaded ${entry.stu.displayName}'s PDF certificate! Click "Open Chat" next to their name to send strictly to ${entry.stu.whatsappNumber}.`
        );
      }
    } finally {
      setBulkWaBusyId(null);
    }
  };

  const queueSentCount = (bulkWaQueue || []).filter((e) => bulkWaSentIds[e.prog.id]).length;

  return (
    <div className="space-y-4">
      {/* Headmaster Signature Status & Bulk Export Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
            <Award className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="font-extrabold text-sm text-[#0B1F3A]">
              {isKn ? 'ವಿದ್ಯಾರ್ಥಿ ಪ್ರಮಾಣಪತ್ರಗಳು (Certificates)' : 'Student Achievement Certificates'}
            </p>
            <p className="mt-0.5 text-slate-600">
              School: <strong>{branding.schoolName || 'Registered per student'}</strong> · Headmaster:{' '}
              <strong>{branding.headmasterName || 'Not set'}</strong> · Signature:{' '}
              {branding.headmasterSignatureDataUrl ? (
                <span className="font-bold text-emerald-700">Uploaded</span>
              ) : (
                <span className="font-bold text-amber-700">Missing</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenHeadmasterSetup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <PenTool className="h-3.5 w-3.5 text-[#0B3C7D]" />
            <span>{isKn ? 'ಮುಖ್ಯ ಶಿಕ್ಷಕರ ಸಹಿ ಸೆಟ್' : 'Headmaster Name & Signature'}</span>
          </button>

          <button
            type="button"
            disabled={waEligibleEntries.length === 0}
            onClick={() => openBulkWhatsAppQueue(baseCertificateEntries, 'Filtered Certificates')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            title="Strictly includes only students with a registered WhatsApp number"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>
              {isKn
                ? `Bulk WhatsApp (${waEligibleEntries.length})`
                : `Bulk WhatsApp (${waEligibleEntries.length})`}
            </span>
          </button>

          <button
            type="button"
            disabled={bulkStatus !== null || certificateEntries.length === 0}
            onClick={() => void handleBulkPdf(certificateEntries)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3C7D] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#093268] disabled:opacity-50 cursor-pointer"
          >
            {bulkStatus?.mode === 'pdf' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>
              {bulkStatus?.mode === 'pdf'
                ? `Building PDF (${bulkStatus.done}/${bulkStatus.total})…`
                : `Bulk Class PDF (${certificateEntries.length})`}
            </span>
          </button>

          <button
            type="button"
            disabled={bulkStatus !== null || certificateEntries.length === 0}
            onClick={() => void handleBulkZip(certificateEntries)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-extrabold text-[#0B3C7D] hover:bg-blue-100 disabled:opacity-50 cursor-pointer"
          >
            {bulkStatus?.mode === 'zip' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FolderArchive className="h-3.5 w-3.5" />
            )}
            <span>
              {bulkStatus?.mode === 'zip'
                ? `Packing Images (${bulkStatus.done}/${bulkStatus.total})…`
                : `Bulk Images ZIP (${certificateEntries.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Cascading Class → Subject → Lesson Filters */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <select
          value={selectedClassFilter}
          onChange={(e) => {
            setSelectedClassFilter(e.target.value);
            setSelectedSubjectFilter('');
            setSelectedLessonFilter('');
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Classes ({classOptions.length})</option>
          {classOptions.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={selectedSubjectFilter}
          onChange={(e) => {
            setSelectedSubjectFilter(e.target.value);
            setSelectedLessonFilter('');
          }}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Subjects ({subjectOptions.length})</option>
          {subjectOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          value={selectedLessonFilter}
          onChange={(e) => setSelectedLessonFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="">All Lessons ({lessonOptions.length})</option>
          {lessonOptions.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>

        <select
          value={minProgressFilter}
          onChange={(e) => setMinProgressFilter(Number(e.target.value))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value={0}>All Progress</option>
          <option value={50}>50%+ Completed</option>
          <option value={80}>80%+ Completed</option>
          <option value={100}>100% Only</option>
        </select>

        <label className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 cursor-pointer">
          <input
            type="checkbox"
            checked={whatsAppOnlyFilter}
            onChange={(e) => setWhatsAppOnlyFilter(e.target.checked)}
            className="rounded border-emerald-300 text-emerald-600"
          />
          <span>
            WhatsApp Only ({waEligibleEntries.length}/{baseCertificateEntries.length})
          </span>
        </label>

        <span className="ml-auto text-xs font-semibold text-slate-500">
          {certificateEntries.length} ready
          {waSkippedEntries.length > 0 && (
            <span className="ml-1.5 text-amber-700">
              · {waSkippedEntries.length} no WA
            </span>
          )}
        </span>
      </div>

      {/* Class-wise → Subject-wise → Lesson-wise Bulk Send Cards */}
      {lessonGroups.length > 0 && (
        <section className="space-y-2.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 px-1">
            <Layers className="h-3.5 w-3.5 text-[#0B3C7D]" />
            <span>Class · Subject · Lesson Bulk Packs ({lessonGroups.length})</span>
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {lessonGroups.map((group) => (
              <div
                key={group.key}
                className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 hover:border-blue-300 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-blue-700">
                      {group.classLabel} · {group.subjectLabel}
                    </p>
                    <h4 className="font-display text-sm font-extrabold text-[#0B1F3A] flex items-center gap-1.5 mt-0.5">
                      <BookOpen className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">{group.lessonTitle}</span>
                    </h4>
                  </div>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700">
                    {group.entries.length} student{group.entries.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800">
                    WhatsApp Ready: {group.waEntries.length}
                  </span>
                  {group.skippedCount > 0 && (
                    <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800">
                      No WA (Skipped): {group.skippedCount}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    disabled={group.waEntries.length === 0}
                    onClick={() =>
                      openBulkWhatsAppQueue(
                        group.entries,
                        `${group.classLabel} · ${group.subjectLabel} · ${group.lessonTitle}`
                      )
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-extrabold text-white hover:bg-emerald-700 disabled:opacity-45 cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Bulk WA ({group.waEntries.length})</span>
                  </button>
                  <button
                    type="button"
                    disabled={bulkStatus !== null}
                    onClick={() =>
                      void handleBulkPdf(
                        group.entries,
                        `${group.classLabel}-${group.subjectLabel}-${group.lessonTitle}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0B3C7D] px-2.5 py-2 text-[11px] font-bold text-white hover:bg-[#093268] disabled:opacity-45 cursor-pointer"
                  >
                    <Download className="h-3 w-3" />
                    PDF
                  </button>
                  <button
                    type="button"
                    disabled={bulkStatus !== null}
                    onClick={() =>
                      void handleBulkZip(
                        group.entries,
                        `${group.classLabel}-${group.subjectLabel}-${group.lessonTitle}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] font-bold text-[#0B3C7D] hover:bg-blue-100 disabled:opacity-45 cursor-pointer"
                  >
                    <FolderArchive className="h-3 w-3" />
                    ZIP
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Individual Students Table */}
      {certificateEntries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Award className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-2 text-sm font-bold text-slate-700">
            No student lesson progress matches this filter yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Once students start lessons in the Student Portal, their framed achievement certificates appear here grouped by Class, Subject, and Lesson.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                <th className="px-3 py-2.5">Student / School</th>
                <th className="px-3 py-2.5">Class / Subject / Roll</th>
                <th className="px-3 py-2.5">Lesson</th>
                <th className="px-3 py-2.5">Performance</th>
                <th className="px-3 py-2.5">WhatsApp</th>
                <th className="px-3 py-2.5 text-right">Certificate Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {certificateEntries.map(({ prog, stu, cert, hasWa }) => {
                const waUrl = hasWa ? buildCertificateWhatsAppUrl(cert) : '';
                const isBusy = busyRowId === prog.id;
                return (
                  <tr key={prog.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-bold text-[#0B1F3A]">{stu.displayName}</p>
                      <p className="text-[10px] font-semibold text-slate-500">{cert.schoolName}</p>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-700">
                      <p className="font-semibold">
                        {cert.className} · {cert.subjectName}
                      </p>
                      <p className="text-[10px] text-slate-500">Roll {stu.rollNumber || '—'}</p>
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{prog.lessonTitle}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <p className="font-bold text-[#0B3C7D]">
                        {cert.metrics.overallPercent}% progress
                        {cert.metrics.firstAttemptPercent !== null
                          ? ` · ${cert.metrics.firstAttemptPercent}% 1st-try`
                          : ''}
                      </p>
                      <p className="text-[10px] text-slate-500">{cert.metrics.gradeLabel}</p>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap font-mono text-slate-600">
                      {hasWa ? (
                        <span className="font-bold text-emerald-700">{stu.whatsappNumber}</span>
                      ) : (
                        <span className="text-amber-700 font-sans">Not added</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#093268] cursor-pointer"
                        >
                          <Eye className="h-3 w-3" /> Preview
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            setBusyRowId(prog.id);
                            try {
                              await downloadCertificatePdf(cert);
                            } finally {
                              setBusyRowId(null);
                            }
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            setBusyRowId(prog.id);
                            try {
                              await downloadCertificatePng(cert);
                            } finally {
                              setBusyRowId(null);
                            }
                          }}
                          className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-[#0B3C7D] hover:bg-blue-100 cursor-pointer"
                        >
                          Image
                        </button>
                        {hasWa ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700"
                            title={`Open WhatsApp chat strictly for ${stu.whatsappNumber}`}
                          >
                            <MessageCircle className="h-3 w-3" />
                            <span>WA</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 cursor-not-allowed"
                            title="WhatsApp number not added — skipped during WhatsApp sharing"
                          >
                            No WA
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Bulk WhatsApp Dispatch Queue Modal — STRICTLY WhatsApp-registered students ONLY */}
      {bulkWaQueue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#0B1F3A] flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-emerald-600" />
                  Bulk Share on WhatsApp
                </h3>
                <p className="mt-0.5 text-xs font-bold text-blue-700">{bulkWaTitle}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Strictly sending to <strong>{bulkWaQueue.length}</strong> certificate(s) with a registered WhatsApp number.{' '}
                  {bulkWaSkipped.length > 0 && (
                    <span className="font-semibold text-amber-800">
                      {bulkWaSkipped.length} without WhatsApp automatically skipped.
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkWaQueue(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close bulk WhatsApp share dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-emerald-50/60 px-5 py-2.5 text-xs">
              <span className="font-bold text-emerald-900">
                Progress: {queueSentCount} / {bulkWaQueue.length} sent
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={bulkStatus !== null || bulkWaQueue.length === 0}
                  onClick={() => void handleBulkPdf(bulkWaQueue, `${bulkWaTitle}-whatsapp-only`)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B3C7D] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#093268] disabled:opacity-50 cursor-pointer"
                >
                  <Download className="h-3 w-3" />
                  WA-Only PDF ({bulkWaQueue.length})
                </button>
                <button
                  type="button"
                  disabled={bulkStatus !== null || bulkWaQueue.length === 0}
                  onClick={() => void handleBulkZip(bulkWaQueue, `${bulkWaTitle}-whatsapp-only`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B3C7D] hover:bg-blue-50 disabled:opacity-50 cursor-pointer"
                >
                  <FolderArchive className="h-3 w-3" />
                  WA-Only ZIP ({bulkWaQueue.length})
                </button>
              </div>
            </div>

            {bulkWaNote && (
              <div className="mx-5 mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                {bulkWaNote}
              </div>
            )}

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 px-5 py-2">
              {bulkWaQueue.map((entry) => {
                const isSent = Boolean(bulkWaSentIds[entry.prog.id]);
                const isSending = bulkWaBusyId === entry.prog.id;
                const directUrl = bulkWaFallbackUrls[entry.prog.id] || buildCertificateWhatsAppUrl(entry.cert);
                return (
                  <div
                    key={entry.prog.id}
                    className={`flex flex-wrap items-center justify-between gap-3 py-3 ${
                      isSent ? 'opacity-75' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#0B1F3A] flex items-center gap-1.5">
                        {isSent && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                        <span className="truncate">{entry.stu.displayName}</span>
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {entry.cert.schoolName} · {entry.cert.className} · {entry.cert.subjectName} · {entry.prog.lessonTitle}
                      </p>
                      <p className="text-[11px] font-mono font-bold text-emerald-700 mt-0.5">
                        WhatsApp: {entry.stu.whatsappNumber}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isSending}
                        onClick={() => void handleSendQueueItem(entry)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                      >
                        {isSending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>{isSent ? 'Send Again' : 'Send PDF'}</span>
                      </button>
                      <a
                        href={directUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Open Chat
                      </a>
                    </div>
                  </div>
                );
              })}

              {bulkWaSkipped.length > 0 && (
                <div className="py-3">
                  <p className="text-[11px] font-bold text-amber-800">
                    Automatically skipped ({bulkWaSkipped.length} — no WhatsApp number registered):
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {Array.from(new Set(bulkWaSkipped.map((e) => e.stu.displayName))).join(', ')}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 px-5 py-3">
              <button
                type="button"
                onClick={() => setBulkWaQueue(null)}
                className="rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#16315a] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <CertificatePreviewModal
        certificate={previewCert}
        onClose={() => setPreviewCert(null)}
        isKn={isKn}
      />
    </div>
  );
}
