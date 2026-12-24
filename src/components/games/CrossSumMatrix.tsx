'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface KakuroLevel {
  name: string;
  solution: number[][];
}

const LEVELS: KakuroLevel[] = [
  {
    name: 'Starter Cross',
    solution: [
      [0, 0, 0, 0],
      [0, 3, 1, 0],
      [0, 2, 4, 1],
      [0, 0, 2, 3],
    ],
  },
  {
    name: 'Compact 3×3 Core',
    solution: [
      [0, 0, 0, 0],
      [0, 4, 2, 1],
      [0, 5, 1, 3],
      [0, 1, 3, 2],
    ],
  },
  {
    name: 'Staircase Sums',
    solution: [
      [0, 0, 0, 0, 0],
      [0, 1, 3, 0, 0],
      [0, 4, 2, 1, 0],
      [0, 0, 5, 3, 2],
      [0, 0, 0, 2, 1],
    ],
  },
  {
    name: 'High-Digit Canyon',
    solution: [
      [0, 0, 0, 0, 0],
      [0, 9, 7, 0, 0],
      [0, 8, 6, 3, 1],
      [0, 0, 4, 2, 5],
      [0, 0, 1, 4, 2],
    ],
  },
  {
    name: 'Diamond Matrix',
    solution: [
      [0, 0, 0, 0, 0],
      [0, 2, 4, 1, 0],
      [0, 6, 1, 3, 5],
      [0, 1, 3, 5, 2],
      [0, 0, 2, 4, 1],
    ],
  },
  {
    name: 'Grand Cross Sums',
    solution: [
      [0, 0, 0, 0, 0, 0],
      [0, 8, 9, 0, 3, 1],
      [0, 7, 5, 2, 4, 6],
      [0, 0, 3, 1, 5, 2],
      [0, 4, 1, 6, 2, 0],
      [0, 2, 6, 0, 0, 0],
    ],
  },
];

interface RunDef {
  clueR: number;
  clueC: number;
  dir: 'across' | 'down';
  target: number;
  cells: [number, number][];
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

function generateProceduralKakuro(levelNum: number): KakuroLevel {
  const rng = mulberry32(levelNum * 3266489917 + 71);
  const size = levelNum < 11 ? 5 : levelNum < 19 ? 6 : 7;

  for (let attempt = 0; attempt < 80; attempt++) {
    const mask: number[][] = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => (r === 0 || c === 0 ? 0 : 1))
    );

    const coords: [number, number][] = [];
    for (let r = 1; r < size; r++) {
      for (let c = 1; c < size; c++) coords.push([r, c]);
    }
    coords.sort(() => rng() - 0.5);

    const maxBlocks = size + (levelNum % 4);
    let placed = 0;

    for (const [br, bc] of coords) {
      if (placed >= maxBlocks) break;
      mask[br][bc] = 0;

      // Ensure no 1-cell runs in rows or columns
      let ok = true;
      for (let r = 1; r < size && ok; r++) {
        let run = 0;
        for (let c = 1; c < size; c++) {
          if (mask[r][c] === 1) run++;
          else {
            if (run === 1) { ok = false; break; }
            run = 0;
          }
        }
        if (run === 1) ok = false;
      }
      for (let c = 1; c < size && ok; c++) {
        let run = 0;
        for (let r = 1; r < size; r++) {
          if (mask[r][c] === 1) run++;
          else {
            if (run === 1) { ok = false; break; }
            run = 0;
          }
        }
        if (run === 1) ok = false;
      }

      // Check connectivity of playable white cells
      if (ok) {
        const whites: [number, number][] = [];
        for (let r = 1; r < size; r++) {
          for (let c = 1; c < size; c++) {
            if (mask[r][c] === 1) whites.push([r, c]);
          }
        }
        if (whites.length < (size - 1) * 2) {
          ok = false;
        } else {
          const wSet = new Set(whites.map(([r, c]) => `${r},${c}`));
          const vis = new Set<string>([`${whites[0][0]},${whites[0][1]}`]);
          const q: [number, number][] = [whites[0]];
          while (q.length) {
            const [cr, cc] = q.shift()!;
            for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
              const nk = `${cr + dr},${cc + dc}`;
              if (wSet.has(nk) && !vis.has(nk)) {
                vis.add(nk);
                q.push([cr + dr, cc + dc]);
              }
            }
          }
          if (vis.size !== whites.length) ok = false;
        }
      }

      if (ok) placed++;
      else mask[br][bc] = 1;
    }

    // Assign across-run and down-run IDs
    const whites: [number, number][] = [];
    const acrossId: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
    const downId: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));

    let aCount = 0;
    for (let r = 1; r < size; r++) {
      let c = 1;
      while (c < size) {
        if (mask[r][c] === 1) {
          while (c < size && mask[r][c] === 1) {
            acrossId[r][c] = aCount;
            whites.push([r, c]);
            c++;
          }
          aCount++;
        } else c++;
      }
    }

    let dCount = 0;
    for (let c = 1; c < size; c++) {
      let r = 1;
      while (r < size) {
        if (mask[r][c] === 1) {
          while (r < size && mask[r][c] === 1) {
            downId[r][c] = dCount;
            r++;
          }
          dCount++;
        } else r++;
      }
    }

    const sol: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
    const usedA = Array.from({ length: aCount }, () => new Set<number>());
    const usedD = Array.from({ length: dCount }, () => new Set<number>());
    let steps = 0;

    const backtrack = (idx: number): boolean => {
      if (++steps > 400) return false;
      if (idx === whites.length) return true;
      const [r, c] = whites[idx];
      const aid = acrossId[r][c];
      const did = downId[r][c];
      const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => rng() - 0.5);
      for (const d of digits) {
        if (!usedA[aid].has(d) && !usedD[did].has(d)) {
          sol[r][c] = d;
          usedA[aid].add(d);
          usedD[did].add(d);
          if (backtrack(idx + 1)) return true;
          usedA[aid].delete(d);
          usedD[did].delete(d);
          sol[r][c] = 0;
        }
      }
      return false;
    };

    if (backtrack(0)) {
      return { name: `Infinite Matrix #${levelNum}`, solution: sol };
    }
  }

  return { ...LEVELS[(levelNum - 1) % LEVELS.length], name: `Infinite Matrix #${levelNum}` };
}

function getLevelByNumber(levelNum: number): KakuroLevel {
  if (levelNum <= LEVELS.length) return LEVELS[levelNum - 1];
  return generateProceduralKakuro(levelNum);
}

function extractRuns(sol: number[][]): {
  runs: RunDef[];
  clueMap: Map<string, { across?: number; down?: number }>;
} {
  const rows = sol.length;
  const cols = sol[0].length;
  const runs: RunDef[] = [];
  const clueMap = new Map<string, { across?: number; down?: number }>();

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (sol[r][c] !== 0) continue;

      if (c + 1 < cols && sol[r][c + 1] > 0) {
        const cells: [number, number][] = [];
        let sum = 0;
        let cc = c + 1;
        while (cc < cols && sol[r][cc] > 0) {
          cells.push([r, cc]);
          sum += sol[r][cc];
          cc++;
        }
        runs.push({ clueR: r, clueC: c, dir: 'across', target: sum, cells });
        const key = `${r},${c}`;
        clueMap.set(key, { ...clueMap.get(key), across: sum });
      }

      if (r + 1 < rows && sol[r + 1][c] > 0) {
        const cells: [number, number][] = [];
        let sum = 0;
        let rr = r + 1;
        while (rr < rows && sol[rr][c] > 0) {
          cells.push([rr, c]);
          sum += sol[rr][c];
          rr++;
        }
        runs.push({ clueR: r, clueC: c, dir: 'down', target: sum, cells });
        const key = `${r},${c}`;
        clueMap.set(key, { ...clueMap.get(key), down: sum });
      }
    }
  }
  return { runs, clueMap };
}

function firstPlayableCell(sol: number[][]): [number, number] {
  for (let r = 0; r < sol.length; r++) {
    for (let c = 0; c < sol[0].length; c++) {
      if (sol[r][c] > 0) return [r, c];
    }
  }
  return [1, 1];
}

export default function CrossSumMatrix({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => getLevelByNumber(levelNum), [levelNum]);
  const [board, setBoard] = useState<number[][]>(() =>
    LEVELS[0].solution.map((row) => row.map(() => 0))
  );
  const [selected, setSelected] = useState<[number, number]>(() => firstPlayableCell(LEVELS[0].solution));
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const size = level.solution.length;
  const { runs, clueMap } = useMemo(() => extractRuns(level.solution), [level]);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextLvl = getLevelByNumber(safe);
    setLevelNum(safe);
    setBoard(nextLvl.solution.map((row) => row.map(() => 0)));
    setSelected(firstPlayableCell(nextLvl.solution));
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const badCells = useMemo(() => {
    const bad = new Set<string>();
    runs.forEach((run) => {
      const vals = run.cells.map(([r, c]) => board[r]?.[c] || 0);
      const nonZero = vals.filter((v) => v > 0);
      const counts = new Map<number, number>();
      nonZero.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
      run.cells.forEach(([r, c]) => {
        const v = board[r]?.[c] || 0;
        if (v > 0 && (counts.get(v) || 0) > 1) bad.add(`${r},${c}`);
      });
      const sum = nonZero.reduce((a, b) => a + b, 0);
      if (sum > run.target || (nonZero.length === run.cells.length && sum !== run.target)) {
        run.cells.forEach(([r, c]) => bad.add(`${r},${c}`));
      }
    });
    return bad;
  }, [board, runs]);

  const checkWin = useCallback(
    (nextBoard: number[][], currentHints: number) => {
      const allValid = runs.every((run) => {
        const vals = run.cells.map(([r, c]) => nextBoard[r]?.[c] || 0);
        if (vals.some((v) => v === 0)) return false;
        const unique = new Set(vals).size === vals.length;
        const sum = vals.reduce((a, b) => a + b, 0);
        return unique && sum === run.target;
      });
      if (allValid) {
        setSolved(true);
        soundEngine.play('win');
        const score = Math.max(150, levelNum * 180 - currentHints * 45);
        onScore?.(score, 30 + Math.min(80, levelNum * 6));
      }
    },
    [levelNum, onScore, runs]
  );

  const setDigit = useCallback(
    (digit: number) => {
      if (solved) return;
      const [sr, sc] = selected;
      if (!level.solution[sr] || level.solution[sr][sc] === 0) return;
      const next = board.map((row) => [...row]);
      next[sr][sc] = digit;
      setBoard(next);
      soundEngine.play(digit === 0 ? 'click' : 'pop');
      checkWin(next, hintsUsed);
    },
    [board, checkWin, hintsUsed, level.solution, selected, solved]
  );

  const handleHint = () => {
    if (solved) return;
    const [sr, sc] = selected;
    let target: [number, number] | null = null;
    if ((level.solution[sr]?.[sc] ?? 0) > 0 && board[sr]?.[sc] !== level.solution[sr][sc]) {
      target = [sr, sc];
    } else {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (level.solution[r][c] > 0 && board[r][c] !== level.solution[r][c]) {
            target = [r, c];
            break;
          }
        }
        if (target) break;
      }
    }
    if (!target) return;
    const [tr, tc] = target;
    const next = board.map((row) => [...row]);
    next[tr][tc] = level.solution[tr][tc];
    const nextHints = hintsUsed + 1;
    setBoard(next);
    setSelected([tr, tc]);
    setHintsUsed(nextHints);
    soundEngine.play('success');
    checkWin(next, nextHints);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (solved) return;
      if (e.key >= '1' && e.key <= '9') setDigit(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setDigit(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setDigit, solved]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞ ({level.name})</strong>
          </span>
          <span>
            Hints: <strong>{hintsUsed}</strong>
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
          💡 Reveal Cell
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Clear Matrix
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} Cross Sum Matrix Solved!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel(levelNum + 1)}
          >
            Next Matrix #{levelNum + 1} →
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Cross Sum Matrix Board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gap: '4px',
          width: '100%',
          maxWidth: size <= 4 ? '320px' : size === 5 ? '380px' : size === 6 ? '430px' : '460px',
          padding: '10px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '14px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {level.solution.map((row, r) =>
          row.map((solVal, c) => {
            const key = `${r},${c}`;
            if (solVal === 0) {
              const clue = clueMap.get(key);
              return (
                <div
                  key={key}
                  style={{
                    position: 'relative',
                    aspectRatio: '1 / 1',
                    borderRadius: '6px',
                    background: clue
                      ? 'linear-gradient(to top right, #111827 48%, #334155 49%, #334155 51%, #1e293b 52%)'
                      : '#0b1120',
                    border: '1px solid #1e293b',
                    overflow: 'hidden',
                  }}
                >
                  {clue?.across !== undefined && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '3px',
                        right: '4px',
                        fontSize: size >= 7 ? '0.64rem' : '0.72rem',
                        fontWeight: 800,
                        color: '#38bdf8',
                        lineHeight: 1,
                      }}
                    >
                      {clue.across}
                    </span>
                  )}
                  {clue?.down !== undefined && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '3px',
                        left: '4px',
                        fontSize: size >= 7 ? '0.64rem' : '0.72rem',
                        fontWeight: 800,
                        color: '#f59e0b',
                        lineHeight: 1,
                      }}
                    >
                      {clue.down}
                    </span>
                  )}
                </div>
              );
            }

            const isSelected = selected[0] === r && selected[1] === c;
            const isBad = badCells.has(key);
            const val = board[r]?.[c] || 0;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected([r, c])}
                aria-label={`Playable cell row ${r + 1} col ${c + 1}`}
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: '6px',
                  border: isSelected
                    ? '2px solid #38bdf8'
                    : isBad
                    ? '2px solid #ef4444'
                    : '1px solid #334155',
                  background: isSelected
                    ? 'rgba(56, 189, 248, 0.2)'
                    : isBad
                    ? 'rgba(239, 68, 68, 0.22)'
                    : '#141c2e',
                  color: isBad ? '#fca5a5' : '#f8fafc',
                  fontSize: size >= 7 ? '1.1rem' : '1.35rem',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 0,
                }}
              >
                {val > 0 ? val : ''}
              </button>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', maxWidth: '420px' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            type="button"
            className="g-btn"
            style={{ width: '40px', height: '40px', fontSize: '1rem', padding: 0 }}
            onClick={() => setDigit(d)}
          >
            {d}
          </button>
        ))}
        <button type="button" className="g-btn" onClick={() => setDigit(0)}>
          ⌫ Clear
        </button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Upper-right cyan clues = Across sum • Lower-left amber clues = Down sum • Use digits 1–9 with no repeats inside any run.
      </small>
    </div>
  );
}
