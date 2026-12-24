'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface MazeCell {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

function generateMaze(size: number): MazeCell[][] {
  const grid: MazeCell[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ top: true, right: true, bottom: true, left: true }))
  );
  const visited: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const stack: [number, number][] = [[0, 0]];
  visited[0][0] = true;

  while (stack.length > 0) {
    const [r, c] = stack[stack.length - 1];
    const neighbors: { nr: number; nc: number; wall: keyof MazeCell; opp: keyof MazeCell }[] = [];

    if (r > 0 && !visited[r - 1][c]) neighbors.push({ nr: r - 1, nc: c, wall: 'top', opp: 'bottom' });
    if (r < size - 1 && !visited[r + 1][c]) neighbors.push({ nr: r + 1, nc: c, wall: 'bottom', opp: 'top' });
    if (c > 0 && !visited[r][c - 1]) neighbors.push({ nr: r, nc: c - 1, wall: 'left', opp: 'right' });
    if (c < size - 1 && !visited[r][c + 1]) neighbors.push({ nr: r, nc: c + 1, wall: 'right', opp: 'left' });

    if (neighbors.length > 0) {
      const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[r][c][pick.wall] = false;
      grid[pick.nr][pick.nc][pick.opp] = false;
      visited[pick.nr][pick.nc] = true;
      stack.push([pick.nr, pick.nc]);
    } else {
      stack.pop();
    }
  }
  return grid;
}

function findShortestPath(
  maze: MazeCell[][],
  start: [number, number],
  goal: [number, number]
): [number, number][] {
  const size = maze.length;
  const queue: [number, number][] = [start];
  const parent = new Map<string, string | null>();
  parent.set(`${start[0]},${start[1]}`, null);

  while (queue.length > 0) {
    const [r, c] = queue.shift()!;
    if (r === goal[0] && c === goal[1]) break;
    const cell = maze[r][c];
    const moves: [number, number, boolean][] = [
      [r - 1, c, !cell.top],
      [r + 1, c, !cell.bottom],
      [r, c - 1, !cell.left],
      [r, c + 1, !cell.right],
    ];
    for (const [nr, nc, open] of moves) {
      const k = `${nr},${nc}`;
      if (open && nr >= 0 && nr < size && nc >= 0 && nc < size && !parent.has(k)) {
        parent.set(k, `${r},${c}`);
        queue.push([nr, nc]);
      }
    }
  }

  const path: [number, number][] = [];
  let curr: string | null = `${goal[0]},${goal[1]}`;
  while (curr) {
    const [r, c] = curr.split(',').map(Number);
    path.push([r, c]);
    curr = parent.get(curr) || null;
  }
  return path.reverse();
}

export default function TorchLabyrinthEscape({ onScore }: GameComponentProps) {
  const [level, setLevel] = useState(1);
  const [torchMode, setTorchMode] = useState(true);
  const [maze, setMaze] = useState<MazeCell[][]>(() => generateMaze(7));
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [visited, setVisited] = useState<Set<string>>(() => new Set(['0,0']));
  const [steps, setSteps] = useState(0);
  const [hintPath, setHintPath] = useState<Set<string>>(() => new Set());
  const [won, setWon] = useState(false);

  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const launchLevel = useCallback((nextLevel: number) => {
    const nextSize = Math.min(15, 7 + Math.floor((nextLevel - 1) / 2) * 2);
    setLevel(nextLevel);
    setMaze(generateMaze(nextSize));
    setPos([0, 0]);
    setVisited(new Set(['0,0']));
    setSteps(0);
    setHintPath(new Set());
    setWon(false);
    soundEngine.play('click');
  }, []);

  const movePlayer = useCallback(
    (dr: number, dc: number) => {
      if (won) return;
      const [r, c] = pos;
      const cell = maze[r][c];
      if (dr === -1 && cell.top) return;
      if (dr === 1 && cell.bottom) return;
      if (dc === -1 && cell.left) return;
      if (dc === 1 && cell.right) return;

      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= maze.length || nc < 0 || nc >= maze.length) return;

      const nextSteps = steps + 1;
      setPos([nr, nc]);
      setSteps(nextSteps);
      setVisited((prev) => new Set(prev).add(`${nr},${nc}`));

      if (nr === maze.length - 1 && nc === maze.length - 1) {
        setWon(true);
        soundEngine.play('win');
        const bonus = torchMode ? 150 : 60;
        const score = Math.max(120, level * 140 + bonus - Math.floor(nextSteps * 1.5));
        onScore?.(score, 25 + level * 6);
      } else {
        soundEngine.play('click');
      }
    },
    [level, maze, onScore, pos, steps, torchMode, won]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (won) return;
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (e.key === 'ArrowDown' || k === 's') {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (e.key === 'ArrowLeft' || k === 'a') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [movePlayer, won]);

  const handleCompassHint = () => {
    if (won) return;
    const path = findShortestPath(maze, pos, [maze.length - 1, maze.length - 1]);
    const trail = new Set(path.slice(1, 6).map(([r, c]) => `${r},${c}`));
    setHintPath(trail);
    soundEngine.play('success');
  };

  const mazeSize = maze.length;
  const torchRadius = 2.45;

  const isVisible = useMemo(() => {
    return (r: number, c: number) => {
      if (!torchMode || won) return true;
      const dist = Math.hypot(r - pos[0], c - pos[1]);
      return dist <= torchRadius;
    };
  }, [pos, torchMode, won]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Floor: <strong>{level}</strong> ({mazeSize}×{mazeSize})
          </span>
          <span>
            Steps: <strong>{steps}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className={`g-btn ${torchMode ? 'active' : ''}`}
            onClick={() => setTorchMode(true)}
          >
            🔦 Torchlight
          </button>
          <button
            type="button"
            className={`g-btn ${!torchMode ? 'active' : ''}`}
            onClick={() => setTorchMode(false)}
          >
            ☀ Full Map
          </button>
          <button type="button" className="g-btn" onClick={handleCompassHint} disabled={won}>
            🧭 Flare Hint
          </button>
          <button type="button" className="g-btn" onClick={() => launchLevel(level)}>
            ↻ New Maze
          </button>
        </div>
      </div>

      {won && (
        <div className="g-banner win">
          Labyrinth Floor {level} Escaped in {steps} Steps!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => launchLevel(level + 1)}
          >
            Enter Floor {level + 1} →
          </button>
        </div>
      )}

      <div
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart.current.x;
          const dy = t.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) movePlayer(0, dx > 0 ? 1 : -1);
          else movePlayer(dy > 0 ? 1 : -1, 0);
        }}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${mazeSize}, minmax(0, 1fr))`,
          width: '100%',
          maxWidth: '420px',
          aspectRatio: '1 / 1',
          background: '#050811',
          border: '2px solid #23304a',
          borderRadius: '14px',
          padding: '6px',
          userSelect: 'none',
          touchAction: 'none',
        }}
      >
        {maze.map((row, r) =>
          row.map((cell, c) => {
            const key = `${r},${c}`;
            const isPlayer = pos[0] === r && pos[1] === c;
            const isExit = r === mazeSize - 1 && c === mazeSize - 1;
            const lit = isVisible(r, c);
            const wasVisited = visited.has(key);
            const isFlare = hintPath.has(key);

            const wallColor = lit ? '#38bdf8' : wasVisited ? '#1e293b' : '#050811';

            return (
              <div
                key={key}
                style={{
                  position: 'relative',
                  borderTop: cell.top ? `2px solid ${wallColor}` : '2px solid transparent',
                  borderRight: cell.right ? `2px solid ${wallColor}` : '2px solid transparent',
                  borderBottom: cell.bottom ? `2px solid ${wallColor}` : '2px solid transparent',
                  borderLeft: cell.left ? `2px solid ${wallColor}` : '2px solid transparent',
                  background: isPlayer
                    ? 'radial-gradient(circle, #fde047, #f59e0b 65%, transparent)'
                    : isExit && (lit || !torchMode || won)
                    ? 'rgba(34, 197, 94, 0.35)'
                    : isFlare
                    ? 'rgba(56, 189, 248, 0.25)'
                    : lit
                    ? 'rgba(245, 158, 11, 0.08)'
                    : wasVisited
                    ? 'rgba(30, 41, 59, 0.35)'
                    : '#050811',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {isPlayer && (
                  <span
                    style={{
                      width: '62%',
                      height: '62%',
                      borderRadius: '50%',
                      background: '#fef08a',
                      boxShadow: '0 0 12px #f59e0b',
                    }}
                  />
                )}
                {isExit && !isPlayer && (
                  <span
                    style={{
                      width: '56%',
                      height: '56%',
                      borderRadius: '4px',
                      background: '#22c55e',
                      boxShadow: '0 0 10px #22c55e',
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 52px)',
          gap: '6px',
          justifyContent: 'center',
        }}
      >
        <div />
        <button type="button" className="g-btn" style={{ height: 46 }} onClick={() => movePlayer(-1, 0)} aria-label="Move Up">
          ▲
        </button>
        <div />
        <button type="button" className="g-btn" style={{ height: 46 }} onClick={() => movePlayer(0, -1)} aria-label="Move Left">
          ◀
        </button>
        <button type="button" className="g-btn" style={{ height: 46 }} onClick={() => movePlayer(1, 0)} aria-label="Move Down">
          ▼
        </button>
        <button type="button" className="g-btn" style={{ height: 46 }} onClick={() => movePlayer(0, 1)} aria-label="Move Right">
          ▶
        </button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Guide the golden explorer to the green portal in the bottom-right corner using Arrow keys, WASD, swipe gestures, or the D-Pad.
      </small>
    </div>
  );
}
