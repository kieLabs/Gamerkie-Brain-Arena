'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CATEGORIES, GameCategory, GAMES_REGISTRY } from '@/data/gamesRegistry';
import { getBrainLevel, getDailyWorkoutSlugs, getTodayKey, loadProfile, BrainProfile } from '@/lib/storage';
import { GameIcon } from './GameIcon';
import { AdSlot } from './AdSlot';

export function HomePortal() {
  const [category, setCategory] = useState<'all' | GameCategory>('all');
  const [search, setSearch] = useState('');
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
      {/* Hero */}
      <section className="hero-banner">
        <div className="hero-text">
          <span className="hero-eyebrow">GAMERKIE PRESENT • 23 FREE BROWSER BRAIN GAMES</span>
          <h1>Train Logic, Memory, Math &amp; Reflexes in One Smooth Arena</h1>
          <p>
            Play 23 original, zero-lag cognitive games engineered directly for modern mobile and
            desktop browsers. No downloads, no account barriers, and instant 60 FPS gameplay with
            built-in Brain XP and daily streak tracking.
          </p>
          <div className="hero-actions">
            <a href="#games-catalog" className="btn-primary">
              Explore All 23 Games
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

      {/* Daily Workout */}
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
                  <GameIcon slug={g.slug} color={g.accent} />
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

      {/* Catalog Filter + Grid */}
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

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search games or skills (e.g., memory, math)..."
            aria-label="Search brain games"
            className="search-input"
          />
        </div>

        <div className="games-grid">
          {filteredGames.map((game) => {
            const best = profile?.bestScores[game.slug] || 0;
            return (
              <Link key={game.slug} href={`/games/${game.slug}`} className="game-card">
                <div className="card-head">
                  <div className="game-icon-box" style={{ borderColor: `${game.accent}55` }}>
                    <GameIcon slug={game.slug} color={game.accent} />
                  </div>
                  <span className="card-diff">{game.difficulty}</span>
                </div>
                <h3>{game.title}</h3>
                <p>{game.tagline}</p>
                <div className="card-tags">
                  {game.skills.slice(0, 2).map((sk) => (
                    <span key={sk}>{sk}</span>
                  ))}
                </div>
                <div className="card-foot">
                  <span className="card-best">{best > 0 ? `Best: ${best}` : game.categoryLabel}</span>
                  <span className="play-cta" style={{ color: game.accent }}>
                    Play →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {filteredGames.length === 0 && (
          <p className="empty-state">No games matched your filter. Clear search to view all 23 games.</p>
        )}
      </section>

      <AdSlot slotId="HOME_MID_BANNER" format="horizontal" />
    </div>
  );
}
