'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type Dir = 0 | 1 | 2 | 3; // 0: Right, 1: Down, 2: Left, 3: Up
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

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

function traceLaser(level: LaserLevel, mirrorStates: Record<string, MirrorType>) {
  const wallSet = new Set(level.walls.map(([r, c]) => posKey(r, c)));
  const targetSet = new Set(level.targets.map(([r, c]) => posKey(r, c)));
  const hitTargets = new Set<string>();
  const segments: { x1: number; y1: number; x2: number; y2: number }[] = [];

  let r = level.emitter.r;
  let c = level.emitter.c;
  let dir: Dir = level.emitter.dir;
  const visited = new Set<string>();

  for (let step = 0; step < 96; step++) {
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

    if (targetSet.has(nKey)) hitTargets.add(nKey);
    if (nr === level.emitter.r && nc === level.emitter.c) break;

    const mirror = mirrorStates[nKey];
    r = nr;
    c = nc;
    if (mirror) dir = reflect(dir, mirror);
  }

  const solved = level.targets.every(([tr, tc]) => hitTargets.has(posKey(tr, tc)));
  return { segments, hitTargets, solved };
}

function generateProceduralLaserLevel(levelNum: number): LaserLevel {
  const rng = mulberry32(levelNum * 1597334677 + 42);
  const size = levelNum < 14 ? 6 : levelNum < 22 ? 7 : 8;
  const targetMirrorCount = Math.min(8, 4 + Math.floor((levelNum - 9) / 3));

  for (let attempt = 0; attempt < 90; attempt++) {
    const side = Math.floor(rng() * 4);
    let er = 0;
    let ec = 0;
    let edir: Dir = 0;
    if (side === 0) {
      er = 1 + Math.floor(rng() * (size - 2));
      ec = 0;
      edir = 0;
    } else if (side === 1) {
      er = 0;
      ec = 1 + Math.floor(rng() * (size - 2));
      edir = 1;
    } else if (side === 2) {
      er = 1 + Math.floor(rng() * (size - 2));
      ec = size - 1;
      edir = 2;
    } else {
      er = size - 1;
      ec = 1 + Math.floor(rng() * (size - 2));
      edir = 3;
    }

    let r = er;
    let c = ec;
    let d: Dir = edir;
    const mirrorMap = new Map<string, MirrorDef>();
    const beamCells = new Set<string>();
    let ok = true;

    for (let m = 0; m < targetMirrorCount; m++) {
      const cands: { mr: number; mc: number; opts: { mt: MirrorType; nd: Dir }[] }[] = [];
      let tr = r;
      let tc = c;
      for (let step = 1; step < size; step++) {
        tr += DR[d];
        tc += DC[d];
        if (tr < 0 || tr >= size || tc < 0 || tc >= size) break;
        if ((tr === er && tc === ec) || mirrorMap.has(posKey(tr, tc))) break;

        const opts: { mt: MirrorType; nd: Dir }[] = [];
        for (const mt of ['/', '\\'] as MirrorType[]) {
          const nd = reflect(d, mt);
          const nr1 = tr + DR[nd];
          const nc1 = tc + DC[nd];
          const nr2 = tr + 2 * DR[nd];
          const nc2 = tc + 2 * DC[nd];
          if (
            nr1 >= 0 &&
            nr1 < size &&
            nc1 >= 0 &&
            nc1 < size &&
            !(nr1 === er && nc1 === ec) &&
            !mirrorMap.has(posKey(nr1, nc1)) &&
            nr2 >= 0 &&
            nr2 < size &&
            nc2 >= 0 &&
            nc2 < size
          ) {
            opts.push({ mt, nd });
          }
        }
        if (opts.length) cands.push({ mr: tr, mc: tc, opts });
      }

      if (!cands.length) {
        ok = false;
        break;
      }

      const pick = cands[Math.floor(rng() * cands.length)];
      const opt = pick.opts[Math.floor(rng() * pick.opts.length)];

      let cr = r + DR[d];
      let cc = c + DC[d];
      while (cr !== pick.mr || cc !== pick.mc) {
        beamCells.add(posKey(cr, cc));
        cr += DR[d];
        cc += DC[d];
      }

      const flipped: MirrorType = opt.mt === '/' ? '\\' : '/';
      mirrorMap.set(posKey(pick.mr, pick.mc), {
        r: pick.mr,
        c: pick.mc,
        initial: rng() < 0.72 ? flipped : opt.mt,
        solution: opt.mt,
      });

      r = pick.mr;
      c = pick.mc;
      d = opt.nd;
    }

    if (!ok || mirrorMap.size < 3) continue;

    // Collect exit tail cells
    const tail: [number, number][] = [];
    let cr = r + DR[d];
    let cc = c + DC[d];
    while (
      cr >= 0 &&
      cr < size &&
      cc >= 0 &&
      cc < size &&
      !(cr === er && cc === ec) &&
      !mirrorMap.has(posKey(cr, cc))
    ) {
      tail.push([cr, cc]);
      beamCells.add(posKey(cr, cc));
      cr += DR[d];
      cc += DC[d];
    }

    if (!tail.length) continue;

    const availTargets = Array.from(beamCells)
      .filter((k) => !mirrorMap.has(k) && k !== posKey(er, ec))
      .map((k) => k.split(',').map(Number) as [number, number]);

    if (availTargets.length < 2) continue;

    const firstTarget = tail[Math.floor(rng() * tail.length)];
    const rest = availTargets
      .filter(([tr, tc]) => !(tr === firstTarget[0] && tc === firstTarget[1]))
      .sort(() => rng() - 0.5);
    const tCount = Math.min(availTargets.length, 3 + (levelNum % 3));
    const targets: [number, number][] = [firstTarget, ...rest.slice(0, tCount - 1)];

    // Add 3-5 decorative walls strictly outside the beam path
    const walls: [number, number][] = [];
    const wallCandidates: [number, number][] = [];
    for (let wr = 0; wr < size; wr++) {
      for (let wc = 0; wc < size; wc++) {
        const k = posKey(wr, wc);
        if (!beamCells.has(k) && !mirrorMap.has(k) && k !== posKey(er, ec)) {
          wallCandidates.push([wr, wc]);
        }
      }
    }
    wallCandidates.sort(() => rng() - 0.5);
    walls.push(...wallCandidates.slice(0, Math.min(5, wallCandidates.length)));

    const mirrors = Array.from(mirrorMap.values());
    // Ensure at least 2 mirrors are scrambled away from solution
    if (mirrors.filter((m) => m.initial !== m.solution).length < 2) {
      mirrors[0].initial = mirrors[0].solution === '/' ? '\\' : '/';
      mirrors[mirrors.length - 1].initial = mirrors[mirrors.length - 1].solution === '/' ? '\\' : '/';
    }

    const candidate: LaserLevel = {
      name: `Optics Lab #${levelNum}`,
      size,
      emitter: { r: er, c: ec, dir: edir },
      targets,
      walls,
      mirrors,
    };

    const solState: Record<string, MirrorType> = {};
    const initState: Record<string, MirrorType> = {};
    mirrors.forEach((m) => {
      solState[posKey(m.r, m.c)] = m.solution;
      initState[posKey(m.r, m.c)] = m.initial;
    });

    if (traceLaser(candidate, solState).solved && !traceLaser(candidate, initState).solved) {
      return candidate;
    }
  }

  // Safe fallback
  return { ...LEVELS[(levelNum - 1) % LEVELS.length], name: `Optics Lab #${levelNum}` };
}

function getLevelByNumber(levelNum: number): LaserLevel {
  if (levelNum <= LEVELS.length) return LEVELS[levelNum - 1];
  return generateProceduralLaserLevel(levelNum);
}

function initialMirrorMap(level: LaserLevel): Record<string, MirrorType> {
  const map: Record<string, MirrorType> = {};
  level.mirrors.forEach((m) => (map[posKey(m.r, m.c)] = m.initial));
  return map;
}

export default function LaserPrismOptics({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => getLevelByNumber(levelNum), [levelNum]);
  const [mirrorStates, setMirrorStates] = useState<Record<string, MirrorType>>(() =>
    initialMirrorMap(LEVELS[0])
  );
  const [rotations, setRotations] = useState(0);
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [awardedLevels, setAwardedLevels] = useState<Set<number>>(() => new Set());

  const loadLevel = (nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextLvl = getLevelByNumber(safe);
    setLevelNum(safe);
    setMirrorStates(initialMirrorMap(nextLvl));
    setRotations(0);
    setHintKey(null);
    soundEngine.play('click');
  };

  const trace = useMemo(() => traceLaser(level, mirrorStates), [level, mirrorStates]);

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

    if (traceLaser(level, nextMap).solved) {
      soundEngine.play('win');
      if (!awardedLevels.has(levelNum)) {
        setAwardedLevels((prev) => new Set(prev).add(levelNum));
        const score = Math.max(150, levelNum * 160 - Math.max(0, nextRot - level.mirrors.length) * 15);
        onScore?.(score, 30 + Math.min(80, levelNum * 5));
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
            Stage: <strong>#{levelNum} / ∞ ({level.name})</strong>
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
            disabled={levelNum <= 1}
            onClick={() => loadLevel(levelNum - 1)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="g-btn"
            onClick={() => loadLevel(levelNum + 1)}
          >
            Next Level →
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Mirror Hint
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Reset Optics
        </button>
      </div>

      {trace.solved && (
        <div className="g-banner win">
          Stage #{levelNum} All Optical Cores Energized!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel(levelNum + 1)}
          >
            Next Chamber #{levelNum + 1} →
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
                    <span style={{ color: '#34d399', fontWeight: 900, fontSize: '1.1rem' }}>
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
