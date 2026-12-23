'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { GameMeta, GAMES_REGISTRY } from '@/data/gamesRegistry';
import { GameGuide } from '@/data/gameGuides';
import { loadProfile, recordGameResult } from '@/lib/storage';
import { GameLoader } from './GameLoader';
import { AdSlot } from './AdSlot';
import { GameIcon } from './GameIcon';

interface GameShellProps {
  game: GameMeta;
  guide?: GameGuide;
}

export function GameShell({ game, guide }: GameShellProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [bestScore, setBestScore] = useState(0);
  const [lastXp, setLastXp] = useState<number | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const profile = loadProfile();
    setBestScore(profile.bestScores[game.slug] || 0);
  }, [game.slug]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleScore = (score: number, xpEarned = 25) => {
    const updated = recordGameResult(game.slug, score, xpEarned);
    setBestScore(updated.bestScores[game.slug] || score);
    setLastXp(xpEarned);
    setTimeout(() => setLastXp(null), 2600);
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback if browser restricts fullscreen
    }
  };

  const relatedGames = GAMES_REGISTRY.filter(
    (g) => g.category === game.category && g.slug !== game.slug
  ).slice(0, 4);

  return (
    <div className="container game-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>{game.categoryLabel}</span>
        <span>/</span>
        <span aria-current="page">{game.title}</span>
      </nav>

      <div className="game-top-bar">
        <div className="game-title-wrap">
          <div className="game-icon-box" style={{ borderColor: `${game.accent}55` }}>
            <GameIcon slug={game.slug} color={game.accent} />
          </div>
          <div>
            <h1>{game.title}</h1>
            <p className="game-sub">{game.tagline}</p>
          </div>
        </div>

        <div className="game-meta-actions">
          <div className="stat-chip">
            <small>Personal Best</small>
            <strong>{bestScore}</strong>
          </div>
          <button type="button" className="btn-secondary" onClick={toggleFullscreen}>
            {isFullscreen ? 'Exit Fullscreen' : '⛶ Fullscreen'}
          </button>
        </div>
      </div>

      <AdSlot slotId="GAME_TOP_BANNER" format="horizontal" />

      <section
        ref={stageRef}
        className={`game-stage ${isFullscreen ? 'is-fullscreen' : ''}`}
        aria-label={`${game.title} Interactive Canvas`}
      >
        {lastXp !== null && <div className="xp-toast">+{lastXp} Brain XP Earned!</div>}
        <GameLoader slug={game.slug} onScore={handleScore} />
      </section>

      <div className="skill-chips">
        <span className="pill-badge" style={{ borderColor: game.accent }}>
          {game.categoryLabel}
        </span>
        <span className="pill-badge">{game.difficulty}</span>
        {game.skills.map((s) => (
          <span key={s} className="pill-badge muted">
            {s}
          </span>
        ))}
      </div>

      <AdSlot slotId="GAME_MID_BANNER" format="horizontal" />

      {guide && (
        <article className="seo-article">
          <section>
            <h2>About {game.title}</h2>
            {guide.overview.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>

          <section>
            <h2>How to Play {game.title}</h2>
            <ol className="guide-list">
              {guide.howToPlay.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </section>

          <section>
            <h2>Controls &amp; Interface Guide</h2>
            <div className="table-wrap">
              <table className="controls-table">
                <thead>
                  <tr>
                    <th>Input / Action</th>
                    <th>What It Does</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.controls.map((c, idx) => (
                    <tr key={idx}>
                      <td><strong>{c.input}</strong></td>
                      <td>{c.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2>Winning Strategies &amp; Pro Tips</h2>
            <ul className="guide-list">
              {guide.strategies.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Cognitive Benefits &amp; Technical Design</h2>
            {guide.about.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </section>

          <section>
            <h2>Frequently Asked Questions (FAQ)</h2>
            <div className="faq-list">
              {guide.faqs.map((f, idx) => (
                <details key={idx} className="faq-item" open={idx === 0}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </article>
      )}

      <section className="related-section">
        <h2>More {game.categoryLabel} Games</h2>
        <div className="games-grid compact">
          {relatedGames.map((rel) => (
            <Link key={rel.slug} href={`/games/${rel.slug}`} className="game-card">
              <div className="card-head">
                <div className="game-icon-box" style={{ borderColor: `${rel.accent}55` }}>
                  <GameIcon slug={rel.slug} color={rel.accent} />
                </div>
                <span className="card-diff">{rel.difficulty}</span>
              </div>
              <h3>{rel.title}</h3>
              <p>{rel.tagline}</p>
              <span className="play-cta" style={{ color: rel.accent }}>
                Play Now →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
