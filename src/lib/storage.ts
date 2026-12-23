'use client';

export interface BrainProfile {
  xp: number;
  streak: number;
  lastPlayedDate: string;
  gamesPlayed: number;
  bestScores: Record<string, number>;
  dailyCompleted: Record<string, string[]>;
}

const STORAGE_KEY = 'gk_brain_arena_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadProfile(): BrainProfile {
  if (typeof window === 'undefined') {
    return { xp: 0, streak: 0, lastPlayedDate: '', gamesPlayed: 0, bestScores: {}, dailyCompleted: {} };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { xp: 0, streak: 0, lastPlayedDate: '', gamesPlayed: 0, bestScores: {}, dailyCompleted: {} };
    }
    const parsed = JSON.parse(raw) as BrainProfile;
    return {
      xp: parsed.xp || 0,
      streak: parsed.streak || 0,
      lastPlayedDate: parsed.lastPlayedDate || '',
      gamesPlayed: parsed.gamesPlayed || 0,
      bestScores: parsed.bestScores || {},
      dailyCompleted: parsed.dailyCompleted || {},
    };
  } catch {
    return { xp: 0, streak: 0, lastPlayedDate: '', gamesPlayed: 0, bestScores: {}, dailyCompleted: {} };
  }
}

export function recordGameResult(slug: string, score: number, earnedXp = 25): BrainProfile {
  const profile = loadProfile();
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (profile.lastPlayedDate !== today) {
    profile.streak = profile.lastPlayedDate === yesterday ? profile.streak + 1 : 1;
    profile.lastPlayedDate = today;
  }

  profile.xp += Math.max(5, Math.round(earnedXp));
  profile.gamesPlayed += 1;

  const prevBest = profile.bestScores[slug] || 0;
  if (score > prevBest) {
    profile.bestScores[slug] = score;
  }

  const completedToday = profile.dailyCompleted[today] || [];
  if (!completedToday.includes(slug)) {
    profile.dailyCompleted[today] = [...completedToday, slug];
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent('gk-profile-updated', { detail: profile }));
  }

  return profile;
}

export function getBrainLevel(xp: number): { level: number; title: string; progress: number } {
  const level = Math.floor(xp / 250) + 1;
  const progress = Math.round(((xp % 250) / 250) * 100);
  const titles = [
    'Novice Thinker',
    'Pattern Seeker',
    'Logic Tactician',
    'Memory Architect',
    'Cognitive Strategist',
    'Neural Grandmaster',
  ];
  const title = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 3))];
  return { level, title, progress };
}

export function getDailyWorkoutSlugs(allSlugs: string[]): string[] {
  const today = getTodayKey();
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
  }
  const picked: string[] = [];
  const pool = [...allSlugs];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = (hash + i * 7) % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}
