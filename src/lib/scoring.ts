import { HoleAnswer, LevelName, Tier } from "../types/content";

export const TIER_FEET: Record<Tier | "miss", number> = {
  common: 10,
  uncommon: 25,
  rare: 50,
  deep: 100,
  miss: 0,
};

export const TIER_LABELS: Record<Tier | "miss", string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  deep: "Deep",
  miss: "Miss",
};

export const LEVEL_NAMES: LevelName[] = [
  "Topsoil",
  "Roots",
  "Burrow",
  "Bedrock",
  "The Vault",
];

export interface DepthLayerInfo {
  name: LevelName;
  minFeet: number;
  maxFeet: number | null;
}

export const DEPTH_LAYERS: DepthLayerInfo[] = [
  { name: "Topsoil", minFeet: 0, maxFeet: 49 },
  { name: "Roots", minFeet: 50, maxFeet: 124 },
  { name: "Burrow", minFeet: 125, maxFeet: 224 },
  { name: "Bedrock", minFeet: 225, maxFeet: 349 },
  { name: "The Vault", minFeet: 350, maxFeet: null },
];

export function getFeetForTier(tier: Tier | "miss"): number {
  return TIER_FEET[tier] ?? 0;
}

export function getDepthLayer(totalFeet: number): LevelName {
  if (totalFeet >= 350) return "The Vault";
  if (totalFeet >= 225) return "Bedrock";
  if (totalFeet >= 125) return "Burrow";
  if (totalFeet >= 50) return "Roots";
  return "Topsoil";
}

/**
 * Masks the most common answer for the post-2nd-miss clue line:
 * e.g. "Jupiter" -> "J _ _ _ _ _ _"
 *      "United States" -> "U _ _ _ _ _  S _ _ _ _ _"
 */
export function maskMostCommonClue(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => {
      let firstAlphaSeen = false;
      const chars: string[] = [];
      for (const ch of word) {
        if (/[0-9]/.test(ch)) {
          chars.push(ch);
        } else if (/[a-zA-ZÀ-ÿ]/.test(ch)) {
          if (!firstAlphaSeen) {
            firstAlphaSeen = true;
            chars.push(ch);
          } else {
            chars.push("_");
          }
        } else {
          chars.push(ch);
        }
      }
      return chars.join(" ");
    })
    .join("  ");
}

/**
 * Returns the deepest (highest rank number / rarest) answer in a level's sorted list.
 */
export function getDeepestAnswer(answers: HoleAnswer[]): HoleAnswer | null {
  if (answers.length === 0) return null;
  return answers[answers.length - 1];
}

/**
 * Returns the top N (default 3) most common answers in a level's sorted list.
 */
export function getMostCommonAnswers(
  answers: HoleAnswer[],
  count: number = 3
): HoleAnswer[] {
  return answers.slice(0, count);
}
