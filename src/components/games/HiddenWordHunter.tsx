'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type ThemeKey = 'space' | 'science' | 'nature' | 'tech';

const WORD_THEMES: Record<ThemeKey, { label: string; words: string[] }> = {
  space: {
    label: 'Cosmos',
    words: ['PLANET', 'ORBIT', 'COMET', 'NEBULA', 'GALAXY', 'QUASAR', 'METEOR', 'PULSAR', 'SATURN', 'LUNAR', 'SOLAR', 'COSMOS'],
  },
  science: {
    label: 'Science',
    words: ['ATOM', 'PROTON', 'PHOTON', 'ENZYME', 'CARBON', 'OXYGEN', 'MATRIX', 'PRISM', 'LASER', 'QUARK', 'ENERGY', 'VECTOR'],
  },
  nature: {
    label: 'Nature',
    words: ['FOREST', 'CANYON', 'RIVER', 'GLACIER', 'MEADOW', 'ISLAND', 'CORAL', 'SUMMIT', 'VALLEY', 'BREEZE', 'ORCHID', 'TUNDRA'],
  },
  tech: {
    label: 'Tech',
    words: ['BINARY', 'SERVER', 'KERNEL', 'PIXEL', 'CIPHER', 'SCRIPT', 'ROUTER', 'MEMORY', 'SOCKET', 'LOGIC', 'BUFFER', 'PYTHON'],
  },
};

interface PlacedWord {
  word: string;
  cells: [number, number][];
}

interface WordPuzzle {
  size: number;
  grid: string[][];
  placed: PlacedWord[];
}

const DIRS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
  [0, -1],
  [-1, 0],
];

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function generateWordGrid(theme: ThemeKey, size = 10, wordCount = 7): WordPuzzle {
  const pool = [...WORD_THEMES[theme].words]
    .filter((w) => w.length <= size)
    .sort(() => Math.random() - 0.5);

  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  const placed: PlacedWord[] = [];

  for (const word of pool) {
    if (placed.length >= wordCount) break;
    let success = false;

    for (let attempt = 0; attempt < 90 && !success; attempt++) {
      const [dr, dc] = DIRS[Math.floor(Math.random() * DIRS.length)];
      const r0 = Math.floor(Math.random() * size);
      const c0 = Math.floor(Math.random() * size);
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);

      if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;

      let fits = true;
      const coords: [number, number][] = [];
      for (let i = 0; i < word.length; i++) {
        const r = r0 + dr * i;
        const c = c0 + dc * i;
        const existing = grid[r][c];
        if (existing !== '' && existing !== word[i]) {
          fits = false;
          break;
        }
        coords.push([r, c]);
      }

      if (fits) {
        coords.forEach(([r, c], i) => {
          grid[r][c] = word[i];
        });
        placed.push({ word, cells: coords });
        success = true;
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        grid[r][c] = ALPHA[Math.floor(Math.random() * ALPHA.length)];
      }
    }
  }

  return { size, grid, placed };
}

function getLineCells(a: [number, number], b: [number, number]): [number, number][] | null {
  const dr = b[0] - a[0];
  const dc = b[1] - a[1];
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [a];

  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;

  const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
  const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
  const cells: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push([a[0] + stepR * i, a[1] + stepC * i]);
  }
  return cells;
}

export default function HiddenWordHunter({ onScore }: GameComponentProps) {
  const [theme, setTheme] = useState<ThemeKey>('space');
  const [puzzle, setPuzzle] = useState<WordPuzzle>(() => generateWordGrid('space'));
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [anchor, setAnchor] = useState<[number, number] | null>(null);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);

  const startTheme = useCallback((nextTheme: ThemeKey) => {
    setTheme(nextTheme);
    setPuzzle(generateWordGrid(nextTheme));
    setFoundWords([]);
    setAnchor(null);
    setHoverCell(null);
    setIsDragging(false);
    setHintCell(null);
    setHintsUsed(0);
    soundEngine.play('click');
  }, []);

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    puzzle.placed.forEach((p) => {
      if (foundWords.includes(p.word)) {
        p.cells.forEach(([r, c]) => s.add(`${r},${c}`));
      }
    });
    return s;
  }, [foundWords, puzzle.placed]);

  const activeLine = useMemo(() => {
    if (!anchor) return new Set<string>();
    const target = hoverCell || anchor;
    const line = getLineCells(anchor, target);
    if (!line) return new Set<string>([`${anchor[0]},${anchor[1]}`]);
    return new Set(line.map(([r, c]) => `${r},${c}`));
  }, [anchor, hoverCell]);

  const tryCommitSelection = useCallback(
    (start: [number, number], end: [number, number]) => {
      const line = getLineCells(start, end);
      if (!line || line.length < 3) return false;

      const forward = line.map(([r, c]) => puzzle.grid[r][c]).join('');
      const backward = forward.split('').reverse().join('');

      const match = puzzle.placed.find(
        (p) => !foundWords.includes(p.word) && (p.word === forward || p.word === backward)
      );

      if (match) {
        const nextFound = [...foundWords, match.word];
        setFoundWords(nextFound);
        setHintCell(null);

        if (nextFound.length === puzzle.placed.length) {
          soundEngine.play('win');
          const score = Math.max(180, puzzle.placed.length * 100 - hintsUsed * 45);
          onScore?.(score, 35 + puzzle.placed.length * 5);
        } else {
          soundEngine.play('success');
        }
        return true;
      }
      return false;
    },
    [foundWords, hintsUsed, onScore, puzzle.grid, puzzle.placed]
  );

  const handleCellDown = (r: number, c: number) => {
    if (foundWords.length === puzzle.placed.length) return;

    if (anchor && !isDragging) {
      if (anchor[0] === r && anchor[1] === c) {
        setAnchor(null);
        setHoverCell(null);
        return;
      }
      const matched = tryCommitSelection(anchor, [r, c]);
      if (matched) {
        setAnchor(null);
        setHoverCell(null);
        return;
      }
    }

    setAnchor([r, c]);
    setHoverCell([r, c]);
    setIsDragging(true);
    soundEngine.play('click');
  };

  const handlePointerUp = () => {
    if (!isDragging || !anchor) return;
    setIsDragging(false);
    if (hoverCell && (hoverCell[0] !== anchor[0] || hoverCell[1] !== anchor[1])) {
      const matched = tryCommitSelection(anchor, hoverCell);
      if (!matched) soundEngine.play('error');
      setAnchor(null);
      setHoverCell(null);
    }
  };

  const handleHint = () => {
    const remaining = puzzle.placed.find((p) => !foundWords.includes(p.word));
    if (!remaining) return;
    const [hr, hc] = remaining.cells[0];
    setHintCell(`${hr},${hc}`);
    setHintsUsed((h) => h + 1);
    soundEngine.play('success');
  };

  const allFound = foundWords.length === puzzle.placed.length;

  return (
    <div
      className="g-wrap"
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Found: <strong>{foundWords.length}/{puzzle.placed.length}</strong>
          </span>
          <span>
            Hints: <strong>{hintsUsed}</strong>
          </span>
        </div>

        <div className="g-controls">
          {(Object.keys(WORD_THEMES) as ThemeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`g-btn ${theme === key ? 'active' : ''}`}
              onClick={() => startTheme(key)}
            >
              {WORD_THEMES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint} disabled={allFound}>
          💡 Reveal First Letter
        </button>
        <button type="button" className="g-btn" onClick={() => startTheme(theme)}>
          ↻ Fresh Board
        </button>
      </div>

      {allFound && (
        <div className="g-banner win">
          All {puzzle.placed.length} Words Discovered!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => startTheme(theme)}
          >
            New Grid →
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', maxWidth: '520px' }}>
        {puzzle.placed.map((p) => {
          const isDone = foundWords.includes(p.word);
          return (
            <span
              key={p.word}
              style={{
                padding: '5px 12px',
                borderRadius: '999px',
                fontSize: '0.84rem',
                fontWeight: 700,
                letterSpacing: '0.6px',
                background: isDone ? 'rgba(16, 185, 129, 0.2)' : '#141c2e',
                border: isDone ? '1px solid #10b981' : '1px solid #334155',
                color: isDone ? '#6ee7b7' : '#e2e8f0',
                textDecoration: isDone ? 'line-through' : 'none',
              }}
            >
              {p.word}
            </span>
          );
        })}
      </div>

      <div
        role="grid"
        aria-label="Hidden Word Hunter Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          gap: '4px',
          width: '100%',
          maxWidth: '440px',
          padding: '10px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '14px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        {puzzle.grid.map((row, r) =>
          row.map((letter, c) => {
            const key = `${r},${c}`;
            const isSelected = activeLine.has(key);
            const isFound = foundCellSet.has(key);
            const isHint = hintCell === key;

            return (
              <button
                key={key}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleCellDown(r, c);
                }}
                onPointerEnter={() => {
                  if (isDragging) setHoverCell([r, c]);
                }}
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: '6px',
                  border: isSelected
                    ? '2px solid #38bdf8'
                    : isHint
                    ? '2px solid #f59e0b'
                    : isFound
                    ? '1px solid #10b981'
                    : '1px solid #1e293b',
                  background: isSelected
                    ? 'rgba(56, 189, 248, 0.32)'
                    : isFound
                    ? 'rgba(16, 185, 129, 0.22)'
                    : isHint
                    ? 'rgba(245, 158, 11, 0.25)'
                    : '#141c2e',
                  color: isFound ? '#a7f3d0' : '#f8fafc',
                  fontWeight: 800,
                  fontSize: '0.96rem',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: allFound ? 'default' : 'pointer',
                  padding: 0,
                }}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Drag across letters in a straight line (horizontal, vertical, or diagonal), or tap the first letter and then the last letter!
      </small>
    </div>
  );
}
