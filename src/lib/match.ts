import { HoleAnswer } from "../types/content";

export type MatchOutcome =
  | { status: "exact"; answer: HoleAnswer }
  | { status: "fuzzy"; answer: HoleAnswer }
  | { status: "none" };

/**
 * Normalize both input and candidates:
 * lowercase -> strip accents -> replace & with "and" -> remove all characters
 * except letters, digits and spaces -> collapse spaces -> trim ->
 * remove a leading "the ", "a " or "an ".
 */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an)\s+/i, "")
    .trim();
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

export function allowedFuzzyDistance(candidateLength: number): number {
  if (candidateLength <= 4) return 0;
  if (candidateLength <= 8) return 1;
  return 2;
}

export function matchAnswer(input: string, answers: HoleAnswer[]): MatchOutcome {
  const normInput = normalizeText(input);

  // Reject empty or single-character inputs; allow 2-char exact matches (e.g. "Io", "Up", "U2")
  if (normInput.length < 2) {
    return { status: "none" };
  }

  // Rule 1: Exact match against normalized name or any normalized alias
  for (const answer of answers) {
    const candidates = [answer.name, ...(answer.aliases ?? [])];
    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (normCandidate.length > 0 && normInput === normCandidate) {
        return { status: "exact", answer };
      }
    }
  }

  // Inputs shorter than 3 characters never fuzzy match
  if (normInput.length < 3) {
    return { status: "none" };
  }

  // Rule 2: Fuzzy match via Levenshtein distance against name and aliases
  // Pick the unique closest fuzzy match (if tied on best distance among multiple answers, do not guess)
  let bestDistance = Infinity;
  let bestMatches: HoleAnswer[] = [];

  for (const answer of answers) {
    const candidates = [answer.name, ...(answer.aliases ?? [])];
    let minAnswerDist = Infinity;

    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (!normCandidate) continue;
      const maxDist = allowedFuzzyDistance(normCandidate.length);
      if (maxDist === 0) continue;
      const dist = levenshteinDistance(normInput, normCandidate);
      if (dist <= maxDist && dist < minAnswerDist) {
        minAnswerDist = dist;
      }
    }

    if (minAnswerDist < bestDistance) {
      bestDistance = minAnswerDist;
      bestMatches = [answer];
    } else if (minAnswerDist === bestDistance && minAnswerDist !== Infinity) {
      bestMatches.push(answer);
    }
  }

  if (bestMatches.length === 1) {
    return { status: "fuzzy", answer: bestMatches[0] };
  }

  return { status: "none" };
}
