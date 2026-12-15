import { LAUNCH_DATE } from "../config";
import { HoleIndexEntry } from "../types/content";

/**
 * Format a local Date as YYYY-MM-DD
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalMidnightToUTC(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * Hole number N = (whole days between LAUNCH_DATE and the player's local date) + 1.
 * A new hole starts at local midnight.
 */
export function getHoleNumber(
  date: Date = new Date(),
  launchDateStr: string = LAUNCH_DATE
): number {
  const localKey = getLocalDateKey(date);
  const currentUTC = parseLocalMidnightToUTC(localKey);
  const launchUTC = parseLocalMidnightToUTC(launchDateStr);
  const diffDays = Math.floor((currentUTC - launchUTC) / 86400000);
  return Math.max(1, diffDays + 1);
}

/**
 * Holes play in order from data/holes/index.json; after the last one, loop from hole 1.
 */
export function getHoleForNumber(
  index: HoleIndexEntry[],
  holeNumber: number
): HoleIndexEntry | null {
  if (index.length === 0) return null;
  const zeroBased = ((Math.max(1, holeNumber) - 1) % index.length + index.length) % index.length;
  return index[zeroBased];
}

/**
 * Returns earlier holes (n < todayHoleNumber) in reverse chronological order
 * so players can dig past holes as practice after finishing today's hole.
 */
export function getPastHoles(
  index: HoleIndexEntry[],
  todayHoleNumber: number
): { holeNumber: number; entry: HoleIndexEntry }[] {
  if (index.length === 0 || todayHoleNumber <= 1) return [];
  const count = Math.min(todayHoleNumber - 1, index.length);
  const list: { holeNumber: number; entry: HoleIndexEntry }[] = [];
  for (let offset = 1; offset <= count; offset++) {
    const holeNumber = todayHoleNumber - offset;
    const entry = getHoleForNumber(index, holeNumber);
    if (entry) {
      list.push({ holeNumber, entry });
    }
  }
  return list;
}

export function getMsUntilNextLocalMidnight(now: Date = new Date()): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextMidnight.getTime() - now.getTime());
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
