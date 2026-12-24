'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface GraphLevel {
  name: string;
  nodes: [number, number][];
  edges: [number, number][];
}

const LEVELS: GraphLevel[] = [
  {
    name: 'Classic Envelope',
    nodes: [[50, 15], [20, 42], [80, 42], [20, 84], [80, 84]],
    edges: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [1, 4], [2, 3]],
  },
  {
    name: 'Neon Hourglass',
    nodes: [[22, 18], [78, 18], [50, 50], [22, 82], [78, 82]],
    edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4]],
  },
  {
    name: 'Twin Triangles',
    nodes: [[16, 50], [50, 16], [50, 84], [84, 50], [50, 50]],
    edges: [[0, 1], [1, 3], [3, 2], [2, 0], [1, 4], [4, 2]],
  },
  {
    name: 'Pentagram Prism',
    nodes: [[50, 14], [84, 40], [71, 82], [29, 82], [16, 40]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]],
  },
  {
    name: 'Steel Bridge',
    nodes: [[18, 24], [50, 24], [82, 24], [18, 76], [50, 76], [82, 76]],
    edges: [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5], [0, 4], [1, 5]],
  },
  {
    name: 'Crystal Hexagon',
    nodes: [[50, 12], [82, 31], [82, 69], [50, 88], [18, 69], [18, 31]],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [0, 2], [2, 4], [4, 0], [1, 3], [3, 5], [5, 1],
    ],
  },
  {
    name: 'Cyber Crown',
    nodes: [[14, 28], [34, 54], [50, 18], [66, 54], [86, 28], [76, 82], [24, 82]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [1, 6], [3, 5], [1, 3]],
  },
  {
    name: 'Double Vortex',
    nodes: [[20, 16], [80, 16], [50, 38], [20, 62], [80, 62], [50, 86]],
    edges: [[0, 1], [0, 2], [1, 2], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5], [0, 3], [1, 4]],
  },
  {
    name: 'Orbital Compass',
    nodes: [
      [50, 50], [50, 12], [88, 50], [50, 88], [12, 50],
      [22, 22], [78, 22], [78, 78], [22, 78],
    ],
    edges: [
      [1, 6], [6, 2], [2, 7], [7, 3], [3, 8], [8, 4], [4, 5], [5, 1],
      [1, 2], [2, 3], [3, 4], [4, 1], [0, 1], [0, 3],
    ],
  },
  {
    name: 'Quantum Lattice',
    nodes: [[50, 12], [22, 34], [78, 34], [50, 50], [22, 68], [78, 68], [50, 88]],
    edges: [
      [0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [1, 4],
      [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [5, 6],
    ],
  },
  {
    name: 'Vanguard Crest',
    nodes: [[50, 12], [82, 26], [76, 64], [50, 88], [24, 64], [18, 26], [50, 48]],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0],
      [0, 6], [1, 6], [4, 6], [5, 6], [0, 4], [1, 5], [2, 4],
    ],
  },
  {
    name: 'Grand Octagram',
    nodes: [
      [50, 12], [77, 23], [88, 50], [77, 77],
      [50, 88], [23, 77], [12, 50], [23, 23],
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0],
      [0, 3], [3, 6], [6, 1], [1, 4], [4, 7], [7, 2], [2, 5], [5, 0],
    ],
  },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function generateProceduralGraph(levelNum: number): GraphLevel {
  const rng = mulberry32(levelNum * 2654435761 + 97);
  const n = Math.min(11, 6 + ((levelNum - 13) % 6));
  const hasCenter = levelNum % 2 === 1 && n >= 7;
  const ringN = hasCenter ? n - 1 : n;

  const nodes: [number, number][] = [];
  for (let i = 0; i < ringN; i++) {
    const ang = -Math.PI / 2 + (2 * Math.PI * i) / ringN;
    const rad = i % 2 === 0 || ringN < 8 ? 38 : 34;
    nodes.push([
      Math.round(50 + rad * Math.cos(ang)),
      Math.round(50 + rad * Math.sin(ang)),
    ]);
  }
  if (hasCenter) nodes.push([50, 50]);

  const edgeMap = new Map<string, [number, number]>();
  const addEdge = (u: number, v: number) => {
    if (u === v) return false;
    const k = edgeKey(u, v);
    if (edgeMap.has(k)) return false;
    edgeMap.set(k, u < v ? [u, v] : [v, u]);
    return true;
  };

  // Start with closed outer cycle (all even degrees = 2)
  for (let i = 0; i < ringN; i++) {
    addEdge(i, (i + 1) % ringN);
  }

  // Add disjoint triangles (3-cycles) to preserve 100% even vertex parity
  const targetTriangles = Math.min(5, 2 + Math.floor((levelNum - 12) / 4));
  let addedTri = 0;
  for (let tries = 0; tries < 90 && addedTri < targetTriangles; tries++) {
    const a = Math.floor(rng() * n);
    const b = Math.floor(rng() * n);
    const c = Math.floor(rng() * n);
    if (a === b || b === c || a === c) continue;
    if (!edgeMap.has(edgeKey(a, b)) && !edgeMap.has(edgeKey(b, c)) && !edgeMap.has(edgeKey(a, c))) {
      addEdge(a, b);
      addEdge(b, c);
      addEdge(a, c);
      addedTri++;
    }
  }

  // Ensure center vertex is connected while preserving even parity
  if (hasCenter) {
    const cId = n - 1;
    const centerUsed = Array.from(edgeMap.values()).some(([u, v]) => u === cId || v === cId);
    if (!centerUsed) {
      edgeMap.delete(edgeKey(0, 1));
      addEdge(0, cId);
      addEdge(1, cId);
    }
  }

  // Add 1 extra valid chord on 2/3 of levels for open Eulerian path (2 odd vertices)
  if (levelNum % 3 !== 0) {
    for (let tries = 0; tries < 40; tries++) {
      const u = Math.floor(rng() * n);
      const v = Math.floor(rng() * n);
      if (u !== v && !edgeMap.has(edgeKey(u, v))) {
        addEdge(u, v);
        break;
      }
    }
  }

  return {
    name: `Infinite Constellation #${levelNum}`,
    nodes,
    edges: Array.from(edgeMap.values()),
  };
}

function getLevelByNumber(levelNum: number): GraphLevel {
  if (levelNum <= LEVELS.length) return LEVELS[levelNum - 1];
  return generateProceduralGraph(levelNum);
}

function solveEulerianPath(level: GraphLevel): number[] {
  const adj = new Map<number, number[]>();
  level.nodes.forEach((_, i) => adj.set(i, []));
  level.edges.forEach(([u, v]) => {
    adj.get(u)!.push(v);
    adj.get(v)!.push(u);
  });

  let start = 0;
  for (const [node, nbrs] of adj.entries()) {
    if (nbrs.length % 2 === 1) {
      start = node;
      break;
    }
  }

  const stack = [start];
  const circuit: number[] = [];
  while (stack.length > 0) {
    const v = stack[stack.length - 1];
    const nbrs = adj.get(v)!;
    if (nbrs.length > 0) {
      const u = nbrs.pop()!;
      const uNbrs = adj.get(u)!;
      const revIdx = uNbrs.indexOf(v);
      if (revIdx !== -1) uNbrs.splice(revIdx, 1);
      stack.push(u);
    } else {
      circuit.push(stack.pop()!);
    }
  }
  return circuit.reverse();
}

export default function SingleStrokePath({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const [path, setPath] = useState<number[]>([]);
  const [usedEdges, setUsedEdges] = useState<string[]>([]);
  const [hintNode, setHintNode] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const level = useMemo(() => getLevelByNumber(levelNum), [levelNum]);
  const solutionPath = useMemo(() => solveEulerianPath(level), [level]);

  const edgeSet = useMemo(() => new Set(level.edges.map(([a, b]) => edgeKey(a, b))), [level]);
  const usedSet = useMemo(() => new Set(usedEdges), [usedEdges]);

  const loadLevel = (nextNum: number) => {
    setLevelNum(Math.max(1, nextNum));
    setPath([]);
    setUsedEdges([]);
    setHintNode(null);
    setSolved(false);
    soundEngine.play('click');
  };

  const handleNodeTap = (nodeId: number) => {
    if (solved) return;
    setHintNode(null);

    if (path.length === 0) {
      setPath([nodeId]);
      soundEngine.play('pop');
      return;
    }

    const current = path[path.length - 1];
    if (current === nodeId) return;

    const key = edgeKey(current, nodeId);
    if (!edgeSet.has(key) || usedSet.has(key)) {
      soundEngine.play('error');
      return;
    }

    const nextEdges = [...usedEdges, key];
    const nextPath = [...path, nodeId];
    setPath(nextPath);
    setUsedEdges(nextEdges);

    if (nextEdges.length === level.edges.length) {
      setSolved(true);
      soundEngine.play('win');
      const score = levelNum * 120 + level.edges.length * 15;
      onScore?.(score, 30 + Math.min(80, levelNum * 4));
    } else {
      soundEngine.play('pop');
    }
  };

  const handleUndo = () => {
    if (path.length === 0 || solved) return;
    setPath((p) => p.slice(0, -1));
    setUsedEdges((e) => e.slice(0, -1));
    setHintNode(null);
    soundEngine.play('click');
  };

  const handleHint = () => {
    if (solved) return;
    if (path.length === 0) {
      setHintNode(solutionPath[0]);
      soundEngine.play('success');
      return;
    }
    const curr = path[path.length - 1];
    const nextValid = level.edges
      .map(([a, b]) => (a === curr ? b : b === curr ? a : -1))
      .find((nbr) => nbr !== -1 && !usedSet.has(edgeKey(curr, nbr)));

    if (nextValid !== undefined) {
      setHintNode(nextValid);
      soundEngine.play('success');
    } else {
      setHintNode(solutionPath[0]);
      soundEngine.play('error');
    }
  };

  const activeNode = path.length > 0 ? path[path.length - 1] : null;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞ ({level.name})</strong>
          </span>
          <span>
            Lines: <strong>{usedEdges.length}/{level.edges.length}</strong>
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
        <button type="button" className="g-btn" onClick={handleUndo}>
          ↶ Undo Step
        </button>
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Hint
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Reset Shape
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} Single Stroke Mastered!{' '}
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
          width: '100%',
          maxWidth: '420px',
          aspectRatio: '1 / 1',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          padding: '12px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        <svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label={level.name}>
          {level.edges.map(([a, b], i) => {
            const key = edgeKey(a, b);
            const traced = usedSet.has(key);
            const [x1, y1] = level.nodes[a];
            const [x2, y2] = level.nodes[b];
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={traced ? '#06b6d4' : '#334155'}
                strokeWidth={traced ? 3.2 : 2.2}
                strokeLinecap="round"
              />
            );
          })}

          {level.nodes.map(([x, y], idx) => {
            const isCurrent = activeNode === idx;
            const isHint = hintNode === idx;
            const isReachable =
              activeNode !== null &&
              edgeSet.has(edgeKey(activeNode, idx)) &&
              !usedSet.has(edgeKey(activeNode, idx));

            return (
              <g
                key={idx}
                onClick={() => handleNodeTap(idx)}
                style={{ cursor: solved ? 'default' : 'pointer' }}
              >
                <circle cx={x} cy={y} r={8.5} fill="transparent" />
                {(isCurrent || isHint) && (
                  <circle
                    cx={x}
                    cy={y}
                    r={6.4}
                    fill="none"
                    stroke={isHint ? '#f59e0b' : '#38bdf8'}
                    strokeWidth={1.2}
                    strokeDasharray={isHint ? '2 1.5' : undefined}
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={4.2}
                  fill={
                    isCurrent
                      ? '#38bdf8'
                      : isHint
                      ? '#f59e0b'
                      : isReachable
                      ? '#0ea5e9'
                      : '#1e293b'
                  }
                  stroke={isReachable || isCurrent ? '#f8fafc' : '#64748b'}
                  strokeWidth={1.3}
                />
              </g>
            );
          })}
        </svg>
      </div>
      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap any glowing node to begin, then tap connected nodes sequentially until every grey line turns cyan.
      </small>
    </div>
  );
}
