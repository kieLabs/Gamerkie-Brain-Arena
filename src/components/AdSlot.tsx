'use client';

import React, { useEffect, useRef } from 'react';

interface AdSlotProps {
  slotId: string;
  format?: 'horizontal' | 'rectangle' | 'auto';
  label?: string;
}

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';

export function AdSlot({ slotId, format = 'horizontal', label = 'Advertisement' }: AdSlotProps) {
  const pushed = useRef(false);
  const minHeight = format === 'rectangle' ? 250 : 96;
  const enabled = Boolean(ADSENSE_CLIENT && !ADSENSE_CLIENT.includes('XXXX'));

  useEffect(() => {
    if (!enabled || pushed.current) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // Ignore if blocked
    }
  }, [enabled]);

  if (!enabled) return null;

  return (
    <aside className="ad-shell" aria-label={label} style={{ minHeight }}>
      <span className="ad-tag">{label}</span>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', minHeight: minHeight - 20 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
