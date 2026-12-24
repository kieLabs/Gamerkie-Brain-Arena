'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface BinaryPuzzle {
  size: number;
  solution: number[][];
  locked: boolean[][];
  initial: (number | null)[][];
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

function buildValidRows(size: number): number[][] {
  const half = size / 2;
  const rows: number[][] = [];
  const limit = 1 << size;
  for (let mask = 0; mask < limit; mask++) {
    const row: number[] = [];
    let ones = 0;
    for (let i = 0; i < size; i++) {
      const bit = (mask >> i) & 1;
      row.push(bit);
      ones += bit;
    }
    if (ones !== half) continue;
    let ok = true;
    for (let i = 0; i < size - 2; i++) {
      if (row[i] === row[i + 1] && row[i + 1] === row[i + 2]) {
        ok = false;
        break;
      }
    }
    if (ok) rows.push(row);
  }
  return rows;
}

function generateBinaryPuzzle(levelNum: number): BinaryPuzzle {
  const size = levelNum <= 3 ? 4 : levelNum <= 15 ? 6 : 8;
  const half = size / 2;
  const rng = mulberry32(levelNum * 2654435761 + 101);
  const validRows = buildValidRows(size);

  const grid: number[][] = [];
  const usedRows = new Set<string>();
  const colOnes = Array<number>(size).fill(0);
  const colZeros = Array<number>(size).fill(0);
  let steps = 0;

  const bt = (r: number): boolean => {
    if (++steps > 5000) return false;
    if (r === size) {
      const cols = new Set<string>();
      for (let c = 0; c < size; c++) {
        let s = '';
        for (let rr = 0; rr < size; rr++) s += grid[rr][c];
        cols.add(s);
      }
      return cols.size === size;
    }

    const cands = [...validRows];
    for (let i = cands.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cands[i], cands[j]] = [cands[j], cands[i]];
    }

    for (const row of cands) {
      const key = row.join('');
      if (usedRows.has(key)) continue;
      let ok = true;
      for (let c = 0; c < size; c++) {
        const v = row[c];
        if (v === 1 && colOnes[c] + 1 > half) { ok = false; break; }
        if (v === 0 && colZeros[c] + 1 > half) { ok = false; break; }
        if (r >= 2 && grid[r - 1][c] === v && grid[r - 2][c] === v) { ok = false; break; }
      }
      if (!ok) continue;

      grid.push(row);
      usedRows.add(key);
      for (let c = 0; c < size; c++) {
        if (row[c] === 1) colOnes[c]++;
        else colZeros[c]++;
      }

      if (bt(r + 1)) return true;

      grid.pop();
      usedRows.delete(key);
      for (let c = 0; c < size; c++) {
        if (row[c] === 1) colOnes[c]--;
        else colZeros[c]--;
      }
    }
    return false;
  };

  bt(0);

  const locked: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const initial: (number | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));
  const keepRatio = size === 4 ? 0.44 : size === 6 ? 0.38 : 0.34;

  const coords: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) coords.push([r, c]);
  }
  for (let i = coords.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [coords[i], coords[j]] = [coords[j], coords[i]];
  }

  const keepCount = Math.max(size, Math.round(size * size * keepRatio));
  for (let i = 0; i < keepCount; i++) {
    const [r, c] = coords[i];
    locked[r][c] = true;
    initial[r][c] = grid[r][c];
  }

  return { size, solution: grid, locked, initial };
}

export default function BinaryGridLogic({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const puzzle = useMemo(() => generateBinaryPuzzle(levelNum), [levelNum]);
  const [board, setBoard] = useState<(number | null)[][]>(() =>
    puzzle.initial.map((r) => [...r])
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextP = generateBinaryPuzzle(safe);
    setLevelNum(safe);
    setBoard(nextP.initial.map((r) => [...r]));
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const { badCells, ruleMsg } = useMemo(() => {
    const bad = new Set<string>();
    const size = puzzle.size;
    const half = size / 2;
    let msg: string | null = null;

    // Rows
    const fullRowMap = new Map<string, number[]>();
    for (let r = 0; r < size; r++) {
      let zeros = 0;
      let ones = 0;
      const rowDigits: number[] = [];
      for (let c = 0; c < size; c++) {
        const v: number | null = board[r]?.[c] ?? null;
        if (v === 0) zeros++;
        else if (v === 1) ones++;
        if (v !== null) rowDigits.push(v);
        if (
          c >= 2 &&
          v !== null &&
          v === (board[r]?.[c - 1] ?? null) &&
          v === (board[r]?.[c - 2] ?? null)
        ) {
          bad.add(`${r},${c}`);
          bad.add(`${r},${c - 1}`);
          bad.add(`${r},${c - 2}`);
          msg = 'No three identical digits (000 or 111) allowed in a row!';
        }
      }
      if (zeros > half || ones > half) {
        for (let c = 0; c < size; c++) bad.add(`${r},${c}`);
        msg = `Each row must hold exactly ${half} zeros and ${half} ones.`;
      }
      if (rowDigits.length === size) {
        const k = rowDigits.join('');
        fullRowMap.set(k, [...(fullRowMap.get(k) || []), r]);
      }
    }
    fullRowMap.forEach((rows) => {
      if (rows.length > 1) {
        rows.forEach((r) => {
          for (let c = 0; c < size; c++) bad.add(`${r},${c}`);
        });
        msg = 'Two completed rows cannot be identical!';
      }
    });

    // Columns
    const fullColMap = new Map<string, number[]>();
    for (let c = 0; c < size; c++) {
      let zeros = 0;
      let ones = 0;
      const colStr: number[] = [];
      for (let r = 0; r < size; r++) {
        const v: number | null = board[r]?.[c] ?? null;
        if (v === 0) zeros++;
        else if (v === 1) ones++;
        if (v !== null) colStr.push(v);
        if (
          r >= 2 &&
          v !== null &&
          v === (board[r - 1]?.[c] ?? null) &&
          v === (board[r - 2]?.[c] ?? null)
        ) {
          bad.add(`${r},${c}`);
          bad.add(`${r - 1},${c}`);
          bad.add(`${r - 2},${c}`);
          msg = 'No three identical digits (000 or 111) allowed in a column!';
        }
      }
      if (zeros > half || ones > half) {
        for (let r = 0; r < size; r++) bad.add(`${r},${c}`);
        msg = `Each column must hold exactly ${half} zeros and ${half} ones.`;
      }
      if (colStr.length === size) {
        const k = colStr.join('');
        fullColMap.set(k, [...(fullColMap.get(k) || []), c]);
      }
    }
    fullColMap.forEach((cols) => {
      if (cols.length > 1) {
        cols.forEach((c) => {
          for (let r = 0; r < size; r++) bad.add(`${r},${c}`);
        });
        msg = 'Two completed columns cannot be identical!';
      }
    });

    return { badCells: bad, ruleMsg: msg };
  }, [board, puzzle.size]);

  const verifyWin = useCallback(
    (nextBoard: (number | null)[][], currentHints: number) => {
      const size = puzzle.size;
      const half = size / 2;
      if (nextBoard.some((row) => row.some((v) => v === null))) return;

      const rowSet = new Set<string>();
      const colSet = new Set<string>();

      for (let r = 0; r < size; r++) {
        let ones = 0;
        for (let c = 0; c < size; c++) {
          const v = nextBoard[r][c]!;
          ones += v;
          if (c >= 2 && v === nextBoard[r][c - 1] && v === nextBoard[r][c - 2]) return;
        }
        if (ones !== half) return;
        rowSet.add(nextBoard[r].join(''));
      }
      if (rowSet.size !== size) return;

      for (let c = 0; c < size; c++) {
        let ones = 0;
        let colKey = '';
        for (let r = 0; r < size; r++) {
          const v = nextBoard[r][c]!;
          ones += v;
          colKey += v;
          if (r >= 2 && v === nextBoard[r - 1][c] && v === nextBoard[r - 2][c]) return;
        }
        if (ones !== half) return;
        colSet.add(colKey);
      }
      if (colSet.size !== size) return;

      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(120, size * 90 + levelNum * 25 - currentHints * 40);
      onScore?.(score, 25 + Math.min(75, levelNum * 4));
    },
    [levelNum, onScore, puzzle.size]
  );

  const handleCellTap = (r: number, c: number) => {
    if (solved || puzzle.locked[r][c]) return;
    const curr = board[r][c];
    const nextVal = curr === null ? 0 : curr === 0 ? 1 : null;
    const nextBoard = board.map((row) => [...row]);
    nextBoard[r][c] = nextVal;
    setBoard(nextBoard);
    soundEngine.play(nextVal === null ? 'click' : 'pop');
    verifyWin(nextBoard, hintsUsed);
  };

  const handleHint = () => {
    if (solved) return;
    const wrongs: [number, number][] = [];
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (!puzzle.locked[r][c] && board[r][c] !== puzzle.solution[r][c]) {
          wrongs.push([r, c]);
        }
      }
    }
    if (!wrongs.length) return;
    const [hr, hc] = wrongs[Math.floor(Math.random() * wrongs.length)];
    const nextBoard = board.map((row) => [...row]);
    nextBoard[hr][hc] = puzzle.solution[hr][hc];
    const nextHints = hintsUsed + 1;
    setBoard(nextBoard);
    setHintsUsed(nextHints);
    soundEngine.play('success');
    verifyWin(nextBoard, nextHints);
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({puzzle.size}×{puzzle.size})
          </span>
          <span>
            Hints: <strong>{hintsUsed}</strong>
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
          💡 Reveal Cell
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Reset Grid
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} Binary Matrix Balanced!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}

      {!solved && ruleMsg && <div className="g-banner lose">{ruleMsg}</div>}

      <div
        role="grid"
        aria-label="Binary Grid Logic Board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          gap: puzzle.size >= 8 ? '5px' : '8px',
          width: '100%',
          maxWidth: puzzle.size === 4 ? '320px' : puzzle.size === 6 ? '390px' : '440px',
          padding: '12px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {board.map((row, r) =>
          row.map((val, c) => {
            const isLocked = puzzle.locked[r][c];
            const isBad = badCells.has(`${r},${c}`);
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => handleCellTap(r, c)}
                disabled={isLocked || solved}
                aria-label={`Row ${r + 1} Col ${c + 1} ${val === null ? 'Empty' : val}`}
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: '10px',
                  border: isBad
                    ? '2px solid #ef4444'
                    : isLocked
                    ? '2px solid #64748b'
                    : val === 0
                    ? '2px solid #38bdf8'
                    : val === 1
                    ? '2px solid #f59e0b'
                    : '1px solid #23304a',
                  background: isBad
                    ? 'rgba(239, 68, 68, 0.24)'
                    : val === 0
                    ? isLocked
                      ? 'rgba(56, 189, 248, 0.28)'
                      : 'rgba(56, 189, 248, 0.16)'
                    : val === 1
                    ? isLocked
                      ? 'rgba(245, 158, 11, 0.3)'
                      : 'rgba(245, 158, 11, 0.16)'
                    : '#141c2e',
                  color: val === 0 ? '#7dd3fc' : val === 1 ? '#fde047' : '#64748b',
                  fontWeight: 900,
                  fontSize: puzzle.size >= 8 ? '1.1rem' : '1.45rem',
                  cursor: isLocked || solved ? 'default' : 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 0,
                }}
              >
                {val !== null ? val : ''}
              </button>
            );
          })
        )}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap any unlocked tile to cycle Empty → 0 → 1. Equal 0s &amp; 1s per row/column, no 3 in a row, and no duplicate lines.
      </small>
    </div>
  );
}
