import { LAUNCH_DATE, ROUND_SIZE } from "../config";
import { Prompt } from "../types/content";

/**
 * Deterministic PRNG: mulberry32
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Format a local Date as YYYY-MM-DD
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parse YYYY-MM-DD as local midnight timestamp
 */
function parseLocalMidnightToUTC(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * File number N = (whole days between LAUNCH_DATE and the player's local date) + 1.
 * A new file starts at local midnight.
 */
export function getFileNumber(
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
 * Deterministic seeded shuffle using Fisher-Yates + mulberry32(fileNumber)
 */
export function getDailyPrompts(
  bank: Prompt[],
  fileNumber: number,
  count: number = ROUND_SIZE
): Prompt[] {
  const copy = [...bank];
  const rng = mulberry32(fileNumber);

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }

  return copy.slice(0, Math.min(count, copy.length));
}

/**
 * Milliseconds remaining until next local midnight
 */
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
