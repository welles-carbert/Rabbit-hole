import {
  HoleRunResult,
  LevelName,
  PendingSuggestion,
  PlayerStats,
} from "../types/content";

const STATS_KEY = "rabbithole_v2_stats";
const TODAY_RESULT_KEY = "rabbithole_v2_daily_result";
const PENDING_SUGGESTIONS_KEY = "pendingSuggestions";
const MUTE_KEY = "rabbithole_muted_v1";

const DEFAULT_STATS: PlayerStats = {
  currentStreak: 0,
  bestStreak: 0,
  holesPlayed: 0,
  deepestDigEver: 0,
  totalFeetAccumulated: 0,
  lastCompletedDateKey: null,
  lastCompletedHoleNumber: null,
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      currentStreak:
        typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
      holesPlayed:
        typeof parsed.holesPlayed === "number" ? parsed.holesPlayed : 0,
      deepestDigEver:
        typeof parsed.deepestDigEver === "number" ? parsed.deepestDigEver : 0,
      totalFeetAccumulated:
        typeof parsed.totalFeetAccumulated === "number"
          ? parsed.totalFeetAccumulated
          : 0,
      lastCompletedDateKey:
        typeof parsed.lastCompletedDateKey === "string"
          ? parsed.lastCompletedDateKey
          : null,
      lastCompletedHoleNumber:
        typeof parsed.lastCompletedHoleNumber === "number"
          ? parsed.lastCompletedHoleNumber
          : null,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function getAverageFeet(stats: PlayerStats): number {
  if (stats.holesPlayed <= 0) return 0;
  return Math.round(stats.totalFeetAccumulated / stats.holesPlayed);
}

export function savePlayerStats(stats: PlayerStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

export function isPreviousDayKey(prevKey: string, currentKey: string): boolean {
  const [py, pm, pd] = prevKey.split("-").map(Number);
  const [cy, cm, cd] = currentKey.split("-").map(Number);
  const prevUTC = Date.UTC(py, pm - 1, pd);
  const currUTC = Date.UTC(cy, cm - 1, cd);
  return currUTC - prevUTC === 86400000;
}

export function recordCompletedDailyHole(result: HoleRunResult): PlayerStats {
  const current = loadPlayerStats();

  if (current.lastCompletedDateKey === result.dateKey) {
    saveDailyResult(result);
    return current;
  }

  let nextStreak = 1;
  if (
    current.lastCompletedDateKey &&
    isPreviousDayKey(current.lastCompletedDateKey, result.dateKey)
  ) {
    nextStreak = current.currentStreak + 1;
  }

  const updated: PlayerStats = {
    currentStreak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    holesPlayed: current.holesPlayed + 1,
    deepestDigEver: Math.max(current.deepestDigEver, result.totalFeet),
    totalFeetAccumulated: current.totalFeetAccumulated + result.totalFeet,
    lastCompletedDateKey: result.dateKey,
    lastCompletedHoleNumber: result.holeNumber,
  };

  savePlayerStats(updated);
  saveDailyResult(result);
  return updated;
}

export function loadDailyResult(dateKey: string): HoleRunResult | null {
  try {
    const raw = localStorage.getItem(TODAY_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HoleRunResult;
    if (
      parsed &&
      parsed.dateKey === dateKey &&
      Array.isArray(parsed.results) &&
      typeof parsed.holeId === "string"
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDailyResult(result: HoleRunResult): void {
  try {
    localStorage.setItem(TODAY_RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }
}

export function savePendingSuggestion(
  holeId: string,
  level: LevelName,
  inputText: string,
  date: string
): void {
  const trimmed = inputText.trim();
  if (!trimmed) return;
  try {
    const existingRaw = localStorage.getItem(PENDING_SUGGESTIONS_KEY);
    const list: PendingSuggestion[] = existingRaw
      ? JSON.parse(existingRaw)
      : [];
    const safeList = Array.isArray(list) ? list : [];
    const alreadyExists = safeList.some(
      (item) =>
        item.holeId === holeId &&
        item.level === level &&
        item.inputText.toLowerCase() === trimmed.toLowerCase() &&
        item.date === date
    );
    if (!alreadyExists) {
      safeList.push({
        holeId,
        level,
        inputText: trimmed,
        date,
      });
      localStorage.setItem(PENDING_SUGGESTIONS_KEY, JSON.stringify(safeList));
    }
  } catch {
    // ignore storage errors
  }
}

export function loadMutedPreference(): boolean {
  try {
    const raw = localStorage.getItem(MUTE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export function saveMutedPreference(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, String(muted));
  } catch {
    // ignore
  }
}
