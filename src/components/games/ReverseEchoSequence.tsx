'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateReverseLevel(levelNum: number): number[] {
  const len = Math.min(12, 3 + Math.floor((levelNum - 1) / 2));
  const rng = mulberry32(levelNum * 16807 + 44449);
  const seq: number[] = [];
  for (let i = 0; i < len; i++) {
    let d = 1 + Math.floor(rng() * 9);
    if (i > 0 && d === seq[i - 1]) d = (d % 9) + 1;
    seq.push(d);
  }
  return seq;
}

export default function ReverseEchoSequence({ onScore }: GameComponentProps) {
  const [levelNum, setLevelNum] = useState(1);
  const sequence = useMemo(() => generateReverseLevel(levelNum), [levelNum]);
  const reversedTarget = useMemo(() => [...sequence].reverse(), [sequence]);

  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'won' | 'fail'>('idle');
  const [shownIndex, setShownIndex] = useState(-1);
  const [entered, setEntered] = useState<number[]>([]);
  const [replays, setReplays] = useState(1);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const playLevel = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase('showing');
      setShownIndex(-1);
      setEntered([]);

      const stepMs = Math.max(520, 820 - seq.length * 25);
      const litMs = Math.round(stepMs * 0.65);

      seq.forEach((digit, idx) => {
        const tOn = setTimeout(() => {
          setShownIndex(idx);
          soundEngine.play('tone', 260 + digit * 42);
        }, 300 + idx * stepMs);

        const tOff = setTimeout(() => {
          setShownIndex(-1);
        }, 300 + idx * stepMs + litMs);

        timersRef.current.push(tOn, tOff);
      });

      const tReady = setTimeout(() => {
        setShownIndex(-1);
        setPhase('input');
        soundEngine.play('tick');
      }, 300 + seq.length * stepMs + 120);
      timersRef.current.push(tReady);
    },
    [clearTimers]
  );

  const loadLevel = useCallback(
    (nextNum: number) => {
      const safe = Math.max(1, nextNum);
      const nextSeq = generateReverseLevel(safe);
      setLevelNum(safe);
      setReplays(1);
      playLevel(nextSeq);
    },
    [playLevel]
  );

  const handleDigit = useCallback(
    (d: number) => {
      if (phase !== 'input') return;
      const nextIdx = entered.length;
      if (reversedTarget[nextIdx] === d) {
        const nextEntered = [...entered, d];
        setEntered(nextEntered);
        soundEngine.play('tone', 260 + d * 42);
        if (nextEntered.length === reversedTarget.length) {
          setPhase('won');
          soundEngine.play('win');
          const score = levelNum * 100 + sequence.length * 40;
          onScore?.(score, 25 + Math.min(75, levelNum * 4));
        }
      } else {
        setEntered([...entered, d]);
        setPhase('fail');
        soundEngine.play('error');
      }
    },
    [entered, levelNum, onScore, phase, reversedTarget, sequence.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === 'input' && e.key >= '1' && e.key <= '9') {
        handleDigit(Number(e.key));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleDigit, phase]);

  const activeDigit = shownIndex >= 0 ? sequence[shownIndex] : null;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Level: <strong>#{levelNum} / ∞</strong>
          </span>
          <span>
            Length: <strong>{sequence.length} Digits</strong>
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
        <button type="button" className="g-btn primary" onClick={() => playLevel(sequence)}>
          {phase === 'idle' ? '▶ Start Level' : '↻ Replay Level'}
        </button>
        {phase === 'input' && replays > 0 && (
          <button
            type="button"
            className="g-btn"
            onClick={() => {
              setReplays(0);
              playLevel(sequence);
            }}
          >
            🔊 Hear Again ({replays})
          </button>
        )}
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Watch the {sequence.length} digits flash one by one, then enter them in <strong>REVERSE ORDER</strong> (last digit first)!
        </div>
      )}
      {phase === 'showing' && (
        <div className="g-banner">
          Memorize digit {shownIndex >= 0 ? `${shownIndex + 1}/${sequence.length}` : '...'}
        </div>
      )}
      {phase === 'input' && (
        <div className="g-banner">
          Type the sequence <strong>BACKWARDS</strong> ({entered.length}/{sequence.length})!
        </div>
      )}
      {phase === 'won' && (
        <div className="g-banner win">
          Level #{levelNum} Flawless Reverse Recall! ({sequence.join(' ')} → {reversedTarget.join(' ')}){' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => loadLevel(levelNum + 1)}>
            Play Level #{levelNum + 1} →
          </button>
        </div>
      )}
      {phase === 'fail' && (
        <div className="g-banner lose">
          Missed! Original: <strong>{sequence.join(' ')}</strong> • Expected Reverse: <strong>{reversedTarget.join(' ')}</strong>{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => playLevel(sequence)}>
            Retry Level #{levelNum}
          </button>
        </div>
      )}

      {/* Central Flash Stage */}
      <div
        style={{
          width: '100%',
          maxWidth: '340px',
          minHeight: '132px',
          background: '#090d16',
          border: activeDigit !== null ? '2px solid #a855f7' : '1px solid #23304a',
          borderRadius: '18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '16px',
        }}
      >
        {phase === 'showing' ? (
          <div style={{ fontSize: '4rem', fontWeight: 900, color: activeDigit !== null ? '#d8b4fe' : '#1e293b', lineHeight: 1 }}>
            {activeDigit !== null ? activeDigit : '•'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            {reversedTarget.map((_, i) => {
              const val = entered[i];
              const isWrongLast = phase === 'fail' && i === entered.length - 1;
              return (
                <div
                  key={i}
                  style={{
                    width: '40px',
                    height: '44px',
                    borderRadius: '10px',
                    border: isWrongLast ? '2px solid #ef4444' : val ? '2px solid #22c55e' : '2px dashed #334155',
                    background: isWrongLast ? 'rgba(239,68,68,0.22)' : val ? 'rgba(34,197,94,0.18)' : '#111827',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.25rem',
                    fontWeight: 900,
                    color: '#f8fafc',
                  }}
                >
                  {val ?? ''}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 1-9 Keypad */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '10px',
          width: '100%',
          maxWidth: '280px',
        }}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            type="button"
            disabled={phase !== 'input'}
            onClick={() => handleDigit(d)}
            style={{
              height: '54px',
              borderRadius: '12px',
              border: '1px solid #334155',
              background: phase === 'input' ? '#141c2e' : '#0f172a',
              color: '#f8fafc',
              fontSize: '1.35rem',
              fontWeight: 800,
              cursor: phase === 'input' ? 'pointer' : 'default',
              opacity: phase === 'input' ? 1 : 0.5,
            }}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}
