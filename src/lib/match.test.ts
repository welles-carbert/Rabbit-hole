import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchAnswer, normalizeText } from "./match";
import {
  getDeepestAnswer,
  getDepthLayer,
  getFeetForTier,
  getMostCommonAnswers,
} from "./scoring";
import {
  getAllScheduledPromptIds,
  getDigNumber,
  getScheduleForDig,
  pickRandomPracticePromptId,
} from "./seed";
import { buildShareText, getEmojiForTier } from "./share";
import { getLast7DaysChart } from "./storage";
import { DigRunResult, PlayerStats, PromptAnswer } from "../types/content";

const SAMPLE_ANSWERS: PromptAnswer[] = [
  {
    name: "Bigfoot",
    aliases: ["Sasquatch"],
    desc: "Apelike cryptid of North American folklore",
    url: "https://en.wikipedia.org/wiki/Bigfoot",
    rank: 1,
    tier: "common",
  },
  {
    name: "Loch Ness Monster",
    aliases: ["Nessie"],
    desc: "Folklore creature said to inhabit Loch Ness",
    url: "https://en.wikipedia.org/wiki/Loch_Ness_Monster",
    rank: 2,
    tier: "uncommon",
  },
  {
    name: "Mothman",
    aliases: [],
    desc: "Humanoid creature reported in Point Pleasant",
    url: "https://en.wikipedia.org/wiki/Mothman",
    rank: 3,
    tier: "rare",
  },
  {
    name: "Mokele-mbembe",
    aliases: [],
    desc: "Water-dwelling entity of Congo River Basin folklore",
    url: "https://en.wikipedia.org/wiki/Mokele-mbembe",
    rank: 4,
    tier: "deep",
  },
  {
    name: "Beast of Gévaudan",
    aliases: ["Gevaudan Beast"],
    desc: "Man-eating canids in 18th-century France",
    url: "https://en.wikipedia.org/wiki/Beast_of_G%C3%A9vaudan",
    rank: 5,
    tier: "gem",
    fact: "King Louis XV sent royal hunters to southern France in 1765 after dozens of attacks.",
  },
  {
    name: "Io",
    aliases: [],
    desc: "Innermost Galilean moon of Jupiter",
    url: "https://en.wikipedia.org/wiki/Io_(moon)",
    rank: 6,
    tier: "common",
  },
];

describe("normalizeText", () => {
  it("strips accents, punctuation, leading articles, and replaces &", () => {
    assert.equal(normalizeText("  The Beast of Gévaudan! "), "beast of gevaudan");
    assert.equal(normalizeText("A & B"), "and b");
    assert.equal(normalizeText("An Oddity"), "oddity");
  });
});

describe("matchAnswer", () => {
  it("matches exact names and aliases case/accent-insensitively", () => {
    const exact = matchAnswer("the bigfoot", SAMPLE_ANSWERS);
    assert.equal(exact.status, "exact");
    if (exact.status === "exact") {
      assert.equal(exact.answer.name, "Bigfoot");
    }

    const alias = matchAnswer("sasquatch", SAMPLE_ANSWERS);
    assert.equal(alias.status, "exact");
    if (alias.status === "exact") {
      assert.equal(alias.answer.name, "Bigfoot");
    }

    const gem = matchAnswer("beast of gevaudan", SAMPLE_ANSWERS);
    assert.equal(gem.status, "exact");
    if (gem.status === "exact") {
      assert.equal(gem.answer.tier, "gem");
    }
  });

  it("allows 2-character exact matches but blocks fuzzy matching under 3 chars", () => {
    const io = matchAnswer("io", SAMPLE_ANSWERS);
    assert.equal(io.status, "exact");
    assert.equal(matchAnswer("a", SAMPLE_ANSWERS).status, "none");
    assert.equal(matchAnswer("ip", SAMPLE_ANSWERS).status, "none");
  });

  it("accepts close fuzzy typos directly", () => {
    const typo = matchAnswer("Mothmn", SAMPLE_ANSWERS);
    assert.equal(typo.status, "fuzzy");
    if (typo.status === "fuzzy") {
      assert.equal(typo.answer.name, "Mothman");
    }

    const longTypo = matchAnswer("Loch Nes Monstr", SAMPLE_ANSWERS);
    assert.equal(longTypo.status, "fuzzy");
    if (longTypo.status === "fuzzy") {
      assert.equal(longTypo.answer.name, "Loch Ness Monster");
    }
  });

  it("rejects unrelated guesses", () => {
    assert.equal(matchAnswer("Unicorn", SAMPLE_ANSWERS).status, "none");
  });
});

describe("scoring and 6 depth layers", () => {
  it("awards exact Daily Dig feet per tier (max 700 ft for 7 Gems)", () => {
    assert.equal(getFeetForTier("common"), 10);
    assert.equal(getFeetForTier("uncommon"), 25);
    assert.equal(getFeetForTier("rare"), 50);
    assert.equal(getFeetForTier("deep"), 85);
    assert.equal(getFeetForTier("gem"), 100);
    assert.equal(getFeetForTier("miss"), 0);
  });

  it("maps total feet to the 6 depth layers accurately", () => {
    assert.equal(getDepthLayer(0), "Topsoil");
    assert.equal(getDepthLayer(59), "Topsoil");
    assert.equal(getDepthLayer(60), "Roots");
    assert.equal(getDepthLayer(139), "Roots");
    assert.equal(getDepthLayer(140), "Burrow");
    assert.equal(getDepthLayer(249), "Burrow");
    assert.equal(getDepthLayer(250), "Bedrock");
    assert.equal(getDepthLayer(379), "Bedrock");
    assert.equal(getDepthLayer(380), "The Vault");
    assert.equal(getDepthLayer(519), "The Vault");
    assert.equal(getDepthLayer(520), "The Core");
    assert.equal(getDepthLayer(700), "The Core");
  });

  it("identifies deepest possible answer (preferring Gem) and top 3 common", () => {
    const deepest = getDeepestAnswer(SAMPLE_ANSWERS);
    assert.equal(deepest?.name, "Beast of Gévaudan");

    const withoutGem = SAMPLE_ANSWERS.filter((a) => a.tier !== "gem");
    assert.equal(getDeepestAnswer(withoutGem)?.name, "Io");

    const top3 = getMostCommonAnswers(SAMPLE_ANSWERS, 3);
    assert.deepEqual(
      top3.map((a) => a.name),
      ["Bigfoot", "Loch Ness Monster", "Mothman"]
    );
  });
});

describe("schedule & Daily Dig numbering", () => {
  const schedule = [
    ["a1", "a2", "a3", "a4", "a5", "a6", "a7"],
    ["b1", "b2", "b3", "b4", "b5", "b6", "b7"],
  ];

  it("computes Dig #N from LAUNCH_DATE and loops after last scheduled day", () => {
    assert.equal(getDigNumber(new Date(2026, 11, 9), "2026-12-09"), 1);
    assert.equal(getDigNumber(new Date(2026, 11, 15), "2026-12-09"), 7);
    assert.deepEqual(getScheduleForDig(schedule, 1), schedule[0]);
    assert.deepEqual(getScheduleForDig(schedule, 2), schedule[1]);
    assert.deepEqual(getScheduleForDig(schedule, 3), schedule[0]);
  });

  it("collects all scheduled prompt IDs and picks unseen practice prompts", () => {
    const allIds = getAllScheduledPromptIds(schedule);
    assert.equal(allIds.length, 14);
    const picked = pickRandomPracticePromptId(["x", "y"], ["x"]);
    assert.equal(picked, "y");
  });
});

describe("share text & 7-day history chart", () => {
  it("formats share text with Gem emoji and depth layer", () => {
    assert.equal(getEmojiForTier("gem"), "💎");
    const run: DigRunResult = {
      digNumber: 7,
      dateKey: "2026-12-15",
      totalFeet: 310,
      finalLayer: "Bedrock",
      results: [
        {
          promptId: "1",
          prompt: "p1",
          topic: "Mysteries",
          playerInput: "a",
          matchedAnswer: SAMPLE_ANSWERS[0],
          tier: "common",
          feet: 10,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
        {
          promptId: "2",
          prompt: "p2",
          topic: "Secrets & Spies",
          playerInput: "b",
          matchedAnswer: SAMPLE_ANSWERS[1],
          tier: "uncommon",
          feet: 25,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
        {
          promptId: "3",
          prompt: "p3",
          topic: "Crime & Capers",
          playerInput: "c",
          matchedAnswer: SAMPLE_ANSWERS[2],
          tier: "rare",
          feet: 50,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
        {
          promptId: "4",
          prompt: "p4",
          topic: "Strange History",
          playerInput: "d",
          matchedAnswer: SAMPLE_ANSWERS[3],
          tier: "deep",
          feet: 85,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
        {
          promptId: "5",
          prompt: "p5",
          topic: "Lost Places",
          playerInput: "e",
          matchedAnswer: SAMPLE_ANSWERS[4],
          tier: "gem",
          feet: 100,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
        {
          promptId: "6",
          prompt: "p6",
          topic: "Weird Science",
          playerInput: "",
          matchedAnswer: null,
          tier: "miss",
          feet: 0,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
          timedOut: true,
        },
        {
          promptId: "7",
          prompt: "p7",
          topic: "Myths & Lore",
          playerInput: "a",
          matchedAnswer: SAMPLE_ANSWERS[0],
          tier: "common",
          feet: 10,
          totalAnswers: 10,
          deepestAnswer: SAMPLE_ANSWERS[4],
        },
      ],
    };

    const text = buildShareText(run, "https://example.com/");
    assert.equal(
      text,
      [
        "🐇 Rabbit Hole #7",
        "🟫🟨🟥⬛💎⬜🟫",
        "310 ft · Bedrock",
        "https://example.com/",
      ].join("\n")
    );
  });

  it("builds a 7-day bar chart ending on today", () => {
    const stats: PlayerStats = {
      currentStreak: 2,
      bestStreak: 2,
      digsPlayed: 2,
      deepestDigEver: 310,
      totalFeetAccumulated: 500,
      lastCompletedDateKey: "2026-12-15",
      lastCompletedDigNumber: 7,
      recentHistory: [
        { dateKey: "2026-12-14", digNumber: 6, totalFeet: 190 },
        { dateKey: "2026-12-15", digNumber: 7, totalFeet: 310 },
      ],
    };
    const chart = getLast7DaysChart(stats, "2026-12-15");
    assert.equal(chart.length, 7);
    assert.equal(chart[6].label, "Today");
    assert.equal(chart[6].totalFeet, 310);
    assert.equal(chart[5].totalFeet, 190);
    assert.equal(chart[0].played, false);
  });
});

// Rule book R3 worked examples, checked against the real answer lists.
// (content/prompts/rabbit-hole-rules.md — the rule book wins over the code.)
import { readFileSync } from "node:fs";
const realList = (id: string): PromptAnswer[] =>
  JSON.parse(readFileSync(`public/data/prompts/${id}.json`, "utf8")).answers;
const nameFor = (guess: string, id: string): string | null => {
  const r = matchAnswer(guess, realList(id));
  return r.status === "none" ? null : r.answer.name;
};

describe("rule book R3 on real lists", () => {
  it("E16 one right word finds the full name", () => {
    assert.equal(nameFor("krakatoa", "volcanic-eruptions"), "1883 eruption of Krakatoa");
    assert.equal(nameFor("gobi", "deserts"), "Gobi Desert");
    assert.equal(nameFor("sealand", "micronations"), "Principality of Sealand");
  });
  it("E17 right-spelled words beat a typo of another answer", () => {
    assert.equal(nameFor("watergate", "political-scandals"), "Watergate scandal");
  });
  it("E18 initials", () => {
    assert.equal(nameFor("cia", "intelligence-agencies"), "Central Intelligence Agency");
  });
  it("E19 typos, plurals, spaces and describing words", () => {
    assert.equal(nameFor("houdni", "stage-illusionists"), "Harry Houdini");
    assert.equal(nameFor("marcus aurelis", "roman-emperors"), "Marcus Aurelius");
    assert.equal(nameFor("titanik", "shipwrecks"), "Titanic");
    assert.equal(nameFor("the titanic ship", "shipwrecks"), "Titanic");
    assert.equal(nameFor("yetis", "cryptids"), "Yeti");
    assert.equal(nameFor("black beard", "pirates"), "Blackbeard");
    assert.equal(nameFor("watergate scandal", "political-scandals"), "Watergate scandal");
  });
  it("E20 describing words alone are not an answer", () => {
    assert.equal(nameFor("ship", "shipwrecks"), null);
    assert.equal(nameFor("famous shipwreck", "shipwrecks"), null);
    assert.equal(nameFor("scandal", "political-scandals"), null);
  });
  it("E21 typos never change the first letter, wrong answers stay wrong", () => {
    assert.notEqual(nameFor("python", "programming-languages"), "Cython");
    assert.equal(nameFor("jack sparrow", "pirates"), null);
    assert.equal(nameFor("zeus", "norse-deities"), null);
    assert.equal(nameFor("mars", "greek-deities"), null);
  });
  it("E23 short names match exactly", () => {
    assert.equal(nameFor("ra", "egyptian-deities"), "Ra");
    assert.equal(nameFor("go", "programming-languages"), "Go");
  });
});
