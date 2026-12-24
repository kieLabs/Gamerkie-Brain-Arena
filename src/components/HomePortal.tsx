'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, GameCategory, GAMES_REGISTRY } from '@/data/gamesRegistry';
import { getBrainLevel, getDailyWorkoutSlugs, getTodayKey, loadProfile, BrainProfile } from '@/lib/storage';
import { soundEngine } from '@/lib/audio';
import { GameIcon } from './GameIcon';
import { AdSlot } from './AdSlot';

type GridDensity = 'list' | '2x2' | '3x3' | '4x4' | '6x6';
type SortMode = 'latest' | 'az' | 'best';

export function HomePortal() {
  const [category, setCategory] = useState<'all' | GameCategory>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('latest');
  const [gridView, setGridView] = useState<GridDensity>('3x3');
  const [profile, setProfile] = useState<BrainProfile | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
    const list = GAMES_REGISTRY.filter((g) => {
      const catOk = category === 'all' || g.category === category;
      const queryOk =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.skills.some((s) => s.toLowerCase().includes(q));
      return catOk && queryOk;
    });

    if (sortBy === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'best') {
      return [...list].sort(
        (a, b) => (profile?.bestScores[b.slug] || 0) - (profile?.bestScores[a.slug] || 0)
      );
    }
    return list;
  }, [category, profile?.bestScores, search, sortBy]);

  return (
    <div className="container home-wrap">
      {/* 1. GAMES CATALOG FIRST (Matches GamerKie.com instant-play layout) */}
      <section id="games-catalog" className="catalog-section">
        <div className="gk-control-strip">
          <div className="gk-strip-left">
            <select
              aria-label="Sort games"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="gk-select"
            >
              <option value="latest">Sort: Featured</option>
              <option value="az">Sort: A – Z</option>
              <option value="best">Sort: My Best</option>
            </select>

            <div className="view-switch" role="group" aria-label="Grid layout view">
              {(
                [
                  { id: 'list', label: 'List' },
                  { id: '2x2', label: '2×2' },
                  { id: '3x3', label: '3×3' },
                  { id: '4x4', label: '4×4' },
                  { id: '6x6', label: '6×6' },
                ] as { id: GridDensity; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  className={`view-btn ${gridView === mode.id ? 'active' : ''}`}
                  onClick={() => {
                    setGridView(mode.id);
                    soundEngine.play('click');
                  }}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${GAMES_REGISTRY.length} brain games...`}
            aria-label="Search brain games"
            className="search-input"
          />
        </div>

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

        <div className={`arcade-grid grid-${gridView}`}>
          {filteredGames.map((game, idx) => {
            const best = profile?.bestScores[game.slug] || 0;
            if (gridView === 'list') {
              return (
                <Link key={game.slug} href={`/games/${game.slug}`} className="arcade-list-card">
                  <GameIcon slug={game.slug} variant="thumb" priority={idx < 6} />
                  <div className="list-card-body">
                    <h3>{game.title}</h3>
                    <p>{game.tagline}</p>
                    <small>{best > 0 ? `Best: ${best} • ${game.categoryLabel}` : game.categoryLabel}</small>
                  </div>
                  <span className="list-play-pill">Play →</span>
                </Link>
              );
            }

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
          <p className="empty-state">
            No games matched your filter. Clear search to view all {GAMES_REGISTRY.length} games.
          </p>
        )}
      </section>

      <AdSlot slotId="HOME_TOP_BANNER" format="horizontal" />

      {/* 2. TODAY'S 3-GAME BRAIN WORKOUT (Moved neatly below the games grid) */}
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
                  <GameIcon slug={g.slug} variant="thumb" />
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

      {/* 3. BRAIN RANK & PORTAL OVERVIEW BANNER (Moved below games for zero clutter at top) */}
      <section id="brain-progress" className="hero-banner">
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
              Back to Top Games ↑
            </a>
            <a href="#daily-workout" className="btn-secondary">
              Daily 3-Game Workout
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

      <AdSlot slotId="HOME_MID_BANNER" format="horizontal" />

      {/* Mobile Bottom Navigation Bar (Matches GamerKie.com feel) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Quick Navigation">
        <a href="#games-catalog" className="mob-nav-item">
          <span>🏠</span>
          <small>Home</small>
        </a>
        <button
          type="button"
          className="mob-nav-item"
          onClick={() => {
            searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            searchInputRef.current?.focus();
          }}
        >
          <span>🔍</span>
          <small>Search</small>
        </button>
        <a href="#daily-workout" className="mob-nav-item">
          <span>⚡</span>
          <small>Workout</small>
        </a>
        <a href="#brain-progress" className="mob-nav-item">
          <span>🏆</span>
          <small>Rank</small>
        </a>
        <button
          type="button"
          className="mob-nav-item"
          onClick={() => window.dispatchEvent(new Event('gk-cycle-theme'))}
        >
          <span>🎨</span>
          <small>Themes</small>
        </button>
      </nav>
    </div>
  );
}
