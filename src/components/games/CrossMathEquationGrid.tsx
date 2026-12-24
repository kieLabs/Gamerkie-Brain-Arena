'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type OpSym = '+' | '−' | '×';

interface CrossMathPuzzle {
  // 3x3 numeric positions: [0]=a, [1]=b, [2]=c, [3]=d, [4]=e, [5]=f, [6]=g, [7]=h, [8]=i
  // Row1: a op1 b = c | Row2: d op2 e = f | Row3: g op5 h = i
  // Col1: a op3 d = g | Col2: b op4 e = h
  solution: number[];
  ops: [OpSym, OpSym, OpSym, OpSym, OpSym];
  hiddenIndices: number[]; // indices in 0..8 removed to tile bank
  bank: number[];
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

function evalOp(x: number, y: number, op: OpSym): number {
  if (op === '+') return x + y;
  if (op === '−') return x - y;
  return x * y;
}

function generateCrossMath(levelNum: number): CrossMathPuzzle {
  const rng = mulberry32(levelNum * 3266489917 + 404);
  const hi = Math.min(18, 6 + Math.floor(levelNum / 2));
  const opsPool: OpSym[] = levelNum >= 4 ? ['+', '−', '×'] : ['+', '−'];

  for (let tries = 0; tries < 300; tries++) {
    const a = 1 + Math.floor(rng() * hi);
    const b = 1 + Math.floor(rng() * hi);
    const d = 1 + Math.floor(rng() * hi);
    const e = 1 + Math.floor(rng() * hi);
    const op1 = opsPool[Math.floor(rng() * opsPool.length)];
    const op2 = opsPool[Math.floor(rng() * opsPool.length)];
    const op3 = opsPool[Math.floor(rng() * opsPool.length)];
    const op4 = opsPool[Math.floor(rng() * opsPool.length)];

    const c = evalOp(a, b, op1);
    const f = evalOp(d, e, op2);
    const g = evalOp(a, d, op3);
    const h = evalOp(b, e, op4);

    const op5: OpSym = g > h && rng() < 0.4 ? '−' : '+';
    const i = evalOp(g, h, op5);

    if ([c, f, g, h, i].every((v) => v >= 1 && v <= 140)) {
      const solution = [a, b, c, d, e, f, g, h, i];
      const hideCount = levelNum <= 3 ? 4 : levelNum <= 10 ? 5 : 6;
      const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      for (let k = pool.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [pool[k], pool[j]] = [pool[j], pool[k]];
      }
      const hiddenIndices = pool.slice(0, hideCount).sort((x, y) => x - y);
      const bank = hiddenIndices.map((idx) => solution[idx]);
      for (let k = bank.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [bank[k], bank[j]] = [bank[j], bank[k]];
      }
      return { solution, ops: [op1, op2, op3, op4, op5], hiddenIndices, bank };
    }
  }

  return {
    solution: [3, 4, 7, 2, 5, 7, 5, 9, 14],
    ops: ['+', '+', '+', '+', '+'],
    hiddenIndices: [0, 2, 4, 7],
    bank: [7, 3, 9, 5],
  };
}

export default function CrossMathEquationGrid({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const puzzle = useMemo(() => generateCrossMath(levelNum), [levelNum]);

  const [placedBankIdx, setPlacedBankIdx] = useState<Record<number, number>>({});
  const [selectedSlot, setSelectedSlot] = useState<number | null>(() => puzzle.hiddenIndices[0]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [solved, setSolved] = useState(false);

  const loadLevel = useCallback((nextNum: number) => {
    const safe = Math.max(1, nextNum);
    const nextP = generateCrossMath(safe);
    setLevelNum(safe);
    setPlacedBankIdx({});
    setSelectedSlot(nextP.hiddenIndices[0]);
    setHintsUsed(0);
    setSolved(false);
    soundEngine.play('click');
  }, []);

  const getValueAt = useCallback(
    (slotIdx: number, map: Record<number, number>): number | null => {
      if (!puzzle.hiddenIndices.includes(slotIdx)) return puzzle.solution[slotIdx];
      const bIdx = map[slotIdx];
      return bIdx !== undefined ? puzzle.bank[bIdx] : null;
    },
    [puzzle]
  );

  const checkEquations = useCallback(
    (map: Record<number, number>) => {
      const vals = Array.from({ length: 9 }, (_, idx) => getValueAt(idx, map));
      const [op1, op2, op3, op4, op5] = puzzle.ops;
      const eqs: [number, number, OpSym, number][] = [
        [0, 1, op1, 2],
        [3, 4, op2, 5],
        [6, 7, op5, 8],
        [0, 3, op3, 6],
        [1, 4, op4, 7],
      ];
      const badSlots = new Set<number>();
      let allFilled = true;
      let allOk = true;

      for (const [i1, i2, op, res] of eqs) {
        const v1 = vals[i1];
        const v2 = vals[i2];
        const vr = vals[res];
        if (v1 === null || v2 === null || vr === null) {
          allFilled = false;
        } else if (evalOp(v1, v2, op) !== vr) {
          allOk = false;
          badSlots.add(i1);
          badSlots.add(i2);
          badSlots.add(res);
        }
      }
      return { badSlots, won: allFilled && allOk };
    },
    [getValueAt, puzzle.ops]
  );

  const { badSlots } = useMemo(() => checkEquations(placedBankIdx), [checkEquations, placedBankIdx]);
  const usedBankSet = useMemo(() => new Set(Object.values(placedBankIdx)), [placedBankIdx]);

  const placeBankTile = (bankIdx: number) => {
    if (solved || usedBankSet.has(bankIdx)) return;
    let target = selectedSlot;
    if (target === null || !puzzle.hiddenIndices.includes(target) || placedBankIdx[target] !== undefined) {
      target = puzzle.hiddenIndices.find((idx) => placedBankIdx[idx] === undefined) ?? null;
    }
    if (target === null) return;

    const nextMap = { ...placedBankIdx, [target]: bankIdx };
    setPlacedBankIdx(nextMap);

    const nextEmpty = puzzle.hiddenIndices.find((idx) => nextMap[idx] === undefined) ?? null;
    setSelectedSlot(nextEmpty);

    const check = checkEquations(nextMap);
    if (check.won) {
      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(120, levelNum * 130 + 200 - hintsUsed * 45);
      onScore?.(score, 28 + Math.min(75, levelNum * 5));
    } else {
      soundEngine.play('pop');
    }
  };

  const handleSlotTap = (slotIdx: number) => {
    if (solved || !puzzle.hiddenIndices.includes(slotIdx)) return;
    if (placedBankIdx[slotIdx] !== undefined) {
      const next = { ...placedBankIdx };
      delete next[slotIdx];
      setPlacedBankIdx(next);
      setSelectedSlot(slotIdx);
      soundEngine.play('click');
    } else {
      setSelectedSlot(slotIdx);
      soundEngine.play('click');
    }
  };

  const handleHint = () => {
    if (solved) return;
    const wrongSlot = puzzle.hiddenIndices.find((idx) => getValueAt(idx, placedBankIdx) !== puzzle.solution[idx]);
    if (wrongSlot === undefined) return;

    const neededVal = puzzle.solution[wrongSlot];
    const nextMap = { ...placedBankIdx };
    // Find a bank index matching neededVal (prefer unused, else free from a wrong slot)
    let bankIdx = puzzle.bank.findIndex((v, bi) => v === neededVal && !Object.values(nextMap).includes(bi));
    if (bankIdx === -1) {
      const donorSlot = puzzle.hiddenIndices.find(
        (s) => nextMap[s] !== undefined && puzzle.bank[nextMap[s]] === neededVal && s !== wrongSlot
      );
      if (donorSlot !== undefined) {
        bankIdx = nextMap[donorSlot];
        delete nextMap[donorSlot];
      }
    }
    if (bankIdx === -1) return;

    nextMap[wrongSlot] = bankIdx;
    const nextHints = hintsUsed + 1;
    setPlacedBankIdx(nextMap);
    setHintsUsed(nextHints);
    soundEngine.play('success');

    if (checkEquations(nextMap).won) {
      setSolved(true);
      soundEngine.play('win');
      const score = Math.max(120, levelNum * 130 + 200 - nextHints * 45);
      onScore?.(score, 28 + Math.min(75, levelNum * 5));
    }
  };

  const [op1, op2, op3, op4, op5] = puzzle.ops;

  const renderSlot = (slotIdx: number) => {
    const isHidden = puzzle.hiddenIndices.includes(slotIdx);
    const val = getValueAt(slotIdx, placedBankIdx);
    const isSel = selectedSlot === slotIdx;
    const isBad = badSlots.has(slotIdx);

    return (
      <button
        type="button"
        onClick={() => handleSlotTap(slotIdx)}
        disabled={!isHidden || solved}
        style={{
          aspectRatio: '1 / 1',
          borderRadius: '10px',
          border: isBad
            ? '2px solid #ef4444'
            : isSel
            ? '2px solid #38bdf8'
            : isHidden
            ? '2px dashed #64748b'
            : '1px solid #334155',
          background: isBad
            ? 'rgba(239, 68, 68, 0.24)'
            : isHidden
            ? val !== null
              ? 'rgba(56, 189, 248, 0.22)'
              : '#0f172a'
            : '#1e293b',
          color: isHidden ? '#7dd3fc' : '#f8fafc',
          fontWeight: 900,
          fontSize: '1.25rem',
          cursor: isHidden && !solved ? 'pointer' : 'default',
          display: 'grid',
          placeItems: 'center',
          padding: 0,
        }}
      >
        {val !== null ? val : ''}
      </button>
    );
  };

  const symStyle: React.CSSProperties = {
    display: 'grid',
    placeItems: 'center',
    fontWeight: 900,
    fontSize: '1.2rem',
    color: '#f59e0b',
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong>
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
          💡 Place 1 Tile
        </button>
        <button type="button" className="g-btn" onClick={() => loadLevel(levelNum)}>
          ↻ Clear
        </button>
      </div>

      {solved && (
        <div className="g-banner win">
          Level #{levelNum} All Intersecting Equations Solved!{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Next Level #{levelNum + 1} →
          </button>
        </div>
      )}

      {/* 5x5 Visual CrossMath Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 34px 1fr 34px 1fr',
          gridTemplateRows: '1fr 34px 1fr 34px 1fr',
          gap: '4px',
          width: '100%',
          maxWidth: '370px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
        }}
      >
        {/* Row 1 */}
        {renderSlot(0)}<div style={symStyle}>{op1}</div>{renderSlot(1)}<div style={symStyle}>=</div>{renderSlot(2)}
        {/* Row 2 ops */}
        <div style={symStyle}>{op3}</div><div /><div style={symStyle}>{op4}</div><div /><div />
        {/* Row 3 */}
        {renderSlot(3)}<div style={symStyle}>{op2}</div>{renderSlot(4)}<div style={symStyle}>=</div>{renderSlot(5)}
        {/* Row 4 equals */}
        <div style={symStyle}>=</div><div /><div style={symStyle}>=</div><div /><div />
        {/* Row 5 */}
        {renderSlot(6)}<div style={symStyle}>{op5}</div>{renderSlot(7)}<div style={symStyle}>=</div>{renderSlot(8)}
      </div>

      {/* Tile Bank */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', maxWidth: '420px' }}>
        {puzzle.bank.map((num, bi) => {
          const used = usedBankSet.has(bi);
          return (
            <button
              key={bi}
              type="button"
              disabled={used || solved}
              onClick={() => placeBankTile(bi)}
              style={{
                minWidth: '54px',
                height: '48px',
                padding: '0 12px',
                borderRadius: '12px',
                border: used ? '1px solid #1e293b' : '2px solid #38bdf8',
                background: used ? '#0b1120' : '#141c2e',
                color: used ? '#334155' : '#f8fafc',
                fontSize: '1.2rem',
                fontWeight: 900,
                cursor: used || solved ? 'default' : 'pointer',
                opacity: used ? 0.35 : 1,
              }}
            >
              {num}
            </button>
          );
        })}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap any dashed box, then tap a number from the bank to make every horizontal and vertical equation true.
      </small>
    </div>
  );
}
