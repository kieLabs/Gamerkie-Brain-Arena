'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { soundEngine } from '@/lib/audio';
import type { GameComponentProps } from '../GameLoader';

type ModeKey = 'easy' | 'standard' | 'expert';

interface ModeConfig {
  label: string;
  slots: number;
  colors: number;
  maxTurns: number;
  allowDupes: boolean;
  baseScore: number;
}

const MODES: Record<ModeKey, ModeConfig> = {
  easy: { label: 'Easy (4 Unique)', slots: 4, colors: 6, maxTurns: 10, allowDupes: false, baseScore: 350 },
  standard: { label: 'Classic (4 Dupes)', slots: 4, colors: 6, maxTurns: 10, allowDupes: true, baseScore: 600 },
  expert: { label: 'Expert (5 Slots)', slots: 5, colors: 7, maxTurns: 12, allowDupes: true, baseScore: 950 },
};

const PALETTE = [
  { id: 0, name: 'Ruby', hex: '#ef4444', code: '1' },
  { id: 1, name: 'Amber', hex: '#f59e0b', code: '2' },
  { id: 2, name: 'Emerald', hex: '#22c55e', code: '3' },
  { id: 3, name: 'Cyan', hex: '#06b6d4', code: '4' },
  { id: 4, name: 'Indigo', hex: '#6366f1', code: '5' },
  { id: 5, name: 'Magenta', hex: '#ec4899', code: '6' },
  { id: 6, name: 'Violet', hex: '#a855f7', code: '7' },
];

interface GuessRow {
  guess: number[];
  exact: number;
  partial: number;
}

function generateSecret(cfg: ModeConfig): number[] {
  const secret: number[] = [];
  if (cfg.allowDupes) {
    for (let i = 0; i < cfg.slots; i++) {
      secret.push(Math.floor(Math.random() * cfg.colors));
    }
    return secret;
  }
  const pool = Array.from({ length: cfg.colors }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, cfg.slots);
}

function evaluateGuess(secret: number[], guess: number[]): { exact: number; partial: number } {
  let exact = 0;
  const secRem: number[] = [];
  const guessRem: number[] = [];

  for (let i = 0; i < secret.length; i++) {
    if (secret[i] === guess[i]) {
      exact++;
    } else {
      secRem.push(secret[i]);
      guessRem.push(guess[i]);
    }
  }

  let partial = 0;
  for (const g of guessRem) {
    const idx = secRem.indexOf(g);
    if (idx !== -1) {
      partial++;
      secRem.splice(idx, 1);
    }
  }
  return { exact, partial };
}

export default function CipherCodeBreaker({ onScore }: GameComponentProps) {
  const [mode, setMode] = useState<ModeKey>('easy');
  const [secret, setSecret] = useState<number[]>(() => generateSecret(MODES.easy));
  const [rows, setRows] = useState<GuessRow[]>([]);
  const [draft, setDraft] = useState<(number | null)[]>(() => Array(MODES.easy.slots).fill(null));
  const [revealedHints, setRevealedHints] = useState<Record<number, number>>({});
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const cfg = MODES[mode];

  const resetGame = useCallback((nextMode: ModeKey) => {
    const nextCfg = MODES[nextMode];
    setMode(nextMode);
    setSecret(generateSecret(nextCfg));
    setRows([]);
    setDraft(Array(nextCfg.slots).fill(null));
    setRevealedHints({});
    setStatus('playing');
    soundEngine.play('click');
  }, []);

  const pickColor = useCallback(
    (colorId: number) => {
      if (status !== 'playing') return;
      const emptyIdx = draft.findIndex((v) => v === null);
      if (emptyIdx === -1) return;
      const next = [...draft];
      next[emptyIdx] = colorId;
      setDraft(next);
      soundEngine.play('pop');
    },
    [draft, status]
  );

  const removeSlot = (idx: number) => {
    if (status !== 'playing') return;
    const next = [...draft];
    next[idx] = null;
    setDraft(next);
    soundEngine.play('click');
  };

  const backspace = useCallback(() => {
    if (status !== 'playing') return;
    for (let i = draft.length - 1; i >= 0; i--) {
      if (draft[i] !== null) {
        const next = [...draft];
        next[i] = null;
        setDraft(next);
        soundEngine.play('click');
        return;
      }
    }
  }, [draft, status]);

  const submitGuess = useCallback(() => {
    if (status !== 'playing') return;
    if (draft.some((v) => v === null)) {
      soundEngine.play('error');
      return;
    }

    const numericGuess = draft as number[];
    const result = evaluateGuess(secret, numericGuess);
    const nextRows = [...rows, { guess: numericGuess, ...result }];
    setRows(nextRows);
    setDraft(Array(cfg.slots).fill(null));

    if (result.exact === cfg.slots) {
      setStatus('won');
      soundEngine.play('win');
      const remaining = cfg.maxTurns - nextRows.length;
      const hintPenalty = Object.keys(revealedHints).length * 70;
      const finalScore = Math.max(120, cfg.baseScore + remaining * 60 - hintPenalty);
      onScore?.(finalScore, Math.round(finalScore / 15));
    } else if (nextRows.length >= cfg.maxTurns) {
      setStatus('lost');
      soundEngine.play('error');
    } else {
      soundEngine.play('success');
    }
  }, [cfg, draft, onScore, revealedHints, rows, secret, status]);

  const handleHint = () => {
    if (status !== 'playing') return;
    const hiddenIndices = secret
      .map((_, i) => i)
      .filter((i) => revealedHints[i] === undefined);
    if (!hiddenIndices.length) return;
    const pick = hiddenIndices[0];
    setRevealedHints((prev) => ({ ...prev, [pick]: secret[pick] }));
    soundEngine.play('success');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      if (e.key >= '1' && e.key <= String(cfg.colors)) {
        pickColor(Number(e.key) - 1);
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === 'Enter') {
        submitGuess();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [backspace, cfg.colors, pickColor, status, submitGuess]);

  return (
    <div className="g-wrap">
      <div className="g-hud">
        <div className="g-stats">
          <span>
            Turns: <strong>{rows.length}/{cfg.maxTurns}</strong>
          </span>
          <span>
            Code Length: <strong>{cfg.slots}</strong>
          </span>
        </div>

        <div className="g-controls">
          {(Object.keys(MODES) as ModeKey[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`g-btn ${mode === m ? 'active' : ''}`}
              onClick={() => resetGame(m)}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>
      </div>

      <div className="g-controls">
        <button type="button" className="g-btn" onClick={handleHint}>
          💡 Reveal 1 Slot
        </button>
        <button type="button" className="g-btn" onClick={() => resetGame(mode)}>
          ↻ New Cipher
        </button>
      </div>

      {status === 'won' && (
        <div className="g-banner win">
          Cipher Cracked in {rows.length} Turns!
        </div>
      )}
      {status === 'lost' && (
        <div className="g-banner lose">
          Out of Turns! The secret cipher is revealed below.
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '10px 16px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '12px',
        }}
      >
        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 700 }}>SECRET:</span>
        {secret.map((colId, i) => {
          const visible = status !== 'playing' || revealedHints[i] !== undefined;
          const p = PALETTE[colId];
          return (
            <div
              key={i}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: '0.85rem',
                background: visible ? p.hex : '#1e293b',
                border: visible ? '2px solid #f8fafc' : '1px dashed #475569',
                color: '#fff',
              }}
            >
              {visible ? p.code : '?'}
            </div>
          );
        })}
      </div>

      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          background: '#090d16',
          border: '1px solid #23304a',
          borderRadius: '14px',
          padding: '12px',
        }}
      >
        {rows.length === 0 && (
          <p style={{ margin: '8px 0', textAlign: 'center', color: '#64748b', fontSize: '0.86rem' }}>
            Pick {cfg.slots} colors below and tap Submit to get Exact (🟢) &amp; Misplaced (⚪) feedback pegs.
          </p>
        )}

        {rows.map((row, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '6px 10px',
              background: '#111827',
              borderRadius: '10px',
              border: '1px solid #1e293b',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: '#64748b', width: '24px' }}>#{idx + 1}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {row.guess.map((cid, i) => (
                <span
                  key={i}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: PALETTE[cid].hex,
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    color: '#fff',
                  }}
                >
                  {PALETTE[cid].code}
                </span>
              ))}
            </div>
            <div
              title={`${row.exact} exact position, ${row.partial} right color wrong spot`}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px',
                width: '74px',
                justifyContent: 'flex-end',
              }}
            >
              {Array.from({ length: row.exact }).map((_, k) => (
                <span
                  key={`e-${k}`}
                  style={{ width: 12, height: 12, borderRadius: '50%', background: '#22c55e' }}
                />
              ))}
              {Array.from({ length: row.partial }).map((_, k) => (
                <span
                  key={`p-${k}`}
                  style={{ width: 12, height: 12, borderRadius: '50%', background: '#e2e8f0' }}
                />
              ))}
              {Array.from({ length: cfg.slots - row.exact - row.partial }).map((_, k) => (
                <span
                  key={`n-${k}`}
                  style={{ width: 12, height: 12, borderRadius: '50%', background: '#1e293b', border: '1px solid #334155' }}
                />
              ))}
            </div>
          </div>
        ))}

        {status === 'playing' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '8px 10px',
              background: 'rgba(56, 189, 248, 0.08)',
              borderRadius: '10px',
              border: '1px solid #38bdf8',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700, width: '24px' }}>
              #{rows.length + 1}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {draft.map((cid, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => removeSlot(i)}
                  aria-label={`Slot ${i + 1}`}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    border: cid !== null ? '2px solid #fff' : '2px dashed #475569',
                    background: cid !== null ? PALETTE[cid].hex : '#0f172a',
                    color: '#fff',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {cid !== null ? PALETTE[cid].code : ''}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="g-btn primary"
              onClick={submitGuess}
              disabled={draft.some((v) => v === null)}
            >
              Check
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
        {PALETTE.slice(0, cfg.colors).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => pickColor(p.id)}
            disabled={status !== 'playing'}
            aria-label={`Pick ${p.name} (${p.code})`}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: p.hex,
              border: '2px solid rgba(255,255,255,0.45)',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.95rem',
              cursor: status === 'playing' ? 'pointer' : 'default',
              boxShadow: `0 4px 12px ${p.hex}55`,
            }}
          >
            {p.code}
          </button>
        ))}
        <button type="button" className="g-btn" onClick={backspace}>
          ⌫ Undo
        </button>
      </div>

      <small style={{ color: '#94a3b8', textAlign: 'center' }}>
        🟢 Green peg = Correct color &amp; spot • ⚪ White peg = Correct color, wrong spot • Keyboard: 1–{cfg.colors}, Backspace, Enter.
      </small>
    </div>
  );
}
