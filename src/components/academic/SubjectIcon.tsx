import React from 'react';
import {
  Atom,
  BookOpen,
  Calculator,
  Compass,
  FlaskConical,
  Globe2,
  Languages,
  Leaf,
  Music,
  Palette,
  PenTool,
  Shapes,
} from 'lucide-react';

export const SUBJECT_ICON_OPTIONS = [
  { key: 'book-open', label: 'Book' },
  { key: 'languages', label: 'Language' },
  { key: 'calculator', label: 'Math' },
  { key: 'leaf', label: 'EVS / Nature' },
  { key: 'flask', label: 'Science' },
  { key: 'globe', label: 'Social / Globe' },
  { key: 'pen-tool', label: 'Writing' },
  { key: 'atom', label: 'Discovery' },
  { key: 'compass', label: 'Geography' },
  { key: 'palette', label: 'Art' },
  { key: 'music', label: 'Music' },
  { key: 'shapes', label: 'General' },
] as const;

export const SUBJECT_COLOR_OPTIONS = [
  { key: 'royal', label: 'Royal Blue', gradient: 'from-blue-600 to-sky-500', soft: 'bg-blue-50 text-blue-700' },
  { key: 'indigo', label: 'Indigo', gradient: 'from-indigo-600 to-blue-600', soft: 'bg-indigo-50 text-indigo-700' },
  { key: 'emerald', label: 'Emerald', gradient: 'from-emerald-600 to-teal-500', soft: 'bg-emerald-50 text-emerald-700' },
  { key: 'amber', label: 'Marigold', gradient: 'from-amber-500 to-orange-500', soft: 'bg-amber-50 text-amber-700' },
  { key: 'teal', label: 'Teal', gradient: 'from-teal-600 to-cyan-500', soft: 'bg-teal-50 text-teal-700' },
  { key: 'rose', label: 'Coral', gradient: 'from-rose-500 to-pink-500', soft: 'bg-rose-50 text-rose-700' },
  { key: 'orange', label: 'Tangerine', gradient: 'from-orange-500 to-amber-500', soft: 'bg-orange-50 text-orange-700' },
  { key: 'slate', label: 'Navy Slate', gradient: 'from-[#0B1F3A] to-slate-700', soft: 'bg-slate-100 text-slate-700' },
] as const;

export function getSubjectColorTheme(colorKey?: string) {
  return (
    SUBJECT_COLOR_OPTIONS.find((c) => c.key === colorKey) ??
    SUBJECT_COLOR_OPTIONS[0]
  );
}

export function SubjectIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey?: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'languages':
      return <Languages className={className} />;
    case 'calculator':
      return <Calculator className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'globe':
      return <Globe2 className={className} />;
    case 'pen-tool':
      return <PenTool className={className} />;
    case 'atom':
      return <Atom className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'shapes':
      return <Shapes className={className} />;
    default:
      return <BookOpen className={className} />;
  }
}
