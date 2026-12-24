'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface CrownPuzzle {
  size: number;
  solutionCols: number[]; // row r -> col c
  regions: number[][];    // row r, col c -> regionId 0..size-1
}

const ZONE_COLORS = [
  'rgba(239, 68, 68, 0.28)',
  'rgba(56, 189, 248, 0.28)',
  'rgba(34, 197, 94, 0.28)',
  'rgba(168, 85, 247, 0.30)',
  'rgba(245, 158, 11, 0.28)',
  'rgba(236, 72, 153, 0.28)',
  'rgba(20, 184, 166, 0.28)',
  'rgba(99, 102, 241, 0.30)',
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateCrownPuzzle(levelNum: number): CrownPuzzle {
  const size = levelNum <= 5 ? 5 : levelNum <= 14 ? 6 : levelNum <= 26 ? 7 : 8;
  const rng = mulberry32(levelNum * 1597334677 + 202);

  const cols = Array<number>(size).fill(-1);
  const usedCols = new Set<number>();

  const place = (r: number): boolean => {
    if (r === size) return true;
    const order = Array.from({ length: size }, (_, i) => i);
    for (let i = size - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const c of order) {
      if (usedCols.has(c)) continue;
      if (r > 0 && Math.abs(cols[r - 1] - c) <= 1) continue;
      cols[r] = c;
      usedCols.add(c);
      if (place(r + 1)) return true;
      usedCols.delete(c);
    }
    return false;
  };
  place(0);

  const regions: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
  const frontiers: [number, number][][] = Array.from({ length: size }, () => []);

  for (let r = 0; r < size; r++) {
    regions[r][cols[r]] = r;
    frontiers[r].push([r, cols[r]]);
  }

  let unassigned = size * size - size;
  while (unassigned > 0) {
    const active = frontiers.map((f, idx) => (f.length ? idx : -1)).filter((x) => x !== -1);
    const reg = active[Math.floor(rng() * active.length)];
    const fi = Math.floor(rng() * frontiers[reg].length);
    const [cr, cc] = frontiers[reg][fi];
    const nbrs: [number, number][] = [];
    for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && regions[nr][nc] === -1) {
        nbrs.push([nr, nc]);
      }
    }
    if (!nbrs.length) {
      frontiers[reg].splice(fi, 1);
      continue;
    }
    const [nr, nc] = nbrs[Math.floor(rng() * nbrs.length)];
    regions[nr][nc] = reg;
    frontiers[reg].push([nr, nc]);
    unassigned--;
  }

  return { size, solutionCols: cols, regions };
}

type MarkState = 0 | 1 | 2; // 0 = empty, 1 = X mark, 2 = Crown

export default function CrownZoneLogic({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const puzzle = useMemo(() => generateCrownPuzzle(levelNum), [levelNum]);
  const [board, setBoard] = useState<MarkState[][]>(() =>
    Array.from({ length: puzzle.size }, () => Array(puzzle.size).fill(0))
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextP = generateCrownPuzzle(safe);
    setLevelNum(safe);
    setBoard(Array.from({ length: nextP.size }, () => Array(nextP.size).fill(0)));
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const { badCrowns, crownCount, conflictMsg } = useMemo(() => {
    const size = puzzle.size;
    const crowns: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r]?.[c] === 2) crowns.push([r, c]);
      }
    }

    const bad = new Set<string>();
    let msg: string | null = null;

    for (let i = 0; i < crowns.length; i++) {
      for (let j = i + 1; j < crowns.length; j++) {
        const [r1, c1] = crowns[i];
        const [r2, c2] = crowns[j];
        const sameRow = r1 === r2;
        const sameCol = c1 === c2;
        const sameZone = puzzle.regions[r1][c1] === puzzle.regions[r2][c2];
        const touching = Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1;

        if (sameRow || sameCol || sameZone || touching) {
          bad.add(`${r1},${c1}`);
          bad.add(`${r2},${c2}`);
          if (touching) msg = 'Two crowns cannot touch each other, even diagonally!';
          else if (sameZone) msg = 'Each colored zone can hold only ONE crown!';
          else msg = 'Only one crown allowed per row and per column!';
        }
      }
    }

    return { badCrowns: bad, crownCount: crowns.length, conflictMsg: msg };
  }, [board, puzzle]);

  const checkWin = useCallback(
    (nextBoard: MarkState[][], currentHints: number) => {
      const size = puzzle.size;
      const crowns: [number, number][] = [];
      const rows = new Set<number>();
      const cols = new Set<number>();
      const zones = new Set<number>();

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (nextBoard[r][c] === 2) {
            crowns.push([r, c]);
            rows.add(r);
            cols.add(c);
            zones.add(puzzle.regions[r][c]);
          }
        }
      }

      if (crowns.length !== size || rows.size !== size || cols.size !== size || zones.size !== size) return;

      for (let i = 0; i < crowns.length; i++) {
        for (let j = i + 1; j < crowns.length; j++) {
          if (Math.abs(crowns[i][0] - crowns[j][0]) <= 1 && Math.abs(crowns[i][1] - crowns[j][1]) <= 1) return;
        }
      }

      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(150, size * 100 + levelNum * 30 - currentHints * 45);
      onScore?.(score, 30 + Math.min(80, levelNum * 5));
    },
    [levelNum, onScore, puzzle]
  );

  const handleTap = (r: number, c: number) => {
    if (solved) return;
    const next = board.map((row) => [...row]);
    const curr = next[r][c];
    next[r][c] = curr === 0 ? 1 : curr === 1 ? 2 : 0;
    setBoard(next);
    soundEngine.play(next[r][c] === 2 ? 'pop' : 'click');
    checkWin(next, hintsUsed);
  };

  const handleHint = () => {
    if (solved) return;
    for (let r = 0; r < puzzle.size; r++) {
      const c = puzzle.solutionCols[r];
      if (board[r][c] !== 2) {
        const next = board.map((row) => [...row]);
        // Clear any wrong crown in this row/col/zone first
        const targetZone = puzzle.regions[r][c];
        for (let rr = 0; rr < puzzle.size; rr++) {
          for (let cc = 0; cc < puzzle.size; cc++) {
            if (next[rr][cc] === 2 && (rr === r || cc === c || puzzle.regions[rr][cc] === targetZone)) {
              next[rr][cc] = 0;
            }
          }
        }
        next[r][c] = 2;
        const nextHints = hintsUsed + 1;
        setBoard(next);
        setHintsUsed(nextHints);
        soundEngine.play('success');
        checkWin(next, nextHints);
        return;
      }
    }
  };

  const size = puzzle.size;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({size}×{size})
          </span>
          <span>
            Crowns: <strong>{crownCount}/{size}</strong>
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
        <button type="button" className="g-btn" onClick={handleHint} disabled={solved}>
          💡 Place 1 Crown
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Clear Board
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} Royal Kingdom Balanced!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}

      {!solved && conflictMsg && <div className="g-banner lose">{conflictMsg}</div>}

      <div
        role="grid"
        aria-label="Crown Zone Logic Board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          width: '100%',
          maxWidth: size <= 6 ? '390px' : '440px',
          background: '#090d16',
          border: '3px solid #38bdf8',
          borderRadius: '14px',
          overflow: 'hidden',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {board.map((row, r) =>
          row.map((val, c) => {
            const z = puzzle.regions[r][c];
            const topDiff = r > 0 && puzzle.regions[r - 1][c] !== z;
            const botDiff = r < size - 1 && puzzle.regions[r + 1][c] !== z;
            const leftDiff = c > 0 && puzzle.regions[r][c - 1] !== z;
            const rightDiff = c < size - 1 && puzzle.regions[r][c + 1] !== z;
            const isBad = badCrowns.has(`${r},${c}`);

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleTap(r, c)}
                aria-label={`Row ${r + 1} Col ${c + 1} Zone ${z + 1}`}
                style={{
                  aspectRatio: '1 / 1',
                  background: isBad ? 'rgba(239, 68, 68, 0.52)' : ZONE_COLORS[z % ZONE_COLORS.length],
                  borderTop: topDiff ? '2.5px solid #e2e8f0' : '1px solid rgba(15,23,42,0.45)',
                  borderBottom: botDiff ? '2.5px solid #e2e8f0' : '1px solid rgba(15,23,42,0.45)',
                  borderLeft: leftDiff ? '2.5px solid #e2e8f0' : '1px solid rgba(15,23,42,0.45)',
                  borderRight: rightDiff ? '2.5px solid #e2e8f0' : '1px solid rgba(15,23,42,0.45)',
                  color: val === 2 ? '#fde047' : '#cbd5e1',
                  fontSize: val === 2 ? (size >= 7 ? '1.35rem' : '1.65rem') : '1rem',
                  fontWeight: 900,
                  cursor: solved ? 'default' : 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 0,
                }}
              >
                {val === 2 ? '♛' : val === 1 ? '×' : ''}
              </button>
            );
          })
        )}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap once for × mark, twice for Crown (♛). Place 1 crown per row, column &amp; colored zone with no crowns touching even diagonally!
      </small>
    </div>
  );
}
