import { DepthLayer, PromptAnswer, Tier } from "../types/content";

export const TIER_FEET: Record<Tier | "miss", number> = {
  common: 10,
  uncommon: 25,
  rare: 50,
  deep: 85,
  gem: 100,
  miss: 0,
};

export const TIER_LABELS: Record<Tier | "miss", string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  deep: "Deep",
  gem: "Gem",
  miss: "Miss",
};

export interface DepthLayerInfo {
  name: DepthLayer;
  minFeet: number;
  maxFeet: number | null;
}

export const DEPTH_LAYERS: DepthLayerInfo[] = [
  { name: "Topsoil", minFeet: 0, maxFeet: 59 },
  { name: "Roots", minFeet: 60, maxFeet: 139 },
  { name: "Burrow", minFeet: 140, maxFeet: 249 },
  { name: "Bedrock", minFeet: 250, maxFeet: 379 },
  { name: "The Vault", minFeet: 380, maxFeet: 519 },
  { name: "The Core", minFeet: 520, maxFeet: null },
];

export const MAX_DAILY_FEET = 700;

export function getFeetForTier(tier: Tier | "miss"): number {
  return TIER_FEET[tier] ?? 0;
}

export function getDepthLayer(totalFeet: number): DepthLayer {
  if (totalFeet >= 520) return "The Core";
  if (totalFeet >= 380) return "The Vault";
  if (totalFeet >= 250) return "Bedrock";
  if (totalFeet >= 140) return "Burrow";
  if (totalFeet >= 60) return "Roots";
  return "Topsoil";
}

export function getDeepestAnswer(answers: PromptAnswer[]): PromptAnswer | null {
  if (answers.length === 0) return null;
  const gem = answers.find((a) => a.tier === "gem");
  if (gem) return gem;
  return answers[answers.length - 1];
}

export function getMostCommonAnswers(
  answers: PromptAnswer[],
  count: number = 3
): PromptAnswer[] {
  return answers.slice(0, count);
}
