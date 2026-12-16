import { SITE_URL } from "../config";
import { DigRunResult, Tier } from "../types/content";

const TIER_EMOJI: Record<Tier | "miss", string> = {
  miss: "⬜",
  common: "🟫",
  uncommon: "🟨",
  rare: "🟥",
  deep: "⬛",
  gem: "💎",
};

export function getEmojiForTier(tier: Tier | "miss"): string {
  return TIER_EMOJI[tier] ?? "⬜";
}

export function buildShareText(
  result: DigRunResult,
  siteUrl: string = SITE_URL
): string {
  const emojiRow = result.results
    .map((r) => getEmojiForTier(r.tier))
    .join("");
  return [
    `🐇 Rabbit Hole #${result.digNumber}`,
    emojiRow,
    `${result.totalFeet} ft · ${result.finalLayer}`,
    siteUrl,
  ].join("\n");
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
