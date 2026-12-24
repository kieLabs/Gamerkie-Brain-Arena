'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface ColorItem {
  id: string;
  label: string;
  hex: string;
  keyNum: string;
}

const COLORS: ColorItem[] = [
  { id: 'red', label: 'RED', hex: '#ef4444', keyNum: '1' },
  { id: 'blue', label: 'BLUE', hex: '#3b82f6', keyNum: '2' },
  { id: 'green', label: 'GREEN', hex: '#22c55e', keyNum: '3' },
  { id: 'amber', label: 'YELLOW', hex: '#facc15', keyNum: '4' },
  { id: 'purple', label: 'PURPLE', hex: '#a855f7', keyNum: '5' },
];

interface StroopPrompt {
  wordIdx: number;
  inkIdx: number;
  rule: 'ink' | 'word';
}

function nextPrompt(colorCount: number, mixedRules: boolean): StroopPrompt {
  const wordIdx = Math.floor(Math.random() * colorCount);
  let inkIdx = Math.floor(Math.random() * colorCount);
  if (Math.random() < 0.75) {
    while (inkIdx === wordIdx) {
      inkIdx = Math.floor(Math.random() * colorCount);
    }
  }
  const rule: 'ink' | 'word' = mixedRules && Math.random() < 0.4 ? 'word' : 'ink';
  return { wordIdx, inkIdx, rule };
}

export default function ColorClashReflex({ onScore }: GameComponentProps) {
  const [mixedMode, setMixedMode] = useState(false);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(45);
  const [prompt, setPrompt] = useState<StroopPrompt>(() => nextPrompt(4, false));
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [flash, setFlash] = useState<'none' | 'good' | 'bad'>('none');

  const activeColors = mixedMode ? COLORS : COLORS.slice(0, 4);

  const startRun = useCallback((isMixed: boolean) => {
    setMixedMode(isMixed);
    setPhase('playing');
    setTimeLeft(45);
    setScore(0);
    setStreak(0);
    setHits(0);
    setAttempts(0);
    setFlash('none');
    setPrompt(nextPrompt(isMixed ? 5 : 4, isMixed));
    soundEngine.play('click');
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const iv = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(iv);
          setPhase('done');
          soundEngine.play('win');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && score > 0) {
      onScore?.(score, 20 + Math.round(score / 35));
    }
  }, [onScore, phase, score]);

  const handleChoice = useCallback(
    (chosenIdx: number) => {
      if (phase !== 'playing') return;
      const expectedIdx = prompt.rule === 'ink' ? prompt.inkIdx : prompt.wordIdx;
      setAttempts((a) => a + 1);

      if (chosenIdx === expectedIdx) {
        const nextStreak = streak + 1;
        const mult = Math.min(4, 1 + Math.floor(nextStreak / 6));
        setScore((s) => s + (mixedMode ? 30 : 25) * mult);
        setStreak(nextStreak);
        setHits((h) => h + 1);
        setFlash('good');
        soundEngine.play('success');
      } else {
        setStreak(0);
        setTimeLeft((t) => Math.max(1, t - 2));
        setFlash('bad');
        soundEngine.play('error');
      }
      setPrompt(nextPrompt(activeColors.length, mixedMode));
    },
    [activeColors.length, mixedMode, phase, prompt.inkIdx, prompt.rule, prompt.wordIdx, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const n = Number(e.key);
      if (n >= 1 && n <= activeColors.length) {
        handleChoice(n - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeColors.length, handleChoice, phase]);

  const accuracy = attempts > 0 ? Math.round((hits / attempts) * 100) : 100;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Time: <strong style={{ color: timeLeft <= 10 ? '#ef4444' : '#38bdf8' }}>{timeLeft}s</strong>
          </span>
          <span>
            Score: <strong>{score}</strong>
          </span>
          <span>
            Streak: <strong>{streak}🔥</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className={`g-btn ${!mixedMode ? 'active' : ''}`}
            onClick={() => startRun(false)}
          >
            Classic Ink (4 Colors)
          </button>
          <button
            type="button"
            className={`g-btn ${mixedMode ? 'active' : ''}`}
            onClick={() => startRun(true)}
          >
            Rule-Shift Pro (5 Colors)
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Ignore what the word says—tap the <strong>FONT INK COLOR</strong> as fast as you can! (Rule-Shift Pro alternates between Ink &amp; Word.)
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={() => startRun(mixedMode)}>
            ▶ Start Reflex Test
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="g-banner win">
          Reflex Run Finished! Score: <strong>{score}</strong> • Accuracy: <strong>{accuracy}%</strong> ({hits}/{attempts}){' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => startRun(mixedMode)}>
            ↻ Run Again
          </button>
        </div>
      )}

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          minHeight: '165px',
          background: '#090d16',
          border:
            flash === 'good'
              ? '2px solid #22c55e'
              : flash === 'bad'
              ? '2px solid #ef4444'
              : '1px solid #23304a',
          borderRadius: '18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          padding: '22px 16px',
          userSelect: 'none',
        }}
      >
        <span
          style={{
            padding: '4px 12px',
            borderRadius: '999px',
            fontSize: '0.76rem',
            fontWeight: 800,
            letterSpacing: '0.8px',
            background: prompt.rule === 'ink' ? 'rgba(56, 189, 248, 0.16)' : 'rgba(245, 158, 11, 0.18)',
            color: prompt.rule === 'ink' ? '#38bdf8' : '#fbbf24',
          }}
        >
          {prompt.rule === 'ink' ? 'MATCH THE INK COLOR' : 'MATCH THE WRITTEN WORD'}
        </span>

        <div
          style={{
            fontSize: 'clamp(2.3rem, 6vw, 3.2rem)',
            fontWeight: 900,
            letterSpacing: '3px',
            color: phase === 'idle' ? '#94a3b8' : activeColors[prompt.inkIdx].hex,
          }}
        >
          {phase === 'idle' ? 'READY' : activeColors[prompt.wordIdx].label}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${activeColors.length === 5 ? 3 : 2}, minmax(0, 1fr))`,
          gap: '10px',
          width: '100%',
          maxWidth: '460px',
        }}
      >
        {activeColors.map((col, idx) => (
          <button
            key={col.id}
            type="button"
            disabled={phase !== 'playing'}
            onClick={() => handleChoice(idx)}
            style={{
              padding: '15px 10px',
              borderRadius: '12px',
              border: `2px solid ${col.hex}`,
              background: '#141c2e',
              color: '#f8fafc',
              fontWeight: 800,
              fontSize: '1rem',
              cursor: phase === 'playing' ? 'pointer' : 'default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: col.hex }} />
            <span>{col.label}</span>
            <small style={{ color: '#64748b' }}>[{col.keyNum}]</small>
          </button>
        ))}
      </div>
    </div>
  );
}
