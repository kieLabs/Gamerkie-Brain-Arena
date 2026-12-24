'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface SeriesQuestion {
  terms: number[];
  answer: number;
  choices: number[];
  category: string;
  explanation: string;
}

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeChoices(answer: number): number[] {
  const set = new Set<number>([answer]);
  const offsets = [-12, -8, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 8, 12];
  while (set.size < 4) {
    const pick = answer + offsets[rand(0, offsets.length - 1)];
    if (pick !== answer && pick >= 0) set.add(pick);
  }
  return Array.from(set).sort(() => Math.random() - 0.5);
}

function generateSeriesQuestion(difficulty: number): SeriesQuestion {
  const maxType = difficulty <= 2 ? 4 : difficulty <= 5 ? 7 : 9;
  const type = rand(0, maxType - 1);

  if (type === 0) {
    const start = rand(3, 25);
    const step = rand(3, 14);
    const terms = Array.from({ length: 5 }, (_, i) => start + i * step);
    const answer = start + 5 * step;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Constant Step',
      explanation: `Add ${step} to each term: ${terms[4]} + ${step} = ${answer}.`,
    };
  }

  if (type === 1) {
    const start = rand(2, 12);
    const baseStep = rand(2, 5);
    const inc = rand(2, 4);
    const terms = [start];
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] + baseStep + i * inc);
    }
    const nextDiff = baseStep + 4 * inc;
    const answer = terms[4] + nextDiff;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Growing Difference',
      explanation: `Differences grow by +${inc} each step (${baseStep}, ${baseStep + inc}, ${baseStep + 2 * inc}, ${baseStep + 3 * inc}, next +${nextDiff}): ${terms[4]} + ${nextDiff} = ${answer}.`,
    };
  }

  if (type === 2) {
    const start = rand(1, 5);
    const ratio = rand(2, 3);
    const terms = Array.from({ length: 5 }, (_, i) => start * Math.pow(ratio, i));
    const answer = start * Math.pow(ratio, 5);
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Geometric Ratio',
      explanation: `Multiply each term by ${ratio}: ${terms[4]} × ${ratio} = ${answer}.`,
    };
  }

  if (type === 3) {
    const n0 = rand(2, 5);
    const offset = rand(-2, 4);
    const terms = Array.from({ length: 5 }, (_, i) => (n0 + i) * (n0 + i) + offset);
    const answer = (n0 + 5) * (n0 + 5) + offset;
    const sign = offset === 0 ? '' : offset > 0 ? ` + ${offset}` : ` − ${Math.abs(offset)}`;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Perfect Squares',
      explanation: `Pattern is n²${sign} starting at n = ${n0}: ${n0 + 5}²${sign} = ${answer}.`,
    };
  }

  if (type === 4) {
    const a = rand(1, 7);
    const b = rand(2, 9);
    const terms = [a, b];
    while (terms.length < 5) {
      terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    }
    const answer = terms[3] + terms[4];
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Recursive Sum',
      explanation: `Each number equals the sum of the previous two: ${terms[3]} + ${terms[4]} = ${answer}.`,
    };
  }

  if (type === 5) {
    const start = rand(2, 6);
    const add = rand(1, 4);
    const terms = [start];
    for (let i = 0; i < 4; i++) terms.push(terms[i] * 2 + add);
    const answer = terms[4] * 2 + add;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Compound Scaling',
      explanation: `Multiply by 2 and add ${add} each step: (${terms[4]} × 2) + ${add} = ${answer}.`,
    };
  }

  if (type === 6) {
    const a0 = rand(4, 15);
    const da = rand(3, 7);
    const b0 = rand(30, 50);
    const db = rand(2, 6);
    const terms = [a0, b0, a0 + da, b0 - db, a0 + 2 * da];
    const answer = b0 - 2 * db;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Interleaved Twin Series',
      explanation: `Odd positions increase by +${da}; even positions decrease by −${db}: ${terms[3]} − ${db} = ${answer}.`,
    };
  }

  if (type === 7) {
    const start = rand(2, 14);
    const offset = rand(0, 4);
    const terms = [start];
    for (let i = 0; i < 4; i++) terms.push(terms[i] + PRIMES[offset + i]);
    const nextPrime = PRIMES[offset + 4];
    const answer = terms[4] + nextPrime;
    return {
      terms,
      answer,
      choices: makeChoices(answer),
      category: 'Prime Steps',
      explanation: `Consecutive prime numbers are added (+${PRIMES[offset]}, +${PRIMES[offset + 1]}, +${PRIMES[offset + 2]}, +${PRIMES[offset + 3]}, next +${nextPrime}): ${terms[4]} + ${nextPrime} = ${answer}.`,
    };
  }

  const start = rand(2, 6);
  const add = rand(2, 5);
  const terms = [start];
  for (let i = 0; i < 4; i++) {
    terms.push(i % 2 === 0 ? terms[i] + add : terms[i] * 2);
  }
  const answer = terms[4] + add;
  return {
    terms,
    answer,
    choices: makeChoices(answer),
    category: 'Alternating Operators',
    explanation: `Operations alternate between +${add} and ×2: next step is ${terms[4]} + ${add} = ${answer}.`,
  };
}

export default function LogicSeriesIQ({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<'challenge' | 'endless'>('challenge');
  const [qIndex, setQIndex] = useState(0);
  const [question, setQuestion] = useState<SeriesQuestion>(() => generateSeriesQuestion(1));
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const TOTAL_CHALLENGE = 10;

  const startMode = useCallback((nextMode: 'challenge' | 'endless') => {
    setMode(nextMode);
    setQIndex(0);
    setQuestion(generateSeriesQuestion(1));
    setPicked(null);
    setCorrectCount(0);
    setStreak(0);
    setScore(0);
    setFinished(false);
    soundEngine.play('click');
  }, []);

  const handlePick = useCallback(
    (choice: number) => {
      if (picked !== null || finished) return;
      setPicked(choice);

      if (choice === question.answer) {
        const nextStreak = streak + 1;
        const gained = 100 + nextStreak * 20;
        const nextScore = score + gained;
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setScore(nextScore);
        soundEngine.play('success');
        if (mode === 'endless') {
          onScore?.(nextScore, 20 + nextStreak * 4);
        }
      } else {
        setStreak(0);
        soundEngine.play('error');
      }
    },
    [finished, mode, onScore, picked, question.answer, score, streak]
  );

  const nextQuestion = useCallback(() => {
    if (mode === 'challenge' && qIndex + 1 >= TOTAL_CHALLENGE) {
      setFinished(true);
      soundEngine.play('win');
      onScore?.(score, 30 + correctCount * 10);
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setQuestion(generateSeriesQuestion(nextIdx + 1));
    setPicked(null);
    soundEngine.play('click');
  }, [correctCount, mode, onScore, qIndex, score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished) return;
      if (picked === null && e.key >= '1' && e.key <= '4') {
        const val = question.choices[Number(e.key) - 1];
        if (val !== undefined) handlePick(val);
      } else if (picked !== null && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, handlePick, nextQuestion, picked, question.choices]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Question: <strong>{mode === 'challenge' ? `${qIndex + 1}/${TOTAL_CHALLENGE}` : `#${qIndex + 1}`}</strong>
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
            className={`g-btn ${mode === 'challenge' ? 'active' : ''}`}
            onClick={() => startMode('challenge')}
          >
            10-Question Test
          </button>
          <button
            type="button"
            className={`g-btn ${mode === 'endless' ? 'active' : ''}`}
            onClick={() => startMode('endless')}
          >
            Endless Practice
          </button>
        </div>
      </div>

      {finished ? (
        <div className="g-banner win" style={{ padding: '20px' }}>
          IQ Series Test Completed! You solved <strong>{correctCount}/{TOTAL_CHALLENGE}</strong> sequences • Score:{' '}
          <strong>{score}</strong>
          <div style={{ marginTop: '12px' }}>
            <button type="button" className="g-btn primary" onClick={() => startMode('challenge')}>
              ↻ Take New 10-Question Test
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            style={{
              width: '100%',
              maxWidth: '580px',
              background: '#090d16',
              border: '1px solid #23304a',
              borderRadius: '16px',
              padding: '22px 14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: '#818cf8', fontWeight: 700, letterSpacing: '0.8px' }}>
              FIND THE NEXT NUMBER IN THE SEQUENCE
            </span>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
              {question.terms.map((t, i) => (
                <div
                  key={i}
                  style={{
                    minWidth: '58px',
                    height: '58px',
                    padding: '0 10px',
                    borderRadius: '12px',
                    background: '#141c2e',
                    border: '1px solid #334155',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    color: '#f8fafc',
                  }}
                >
                  {t}
                </div>
              ))}
              <div
                style={{
                  minWidth: '58px',
                  height: '58px',
                  padding: '0 10px',
                  borderRadius: '12px',
                  background: picked !== null ? 'rgba(34, 197, 94, 0.2)' : 'rgba(129, 140, 248, 0.16)',
                  border: picked !== null ? '2px solid #22c55e' : '2px dashed #818cf8',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.3rem',
                  fontWeight: 900,
                  color: picked !== null ? '#86efac' : '#a5b4fc',
                }}
              >
                {picked !== null ? question.answer : '?'}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '12px',
              width: '100%',
              maxWidth: '460px',
            }}
          >
            {question.choices.map((ch, idx) => {
              const isCorrectChoice = ch === question.answer;
              const isPicked = picked === ch;
              let border = '1px solid #334155';
              let bg = '#141c2e';
              if (picked !== null) {
                if (isCorrectChoice) {
                  border = '2px solid #22c55e';
                  bg = 'rgba(34, 197, 94, 0.22)';
                } else if (isPicked) {
                  border = '2px solid #ef4444';
                  bg = 'rgba(239, 68, 68, 0.22)';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => handlePick(ch)}
                  style={{
                    padding: '15px',
                    borderRadius: '12px',
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    cursor: picked === null ? 'pointer' : 'default',
                    border,
                    background: bg,
                    color: '#f8fafc',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8', marginRight: '8px' }}>[{idx + 1}]</span>
                  {ch}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className={`g-banner ${picked === question.answer ? 'win' : 'lose'}`}>
              <div>
                <strong>{picked === question.answer ? 'Correct!' : 'Not quite!'}</strong>{' '}
                <span>({question.category}) — {question.explanation}</span>
              </div>
              <button
                type="button"
                className="g-btn primary"
                style={{ marginTop: '10px' }}
                onClick={nextQuestion}
              >
                {mode === 'challenge' && qIndex + 1 >= TOTAL_CHALLENGE ? 'View Final Score →' : 'Next Sequence (Enter) →'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
