import { useEffect, useState } from 'react';
import { Mountain } from 'lucide-react';

interface SafeAdventureImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Renders an adventure travel photograph with lazy loading and a clean daylight
 * gradient fallback if the image fails to load.
 */
export function SafeAdventureImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  loading = 'lazy',
}: SafeAdventureImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#18242C] to-[#131E26] text-[#2DD4BF]"
      >
        <Mountain className="h-7 w-7 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
