'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type DifficultyKey = 'easy' | 'medium' | 'hard';

interface DiffConfig {
  label: string;
  size: number;
  mines: number;
  baseScore: number;
}

const DIFFS: Record<DifficultyKey, DiffConfig> = {
  easy: { label: 'Easy (8×8)', size: 8, mines: 10, baseScore: 300 },
  medium: { label: 'Medium (10×10)', size: 10, mines: 18, baseScore: 600 },
  hard: { label: 'Hard (12×12)', size: 12, mines: 28, baseScore: 1000 },
};

interface Cell {
  mine: boolean;
  revealed: boolean;
  flagged: boolean;
  adj: number;
}

const NUM_COLORS: Record<number, string> = {
  1: '#38bdf8',
  2: '#4ade80',
  3: '#f87171',
  4: '#a78bfa',
  5: '#fb923c',
  6: '#2dd4bf',
  7: '#f472b6',
  8: '#e2e8f0',
};

function createEmptyBoard(size: number): Cell[] {
  return Array.from({ length: size * size }, () => ({
    mine: false,
    revealed: false,
    flagged: false,
    adj: 0,
  }));
}

function getNeighbors(idx: number, size: number): number[] {
  const r = Math.floor(idx / size);
  const c = idx % size;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        out.push(nr * size + nc);
      }
    }
  }
  return out;
}

function populateMines(size: number, mineCount: number, safeIdx: number): Cell[] {
  const board = createEmptyBoard(size);
  const excluded = new Set<number>([safeIdx, ...getNeighbors(safeIdx, size)]);
  const pool: number[] = [];
  for (let i = 0; i < size * size; i++) {
    if (!excluded.has(i)) pool.push(i);
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  for (let i = 0; i < Math.min(mineCount, pool.length); i++) {
    board[pool[i]].mine = true;
  }

  for (let i = 0; i < board.length; i++) {
    if (!board[i].mine) {
      board[i].adj = getNeighbors(i, size).filter((n) => board[n].mine).length;
    }
  }
  return board;
}

export default function MineGridLogic({ onScore }: GameComponentProps) {
  const [diff, setDiff] = useState<DifficultyKey>('easy');
  const [board, setBoard] = useState<Cell[]>(() => createEmptyBoard(DIFFS.easy.size));
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [flagMode, setFlagMode] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCell, setHintCell] = useState<number | null>(null);

  const cfg = DIFFS[diff];

  const resetGame = useCallback((nextDiff: DifficultyKey) => {
    setDiff(nextDiff);
    setBoard(createEmptyBoard(DIFFS[nextDiff].size));
    setStarted(false);
    setStatus('playing');
    setSeconds(0);
    setHintsUsed(0);
    setHintCell(null);
    soundEngine.play('click');
  }, []);

  useEffect(() => {
    if (!started || status !== 'playing') return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, status]);

  const floodReveal = (grid: Cell[], startIdx: number, size: number) => {
    const queue = [startIdx];
    const visited = new Set<number>([startIdx]);
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const cell = grid[curr];
      if (cell.flagged) continue;
      cell.revealed = true;
      if (cell.adj === 0 && !cell.mine) {
        for (const n of getNeighbors(curr, size)) {
          if (!visited.has(n) && !grid[n].revealed && !grid[n].flagged) {
            visited.add(n);
            queue.push(n);
          }
        }
      }
    }
  };

  const checkWinAndScore = (grid: Cell[], currentHints: number) => {
    const safeRemaining = grid.filter((c) => !c.mine && !c.revealed).length;
    if (safeRemaining === 0) {
      grid.forEach((c) => {
        if (c.mine) c.flagged = true;
      });
      setStatus('won');
      soundEngine.play('win');
      const speedBonus = Math.max(0, 300 - seconds * 2);
      const finalScore = Math.max(100, cfg.baseScore + speedBonus - currentHints * 40);
      onScore?.(finalScore, Math.round(finalScore / 15));
      return true;
    }
    return false;
  };

  const handleCellAction = (idx: number, forceFlag = false) => {
    if (status !== 'playing') return;
    setHintCell(null);

    const shouldFlag = forceFlag || flagMode;
    let nextBoard = board.map((c) => ({ ...c }));

    if (!started) {
      if (shouldFlag) return;
      nextBoard = populateMines(cfg.size, cfg.mines, idx);
      setStarted(true);
      floodReveal(nextBoard, idx, cfg.size);
      soundEngine.play('pop');
      setBoard(nextBoard);
      checkWinAndScore(nextBoard, hintsUsed);
      return;
    }

    const target = nextBoard[idx];

    if (shouldFlag) {
      if (target.revealed) return;
      target.flagged = !target.flagged;
      soundEngine.play('click');
      setBoard(nextBoard);
      return;
    }

    if (target.revealed && target.adj > 0) {
      const neighbors = getNeighbors(idx, cfg.size);
      const adjFlags = neighbors.filter((n) => nextBoard[n].flagged).length;
      if (adjFlags === target.adj) {
        let hitMine = false;
        for (const n of neighbors) {
          if (!nextBoard[n].flagged && !nextBoard[n].revealed) {
            if (nextBoard[n].mine) {
              hitMine = true;
              nextBoard[n].revealed = true;
            } else {
              floodReveal(nextBoard, n, cfg.size);
            }
          }
        }
        if (hitMine) {
          nextBoard.forEach((c) => {
            if (c.mine) c.revealed = true;
          });
          setBoard(nextBoard);
          setStatus('lost');
          soundEngine.play('error');
          return;
        }
        soundEngine.play('pop');
        setBoard(nextBoard);
        checkWinAndScore(nextBoard, hintsUsed);
      }
      return;
    }

    if (target.flagged || target.revealed) return;

    if (target.mine) {
      nextBoard.forEach((c) => {
        if (c.mine) c.revealed = true;
      });
      setBoard(nextBoard);
      setStatus('lost');
      soundEngine.play('error');
      return;
    }

    floodReveal(nextBoard, idx, cfg.size);
    soundEngine.play('pop');
    setBoard(nextBoard);
    checkWinAndScore(nextBoard, hintsUsed);
  };

  const handleHint = () => {
    if (status !== 'playing') return;
    if (!started) {
      const center = Math.floor((cfg.size * cfg.size) / 2);
      handleCellAction(center, false);
      return;
    }
    const candidates = board
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !c.mine && !c.revealed && !c.flagged);
    if (candidates.length === 0) return;

    const pick = candidates[Math.floor(Math.random() * candidates.length)].idx;
    const nextBoard = board.map((c) => ({ ...c }));
    floodReveal(nextBoard, pick, cfg.size);
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    setHintCell(pick);
    soundEngine.play('success');
    setBoard(nextBoard);
    checkWinAndScore(nextBoard, nextHints);
  };

  const flagsPlaced = board.filter((c) => c.flagged).length;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Mines: <strong>{cfg.mines - flagsPlaced}</strong>
          </span>
          <span>
            Time: <strong>{seconds}s</strong>
          </span>
          <span>
            Hints: <strong>{hintsUsed}</strong>
          </span>
        </div>

        <div className="g-controls">
          {(Object.keys(DIFFS) as DifficultyKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`g-btn ${diff === key ? 'active' : ''}`}
              onClick={() => resetGame(key)}
            >
              {DIFFS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="g-controls" style={{ width: '100%', justifyContent: 'center' }}>
        <button
          type="button"
          className={`g-btn ${!flagMode ? 'primary' : ''}`}
          onClick={() => setFlagMode(false)}
        >
          ⛏ Reveal Mode
        </button>
        <button
          type="button"
          className={`g-btn ${flagMode ? 'primary' : ''}`}
          onClick={() => setFlagMode(true)}
        >
          🚩 Flag Mode
        </button>
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Safe Hint
        </button>
        <button type="button" className="g-btn" onClick={() => resetGame(diff)}>
          ↻ Restart
        </button>
      </div>

      {status === 'won' && (
        <div className="g-banner win">
          Sector Cleared in {seconds}s! All {cfg.mines} hazards neutralized safely.
        </div>
      )}
      {status === 'lost' && (
        <div className="g-banner lose">
          Hazard Detonated! Tap Restart to launch a fresh minefield.
        </div>
      )}

      <div
        role="grid"
        aria-label="Mine Grid Logic Board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))`,
          gap: '4px',
          width: '100%',
          maxWidth: cfg.size <= 8 ? '380px' : cfg.size <= 10 ? '440px' : '500px',
          padding: '10px',
          background: '#090d16',
          borderRadius: '14px',
          border: '1px solid #23304a',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {board.map((cell, idx) => {
          const isHint = hintCell === idx;
          let bg = '#1e293b';
          let border = '1px solid #334155';
          if (cell.revealed) {
            bg = cell.mine ? '#7f1d1d' : '#0f172a';
            border = isHint ? '1px solid #38bdf8' : '1px solid #1e293b';
          } else if (cell.flagged) {
            bg = '#272038';
            border = '1px solid #f59e0b';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleCellAction(idx, false)}
              onContextMenu={(e) => {
                e.preventDefault();
                handleCellAction(idx, true);
              }}
              aria-label={`Tile ${idx + 1}`}
              style={{
                aspectRatio: '1 / 1',
                display: 'grid',
                placeItems: 'center',
                borderRadius: '6px',
                background: bg,
                border,
                color: cell.adj > 0 ? NUM_COLORS[cell.adj] : '#f8fafc',
                fontWeight: 800,
                fontSize: cfg.size >= 12 ? '0.82rem' : '0.98rem',
                cursor: status === 'playing' ? 'pointer' : 'default',
                padding: 0,
              }}
            >
              {cell.revealed
                ? cell.mine
                  ? '💣'
                  : cell.adj > 0
                  ? cell.adj
                  : ''
                : cell.flagged
                ? '🚩'
                : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}
