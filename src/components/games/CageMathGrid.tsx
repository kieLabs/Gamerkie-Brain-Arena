'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type Op = '' | '+' | '−' | '×' | '÷';

interface Cage {
  id: number;
  cells: number[];
  op: Op;
  target: number;
  labelCell: number;
}

interface CagePuzzle {
  size: number;
  solution: number[];
  cages: Cage[];
  cellToCage: number[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateLatinSquare(size: number): number[] {
  const rowOrder = shuffle(Array.from({ length: size }, (_, i) => i));
  const colOrder = shuffle(Array.from({ length: size }, (_, i) => i));
  const valMap = shuffle(Array.from({ length: size }, (_, i) => i + 1));

  const grid = Array<number>(size * size).fill(0);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const base = (rowOrder[r] + colOrder[c]) % size;
      grid[r * size + c] = valMap[base];
    }
  }
  return grid;
}

function generateCagePuzzle(size: number): CagePuzzle {
  const solution = generateLatinSquare(size);
  const total = size * size;
  const assigned = Array<number>(total).fill(-1);
  const cages: Cage[] = [];
  let cageId = 0;

  const getUnassignedNeighbors = (idx: number): number[] => {
    const r = Math.floor(idx / size);
    const c = idx % size;
    const out: number[] = [];
    if (r > 0 && assigned[(r - 1) * size + c] === -1) out.push((r - 1) * size + c);
    if (r < size - 1 && assigned[(r + 1) * size + c] === -1) out.push((r + 1) * size + c);
    if (c > 0 && assigned[r * size + (c - 1)] === -1) out.push(r * size + (c - 1));
    if (c < size - 1 && assigned[r * size + (c + 1)] === -1) out.push(r * size + (c + 1));
    return out;
  };

  const order = shuffle(Array.from({ length: total }, (_, i) => i));
  let singlesUsed = 0;
  const maxSingles = size === 4 ? 2 : 3;

  for (const start of order) {
    if (assigned[start] !== -1) continue;
    const cells = [start];
    assigned[start] = cageId;

    const desiredSize =
      singlesUsed < maxSingles && Math.random() < 0.14
        ? 1
        : Math.random() < 0.65
        ? 2
        : 3;

    if (desiredSize === 1) singlesUsed++;

    while (cells.length < desiredSize) {
      const candidates = new Set<number>();
      cells.forEach((cell) => getUnassignedNeighbors(cell).forEach((n) => candidates.add(n)));
      if (candidates.size === 0) break;
      const list = Array.from(candidates);
      const pick = list[Math.floor(Math.random() * list.length)];
      assigned[pick] = cageId;
      cells.push(pick);
    }

    cells.sort((a, b) => a - b);
    const vals = cells.map((i) => solution[i]);
    let op: Op = '';
    let target = vals[0];

    if (cells.length === 2) {
      const [a, b] = vals;
      const hi = Math.max(a, b);
      const lo = Math.min(a, b);
      const roll = Math.random();
      if (hi % lo === 0 && roll < 0.35) {
        op = '÷';
        target = hi / lo;
      } else if (roll < 0.65) {
        op = '−';
        target = hi - lo;
      } else if (roll < 0.85) {
        op = '+';
        target = a + b;
      } else {
        op = '×';
        target = a * b;
      }
    } else if (cells.length >= 3) {
      if (Math.random() < 0.65) {
        op = '+';
        target = vals.reduce((s, v) => s + v, 0);
      } else {
        op = '×';
        target = vals.reduce((p, v) => p * v, 1);
      }
    }

    cages.push({ id: cageId, cells, op, target, labelCell: cells[0] });
    cageId++;
  }

  return { size, solution, cages, cellToCage: assigned };
}

function checkCageSatisfied(cage: Cage, grid: number[]): boolean {
  const vals = cage.cells.map((i) => grid[i]);
  if (vals.some((v) => v === 0)) return false;
  if (cage.op === '') return vals[0] === cage.target;
  if (cage.op === '+') return vals.reduce((a, b) => a + b, 0) === cage.target;
  if (cage.op === '×') return vals.reduce((a, b) => a * b, 1) === cage.target;
  if (cage.op === '−') return Math.abs(vals[0] - vals[1]) === cage.target;
  if (cage.op === '÷') {
    const hi = Math.max(vals[0], vals[1]);
    const lo = Math.min(vals[0], vals[1]);
    return lo !== 0 && hi / lo === cage.target;
  }
  return false;
}

const CAGE_TINTS = [
  'rgba(34, 197, 94, 0.08)',
  'rgba(56, 189, 248, 0.08)',
  'rgba(168, 85, 247, 0.08)',
  'rgba(245, 158, 11, 0.08)',
  'rgba(236, 72, 153, 0.08)',
  'rgba(20, 184, 166, 0.08)',
];

export default function CageMathGrid({ onScore }: GameComponentProps) {
  const [size, setSize] = useState<4 | 5>(4);
  const [puzzle, setPuzzle] = useState<CagePuzzle>(() => generateCagePuzzle(4));
  const [grid, setGrid] = useState<number[]>(() => Array(16).fill(0));
  const [selected, setSelected] = useState<number | null>(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const startNew = useCallback((nextSize: 4 | 5) => {
    const fresh = generateCagePuzzle(nextSize);
    setSize(nextSize);
    setPuzzle(fresh);
    setGrid(Array(nextSize * nextSize).fill(0));
    setSelected(0);
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const conflicts = useMemo(() => {
    const bad = new Set<number>();
    for (let r = 0; r < size; r++) {
      const seen = new Map<number, number[]>();
      for (let c = 0; c < size; c++) {
        const idx = r * size + c;
        const v = grid[idx];
        if (v > 0) seen.set(v, [...(seen.get(v) || []), idx]);
      }
      seen.forEach((idxs) => {
        if (idxs.length > 1) idxs.forEach((i) => bad.add(i));
      });
    }
    for (let c = 0; c < size; c++) {
      const seen = new Map<number, number[]>();
      for (let r = 0; r < size; r++) {
        const idx = r * size + c;
        const v = grid[idx];
        if (v > 0) seen.set(v, [...(seen.get(v) || []), idx]);
      }
      seen.forEach((idxs) => {
        if (idxs.length > 1) idxs.forEach((i) => bad.add(i));
      });
    }
    puzzle.cages.forEach((cage) => {
      const full = cage.cells.every((i) => grid[i] > 0);
      if (full && !checkCageSatisfied(cage, grid)) {
        cage.cells.forEach((i) => bad.add(i));
      }
    });
    return bad;
  }, [grid, puzzle.cages, size]);

  const checkWin = useCallback(
    (nextGrid: number[], currentHints: number) => {
      if (nextGrid.some((v) => v === 0)) return;
      for (let r = 0; r < size; r++) {
        const rowSet = new Set<number>();
        const colSet = new Set<number>();
        for (let c = 0; c < size; c++) {
          rowSet.add(nextGrid[r * size + c]);
          colSet.add(nextGrid[c * size + r]);
        }
        if (rowSet.size !== size || colSet.size !== size) return;
      }
      const allCagesOk = puzzle.cages.every((cage) => checkCageSatisfied(cage, nextGrid));
      if (allCagesOk) {
        setSolved(true);
        soundEngine.play('win');
        const finalScore = Math.max(150, (size === 4 ? 420 : 750) - currentHints * 60);
        onScore?.(finalScore, Math.round(finalScore / 15));
      }
    },
    [onScore, puzzle.cages, size]
  );

  const setCellValue = useCallback(
    (val: number) => {
      if (solved || selected === null) return;
      const next = [...grid];
      next[selected] = val;
      setGrid(next);
      soundEngine.play(val === 0 ? 'click' : 'pop');
      checkWin(next, hintsUsed);
    },
    [checkWin, grid, hintsUsed, selected, solved]
  );

  const handleHint = () => {
    if (solved) return;
    const wrong = grid
      .map((v, i) => ({ v, i }))
      .filter(({ v, i }) => v !== puzzle.solution[i]);
    if (!wrong.length) return;
    const pick =
      selected !== null && grid[selected] !== puzzle.solution[selected]
        ? selected
        : wrong[Math.floor(Math.random() * wrong.length)].i;
    const next = [...grid];
    next[pick] = puzzle.solution[pick];
    const nextHints = hintsUsed + 1;
    setGrid(next);
    setSelected(pick);
    setHintsUsed(nextHints);
    soundEngine.play('success');
    checkWin(next, nextHints);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (solved) return;
      if (e.key >= '1' && e.key <= String(size)) {
        setCellValue(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        setCellValue(0);
      } else if (selected !== null) {
        const r = Math.floor(selected / size);
        const c = selected % size;
        if (e.key === 'ArrowRight') setSelected(r * size + ((c + 1) % size));
        if (e.key === 'ArrowLeft') setSelected(r * size + ((c - 1 + size) % size));
        if (e.key === 'ArrowDown') setSelected(((r + 1) % size) * size + c);
        if (e.key === 'ArrowUp') setSelected(((r - 1 + size) % size) * size + c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, setCellValue, size, solved]);

  const labelByCell = useMemo(() => {
    const m = new Map<number, string>();
    puzzle.cages.forEach((c) => m.set(c.labelCell, `${c.target}${c.op}`));
    return m;
  }, [puzzle.cages]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Grid: <strong>{size}×{size} (Digits 1–{size})</strong>
          </span>
          <span>
            Hints: <strong>{hintsUsed}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className={`g-btn ${size === 4 ? 'active' : ''}`}
            onClick={() => startNew(4)}
          >
            4×4 Classic
          </button>
          <button
            type="button"
            className={`g-btn ${size === 5 ? 'active' : ''}`}
            onClick={() => startNew(5)}
          >
            5×5 Expert
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Reveal Cell
        </button>
        <button
          type="button"
          className="g-btn"
          onClick={() => {
            setGrid(Array(size * size).fill(0));
            setSolved(false);
            soundEngine.play('click');
          }}
        >
          Clear Grid
        </button>
        <button type="button" className="g-btn" onClick={() => startNew(size)}>
          ↻ New Puzzle
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          All Arithmetic Cages Solved!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => startNew(size)}
          >
            Next {size}×{size} Puzzle →
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Cage Math Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          width: '100%',
          maxWidth: size === 4 ? '360px' : '420px',
          background: '#090d16',
          border: '3px solid #38bdf8',
          borderRadius: '12px',
          overflow: 'hidden',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {grid.map((val, idx) => {
          const r = Math.floor(idx / size);
          const c = idx % size;
          const cageId = puzzle.cellToCage[idx];
          const topSame = r > 0 && puzzle.cellToCage[(r - 1) * size + c] === cageId;
          const bottomSame = r < size - 1 && puzzle.cellToCage[(r + 1) * size + c] === cageId;
          const leftSame = c > 0 && puzzle.cellToCage[r * size + (c - 1)] === cageId;
          const rightSame = c < size - 1 && puzzle.cellToCage[r * size + (c + 1)] === cageId;

          const isSelected = selected === idx;
          const isBad = conflicts.has(idx);
          const clue = labelByCell.get(idx);

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelected(idx)}
              aria-label={`Row ${r + 1} Col ${c + 1}${clue ? `, Cage ${clue}` : ''}`}
              style={{
                position: 'relative',
                aspectRatio: '1 / 1',
                background: isSelected
                  ? 'rgba(56, 189, 248, 0.24)'
                  : isBad
                  ? 'rgba(239, 68, 68, 0.22)'
                  : CAGE_TINTS[cageId % CAGE_TINTS.length],
                borderTop: topSame ? '1px dashed #23304a' : '2.5px solid #94a3b8',
                borderBottom: bottomSame ? '1px dashed #23304a' : '2.5px solid #94a3b8',
                borderLeft: leftSame ? '1px dashed #23304a' : '2.5px solid #94a3b8',
                borderRight: rightSame ? '1px dashed #23304a' : '2.5px solid #94a3b8',
                color: isBad ? '#fca5a5' : '#f8fafc',
                fontSize: '1.5rem',
                fontWeight: 800,
                display: 'grid',
                placeItems: 'center',
                paddingTop: '12px',
                cursor: 'pointer',
              }}
            >
              {clue && (
                <span
                  style={{
                    position: 'absolute',
                    top: '4px',
                    left: '6px',
                    fontSize: '0.74rem',
                    fontWeight: 800,
                    color: '#38bdf8',
                    lineHeight: 1,
                  }}
                >
                  {clue}
                </span>
              )}
              {val > 0 ? val : ''}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {Array.from({ length: size }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className="g-btn"
            style={{ width: '48px', height: '44px', fontSize: '1.1rem' }}
            onClick={() => setCellValue(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="g-btn"
          style={{ height: '44px', padding: '0 14px' }}
          onClick={() => setCellValue(0)}
        >
          ⌫ Erase
        </button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Fill every row and column with digits 1–{size} without repeats, matching each bold cage&apos;s target math clue.
      </small>
    </div>
  );
}
