import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from 'lucide-react';
import type {
  DocumentCategory,
  DocumentProcessingStatus,
  ImageSourceLabel,
  OcrStatus,
} from '../../types/models';
import { normalizeDocCategory } from '../../services/documentDatabase';

export const DOCUMENT_CATEGORIES: { value: DocumentCategory; label: string }[] = [
  { value: 'TEXTBOOK', label: 'Textbook' },
  { value: 'LBA', label: 'LBA Document' },
  { value: 'WORKBOOK', label: 'Workbook' },
  { value: 'TEACHER_GUIDE', label: 'Teacher Guide' },
  { value: 'SUPPLEMENTARY', label: 'Supplementary' },
  { value: 'OTHER', label: 'Other' },
];

export function formatCategoryLabel(raw?: string): string {
  const cat = normalizeDocCategory(raw);
  return DOCUMENT_CATEGORIES.find((c) => c.value === cat)?.label ?? 'Other';
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatProcessingStatusLabel(
  status?: DocumentProcessingStatus
): string {
  switch (status) {
    case 'UPLOADED':
      return 'Uploaded';
    case 'VALIDATING':
      return 'Validating PDF';
    case 'EXTRACTING_TEXT':
      return 'Extracting Text';
    case 'EXTRACTING_IMAGES':
      return 'Extracting Images';
    case 'OCR_PENDING':
      return 'OCR Pending';
    case 'OCR_RUNNING':
      return 'OCR Running';
    case 'PROCESSING':
      return 'Processing';
    case 'COMPLETED':
      return 'Completed';
    case 'PARTIALLY_COMPLETED':
      return 'Partially Completed';
    case 'FAILED':
      return 'Failed';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Uploaded';
  }
}

export function formatOcrStatusLabel(status?: OcrStatus): string {
  switch (status) {
    case 'NOT_REQUIRED':
      return 'Not Required (Selectable Text)';
    case 'NOT_CONFIGURED':
      return 'OCR Not Configured';
    case 'OCR_PENDING':
      return 'OCR Pending';
    case 'OCR_RUNNING':
      return 'OCR Running';
    case 'COMPLETED':
      return 'OCR Completed';
    case 'PARTIALLY_COMPLETED':
      return 'OCR Partially Completed';
    case 'FAILED':
      return 'OCR Failed';
    default:
      return 'Not Required';
  }
}

export function formatImageSourceLabel(label: ImageSourceLabel): string {
  switch (label) {
    case 'ORIGINAL_TEXTBOOK_IMAGE':
      return 'ORIGINAL_TEXTBOOK_IMAGE';
    case 'AI_GENERATED_IMAGE':
      return 'AI_GENERATED_IMAGE';
    case 'TEACHER_UPLOADED_IMAGE':
      return 'TEACHER_UPLOADED_IMAGE';
  }
}

export function isActiveProcessingStatus(
  status?: DocumentProcessingStatus
): boolean {
  return (
    status === 'VALIDATING' ||
    status === 'EXTRACTING_TEXT' ||
    status === 'EXTRACTING_IMAGES' ||
    status === 'OCR_RUNNING' ||
    status === 'PROCESSING'
  );
}

export function ProcessingStatusText({
  status,
  isRunningLocally = true,
}: {
  status?: DocumentProcessingStatus;
  isRunningLocally?: boolean;
}) {
  const label = formatProcessingStatusLabel(status);

  if (status === 'COMPLETED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'PARTIALLY_COMPLETED' || status === 'OCR_PENDING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (status === 'FAILED' || status === 'CANCELLED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  if (isActiveProcessingStatus(status)) {
    if (!isRunningLocally) {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Paused / Interrupted</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
        <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
