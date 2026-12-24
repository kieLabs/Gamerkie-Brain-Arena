'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

interface PadDef {
  id: number;
  label: string;
  keyHint: string;
  color: string;
  glow: string;
  freq: number;
}

const PADS: PadDef[] = [
  { id: 0, label: 'Emerald', keyHint: '1', color: '#10b981', glow: '#34d399', freq: 261.63 },
  { id: 1, label: 'Amber', keyHint: '2', color: '#f59e0b', glow: '#fbbf24', freq: 329.63 },
  { id: 2, label: 'Cyan', keyHint: '3', color: '#06b6d4', glow: '#22d3ee', freq: 392.0 },
  { id: 3, label: 'Magenta', keyHint: '4', color: '#ec4899', glow: '#f472b6', freq: 523.25 },
];

export default function PulseSequenceEcho({ onScore }: GameComponentProps) {
  const [phase, setPhase] = useState<'idle' | 'watching' | 'input' | 'gameover'>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [strictMode, setStrictMode] = useState(true);
  const [turbo, setTurbo] = useState(false);
  const [lives, setLives] = useState(1);
  const [bestRun, setBestRun] = useState(0);
  const [statusText, setStatusText] = useState('Press Start Sequence to begin the audio-visual memory drill.');

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const playSequence = useCallback(
    (seq: number[], isTurbo: boolean) => {
      clearTimers();
      setPhase('watching');
      setStepIdx(0);
      setStatusText(`Watch & listen closely (${seq.length} steps)...`);

      const stepMs = isTurbo ? 420 : 620;
      const litMs = isTurbo ? 240 : 380;

      seq.forEach((padId, i) => {
        const tOn = setTimeout(() => {
          setActivePad(padId);
          soundEngine.play('tone', PADS[padId].freq);
        }, 420 + i * stepMs);

        const tOff = setTimeout(() => {
          setActivePad(null);
        }, 420 + i * stepMs + litMs);

        timersRef.current.push(tOn, tOff);
      });

      const tDone = setTimeout(() => {
        setActivePad(null);
        setPhase('input');
        setStatusText('Your turn! Repeat the exact pattern.');
      }, 420 + seq.length * stepMs + 80);

      timersRef.current.push(tDone);
    },
    [clearTimers]
  );

  const startNewGame = useCallback(
    (nextStrict = strictMode, nextTurbo = turbo) => {
      clearTimers();
      const first = Math.floor(Math.random() * 4);
      const nextSeq = [first];
      setStrictMode(nextStrict);
      setTurbo(nextTurbo);
      setLives(nextStrict ? 1 : 3);
      setSequence(nextSeq);
      setStepIdx(0);
      playSequence(nextSeq, nextTurbo);
    },
    [clearTimers, playSequence, strictMode, turbo]
  );

  const handlePadPress = useCallback(
    (padId: number) => {
      if (phase !== 'input') return;

      setActivePad(padId);
      soundEngine.play('tone', PADS[padId].freq);
      const tFlash = setTimeout(() => setActivePad(null), 180);
      timersRef.current.push(tFlash);

      if (sequence[stepIdx] === padId) {
        const nextStep = stepIdx + 1;
        if (nextStep === sequence.length) {
          const completedLen = sequence.length;
          if (completedLen > bestRun) setBestRun(completedLen);
          const roundScore = completedLen * (turbo ? 120 : 90);
          onScore?.(roundScore, 15 + completedLen * 4);

          setPhase('watching');
          setStatusText(`Round ${completedLen} Cleared! Adding next pulse...`);
          const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(nextSeq);

          const tNext = setTimeout(() => {
            playSequence(nextSeq, turbo);
          }, 720);
          timersRef.current.push(tNext);
        } else {
          setStepIdx(nextStep);
        }
      } else {
        soundEngine.play('error');
        const nextLives = lives - 1;
        setLives(nextLives);

        if (nextLives <= 0) {
          setPhase('gameover');
          const cleared = Math.max(0, sequence.length - 1);
          setStatusText(`Pattern broken at Step ${stepIdx + 1}! Final Streak: ${cleared} rounds.`);
          if (cleared > 0) {
            onScore?.(cleared * (turbo ? 120 : 90), 20 + cleared * 4);
          }
        } else {
          setPhase('watching');
          setStatusText(`Wrong pad! ${nextLives} ${nextLives === 1 ? 'life' : 'lives'} left — replaying sequence...`);
          const tRetry = setTimeout(() => {
            playSequence(sequence, turbo);
          }, 850);
          timersRef.current.push(tRetry);
        }
      }
    },
    [bestRun, lives, onScore, phase, playSequence, sequence, stepIdx, turbo]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'input') return;
      if (e.key === '1' || e.key.toLowerCase() === 'q') handlePadPress(0);
      if (e.key === '2' || e.key.toLowerCase() === 'w') handlePadPress(1);
      if (e.key === '3' || e.key.toLowerCase() === 'a') handlePadPress(2);
      if (e.key === '4' || e.key.toLowerCase() === 's') handlePadPress(3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePadPress, phase]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Round: <strong>{sequence.length || 0}</strong>
          </span>
          <span>
            Progress: <strong>{phase === 'input' ? `${stepIdx}/${sequence.length}` : '—'}</strong>
          </span>
          <span>
            Lives: <strong>{'♥'.repeat(Math.max(0, lives)) || '0'}</strong>
          </span>
          <span>
            Session Best: <strong>{bestRun}</strong>
          </span>
        </div>

        <div className="g-controls">
          <button
            type="button"
            className={`g-btn ${strictMode ? 'active' : ''}`}
            onClick={() => startNewGame(true, turbo)}
          >
            Classic (1 Life)
          </button>
          <button
            type="button"
            className={`g-btn ${!strictMode ? 'active' : ''}`}
            onClick={() => startNewGame(false, turbo)}
          >
            Relaxed (3 Lives)
          </button>
          <button
            type="button"
            className={`g-btn ${turbo ? 'active' : ''}`}
            onClick={() => startNewGame(strictMode, !turbo)}
          >
            {turbo ? '⚡ Turbo On' : 'Normal Speed'}
          </button>
        </div>
      </div>

      <div className={`g-banner ${phase === 'gameover' ? 'lose' : ''}`}>{statusText}</div>

      <div className="g-controls">
        <button type="button" className="g-btn primary" onClick={() => startNewGame(strictMode, turbo)}>
          {phase === 'idle' || phase === 'gameover' ? '▶ Start Sequence' : '↻ Restart'}
        </button>
        {!strictMode && phase === 'input' && (
          <button
            type="button"
            className="g-btn"
            onClick={() => playSequence(sequence, turbo)}
          >
            🔊 Replay Pattern
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '14px',
          width: '100%',
          maxWidth: '340px',
          padding: '18px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '24px',
          userSelect: 'none',
          touchAction: 'manipulation',
        }}
      >
        {PADS.map((pad) => {
          const isLit = activePad === pad.id;
          return (
            <button
              key={pad.id}
              type="button"
              onClick={() => handlePadPress(pad.id)}
              disabled={phase !== 'input'}
              aria-label={`${pad.label} pad (key ${pad.keyHint})`}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '18px',
                border: isLit ? '3px solid #ffffff' : `2px solid ${pad.color}88`,
                background: isLit
                  ? `radial-gradient(circle, ${pad.glow}, ${pad.color})`
                  : `${pad.color}28`,
                boxShadow: isLit ? `0 0 32px ${pad.glow}` : 'inset 0 2px 10px rgba(0,0,0,0.5)',
                color: isLit ? '#090d16' : '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                cursor: phase === 'input' ? 'pointer' : 'default',
                transform: isLit ? 'scale(0.97)' : 'scale(1)',
                transition: 'transform 0.08s ease, background 0.1s ease, box-shadow 0.1s ease',
              }}
            >
              <strong style={{ fontSize: '1.25rem' }}>{pad.keyHint}</strong>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.9 }}>{pad.label}</span>
            </button>
          );
        })}
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        Tap the colored synth pads in order (or press keys 1–4 / Q, W, A, S). Turn sound on for musical pitch cues!
      </small>
    </div>
  );
}
