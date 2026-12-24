'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface SokoLevel {
  size: number;
  walls: Set<string>;
  goals: Set<string>;
  startCrates: [number, number][];
  startPlayer: [number, number];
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

function posKey(r: number, c: number) {
  return `${r},${c}`;
}

function generateSokoLevel(levelNum: number): SokoLevel {
  const size = levelNum <= 6 ? 6 : levelNum <= 18 ? 7 : 8;
  const crateCount = levelNum <= 4 ? 2 : levelNum <= 14 ? 3 : 4;
  const rng = mulberry32(levelNum * 2246822519 + 303);

  for (let attempt = 0; attempt < 50; attempt++) {
    const walls = new Set<string>();
    for (let i = 0; i < size; i++) {
      walls.add(posKey(0, i));
      walls.add(posKey(size - 1, i));
      walls.add(posKey(i, 0));
      walls.add(posKey(i, size - 1));
    }

    const inner: [number, number][] = [];
    for (let r = 1; r < size - 1; r++) {
      for (let c = 1; c < size - 1; c++) inner.push([r, c]);
    }
    for (let i = inner.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [inner[i], inner[j]] = [inner[j], inner[i]];
    }

    const maxWalls = Math.min(4, 1 + Math.floor(levelNum / 5));
    for (let wi = 0; wi < maxWalls && wi < inner.length; wi++) {
      const [wr, wc] = inner[wi];
      const wk = posKey(wr, wc);
      walls.add(wk);

      const floors = inner.filter(([r, c]) => !walls.has(posKey(r, c)));
      const vis = new Set<string>([posKey(floors[0][0], floors[0][1])]);
      const q: [number, number][] = [floors[0]];
      while (q.length) {
        const [cr, cc] = q.shift()!;
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nk = posKey(cr + dr, cc + dc);
          if (!walls.has(nk) && !vis.has(nk)) {
            vis.add(nk);
            q.push([cr + dr, cc + dc]);
          }
        }
      }
      if (vis.size !== floors.length) walls.delete(wk);
    }

    const floors = inner.filter(([r, c]) => !walls.has(posKey(r, c)));
    for (let i = floors.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [floors[i], floors[j]] = [floors[j], floors[i]];
    }
    if (floors.length < crateCount + 3) continue;

    const goalList = floors.slice(0, crateCount);
    const goals = new Set<string>(goalList.map(([r, c]) => posKey(r, c)));
    const crates: [number, number][] = goalList.map(([r, c]) => [r, c]);
    let player: [number, number] = floors[crateCount];

    const pullTarget = 10 + Math.min(22, levelNum);
    let pulls = 0;

    for (let step = 0; step < pullTarget * 10 && pulls < pullTarget; step++) {
      const cSet = new Set(crates.map(([r, c]) => posKey(r, c)));
      const vis = new Set<string>([posKey(player[0], player[1])]);
      const q: [number, number][] = [player];
      while (q.length) {
        const [cr, cc] = q.shift()!;
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nk = posKey(cr + dr, cc + dc);
          if (!walls.has(nk) && !cSet.has(nk) && !vis.has(nk)) {
            vis.add(nk);
            q.push([cr + dr, cc + dc]);
          }
        }
      }

      const cands: { ci: number; newCrate: [number, number]; newPlayer: [number, number] }[] = [];
      crates.forEach(([br, bc], ci) => {
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const pr = br + dr;
          const pc = bc + dc;
          const p2r = pr + dr;
          const p2c = pc + dc;
          if (vis.has(posKey(pr, pc)) && !walls.has(posKey(p2r, p2c)) && !cSet.has(posKey(p2r, p2c))) {
            cands.push({ ci, newCrate: [pr, pc], newPlayer: [p2r, p2c] });
          }
        }
      });

      if (!cands.length) break;
      const pick = cands[Math.floor(rng() * cands.length)];
      crates[pick.ci] = pick.newCrate;
      player = pick.newPlayer;
      pulls++;
    }

    const allOnGoals = crates.every(([r, c]) => goals.has(posKey(r, c)));
    if (!allOnGoals && pulls >= 5) {
      return { size, walls, goals, startCrates: crates, startPlayer: player };
    }
  }

  // Fallback guaranteed solvable room
  const w = new Set<string>();
  for (let i = 0; i < 6; i++) {
    w.add(posKey(0, i)); w.add(posKey(5, i)); w.add(posKey(i, 0)); w.add(posKey(i, 5));
  }
  return {
    size: 6,
    walls: w,
    goals: new Set([posKey(1, 4), posKey(4, 4)]),
    startCrates: [[2, 3], [3, 3]],
    startPlayer: [2, 1],
  };
}

interface SokoState {
  player: [number, number];
  crates: [number, number][];
}

export default function NeonCratePush({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => generateSokoLevel(levelNum), [levelNum]);
  const [player, setPlayer] = useState<[number, number]>(() => level.startPlayer);
  const [crates, setCrates] = useState<[number, number][]>(() => level.startCrates);
  const [history, setHistory] = useState<SokoState[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextL = generateSokoLevel(safe);
    setLevelNum(safe);
    setPlayer(nextL.startPlayer);
    setCrates(nextL.startCrates);
    setHistory([]);
    setMoves(0);
    setWon(false);
    soundEngine.play('click');
  }, []);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (won) return;
      const nr = player[0] + dr;
      const nc = player[1] + dc;
      const nKey = posKey(nr, nc);
      if (level.walls.has(nKey)) return;

      const crateIdx = crates.findIndex(([cr, cc]) => cr === nr && cc === nc);
      const nextCrates = crates.map(([r, c]) => [r, c] as [number, number]);

      if (crateIdx !== -1) {
        const br = nr + dr;
        const bc = nc + dc;
        const bKey = posKey(br, bc);
        if (level.walls.has(bKey) || crates.some(([cr, cc]) => cr === br && cc === bc)) {
          soundEngine.play('error');
          return;
        }
        nextCrates[crateIdx] = [br, bc];
      }

      setHistory((h) => [...h.slice(-60), { player, crates }]);
      setPlayer([nr, nc]);
      setCrates(nextCrates);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      const allLocked = nextCrates.every(([r, c]) => level.goals.has(posKey(r, c)));
      if (allLocked) {
        setWon(true);
        soundEngine.play('win');
        const score = Math.max(120, levelNum * 140 + 180 - nextMoves * 2);
        onScore?.(score, 30 + Math.min(75, levelNum * 5));
      } else {
        soundEngine.play(crateIdx !== -1 ? 'pop' : 'click');
      }
    },
    [crates, level.goals, level.walls, levelNum, moves, onScore, player, won]
  );

  const handleUndo = () => {
    if (!history.length || won) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setPlayer(prev.player);
    setCrates(prev.crates);
    setMoves((m) => Math.max(0, m - 1));
    soundEngine.play('click');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (won) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || k === 'w') { e.preventDefault(); move(-1, 0); }
      else if (e.key === 'ArrowDown' || k === 's') { e.preventDefault(); move(1, 0); }
      else if (e.key === 'ArrowLeft' || k === 'a') { e.preventDefault(); move(0, -1); }
      else if (e.key === 'ArrowRight' || k === 'd') { e.preventDefault(); move(0, 1); }
      else if (k === 'z') handleUndo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move, won]);

  const crateSet = useMemo(() => new Set(crates.map(([r, c]) => posKey(r, c))), [crates]);
  const lockedCount = crates.filter(([r, c]) => level.goals.has(posKey(r, c))).length;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong>
          </span>
          <span>
            Locked: <strong>{lockedCount}/{crates.length}</strong>
          </span>
          <span>
            Moves: <strong>{moves}</strong>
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

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleUndo} disabled={!history.length || won}>
          ↶ Undo (Z)
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Restart Room
        </button>
      </div>

      {won && (
        <div className="g-banner win">
          Level #{levelNum} All Crates Docked in {moves} Moves!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}

      <div
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart.current.x;
          const dy = t.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) move(0, dx > 0 ? 1 : -1);
          else move(dy > 0 ? 1 : -1, 0);
        }}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
          gap: '4px',
          width: '100%',
          maxWidth: '410px',
          aspectRatio: '1 / 1',
          background: '#090d16',
          border: '2px solid #23304a',
          borderRadius: '16px',
          padding: '8px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        {Array.from({ length: level.size * level.size }, (_, idx) => {
          const r = Math.floor(idx / level.size);
          const c = idx % level.size;
          const k = posKey(r, c);
          const isWall = level.walls.has(k);
          const isGoal = level.goals.has(k);
          const isCrate = crateSet.has(k);
          const isPlayer = player[0] === r && player[1] === c;

          return (
            <div
              key={k}
              style={{
                borderRadius: '8px',
                display: 'grid',
                placeItems: 'center',
                background: isWall
                  ? 'linear-gradient(145deg, #334155, #1e293b)'
                  : isGoal
                  ? 'rgba(34, 197, 94, 0.16)'
                  : '#0f172a',
                border: isWall
                  ? '1px solid #475569'
                  : isGoal
                  ? '2px dashed #22c55e'
                  : '1px solid #1e293b',
              }}
            >
              {isCrate && (
                <div
                  style={{
                    width: '78%',
                    height: '78%',
                    borderRadius: '7px',
                    background: isGoal
                      ? 'linear-gradient(135deg, #22c55e, #10b981)'
                      : 'linear-gradient(135deg, #f59e0b, #ea580c)',
                    border: isGoal ? '2px solid #bbf7d0' : '2px solid #fef08a',
                    boxShadow: isGoal ? '0 0 12px rgba(34,197,94,0.5)' : '0 0 10px rgba(245,158,11,0.35)',
                  }}
                />
              )}
              {isPlayer && (
                <div
                  style={{
                    width: '68%',
                    height: '68%',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle at 35% 35%, #e0f2fe, #38bdf8)',
                    boxShadow: '0 0 14px #38bdf8',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 52px)', gap: '6px' }}>
        <div />
        <button type="button" className="g-btn" style={{ height: 44 }} onClick={() => move(-1, 0)} aria-label="Up">▲</button>
        <div />
        <button type="button" className="g-btn" style={{ height: 44 }} onClick={() => move(0, -1)} aria-label="Left">◀</button>
        <button type="button" className="g-btn" style={{ height: 44 }} onClick={() => move(1, 0)} aria-label="Down">▼</button>
        <button type="button" className="g-btn" style={{ height: 44 }} onClick={() => move(0, 1)} aria-label="Right">▶</button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Push every amber energy crate onto a green dashed pad using Arrow keys, WASD, Swipe, or D-Pad.
      </small>
    </div>
  );
}
