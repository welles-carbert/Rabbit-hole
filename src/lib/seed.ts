import { LAUNCH_DATE } from "../config";
import { ScheduleData } from "../types/content";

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

export function getDigNumber(
  date: Date = new Date(),
  launchDateStr: string = LAUNCH_DATE
): number {
  const localKey = getLocalDateKey(date);
  const currentUTC = parseLocalMidnightToUTC(localKey);
  const launchUTC = parseLocalMidnightToUTC(launchDateStr);
  const diffDays = Math.floor((currentUTC - launchUTC) / 86400000);
  return Math.max(1, diffDays + 1);
}

export function getScheduleForDig(
  schedule: ScheduleData,
  digNumber: number
): string[] {
  if (schedule.length === 0) return [];
  const zeroBased =
    (((Math.max(1, digNumber) - 1) % schedule.length) + schedule.length) %
    schedule.length;
  return schedule[zeroBased] ?? [];
}

export function getAllScheduledPromptIds(schedule: ScheduleData): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const day of schedule) {
    for (const id of day) {
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

export function pickRandomPracticePromptId(
  allIds: string[],
  recentIds: string[]
): string | null {
  if (allIds.length === 0) return null;
  const recentSet = new Set(recentIds);
  const fresh = allIds.filter((id) => !recentSet.has(id));
  const pool = fresh.length > 0 ? fresh : allIds;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx] ?? pool[0];
}
