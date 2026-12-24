'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface PresetPuzzle {
  name: string;
  size: number;
  rows: string[];
}

const PRESETS: PresetPuzzle[] = [
  { name: 'Heart Core', size: 5, rows: ['01010', '11111', '11111', '01110', '00100'] },
  { name: 'Cyber Crown', size: 5, rows: ['10101', '11111', '11111', '10001', '11111'] },
  { name: 'Pixel House', size: 5, rows: ['00100', '01110', '11111', '01010', '01110'] },
  { name: 'Star Emblem', size: 5, rows: ['00100', '11111', '01110', '01010', '10001'] },
  { name: 'Rocket Ship', size: 6, rows: ['001100', '011110', '010010', '011110', '111111', '101101'] },
  { name: 'Neon Cat', size: 6, rows: ['100001', '110011', '111111', '101101', '111111', '011110'] },
  { name: 'Crystal Gem', size: 6, rows: ['011110', '110011', '101101', '111111', '011110', '001100'] },
  { name: 'Arcade Ghost', size: 7, rows: ['0011100', '0111110', '1101011', '1111111', '1111111', '1111111', '1010101'] },
  { name: 'Pine Tree', size: 7, rows: ['0001000', '0011100', '0111110', '0011100', '0111110', '1111111', '0001000'] },
  { name: 'Knight Shield', size: 7, rows: ['1111111', '1001001', '1011101', '1001001', '0101010', '0011100', '0001000'] },
];

type CellState = 0 | 1 | 2; // 0 = empty, 1 = filled, 2 = marked X

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parsePreset(preset: PresetPuzzle): number[][] {
  return preset.rows.map((r) => r.split('').map((ch) => (ch === '1' ? 1 : 0)));
}

function generateProceduralSolution(size: number, seed: number): number[][] {
  const rng = mulberry32(seed);
  const density = size <= 6 ? 0.56 : 0.54;
  const grid: number[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => (rng() < density ? 1 : 0))
  );
  // Guarantee every row and column has at least one filled cell and isn't completely identical/trivial
  for (let i = 0; i < size; i++) {
    if (!grid[i].includes(1)) grid[i][Math.floor(rng() * size)] = 1;
    if (!grid.some((row) => row[i] === 1)) grid[Math.floor(rng() * size)][i] = 1;
  }
  return grid;
}

function buildLevelData(levelNum: number, extraSalt = 0): { title: string; solution: number[][] } {
  if (levelNum <= PRESETS.length && extraSalt === 0) {
    const p = PRESETS[levelNum - 1];
    return { title: p.name, solution: parsePreset(p) };
  }
  const size = levelNum <= 15 ? 6 : levelNum <= 24 ? 7 : 8;
  const seed = levelNum * 7919 + extraSalt * 104729 + 31337;
  return {
    title: `Infinite Matrix #${levelNum}`,
    solution: generateProceduralSolution(size, seed),
  };
}

function getLineClues(line: number[]): number[] {
  const runs: number[] = [];
  let count = 0;
  for (const v of line) {
    if (v === 1) count++;
    else if (count > 0) {
      runs.push(count);
      count = 0;
    }
  }
  if (count > 0) runs.push(count);
  return runs.length ? runs : [0];
}

function arraysEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

export default function PixelPicGrid({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const [title, setTitle] = useState(PRESETS[0].name);
  const [solution, setSolution] = useState<number[][]>(() => parsePreset(PRESETS[0]));
  const [board, setBoard] = useState<CellState[][]>(() =>
    Array.from({ length: PRESETS[0].size }, () => Array(PRESETS[0].size).fill(0))
  );
  const [tool, setTool] = useState<'fill' | 'mark'>('fill');
  const [dragging, setDragging] = useState<CellState | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(false);
  const [history, setHistory] = useState<CellState[][][]>([]);

  const size = solution.length;

  const rowClues = useMemo(() => solution.map((r) => getLineClues(r)), [solution]);
  const colClues = useMemo(
    () => Array.from({ length: size }, (_, c) => getLineClues(solution.map((r) => r[c]))),
    [solution, size]
  );

  const rowDone = useMemo(
    () =>
      board.map((r, i) =>
        arraysEqual(
          getLineClues(r.map((v) => (v === 1 ? 1 : 0))),
          rowClues[i]
        )
      ),
    [board, rowClues]
  );

  const colDone = useMemo(
    () =>
      Array.from({ length: size }, (_, c) =>
        arraysEqual(
          getLineClues(board.map((r) => (r[c] === 1 ? 1 : 0))),
          colClues[c]
        )
      ),
    [board, colClues, size]
  );

  const loadLevel = (nextLevel: number, customSalt = 0) => {
    const safeLvl = Math.max(1, nextLevel);
    const data = buildLevelData(safeLvl, customSalt);
    setLevelNum(safeLvl);
    setTitle(data.title);
    setSolution(data.solution);
    setBoard(Array.from({ length: data.solution.length }, () => Array(data.solution.length).fill(0)));
    setHistory([]);
    setMistakes(0);
    setSolved(false);
    soundEngine.play('click');
  };

  const loadCustomGrid = (gridSize: number) => {
    const sol = generateProceduralSolution(gridSize, Date.now() ^ Math.floor(Math.random() * 1e9));
    setTitle(`Custom ${gridSize}×${gridSize}`);
    setSolution(sol);
    setBoard(Array.from({ length: gridSize }, () => Array(gridSize).fill(0)));
    setHistory([]);
    setMistakes(0);
    setSolved(false);
    soundEngine.play('click');
  };

  const verifyWin = (nextBoard: CellState[][], currentMistakes: number) => {
    const allRowsOk = nextBoard.every((r, i) =>
      arraysEqual(
        getLineClues(r.map((v) => (v === 1 ? 1 : 0))),
        rowClues[i]
      )
    );
    const allColsOk = Array.from({ length: size }, (_, c) =>
      arraysEqual(
        getLineClues(nextBoard.map((r) => (r[c] === 1 ? 1 : 0))),
        colClues[c]
      )
    ).every(Boolean);

    if (allRowsOk && allColsOk) {
      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(120, size * 100 + levelNum * 15 - currentMistakes * 20);
      onScore?.(score, Math.round(score / 12));
    }
  };

  const applyCell = (r: number, c: number, targetVal: CellState, saveHistory: boolean) => {
    if (solved) return;
    if (board[r][c] === targetVal) return;

    if (saveHistory) {
      setHistory((prev) => [...prev.slice(-20), board.map((row) => [...row])]);
    }

    const next = board.map((row) => [...row]);
    next[r][c] = targetVal;
    setBoard(next);
    soundEngine.play(targetVal === 1 ? 'pop' : 'click');
    verifyWin(next, mistakes);
  };

  const handlePointerDown = (r: number, c: number, isRightClick = false) => {
    if (solved) return;
    const desiredMode = isRightClick ? 'mark' : tool;
    const current = board[r][c];
    const nextVal: CellState =
      desiredMode === 'fill' ? (current === 1 ? 0 : 1) : current === 2 ? 0 : 2;
    setDragging(nextVal);
    applyCell(r, c, nextVal, true);
  };

  const handleHint = () => {
    if (solved) return;
    const wrongCells: [number, number][] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const expected: CellState = solution[r][c] === 1 ? 1 : 2;
        if (board[r][c] !== expected) {
          wrongCells.push([r, c]);
        }
      }
    }
    if (!wrongCells.length) return;
    const [hr, hc] = wrongCells[Math.floor(Math.random() * wrongCells.length)];
    const expected: CellState = solution[hr][hc] === 1 ? 1 : 2;
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);
    const next = board.map((row) => [...row]);
    next[hr][hc] = expected;
    setBoard(next);
    soundEngine.play('success');
    verifyWin(next, nextMistakes);
  };

  const handleUndo = () => {
    if (!history.length || solved) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(prev);
    soundEngine.play('click');
  };

  const cellPx = size >= 8 ? 34 : 40;

  return (
    <div
      className="g-wrap"
      onPointerUp={() => setDragging(null)}
      onPointerLeave={() => setDragging(null)}
    >
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞ ({title})</strong>
          </span>
          <span>
            Grid: <strong>{size}×{size}</strong>
          </span>
          <span>
            Hints: <strong>{mistakes}</strong>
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
          <button type="button" className="g-btn" onClick={() => loadCustomGrid(6)}>
            🎲 6×6
          </button>
          <button type="button" className="g-btn" onClick={() => loadCustomGrid(8)}>
            🎲 8×8
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button
          type="button"
          className={`g-btn ${tool === 'fill' ? 'primary' : ''}`}
          onClick={() => setTool('fill')}
        >
          ■ Fill Pixel
        </button>
        <button
          type="button"
          className={`g-btn ${tool === 'mark' ? 'primary' : ''}`}
          onClick={() => setTool('mark')}
        >
          ✕ Mark Empty
        </button>
        <button type="button" className="g-btn" onClick={handleUndo}>
          ↶ Undo
        </button>
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Hint
        </button>
        <button
          type="button"
          className="g-btn"
          onClick={() => {
            setBoard(Array.from({ length: size }, () => Array(size).fill(0)));
            setHistory([]);
            setSolved(false);
          }}
        >
          Clear
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} Revealed: <strong>{title}</strong>!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel(levelNum + 1)}
          >
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}

      <div
        style={{
          overflowX: 'auto',
          maxWidth: '100%',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '14px',
          padding: '12px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `72px repeat(${size}, ${cellPx}px)`,
            gap: '4px',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center' }}>CLUES</div>

          {colClues.map((clue, c) => (
            <div
              key={c}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
                minHeight: '58px',
                paddingBottom: '4px',
                fontSize: size >= 8 ? '0.74rem' : '0.82rem',
                fontWeight: 700,
                color: colDone[c] ? '#4ade80' : '#cbd5e1',
                background: colDone[c] ? 'rgba(34,197,94,0.12)' : 'rgba(30,41,59,0.5)',
                borderRadius: '6px',
              }}
            >
              {clue.map((n, i) => (
                <span key={i}>{n}</span>
              ))}
            </div>
          ))}

          {board.map((row, r) => (
            <React.Fragment key={r}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '5px',
                  padding: '0 7px',
                  height: `${cellPx}px`,
                  alignItems: 'center',
                  fontSize: size >= 8 ? '0.74rem' : '0.82rem',
                  fontWeight: 700,
                  color: rowDone[r] ? '#4ade80' : '#cbd5e1',
                  background: rowDone[r] ? 'rgba(34,197,94,0.12)' : 'rgba(30,41,59,0.5)',
                  borderRadius: '6px',
                }}
              >
                {rowClues[r].map((n, i) => (
                  <span key={i}>{n}</span>
                ))}
              </div>

              {row.map((val, c) => (
                <button
                  key={c}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handlePointerDown(r, c, e.button === 2);
                  }}
                  onPointerEnter={() => {
                    if (dragging !== null) applyCell(r, c, dragging, false);
                  }}
                  onContextMenu={(e) => e.preventDefault()}
                  aria-label={`Row ${r + 1} Column ${c + 1}`}
                  style={{
                    width: `${cellPx}px`,
                    height: `${cellPx}px`,
                    borderRadius: '6px',
                    border: val === 1 ? '1px solid #a78bfa' : '1px solid #334155',
                    background:
                      val === 1
                        ? 'linear-gradient(135deg, #8b5cf6, #38bdf8)'
                        : val === 2
                        ? '#111827'
                        : '#1e293b',
                    color: '#ef4444',
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    cursor: solved ? 'default' : 'pointer',
                    padding: 0,
                  }}
                >
                  {val === 2 ? '×' : ''}
                </button>
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
