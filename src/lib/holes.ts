import { HoleData, HoleIndexEntry } from "../types/content";

const holeCache = new Map<string, HoleData>();
let indexCache: HoleIndexEntry[] | null = null;

export async function loadHoleIndex(): Promise<HoleIndexEntry[]> {
  if (indexCache) return indexCache;
  const res = await fetch("./data/holes/index.json");
  if (!res.ok) {
    throw new Error(`Failed to load holes index (${res.status})`);
  }
  const data = (await res.json()) as HoleIndexEntry[];
  indexCache = Array.isArray(data) ? data : [];
  return indexCache;
}

export async function loadHoleData(holeId: string): Promise<HoleData> {
  const cached = holeCache.get(holeId);
  if (cached) return cached;
  const res = await fetch(`./data/holes/${encodeURIComponent(holeId)}.json`);
  if (!res.ok) {
    throw new Error(`Failed to load hole "${holeId}" (${res.status})`);
  }
  const data = (await res.json()) as HoleData;
  holeCache.set(holeId, data);
  return data;
}
