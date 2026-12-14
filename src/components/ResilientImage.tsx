import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Concordia College Sahiwal',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src?.startsWith('/src/assets/') ? `.${src}` : src;

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF4EE] via-[#FAF9F7] to-[#F3ECE3] p-6 text-center ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D94E1F]/30 bg-white text-[#D94E1F]">
          <Landmark className="h-6 w-6" />
        </div>
        <p className="mt-3 font-display text-sm font-semibold tracking-wide text-[#9A3412]">{fallbackLabel}</p>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
