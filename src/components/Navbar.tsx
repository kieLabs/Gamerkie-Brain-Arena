'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBrainLevel, loadProfile, BrainProfile } from '@/lib/storage';
import { soundEngine } from '@/lib/audio';

export function Navbar() {
  const [profile, setProfile] = useState<BrainProfile | null>(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
    setMuted(soundEngine.isMuted());

    const handler = (e: Event) => {
      const custom = e as CustomEvent<BrainProfile>;
      setProfile(custom.detail || loadProfile());
    };
    window.addEventListener('gk-profile-updated', handler);
    return () => window.removeEventListener('gk-profile-updated', handler);
  }, []);

  const levelInfo = getBrainLevel(profile?.xp || 0);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Gamerkie Present Brain Arena Home">
          <span className="brand-mark" aria-hidden="true">G</span>
          <span className="brand-copy">
            <strong>Gamerkie Present</strong>
            <small>Brain &amp; Logic Arena</small>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          <Link href="/">All Games</Link>
          <Link href="/#daily-workout">Daily Workout</Link>
          <Link href="/about">About</Link>
        </nav>

        <div className="header-stats">
          {profile && (
            <div className="xp-pill" title={`Level ${levelInfo.level} • ${levelInfo.title}`}>
              <span className="xp-lvl">Lv.{levelInfo.level}</span>
              <span className="xp-val">{profile.xp} XP</span>
              <span className="xp-streak" title="Daily Streak">🔥 {profile.streak}</span>
            </div>
          )}
          <button
            type="button"
            className="icon-btn"
            aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
            onClick={() => {
              const next = soundEngine.toggleMute();
              setMuted(next);
              if (!next) soundEngine.play('click');
            }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
    </header>
  );
}
