import { describe, expect, it } from "vitest";
import { Answer } from "../types/content";
import {
  allowedFuzzyDistance,
  levenshteinDistance,
  matchAnswer,
  normalizeText,
} from "./match";
import { getDepthLayer, getFeetForTier } from "./scoring";
import { getDailyPrompts, getFileNumber } from "./seed";
import { buildShareText } from "./share";

const SAMPLE_ANSWERS: Answer[] = [
  {
    text: "MKUltra",
    aliases: ["mk ultra", "mk-ultra", "project mkultra", "mkultra program"],
    tier: "common",
    fact: "A CIA mind-control research program.",
    source: "https://en.wikipedia.org/wiki/MKUltra",
  },
  {
    text: "Operation Midnight Climax",
    aliases: ["midnight climax"],
    tier: "deep",
    fact: "An MKUltra subproject.",
    source: "https://en.wikipedia.org/wiki/Operation_Midnight_Climax",
  },
  {
    text: "Skull and Bones",
    aliases: ["skull & bones", "skull n bones"],
    tier: "uncommon",
    fact: "A Yale secret society.",
    source: "https://en.wikipedia.org/wiki/Skull_and_Bones",
  },
  {
    text: "Crédit Mobilier scandal",
    aliases: ["credit mobilier"],
    tier: "deep",
    fact: "A railroad construction company handed out its stock to members of Congress.",
    source: "https://en.wikipedia.org/wiki/Cr%C3%A9dit_Mobilier_scandal",
  },
  {
    text: "We only use 10% of our brains",
    keywords: [
      ["10", "brain"],
      ["ten", "brain"],
    ],
    tier: "common",
    fact: "Myth. Brain scans show we use virtually all of our brain.",
    source: "https://en.wikipedia.org/wiki/List_of_common_misconceptions",
  },
  {
    text: "Ford",
    aliases: ["ford pinto", "pinto"],
    tier: "rare",
    fact: "The 1970s Pinto's fuel tank could catch fire.",
    source: "https://en.wikipedia.org/wiki/Ford_Pinto",
  },
];

describe("normalizeText", () => {
  it("normalizes casing, accents, ampersands, punctuation, and leading articles", () => {
    expect(normalizeText("The Manhattan Project!")).toBe("manhattan project");
    expect(normalizeText("A   Crédit & Mobilier-Scandal")).toBe(
      "credit and mobilier scandal"
    );
    expect(normalizeText("An X-Ray")).toBe("x ray");
    expect(normalizeText("Skull & Bones")).toBe("skull and bones");
  });
});

describe("matchAnswer", () => {
  it("matches exact text (case and article insensitive)", () => {
    const res = matchAnswer("The MKUltra", SAMPLE_ANSWERS);
    expect(res.status).toBe("exact");
    if (res.status === "exact") {
      expect(res.answer.text).toBe("MKUltra");
    }
  });

  it("matches exact aliases and ampersand replacements", () => {
    const res1 = matchAnswer("mk-ultra", SAMPLE_ANSWERS);
    expect(res1.status).toBe("exact");
    if (res1.status === "exact") {
      expect(res1.answer.text).toBe("MKUltra");
    }

    const res2 = matchAnswer("Skull & Bones", SAMPLE_ANSWERS);
    expect(res2.status).toBe("exact");
    if (res2.status === "exact") {
      expect(res2.answer.text).toBe("Skull and Bones");
    }

    const res3 = matchAnswer("Crédit Mobilier", SAMPLE_ANSWERS);
    expect(res3.status).toBe("exact");
    if (res3.status === "exact") {
      expect(res3.answer.text).toBe("Crédit Mobilier scandal");
    }
  });

  it("matches keyword sets when all keywords in a set are present", () => {
    const res1 = matchAnswer("people use 10 percent of their brain", SAMPLE_ANSWERS);
    expect(res1.status).toBe("keywords");
    if (res1.status === "keywords") {
      expect(res1.answer.text).toBe("We only use 10% of our brains");
    }

    const res2 = matchAnswer("only ten percent of our brains", SAMPLE_ANSWERS);
    expect(res2.status).toBe("keywords");
    if (res2.status === "keywords") {
      expect(res2.answer.text).toBe("We only use 10% of our brains");
    }
  });

  it("returns fuzzy confirmation when within allowed Levenshtein distance", () => {
    // "mkultra" is 7 chars -> allowed distance 1
    const res1 = matchAnswer("mkultro", SAMPLE_ANSWERS);
    expect(res1.status).toBe("fuzzy");
    if (res1.status === "fuzzy") {
      expect(res1.answer.text).toBe("MKUltra");
    }

    // "operation midnight climax" is 25 chars -> allowed distance 2
    const res2 = matchAnswer("operaton midnight climx", SAMPLE_ANSWERS);
    expect(res2.status).toBe("fuzzy");
    if (res2.status === "fuzzy") {
      expect(res2.answer.text).toBe("Operation Midnight Climax");
    }
  });

  it("matches forgiving token containment and alternate prefixes", () => {
    const res1 = matchAnswer("Project Midnight Climax", SAMPLE_ANSWERS);
    expect(res1.status).toBe("exact");
    if (res1.status === "exact") {
      expect(res1.answer.text).toBe("Operation Midnight Climax");
    }

    const res2 = matchAnswer("the ford pinto fuel tank", SAMPLE_ANSWERS);
    expect(res2.status).toBe("exact");
    if (res2.status === "exact") {
      expect(res2.answer.text).toBe("Ford");
    }
  });

  it("does not allow fuzzy match for candidates 4 chars or fewer", () => {
    expect(allowedFuzzyDistance(4)).toBe(0);
    // "ford" is 4 chars; "fort" is distance 1 -> should not fuzzy match "ford"
    const res = matchAnswer("fort", SAMPLE_ANSWERS);
    expect(res.status).toBe("none");
  });

  it("rejects inputs shorter than 3 normalized characters", () => {
    expect(matchAnswer("vw", SAMPLE_ANSWERS).status).toBe("none");
    expect(matchAnswer("a b", SAMPLE_ANSWERS).status).toBe("none");
    expect(matchAnswer("the a", SAMPLE_ANSWERS).status).toBe("none");
  });

  it("returns none when input does not match anything", () => {
    expect(matchAnswer("Area 51 aliens", SAMPLE_ANSWERS).status).toBe("none");
    expect(levenshteinDistance("kitten", "sitting")).toBe(3);
  });
});

describe("scoring, seed, and share", () => {
  it("maps tiers to feet and total feet to depth layers", () => {
    expect(getFeetForTier("common")).toBe(10);
    expect(getFeetForTier("uncommon")).toBe(25);
    expect(getFeetForTier("rare")).toBe(50);
    expect(getFeetForTier("deep")).toBe(100);
    expect(getFeetForTier("miss")).toBe(0);

    expect(getDepthLayer(0)).toBe("Topsoil");
    expect(getDepthLayer(39)).toBe("Topsoil");
    expect(getDepthLayer(40)).toBe("Roots");
    expect(getDepthLayer(99)).toBe("Roots");
    expect(getDepthLayer(100)).toBe("Burrow");
    expect(getDepthLayer(179)).toBe("Burrow");
    expect(getDepthLayer(180)).toBe("Bedrock");
    expect(getDepthLayer(279)).toBe("Bedrock");
    expect(getDepthLayer(280)).toBe("The Vault");
    expect(getDepthLayer(399)).toBe("The Vault");
    expect(getDepthLayer(400)).toBe("Eyes Only");
    expect(getDepthLayer(800)).toBe("Eyes Only");
  });

  it("computes daily file number and deterministic prompt selection", () => {
    const launch = new Date(2026, 11, 9, 12, 0, 0);
    expect(getFileNumber(launch, "2026-12-09")).toBe(1);
    const dayTwo = new Date(2026, 11, 10, 0, 1, 0);
    expect(getFileNumber(dayTwo, "2026-12-09")).toBe(2);

    const mockPrompts = Array.from({ length: 8 }, (_, i) => ({
      id: `p-${i}`,
      prompt: `Prompt ${i}`,
      category: "Cat",
      answers: SAMPLE_ANSWERS,
    }));
    const runA = getDailyPrompts(mockPrompts, 1).map((p) => p.id);
    const runB = getDailyPrompts(mockPrompts, 1).map((p) => p.id);
    expect(runA).toEqual(runB);
  });

  it("builds exact share text using configured SITE_URL by default", () => {
    const text = buildShareText({
      fileNumber: 1,
      dateKey: "2026-12-09",
      totalFeet: 185,
      layer: "Bedrock",
      results: [
        { promptId: "1", promptText: "P1", playerInput: "x", matchedAnswer: null, tier: "common", feet: 10 },
        { promptId: "2", promptText: "P2", playerInput: "x", matchedAnswer: null, tier: "uncommon", feet: 25 },
        { promptId: "3", promptText: "P3", playerInput: "x", matchedAnswer: null, tier: "rare", feet: 50 },
        { promptId: "4", promptText: "P4", playerInput: "x", matchedAnswer: null, tier: "deep", feet: 100 },
        { promptId: "5", promptText: "P5", playerInput: "x", matchedAnswer: null, tier: "miss", feet: 0 },
      ],
    });
    expect(text).toBe(
      "🐇 Rabbit Hole #1\n🟫🟨🟥⬛⬜\n185 ft · Bedrock\nhttps://welles-carbert.github.io/Rabbit-hole/"
    );
  });
});
