import { SITE_URL } from "../config";
import { DailyResult, Tier } from "../types/content";

const TIER_EMOJI: Record<Tier | "miss", string> = {
  miss: "⬜",
  common: "🟫",
  uncommon: "🟨",
  rare: "🟥",
  deep: "⬛",
};

export function getEmojiForTier(tier: Tier | "miss"): string {
  return TIER_EMOJI[tier] ?? "⬜";
}

export function buildShareText(
  result: DailyResult,
  siteUrl: string = SITE_URL
): string {
  const emojiRow = result.results
    .map((r) => getEmojiForTier(r.tier))
    .join("");
  return [
    `🐇 Rabbit Hole #${result.fileNumber}`,
    emojiRow,
    `${result.totalFeet} ft · ${result.layer}`,
    siteUrl,
  ].join("\n");
}
