import React from 'react';

// Custom domain (gamerkie.com) par shift karein to ise '' (empty) kar dein
const BASE_PATH = '/Gamerkie-Brain-Arena';

// Agar aap khud ke .png ya .webp logos upload karein to sirf yahan 'png' ya 'webp' likh dein
const LOGO_EXT = 'svg';

interface GameIconProps {
  slug: string;
  color?: string;
  variant?: 'cover' | 'thumb';
  priority?: boolean;
}

export function GameIcon({ slug, variant = 'thumb', priority = false }: GameIconProps) {
  const isCover = variant === 'cover';
  const label = `${slug.replace(/-/g, ' ')} game logo`;

  return (
    <img
      src={`${BASE_PATH}/logos/${slug}.${LOGO_EXT}`}
      alt={label}
      width={isCover ? 512 : 52}
      height={isCover ? 512 : 52}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={isCover ? 'game-cover-img' : 'game-thumb-img'}
    />
  );
}
