'use client';

import React, { useEffect, useRef } from 'react';

interface AdSlotProps {
  slotId: string;
  format?: 'horizontal' | 'rectangle' | 'auto';
  label?: string;
}

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-XXXXXXXXXXXXXXXX';

export function AdSlot({ slotId, format = 'horizontal', label = 'Advertisement' }: AdSlotProps) {
  const pushed = useRef(false);
  const minHeight = format === 'rectangle' ? 250 : 96;

  useEffect(() => {
    if (pushed.current) return;
    if (!ADSENSE_CLIENT || ADSENSE_CLIENT.includes('XXXX')) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      pushed.current = true;
    } catch {
      // Ad blocker or script not yet ready
    }
  }, []);

  return (
    <aside className="ad-shell" aria-label={label} style={{ minHeight }}>
      <span className="ad-tag">{label}</span>
      {!ADSENSE_CLIENT.includes('XXXX') ? (
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight: minHeight - 20 }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="ad-placeholder" style={{ minHeight: minHeight - 24 }}>
          AdSense Ready Slot ({slotId}) — Set <code>NEXT_PUBLIC_ADSENSE_CLIENT</code> to activate
        </div>
      )}
    </aside>
  );
}
