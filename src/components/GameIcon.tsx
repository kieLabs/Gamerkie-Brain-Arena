import React from 'react';

export function GameIcon({ slug, color = '#38bdf8' }: { slug: string; color?: string }) {
  const common = {
    width: 34,
    height: 34,
    viewBox: '0 0 36 36',
    fill: 'none',
    stroke: color,
    strokeWidth: 2.2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (slug) {
    case 'mine-grid-logic':
      return (
        <svg {...common}>
          <circle cx="18" cy="18" r="7" fill={color} fillOpacity="0.18" />
          <path d="M18 5v5M18 26v5M5 18h5M26 18h5M9 9l3.5 3.5M23.5 23.5L27 27M27 9l-3.5 3.5M12.5 23.5L9 27" />
        </svg>
      );
    case 'pixel-pic-grid':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="24" height="24" rx="3" />
          <rect x="10" y="10" width="6" height="6" fill={color} />
          <rect x="20" y="10" width="6" height="6" fill={color} fillOpacity="0.35" />
          <rect x="10" y="20" width="6" height="6" fill={color} fillOpacity="0.35" />
          <rect x="20" y="20" width="6" height="6" fill={color} />
        </svg>
      );
    case 'single-stroke-path':
      return (
        <svg {...common}>
          <path d="M7 25L18 8l11 17H7l11-9 11 9" />
          <circle cx="18" cy="8" r="2.2" fill={color} />
          <circle cx="7" cy="25" r="2.2" fill={color} />
          <circle cx="29" cy="25" r="2.2" fill={color} />
        </svg>
      );
    case 'neon-lights-toggle':
      return (
        <svg {...common}>
          <path d="M18 6a8 8 0 0 0-5 14.2V24h10v-3.8A8 8 0 0 0 18 6z" fill={color} fillOpacity="0.18" />
          <path d="M14 28h8M15 31h6" />
        </svg>
      );
    case 'laser-prism-optics':
      return (
        <svg {...common}>
          <path d="M5 18h11l11-9" />
          <path d="M13 24l9-9" strokeWidth="3" />
          <circle cx="28" cy="9" r="3" fill={color} />
        </svg>
      );
    case 'cipher-code-breaker':
      return (
        <svg {...common}>
          <circle cx="10" cy="14" r="3" fill={color} />
          <circle cx="18" cy="14" r="3" />
          <circle cx="26" cy="14" r="3" fill={color} fillOpacity="0.4" />
          <rect x="7" y="22" width="22" height="6" rx="3" />
        </svg>
      );
    case 'island-bridge-link':
      return (
        <svg {...common}>
          <circle cx="9" cy="18" r="4" fill={color} fillOpacity="0.2" />
          <circle cx="27" cy="18" r="4" fill={color} fillOpacity="0.2" />
          <path d="M13 16h10M13 20h10" />
        </svg>
      );
    case 'cyber-disk-tower':
      return (
        <svg {...common}>
          <path d="M6 29h24M18 8v21" />
          <rect x="9" y="23" width="18" height="4" rx="2" fill={color} fillOpacity="0.25" />
          <rect x="12" y="17" width="12" height="4" rx="2" fill={color} fillOpacity="0.5" />
          <rect x="15" y="11" width="6" height="4" rx="2" fill={color} />
        </svg>
      );
    case 'quantum-card-match':
      return (
        <svg {...common}>
          <rect x="6" y="8" width="14" height="18" rx="3" fill={color} fillOpacity="0.15" />
          <rect x="16" y="10" width="14" height="18" rx="3" fill="#0f172a" />
          <path d="M23 15v8M19 19h8" />
        </svg>
      );
    case 'pulse-sequence-echo':
      return (
        <svg {...common}>
          <path d="M18 6a12 12 0 0 1 12 12h-7a5 5 0 0 0-5-5V6z" fill={color} fillOpacity="0.35" />
          <circle cx="18" cy="18" r="12" />
          <circle cx="18" cy="18" r="5" />
        </svg>
      );
    case 'flash-number-recall':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="10" height="10" rx="2" fill={color} fillOpacity="0.25" />
          <rect x="20" y="20" width="10" height="10" rx="2" />
          <path d="M21 11l3-3v8" />
        </svg>
      );
    case 'matrix-tile-flash':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="7" height="7" rx="1.5" fill={color} />
          <rect x="15" y="6" width="7" height="7" rx="1.5" />
          <rect x="24" y="6" width="6" height="7" rx="1.5" />
          <rect x="6" y="15" width="7" height="7" rx="1.5" />
          <rect x="15" y="15" width="7" height="7" rx="1.5" fill={color} />
          <rect x="24" y="24" width="6" height="6" rx="1.5" fill={color} />
        </svg>
      );
    case 'dual-echo-memory':
      return (
        <svg {...common}>
          <circle cx="14" cy="18" r="8" fill={color} fillOpacity="0.16" />
          <circle cx="22" cy="18" r="8" />
        </svg>
      );
    case 'cage-math-grid':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="24" height="24" rx="3" />
          <path d="M18 6v24M6 18h24M10 12h4M12 10v4M22 24h4" />
        </svg>
      );
    case 'cross-sum-matrix':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="24" height="24" rx="3" />
          <path d="M6 6l12 12M18 6v24M6 18h24" />
        </svg>
      );
    case 'target-24-solver':
      return (
        <svg {...common}>
          <circle cx="18" cy="18" r="12" fill={color} fillOpacity="0.14" />
          <circle cx="18" cy="18" r="6" />
          <circle cx="18" cy="18" r="2" fill={color} />
        </svg>
      );
    case 'rapid-math-sprint':
      return (
        <svg {...common}>
          <path d="M20 5L9 20h8l-2 11 12-16h-8l1-10z" fill={color} fillOpacity="0.22" />
        </svg>
      );
    case 'logic-series-iq':
      return (
        <svg {...common}>
          <path d="M6 26l6-7 6 4 11-13" />
          <path d="M23 10h6v6" />
        </svg>
      );
    case 'hidden-word-hunter':
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="9" fill={color} fillOpacity="0.16" />
          <path d="M23 23l7 7M12 16h8" />
        </svg>
      );
    case 'anagram-word-twist':
      return (
        <svg {...common}>
          <path d="M7 13h16l-4-4M29 23H13l4 4" />
          <circle cx="27" cy="13" r="2.2" fill={color} />
          <circle cx="9" cy="23" r="2.2" fill={color} />
        </svg>
      );
    case 'color-clash-reflex':
      return (
        <svg {...common}>
          <circle cx="18" cy="13" r="6" fill={color} fillOpacity="0.3" />
          <circle cx="13" cy="22" r="6" />
          <circle cx="23" cy="22" r="6" />
        </svg>
      );
    case 'chroma-odd-spotter':
      return (
        <svg {...common}>
          <rect x="6" y="6" width="10" height="10" rx="2" fill={color} fillOpacity="0.25" />
          <rect x="20" y="6" width="10" height="10" rx="2" fill={color} fillOpacity="0.25" />
          <rect x="6" y="20" width="10" height="10" rx="2" fill={color} fillOpacity="0.25" />
          <rect x="20" y="20" width="10" height="10" rx="2" fill={color} />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="6" y="6" width="24" height="24" rx="3" />
          <path d="M6 14h10v8h8v-8h6M16 6v8" />
        </svg>
      );
  }
}
