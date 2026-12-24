'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type DiffKey = 'easy' | 'medium' | 'hard';

interface DiffCfg {
  label: string;
  cols: number;
  pairs: number;
  baseScore: number;
}

const DIFFS: Record<DiffKey, DiffCfg> = {
  easy: { label: 'Easy (4×3)', cols: 4, pairs: 6, baseScore: 320 },
  medium: { label: 'Medium (4×4)', cols: 4, pairs: 8, baseScore: 550 },
  hard: { label: 'Hard (6×4)', cols: 6, pairs: 12, baseScore: 900 },
};

const SYMBOLS = [
  { glyph: '◆', color: '#38bdf8', name: 'Diamond' },
  { glyph: '★', color: '#f59e0b', name: 'Star' },
  { glyph: '▲', color: '#22c55e', name: 'Delta' },
  { glyph: '●', color: '#ec4899', name: 'Orb' },
  { glyph: '⬢', color: '#a855f7', name: 'Hex' },
  { glyph: '✦', color: '#14b8a6', name: 'Nova' },
  { glyph: '❖', color: '#fb7185', name: 'Prism' },
  { glyph: '⚡', color: '#facc15', name: 'Volt' },
  { glyph: '☾', color: '#818cf8', name: 'Crescent' },
  { glyph: '☀', color: '#fb923c', name: 'Solar' },
  { glyph: '◈', color: '#2dd4bf', name: 'Crystal' },
  { glyph: '✚', color: '#f87171', name: 'Pulse' },
];

interface CardItem {
  uid: number;
  pairId: number;
  glyph: string;
  color: string;
  name: string;
  matched: boolean;
}

function createDeck(pairs: number): CardItem[] {
  const chosen = SYMBOLS.slice(0, pairs);
  const deck: CardItem[] = [];
  chosen.forEach((sym, i) => {
    deck.push({ uid: i * 2, pairId: i, ...sym, matched: false });
    deck.push({ uid: i * 2 + 1, pairId: i, ...sym, matched: false });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function QuantumCardMatch({ onScore }: GameComponentProps) {
  const [diff, setDiff] = useState<DiffKey>('medium');
  const [deck, setDeck] = useState<CardItem[]>(() => createDeck(DIFFS.medium.pairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [peeking, setPeeking] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [won, setWon] = useState(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  useEffect(() => {
    if (!started || won) return;
    const iv = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(iv);
  }, [started, won]);

  const cfg = DIFFS[diff];

  const resetGame = useCallback(
    (nextDiff: DiffKey) => {
      clearTimers();
      setDiff(nextDiff);
      setDeck(createDeck(DIFFS[nextDiff].pairs));
      setFlipped([]);
      setPeeking([]);
      setLocked(false);
      setMoves(0);
      setCombo(0);
      setMaxCombo(0);
      setSeconds(0);
      setStarted(false);
      setHintsUsed(0);
      setWon(false);
      soundEngine.play('click');
    },
    [clearTimers]
  );

  const handleCardClick = (index: number) => {
    if (locked || won) return;
    const card = deck[index];
    if (card.matched || flipped.includes(index)) return;

    if (!started) setStarted(true);
    soundEngine.play('flip');

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (deck[firstIdx].pairId === deck[secondIdx].pairId) {
        const nextDeck = deck.map((c, idx) =>
          idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c
        );
        const nextCombo = combo + 1;
        const nextMaxCombo = Math.max(maxCombo, nextCombo);
        setDeck(nextDeck);
        setFlipped([]);
        setCombo(nextCombo);
        setMaxCombo(nextMaxCombo);

        const allMatched = nextDeck.every((c) => c.matched);
        if (allMatched) {
          setWon(true);
          soundEngine.play('win');
          const speedBonus = Math.max(0, 260 - seconds * 3);
          const efficiencyBonus = Math.max(0, (cfg.pairs * 2 - nextMoves) * 25);
          const finalScore = Math.max(
            120,
            cfg.baseScore + speedBonus + efficiencyBonus + nextMaxCombo * 30 - hintsUsed * 50
          );
          onScore?.(finalScore, Math.round(finalScore / 16));
        } else {
          soundEngine.play('success');
        }
      } else {
        setLocked(true);
        setCombo(0);
        const t = setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 720);
        timersRef.current.push(t);
      }
    }
  };

  const handlePeekHint = () => {
    if (locked || won || peeking.length > 0) return;
    const unmatchedByPair = new Map<number, number[]>();
    deck.forEach((c, idx) => {
      if (!c.matched && !flipped.includes(idx)) {
        const list = unmatchedByPair.get(c.pairId) || [];
        list.push(idx);
        unmatchedByPair.set(c.pairId, list);
      }
    });
    const pairIndices = Array.from(unmatchedByPair.values()).find((arr) => arr.length === 2);
    if (!pairIndices) return;

    setHintsUsed((h) => h + 1);
    setPeeking(pairIndices);
    soundEngine.play('success');
    const t = setTimeout(() => setPeeking([]), 1000);
    timersRef.current.push(t);
  };

  const matchedPairs = deck.filter((c) => c.matched).length / 2;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Pairs: <strong>{matchedPairs}/{cfg.pairs}</strong>
          </span>
          <span>
            Moves: <strong>{moves}</strong>
          </span>
          <span>
            Combo: <strong>{combo}x</strong>
          </span>
          <span>
            Time: <strong>{seconds}s</strong>
          </span>
        </div>

        <div className="g-controls">
          {(Object.keys(DIFFS) as DiffKey[]).map((key) => (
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

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handlePeekHint} disabled={won}>
          💡 Quick Pair Peek
        </button>
        <button type="button" className="g-btn" onClick={() => resetGame(diff)}>
          ↻ Reshuffle
        </button>
      </div>

      {won && (
        <div className="g-banner win">
          Deck Cleared in {moves} Moves &amp; {seconds}s (Best Streak: {maxCombo}x)!{' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => resetGame(diff)}
          >
            Play Again
          </button>
        </div>
      )}

      <div
        role="grid"
        aria-label="Quantum Card Match Grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))`,
          gap: '10px',
          width: '100%',
          maxWidth: cfg.cols === 6 ? '540px' : '420px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {deck.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx) || peeking.includes(idx);
          const isPeek = peeking.includes(idx);

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardClick(idx)}
              aria-label={isOpen ? `${card.name} card` : `Hidden card ${idx + 1}`}
              style={{
                aspectRatio: '1 / 1.08',
                borderRadius: '12px',
                cursor: isOpen || locked ? 'default' : 'pointer',
                border: card.matched
                  ? `2px solid ${card.color}`
                  : isPeek
                  ? '2px solid #f59e0b'
                  : isOpen
                  ? '2px solid #f8fafc'
                  : '1px solid #334155',
                background: isOpen
                  ? `radial-gradient(circle at 50% 35%, ${card.color}28, #0f172a 80%)`
                  : 'linear-gradient(145deg, #1e293b, #111827)',
                color: card.color,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: cfg.cols === 6 ? '1.45rem' : '1.85rem',
                fontWeight: 800,
                boxShadow: card.matched ? `0 0 16px ${card.color}33` : 'none',
                transition: 'transform 0.14s ease, background 0.18s ease',
                transform: isOpen ? 'scale(1)' : 'scale(0.98)',
                padding: 0,
              }}
            >
              {isOpen ? (
                <>
                  <span>{card.glyph}</span>
                  <small style={{ fontSize: '0.64rem', color: '#cbd5e1', letterSpacing: '0.4px' }}>
                    {card.name}
                  </small>
                </>
              ) : (
                <span style={{ fontSize: '1.1rem', color: '#475569' }}>❖</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
