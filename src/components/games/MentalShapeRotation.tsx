'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type CellCoord = [number, number];

interface RotationLevel {
  gridSize: number;
  baseShape: CellCoord[];
  targetAngle: number;
  options: CellCoord[][];
  correctIdx: number;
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

function normalizeShape(cells: CellCoord[], gridSize: number): CellCoord[] {
  const minR = Math.min(...cells.map(([r]) => r));
  const maxR = Math.max(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  const maxC = Math.max(...cells.map(([, c]) => c));
  const offR = Math.floor((gridSize - (maxR - minR + 1)) / 2) - minR;
  const offC = Math.floor((gridSize - (maxC - minC + 1)) / 2) - minC;
  return cells
    .map(([r, c]) => [r + offR, c + offC] as CellCoord)
    .sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
}

function shapeKey(cells: CellCoord[]): string {
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  return cells
    .map(([r, c]) => `${r - minR},${c - minC}`)
    .sort()
    .join('|');
}

function rotate90(cells: CellCoord[], times: number, gridSize: number): CellCoord[] {
  let cur = cells;
  for (let t = 0; t < times; t++) {
    cur = cur.map(([r, c]) => [c, gridSize - 1 - r] as CellCoord);
  }
  return normalizeShape(cur, gridSize);
}

function mirrorH(cells: CellCoord[], gridSize: number): CellCoord[] {
  return normalizeShape(
    cells.map(([r, c]) => [r, gridSize - 1 - c] as CellCoord),
    gridSize
  );
}

function generateRotationLevel(levelNum: number): RotationLevel {
  const gridSize = 5;
  const blockCount = Math.min(9, 5 + Math.floor((levelNum - 1) / 4));
  const rng = mulberry32(levelNum * 2654435761 + 8887);

  let baseShape: CellCoord[] = [];

  // Build an asymmetric connected polyomino (mirror must never equal any rotation)
  for (let attempt = 0; attempt < 120; attempt++) {
    const start: CellCoord = [2, 2];
    const cells: CellCoord[] = [start];
    const used = new Set<string>(['2,2']);

    while (cells.length < blockCount) {
      const frontier: CellCoord[] = [];
      for (const [r, c] of cells) {
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize && !used.has(`${nr},${nc}`)) {
            frontier.push([nr, nc]);
          }
        }
      }
      if (!frontier.length) break;
      const pick = frontier[Math.floor(rng() * frontier.length)];
      cells.push(pick);
      used.add(`${pick[0]},${pick[1]}`);
    }

    const norm = normalizeShape(cells, gridSize);
    const rotKeys = new Set([0, 1, 2, 3].map((t) => shapeKey(rotate90(norm, t, gridSize))));
    const mirKey = shapeKey(mirrorH(norm, gridSize));
    if (!rotKeys.has(mirKey)) {
      baseShape = norm;
      break;
    }
  }

  if (!baseShape.length) {
    baseShape = normalizeShape([[1, 1], [2, 1], [3, 1], [3, 2], [2, 3]], gridSize);
  }

  const rotTimes = 1 + Math.floor(rng() * 3); // 90, 180, or 270 deg
  const targetAngle = rotTimes * 90;
  const correctShape = rotate90(baseShape, rotTimes, gridSize);
  const allValidRotKeys = new Set([0, 1, 2, 3].map((t) => shapeKey(rotate90(baseShape, t, gridSize))));

  const decoys: CellCoord[][] = [];
  const usedOptionKeys = new Set<string>([shapeKey(correctShape)]);

  // Decoy 1 & 2: Mirror flipped rotations
  const mirBase = mirrorH(baseShape, gridSize);
  for (const mt of [0, 1, 2, 3].sort(() => rng() - 0.5)) {
    if (decoys.length >= 2) break;
    const cand = rotate90(mirBase, mt, gridSize);
    const k = shapeKey(cand);
    if (!allValidRotKeys.has(k) && !usedOptionKeys.has(k)) {
      decoys.push(cand);
      usedOptionKeys.add(k);
    }
  }

  // Decoy 3+: Single-block mutation of a rotated figure
  for (let tries = 0; tries < 80 && decoys.length < 3; tries++) {
    const src = rotate90(baseShape, Math.floor(rng() * 4), gridSize);
    const remIdx = Math.floor(rng() * src.length);
    const subset = src.filter((_, i) => i !== remIdx);
    const used = new Set(subset.map(([r, c]) => `${r},${c}`));
    const cands: CellCoord[] = [];
    for (const [r, c] of subset) {
      for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < gridSize && nc >= 0 && nc < gridSize && !used.has(`${nr},${nc}`)) {
          cands.push([nr, nc]);
        }
      }
    }
    if (!cands.length) continue;
    const mutated = normalizeShape([...subset, cands[Math.floor(rng() * cands.length)]], gridSize);
    const k = shapeKey(mutated);
    if (!allValidRotKeys.has(k) && !usedOptionKeys.has(k)) {
      decoys.push(mutated);
      usedOptionKeys.add(k);
    }
  }

  const tagged = [
    { shape: correctShape, isCorrect: true },
    ...decoys.slice(0, 3).map((shape) => ({ shape, isCorrect: false })),
  ];
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }

  return {
    gridSize,
    baseShape,
    targetAngle,
    options: tagged.map((t) => t.shape),
    correctIdx: tagged.findIndex((t) => t.isCorrect),
  };
}

function ShapeMiniGrid({
  cells,
  gridSize,
  color,
  sizePx = 116,
}: {
  cells: CellCoord[];
  gridSize: number;
  color: string;
  sizePx?: number;
}) {
  const set = new Set(cells.map(([r, c]) => `${r},${c}`));
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        gap: '3px',
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        margin: '0 auto',
      }}
    >
      {Array.from({ length: gridSize * gridSize }, (_, idx) => {
        const r = Math.floor(idx / gridSize);
        const c = idx % gridSize;
        const filled = set.has(`${r},${c}`);
        return (
          <div
            key={idx}
            style={{
              borderRadius: '4px',
              background: filled ? color : 'rgba(30, 41, 59, 0.35)',
              border: filled ? '1px solid rgba(255,255,255,0.45)' : '1px solid rgba(51,65,85,0.25)',
            }}
          />
        );
      })}
    </div>
  );
}

export default function MentalShapeRotation({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const level = useMemo(() => generateRotationLevel(levelNum), [levelNum]);
  const [picked, setPicked] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  const loadLevel = useCallback((nextNum: number) => {
    setLevelNum(Math.max(1, nextNum));
    setPicked(null);
    soundEngine.play('click');
  }, []);

  const handlePick = useCallback(
    (idx: number) => {
      if (picked !== null) return;
      setPicked(idx);
      if (idx === level.correctIdx) {
        const nextStreak = streak + 1;
        const gained = 100 + levelNum * 15 + nextStreak * 20;
        const nextScore = score + gained;
        setStreak(nextStreak);
        setScore(nextScore);
        soundEngine.play('win');
        onScore?.(nextScore, 22 + Math.min(70, nextStreak * 5));
      } else {
        setStreak(0);
        soundEngine.play('error');
      }
    },
    [level.correctIdx, levelNum, onScore, picked, score, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (picked === null && e.key >= '1' && e.key <= '4') {
        handlePick(Number(e.key) - 1);
      } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        loadLevel(levelNum + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePick, levelNum, loadLevel, picked]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong>
          </span>
          <span>
            Score: <strong>{score}</strong>
          </span>
          <span>
            Streak: <strong>{streak}🔥</strong>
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

      {/* Reference Target Shape */}
      <div
        style={{
          width: '100%',
          maxWidth: '340px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '18px',
          padding: '16px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#38bdf8', marginBottom: '12px', letterSpacing: '0.6px' }}>
          WHICH OPTION IS THIS EXACT SHAPE ROTATED (NOT MIRRORED)?
        </div>
        <ShapeMiniGrid cells={level.baseShape} gridSize={level.gridSize} color="#38bdf8" sizePx={136} />
      </div>

      {picked !== null && (
        <div className={`g-banner ${picked === level.correctIdx ? 'win' : 'lose'}`}>
          {picked === level.correctIdx
            ? `Spot On! Exact ${level.targetAngle}° clockwise rotation!`
            : `Not quite — Option #${level.correctIdx + 1} was the true ${level.targetAngle}° rotation (others are mirrored or altered).`}{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Next Level #{levelNum + 1} →
          </button>
        </div>
      )}

      {/* 4 Option Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '12px',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        {level.options.map((shape, idx) => {
          const isCorrect = idx === level.correctIdx;
          const isPicked = picked === idx;
          let border = '1px solid #334155';
          let bg = '#141c2e';
          if (picked !== null) {
            if (isCorrect) { border = '2px solid #22c55e'; bg = 'rgba(34,197,94,0.16)'; }
            else if (isPicked) { border = '2px solid #ef4444'; bg = 'rgba(239,68,68,0.16)'; }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => handlePick(idx)}
              style={{
                borderRadius: '14px',
                border,
                background: bg,
                padding: '12px',
                cursor: picked === null ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#94a3b8' }}>OPTION [{idx + 1}]</span>
              <ShapeMiniGrid cells={shape} gridSize={level.gridSize} color="#a855f7" sizePx={104} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
