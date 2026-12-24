import React from 'react';

// Custom domain (gamerkie.com) par shift karein to ise '' (empty) kar dein
const BASE_PATH = '/Gamerkie-Brain-Arena';

// Agar aap khud ke .png ya .webp logos upload karein to sirf yahan 'png' ya 'webp' likh dein
const LOGO_EXT = 'svg';

export function GameIcon({ slug }: { slug: string; color?: string }) {
  return (
    <img
      src={`${BASE_PATH}/logos/${slug}.${LOGO_EXT}`}
      alt={`${slug.replace(/-/g, ' ')} logo`}
      width={46}
      height={46}
      loading="lazy"
      decoding="async"
      style={{
        width: '46px',
        height: '46px',
        borderRadius: '10px',
        objectFit: 'cover',
        display: 'block',
      }}
    />
  );
}
