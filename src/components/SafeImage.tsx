import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'SMART LEARN AI',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setFailed(false);
    setRetryCount(0);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#0B1F3A] via-blue-800 to-blue-600 flex flex-col items-center justify-center p-8 text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-10 h-10 mb-3 opacity-85" />
        <span className="font-display font-semibold text-base tracking-tight">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  const effectiveSrc =
    retryCount > 0
      ? `${src}${src.includes('?') ? '&' : '?'}retry=${retryCount}`
      : src;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onError={() => {
        if (retryCount < 1 && src.startsWith('/')) {
          setRetryCount(1);
        } else {
          setFailed(true);
        }
      }}
      className={className}
    />
  );
}
