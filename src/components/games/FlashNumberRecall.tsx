'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type ModeType = 'classic' | 'timed';

function getGridSizeForCount(count: number): number {
  if (count <= 16) return 5;
  if (count <= 26) return 6;
  return 7;
}

function generatePositions(count: number, gridSize: number): Record<number, number> {
  const total = gridSize * gridSize;
  const safeCount = Math.min(count, total);
  const pool = Array.from({ length: total }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const map: Record<number, number> = {};
  for (let n = 1; n <= safeCount; n++) {
    map[pool[n - 1]] = n;
  }
  return map;
}

export default function FlashNumberRecall({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<ModeType>('classic');
  const [level, setLevel] = useState(1);
  const [count, setCount] = useState(4);
  const [lives, setLives] = useState(3);
  const [phase, setPhase] = useState<'idle' | 'visible' | 'hidden' | 'round-win' | 'round-fail' | 'gameover'>('idle');
  const [positions, setPositions] = useState<Record<number, number>>({});
  const [nextNum, setNextNum] = useState(1);
  const [clearedNums, setClearedNums] = useState<Set<number>>(() => new Set());
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const gridSize = getGridSizeForCount(count);
  const totalCells = gridSize * gridSize;

  const startRound = useCallback(
    (numCount: number, activeMode: ModeType) => {
      clearTimer();
      const gSize = getGridSizeForCount(numCount);
      setPositions(generatePositions(numCount, gSize));
      setNextNum(1);
      setClearedNums(new Set());
      setWrongCell(null);
      setPhase('visible');
      soundEngine.play('click');

      if (activeMode === 'timed') {
        const previewMs = Math.min(4800, 1400 + numCount * 220);
        timerRef.current = setTimeout(() => {
          setPhase('hidden');
          soundEngine.play('tick');
        }, previewMs);
      }
    },
    [clearTimer]
  );

  const startFreshSession = (nextMode: ModeType = mode) => {
    setMode(nextMode);
    setLevel(1);
    setCount(4);
    setLives(3);
    setScore(0);
    startRound(4, nextMode);
  };

  const handleCellTap = (cellIdx: number) => {
    if (phase !== 'visible' && phase !== 'hidden') return;
    const val = positions[cellIdx];
    if (!val || clearedNums.has(val)) return;

    if (val === nextNum) {
      const nextCleared = new Set(clearedNums);
      nextCleared.add(val);
      setClearedNums(nextCleared);

      if (mode === 'classic' && val === 1 && count > 1) {
        setPhase('hidden');
      }

      if (val === count) {
        const gained = count * (mode === 'timed' ? 55 : 45) + level * 15;
        const nextTotal = score + gained;
        setScore(nextTotal);
        setPhase('round-win');
        soundEngine.play('win');
        onScore?.(nextTotal, 20 + Math.min(80, count * 4));
      } else {
        setNextNum(val + 1);
        soundEngine.play('pop');
      }
    } else {
      clearTimer();
      setWrongCell(cellIdx);
      soundEngine.play('error');
      const nextLives = lives - 1;
      setLives(nextLives);
      if (nextLives <= 0) {
        setPhase('gameover');
        if (score > 0) onScore?.(score, 20);
      } else {
        setPhase('round-fail');
      }
    }
  };

  const advanceAfterWin = () => {
    const nextLvl = level + 1;
    // Scale continuously up to 42 tiles on 7x7, then keep infinite mastery levels with faster timed flashes
    const nextCount = Math.min(42, count + 1);
    setLevel(nextLvl);
    setCount(nextCount);
    startRound(nextCount, mode);
  };

  const retryAfterFail = () => {
    startRound(count, mode);
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{level} / ∞</strong> ({gridSize}×{gridSize})
          </span>
          <span>
            Numbers: <strong>{count}</strong>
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
            className={`g-btn ${mode === 'classic' ? 'active' : ''}`}
            onClick={() => startFreshSession('classic')}
          >
            Classic (Hide on 1)
          </button>
          <button
            type="button"
            className={`g-btn ${mode === 'timed' ? 'active' : ''}`}
            onClick={() => startFreshSession('timed')}
          >
            Timed Flash
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Memorize every tile&apos;s location, then tap <strong>1 → {count}</strong> in strict ascending order.
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 12 }}
            onClick={() => startFreshSession(mode)}
          >
            ▶ Start Test
          </button>
        </div>
      )}

      {phase === 'visible' && (
        <div className="g-banner">
          {mode === 'classic'
            ? 'Study the positions. Tapping tile 1 hides all remaining numbers!'
            : 'Memorize fast — tiles will mask automatically!'}
        </div>
      )}

      {phase === 'hidden' && (
        <div className="g-banner">
          Tap hidden tile <strong>#{nextNum}</strong> next!
        </div>
      )}

      {phase === 'round-win' && (
        <div className="g-banner win">
          Level #{level} Cleared! {count} numbers recalled cleanly.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={advanceAfterWin}>
            Play Level #{level + 1} ({Math.min(42, count + 1)} Numbers) →
          </button>
        </div>
      )}

      {phase === 'round-fail' && (
        <div className="g-banner lose">
          Out of order! Expected #{nextNum}. {lives} {lives === 1 ? 'life' : 'lives'} left.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={retryAfterFail}>
            Retry Level #{level}
          </button>
        </div>
      )}

      {phase === 'gameover' && (
        <div className="g-banner lose">
          Session Complete — Reached Level #{level} ({count} Numbers) • Final Score: {score}.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => startFreshSession(mode)}>
            ↻ Try Again
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Flash Number Recall Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
          gap: gridSize >= 7 ? '5px' : '8px',
          width: '100%',
          maxWidth: gridSize >= 7 ? '440px' : '410px',
          padding: '12px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {Array.from({ length: totalCells }, (_, idx) => {
          const val = positions[idx];
          const isCleared = val !== undefined && clearedNums.has(val);
          const isWrong = wrongCell === idx;
          const showNumber =
            val !== undefined &&
            !isCleared &&
            (phase === 'visible' || phase === 'round-fail' || phase === 'gameover');
          const showMaskedBox = val !== undefined && !isCleared && phase === 'hidden';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellTap(idx)}
              disabled={!val || isCleared || (phase !== 'visible' && phase !== 'hidden')}
              aria-label={showNumber ? `Number ${val}` : showMaskedBox ? 'Hidden number tile' : 'Empty'}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: gridSize >= 7 ? '7px' : '10px',
                border: isWrong
                  ? '2px solid #ef4444'
                  : showMaskedBox
                  ? '2px solid #eab308'
                  : showNumber
                  ? '2px solid #38bdf8'
                  : '1px solid #141c2e',
                background: isWrong
                  ? '#7f1d1d'
                  : showMaskedBox
                  ? 'linear-gradient(145deg, #eab308, #ca8a04)'
                  : showNumber
                  ? '#1e293b'
                  : '#0b1120',
                color: isWrong ? '#fecaca' : '#f8fafc',
                fontWeight: 800,
                fontSize: gridSize >= 7 ? '0.98rem' : gridSize === 6 ? '1.15rem' : '1.35rem',
                display: 'grid',
                placeItems: 'center',
                cursor: val && !isCleared && (phase === 'visible' || phase === 'hidden') ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              {showNumber ? val : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
