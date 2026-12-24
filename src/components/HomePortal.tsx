'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, GameCategory, GAMES_REGISTRY } from '@/data/gamesRegistry';
import { getBrainLevel, getDailyWorkoutSlugs, getTodayKey, loadProfile, BrainProfile } from '@/lib/storage';
import { GameIcon } from './GameIcon';
import { AdSlot } from './AdSlot';

type GridDensity = '2x2' | '3x3' | '4x4';

export function HomePortal() {
  const [category, setCategory] = useState<'all' | GameCategory>('all');
  const [search, setSearch] = useState('');
  const [gridView, setGridView] = useState<GridDensity>('3x3');
  const [profile, setProfile] = useState<BrainProfile | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const dailySlugs = useMemo(
    () => getDailyWorkoutSlugs(GAMES_REGISTRY.map((g) => g.slug)),
    []
  );

  const dailyGames = useMemo(
    () => dailySlugs.map((s) => GAMES_REGISTRY.find((g) => g.slug === s)!).filter(Boolean),
    [dailySlugs]
  );

  const completedToday = profile?.dailyCompleted[getTodayKey()] || [];
  const levelInfo = getBrainLevel(profile?.xp || 0);

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GAMES_REGISTRY.filter((g) => {
      const catOk = category === 'all' || g.category === category;
      const queryOk =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.skills.some((s) => s.toLowerCase().includes(q));
      return catOk && queryOk;
    });
  }, [category, search]);

  return (
    <div className="container home-wrap">
      <section className="hero-banner">
        <div className="hero-text">
          <span className="hero-eyebrow">GAMERKIE PRESENT • {GAMES_REGISTRY.length} FREE BROWSER BRAIN GAMES</span>
          <h1>Train Logic, Memory, Math &amp; Reflexes in One Smooth Arena</h1>
          <p>
            Play {GAMES_REGISTRY.length} original, zero-lag cognitive games engineered directly for
            modern mobile and desktop browsers. No downloads, no account barriers, and instant 60 FPS
            gameplay with built-in Brain XP and daily streak tracking.
          </p>
          <div className="hero-actions">
            <a href="#games-catalog" className="btn-primary">
              Explore All {GAMES_REGISTRY.length} Games
            </a>
            <a href="#daily-workout" className="btn-secondary">
              Start Daily 3-Game Workout
            </a>
          </div>
        </div>

        <div className="hero-dashboard" aria-label="Your Cognitive Progress">
          <div className="dash-row">
            <span>Brain Rank</span>
            <strong>{levelInfo.title}</strong>
          </div>
          <div className="dash-metrics">
            <div>
              <small>Level</small>
              <strong>{levelInfo.level}</strong>
            </div>
            <div>
              <small>Total XP</small>
              <strong>{profile?.xp || 0}</strong>
            </div>
            <div>
              <small>Streak</small>
              <strong>{profile?.streak || 0}d</strong>
            </div>
          </div>
          <div className="progress-track" aria-label="XP progress to next level">
            <div className="progress-fill" style={{ width: `${levelInfo.progress}%` }} />
          </div>
          <small className="dash-note">
            Progress is saved privately in your browser — play any game to earn XP.
          </small>
        </div>
      </section>

      <AdSlot slotId="HOME_TOP_BANNER" format="horizontal" />

      <section id="daily-workout" className="daily-section">
        <div className="section-head">
          <div>
            <h2>Today&apos;s 3-Game Brain Workout</h2>
            <p>A balanced daily triad refreshed automatically every midnight to challenge different mental skills.</p>
          </div>
          <span className="pill-badge">
            {dailyGames.filter((g) => completedToday.includes(g.slug)).length} / 3 Completed
          </span>
        </div>

        <div className="daily-grid">
          {dailyGames.map((g, i) => {
            const done = completedToday.includes(g.slug);
            return (
              <Link key={g.slug} href={`/games/${g.slug}`} className={`daily-card ${done ? 'done' : ''}`}>
                <span className="daily-step">Stage {i + 1} {done ? '✓' : ''}</span>
                <div className="daily-card-row">
                  <GameIcon slug={g.slug} variant="thumb" priority />
                  <div>
                    <h3>{g.title}</h3>
                    <small>{g.categoryLabel}</small>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="games-catalog" className="catalog-section">
        <div className="catalog-toolbar">
          <div className="cat-tabs" role="tablist" aria-label="Filter games by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`cat-tab ${category === cat.id ? 'active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="catalog-right-tools">
            <div className="view-switch" role="group" aria-label="Grid layout density">
              {(['2x2', '3x3', '4x4'] as GridDensity[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`view-btn ${gridView === mode ? 'active' : ''}`}
                  onClick={() => setGridView(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search games or skills..."
              aria-label="Search brain games"
              className="search-input"
            />
          </div>
        </div>

        <div className={`arcade-grid grid-${gridView}`}>
          {filteredGames.map((game, idx) => {
            const best = profile?.bestScores[game.slug] || 0;
            return (
              <Link key={game.slug} href={`/games/${game.slug}`} className="arcade-card" title={game.title}>
                <div className="game-cover-wrap">
                  <GameIcon slug={game.slug} variant="cover" priority={idx < 6} />
                </div>
                <div className="arcade-card-meta">
                  <h3>{game.title}</h3>
                  <span>{best > 0 ? `Best: ${best}` : game.categoryLabel}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {filteredGames.length === 0 && (
          <p className="empty-state">No games matched your filter. Clear search to view all {GAMES_REGISTRY.length} games.</p>
        )}
      </section>

      <AdSlot slotId="HOME_MID_BANNER" format="horizontal" />
    </div>
  );
}
