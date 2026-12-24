'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type Dir = 0 | 1 | 2 | 3;
type MirrorType = '/' | '\\';

interface MirrorDef {
  r: number;
  c: number;
  initial: MirrorType;
  solution: MirrorType;
}

interface LaserLevel {
  name: string;
  size: number;
  emitter: { r: number; c: number; dir: Dir };
  targets: [number, number][];
  walls: [number, number][];
  mirrors: MirrorDef[];
}

const LEVELS: LaserLevel[] = [
  {
    name: 'First Bounce',
    size: 6,
    emitter: { r: 4, c: 0, dir: 0 },
    targets: [[1, 1]],
    walls: [[4, 5], [1, 0], [2, 2]],
    mirrors: [
      { r: 4, c: 4, initial: '\\', solution: '/' },
      { r: 1, c: 4, initial: '/', solution: '\\' },
    ],
  },
  {
    name: 'Twin Crystals',
    size: 6,
    emitter: { r: 0, c: 1, dir: 1 },
    targets: [[3, 1], [2, 4], [1, 2]],
    walls: [[3, 3], [4, 2]],
    mirrors: [
      { r: 5, c: 1, initial: '/', solution: '\\' },
      { r: 5, c: 4, initial: '\\', solution: '/' },
      { r: 1, c: 4, initial: '/', solution: '\\' },
    ],
  },
  {
    name: 'Z-Corridor',
    size: 6,
    emitter: { r: 5, c: 0, dir: 0 },
    targets: [[2, 3], [4, 5], [5, 4]],
    walls: [[5, 3], [0, 2], [1, 4]],
    mirrors: [
      { r: 5, c: 2, initial: '\\', solution: '/' },
      { r: 2, c: 2, initial: '\\', solution: '/' },
      { r: 2, c: 5, initial: '/', solution: '\\' },
      { r: 5, c: 5, initial: '\\', solution: '/' },
    ],
  },
  {
    name: 'Perimeter Loop',
    size: 6,
    emitter: { r: 0, c: 0, dir: 0 },
    targets: [[0, 2], [3, 5], [3, 1], [2, 3]],
    walls: [[2, 4], [3, 3], [1, 2]],
    mirrors: [
      { r: 0, c: 5, initial: '/', solution: '\\' },
      { r: 5, c: 5, initial: '\\', solution: '/' },
      { r: 5, c: 1, initial: '/', solution: '\\' },
      { r: 2, c: 1, initial: '\\', solution: '/' },
    ],
  },
  {
    name: 'Crossfire Lab',
    size: 6,
    emitter: { r: 3, c: 0, dir: 0 },
    targets: [[1, 2], [4, 1], [0, 3]],
    walls: [[0, 0], [0, 5], [4, 5], [2, 2]],
    mirrors: [
      { r: 3, c: 4, initial: '\\', solution: '/' },
      { r: 1, c: 4, initial: '/', solution: '\\' },
      { r: 1, c: 1, initial: '\\', solution: '/' },
      { r: 5, c: 1, initial: '/', solution: '\\' },
      { r: 5, c: 3, initial: '\\', solution: '/' },
    ],
  },
  {
    name: 'Spiral Vault',
    size: 7,
    emitter: { r: 0, c: 3, dir: 1 },
    targets: [[3, 3], [3, 1], [1, 4], [4, 5], [3, 0]],
    walls: [[2, 2], [4, 4], [0, 6], [2, 6]],
    mirrors: [
      { r: 5, c: 3, initial: '\\', solution: '/' },
      { r: 5, c: 1, initial: '/', solution: '\\' },
      { r: 1, c: 1, initial: '\\', solution: '/' },
      { r: 1, c: 5, initial: '/', solution: '\\' },
      { r: 6, c: 5, initial: '\\', solution: '/' },
      { r: 6, c: 0, initial: '/', solution: '\\' },
    ],
  },
  {
    name: 'Diamond Chamber',
    size: 7,
    emitter: { r: 3, c: 0, dir: 0 },
    targets: [[1, 3], [3, 5], [5, 3], [4, 4], [4, 6]],
    walls: [[0, 0], [0, 6], [6, 0], [6, 6], [2, 4]],
    mirrors: [
      { r: 3, c: 2, initial: '\\', solution: '/' },
      { r: 1, c: 2, initial: '\\', solution: '/' },
      { r: 1, c: 5, initial: '/', solution: '\\' },
      { r: 5, c: 5, initial: '\\', solution: '/' },
      { r: 5, c: 2, initial: '/', solution: '\\' },
      { r: 4, c: 2, initial: '\\', solution: '/' },
    ],
  },
  {
    name: 'Quantum Relay',
    size: 7,
    emitter: { r: 6, c: 1, dir: 3 },
    targets: [[5, 1], [2, 3], [5, 6], [1, 4], [4, 5]],
    walls: [[1, 0], [5, 0], [3, 3], [1, 5]],
    mirrors: [
      { r: 2, c: 1, initial: '\\', solution: '/' },
      { r: 2, c: 6, initial: '/', solution: '\\' },
      { r: 6, c: 6, initial: '\\', solution: '/' },
      { r: 6, c: 4, initial: '/', solution: '\\' },
      { r: 0, c: 4, initial: '/', solution: '\\' },
      { r: 0, c: 2, initial: '\\', solution: '/' },
      { r: 4, c: 2, initial: '/', solution: '\\' },
    ],
  },
];

const DR = [0, 1, 0, -1];
const DC = [1, 0, -1, 0];

function reflect(dir: Dir, mirror: MirrorType): Dir {
  if (mirror === '/') {
    const map: Record<Dir, Dir> = { 0: 3, 3: 0, 1: 2, 2: 1 };
    return map[dir];
  }
  const map: Record<Dir, Dir> = { 0: 1, 1: 0, 2: 3, 3: 2 };
  return map[dir];
}

function posKey(r: number, c: number) {
  return `${r},${c}`;
}

export default function LaserPrismOptics({ onScore }: GameComponentProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [mirrorStates, setMirrorStates] = useState<Record<string, MirrorType>>(() => {
    const map: Record<string, MirrorType> = {};
    LEVELS[0].mirrors.forEach((m) => (map[posKey(m.r, m.c)] = m.initial));
    return map;
  });
  const [rotations, setRotations] = useState(0);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [awardedLevels, setAwardedLevels] = useState<Set<number>>(() => new Set());

  const level = LEVELS[levelIdx];

  const loadLevel = (idx: number) => {
    const next = LEVELS[idx];
    const map: Record<string, MirrorType> = {};
    next.mirrors.forEach((m) => (map[posKey(m.r, m.c)] = m.initial));
    setLevelIdx(idx);
    setMirrorStates(map);
    setRotations(0);
    setHintKey(null);
    soundEngine.play('click');
  };

  const trace = useMemo(() => {
    const wallSet = new Set(level.walls.map(([r, c]) => posKey(r, c)));
    const targetSet = new Set(level.targets.map(([r, c]) => posKey(r, c)));
    const hitTargets = new Set<string>();
    const segments: { x1: number; y1: number; x2: number; y2: number }[] = [];

    let r = level.emitter.r;
    let c = level.emitter.c;
    let dir: Dir = level.emitter.dir;
    const visited = new Set<string>();

    for (let step = 0; step < 80; step++) {
      const stateKey = `${r},${c},${dir}`;
      if (visited.has(stateKey)) break;
      visited.add(stateKey);

      const nr = r + DR[dir];
      const nc = c + DC[dir];

      if (nr < 0 || nr >= level.size || nc < 0 || nc >= level.size) {
        segments.push({
          x1: c + 0.5,
          y1: r + 0.5,
          x2: c + 0.5 + DC[dir] * 0.5,
          y2: r + 0.5 + DR[dir] * 0.5,
        });
        break;
      }

      const nKey = posKey(nr, nc);
      if (wallSet.has(nKey)) {
        segments.push({
          x1: c + 0.5,
          y1: r + 0.5,
          x2: c + 0.5 + DC[dir] * 0.5,
          y2: r + 0.5 + DR[dir] * 0.5,
        });
        break;
      }

      segments.push({ x1: c + 0.5, y1: r + 0.5, x2: nc + 0.5, y2: nr + 0.5 });

      if (targetSet.has(nKey)) {
        hitTargets.add(nKey);
      }

      if (nr === level.emitter.r && nc === level.emitter.c) break;

      const mirror = mirrorStates[nKey];
      r = nr;
      c = nc;
      if (mirror) {
        dir = reflect(dir, mirror);
      }
    }

    const solved = level.targets.every(([tr, tc]) => hitTargets.has(posKey(tr, tc)));
    return { segments, hitTargets, solved };
  }, [level, mirrorStates]);

  const handleMirrorTap = (r: number, c: number) => {
    const key = posKey(r, c);
    if (!mirrorStates[key]) return;
    setHintKey(null);
    const nextMap: Record<string, MirrorType> = {
      ...mirrorStates,
      [key]: mirrorStates[key] === '/' ? '\\' : '/',
    };
    const nextRot = rotations + 1;
    setMirrorStates(nextMap);
    setRotations(nextRot);

    const allCorrect = level.mirrors.every((m) => nextMap[posKey(m.r, m.c)] === m.solution);
    if (allCorrect) {
      soundEngine.play('win');
      if (!awardedLevels.has(levelIdx)) {
        setAwardedLevels((prev) => new Set(prev).add(levelIdx));
        const score = Math.max(150, (levelIdx + 1) * 180 - Math.max(0, nextRot - level.mirrors.length) * 15);
        onScore?.(score, 30 + levelIdx * 6);
      }
    } else {
      soundEngine.play('pop');
    }
  };

  const handleHint = () => {
    const mismatch = level.mirrors.find((m) => mirrorStates[posKey(m.r, m.c)] !== m.solution);
    if (mismatch) {
      setHintKey(posKey(mismatch.r, mismatch.c));
      soundEngine.play('success');
    }
  };

  const wallSet = useMemo(() => new Set(level.walls.map(([r, c]) => posKey(r, c))), [level]);
  const targetSet = useMemo(() => new Set(level.targets.map(([r, c]) => posKey(r, c))), [level]);

  const arrowChar = ['→', '↓', '←', '↑'][level.emitter.dir];

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Stage: <strong>{levelIdx + 1}/{LEVELS.length} ({level.name})</strong>
          </span>
          <span>
            Cores Lit: <strong>{trace.hitTargets.size}/{level.targets.length}</strong>
          </span>
          <span>
            Rotations: <strong>{rotations}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className="g-btn"
            onClick={() => loadLevel((levelIdx - 1 + LEVELS.length) % LEVELS.length)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="g-btn"
            onClick={() => loadLevel((levelIdx + 1) % LEVELS.length)}
          >
            Next →
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Mirror Hint
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelIdx)}>
          ↻ Reset Optics
        </button>
      </div>

      {trace.solved && (
        <div className="g-banner win">
          All Optical Cores Energized!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel((levelIdx + 1) % LEVELS.length)}
          >
            Next Chamber →
          </button>
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '430px',
          aspectRatio: '1 / 1',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          padding: '10px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${level.size}, 1fr)`,
              gridTemplateRows: `repeat(${level.size}, 1fr)`,
              gap: '4px',
              width: '100%',
              height: '100%',
            }}
          >
            {Array.from({ length: level.size * level.size }, (_, idx) => {
              const r = Math.floor(idx / level.size);
              const c = idx % level.size;
              const key = posKey(r, c);
              const isEmitter = r === level.emitter.r && c === level.emitter.c;
              const isWall = wallSet.has(key);
              const isTarget = targetSet.has(key);
              const isHit = trace.hitTargets.has(key);
              const mirror = mirrorStates[key];
              const isHint = hintKey === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => mirror && handleMirrorTap(r, c)}
                  disabled={!mirror}
                  aria-label={
                    isEmitter
                      ? 'Laser Emitter'
                      : mirror
                      ? `Rotatable mirror at row ${r + 1} column ${c + 1}`
                      : isTarget
                      ? 'Target Crystal'
                      : 'Grid Cell'
                  }
                  style={{
                    position: 'relative',
                    borderRadius: '8px',
                    border: isHint
                      ? '2px solid #f59e0b'
                      : mirror
                      ? '1px solid #38bdf8'
                      : isWall
                      ? '1px solid #475569'
                      : '1px solid #1e293b',
                    background: isWall
                      ? 'repeating-linear-gradient(45deg, #1e293b, #1e293b 6px, #0f172a 6px, #0f172a 12px)'
                      : isEmitter
                      ? 'rgba(16, 185, 129, 0.22)'
                      : mirror
                      ? 'rgba(56, 189, 248, 0.12)'
                      : '#0f172a',
                    cursor: mirror ? 'pointer' : 'default',
                    display: 'grid',
                    placeItems: 'center',
                    padding: 0,
                    zIndex: 2,
                  }}
                >
                  {isEmitter && (
                    <span style={{ color: '#34d399', fontWeight: 900, fontSize: '1.15rem' }}>
                      {arrowChar}
                    </span>
                  )}
                  {isTarget && (
                    <span
                      style={{
                        width: '52%',
                        height: '52%',
                        borderRadius: '50%',
                        border: `2px solid ${isHit ? '#34d399' : '#64748b'}`,
                        background: isHit ? '#10b981' : 'rgba(100,116,139,0.2)',
                        boxShadow: isHit ? '0 0 14px #10b981' : 'none',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <svg
            viewBox={`0 0 ${level.size} ${level.size}`}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 3,
            }}
          >
            {trace.segments.map((seg, i) => (
              <g key={i}>
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#10b981"
                  strokeWidth={0.14}
                  strokeOpacity={0.35}
                  strokeLinecap="round"
                />
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#6ee7b7"
                  strokeWidth={0.055}
                  strokeLinecap="round"
                />
              </g>
            ))}

            {level.mirrors.map((m) => {
              const ori = mirrorStates[posKey(m.r, m.c)];
              const pad = 0.22;
              const x1 = m.c + pad;
              const y1 = ori === '/' ? m.r + 1 - pad : m.r + pad;
              const x2 = m.c + 1 - pad;
              const y2 = ori === '/' ? m.r + pad : m.r + 1 - pad;
              return (
                <line
                  key={posKey(m.r, m.c)}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#38bdf8"
                  strokeWidth={0.11}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </div>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap any cyan mirror cell to flip its angle (/ or \) until the green beam passes through every crystal core.
      </small>
    </div>
  );
}
