'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GAMES_REGISTRY } from '@/data/gamesRegistry';
import { getBrainLevel, loadProfile, BrainProfile } from '@/lib/storage';
import { soundEngine } from '@/lib/audio';

type PortalTheme = 'emerald' | 'midnight' | 'obsidian';
const THEMES: PortalTheme[] = ['emerald', 'midnight', 'obsidian'];
const THEME_KEY = 'gk_portal_theme_v1';

export function Navbar() {
  const router = useRouter();
  const [profile, setProfile] = useState<BrainProfile | null>(null);
  const [muted, setMuted] = useState(false);
  const [theme, setTheme] = useState<PortalTheme>('emerald');

  useEffect(() => {
    setProfile(loadProfile());
    setMuted(soundEngine.isMuted());

    const savedTheme = localStorage.getItem(THEME_KEY) as PortalTheme | null;
    if (savedTheme && THEMES.includes(savedTheme)) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    const onProfile = (e: Event) => {
      const custom = e as CustomEvent<BrainProfile>;
      setProfile(custom.detail || loadProfile());
    };
    const onThemeCycle = () => {
      setTheme((prev) => {
        const next = THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length];
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(THEME_KEY, next);
        return next;
      });
    };

    window.addEventListener('gk-profile-updated', onProfile);
    window.addEventListener('gk-cycle-theme', onThemeCycle);
    return () => {
      window.removeEventListener('gk-profile-updated', onProfile);
      window.removeEventListener('gk-cycle-theme', onThemeCycle);
    };
  }, []);

  const cycleTheme = () => {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
    soundEngine.play('click');
  };

  const launchRandomGame = () => {
    soundEngine.play('pop');
    const pick = GAMES_REGISTRY[Math.floor(Math.random() * GAMES_REGISTRY.length)];
    if (pick) router.push(`/games/${pick.slug}`);
  };

  const levelInfo = getBrainLevel(profile?.xp || 0);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="gk-wordmark" aria-label="GAMER Kie Home">
          <span className="gk-word-main">GAMER</span>
          <span className="gk-word-sub">Kie</span>
          <span className="gk-arena-chip">Brain</span>
        </Link>

        <nav className="header-nav" aria-label="Primary">
          <Link href="/">All Games</Link>
          <Link href="/#daily-workout">Daily Workout</Link>
          <Link href="/#brain-progress">Rank &amp; XP</Link>
          <Link href="/about">About</Link>
        </nav>

        <div className="header-stats">
          {profile && (
            <Link
              href="/#brain-progress"
              className="xp-pill"
              title={`Level ${levelInfo.level} • ${levelInfo.title}`}
            >
              <span className="xp-lvl">Lv.{levelInfo.level}</span>
              <span className="xp-val">{profile.xp} XP</span>
              <span className="xp-streak" title="Daily Streak">🔥 {profile.streak}</span>
            </Link>
          )}

          <button
            type="button"
            className="gk-orb-btn"
            title="Play a Random Brain Game"
            aria-label="Play a random game"
            onClick={launchRandomGame}
          >
            🎲
          </button>

          <button
            type="button"
            className="gk-orb-btn"
            title={`Switch Theme (Current: ${theme})`}
            aria-label="Switch website theme"
            onClick={cycleTheme}
          >
            🎨
          </button>

          <button
            type="button"
            className="gk-orb-btn"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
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
