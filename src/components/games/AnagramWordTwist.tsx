'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface WordEntry {
  word: string;
  clue: string;
}

const WORD_BANK: WordEntry[] = [
  { word: 'PLANET', clue: 'Orbits a star in deep space' },
  { word: 'BRIDGE', clue: 'Spans across a river or gap' },
  { word: 'CIPHER', clue: 'Secret code or encryption method' },
  { word: 'NEURON', clue: 'Signal-carrying cell in the brain' },
  { word: 'PRISM', clue: 'Splits white light into a spectrum' },
  { word: 'GALAXY', clue: 'Vast system of billions of stars' },
  { word: 'SIGNAL', clue: 'Transmitted pulse carrying information' },
  { word: 'VECTOR', clue: 'Quantity with magnitude and direction' },
  { word: 'MATRIX', clue: 'Rectangular array of numbers or tiles' },
  { word: 'QUARTZ', clue: 'Crystalline mineral used in clocks' },
  { word: 'ORBIT', clue: 'Curved path around a celestial body' },
  { word: 'ANCHOR', clue: 'Heavy iron weight securing a ship' },
  { word: 'BEACON', clue: 'Guiding light or radio signal' },
  { word: 'COMPASS', clue: 'Instrument pointing magnetic north' },
  { word: 'ECLIPSE', clue: 'One celestial body shadowing another' },
  { word: 'FORMULA', clue: 'Mathematical rule expressed in symbols' },
  { word: 'GRAVITY', clue: 'Force attracting objects toward mass' },
  { word: 'HARMONY', clue: 'Pleasing blend of musical tones' },
  { word: 'HORIZON', clue: 'Line where earth meets the sky' },
  { word: 'IMPULSE', clue: 'Sudden surge of electric or mental drive' },
  { word: 'JOURNAL', clue: 'Daily record of observations' },
  { word: 'KINETIC', clue: 'Energy possessed through motion' },
  { word: 'LANTERN', clue: 'Portable lamp with protective glass' },
  { word: 'MIRAGE', clue: 'Optical illusion caused by warm air' },
  { word: 'NEBULA', clue: 'Giant interstellar cloud of gas and dust' },
  { word: 'OPTICS', clue: 'Branch of physics studying light' },
  { word: 'PARADOX', clue: 'Seemingly contradictory logical truth' },
  { word: 'QUANTUM', clue: 'Smallest discrete unit of energy' },
  { word: 'REFLEX', clue: 'Rapid automatic response to a stimulus' },
  { word: 'SOLSTICE', clue: 'Longest or shortest day of the year' },
  { word: 'SPECTRUM', clue: 'Continuous band of wavelengths' },
  { word: 'SYNAPSE', clue: 'Junction between two nerve cells' },
  { word: 'THERMAL', clue: 'Relating to heat and temperature' },
  { word: 'VERTEX', clue: 'Corner point where edges meet' },
  { word: 'ZENITH', clue: 'Highest point directly overhead' },
  { word: 'LOGIC', clue: 'Reasoning guided by strict principles' },
  { word: 'PUZZLE', clue: 'Problem designed to test ingenuity' },
  { word: 'MEMORY', clue: 'Faculty of storing and recalling facts' },
  { word: 'RHYTHM', clue: 'Strong repeated pattern of beats' },
  { word: 'SYMBOL', clue: 'Mark or glyph representing an idea' },
];

function scrambleWord(word: string): string[] {
  const letters = word.split('');
  for (let tries = 0; tries < 10; tries++) {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    if (letters.join('') !== word) break;
  }
  return letters;
}

function pickNextEntry(excludeWord?: string): WordEntry {
  const pool = WORD_BANK.filter((w) => w.word !== excludeWord);
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function AnagramWordTwist({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<'timed' | 'relaxed'>('timed');
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [timeLeft, setTimeLeft] = useState(75);
  const [entry, setEntry] = useState<WordEntry>(() => pickNextEntry());
  const [pool, setPool] = useState<string[]>(() => scrambleWord(entry.word));
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showClue, setShowClue] = useState(false);
  const [score, setScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'none' | 'good' | 'bad'>('none');

  const loadNewWord = useCallback((prevWord?: string) => {
    const next = pickNextEntry(prevWord);
    setEntry(next);
    setPool(scrambleWord(next.word));
    setPickedIndices([]);
    setShowClue(false);
  }, []);

  const startSession = useCallback(
    (nextMode: 'timed' | 'relaxed' = mode) => {
      setMode(nextMode);
      setPhase('playing');
      setTimeLeft(75);
      setScore(0);
      setSolvedCount(0);
      setStreak(0);
      setFlash('none');
      loadNewWord();
      soundEngine.play('click');
    },
    [loadNewWord, mode]
  );

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'timed') return;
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
  }, [mode, phase]);

  useEffect(() => {
    if (phase === 'done' && score > 0) {
      onScore?.(score, 25 + Math.round(score / 35));
    }
  }, [onScore, phase, score]);

  const checkWord = useCallback(
    (nextIndices: number[]) => {
      if (nextIndices.length !== entry.word.length) return;
      const attempt = nextIndices.map((i) => pool[i]).join('');

      if (attempt === entry.word) {
        const nextStreak = streak + 1;
        const gained = entry.word.length * 25 + nextStreak * 20 - (showClue ? 25 : 0);
        const nextScore = score + Math.max(40, gained);
        setScore(nextScore);
        setSolvedCount((c) => c + 1);
        setStreak(nextStreak);
        setFlash('good');
        soundEngine.play('success');
        if (mode === 'timed') {
          setTimeLeft((t) => Math.min(75, t + 5));
        } else {
          onScore?.(nextScore, 20 + nextStreak * 4);
        }
        setTimeout(() => {
          setFlash('none');
          loadNewWord(entry.word);
        }, 420);
      } else {
        setFlash('bad');
        setStreak(0);
        soundEngine.play('error');
        setTimeout(() => {
          setFlash('none');
          setPickedIndices([]);
        }, 420);
      }
    },
    [entry.word, loadNewWord, mode, onScore, pool, score, showClue, streak]
  );

  const pickTile = useCallback(
    (tileIdx: number) => {
      if (phase !== 'playing' || pickedIndices.includes(tileIdx)) return;
      const next = [...pickedIndices, tileIdx];
      setPickedIndices(next);
      soundEngine.play('pop');
      checkWord(next);
    },
    [checkWord, phase, pickedIndices]
  );

  const removeLast = useCallback(() => {
    if (phase !== 'playing' || !pickedIndices.length) return;
    setPickedIndices((prev) => prev.slice(0, -1));
    soundEngine.play('click');
  }, [phase, pickedIndices.length]);

  const handleShuffle = () => {
    if (phase !== 'playing') return;
    setPool(scrambleWord(entry.word));
    setPickedIndices([]);
    soundEngine.play('click');
  };

  const handleRevealLetter = () => {
    if (phase !== 'playing') return;
    let prefix: number[] = [];
    for (let i = 0; i < pickedIndices.length; i++) {
      if (pool[pickedIndices[i]] === entry.word[i]) {
        prefix.push(pickedIndices[i]);
      } else {
        break;
      }
    }
    const targetChar = entry.word[prefix.length];
    if (!targetChar) return;
    const matchIdx = pool.findIndex((ch, idx) => ch === targetChar && !prefix.includes(idx));
    if (matchIdx !== -1) {
      prefix = [...prefix, matchIdx];
      setPickedIndices(prefix);
      soundEngine.play('success');
      checkWord(prefix);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      if (e.key === 'Backspace') {
        removeLast();
        return;
      }
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        const idx = pool.findIndex((letter, i) => letter === ch && !pickedIndices.includes(i));
        if (idx !== -1) pickTile(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, pickTile, pickedIndices, pool, removeLast]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          {mode === 'timed' && (
            <span>
              Time: <strong style={{ color: timeLeft <= 12 ? '#ef4444' : '#38bdf8' }}>{timeLeft}s</strong>
            </span>
          )}
          <span>
            Solved: <strong>{solvedCount}</strong>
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
            className={`g-btn ${mode === 'timed' ? 'active' : ''}`}
            onClick={() => startSession('timed')}
          >
            75s Blitz
          </button>
          <button
            type="button"
            className={`g-btn ${mode === 'relaxed' ? 'active' : ''}`}
            onClick={() => startSession('relaxed')}
          >
            Endless Relaxed
          </button>
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Unscramble the glowing letter tiles into valid English words! Each solve adds +5s in Blitz mode.
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={() => startSession(mode)}>
            ▶ Start Word Twist
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="g-banner win">
          Time&apos;s Up! You unscrambled <strong>{solvedCount}</strong> words • Final Score: <strong>{score}</strong>{' '}
          <button type="button" className="g-btn primary" style={{ marginLeft: 10 }} onClick={() => startSession(mode)}>
            ↻ Play Again
          </button>
        </div>
      )}

      {phase === 'playing' && (
        <>
          <div className="g-controls">
            <button type="button" className="g-btn" onClick={() => setShowClue(true)} disabled={showClue}>
              📖 Clue
            </button>
            <button type="button" className="g-btn" onClick={handleRevealLetter}>
              💡 Reveal Letter
            </button>
            <button type="button" className="g-btn" onClick={handleShuffle}>
              🔀 Shuffle
            </button>
            <button
              type="button"
              className="g-btn"
              onClick={() => {
                setStreak(0);
                loadNewWord(entry.word);
                soundEngine.play('click');
              }}
            >
              Skip →
            </button>
          </div>

          {showClue && <div className="g-banner">Clue: {entry.clue}</div>}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              justifyContent: 'center',
              padding: '18px 14px',
              width: '100%',
              maxWidth: '500px',
              background: '#090d16',
              border:
                flash === 'good'
                  ? '2px solid #22c55e'
                  : flash === 'bad'
                  ? '2px solid #ef4444'
                  : '1px solid #23304a',
              borderRadius: '16px',
            }}
          >
            {entry.word.split('').map((_, i) => {
              const pIdx = pickedIndices[i];
              const letter = pIdx !== undefined ? pool[pIdx] : '';
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (pIdx !== undefined) {
                      setPickedIndices((prev) => prev.filter((_, idx) => idx !== i));
                      soundEngine.play('click');
                    }
                  }}
                  style={{
                    width: '48px',
                    height: '52px',
                    borderRadius: '10px',
                    border: letter ? '2px solid #d946ef' : '2px dashed #334155',
                    background: letter ? 'rgba(217, 70, 239, 0.22)' : '#111827',
                    color: '#f8fafc',
                    fontSize: '1.35rem',
                    fontWeight: 900,
                    cursor: letter ? 'pointer' : 'default',
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', maxWidth: '500px' }}>
            {pool.map((letter, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={`${idx}-${letter}`}
                  type="button"
                  disabled={used}
                  onClick={() => pickTile(idx)}
                  style={{
                    width: '50px',
                    height: '54px',
                    borderRadius: '12px',
                    border: used ? '1px solid #1e293b' : '2px solid #38bdf8',
                    background: used ? '#0b1120' : '#141c2e',
                    color: used ? '#334155' : '#f8fafc',
                    fontSize: '1.35rem',
                    fontWeight: 800,
                    cursor: used ? 'default' : 'pointer',
                    opacity: used ? 0.35 : 1,
                  }}
                >
                  {letter}
                </button>
              );
            })}
            <button type="button" className="g-btn" style={{ height: '54px' }} onClick={removeLast}>
              ⌫
            </button>
          </div>

          <small style={{ color: '#94a3b8', textAlign: 'center' }}>
            Tap letters or type directly on your keyboard (Backspace to undo).
          </small>
        </>
      )}
    </div>
  );
}
