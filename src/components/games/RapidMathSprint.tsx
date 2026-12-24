'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type SprintMode = 'tf' | 'choice';

interface MathPrompt {
  expression: string;
  displayedAnswer: number;
  isTrue: boolean;
  correctAnswer: number;
  choices: number[];
}

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function buildQuestion(tier: number): MathPrompt {
  const ops = tier <= 1 ? ['+', '−'] : tier === 2 ? ['+', '−', '×'] : ['+', '−', '×', '÷'];
  const op = ops[randInt(0, ops.length - 1)];

  let a = 0;
  let b = 0;
  let ans = 0;

  if (op === '+') {
    const hi = tier <= 1 ? 25 : tier === 2 ? 60 : 120;
    a = randInt(5, hi);
    b = randInt(4, hi);
    ans = a + b;
  } else if (op === '−') {
    const hi = tier <= 1 ? 30 : tier === 2 ? 75 : 140;
    a = randInt(12, hi);
    b = randInt(3, a - 1);
    ans = a - b;
  } else if (op === '×') {
    a = randInt(3, tier >= 3 ? 16 : 12);
    b = randInt(2, 12);
    ans = a * b;
  } else {
    b = randInt(2, 12);
    ans = randInt(3, tier >= 4 ? 18 : 12);
    a = b * ans;
  }

  const isTrue = Math.random() < 0.5;
  let displayedAnswer = ans;
  if (!isTrue) {
    const offsets = [-10, -3, -2, -1, 1, 2, 3, 10];
    const delta = offsets[randInt(0, offsets.length - 1)];
    displayedAnswer = Math.max(1, ans + delta);
    if (displayedAnswer === ans) displayedAnswer = ans + 2;
  }

  const choiceSet = new Set<number>([ans]);
  while (choiceSet.size < 4) {
    const delta = randInt(-12, 12);
    const cand = ans + delta;
    if (cand > 0 && cand !== ans) choiceSet.add(cand);
  }
  const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);

  return {
    expression: `${a} ${op} ${b}`,
    displayedAnswer,
    isTrue,
    correctAnswer: ans,
    choices,
  };
}

export default function RapidMathSprint({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<SprintMode>('tf');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'good' | 'bad'>('none');
  const [prompt, setPrompt] = useState<MathPrompt>(() => buildQuestion(1));

  const startSprint = useCallback((nextMode: SprintMode = mode) => {
    setMode(nextMode);
    setPhase('playing');
    setTimeLeft(60);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrectCount(0);
    setTotalAnswered(0);
    setFeedback('none');
    setPrompt(buildQuestion(1));
    soundEngine.play('click');
  }, [mode]);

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
      onScore?.(score, 20 + Math.round(score / 40));
    }
  }, [onScore, phase, score]);

  const handleAnswer = useCallback(
    (isCorrect: boolean) => {
      if (phase !== 'playing') return;
      setTotalAnswered((t) => t + 1);

      if (isCorrect) {
        const nextStreak = streak + 1;
        const mult = Math.min(4, 1 + Math.floor(nextStreak / 5));
        const gained = (mode === 'choice' ? 25 : 20) * mult;
        setScore((s) => s + gained);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setCorrectCount((c) => c + 1);
        setFeedback('good');
        soundEngine.play('success');

        if (nextStreak % 5 === 0) {
          setTimeLeft((t) => Math.min(60, t + 2));
        }
        const nextTier = Math.min(4, 1 + Math.floor(nextStreak / 4));
        setPrompt(buildQuestion(nextTier));
      } else {
        setStreak(0);
        setFeedback('bad');
        setTimeLeft((t) => Math.max(1, t - 2));
        soundEngine.play('error');
        setPrompt(buildQuestion(1));
      }
    },
    [mode, phase, streak]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (mode === 'tf') {
        const k = e.key.toLowerCase();
        if (k === 't' || e.key === 'ArrowLeft') handleAnswer(prompt.isTrue);
        if (k === 'f' || e.key === 'ArrowRight') handleAnswer(!prompt.isTrue);
      } else {
        if (e.key >= '1' && e.key <= '4') {
          const picked = prompt.choices[Number(e.key) - 1];
          if (picked !== undefined) handleAnswer(picked === prompt.correctAnswer);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAnswer, mode, phase, prompt]);

  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100;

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
            className={`g-btn ${mode === 'tf' ? 'active' : ''}`}
            onClick={() => startSprint('tf')}
          >
            True / False Blitz
          </button>
          <button
            type="button"
            className={`g-btn ${mode === 'choice' ? 'active' : ''}`}
            onClick={() => startSprint('choice')}
          >
            4-Choice Sprint
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Solve as many mental equations as possible in 60 seconds! Every 5-streak adds +2s bonus time; errors deduct 2s.
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={() => startSprint(mode)}>
            ▶ Launch Sprint
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="g-banner win">
          Time&apos;s Up! Score: <strong>{score}</strong> • Accuracy: <strong>{accuracy}%</strong> ({correctCount}/{totalAnswered}) • Best Streak: <strong>{bestStreak}</strong>{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => startSprint(mode)}>
            ↻ Sprint Again
          </button>
        </div>
      )}

      <div style={{ width: '100%', maxWidth: '460px', height: '8px', background: '#1e293b', borderRadius: '999px', overflow: 'hidden' }}>
        <div
          style={{
            width: `${(timeLeft / 60) * 100}%`,
            height: '100%',
            background: timeLeft <= 10 ? '#ef4444' : 'linear-gradient(90deg, #fb923c, #38bdf8)',
            transition: 'width 0.25s linear',
          }}
        />
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          minHeight: '140px',
          background: '#090d16',
          border:
            feedback === 'good'
              ? '2px solid #22c55e'
              : feedback === 'bad'
              ? '2px solid #ef4444'
              : '1px solid #23304a',
          borderRadius: '18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 16px',
          textAlign: 'center',
          userSelect: 'none',
        }}
      >
        <div style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 900, letterSpacing: '1px' }}>
          {phase === 'idle'
            ? 'Ready?'
            : mode === 'tf'
            ? `${prompt.expression} = ${prompt.displayedAnswer}`
            : `${prompt.expression} = ?`}
        </div>
        {phase === 'playing' && (
          <small style={{ color: '#94a3b8', marginTop: '8px' }}>
            Multiplier: {Math.min(4, 1 + Math.floor(streak / 5))}x
          </small>
        )}
      </div>

      {mode === 'tf' ? (
        <div style={{ display: 'flex', gap: '14px', width: '100%', maxWidth: '460px' }}>
          <button
            type="button"
            disabled={phase !== 'playing'}
            onClick={() => handleAnswer(prompt.isTrue)}
            style={{
              flex: 1,
              padding: '16px',
              borderRadius: '14px',
              fontSize: '1.15rem',
              fontWeight: 800,
              cursor: phase === 'playing' ? 'pointer' : 'default',
              border: '2px solid #22c55e',
              background: 'rgba(34, 197, 94, 0.16)',
              color: '#bbf7d0',
            }}
          >
            ✓ TRUE (T / ←)
          </button>
          <button
            type="button"
            disabled={phase !== 'playing'}
            onClick={() => handleAnswer(!prompt.isTrue)}
            style={{
              flex: 1,
              padding: '16px',
              borderRadius: '14px',
              fontSize: '1.15rem',
              fontWeight: 800,
              cursor: phase === 'playing' ? 'pointer' : 'default',
              border: '2px solid #ef4444',
              background: 'rgba(239, 68, 68, 0.16)',
              color: '#fecaca',
            }}
          >
            ✕ FALSE (F / →)
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
            width: '100%',
            maxWidth: '460px',
          }}
        >
          {prompt.choices.map((val, idx) => (
            <button
              key={idx}
              type="button"
              disabled={phase !== 'playing'}
              onClick={() => handleAnswer(val === prompt.correctAnswer)}
              style={{
                padding: '15px',
                borderRadius: '12px',
                fontSize: '1.25rem',
                fontWeight: 800,
                cursor: phase === 'playing' ? 'pointer' : 'default',
                border: '1px solid #334155',
                background: '#141c2e',
                color: '#f8fafc',
              }}
            >
              <span style={{ fontSize: '0.76rem', color: '#64748b', marginRight: '8px' }}>[{idx + 1}]</span>
              {val}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
