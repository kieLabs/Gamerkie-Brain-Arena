'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface SchulteLevel {
  size: number;
  reverse: boolean;
  numbers: number[];
  parSeconds: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildSchulteLevel(levelNum: number): SchulteLevel {
  const size = levelNum <= 2 ? 3 : levelNum <= 6 ? 4 : levelNum <= 14 ? 5 : 6;
  const reverse = levelNum >= 4 && levelNum % 3 === 0;
  const rng = mulberry32(levelNum * 1103515245 + 99991);
  const total = size * size;
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
  }
  const parSeconds = Math.round(total * (reverse ? 1.55 : 1.25));
  return { size, reverse, numbers, parSeconds };
}

export default function SchulteFocusGrid({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => buildSchulteLevel(levelNum), [levelNum]);
  const total = level.size * level.size;

  const [expected, setExpected] = useState<number>(() => (level.reverse ? total : 1));
  const [started, setStarted] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrongNum, setWrongNum] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextL = buildSchulteLevel(safe);
    setLevelNum(safe);
    setExpected(nextL.reverse ? nextL.size * nextL.size : 1);
    setStarted(false);
    setElapsedMs(0);
    setMistakes(0);
    setWrongNum(null);
    setDone(false);
    soundEngine.play('click');
  }, []);

  useEffect(() => {
    if (!started || done) return;
    const startAt = performance.now() - elapsedMs;
    const iv = setInterval(() => {
      setElapsedMs(Math.round(performance.now() - startAt));
    }, 100);
    return () => clearInterval(iv);
  }, [done, started]);

  const handleTileTap = (num: number) => {
    if (done) return;
    if (!started) setStarted(true);
    setWrongNum(null);

    if (num === expected) {
      const isFinal = level.reverse ? num === 1 : num === total;
      if (isFinal) {
        setDone(true);
        soundEngine.play('win');
        const sec = Math.max(1, elapsedMs / 1000);
        const speedBonus = Math.max(0, Math.round((level.parSeconds - sec) * 20));
        const finalScore = Math.max(100, total * 20 + speedBonus + levelNum * 25 - mistakes * 25);
        onScore?.(finalScore, 22 + Math.min(70, levelNum * 4));
      } else {
        setExpected(level.reverse ? num - 1 : num + 1);
        soundEngine.play('pop');
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongNum(num);
      soundEngine.play('error');
    }
  };

  const secDisplay = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({level.size}×{level.size})
          </span>
          <span>
            Find Next: <strong style={{ fontSize: '1.15rem', color: '#fde047' }}>{done ? '✓' : expected}</strong>
          </span>
          <span>
            Time: <strong>{secDisplay}s</strong>
          </span>
        </div>

        <div className="g-controls">
          <button type="button" className="g-btn" disabled={levelNum <= 1} onClick={() => loadLevel(levelNum - 1)}>
            ← Prev
          </button>
          <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
            ↻ Retry
          </button>
          <button type="button" className="g-btn" onClick={() => loadLevel(levelNum + 1)}>
            Next Level →
          </button>
        </div>
      </div>

      {!done ? (
        <div className="g-banner">
          {level.reverse
            ? `REVERSE FOCUS DRILL: Keep eyes near center & tap ${total} down to 1!`
            : `PERIPHERAL FOCUS DRILL: Keep eyes near center & tap 1 up to ${total} fast!`}
        </div>
      ) : (
        <div className="g-banner win">
          Level #{levelNum} Cleared in <strong>{secDisplay}s</strong> (Par: {level.parSeconds}s • Mistakes: {mistakes})!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Schulte Focus Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
          gap: level.size >= 6 ? '6px' : '8px',
          width: '100%',
          maxWidth: level.size <= 4 ? '360px' : '430px',
          padding: '12px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {level.numbers.map((num, idx) => {
          const isCleared = level.reverse ? num > expected || done : num < expected || done;
          const isCenter = idx === Math.floor(total / 2);
          const isWrong = wrongNum === num;

          return (
            <button
              key={num}
              type="button"
              onClick={() => handleTileTap(num)}
              disabled={isCleared}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '10px',
                border: isWrong
                  ? '2px solid #ef4444'
                  : isCleared
                  ? '1px solid #1e293b'
                  : isCenter
                  ? '2px solid #f59e0b'
                  : '1px solid #334155',
                background: isWrong
                  ? '#7f1d1d'
                  : isCleared
                  ? 'rgba(34, 197, 94, 0.14)'
                  : '#141c2e',
                color: isCleared ? '#4ade80' : '#f8fafc',
                fontWeight: 900,
                fontSize: level.size >= 6 ? '1.1rem' : '1.4rem',
                cursor: isCleared ? 'default' : 'pointer',
                opacity: isCleared ? 0.45 : 1,
                padding: 0,
              }}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
