'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

const GLYPHS = ['◆', '★', '▲', '●', '⬢', '✦', '❖', '⚡', '☾', '☀'];
const COLORS = ['#38bdf8', '#f59e0b', '#22c55e', '#ec4899', '#a855f7', '#ef4444', '#14b8a6'];

interface TileItem {
  glyph: string;
  color: string;
}

interface ShiftLevel {
  size: number;
  before: TileItem[];
  after: TileItem[];
  changedIndices: number[];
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

function generateShiftLevel(levelNum: number): ShiftLevel {
  const size = levelNum <= 3 ? 3 : levelNum <= 9 ? 4 : levelNum <= 18 ? 5 : 6;
  const rng = mulberry32(levelNum * 15485863 + 8191);
  const total = size * size;

  const before: TileItem[] = Array.from({ length: total }, () => ({
    glyph: GLYPHS[Math.floor(rng() * GLYPHS.length)],
    color: COLORS[Math.floor(rng() * COLORS.length)],
  }));

  const after = before.map((t) => ({ ...t }));
  const shiftCount = levelNum >= 12 ? 2 : 1;
  const pool = Array.from({ length: total }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const changedIndices = pool.slice(0, shiftCount);

  changedIndices.forEach((idx) => {
    const orig = before[idx];
    if (rng() < 0.5) {
      let nextG = orig.glyph;
      while (nextG === orig.glyph) nextG = GLYPHS[Math.floor(rng() * GLYPHS.length)];
      after[idx] = { ...orig, glyph: nextG };
    } else {
      let nextC = orig.color;
      while (nextC === orig.color) nextC = COLORS[Math.floor(rng() * COLORS.length)];
      after[idx] = { ...orig, color: nextC };
    }
  });

  return { size, before, after, changedIndices };
}

export default function SpotTheShift({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => generateShiftLevel(levelNum), [levelNum]);
  const [phase, setPhase] = useState<'study' | 'shutter' | 'find' | 'won' | 'fail'>('study');
  const [found, setFound] = useState<number[]>([]);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [studyLeft, setStudyLeft] = useState(5);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const triggerShift = useCallback(() => {
    clearTimer();
    setPhase('shutter');
    soundEngine.play('tick');
    timerRef.current = setTimeout(() => {
      setPhase('find');
      soundEngine.play('pop');
    }, 520);
  }, [clearTimer]);

  useEffect(() => {
    if (phase !== 'study') return;
    if (studyLeft <= 0) {
      triggerShift();
      return;
    }
    const t = setTimeout(() => setStudyLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, studyLeft, triggerShift]);

  const loadLevel = useCallback(
    (nextNum: number) => {
      clearTimer();
      const safe = Math.max(1, nextNum);
      setLevelNum(safe);
      setFound([]);
      setWrongIdx(null);
      setStudyLeft(safe <= 3 ? 4 : safe <= 9 ? 6 : 8);
      setPhase('study');
      soundEngine.play('click');
    },
    [clearTimer]
  );

  const handleTileTap = (idx: number) => {
    if (phase !== 'find' || found.includes(idx)) return;
    if (level.changedIndices.includes(idx)) {
      const nextFound = [...found, idx];
      setFound(nextFound);
      setWrongIdx(null);
      if (nextFound.length === level.changedIndices.length) {
        setPhase('won');
        soundEngine.play('win');
        const score = levelNum * 115 + level.size * 35;
        onScore?.(score, 25 + Math.min(75, levelNum * 4));
      } else {
        soundEngine.play('success');
      }
    } else {
      setWrongIdx(idx);
      setPhase('fail');
      soundEngine.play('error');
    }
  };

  const activeTiles = phase === 'study' ? level.before : level.after;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({level.size}×{level.size})
          </span>
          <span>
            Shifts to Spot: <strong>{found.length}/{level.changedIndices.length}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button type="button" className="g-btn" disabled={levelNum <= 1} onClick={() => loadLevel(levelNum - 1)}>
            ← Prev
          </button>
          <button type="button" className="g-btn" onClick={() => loadLevel(levelNum + 1)}>
            Next Level →
          </button>
        </div>
      </div>

      {phase === 'study' && (
        <div className="g-banner">
          Memorize every icon &amp; color! Shifting in <strong>{studyLeft}s</strong>...
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={triggerShift}>
            I&apos;m Ready →
          </button>
        </div>
      )}
      {phase === 'shutter' && <div className="g-banner">Shifting board...</div>}
      {phase === 'find' && (
        <div className="g-banner">
          Tap the <strong>{level.changedIndices.length === 1 ? '1 tile' : '2 tiles'}</strong> whose shape or color changed!
        </div>
      )}
      {phase === 'won' && (
        <div className="g-banner win">
          Eagle Eye! Level #{levelNum} shift spotted!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}
      {phase === 'fail' && (
        <div className="g-banner lose">
          Wrong tile! The real shifted tile is outlined in amber.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum)}>
            Retry Level #{levelNum}
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Spot The Shift Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
          gap: level.size >= 6 ? '6px' : '10px',
          width: '100%',
          maxWidth: level.size <= 4 ? '370px' : '430px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {activeTiles.map((tile, idx) => {
          const isFound = found.includes(idx);
          const isMissed = phase === 'fail' && level.changedIndices.includes(idx);
          const isWrong = wrongIdx === idx;

          return (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'find' || isFound}
              onClick={() => handleTileTap(idx)}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '12px',
                border: isFound
                  ? '3px solid #22c55e'
                  : isMissed
                  ? '3px solid #f59e0b'
                  : isWrong
                  ? '3px solid #ef4444'
                  : '1px solid #23304a',
                background: phase === 'shutter' ? '#090d16' : '#141c2e',
                color: phase === 'shutter' ? 'transparent' : tile.color,
                fontSize: level.size >= 6 ? '1.35rem' : level.size === 5 ? '1.6rem' : '1.9rem',
                fontWeight: 900,
                display: 'grid',
                placeItems: 'center',
                cursor: phase === 'find' && !isFound ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              {phase === 'shutter' ? '' : tile.glyph}
            </button>
          );
        })}
      </div>
    </div>
  );
}
