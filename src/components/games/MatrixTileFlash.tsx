'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

function getLevelConfig(lvl: number): { gridSize: number; tileCount: number; flashMs: number } {
  if (lvl <= 2) return { gridSize: 3, tileCount: lvl + 2, flashMs: 1200 };
  if (lvl <= 5) return { gridSize: 4, tileCount: lvl + 2, flashMs: 1350 };
  if (lvl <= 9) return { gridSize: 5, tileCount: lvl + 2, flashMs: 1550 };
  return { gridSize: 6, tileCount: Math.min(18, lvl + 3), flashMs: 1750 };
}

function generatePattern(gridSize: number, tileCount: number): Set<number> {
  const total = gridSize * gridSize;
  const pool = Array.from({ length: total }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return new Set(pool.slice(0, tileCount));
}

export default function MatrixTileFlash({ onScore }: GameComponentProps) {
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'recall' | 'win' | 'fail' | 'gameover'>('idle');
  const [targets, setTargets] = useState<Set<number>>(() => new Set());
  const [picked, setPicked] = useState<Set<number>>(() => new Set());
  const [wrongTaps, setWrongTaps] = useState<Set<number>>(() => new Set());
  const [replaysLeft, setReplaysLeft] = useState(2);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const cfg = getLevelConfig(level);

  const launchLevel = useCallback(
    (lvl: number) => {
      clearTimer();
      const c = getLevelConfig(lvl);
      const pattern = generatePattern(c.gridSize, c.tileCount);
      setLevel(lvl);
      setTargets(pattern);
      setPicked(new Set());
      setWrongTaps(new Set());
      setPhase('showing');
      soundEngine.play('pop');

      timerRef.current = setTimeout(() => {
        setPhase('recall');
        soundEngine.play('tick');
      }, c.flashMs);
    },
    [clearTimer]
  );

  const startNewRun = () => {
    setLives(3);
    setScore(0);
    setReplaysLeft(2);
    launchLevel(1);
  };

  const handleReplayFlash = () => {
    if (phase !== 'recall' || replaysLeft <= 0) return;
    clearTimer();
    setReplaysLeft((r) => r - 1);
    setPhase('showing');
    soundEngine.play('success');
    timerRef.current = setTimeout(() => {
      setPhase('recall');
    }, 950);
  };

  const handleTileTap = (idx: number) => {
    if (phase !== 'recall') return;
    if (picked.has(idx) || wrongTaps.has(idx)) return;

    if (targets.has(idx)) {
      const nextPicked = new Set(picked);
      nextPicked.add(idx);
      setPicked(nextPicked);

      if (nextPicked.size === targets.size) {
        const gained = level * 80 + targets.size * 20;
        const nextScore = score + gained;
        setScore(nextScore);
        setPhase('win');
        soundEngine.play('win');
        onScore?.(nextScore, 20 + level * 4);

        timerRef.current = setTimeout(() => {
          launchLevel(level + 1);
        }, 1050);
      } else {
        soundEngine.play('pop');
      }
    } else {
      const nextWrong = new Set(wrongTaps);
      nextWrong.add(idx);
      setWrongTaps(nextWrong);
      soundEngine.play('error');

      if (nextWrong.size >= 2) {
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          setPhase('gameover');
          if (score > 0) onScore?.(score, 20);
        } else {
          setPhase('fail');
        }
      }
    }
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>{level}</strong> ({cfg.gridSize}×{cfg.gridSize})
          </span>
          <span>
            Tiles: <strong>{picked.size}/{targets.size || cfg.tileCount}</strong>
          </span>
          <span>
            Lives: <strong>{'♥'.repeat(Math.max(0, lives)) || '0'}</strong>
          </span>
          <span>
            Score: <strong>{score}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className="g-btn"
            disabled={phase !== 'recall' || replaysLeft <= 0}
            onClick={handleReplayFlash}
          >
            👁 Reflash ({replaysLeft})
          </button>
          <button type="button" className="g-btn primary" onClick={startNewRun}>
            {phase === 'idle' ? '▶ Start Matrix' : '↻ Restart'}
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Study the cyan matrix tiles when they flash, then tap the exact glowing cells from memory.
        </div>
      )}
      {phase === 'showing' && (
        <div className="g-banner">Memorize the illuminated cyan pattern...</div>
      )}
      {phase === 'recall' && (
        <div className="g-banner">
          Recreate the pattern! ({targets.size - picked.size} remaining • 2 wrong taps lose a life)
        </div>
      )}
      {phase === 'win' && (
        <div className="g-banner win">Pattern Matched! Loading Level {level + 1}...</div>
      )}
      {phase === 'fail' && (
        <div className="g-banner lose">
          Missed pattern! Amber tiles show what you missed.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => launchLevel(level)}>
            Retry Level {level}
          </button>
        </div>
      )}
      {phase === 'gameover' && (
        <div className="g-banner lose">
          Run Over at Level {level} • Final Score: {score}.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={startNewRun}>
            Play Again
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Matrix Tile Flash Board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cfg.gridSize}, minmax(0, 1fr))`,
          gap: '8px',
          width: '100%',
          maxWidth: cfg.gridSize <= 4 ? '360px' : '430px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {Array.from({ length: cfg.gridSize * cfg.gridSize }, (_, idx) => {
          const isTarget = targets.has(idx);
          const isPicked = picked.has(idx);
          const isWrong = wrongTaps.has(idx);
          const showCyan = (phase === 'showing' && isTarget) || isPicked;
          const showMissed = (phase === 'fail' || phase === 'gameover') && isTarget && !isPicked;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTileTap(idx)}
              disabled={phase !== 'recall'}
              aria-label={`Matrix cell ${idx + 1}`}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '10px',
                cursor: phase === 'recall' && !isPicked && !isWrong ? 'pointer' : 'default',
                border: showCyan
                  ? '2px solid #7dd3fc'
                  : showMissed
                  ? '2px solid #f59e0b'
                  : isWrong
                  ? '2px solid #ef4444'
                  : '1px solid #23304a',
                background: showCyan
                  ? 'linear-gradient(135deg, #0ea5e9, #38bdf8)'
                  : showMissed
                  ? 'rgba(245, 158, 11, 0.35)'
                  : isWrong
                  ? '#7f1d1d'
                  : '#141c2e',
                boxShadow: showCyan ? '0 0 18px rgba(14, 165, 233, 0.55)' : 'none',
                transition: 'background 0.14s ease, transform 0.1s ease',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
