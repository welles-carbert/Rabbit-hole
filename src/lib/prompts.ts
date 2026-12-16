import { PromptFile, ScheduleData } from "../types/content";

let scheduleCache: ScheduleData | null = null;
const promptCache = new Map<string, PromptFile>();

export async function loadSchedule(): Promise<ScheduleData> {
  if (scheduleCache) return scheduleCache;
  const res = await fetch("./data/schedule.json");
  if (!res.ok) {
    throw new Error(`Failed to load schedule (${res.status})`);
  }
  const data = (await res.json()) as ScheduleData;
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("Schedule is empty.");
  }
  scheduleCache = data;
  return data;
}

export async function loadPromptById(id: string): Promise<PromptFile> {
  const cached = promptCache.get(id);
  if (cached) return cached;
  const res = await fetch(`./data/prompts/${encodeURIComponent(id)}.json`);
  if (!res.ok) {
    throw new Error(`Failed to load prompt "${id}" (${res.status})`);
  }
  const data = (await res.json()) as PromptFile;
  promptCache.set(id, data);
  return data;
}

export async function loadPromptsForDay(ids: string[]): Promise<PromptFile[]> {
  return Promise.all(ids.map((id) => loadPromptById(id)));
}
