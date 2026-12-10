import {
  AnswerTelemetryEvent,
  DailyResult,
  PendingSuggestion,
  PlayerStats,
  Tier,
} from "../types/content";

const STATS_KEY = "rabbithole_stats_v1";
const TODAY_RESULT_KEY = "rabbithole_daily_result_v1";
const PENDING_SUGGESTIONS_KEY = "pendingSuggestions";
const TELEMETRY_LOG_KEY = "rabbithole_telemetry_log_v1";
const MUTE_KEY = "rabbithole_muted_v1";

const DEFAULT_STATS: PlayerStats = {
  currentStreak: 0,
  bestStreak: 0,
  gamesPlayed: 0,
  deepestDigEver: 0,
  lastCompletedDateKey: null,
  lastCompletedFileNumber: null,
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
      gamesPlayed:
        typeof parsed.gamesPlayed === "number" ? parsed.gamesPlayed : 0,
      deepestDigEver:
        typeof parsed.deepestDigEver === "number" ? parsed.deepestDigEver : 0,
      lastCompletedDateKey:
        typeof parsed.lastCompletedDateKey === "string"
          ? parsed.lastCompletedDateKey
          : null,
      lastCompletedFileNumber:
        typeof parsed.lastCompletedFileNumber === "number"
          ? parsed.lastCompletedFileNumber
          : null,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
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

export function recordCompletedRound(result: DailyResult): PlayerStats {
  const current = loadPlayerStats();

  // Avoid double-counting if the same day's round is saved again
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
    gamesPlayed: current.gamesPlayed + 1,
    deepestDigEver: Math.max(current.deepestDigEver, result.totalFeet),
    lastCompletedDateKey: result.dateKey,
    lastCompletedFileNumber: result.fileNumber,
  };

  savePlayerStats(updated);
  saveDailyResult(result);
  return updated;
}

export function loadDailyResult(dateKey: string): DailyResult | null {
  try {
    const raw = localStorage.getItem(TODAY_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailyResult;
    if (parsed && parsed.dateKey === dateKey && Array.isArray(parsed.results)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDailyResult(result: DailyResult): void {
  try {
    localStorage.setItem(TODAY_RESULT_KEY, JSON.stringify(result));
  } catch {
    // ignore
  }
}

/**
 * Unmatched inputs are saved to localStorage under `pendingSuggestions`
 * (prompt id + input text + date) for future review. No network calls.
 */
export function savePendingSuggestion(
  promptId: string,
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
        item.promptId === promptId &&
        item.inputText.toLowerCase() === trimmed.toLowerCase() &&
        item.date === date
    );
    if (!alreadyExists) {
      safeList.push({
        promptId,
        inputText: trimmed,
        date,
      });
      localStorage.setItem(PENDING_SUGGESTIONS_KEY, JSON.stringify(safeList));
    }
  } catch {
    // ignore storage errors
  }
}

export function loadPendingSuggestions(): PendingSuggestion[] {
  try {
    const raw = localStorage.getItem(PENDING_SUGGESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadMutedPreference(): boolean {
  try {
    const raw = localStorage.getItem(MUTE_KEY);
    if (raw === null) return true; // No sound by default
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

export function recordAnswerTelemetry(event: {
  promptId: string;
  promptText: string;
  category: string;
  inputText: string;
  matchedAnswerText: string | null;
  tier: Tier | "miss";
  feet: number;
}): void {
  try {
    const raw = localStorage.getItem(TELEMETRY_LOG_KEY);
    const list: AnswerTelemetryEvent[] = raw ? JSON.parse(raw) : [];
    const safeList = Array.isArray(list) ? list : [];
    safeList.push({
      ...event,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem(TELEMETRY_LOG_KEY, JSON.stringify(safeList));
  } catch {
    // ignore storage errors
  }
}

export function loadAnswerTelemetry(): AnswerTelemetryEvent[] {
  try {
    const raw = localStorage.getItem(TELEMETRY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

