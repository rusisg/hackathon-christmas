import { DifficultyMode } from '../constants';

export interface BestRecord {
  bestScore: number;
  bestTimeSeconds: number;
  bestKills: number;
}

export interface TopScoreEntry {
  score: number;
  kills: number;
  mode: DifficultyMode;
  elapsedSeconds: number;
  victory: boolean;
}

const BEST_STORAGE_KEY = 'nutcracker_snowstorm_best_v1';
const LEADERBOARD_STORAGE_KEY = 'nutcracker_snowstorm_leaderboard_v1';
const MAX_LEADERBOARD_ENTRIES = 5;

const EMPTY_RECORD: BestRecord = {
  bestScore: 0,
  bestTimeSeconds: 0,
  bestKills: 0,
};

export function loadBestRecord(): BestRecord {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return { ...EMPTY_RECORD };
    const parsed = JSON.parse(raw) as Partial<BestRecord>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestTimeSeconds:
        typeof parsed.bestTimeSeconds === 'number'
          ? parsed.bestTimeSeconds
          : 0,
      bestKills: typeof parsed.bestKills === 'number' ? parsed.bestKills : 0,
    };
  } catch {
    return { ...EMPTY_RECORD };
  }
}

export function loadLeaderboard(): TopScoreEntry[] {
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const cleaned: TopScoreEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Partial<TopScoreEntry>;
      cleaned.push({
        score: typeof obj.score === 'number' ? obj.score : 0,
        kills: typeof obj.kills === 'number' ? obj.kills : 0,
        mode: obj.mode === 'hardcore' ? 'hardcore' : 'normal',
        elapsedSeconds:
          typeof obj.elapsedSeconds === 'number' ? obj.elapsedSeconds : 0,
        victory: Boolean(obj.victory),
      });
    }
    return cleaned
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_LEADERBOARD_ENTRIES);
  } catch {
    return [];
  }
}

export function recordRun(
  score: number,
  elapsedSeconds: number,
  kills: number,
  mode: DifficultyMode,
  victory: boolean
): {
  isNewRecord: boolean;
  record: BestRecord;
  leaderboard: TopScoreEntry[];
  newEntryIndex: number;
} {
  const prev = loadBestRecord();
  const safeScore = Math.max(0, Math.round(score));
  const safeTime = Math.max(0, Math.floor(elapsedSeconds));
  const safeKills = Math.max(0, Math.floor(kills));

  const isNewRecord = safeScore > 0 && safeScore > prev.bestScore;
  const next: BestRecord = {
    bestScore: Math.max(prev.bestScore, safeScore),
    bestTimeSeconds: Math.max(prev.bestTimeSeconds, safeTime),
    bestKills: Math.max(prev.bestKills, safeKills),
  };

  const entry: TopScoreEntry = {
    score: safeScore,
    kills: safeKills,
    mode,
    elapsedSeconds: safeTime,
    victory,
  };

  const existing = loadLeaderboard();
  const combined = [...existing, entry].sort((a, b) => b.score - a.score);
  const trimmed = combined.slice(0, MAX_LEADERBOARD_ENTRIES);
  const newEntryIndex = trimmed.indexOf(entry);

  try {
    window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(next));
    window.localStorage.setItem(
      LEADERBOARD_STORAGE_KEY,
      JSON.stringify(trimmed)
    );
  } catch {
    // Ignore storage quota/private mode errors cleanly
  }

  return {
    isNewRecord,
    record: next,
    leaderboard: trimmed,
    newEntryIndex,
  };
}

export function formatMmSs(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
