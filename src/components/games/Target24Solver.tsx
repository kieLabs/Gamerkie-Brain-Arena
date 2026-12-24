'use client';

import React, { useMemo, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type MathOp = '+' | '−' | '×' | '÷';

interface FracCard {
  id: string;
  num: number;
  den: number;
  expr: string;
}

const CLASSIC_DECKS: number[][] = [
  [3, 3, 8, 8], [1, 3, 4, 6], [4, 4, 7, 7], [2, 3, 4, 6],
  [1, 5, 5, 5], [3, 4, 5, 6], [2, 2, 6, 8], [4, 6, 8, 8],
  [2, 5, 7, 8], [1, 2, 7, 7], [3, 3, 7, 7], [5, 6, 6, 8],
  [1, 4, 5, 6], [2, 4, 6, 8], [3, 6, 6, 9], [2, 3, 5, 7],
  [4, 5, 6, 9], [1, 6, 8, 9], [2, 6, 7, 9], [3, 5, 7, 9],
  [4, 4, 8, 9], [2, 7, 8, 9], [3, 4, 7, 8], [5, 5, 7, 8],
  [1, 3, 8, 9], [2, 4, 7, 9], [3, 5, 6, 8], [4, 6, 7, 9],
  [1, 2, 6, 9], [3, 3, 6, 6], [2, 5, 6, 9], [4, 5, 7, 8],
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

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function makeFrac(num: number, den: number): { num: number; den: number } {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function combineFrac(a: FracCard, b: FracCard, op: MathOp): FracCard | null {
  let num = 0;
  let den = 1;
  if (op === '+') {
    num = a.num * b.den + b.num * a.den;
    den = a.den * b.den;
  } else if (op === '−') {
    num = a.num * b.den - b.num * a.den;
    den = a.den * b.den;
  } else if (op === '×') {
    num = a.num * b.num;
    den = a.den * b.den;
  } else {
    if (b.num === 0) return null;
    num = a.num * b.den;
    den = a.den * b.num;
  }
  const reduced = makeFrac(num, den);
  return {
    id: `${a.id}_${op}_${b.id}_${Math.random()}`,
    num: reduced.num,
    den: reduced.den,
    expr: `(${a.expr} ${op} ${b.expr})`,
  };
}

function formatFrac(c: FracCard): string {
  return c.den === 1 ? String(c.num) : `${c.num}/${c.den}`;
}

function solve24(nums: number[]): string | null {
  const initial: FracCard[] = nums.map((n, i) => ({
    id: String(i),
    num: n,
    den: 1,
    expr: String(n),
  }));

  function dfs(cards: FracCard[]): string | null {
    if (cards.length === 1) {
      return cards[0].den === 1 && cards[0].num === 24 ? cards[0].expr : null;
    }
    const ops: MathOp[] = ['+', '−', '×', '÷'];
    for (let i = 0; i < cards.length; i++) {
      for (let j = 0; j < cards.length; j++) {
        if (i === j) continue;
        const rest = cards.filter((_, idx) => idx !== i && idx !== j);
        for (const op of ops) {
          if ((op === '+' || op === '×') && i > j) continue;
          const next = combineFrac(cards[i], cards[j], op);
          if (!next) continue;
          const ans = dfs([...rest, next]);
          if (ans) return ans;
        }
      }
    }
    return null;
  }

  return dfs(initial);
}

function getDeckForLevel(levelNum: number): number[] {
  if (levelNum <= CLASSIC_DECKS.length) return CLASSIC_DECKS[levelNum - 1];
  const rng = mulberry32(levelNum * 2654435761 + 555);
  const maxCard = levelNum < 50 ? 10 : 13;
  for (let tries = 0; tries < 60; tries++) {
    const nums = [
      1 + Math.floor(rng() * maxCard),
      1 + Math.floor(rng() * maxCard),
      1 + Math.floor(rng() * maxCard),
      1 + Math.floor(rng() * maxCard),
    ].sort((a, b) => a - b);
    if (solve24(nums) !== null) return nums;
  }
  return CLASSIC_DECKS[(levelNum - 1) % CLASSIC_DECKS.length];
}

function toInitialCards(nums: number[]): FracCard[] {
  return nums.map((n, i) => ({ id: `c-${i}`, num: n, den: 1, expr: String(n) }));
}

export default function Target24Solver({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const currentDeck = useMemo(() => getDeckForLevel(levelNum), [levelNum]);
  const [cards, setCards] = useState<FracCard[]>(() => toInitialCards(CLASSIC_DECKS[0]));
  const [history, setHistory] = useState<FracCard[][]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [selectedOp, setSelectedOp] = useState<MathOp | null>(null);
  const [streak, setStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [hintText, setHintText] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'won' | 'miss'>('playing');

  const sampleSolution = useMemo(() => solve24(currentDeck), [currentDeck]);

  const loadLevel = (nextNum: number, resetStreak = false) => {
    const safe = Math.max(1, nextNum);
    const nextDeck = getDeckForLevel(safe);
    setLevelNum(safe);
    setCards(toInitialCards(nextDeck));
    setHistory([]);
    setSelectedIdx(null);
    setSelectedOp(null);
    setHintText(null);
    setStatus('playing');
    if (resetStreak) setStreak(0);
    soundEngine.play('click');
  };

  const handleCardTap = (idx: number) => {
    if (status === 'won') return;

    if (selectedIdx === null) {
      setSelectedIdx(idx);
      soundEngine.play('click');
      return;
    }

    if (selectedIdx === idx) {
      setSelectedIdx(null);
      setSelectedOp(null);
      return;
    }

    if (!selectedOp) {
      setSelectedIdx(idx);
      soundEngine.play('click');
      return;
    }

    const merged = combineFrac(cards[selectedIdx], cards[idx], selectedOp);
    if (!merged) {
      soundEngine.play('error');
      return;
    }

    setHistory((h) => [...h, cards]);
    const remaining = cards.filter((_, i) => i !== selectedIdx && i !== idx);
    const nextCards = [...remaining, merged];
    setCards(nextCards);
    setSelectedIdx(null);
    setSelectedOp(null);

    if (nextCards.length === 1) {
      if (nextCards[0].den === 1 && nextCards[0].num === 24) {
        const nextStreak = streak + 1;
        const nextSolved = solvedCount + 1;
        setStreak(nextStreak);
        setSolvedCount(nextSolved);
        setStatus('won');
        soundEngine.play('win');
        const score = nextSolved * 120 + nextStreak * 40 - (hintText ? 50 : 0);
        onScore?.(Math.max(80, score), 30 + Math.min(70, nextStreak * 6));
      } else {
        setStatus('miss');
        soundEngine.play('error');
      }
    } else {
      soundEngine.play('pop');
    }
  };

  const handleUndo = () => {
    if (!history.length || status === 'won') return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setCards(prev);
    setSelectedIdx(null);
    setSelectedOp(null);
    setStatus('playing');
    soundEngine.play('click');
  };

  const handleResetCards = () => {
    setCards(toInitialCards(currentDeck));
    setHistory([]);
    setSelectedIdx(null);
    setSelectedOp(null);
    setStatus('playing');
    soundEngine.play('click');
  };

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong>
          </span>
          <span>
            Solved: <strong>{solvedCount}</strong>
          </span>
          <span>
            Streak: <strong>{streak}🔥</strong>
          </span>
        </div>

        <div className="g-controls">
          <button type="button" className="g-btn" disabled={levelNum <= 1} onClick={() => loadLevel(levelNum - 1, false)}>
            ← Prev
          </button>
          <button type="button" className="g-btn" onClick={handleUndo} disabled={!history.length || status === 'won'}>
            ↶ Undo
          </button>
          <button type="button" className="g-btn" onClick={handleResetCards}>
            ↻ Reset
          </button>
          <button
            type="button"
            className="g-btn"
            onClick={() => {
              setHintText(sampleSolution ? `Solution: ${sampleSolution} = 24` : 'Try fractional division!');
              soundEngine.play('success');
            }}
          >
            💡 Solution
          </button>
          <button type="button" className="g-btn" onClick={() => loadLevel(levelNum + 1, true)}>
            Next →
          </button>
        </div>
      </div>

      {status === 'won' && (
        <div className="g-banner win">
          Level #{levelNum} Exact 24 Reached! {cards[0]?.expr} = 24{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => loadLevel(levelNum + 1, false)}
          >
            Next Level #{levelNum + 1} →
          </button>
        </div>
      )}

      {status === 'miss' && (
        <div className="g-banner lose">
          Result was <strong>{cards[0] ? formatFrac(cards[0]) : ''}</strong> instead of 24. Tap Undo or Reset to try another combination!
        </div>
      )}

      {hintText && status !== 'won' && <div className="g-banner">{hintText}</div>}

      <div
        style={{
          padding: '6px 18px',
          borderRadius: '999px',
          background: 'rgba(244, 63, 94, 0.14)',
          border: '1px solid #f43f5e',
          fontSize: '0.9rem',
          fontWeight: 700,
          color: '#fda4af',
        }}
      >
        GOAL: MAKE EXACTLY 24
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(4, Math.max(2, cards.length))}, minmax(0, 1fr))`,
          gap: '12px',
          width: '100%',
          maxWidth: '440px',
        }}
      >
        {cards.map((card, idx) => {
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardTap(idx)}
              style={{
                minHeight: '96px',
                borderRadius: '16px',
                border: isSelected ? '3px solid #f43f5e' : '2px solid #334155',
                background: isSelected
                  ? 'linear-gradient(145deg, rgba(244, 63, 94, 0.25), #141c2e)'
                  : 'linear-gradient(145deg, #1e293b, #0f172a)',
                color: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                cursor: status === 'won' ? 'default' : 'pointer',
                transform: isSelected ? 'translateY(-4px)' : 'none',
                transition: 'transform 0.12s ease, border-color 0.12s ease',
                padding: '10px',
              }}
            >
              <strong style={{ fontSize: '1.9rem', lineHeight: 1.1 }}>{formatFrac(card)}</strong>
              {card.expr !== formatFrac(card) && (
                <small style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{card.expr}</small>
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        {(['+', '−', '×', '÷'] as MathOp[]).map((op) => {
          const isActive = selectedOp === op;
          return (
            <button
              key={op}
              type="button"
              onClick={() => {
                if (selectedIdx === null || status === 'won') return;
                setSelectedOp(op);
                soundEngine.play('click');
              }}
              disabled={selectedIdx === null || status === 'won'}
              aria-label={`Operator ${op}`}
              style={{
                width: '58px',
                height: '52px',
                borderRadius: '12px',
                fontSize: '1.45rem',
                fontWeight: 800,
                cursor: selectedIdx !== null && status !== 'won' ? 'pointer' : 'default',
                border: isActive ? '2px solid #38bdf8' : '1px solid #334155',
                background: isActive ? '#38bdf8' : '#141c2e',
                color: isActive ? '#090d16' : '#f8fafc',
                opacity: selectedIdx === null ? 0.5 : 1,
              }}
            >
              {op}
            </button>
          );
        })}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap Card 1 → Choose an operator (+, −, ×, ÷) → Tap Card 2 to merge them. Unlimited solver-verified levels!
      </small>
    </div>
  );
}
