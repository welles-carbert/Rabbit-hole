import { PromptAnswer } from "../types/content";

export type MatchOutcome =
  | { status: "exact"; answer: PromptAnswer }
  | { status: "fuzzy"; answer: PromptAnswer }
  | { status: "none" };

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

export function matchAnswer(
  input: string,
  answers: PromptAnswer[]
): MatchOutcome {
  const normInput = normalizeText(input);

  if (normInput.length < 2) {
    return { status: "none" };
  }

  for (const answer of answers) {
    const candidates = [answer.name, ...(answer.aliases ?? [])];
    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (normCandidate.length > 0 && normInput === normCandidate) {
        return { status: "exact", answer };
      }
    }
  }

  if (normInput.length < 3) {
    return { status: "none" };
  }

  let bestDistance = Infinity;
  let bestMatches: PromptAnswer[] = [];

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
