export interface BestRecord {
  bestScore: number;
  bestTimeSeconds: number;
  bestKills: number;
}

const STORAGE_KEY = 'nutcracker_snowstorm_best_v1';

const EMPTY_RECORD: BestRecord = {
  bestScore: 0,
  bestTimeSeconds: 0,
  bestKills: 0,
};

export function loadBestRecord(): BestRecord {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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

export function recordRun(
  score: number,
  elapsedSeconds: number,
  kills: number
): { isNewRecord: boolean; record: BestRecord } {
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

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota/private mode errors cleanly
  }

  return { isNewRecord, record: next };
}

export function formatMmSs(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
