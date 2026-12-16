import {
  DailyHistoryEntry,
  DigRunResult,
  PlayerStats,
} from "../types/content";

const STATS_KEY = "rabbithole_dig_stats_v1";
const TODAY_RESULT_KEY = "rabbithole_dig_daily_v1";
const MUTE_KEY = "rabbithole_muted_v1";

const DEFAULT_STATS: PlayerStats = {
  currentStreak: 0,
  bestStreak: 0,
  digsPlayed: 0,
  deepestDigEver: 0,
  totalFeetAccumulated: 0,
  lastCompletedDateKey: null,
  lastCompletedDigNumber: null,
  recentHistory: [],
};

export function loadPlayerStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...DEFAULT_STATS, recentHistory: [] };
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    const recentHistory: DailyHistoryEntry[] = Array.isArray(
      parsed.recentHistory
    )
      ? parsed.recentHistory.filter(
          (h): h is DailyHistoryEntry =>
            Boolean(h) &&
            typeof h.dateKey === "string" &&
            typeof h.digNumber === "number" &&
            typeof h.totalFeet === "number"
        )
      : [];

    return {
      currentStreak:
        typeof parsed.currentStreak === "number" ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
      digsPlayed:
        typeof parsed.digsPlayed === "number" ? parsed.digsPlayed : 0,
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
      lastCompletedDigNumber:
        typeof parsed.lastCompletedDigNumber === "number"
          ? parsed.lastCompletedDigNumber
          : null,
      recentHistory,
    };
  } catch {
    return { ...DEFAULT_STATS, recentHistory: [] };
  }
}

export function getAverageFeet(stats: PlayerStats): number {
  if (stats.digsPlayed <= 0) return 0;
  return Math.round(stats.totalFeetAccumulated / stats.digsPlayed);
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

export function recordCompletedDailyDig(result: DigRunResult): PlayerStats {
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

  const filteredHistory = current.recentHistory.filter(
    (h) => h.dateKey !== result.dateKey
  );
  filteredHistory.push({
    dateKey: result.dateKey,
    digNumber: result.digNumber,
    totalFeet: result.totalFeet,
  });
  filteredHistory.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const trimmedHistory = filteredHistory.slice(-30);

  const updated: PlayerStats = {
    currentStreak: nextStreak,
    bestStreak: Math.max(current.bestStreak, nextStreak),
    digsPlayed: current.digsPlayed + 1,
    deepestDigEver: Math.max(current.deepestDigEver, result.totalFeet),
    totalFeetAccumulated: current.totalFeetAccumulated + result.totalFeet,
    lastCompletedDateKey: result.dateKey,
    lastCompletedDigNumber: result.digNumber,
    recentHistory: trimmedHistory,
  };

  savePlayerStats(updated);
  saveDailyResult(result);
  return updated;
}

export interface DayBarPoint {
  dateKey: string;
  label: string;
  totalFeet: number;
  played: boolean;
}

const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getLast7DaysChart(
  stats: PlayerStats,
  todayDateKey: string
): DayBarPoint[] {
  const [y, m, d] = todayDateKey.split("-").map(Number);
  const byDate = new Map(stats.recentHistory.map((h) => [h.dateKey, h]));
  const points: DayBarPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const dt = new Date(Date.UTC(y, m - 1, d - offset));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    const key = `${yy}-${mm}-${dd}`;
    const found = byDate.get(key);
    points.push({
      dateKey: key,
      label: offset === 0 ? "Today" : WEEKDAY_SHORT[dt.getUTCDay()],
      totalFeet: found ? found.totalFeet : 0,
      played: Boolean(found),
    });
  }

  return points;
}

export function loadDailyResult(dateKey: string): DigRunResult | null {
  try {
    const raw = localStorage.getItem(TODAY_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DigRunResult;
    if (
      parsed &&
      parsed.dateKey === dateKey &&
      Array.isArray(parsed.results) &&
      typeof parsed.digNumber === "number"
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDailyResult(result: DigRunResult): void {
  try {
    localStorage.setItem(TODAY_RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore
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
