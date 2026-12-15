import { Tier } from "../types/content";

export interface SitelinkCandidate {
  name: string;
  sitelinks: number;
}

/**
 * Assigns objective rarity tiers by Wikidata sitelink rank within a prompt:
 * - Top 20% most covered  -> common
 * - Next 30% (20%..50%)   -> uncommon
 * - Next 30% (50%..80%)   -> rare
 * - Last 20% (80%..100%)  -> deep
 */
export function assignTiersByRank<T extends SitelinkCandidate>(
  candidates: T[]
): (T & { rank: number; tier: Tier })[] {
  if (candidates.length === 0) return [];

  const sorted = [...candidates].sort((a, b) => {
    if (b.sitelinks !== a.sitelinks) return b.sitelinks - a.sitelinks;
    return a.name.localeCompare(b.name);
  });

  const total = sorted.length;
  return sorted.map((item, idx) => {
    const percentile = idx / total;
    let tier: Tier;
    if (percentile < 0.2) {
      tier = "common";
    } else if (percentile < 0.5) {
      tier = "uncommon";
    } else if (percentile < 0.8) {
      tier = "rare";
    } else {
      tier = "deep";
    }
    return { ...item, rank: idx + 1, tier };
  });
}
