'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

const DISK_COLORS = [
  '#38bdf8',
  '#22c55e',
  '#f59e0b',
  '#ec4899',
  '#a855f7',
  '#ef4444',
  '#14b8a6',
];

function createInitialPegs(count: number): number[][] {
  return [Array.from({ length: count }, (_, i) => count - i), [], []];
}

function computeNextOptimalMove(pegs: number[][], diskCount: number): [number, number] | null {
  const pegOf: Record<number, number> = {};
  pegs.forEach((peg, pIdx) => {
    peg.forEach((d) => {
      pegOf[d] = pIdx;
    });
  });

  function helper(disk: number, target: number): [number, number] | null {
    if (disk <= 0) return null;
    const src = pegOf[disk];
    if (src === target) return helper(disk - 1, target);
    const aux = 3 - src - target;
    const sub = helper(disk - 1, aux);
    if (sub) return sub;
    return [src, target];
  }

  return helper(diskCount, 2);
}

export default function CyberDiskTower({ onScore }: GameComponentProps) {
  const [diskCount, setDiskCount] = useState(4);
  const [pegs, setPegs] = useState<number[][]>(() => createInitialPegs(4));
  const [selectedPeg, setSelectedPeg] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [history, setHistory] = useState<number[][][]>([]);
  const [hintMove, setHintMove] = useState<[number, number] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);

  const optimalMoves = Math.pow(2, diskCount) - 1;

  const resetTower = useCallback((nextCount: number) => {
    setDiskCount(nextCount);
    setPegs(createInitialPegs(nextCount));
    setSelectedPeg(null);
    setMoves(0);
    setHistory([]);
    setHintMove(null);
    setErrorMsg(null);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const executeMove = useCallback(
    (from: number, to: number) => {
      if (solved || from === to) return;
      const srcPeg = pegs[from];
      const dstPeg = pegs[to];
      if (!srcPeg.length) return;

      const disk = srcPeg[srcPeg.length - 1];
      const topDest = dstPeg.length ? dstPeg[dstPeg.length - 1] : Infinity;

      if (disk > topDest) {
        setErrorMsg('Cannot place a larger energy ring on top of a smaller ring!');
        soundEngine.play('error');
        return;
      }

      setErrorMsg(null);
      setHintMove(null);
      setHistory((prev) => [...prev.slice(-40), pegs.map((p) => [...p])]);

      const nextPegs = pegs.map((p) => [...p]);
      nextPegs[from].pop();
      nextPegs[to].push(disk);
      const nextMoves = moves + 1;

      setPegs(nextPegs);
      setMoves(nextMoves);
      setSelectedPeg(null);

      if (nextPegs[2].length === diskCount) {
        setSolved(true);
        soundEngine.play('win');
        const ratio = optimalMoves / Math.max(optimalMoves, nextMoves);
        const score = Math.round(diskCount * 150 * ratio + 100);
        onScore?.(score, 25 + diskCount * 8);
      } else {
        soundEngine.play('pop');
      }
    },
    [diskCount, moves, onScore, optimalMoves, pegs, solved]
  );

  const handlePegTap = useCallback(
    (pegIdx: number) => {
      if (solved) return;
      setErrorMsg(null);
      if (selectedPeg === null) {
        if (pegs[pegIdx].length > 0) {
          setSelectedPeg(pegIdx);
          soundEngine.play('click');
        }
        return;
      }
      if (selectedPeg === pegIdx) {
        setSelectedPeg(null);
        return;
      }
      executeMove(selectedPeg, pegIdx);
    },
    [executeMove, pegs, selectedPeg, solved]
  );

  const handleUndo = () => {
    if (!history.length || solved) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setPegs(prev);
    setMoves((m) => Math.max(0, m - 1));
    setSelectedPeg(null);
    setHintMove(null);
    setErrorMsg(null);
    soundEngine.play('click');
  };

  const handleHint = () => {
    if (solved) return;
    const nextOpt = computeNextOptimalMove(pegs, diskCount);
    if (nextOpt) {
      setHintMove(nextOpt);
      setSelectedPeg(nextOpt[0]);
      soundEngine.play('success');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') handlePegTap(0);
      if (e.key === '2') handlePegTap(1);
      if (e.key === '3') handlePegTap(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePegTap]);

  const pegNames = ['Alpha (1)', 'Relay (2)', 'Target (3)'];

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Moves: <strong>{moves}</strong>
          </span>
          <span>
            Optimal Min: <strong>{optimalMoves}</strong>
          </span>
        </div>

        <div className="g-controls">
          {[3, 4, 5, 6, 7].map((n) => (
            <button
              key={n}
              type="button"
              className={`g-btn ${diskCount === n ? 'active' : ''}`}
              onClick={() => resetTower(n)}
            >
              {n} Rings
            </button>
          ))}
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleUndo}>
          ↶ Undo
        </button>
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Optimal Step
        </button>
        <button type="button" className="g-btn" onClick={() => resetTower(diskCount)}>
          ↻ Restart
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Tower Rebuilt on Target Pillar in {moves} Moves (Optimal: {optimalMoves})!
          {diskCount < 7 && (
            <button
              type="button"
              className="g-btn primary"
              style={{ marginLeft: 10 }}
              onClick={() => resetTower(diskCount + 1)}
            >
              Try {diskCount + 1} Rings →
            </button>
          )}
        </div>
      )}

      {errorMsg && <div className="g-banner lose">{errorMsg}</div>}
      {hintMove && !solved && (
        <div className="g-banner">
          Optimal Move: Transfer top ring from <strong>{pegNames[hintMove[0]]}</strong> →{' '}
          <strong>{pegNames[hintMove[1]]}</strong>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px',
          width: '100%',
          maxWidth: '580px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          padding: '20px 12px 14px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {pegs.map((stack, pIdx) => {
          const isSelected = selectedPeg === pIdx;
          const isHintDest = hintMove && hintMove[1] === pIdx;

          return (
            <button
              key={pIdx}
              type="button"
              onClick={() => handlePegTap(pIdx)}
              aria-label={`Pillar ${pegNames[pIdx]}`}
              style={{
                position: 'relative',
                height: '240px',
                background: isSelected
                  ? 'rgba(56, 189, 248, 0.1)'
                  : isHintDest
                  ? 'rgba(34, 197, 94, 0.1)'
                  : 'rgba(17, 24, 39, 0.5)',
                border: isSelected
                  ? '2px solid #38bdf8'
                  : isHintDest
                  ? '2px dashed #22c55e'
                  : '1px solid #1e293b',
                borderRadius: '12px',
                cursor: solved ? 'default' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: '12px 8px 34px',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  bottom: '34px',
                  width: '8px',
                  height: '175px',
                  background: pIdx === 2 ? '#1e3a5f' : '#1e293b',
                  borderRadius: '4px',
                  zIndex: 1,
                }}
              />

              <div
                style={{
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  alignItems: 'center',
                  gap: '5px',
                  zIndex: 2,
                }}
              >
                {stack.map((diskSize, idx) => {
                  const isTop = idx === stack.length - 1;
                  const widthPct = 28 + (diskSize / diskCount) * 68;
                  const color = DISK_COLORS[(diskSize - 1) % DISK_COLORS.length];
                  return (
                    <div
                      key={diskSize}
                      style={{
                        width: `${widthPct}%`,
                        height: '20px',
                        borderRadius: '999px',
                        background: color,
                        border: isTop && isSelected ? '2px solid #fff' : '1px solid rgba(255,255,255,0.25)',
                        transform: isTop && isSelected ? 'translateY(-10px)' : 'none',
                        transition: 'transform 0.15s ease',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        color: '#090d16',
                        boxShadow: `0 3px 10px ${color}44`,
                      }}
                    >
                      {diskSize}
                    </div>
                  );
                })}
              </div>

              <div
                style={{
                  position: 'absolute',
                  bottom: '6px',
                  width: '86%',
                  borderTop: '4px solid #334155',
                  paddingTop: '4px',
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  color: pIdx === 2 ? '#38bdf8' : '#94a3b8',
                }}
              >
                {pegNames[pIdx]}
              </div>
            </button>
          );
        })}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Move the entire tower from Alpha (1) to Target (3). Tap a source pillar, then tap a destination pillar (or press keys 1, 2, 3).
      </small>
    </div>
  );
}
