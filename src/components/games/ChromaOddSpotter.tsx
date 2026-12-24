'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type SpotMode = 'color' | 'shape';

const SHAPE_PAIRS: [string, string][] = [
  ['◆', '◇'],
  ['●', '◉'],
  ['▲', '△'],
  ['■', '▣'],
  ['★', '✦'],
  ['⬢', '⬡'],
  ['✚', '✖'],
  ['☾', '☽'],
];

interface OddBoard {
  gridSize: number;
  oddIndex: number;
  baseColor: string;
  oddColor: string;
  baseGlyph: string;
  oddGlyph: string;
}

function buildOddBoard(level: number, mode: SpotMode): OddBoard {
  const gridSize = level <= 2 ? 2 : level <= 5 ? 3 : level <= 10 ? 4 : level <= 16 ? 5 : 6;
  const total = gridSize * gridSize;
  const oddIndex = Math.floor(Math.random() * total);

  const hue = Math.floor(Math.random() * 360);
  const sat = 68 + Math.floor(Math.random() * 18);
  const light = 42 + Math.floor(Math.random() * 14);

  const deltaL = Math.max(4.5, 22 - level * 1.15);
  const sign = Math.random() < 0.5 ? 1 : -1;
  const oddLight = Math.min(82, Math.max(20, light + sign * deltaL));

  const pair = SHAPE_PAIRS[Math.floor(Math.random() * SHAPE_PAIRS.length)];
  const flip = Math.random() < 0.5;

  return {
    gridSize,
    oddIndex,
    baseColor: `hsl(${hue}, ${sat}%, ${light}%)`,
    oddColor: mode === 'color' ? `hsl(${hue}, ${sat}%, ${oddLight}%)` : `hsl(${hue}, ${sat}%, ${light}%)`,
    baseGlyph: flip ? pair[0] : pair[1],
    oddGlyph: flip ? pair[1] : pair[0],
  };
}

export default function ChromaOddSpotter({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<SpotMode>('color');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(45);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [board, setBoard] = useState<OddBoard>(() => buildOddBoard(1, 'color'));
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);

  const startSession = useCallback((nextMode: SpotMode) => {
    setMode(nextMode);
    setPhase('playing');
    setTimeLeft(45);
    setLevel(1);
    setScore(0);
    setWrongIdx(null);
    setBoard(buildOddBoard(1, nextMode));
    soundEngine.play('click');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const iv = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(iv);
          setPhase('done');
          soundEngine.play('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && score > 0) {
      onScore?.(score, 20 + Math.round(score / 40));
    }
  }, [onScore, phase, score]);

  const handleTileTap = (idx: number) => {
    if (phase !== 'playing') return;
    if (idx === board.oddIndex) {
      const nextLevel = level + 1;
      const gained = 30 + level * 15;
      setLevel(nextLevel);
      setScore((s) => s + gained);
      setTimeLeft((t) => Math.min(45, t + 2));
      setWrongIdx(null);
      setBoard(buildOddBoard(nextLevel, mode));
      soundEngine.play('pop');
    } else {
      setWrongIdx(idx);
      setTimeLeft((t) => Math.max(1, t - 3));
      soundEngine.play('error');
    }
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Time: <strong style={{ color: timeLeft <= 10 ? '#ef4444' : '#38bdf8' }}>{timeLeft}s</strong>
          </span>
          <span>
            Level: <strong>{level}</strong> ({board.gridSize}×{board.gridSize})
          </span>
          <span>
            Score: <strong>{score}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className={`g-btn ${mode === 'color' ? 'active' : ''}`}
            onClick={() => startSession('color')}
          >
            Color Shade Mode
          </button>
          <button
            type="button"
            className={`g-btn ${mode === 'shape' ? 'active' : ''}`}
            onClick={() => startSession('shape')}
          >
            Shape Outlier Mode
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Spot the single outlier tile as fast as possible! Every hit adds +2s; wrong taps cost 3s.
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={() => startSession(mode)}>
            ▶ Start Spotting
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="g-banner win">
          Time&apos;s Up! Reached Level <strong>{level}</strong> • Score: <strong>{score}</strong> (Outlier highlighted below){' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => startSession(mode)}>
            ↻ Play Again
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Chroma Odd Spotter Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${board.gridSize}, minmax(0, 1fr))`,
          gap: board.gridSize >= 5 ? '6px' : '10px',
          width: '100%',
          maxWidth: '400px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {Array.from({ length: board.gridSize * board.gridSize }, (_, idx) => {
          const isOdd = idx === board.oddIndex;
          const isWrong = wrongIdx === idx;
          const revealOdd = phase === 'done' && isOdd;

          return (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => handleTileTap(idx)}
              aria-label={`Tile ${idx + 1}`}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: board.gridSize >= 5 ? '8px' : '12px',
                border: revealOdd
                  ? '3px solid #ffffff'
                  : isWrong
                  ? '3px solid #ef4444'
                  : '1px solid rgba(255,255,255,0.12)',
                background: mode === 'color' ? (isOdd ? board.oddColor : board.baseColor) : '#141c2e',
                color: mode === 'shape' ? board.baseColor : '#fff',
                fontSize: board.gridSize >= 5 ? '1.3rem' : '1.85rem',
                fontWeight: 800,
                display: 'grid',
                placeItems: 'center',
                cursor: phase === 'playing' ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              {mode === 'shape' ? (isOdd ? board.oddGlyph : board.baseGlyph) : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
