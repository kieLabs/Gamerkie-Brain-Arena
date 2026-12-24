'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface FutoshikiPuzzle {
  size: number;
  solution: number[][];
  locked: boolean[][];
  initial: number[][];
  hSigns: ('' | '<' | '>')[][]; // size x (size - 1)
  vSigns: ('' | '^' | 'v')[][]; // (size - 1) x size ('^' means top < bottom, 'v' means top > bottom)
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

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateFutoshiki(levelNum: number): FutoshikiPuzzle {
  const size = levelNum <= 5 ? 4 : levelNum <= 16 ? 5 : 6;
  const rng = mulberry32(levelNum * 1664525 + 1013904223);

  const rowOrder = shuffleWithRng(Array.from({ length: size }, (_, i) => i), rng);
  const colOrder = shuffleWithRng(Array.from({ length: size }, (_, i) => i), rng);
  const valMap = shuffleWithRng(Array.from({ length: size }, (_, i) => i + 1), rng);

  const solution: number[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => valMap[(rowOrder[r] + colOrder[c]) % size])
  );

  const hSigns: ('' | '<' | '>')[][] = Array.from({ length: size }, () => Array(size - 1).fill(''));
  const vSigns: ('' | '^' | 'v')[][] = Array.from({ length: size - 1 }, () => Array(size).fill(''));

  const signChance = size === 4 ? 0.36 : size === 5 ? 0.33 : 0.3;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size - 1; c++) {
      if (rng() < signChance) {
        hSigns[r][c] = solution[r][c] < solution[r][c + 1] ? '<' : '>';
      }
    }
  }
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size; c++) {
      if (rng() < signChance) {
        vSigns[r][c] = solution[r][c] < solution[r + 1][c] ? '^' : 'v';
      }
    }
  }

  // Guarantee at least `size` visible inequality clues
  if (hSigns.flat().filter(Boolean).length + vSigns.flat().filter(Boolean).length < size) {
    for (let r = 0; r < size; r++) {
      hSigns[r][0] = solution[r][0] < solution[r][1] ? '<' : '>';
    }
  }

  const locked: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const initial: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  const coords: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) coords.push([r, c]);
  }
  const picked = shuffleWithRng(coords, rng);
  const givenCount = size === 4 ? 4 : size === 5 ? 6 : 9;
  for (let i = 0; i < givenCount; i++) {
    const [r, c] = picked[i];
    locked[r][c] = true;
    initial[r][c] = solution[r][c];
  }

  return { size, solution, locked, initial, hSigns, vSigns };
}

export default function InequalityGridLogic({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const puzzle = useMemo(() => generateFutoshiki(levelNum), [levelNum]);
  const [board, setBoard] = useState<number[][]>(() => puzzle.initial.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(() => {
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (!puzzle.locked[r][c]) return [r, c];
      }
    }
    return [0, 0];
  });
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextP = generateFutoshiki(safe);
    setLevelNum(safe);
    setBoard(nextP.initial.map((r) => [...r]));
    let firstSel: [number, number] = [0, 0];
    outer: for (let r = 0; r < nextP.size; r++) {
      for (let c = 0; c < nextP.size; c++) {
        if (!nextP.locked[r][c]) { firstSel = [r, c]; break outer; }
      }
    }
    setSelected(firstSel);
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const conflicts = useMemo(() => {
    const bad = new Set<string>();
    const size = puzzle.size;

    for (let r = 0; r < size; r++) {
      const rowSeen = new Map<number, number[]>();
      const colSeen = new Map<number, number[]>();
      for (let c = 0; c < size; c++) {
        const rv = board[r]?.[c] || 0;
        if (rv > 0) rowSeen.set(rv, [...(rowSeen.get(rv) || []), c]);
        const cv = board[c]?.[r] || 0;
        if (cv > 0) colSeen.set(cv, [...(colSeen.get(cv) || []), c]);
      }
      rowSeen.forEach((cols) => {
        if (cols.length > 1) cols.forEach((c) => bad.add(`${r},${c}`));
      });
      colSeen.forEach((rows) => {
        if (rows.length > 1) rows.forEach((rr) => bad.add(`${rr},${r}`));
      });
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size - 1; c++) {
        const sign = puzzle.hSigns[r][c];
        const a = board[r]?.[c] || 0;
        const b = board[r]?.[c + 1] || 0;
        if (sign && a > 0 && b > 0) {
          if ((sign === '<' && !(a < b)) || (sign === '>' && !(a > b))) {
            bad.add(`${r},${c}`);
            bad.add(`${r},${c + 1}`);
          }
        }
      }
    }

    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size; c++) {
        const sign = puzzle.vSigns[r][c];
        const a = board[r]?.[c] || 0;
        const b = board[r + 1]?.[c] || 0;
        if (sign && a > 0 && b > 0) {
          if ((sign === '^' && !(a < b)) || (sign === 'v' && !(a > b))) {
            bad.add(`${r},${c}`);
            bad.add(`${r + 1},${c}`);
          }
        }
      }
    }

    return bad;
  }, [board, puzzle]);

  const checkWin = useCallback(
    (nextBoard: number[][], currentHints: number) => {
      const size = puzzle.size;
      if (nextBoard.some((row) => row.some((v) => v === 0))) return;

      for (let i = 0; i < size; i++) {
        const rSet = new Set<number>();
        const cSet = new Set<number>();
        for (let j = 0; j < size; j++) {
          rSet.add(nextBoard[i][j]);
          cSet.add(nextBoard[j][i]);
        }
        if (rSet.size !== size || cSet.size !== size) return;
      }

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size - 1; c++) {
          const s = puzzle.hSigns[r][c];
          if (s === '<' && !(nextBoard[r][c] < nextBoard[r][c + 1])) return;
          if (s === '>' && !(nextBoard[r][c] > nextBoard[r][c + 1])) return;
        }
      }
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size; c++) {
          const s = puzzle.vSigns[r][c];
          if (s === '^' && !(nextBoard[r][c] < nextBoard[r + 1][c])) return;
          if (s === 'v' && !(nextBoard[r][c] > nextBoard[r + 1][c])) return;
        }
      }

      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(140, size * 100 + levelNum * 30 - currentHints * 45);
      onScore?.(score, 28 + Math.min(80, levelNum * 5));
    },
    [levelNum, onScore, puzzle]
  );

  const setDigit = useCallback(
    (digit: number) => {
      if (solved || !selected) return;
      const [sr, sc] = selected;
      if (puzzle.locked[sr][sc]) return;
      const next = board.map((r) => [...r]);
      next[sr][sc] = digit;
      setBoard(next);
      soundEngine.play(digit === 0 ? 'click' : 'pop');
      checkWin(next, hintsUsed);
    },
    [board, checkWin, hintsUsed, puzzle.locked, selected, solved]
  );

  const handleHint = () => {
    if (solved) return;
    const candidates: [number, number][] = [];
    for (let r = 0; r < puzzle.size; r++) {
      for (let c = 0; c < puzzle.size; c++) {
        if (!puzzle.locked[r][c] && board[r][c] !== puzzle.solution[r][c]) {
          candidates.push([r, c]);
        }
      }
    }
    if (!candidates.length) return;
    const [hr, hc] =
      selected && !puzzle.locked[selected[0]][selected[1]] && board[selected[0]][selected[1]] !== puzzle.solution[selected[0]][selected[1]]
        ? selected
        : candidates[Math.floor(Math.random() * candidates.length)];
    const next = board.map((r) => [...r]);
    next[hr][hc] = puzzle.solution[hr][hc];
    const nextHints = hintsUsed + 1;
    setBoard(next);
    setSelected([hr, hc]);
    setHintsUsed(nextHints);
    soundEngine.play('success');
    checkWin(next, nextHints);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (solved) return;
      if (e.key >= '1' && e.key <= String(puzzle.size)) setDigit(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') setDigit(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [puzzle.size, setDigit, solved]);

  const size = puzzle.size;
  const trackCols = Array.from({ length: size * 2 - 1 }, (_, i) => (i % 2 === 0 ? '1fr' : '22px')).join(' ');
  const trackRows = Array.from({ length: size * 2 - 1 }, (_, i) => (i % 2 === 0 ? '1fr' : '22px')).join(' ');

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong> ({size}×{size})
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
          ↻ Reset
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} All Inequalities Satisfied!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Next Level #{levelNum + 1} →
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Inequality Grid Logic Board"
        style={{
          display: 'grid',
          gridTemplateColumns: trackCols,
          gridTemplateRows: trackRows,
          width: '100%',
          maxWidth: size === 4 ? '340px' : size === 5 ? '410px' : '460px',
          aspectRatio: '1 / 1',
          padding: '12px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {Array.from({ length: (size * 2 - 1) * (size * 2 - 1) }, (_, flat) => {
          const gr = Math.floor(flat / (size * 2 - 1));
          const gc = flat % (size * 2 - 1);

          if (gr % 2 === 0 && gc % 2 === 0) {
            const r = gr / 2;
            const c = gc / 2;
            const val = board[r]?.[c] || 0;
            const isLocked = puzzle.locked[r][c];
            const isSelected = selected && selected[0] === r && selected[1] === c;
            const isBad = conflicts.has(`${r},${c}`);

            return (
              <button
                key={flat}
                type="button"
                onClick={() => !isLocked && setSelected([r, c])}
                style={{
                  borderRadius: '10px',
                  border: isSelected
                    ? '2px solid #38bdf8'
                    : isBad
                    ? '2px solid #ef4444'
                    : isLocked
                    ? '2px solid #64748b'
                    : '1px solid #334155',
                  background: isSelected
                    ? 'rgba(56, 189, 248, 0.24)'
                    : isBad
                    ? 'rgba(239, 68, 68, 0.24)'
                    : isLocked
                    ? '#1e293b'
                    : '#111827',
                  color: isBad ? '#fca5a5' : isLocked ? '#38bdf8' : '#f8fafc',
                  fontSize: size >= 6 ? '1.15rem' : '1.4rem',
                  fontWeight: 900,
                  cursor: isLocked || solved ? 'default' : 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  padding: 0,
                }}
              >
                {val > 0 ? val : ''}
              </button>
            );
          }

          if (gr % 2 === 0 && gc % 2 === 1) {
            const sign = puzzle.hSigns[gr / 2][(gc - 1) / 2];
            return (
              <div key={flat} style={{ display: 'grid', placeItems: 'center', color: '#f59e0b', fontWeight: 900, fontSize: '1.15rem' }}>
                {sign}
              </div>
            );
          }

          if (gr % 2 === 1 && gc % 2 === 0) {
            const sign = puzzle.vSigns[(gr - 1) / 2][gc / 2];
            return (
              <div key={flat} style={{ display: 'grid', placeItems: 'center', color: '#f59e0b', fontWeight: 900, fontSize: '1.1rem' }}>
                {sign === '^' ? '∧' : sign === 'v' ? '∨' : ''}
              </div>
            );
          }

          return <div key={flat} />;
        })}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
        {Array.from({ length: size }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className="g-btn" style={{ width: '44px', height: '42px', fontSize: '1.05rem' }} onClick={() => setDigit(n)}>
            {n}
          </button>
        ))}
        <button type="button" className="g-btn" style={{ height: '42px' }} onClick={() => setDigit(0)}>
          ⌫ Clear
        </button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Fill 1–{size} uniquely in every row &amp; column while obeying all &lt;, &gt;, ∧ (top smaller), and ∨ (top larger) signs.
      </small>
    </div>
  );
}
