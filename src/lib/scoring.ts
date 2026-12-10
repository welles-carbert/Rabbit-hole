import { Answer, Tier } from "../types/content";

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

export type DepthLayerName =
  | "Topsoil"
  | "Roots"
  | "Burrow"
  | "Bedrock"
  | "The Vault"
  | "Eyes Only";

export interface DepthLayerInfo {
  name: DepthLayerName;
  minFeet: number;
  maxFeet: number | null;
}

export const DEPTH_LAYERS: DepthLayerInfo[] = [
  { name: "Topsoil", minFeet: 0, maxFeet: 99 },
  { name: "Roots", minFeet: 100, maxFeet: 199 },
  { name: "Burrow", minFeet: 200, maxFeet: 349 },
  { name: "Bedrock", minFeet: 350, maxFeet: 499 },
  { name: "The Vault", minFeet: 500, maxFeet: 649 },
  { name: "Eyes Only", minFeet: 650, maxFeet: null },
];

export function getFeetForTier(tier: Tier | "miss"): number {
  return TIER_FEET[tier] ?? 0;
}

export function getDepthLayer(totalFeet: number): DepthLayerName {
  if (totalFeet >= 650) return "Eyes Only";
  if (totalFeet >= 500) return "The Vault";
  if (totalFeet >= 350) return "Bedrock";
  if (totalFeet >= 200) return "Burrow";
  if (totalFeet >= 100) return "Roots";
  return "Topsoil";
}

/**
 * Returns up to 3 answers with "deep" or "rare" tier (not the player's own answer),
 * prioritizing "deep" first, then "rare".
 */
export function getDeepestAnswersForReveal(
  allAnswers: Answer[],
  matchedAnswer: Answer | null
): Answer[] {
  const excludedText = matchedAnswer?.text.toLowerCase();
  const deepAnswers = allAnswers.filter(
    (a) => a.tier === "deep" && a.text.toLowerCase() !== excludedText
  );
  const rareAnswers = allAnswers.filter(
    (a) => a.tier === "rare" && a.text.toLowerCase() !== excludedText
  );
  return [...deepAnswers, ...rareAnswers].slice(0, 3);
}

/**
 * Returns one common answer from the prompt to display as a hint on a miss/no-match.
 */
export function getCommonHintAnswer(allAnswers: Answer[]): Answer | null {
  return (
    allAnswers.find((a) => a.tier === "common") ?? allAnswers[0] ?? null
  );
}

/**
 * Counts how many answers exist in each tier for a prompt.
 */
export function getTierCounts(allAnswers: Answer[]): Record<Tier, number> {
  const counts: Record<Tier, number> = {
    common: 0,
    uncommon: 0,
    rare: 0,
    deep: 0,
  };
  for (const ans of allAnswers) {
    counts[ans.tier] = (counts[ans.tier] ?? 0) + 1;
  }
  return counts;
}

/**
 * Masks an answer text so only the first letter of each word (and digits) show,
 * e.g. "Operation Midnight Climax" -> "O________ M_______ C_____"
 */
export function maskAnswerText(text: string): string {
  return text
    .split(" ")
    .map((word) => {
      if (word.length <= 1) return word;
      let firstAlphaSeen = false;
      return word
        .split("")
        .map((ch) => {
          if (/[0-9]/.test(ch)) return ch;
          if (/[a-zA-ZÀ-ÿ]/.test(ch)) {
            if (!firstAlphaSeen) {
              firstAlphaSeen = true;
              return ch;
            }
            return "_";
          }
          return ch;
        })
        .join("");
    })
    .join(" ");
}

/**
 * Generates progressive dossier clues for a prompt (1 Common/Uncommon lead + 1 Deep/Rare lead)
 * using only the verified answer facts and masked initials from the approved file.
 */
export function getPromptClues(allAnswers: Answer[]): {
  tierLabel: string;
  feet: number;
  maskedName: string;
  factHint: string;
}[] {
  const commonOrUncommon =
    allAnswers.find((a) => a.tier === "uncommon") ??
    allAnswers.find((a) => a.tier === "common");
  const deepOrRare =
    allAnswers.find((a) => a.tier === "deep") ??
    allAnswers.find((a) => a.tier === "rare");

  const picks = [commonOrUncommon, deepOrRare].filter(
    (a): a is Answer => Boolean(a)
  );

  return picks.map((ans) => {
    // Redact any occurrence of the answer words inside the fact so the clue doesn't give away the exact spelling
    let scrubbedFact = ans.fact;
    const words = ans.text
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
      .filter((w) => w.length >= 4);
    for (const w of words) {
      const regex = new RegExp(w, "gi");
      scrubbedFact = scrubbedFact.replace(regex, "███");
    }

    return {
      tierLabel: TIER_LABELS[ans.tier],
      feet: TIER_FEET[ans.tier],
      maskedName: maskAnswerText(ans.text),
      factHint: scrubbedFact,
    };
  });
}
