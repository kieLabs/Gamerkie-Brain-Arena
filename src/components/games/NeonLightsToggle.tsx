'use client';

import React, { useCallback, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

function applyToggle(grid: boolean[], idx: number, size: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(idx / size);
  const c = idx % size;
  const targets = [
    [r, c],
    [r - 1, c],
    [r + 1, c],
    [r, c - 1],
    [r, c + 1],
  ];
  for (const [nr, nc] of targets) {
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      next[nr * size + nc] = !next[nr * size + nc];
    }
  }
  return next;
}

function generateSolvablePuzzle(size: number, scrambleSteps: number) {
  let grid = Array<boolean>(size * size).fill(false);
  const chosen = new Set<number>();

  while (chosen.size < Math.min(scrambleSteps, size * size - 1)) {
    chosen.add(Math.floor(Math.random() * size * size));
  }

  chosen.forEach((idx) => {
    grid = applyToggle(grid, idx, size);
  });

  if (!grid.some(Boolean)) {
    const fallback = Math.floor((size * size) / 2);
    grid = applyToggle(grid, fallback, size);
    chosen.add(fallback);
  }

  return {
    initialGrid: grid,
    solutionSet: new Set<number>(chosen),
    par: chosen.size,
  };
}

export default function NeonLightsToggle({ onScore }: GameComponentProps) {
  const [size, setSize] = useState(4);
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState(() => generateSolvablePuzzle(4, 4));
  const [grid, setGrid] = useState<boolean[]>(() => puzzle.initialGrid);
  const [solutionRemaining, setSolutionRemaining] = useState<Set<number>>(() => new Set(puzzle.solutionSet));
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [hintIdx, setHintIdx] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const startNewPuzzle = useCallback((nextSize: number, nextLevel: number) => {
    const steps = Math.min(nextSize * nextSize - 2, Math.max(3, nextLevel + nextSize - 1));
    const fresh = generateSolvablePuzzle(nextSize, steps);
    setSize(nextSize);
    setLevel(nextLevel);
    setPuzzle(fresh);
    setGrid(fresh.initialGrid);
    setSolutionRemaining(new Set(fresh.solutionSet));
    setMoves(0);
    setHistory([]);
    setHintIdx(null);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const handleCellTap = (idx: number) => {
    if (solved) return;
    setHintIdx(null);

    const nextGrid = applyToggle(grid, idx, size);
    const nextSol = new Set(solutionRemaining);
    if (nextSol.has(idx)) nextSol.delete(idx);
    else nextSol.add(idx);

    const nextMoves = moves + 1;
    setGrid(nextGrid);
    setSolutionRemaining(nextSol);
    setMoves(nextMoves);
    setHistory((h) => [...h, idx]);

    if (!nextGrid.some(Boolean)) {
      setSolved(true);
      soundEngine.play('win');
      const efficiency = Math.max(100, size * 120 + level * 40 - Math.max(0, nextMoves - puzzle.par) * 20);
      onScore?.(efficiency, 25 + size * 5);
    } else {
      soundEngine.play('pop');
    }
  };

  const handleUndo = () => {
    if (!history.length || solved) return;
    const lastIdx = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setGrid((g) => applyToggle(g, lastIdx, size));
    setSolutionRemaining((prev) => {
      const next = new Set(prev);
      if (next.has(lastIdx)) next.delete(lastIdx);
      else next.add(lastIdx);
      return next;
    });
    setMoves((m) => Math.max(0, m - 1));
    setHintIdx(null);
    soundEngine.play('click');
  };

  const handleRestartLevel = () => {
    setGrid(puzzle.initialGrid);
    setSolutionRemaining(new Set(puzzle.solutionSet));
    setMoves(0);
    setHistory([]);
    setHintIdx(null);
    setSolved(false);
    soundEngine.play('click');
  };

  const handleHint = () => {
    if (solved || solutionRemaining.size === 0) return;
    const first = solutionRemaining.values().next().value;
    if (first !== undefined) {
      setHintIdx(first);
      soundEngine.play('success');
    }
  };

  const litCount = grid.filter(Boolean).length;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>{level}</strong>
          </span>
          <span>
            Moves: <strong>{moves}</strong> (Par: {puzzle.par})
          </span>
          <span>
            Lit: <strong>{litCount}</strong>
          </span>
        </div>

        <div className="g-controls">
          {[3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              className={`g-btn ${size === s ? 'active' : ''}`}
              onClick={() => startNewPuzzle(s, 1)}
            >
              {s}×{s}
            </button>
          ))}
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleUndo}>
          ↶ Undo
        </button>
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Exact Hint
        </button>
        <button type="button" className="g-btn" onClick={handleRestartLevel}>
          ↻ Retry Board
        </button>
        <button type="button" className="g-btn" onClick={() => startNewPuzzle(size, level + 1)}>
          Skip →
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          All Lights Extinguished in {moves} Moves!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => startNewPuzzle(size, level + 1)}
          >
            Next Level →
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Neon Lights Toggle Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gap: '10px',
          width: '100%',
          maxWidth: size === 3 ? '300px' : size === 4 ? '360px' : '420px',
          padding: '16px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {grid.map((isOn, idx) => {
          const isHint = hintIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellTap(idx)}
              aria-label={`Light ${idx + 1} ${isOn ? 'On' : 'Off'}`}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '12px',
                cursor: solved ? 'default' : 'pointer',
                border: isHint
                  ? '3px solid #38bdf8'
                  : isOn
                  ? '2px solid #fbbf24'
                  : '1px solid #23304a',
                background: isOn
                  ? 'radial-gradient(circle at 35% 35%, #fef08a, #f59e0b 65%, #b45309)'
                  : '#141c2e',
                boxShadow: isOn
                  ? '0 0 22px rgba(245, 158, 11, 0.55)'
                  : isHint
                  ? '0 0 14px rgba(56, 189, 248, 0.55)'
                  : 'inset 0 2px 6px rgba(0,0,0,0.6)',
                transition: 'transform 0.1s ease, background 0.15s ease, box-shadow 0.15s ease',
              }}
            />
          );
        })}
      </div>
      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tapping any tile flips its own power state plus its Up, Down, Left, and Right neighbors. Turn every tile dark to clear the board.
      </small>
    </div>
  );
}
