'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

const LETTERS = ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'];
const TOTAL_SCORED_TRIALS = 18;

interface Trial {
  pos: number;
  letter: string;
}

interface SessionStats {
  posHits: number;
  posMiss: number;
  posFalse: number;
  letHits: number;
  letMiss: number;
  letFalse: number;
}

function generateTrials(nBack: number, scoredCount: number): Trial[] {
  const total = nBack + scoredCount;
  const list: Trial[] = [];
  for (let i = 0; i < total; i++) {
    let pos = Math.floor(Math.random() * 9);
    let letter = LETTERS[Math.floor(Math.random() * LETTERS.length)];

    if (i >= nBack) {
      if (Math.random() < 0.33) pos = list[i - nBack].pos;
      if (Math.random() < 0.33) letter = list[i - nBack].letter;
    }
    list.push({ pos, letter });
  }
  return list;
}

function speakLetter(letter: string) {
  if (typeof window === 'undefined' || soundEngine.isMuted()) return;
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(letter);
      utt.rate = 1.15;
      utt.volume = 0.75;
      window.speechSynthesis.speak(utt);
      return;
    }
  } catch {
    // Fallback
  }
  soundEngine.play('tone', 340 + LETTERS.indexOf(letter) * 35);
}

export default function DualEchoMemory({ onScore }: GameComponentProps) {
  const [nBack, setNBack] = useState<1 | 2 | 3>(2);
  const [phase, setPhase] = useState<'idle' | 'running' | 'summary'>('idle');
  const [trials, setTrials] = useState<Trial[]>([]);
  const [trialIdx, setTrialIdx] = useState(-1);
  const [stimulusOn, setStimulusOn] = useState(false);
  const [posPressed, setPosPressed] = useState<'none' | 'hit' | 'false'>('none');
  const [letPressed, setLetPressed] = useState<'none' | 'hit' | 'false'>('none');
  const [stats, setStats] = useState<SessionStats>({
    posHits: 0,
    posMiss: 0,
    posFalse: 0,
    letHits: 0,
    letMiss: 0,
    letFalse: 0,
  });

  const statsRef = useRef<SessionStats>(stats);
  const posPressedRef = useRef<'none' | 'hit' | 'false'>('none');
  const letPressedRef = useRef<'none' | 'hit' | 'false'>('none');
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearTimers]);

  const finishSession = useCallback(
    (finalStats: SessionStats, activeN: number) => {
      setPhase('summary');
      setStimulusOn(false);
      soundEngine.play('win');

      const totalTargets =
        finalStats.posHits + finalStats.posMiss + finalStats.letHits + finalStats.letMiss;
      const totalHits = finalStats.posHits + finalStats.letHits;
      const totalFalse = finalStats.posFalse + finalStats.letFalse;
      const accuracy =
        totalTargets + totalFalse > 0
          ? Math.max(0, Math.round((totalHits / (totalTargets + totalFalse)) * 100))
          : 100;
      const finalScore = Math.max(80, accuracy * (activeN * 4 + 2));
      onScore?.(finalScore, 25 + Math.round(accuracy / 4) * activeN);
    },
    [onScore]
  );

  const runTrialAt = useCallback(
    (index: number, list: Trial[], activeN: number) => {
      if (index > activeN) {
        const prevIdx = index - 1;
        const wasPosMatch = list[prevIdx].pos === list[prevIdx - activeN].pos;
        const wasLetMatch = list[prevIdx].letter === list[prevIdx - activeN].letter;

        if (wasPosMatch && posPressedRef.current === 'none') {
          statsRef.current = { ...statsRef.current, posMiss: statsRef.current.posMiss + 1 };
        }
        if (wasLetMatch && letPressedRef.current === 'none') {
          statsRef.current = { ...statsRef.current, letMiss: statsRef.current.letMiss + 1 };
        }
        setStats({ ...statsRef.current });
      }

      if (index >= list.length) {
        finishSession(statsRef.current, activeN);
        return;
      }

      posPressedRef.current = 'none';
      letPressedRef.current = 'none';
      setPosPressed('none');
      setLetPressed('none');
      setTrialIdx(index);
      setStimulusOn(true);
      speakLetter(list[index].letter);

      const tHide = setTimeout(() => {
        setStimulusOn(false);
      }, 950);

      const tNext = setTimeout(() => {
        runTrialAt(index + 1, list, activeN);
      }, 2400);

      timersRef.current.push(tHide, tNext);
    },
    [finishSession]
  );

  const startSession = (nextN: 1 | 2 | 3 = nBack) => {
    clearTimers();
    const list = generateTrials(nextN, TOTAL_SCORED_TRIALS);
    const freshStats: SessionStats = {
      posHits: 0,
      posMiss: 0,
      posFalse: 0,
      letHits: 0,
      letMiss: 0,
      letFalse: 0,
    };
    statsRef.current = freshStats;
    setStats(freshStats);
    setNBack(nextN);
    setTrials(list);
    setPhase('running');
    soundEngine.play('click');

    const tStart = setTimeout(() => {
      runTrialAt(0, list, nextN);
    }, 450);
    timersRef.current.push(tStart);
  };

  const handlePositionMatch = useCallback(() => {
    if (phase !== 'running' || trialIdx < nBack || posPressedRef.current !== 'none') return;
    const isMatch = trials[trialIdx].pos === trials[trialIdx - nBack].pos;
    if (isMatch) {
      posPressedRef.current = 'hit';
      setPosPressed('hit');
      statsRef.current = { ...statsRef.current, posHits: statsRef.current.posHits + 1 };
      soundEngine.play('success');
    } else {
      posPressedRef.current = 'false';
      setPosPressed('false');
      statsRef.current = { ...statsRef.current, posFalse: statsRef.current.posFalse + 1 };
      soundEngine.play('error');
    }
    setStats({ ...statsRef.current });
  }, [nBack, phase, trialIdx, trials]);

  const handleLetterMatch = useCallback(() => {
    if (phase !== 'running' || trialIdx < nBack || letPressedRef.current !== 'none') return;
    const isMatch = trials[trialIdx].letter === trials[trialIdx - nBack].letter;
    if (isMatch) {
      letPressedRef.current = 'hit';
      setLetPressed('hit');
      statsRef.current = { ...statsRef.current, letHits: statsRef.current.letHits + 1 };
      soundEngine.play('success');
    } else {
      letPressedRef.current = 'false';
      setLetPressed('false');
      statsRef.current = { ...statsRef.current, letFalse: statsRef.current.letFalse + 1 };
      soundEngine.play('error');
    }
    setStats({ ...statsRef.current });
  }, [nBack, phase, trialIdx, trials]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'running') return;
      const k = e.key.toLowerCase();
      if (k === 'a') handlePositionMatch();
      if (k === 'l') handleLetterMatch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleLetterMatch, handlePositionMatch, phase]);

  const activeTrial = trialIdx >= 0 && trialIdx < trials.length ? trials[trialIdx] : null;
  const totalTargets = stats.posHits + stats.posMiss + stats.letHits + stats.letMiss;
  const totalHits = stats.posHits + stats.letHits;
  const totalFalse = stats.posFalse + stats.letFalse;
  const accuracyPct =
    totalTargets + totalFalse > 0
      ? Math.max(0, Math.round((totalHits / (totalTargets + totalFalse)) * 100))
      : 100;

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Mode: <strong>{nBack}-Back</strong>
          </span>
          <span>
            Trial: <strong>{phase === 'running' ? `${trialIdx + 1}/${trials.length}` : '—'}</strong>
          </span>
          <span>
            Hits: <strong>{totalHits}</strong>
          </span>
        </div>

        <div className="g-controls">
          {([1, 2, 3] as const).map((n) => (
            <button
              key={n}
              type="button"
              className={`g-btn ${nBack === n ? 'active' : ''}`}
              onClick={() => startSession(n)}
            >
              {n}-Back
            </button>
          ))}
        </div>
      </div>

      {phase === 'idle' && (
        <div className="g-banner">
          Press <strong>Position Match (A)</strong> if the glowing square matches {nBack} turns ago, and{' '}
          <strong>Letter Match (L)</strong> if the letter matches {nBack} turns ago!
          <button type="button" className="g-btn primary" style={{ marginLeft: 12 }} onClick={() => startSession(nBack)}>
            ▶ Start {nBack}-Back Drill
          </button>
        </div>
      )}

      {phase === 'running' && (
        <div className="g-banner">
          {trialIdx < nBack
            ? `Warm-up step ${trialIdx + 1}/${nBack}: memorize position & letter...`
            : `Compare against ${nBack} step${nBack > 1 ? 's' : ''} back! Press Position (A), Letter (L), or Both.`}
        </div>
      )}

      {phase === 'summary' && (
        <div className="g-banner win">
          {nBack}-Back Session Finished • Accuracy: <strong>{accuracyPct}%</strong> (Pos Hits: {stats.posHits},
          Letter Hits: {stats.letHits}, False Alarms: {totalFalse}){' '}
          <button
            type="button"
            className="g-btn primary"
            style={{ marginLeft: 10 }}
            onClick={() => startSession(nBack)}
          >
            Run Again
          </button>
        </div>
      )}

      <div
        style={{
          minHeight: '46px',
          minWidth: '140px',
          padding: '6px 18px',
          borderRadius: '999px',
          background: '#111827',
          border: '1px solid #334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
        }}
      >
        <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>LETTER CUE:</span>
        <strong style={{ fontSize: '1.35rem', color: stimulusOn ? '#a5b4fc' : '#334155' }}>
          {stimulusOn && activeTrial ? activeTrial.letter : '•'}
        </strong>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '10px',
          width: '100%',
          maxWidth: '280px',
          padding: '14px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '16px',
          userSelect: 'none',
        }}
      >
        {Array.from({ length: 9 }, (_, idx) => {
          const isLit = stimulusOn && activeTrial?.pos === idx;
          return (
            <div
              key={idx}
              style={{
                aspectRatio: '1 / 1',
                borderRadius: '12px',
                border: isLit ? '2px solid #a5b4fc' : '1px solid #23304a',
                background: isLit
                  ? 'linear-gradient(135deg, #6366f1, #38bdf8)'
                  : idx === 4
                  ? '#111827'
                  : '#141c2e',
                boxShadow: isLit ? '0 0 22px rgba(99, 102, 241, 0.65)' : 'none',
                display: 'grid',
                placeItems: 'center',
                color: '#334155',
                fontWeight: 700,
                transition: 'background 0.12s ease, box-shadow 0.12s ease',
              }}
            >
              {idx === 4 && !isLit ? '+' : ''}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '380px' }}>
        <button
          type="button"
          onClick={handlePositionMatch}
          disabled={phase !== 'running' || trialIdx < nBack}
          style={{
            flex: 1,
            padding: '13px 10px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.94rem',
            cursor: phase === 'running' && trialIdx >= nBack ? 'pointer' : 'default',
            border:
              posPressed === 'hit'
                ? '2px solid #22c55e'
                : posPressed === 'false'
                ? '2px solid #ef4444'
                : '1px solid #38bdf8',
            background:
              posPressed === 'hit'
                ? 'rgba(34, 197, 94, 0.25)'
                : posPressed === 'false'
                ? 'rgba(239, 68, 68, 0.25)'
                : 'rgba(56, 189, 248, 0.12)',
            color: '#f8fafc',
          }}
        >
          ⬜ Position Match (A)
        </button>

        <button
          type="button"
          onClick={handleLetterMatch}
          disabled={phase !== 'running' || trialIdx < nBack}
          style={{
            flex: 1,
            padding: '13px 10px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.94rem',
            cursor: phase === 'running' && trialIdx >= nBack ? 'pointer' : 'default',
            border:
              letPressed === 'hit'
                ? '2px solid #22c55e'
                : letPressed === 'false'
                ? '2px solid #ef4444'
                : '1px solid #a855f7',
            background:
              letPressed === 'hit'
                ? 'rgba(34, 197, 94, 0.25)'
                : letPressed === 'false'
                ? 'rgba(239, 68, 68, 0.25)'
                : 'rgba(168, 85, 247, 0.14)',
            color: '#f8fafc',
          }}
        >
          🔤 Letter Match (L)
        </button>
      </div>
    </div>
  );
}
