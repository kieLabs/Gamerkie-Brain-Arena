'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface RouteLevel {
  size: number;
  path: number[];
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

function generateRouteLevel(levelNum: number): RouteLevel {
  const size = levelNum <= 5 ? 4 : levelNum <= 14 ? 5 : 6;
  const targetLen = Math.min(size * size - 2, 5 + Math.floor((levelNum - 1) / 2));
  const rng = mulberry32(levelNum * 2147483629 + 77);

  for (let attempt = 0; attempt < 60; attempt++) {
    const start = Math.floor(rng() * size * size);
    const path = [start];
    const vis = new Set<number>([start]);

    while (path.length < targetLen) {
      const curr = path[path.length - 1];
      const r = Math.floor(curr / size);
      const c = curr % size;
      const nbrs: number[] = [];
      if (r > 0 && !vis.has((r - 1) * size + c)) nbrs.push((r - 1) * size + c);
      if (r < size - 1 && !vis.has((r + 1) * size + c)) nbrs.push((r + 1) * size + c);
      if (c > 0 && !vis.has(r * size + (c - 1))) nbrs.push(r * size + (c - 1));
      if (c < size - 1 && !vis.has(r * size + (c + 1))) nbrs.push(r * size + (c + 1));
      if (!nbrs.length) break;
      const pick = nbrs[Math.floor(rng() * nbrs.length)];
      path.push(pick);
      vis.add(pick);
    }

    if (path.length === targetLen) return { size, path };
  }

  return { size, path: [0, 1, 2, 2 + size, 1 + size] };
}

export default function RoutePathRecall({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => generateRouteLevel(levelNum), [levelNum]);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'recall' | 'won' | 'fail'>('idle');
  const [shownStep, setShownStep] = useState(-1);
  const [userPath, setUserPath] = useState<number[]>([]);
  const [wrongCell, setWrongCell] = useState<number | null>(null);
  const [replays, setReplays] = useState(2);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const animateRoute = useCallback(
    (lvl: RouteLevel) => {
      clearTimers();
      setPhase('showing');
      setShownStep(-1);
      setUserPath([lvl.path[0]]);
      setWrongCell(null);

      const stepMs = Math.max(240, 440 - lvl.path.length * 10);
      lvl.path.forEach((_, idx) => {
        const t = setTimeout(() => {
          setShownStep(idx);
          soundEngine.play('tone', 300 + idx * 32);
        }, 280 + idx * stepMs);
        timersRef.current.push(t);
      });

      const tDone = setTimeout(() => {
        setShownStep(-1);
        setPhase('recall');
        soundEngine.play('tick');
      }, 280 + lvl.path.length * stepMs + 550);
      timersRef.current.push(tDone);
    },
    [clearTimers]
  );

  const loadLevel = useCallback(
    (nextNum: number, autoPlay = true) => {
      const safe = Math.max(1, nextNum);
      const nextL = generateRouteLevel(safe);
      setLevelNum(safe);
      setReplays(2);
      setWrongCell(null);
      if (autoPlay) {
        animateRoute(nextL);
      } else {
        clearTimers();
        setPhase('idle');
        setShownStep(-1);
        setUserPath([]);
      }
    },
    [animateRoute, clearTimers]
  );

  const handleTileTap = (idx: number) => {
    if (phase !== 'recall') return;
    const expectedIdx = level.path[userPath.length];
    if (idx === expectedIdx) {
      const nextPath = [...userPath, idx];
      setUserPath(nextPath);
      setWrongCell(null);
      if (nextPath.length === level.path.length) {
        setPhase('won');
        soundEngine.play('win');
        const score = levelNum * 110 + level.path.length * 30;
        onScore?.(score, 25 + Math.min(75, levelNum * 4));
      } else {
        soundEngine.play('pop');
      }
    } else {
      setWrongCell(idx);
      setPhase('fail');
      soundEngine.play('error');
    }
  };

  const handleReplay = () => {
    if (phase !== 'recall' || replays <= 0) return;
    setReplays((r) => r - 1);
    animateRoute(level);
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({level.size}×{level.size})
          </span>
          <span>
            Route Steps: <strong>{phase === 'recall' || phase === 'won' ? `${userPath.length}/${level.path.length}` : level.path.length}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button type="button" className="g-btn" disabled={levelNum <= 1} onClick={() => loadLevel(levelNum - 1, true)}>
            ← Prev
          </button>
          <button type="button" className="g-btn" onClick={() => loadLevel(levelNum + 1, true)}>
            Next Level →
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn primary" onClick={() => animateRoute(level)}>
          {phase === 'idle' ? '▶ Watch Route' : '↻ Retry Level'}
        </button>
        <button type="button" className="g-btn" disabled={phase !== 'recall' || replays <= 0} onClick={handleReplay}>
          👁 Replay Path ({replays})
        </button>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Tap <strong>Watch Route</strong> to see the glowing cyan path animate from Start (S) to End (E), then retrace it step by step!
        </div>
      )}
      {phase === 'showing' && <div className="g-banner">Watch the glowing path carefully...</div>}
      {phase === 'recall' && (
        <div className="g-banner">
          Retrace the exact route from <strong>S</strong>! ({level.path.length - userPath.length} steps left)
        </div>
      )}
      {phase === 'won' && (
        <div className="g-banner win">
          Level #{levelNum} Route Mastered!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1, true)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}
      {phase === 'fail' && (
        <div className="g-banner lose">
          Off the route! Correct trail shown in amber.{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => animateRoute(level)}>
            Retry Level #{levelNum}
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Route Path Recall Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
          gap: '8px',
          width: '100%',
          maxWidth: level.size <= 4 ? '360px' : '420px',
          padding: '12px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {Array.from({ length: level.size * level.size }, (_, idx) => {
          const pathPos = level.path.indexOf(idx);
          const isStart = idx === level.path[0];
          const isEnd = idx === level.path[level.path.length - 1];
          const isAnimLit = phase === 'showing' && pathPos !== -1 && pathPos <= shownStep;
          const isAnimHead = phase === 'showing' && pathPos === shownStep;
          const isUserLit = (phase === 'recall' || phase === 'won') && userPath.includes(idx);
          const isRevealFail = phase === 'fail' && pathPos !== -1;
          const isWrong = wrongCell === idx;

          return (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'recall' || isUserLit}
              onClick={() => handleTileTap(idx)}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '10px',
                border: isWrong
                  ? '2px solid #ef4444'
                  : isAnimHead
                  ? '2px solid #ffffff'
                  : isAnimLit || isUserLit
                  ? '2px solid #38bdf8'
                  : isRevealFail
                  ? '2px solid #f59e0b'
                  : isStart
                  ? '2px solid #22c55e'
                  : '1px solid #23304a',
                background: isWrong
                  ? '#7f1d1d'
                  : isAnimHead
                  ? '#38bdf8'
                  : isAnimLit || isUserLit
                  ? 'rgba(56, 189, 248, 0.28)'
                  : isRevealFail
                  ? 'rgba(245, 158, 11, 0.24)'
                  : '#141c2e',
                color: isAnimHead ? '#090d16' : '#f8fafc',
                fontWeight: 900,
                fontSize: '1.05rem',
                cursor: phase === 'recall' && !isUserLit ? 'pointer' : 'default',
                display: 'grid',
                placeItems: 'center',
                padding: 0,
              }}
            >
              {isStart ? 'S' : (isEnd && (phase === 'showing' || phase === 'won' || phase === 'fail')) ? 'E' : isRevealFail ? pathPos + 1 : isUserLit ? userPath.indexOf(idx) + 1 : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
