import React from 'react';

interface HighlightedSentenceProps {
  sentence: string;
  highlightTerms?: string[];
  className?: string;
}

export function HighlightedSentence({
  sentence,
  highlightTerms = [],
  className = '',
}: HighlightedSentenceProps) {
  if (!highlightTerms.length) {
    return <span className={className}>{sentence}</span>;
  }

  const escaped = highlightTerms
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (!escaped.length) {
    return <span className={className}>{sentence}</span>;
  }

  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = sentence.split(regex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const isMatch = highlightTerms.some(
          (term) => term.toLowerCase() === part.toLowerCase()
        );
        return isMatch ? (
          <mark
            key={`${part}-${idx}`}
            className="rounded-md bg-[#FFC93C] px-1.5 py-0.5 font-extrabold text-[#0B3C7D]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={`${part}-${idx}`}>{part}</React.Fragment>
        );
      })}
    </span>
  );
}
