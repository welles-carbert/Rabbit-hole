import { PromptAnswer } from "../types/content";

/**
 * Answer matching. The rules live in content/prompts/rabbit-hole-rules.md (R3).
 * Goal: anything that is recognisably a right answer counts, and a guess never
 * lands on a different answer than the one the player clearly meant.
 *
 * Order of checks (first one that finds something wins, ties go to the most
 * famous answer, i.e. the lowest rank):
 *   1. exact      name, alias, name without "(...)", initials, or the same with spaces removed
 *   2. typo       whole-guess typo, allowance grows with length
 *   3. words      every meaningful word of the guess is in the answer
 *                 ("krakatoa" -> "1883 eruption of Krakatoa", "aldrin" -> "Buzz Aldrin")
 */

export type MatchOutcome =
  | { status: "exact"; answer: PromptAnswer }
  | { status: "fuzzy"; answer: PromptAnswer }
  | { status: "none" };

const STOPWORDS = new Set([
  "the", "a", "an", "of", "and", "in", "on", "at", "to", "for", "by",
  "de", "la", "le", "les", "el", "von", "van", "der", "da", "di", "du",
]);

/** Describing words that a player may add or leave out without changing the answer. */
const SOFT_WORDS = new Set([
  "famous", "historic", "historical", "ancient", "classic", "old", "real",
  "ship", "boat", "ss", "hms", "rms", "uss", "wreck", "shipwreck",
  "mount", "mt", "mountain", "volcano", "lake", "river", "island", "islands",
  "city", "town", "desert", "crater", "temple", "tomb", "pyramid", "ruins",
  "treaty", "peace", "scandal", "affair", "incident", "event", "case",
  "game", "video", "film", "movie", "series", "show", "book", "novel",
  "language", "computer", "console", "system", "god", "goddess", "deity",
  "king", "queen", "emperor", "saint", "st", "sir", "lord", "lady",
  "monster", "creature", "legend", "myth", "theory", "conspiracy",
  "paradox", "illusion", "effect", "eruption", "crisis", "expedition",
  "trial", "society", "order", "agency", "kingdom", "republic", "principality",
]);

export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‘’'`]/g, "") // xi'an -> xian, o'neill -> oneill
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an)\s+/, "")
    .trim();
}

/** Singular-ish form so "yetis" matches "yeti" and "pyramids" matches "pyramid". */
function stem(word: string): string {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 4 && word.endsWith("es") && /(ch|sh|x|ss)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) return word.slice(0, -1);
  return word;
}

function words(normalized: string): string[] {
  return normalized.split(" ").filter((w) => w && !STOPWORDS.has(w)).map(stem);
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

/** Typos allowed for a whole guess of this length (R3.5). */
export function allowedFuzzyDistance(length: number): number {
  if (length <= 3) return 0;
  if (length <= 6) return 1;
  if (length <= 10) return 2;
  return 3;
}

/** Typos allowed for one word inside a longer name. */
function allowedWordDistance(length: number): number {
  if (length <= 5) return 0;
  if (length <= 9) return 1;
  return 2;
}

interface IndexedAnswer {
  answer: PromptAnswer;
  forms: Set<string>; // normalized full forms: name, aliases, name without (...), initials
  squashed: Set<string>; // the same forms without spaces ("big foot" == "bigfoot")
  words: Set<string>; // every meaningful word of the name and aliases
}

interface PromptIndex {
  items: IndexedAnswer[];
  wordCount: Map<string, number>; // in how many answers a word appears
}

const indexCache = new WeakMap<PromptAnswer[], PromptIndex>();

function buildIndex(answers: PromptAnswer[]): PromptIndex {
  const sorted = [...answers].sort((a, b) => a.rank - b.rank);
  const wordCount = new Map<string, number>();
  const items = sorted.map((answer) => {
    const forms = new Set<string>();
    const answerWords = new Set<string>();
    const raw = [answer.name, ...(answer.aliases ?? [])];
    raw.forEach((r, i) => {
      const isName = i === 0;
      const variants = [r, r.replace(/\s*\([^)]*\)\s*/g, " ")];
      for (const v of variants) {
        const n = normalizeText(v);
        // The name always counts ("Ra", "Io"); aliases of 2 characters or fewer don't (R3.6).
        if (n.length > 0 && (isName || n.length > 2)) forms.add(n);
        const ws = words(n);
        ws.forEach((w) => answerWords.add(w));
        // Initials for names of 3+ words: "Central Intelligence Agency" -> "cia"
        const initials = n.split(" ").filter((w) => !STOPWORDS.has(w)).map((w) => w[0]).join("");
        if (ws.length >= 3 && initials.length >= 3) forms.add(initials);
      }
    });
    for (const w of answerWords) wordCount.set(w, (wordCount.get(w) ?? 0) + 1);
    const squashed = new Set([...forms].map((f) => f.replace(/ /g, "")));
    return { answer, forms, squashed, words: answerWords };
  });
  return { items, wordCount };
}

function getIndex(answers: PromptAnswer[]): PromptIndex {
  let idx = indexCache.get(answers);
  if (!idx) {
    idx = buildIndex(answers);
    indexCache.set(answers, idx);
  }
  return idx;
}

/** True if the guess word is the answer word, or (when typos are on) a close typo of it. */
function wordMatches(guessWord: string, answerWords: Set<string>, typos: boolean): boolean {
  if (answerWords.has(guessWord)) return true;
  if (!typos) return false;
  const allowed = allowedWordDistance(guessWord.length);
  if (allowed === 0) return false;
  for (const w of answerWords) {
    if (w[0] !== guessWord[0]) continue; // typos rarely hit the first letter
    if (Math.abs(w.length - guessWord.length) > allowed) continue;
    if (levenshteinDistance(guessWord, w) <= allowed) return true;
  }
  return false;
}

/**
 * Most famous answer that contains every needed word. A one-word guess must be
 * distinctive: 3+ characters and found in at most 3 answers ("john" is not).
 */
function matchWords(
  needed: string[],
  items: IndexedAnswer[],
  wordCount: Map<string, number>,
  typos: boolean
): PromptAnswer | null {
  if (needed.length === 0) return null;
  if (needed.length === 1 && needed[0].length < 3) return null;
  for (const it of items) {
    if (!needed.every((w) => wordMatches(w, it.words, typos))) continue;
    if (needed.length === 1 && (wordCount.get(needed[0]) ?? 1) > 3) continue;
    return it.answer;
  }
  return null;
}

export function matchAnswer(input: string, answers: PromptAnswer[]): MatchOutcome {
  const guess = normalizeText(input);
  if (guess.length < 2 || answers.length === 0) return { status: "none" };
  const { items, wordCount } = getIndex(answers);
  const squashedGuess = guess.replace(/ /g, "");

  // 1. Exact (items are sorted by rank, so the first hit is the most famous)
  for (const it of items) {
    if (it.forms.has(guess) || (squashedGuess.length > 3 && it.squashed.has(squashedGuess))) {
      return { status: "exact", answer: it.answer };
    }
  }

  // Meaningful words of the guess; describing words ("scandal", "ship") are optional.
  const guessWords = words(guess);
  const core = guessWords.filter((w) => !SOFT_WORDS.has(w));
  // Only describing words ("ship", "famous shipwreck") is not an answer.
  if (core.length === 0) return { status: "none" };
  const needed = core;

  // 2. Words, spelled right: every meaningful guess word is in the answer
  //    ("watergate" -> "Watergate scandal", "krakatoa" -> "1883 eruption of Krakatoa")
  const byWords = matchWords(needed, items, wordCount, false);
  if (byWords) return { status: "fuzzy", answer: byWords };

  // 3. Whole-guess typo
  const allowed = allowedFuzzyDistance(guess.length);
  if (allowed > 0) {
    let best: { item: IndexedAnswer; dist: number } | null = null;
    for (const it of items) {
      for (const f of it.forms) {
        if (f[0] !== guess[0]) continue; // typos rarely hit the first letter
        if (Math.abs(f.length - guess.length) > allowed) continue;
        const d = levenshteinDistance(guess, f);
        if (d <= allowed && (!best || d < best.dist)) best = { item: it, dist: d };
      }
    }
    if (best) return { status: "fuzzy", answer: best.item.answer };
  }

  // 4. Words with typos ("houdni" -> "Harry Houdini")
  const byTypoWords = matchWords(needed, items, wordCount, true);
  if (byTypoWords) return { status: "fuzzy", answer: byTypoWords };

  return { status: "none" };
}
