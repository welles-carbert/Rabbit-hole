import { describe, expect, it } from "vitest";
import { matchAnswer, normalizeText } from "./match";
import { assignTiersByRank } from "./rarity";
import {
  getDeepestAnswer,
  getDepthLayer,
  getFeetForTier,
  getMostCommonAnswers,
  maskMostCommonClue,
} from "./scoring";
import { getHoleForNumber, getHoleNumber, getPastHoles } from "./seed";
import { buildShareText } from "./share";
import { getAverageFeet } from "./storage";
import { HoleAnswer, HoleIndexEntry, HoleRunResult } from "../types/content";

const SAMPLE_ANSWERS: HoleAnswer[] = [
  {
    name: "Jupiter",
    aliases: ["fifth planet"],
    desc: "fifth planet from the Sun",
    url: "https://en.wikipedia.org/wiki/Jupiter",
    rank: 1,
    tier: "common",
  },
  {
    name: "Mars",
    aliases: ["The Red Planet"],
    desc: "fourth planet from the Sun",
    url: "https://en.wikipedia.org/wiki/Mars",
    rank: 2,
    tier: "uncommon",
  },
  {
    name: "Io",
    aliases: ["Jupiter I"],
    desc: "innermost Galilean moon of Jupiter",
    url: "https://en.wikipedia.org/wiki/Io_(moon)",
    rank: 3,
    tier: "rare",
  },
  {
    name: "Joséphine Baker",
    aliases: ["Josephine"],
    desc: "American-born French entertainer",
    url: "https://en.wikipedia.org/wiki/Josephine_Baker",
    rank: 4,
    tier: "rare",
  },
  {
    name: "Enceladus",
    aliases: ["Saturn II"],
    desc: "sixth-largest moon of Saturn",
    url: "https://en.wikipedia.org/wiki/Enceladus",
    rank: 5,
    tier: "deep",
  },
];

describe("normalizeText", () => {
  it("lowercases, strips accents and punctuation, and drops leading articles", () => {
    expect(normalizeText("  The Red Planet! ")).toBe("red planet");
    expect(normalizeText("Joséphine Baker")).toBe("josephine baker");
    expect(normalizeText("An Astronaut")).toBe("astronaut");
    expect(normalizeText("A Moon")).toBe("moon");
  });
});

describe("matchAnswer (v2)", () => {
  it("matches exact answer names regardless of case or accents", () => {
    const res = matchAnswer("josephine baker", SAMPLE_ANSWERS);
    expect(res.status).toBe("exact");
    if (res.status === "exact") {
      expect(res.answer.name).toBe("Joséphine Baker");
    }
  });

  it("matches short 2-character exact answers like Io", () => {
    const res = matchAnswer("io", SAMPLE_ANSWERS);
    expect(res.status).toBe("exact");
    if (res.status === "exact") {
      expect(res.answer.name).toBe("Io");
    }
  });

  it("matches aliases after dropping leading articles", () => {
    const res = matchAnswer("red planet", SAMPLE_ANSWERS);
    expect(res.status).toBe("exact");
    if (res.status === "exact") {
      expect(res.answer.name).toBe("Mars");
    }
  });

  it("returns fuzzy match for close spelling typos", () => {
    const res = matchAnswer("Enceladis", SAMPLE_ANSWERS);
    expect(res.status).toBe("fuzzy");
    if (res.status === "fuzzy") {
      expect(res.answer.name).toBe("Enceladus");
    }
  });

  it("returns none for empty, 1-char, or unrelated input", () => {
    expect(matchAnswer("", SAMPLE_ANSWERS).status).toBe("none");
    expect(matchAnswer("x", SAMPLE_ANSWERS).status).toBe("none");
    expect(matchAnswer("platypus", SAMPLE_ANSWERS).status).toBe("none");
  });
});

describe("scoring and clues (v2)", () => {
  it("scores tiers with 10 / 25 / 50 / 100 / 0 ft", () => {
    expect(getFeetForTier("common")).toBe(10);
    expect(getFeetForTier("uncommon")).toBe(25);
    expect(getFeetForTier("rare")).toBe(50);
    expect(getFeetForTier("deep")).toBe(100);
    expect(getFeetForTier("miss")).toBe(0);
  });

  it("maps total feet to the 5 depth levels", () => {
    expect(getDepthLayer(0)).toBe("Topsoil");
    expect(getDepthLayer(49)).toBe("Topsoil");
    expect(getDepthLayer(50)).toBe("Roots");
    expect(getDepthLayer(125)).toBe("Burrow");
    expect(getDepthLayer(225)).toBe("Bedrock");
    expect(getDepthLayer(350)).toBe("The Vault");
    expect(getDepthLayer(500)).toBe("The Vault");
  });

  it("masks the most common answer for the 2nd-miss clue", () => {
    expect(maskMostCommonClue("Jupiter")).toBe("J _ _ _ _ _ _");
    expect(maskMostCommonClue("Mars")).toBe("M _ _ _");
    expect(maskMostCommonClue("New York")).toBe("N _ _  Y _ _ _");
  });

  it("returns deepest answer and top common answers", () => {
    expect(getDeepestAnswer(SAMPLE_ANSWERS)?.name).toBe("Enceladus");
    expect(getMostCommonAnswers(SAMPLE_ANSWERS, 3).map((a) => a.name)).toEqual([
      "Jupiter",
      "Mars",
      "Io",
    ]);
  });
});

describe("assignTiersByRank (20/30/30/20)", () => {
  it("sorts by sitelinks desc and assigns 20% common, 30% uncommon, 30% rare, 20% deep", () => {
    const raw = Array.from({ length: 10 }, (_, idx) => ({
      name: `Item ${idx + 1}`,
      aliases: [],
      desc: "desc",
      url: `https://en.wikipedia.org/wiki/Item_${idx + 1}`,
      sitelinks: (idx + 1) * 10,
    }));

    const ranked = assignTiersByRank(raw);
    expect(ranked[0].name).toBe("Item 10");
    expect(ranked[0].rank).toBe(1);
    expect(ranked[9].rank).toBe(10);
    expect(ranked.map((r) => r.tier)).toEqual([
      "common",
      "common",
      "uncommon",
      "uncommon",
      "uncommon",
      "rare",
      "rare",
      "rare",
      "deep",
      "deep",
    ]);
  });
});

describe("daily hole sequencing and looping", () => {
  const index: HoleIndexEntry[] = [
    { n: 1, id: "space", theme: "Space" },
    { n: 2, id: "animals", theme: "Animals" },
    { n: 3, id: "cinema", theme: "Cinema" },
  ];

  it("computes Hole #N from LAUNCH_DATE (2026-12-09)", () => {
    expect(getHoleNumber(new Date(2026, 11, 9))).toBe(1);
    expect(getHoleNumber(new Date(2026, 11, 14))).toBe(6);
  });

  it("loops sequentially after the last hole in index.json", () => {
    expect(getHoleForNumber(index, 1)?.id).toBe("space");
    expect(getHoleForNumber(index, 3)?.id).toBe("cinema");
    expect(getHoleForNumber(index, 4)?.id).toBe("space");
    expect(getHoleForNumber(index, 5)?.id).toBe("animals");
  });

  it("returns earlier holes in reverse chronological order", () => {
    expect(getPastHoles(index, 1)).toEqual([]);
    expect(getPastHoles(index, 3).map((h) => h.holeNumber)).toEqual([2, 1]);
  });
});

describe("share format and stats helpers", () => {
  it("formats the exact v2 share card", () => {
    const run: HoleRunResult = {
      holeNumber: 6,
      holeId: "space",
      theme: "Space",
      dateKey: "2026-12-14",
      totalFeet: 185,
      finalLevel: "Burrow",
      results: [
        { level: "Topsoil", prompt: "P1", playerInput: "a", matchedAnswer: SAMPLE_ANSWERS[0], tier: "common", feet: 10, totalAnswers: 5 },
        { level: "Roots", prompt: "P2", playerInput: "b", matchedAnswer: SAMPLE_ANSWERS[1], tier: "uncommon", feet: 25, totalAnswers: 5 },
        { level: "Burrow", prompt: "P3", playerInput: "c", matchedAnswer: SAMPLE_ANSWERS[2], tier: "rare", feet: 50, totalAnswers: 5 },
        { level: "Bedrock", prompt: "P4", playerInput: "d", matchedAnswer: SAMPLE_ANSWERS[4], tier: "deep", feet: 100, totalAnswers: 5 },
        { level: "The Vault", prompt: "P5", playerInput: "", matchedAnswer: null, tier: "miss", feet: 0, totalAnswers: 5, outOfTries: true },
      ],
    };

    const text = buildShareText(run);
    const lines = text.split("\n");
    expect(lines[0]).toBe("🐇 Rabbit Hole #6 · Space");
    expect(lines[1]).toBe("🟫🟨🟥⬛⬜");
    expect(lines[2]).toBe("185 ft");
    expect(lines[3]).toContain("http");
  });

  it("computes average feet cleanly", () => {
    expect(
      getAverageFeet({
        currentStreak: 2,
        bestStreak: 2,
        holesPlayed: 4,
        deepestDigEver: 300,
        totalFeetAccumulated: 740,
        lastCompletedDateKey: "2026-12-14",
        lastCompletedHoleNumber: 6,
      })
    ).toBe(185);
    expect(
      getAverageFeet({
        currentStreak: 0,
        bestStreak: 0,
        holesPlayed: 0,
        deepestDigEver: 0,
        totalFeetAccumulated: 0,
        lastCompletedDateKey: null,
        lastCompletedHoleNumber: null,
      })
    ).toBe(0);
  });
});
