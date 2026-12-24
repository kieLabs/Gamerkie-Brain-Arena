'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface IslandPos {
  id: number;
  r: number;
  c: number;
}

interface SolutionEdge {
  a: number;
  b: number;
  count: 1 | 2;
}

interface HashiLevel {
  name: string;
  size: number;
  islands: IslandPos[];
  solution: SolutionEdge[];
}

const LEVELS: HashiLevel[] = [
  {
    name: 'Harbor Start',
    size: 5,
    islands: [
      { id: 0, r: 0, c: 0 }, { id: 1, r: 0, c: 4 },
      { id: 2, r: 2, c: 0 }, { id: 3, r: 2, c: 2 }, { id: 4, r: 2, c: 4 },
      { id: 5, r: 4, c: 2 }, { id: 6, r: 4, c: 4 },
    ],
    solution: [
      { a: 0, b: 1, count: 2 }, { a: 0, b: 2, count: 1 }, { a: 1, b: 4, count: 1 },
      { a: 2, b: 3, count: 1 }, { a: 3, b: 4, count: 2 }, { a: 3, b: 5, count: 2 },
      { a: 5, b: 6, count: 1 }, { a: 4, b: 6, count: 1 },
    ],
  },
  {
    name: 'Twin Bays',
    size: 5,
    islands: [
      { id: 0, r: 0, c: 0 }, { id: 1, r: 0, c: 2 }, { id: 2, r: 0, c: 4 },
      { id: 3, r: 2, c: 0 }, { id: 4, r: 2, c: 2 }, { id: 5, r: 2, c: 4 },
      { id: 6, r: 4, c: 0 }, { id: 7, r: 4, c: 2 }, { id: 8, r: 4, c: 4 },
    ],
    solution: [
      { a: 0, b: 1, count: 2 }, { a: 1, b: 2, count: 1 }, { a: 0, b: 3, count: 1 },
      { a: 3, b: 4, count: 2 }, { a: 4, b: 5, count: 1 }, { a: 2, b: 5, count: 2 },
      { a: 3, b: 6, count: 1 }, { a: 6, b: 7, count: 2 }, { a: 7, b: 8, count: 1 },
      { a: 4, b: 7, count: 1 }, { a: 5, b: 8, count: 2 },
    ],
  },
  {
    name: 'Channel Relay',
    size: 6,
    islands: [
      { id: 0, r: 0, c: 0 }, { id: 1, r: 0, c: 3 }, { id: 2, r: 0, c: 5 },
      { id: 3, r: 2, c: 0 }, { id: 4, r: 2, c: 2 }, { id: 5, r: 2, c: 5 },
      { id: 6, r: 4, c: 0 }, { id: 7, r: 4, c: 2 }, { id: 8, r: 4, c: 3 }, { id: 9, r: 4, c: 5 },
      { id: 10, r: 5, c: 2 }, { id: 11, r: 5, c: 5 },
    ],
    solution: [
      { a: 0, b: 1, count: 2 }, { a: 1, b: 2, count: 1 }, { a: 0, b: 3, count: 1 },
      { a: 3, b: 4, count: 2 }, { a: 4, b: 5, count: 1 }, { a: 2, b: 5, count: 2 },
      { a: 3, b: 6, count: 2 }, { a: 4, b: 7, count: 1 }, { a: 6, b: 7, count: 1 },
      { a: 7, b: 8, count: 2 }, { a: 8, b: 9, count: 1 }, { a: 5, b: 9, count: 2 },
      { a: 7, b: 10, count: 2 }, { a: 10, b: 11, count: 1 }, { a: 9, b: 11, count: 1 },
    ],
  },
  {
    name: 'Archipelago Core',
    size: 6,
    islands: [
      { id: 0, r: 0, c: 0 }, { id: 1, r: 0, c: 2 }, { id: 2, r: 0, c: 5 },
      { id: 3, r: 1, c: 3 }, { id: 4, r: 1, c: 5 },
      { id: 5, r: 3, c: 0 }, { id: 6, r: 3, c: 2 }, { id: 7, r: 3, c: 3 }, { id: 8, r: 3, c: 5 },
      { id: 9, r: 5, c: 0 }, { id: 10, r: 5, c: 3 }, { id: 11, r: 5, c: 5 },
    ],
    solution: [
      { a: 0, b: 1, count: 1 }, { a: 1, b: 2, count: 2 }, { a: 2, b: 4, count: 1 },
      { a: 3, b: 4, count: 2 }, { a: 3, b: 7, count: 1 }, { a: 0, b: 5, count: 2 },
      { a: 1, b: 6, count: 2 }, { a: 5, b: 6, count: 1 }, { a: 6, b: 7, count: 2 },
      { a: 7, b: 8, count: 1 }, { a: 4, b: 8, count: 2 }, { a: 5, b: 9, count: 1 },
      { a: 9, b: 10, count: 2 }, { a: 7, b: 10, count: 1 }, { a: 10, b: 11, count: 2 },
      { a: 8, b: 11, count: 1 },
    ],
  },
  {
    name: 'Grand Causeway',
    size: 7,
    islands: [
      { id: 0, r: 0, c: 0 }, { id: 1, r: 0, c: 3 }, { id: 2, r: 0, c: 6 },
      { id: 3, r: 2, c: 0 }, { id: 4, r: 2, c: 2 }, { id: 5, r: 2, c: 4 }, { id: 6, r: 2, c: 6 },
      { id: 7, r: 4, c: 0 }, { id: 8, r: 4, c: 2 }, { id: 9, r: 4, c: 4 }, { id: 10, r: 4, c: 6 },
      { id: 11, r: 6, c: 0 }, { id: 12, r: 6, c: 3 }, { id: 13, r: 6, c: 6 },
    ],
    solution: [
      { a: 0, b: 1, count: 2 }, { a: 1, b: 2, count: 1 }, { a: 0, b: 3, count: 1 },
      { a: 2, b: 6, count: 2 }, { a: 3, b: 4, count: 2 }, { a: 4, b: 5, count: 1 },
      { a: 5, b: 6, count: 2 }, { a: 3, b: 7, count: 1 }, { a: 4, b: 8, count: 2 },
      { a: 5, b: 9, count: 1 }, { a: 6, b: 10, count: 1 }, { a: 7, b: 8, count: 2 },
      { a: 8, b: 9, count: 1 }, { a: 9, b: 10, count: 2 }, { a: 7, b: 11, count: 1 },
      { a: 10, b: 13, count: 2 }, { a: 11, b: 12, count: 2 }, { a: 12, b: 13, count: 1 },
    ],
  },
  {
    name: 'Pacific Nexus',
    size: 7,
    islands: [
      { id: 0, r: 0, c: 1 }, { id: 1, r: 0, c: 4 }, { id: 2, r: 0, c: 6 },
      { id: 3, r: 1, c: 0 }, { id: 4, r: 1, c: 2 }, { id: 5, r: 1, c: 6 },
      { id: 6, r: 3, c: 0 }, { id: 7, r: 3, c: 2 }, { id: 8, r: 3, c: 4 }, { id: 9, r: 3, c: 6 },
      { id: 10, r: 5, c: 0 }, { id: 11, r: 5, c: 2 }, { id: 12, r: 5, c: 4 }, { id: 13, r: 5, c: 6 },
      { id: 14, r: 6, c: 1 }, { id: 15, r: 6, c: 4 },
    ],
    solution: [
      { a: 0, b: 1, count: 2 }, { a: 1, b: 2, count: 1 }, { a: 2, b: 5, count: 1 },
      { a: 3, b: 4, count: 2 }, { a: 1, b: 8, count: 2 }, { a: 3, b: 6, count: 1 },
      { a: 4, b: 7, count: 1 }, { a: 5, b: 9, count: 2 }, { a: 6, b: 7, count: 2 },
      { a: 7, b: 8, count: 1 }, { a: 8, b: 9, count: 2 }, { a: 6, b: 10, count: 2 },
      { a: 7, b: 11, count: 2 }, { a: 8, b: 12, count: 1 }, { a: 9, b: 13, count: 1 },
      { a: 10, b: 11, count: 1 }, { a: 11, b: 12, count: 2 }, { a: 12, b: 13, count: 2 },
      { a: 12, b: 15, count: 2 }, { a: 14, b: 15, count: 2 },
    ],
  },
];

interface Corridor {
  key: string;
  a: IslandPos;
  b: IslandPos;
  horizontal: boolean;
}

function edgeKey(a: number, b: number) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function corridorsCross(c1: Corridor, c2: Corridor): boolean {
  if (c1.horizontal === c2.horizontal) return false;
  const h = c1.horizontal ? c1 : c2;
  const v = c1.horizontal ? c2 : c1;
  const hMinC = Math.min(h.a.c, h.b.c);
  const hMaxC = Math.max(h.a.c, h.b.c);
  const vMinR = Math.min(v.a.r, v.b.r);
  const vMaxR = Math.max(v.a.r, v.b.r);
  return v.a.c > hMinC && v.a.c < hMaxC && h.a.r > vMinR && h.a.r < vMaxR;
}

export default function IslandBridgeLink({ onScore }: GameComponentProps) {
  const [levelIdx, setLevelIdx] = useState(0);
  const [bridges, setBridges] = useState<Record<string, number>>({});
  const [selectedIsland, setSelectedIsland] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const level = LEVELS[levelIdx];

  const targets = useMemo(() => {
    const map: Record<number, number> = {};
    level.islands.forEach((isl) => (map[isl.id] = 0));
    level.solution.forEach((e) => {
      map[e.a] += e.count;
      map[e.b] += e.count;
    });
    return map;
  }, [level]);

  const corridors = useMemo<Corridor[]>(() => {
    const out: Corridor[] = [];
    const byPos = new Map(level.islands.map((i) => [`${i.r},${i.c}`, i]));
    for (const isl of level.islands) {
      for (let c = isl.c + 1; c < level.size; c++) {
        const hit = byPos.get(`${isl.r},${c}`);
        if (hit) {
          out.push({ key: edgeKey(isl.id, hit.id), a: isl, b: hit, horizontal: true });
          break;
        }
      }
      for (let r = isl.r + 1; r < level.size; r++) {
        const hit = byPos.get(`${r},${isl.c}`);
        if (hit) {
          out.push({ key: edgeKey(isl.id, hit.id), a: isl, b: hit, horizontal: false });
          break;
        }
      }
    }
    return out;
  }, [level]);

  const corridorMap = useMemo(() => new Map(corridors.map((c) => [c.key, c])), [corridors]);

  const islandDegrees = useMemo(() => {
    const deg: Record<number, number> = {};
    level.islands.forEach((i) => (deg[i.id] = 0));
    Object.entries(bridges).forEach(([k, count]) => {
      if (count > 0) {
        const cor = corridorMap.get(k);
        if (cor) {
          deg[cor.a.id] += count;
          deg[cor.b.id] += count;
        }
      }
    });
    return deg;
  }, [bridges, corridorMap, level.islands]);

  const loadLevel = (idx: number) => {
    setLevelIdx(idx);
    setBridges({});
    setSelectedIsland(null);
    setMessage(null);
    setSolved(false);
    soundEngine.play('click');
  };

  const evaluateWin = (nextBridges: Record<string, number>) => {
    const deg: Record<number, number> = {};
    const adj = new Map<number, number[]>();
    level.islands.forEach((i) => {
      deg[i.id] = 0;
      adj.set(i.id, []);
    });

    Object.entries(nextBridges).forEach(([k, count]) => {
      if (count > 0) {
        const cor = corridorMap.get(k);
        if (cor) {
          deg[cor.a.id] += count;
          deg[cor.b.id] += count;
          adj.get(cor.a.id)!.push(cor.b.id);
          adj.get(cor.b.id)!.push(cor.a.id);
        }
      }
    });

    const allNumbersMet = level.islands.every((i) => deg[i.id] === targets[i.id]);
    if (!allNumbersMet) {
      setMessage(null);
      return;
    }

    const visited = new Set<number>([level.islands[0].id]);
    const queue = [level.islands[0].id];
    while (queue.length) {
      const curr = queue.shift()!;
      for (const nbr of adj.get(curr) || []) {
        if (!visited.has(nbr)) {
          visited.add(nbr);
          queue.push(nbr);
        }
      }
    }

    if (visited.size === level.islands.length) {
      setSolved(true);
      setMessage(null);
      soundEngine.play('win');
      const score = (levelIdx + 1) * 200 + level.islands.length * 20;
      onScore?.(score, 35 + levelIdx * 8);
    } else {
      setMessage('All island counts match, but the islands must form ONE single connected network!');
      soundEngine.play('error');
    }
  };

  const toggleCorridor = (key: string) => {
    if (solved) return;
    const cor = corridorMap.get(key);
    if (!cor) return;

    const current = bridges[key] || 0;
    const nextVal = (current + 1) % 3;

    if (nextVal > 0) {
      const crosses = corridors.some(
        (other) => other.key !== key && (bridges[other.key] || 0) > 0 && corridorsCross(cor, other)
      );
      if (crosses) {
        setMessage('Bridges cannot cross over another bridge!');
        soundEngine.play('error');
        return;
      }
    }

    const next = { ...bridges, [key]: nextVal };
    setBridges(next);
    setSelectedIsland(null);
    soundEngine.play(nextVal === 0 ? 'click' : 'pop');
    evaluateWin(next);
  };

  const handleIslandTap = (id: number) => {
    if (solved) return;
    if (selectedIsland === null) {
      setSelectedIsland(id);
      soundEngine.play('click');
      return;
    }
    if (selectedIsland === id) {
      setSelectedIsland(null);
      return;
    }
    const key = edgeKey(selectedIsland, id);
    if (corridorMap.has(key)) {
      toggleCorridor(key);
    } else {
      setSelectedIsland(id);
      soundEngine.play('click');
    }
  };

  const handleHint = () => {
    if (solved) return;
    const solMap = new Map(level.solution.map((e) => [edgeKey(e.a, e.b), e.count]));
    for (const cor of corridors) {
      const expected = solMap.get(cor.key) || 0;
      const actual = bridges[cor.key] || 0;
      if (actual !== expected) {
        const next = { ...bridges };
        if (expected > 0) {
          corridors.forEach((other) => {
            if (other.key !== cor.key && (next[other.key] || 0) > 0 && corridorsCross(cor, other)) {
              next[other.key] = 0;
            }
          });
        }
        next[cor.key] = expected;
        setBridges(next);
        setMessage('Hint applied between two islands.');
        soundEngine.play('success');
        evaluateWin(next);
        return;
      }
    }
  };

  const pad = 0.7;
  const viewSize = level.size - 1 + pad * 2;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Map: <strong>{levelIdx + 1}/{LEVELS.length} ({level.name})</strong>
          </span>
          <span>
            Islands: <strong>{level.islands.length}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className="g-btn"
            onClick={() => loadLevel((levelIdx - 1 + LEVELS.length) % LEVELS.length)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="g-btn"
            onClick={() => loadLevel((levelIdx + 1) % LEVELS.length)}
          >
            Next →
          </button>
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Bridge Hint
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelIdx)}>
          ↻ Clear Bridges
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Archipelago Unified!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel((levelIdx + 1) % LEVELS.length)}
          >
            Next Map →
          </button>
        </div>
      )}

      {message && !solved && <div className="g-banner">{message}</div>}

      <div
        style={{
          width: '100%',
          maxWidth: '450px',
          aspectRatio: '1 / 1',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          padding: '10px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        <svg
          viewBox={`${-pad} ${-pad} ${viewSize} ${viewSize}`}
          width="100%"
          height="100%"
          role="img"
          aria-label={`Island Bridge Link ${level.name}`}
        >
          {corridors.map((cor) => {
            const count = bridges[cor.key] || 0;
            const x1 = cor.a.c;
            const y1 = cor.a.r;
            const x2 = cor.b.c;
            const y2 = cor.b.r;
            const offset = 0.085;

            return (
              <g
                key={cor.key}
                onClick={() => toggleCorridor(cor.key)}
                style={{ cursor: solved ? 'default' : 'pointer' }}
              >
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={0.44} />

                {count === 0 && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#1e293b"
                    strokeWidth={0.05}
                    strokeDasharray="0.12 0.12"
                  />
                )}

                {count === 1 && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#38bdf8"
                    strokeWidth={0.095}
                    strokeLinecap="round"
                  />
                )}

                {count === 2 && (
                  <>
                    <line
                      x1={cor.horizontal ? x1 : x1 - offset}
                      y1={cor.horizontal ? y1 - offset : y1}
                      x2={cor.horizontal ? x2 : x2 - offset}
                      y2={cor.horizontal ? y2 - offset : y2}
                      stroke="#60a5fa"
                      strokeWidth={0.08}
                    />
                    <line
                      x1={cor.horizontal ? x1 : x1 + offset}
                      y1={cor.horizontal ? y1 + offset : y1}
                      x2={cor.horizontal ? x2 : x2 + offset}
                      y2={cor.horizontal ? y2 + offset : y2}
                      stroke="#60a5fa"
                      strokeWidth={0.08}
                    />
                  </>
                )}
              </g>
            );
          })}

          {level.islands.map((isl) => {
            const deg = islandDegrees[isl.id] || 0;
            const target = targets[isl.id];
            const isExact = deg === target;
            const isOver = deg > target;
            const isSelected = selectedIsland === isl.id;

            return (
              <g
                key={isl.id}
                onClick={() => handleIslandTap(isl.id)}
                style={{ cursor: solved ? 'default' : 'pointer' }}
              >
                <circle
                  cx={isl.c}
                  cy={isl.r}
                  r={0.34}
                  fill={isExact ? '#064e3b' : isOver ? '#7f1d1d' : '#141c2e'}
                  stroke={
                    isSelected
                      ? '#f59e0b'
                      : isExact
                      ? '#22c55e'
                      : isOver
                      ? '#ef4444'
                      : '#38bdf8'
                  }
                  strokeWidth={isSelected ? 0.08 : 0.055}
                />
                <text
                  x={isl.c}
                  y={isl.r + 0.13}
                  textAnchor="middle"
                  fill={isExact ? '#86efac' : isOver ? '#fecaca' : '#f8fafc'}
                  fontSize="0.38"
                  fontWeight="800"
                >
                  {target}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap any dashed lane between two islands (or tap two islands in a row) to cycle 0 → 1 → 2 bridges. Connect all islands into one network.
      </small>
    </div>
  );
}
