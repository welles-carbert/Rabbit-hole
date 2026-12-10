import { Answer } from "../types/content";

export type MatchOutcome =
  | { status: "exact"; answer: Answer }
  | { status: "keywords"; answer: Answer }
  | { status: "fuzzy"; answer: Answer }
  | { status: "none" };

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "of",
  "in",
  "on",
  "for",
  "to",
  "and",
  "or",
  "with",
  "by",
  "at",
  "from",
  "that",
  "was",
  "is",
  "are",
  "our",
  "we",
  "only",
  "use",
  "project",
  "operation",
  "scandal",
  "affair",
  "program",
  "club",
  "group",
]);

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

export function getSignificantTokens(normalized: string): string[] {
  const allTokens = normalized.split(" ").filter(Boolean);
  const sig = allTokens.filter((t) => !STOP_WORDS.has(t) && t.length >= 2);
  return sig.length > 0 ? sig : allTokens;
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

export function matchAnswer(input: string, answers: Answer[]): MatchOutcome {
  const normInput = normalizeText(input);

  // Rule 4: Inputs shorter than 3 characters never match.
  if (normInput.length < 3) {
    return { status: "none" };
  }

  // Rule 1: Exact: normalized input equals normalized text or any normalized alias -> match.
  for (const answer of answers) {
    const candidates = [answer.text, ...(answer.aliases ?? [])];
    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (normCandidate.length > 0 && normInput === normCandidate) {
        return { status: "exact", answer };
      }
    }
  }

  // Rule 2: Keywords: for each keyword set, if the normalized input contains every keyword in the set (each keyword normalized) -> match.
  for (const answer of answers) {
    if (!answer.keywords) continue;
    for (const kwSet of answer.keywords) {
      if (kwSet.length === 0) continue;
      const allPresent = kwSet.every((kw) => {
        const normKw = normalizeText(kw);
        return normKw.length > 0 && normInput.includes(normKw);
      });
      if (allPresent) {
        return { status: "keywords", answer };
      }
    }
  }

  // Rule 2b: Significant token containment (e.g. "project mk-ultra" matches "mk ultra",
  // "Project Midnight Climax" matches "Operation Midnight Climax", "Blue Book UFO" matches "Project Blue Book").
  const inputTokens = new Set(normInput.split(" ").filter(Boolean));
  const tokenContainedMatches: Answer[] = [];

  for (const answer of answers) {
    const candidates = [answer.text, ...(answer.aliases ?? [])];
    let matchedByTokens = false;

    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (!normCandidate || normCandidate.length < 4) continue;

      // Substring containment if candidate is at least 5 chars and appears as whole words in input
      const candidateWords = normCandidate.split(" ").filter(Boolean);
      if (
        candidateWords.length >= 1 &&
        normCandidate.length >= 4 &&
        candidateWords.every((w) => inputTokens.has(w))
      ) {
        matchedByTokens = true;
        break;
      }

      // Significant token match (ignoring generic prefixes like "operation" / "project" / "scandal")
      const sigCandidateTokens = getSignificantTokens(normCandidate);
      if (
        sigCandidateTokens.length >= 1 &&
        sigCandidateTokens.join("").length >= 4 &&
        sigCandidateTokens.every((t) => inputTokens.has(t))
      ) {
        matchedByTokens = true;
        break;
      }
    }

    if (matchedByTokens) {
      tokenContainedMatches.push(answer);
    }
  }

  if (tokenContainedMatches.length === 1) {
    return { status: "exact", answer: tokenContainedMatches[0] };
  }

  // Rule 3: Fuzzy: compute Levenshtein distance from the input to text and every alias
  // (plus significant-token strings so "Project Midnite Climax" can fuzzy-confirm "Operation Midnight Climax").
  const fuzzyMatches: Answer[] = [];
  const normInputSig = getSignificantTokens(normInput).join(" ");

  for (const answer of answers) {
    const candidates = [answer.text, ...(answer.aliases ?? [])];
    let answerMatchedFuzzy = false;

    for (const candidate of candidates) {
      const normCandidate = normalizeText(candidate);
      if (!normCandidate) continue;
      const maxDist = allowedFuzzyDistance(normCandidate.length);
      if (maxDist > 0) {
        const dist = levenshteinDistance(normInput, normCandidate);
        if (dist <= maxDist) {
          answerMatchedFuzzy = true;
          break;
        }
      }

      // Also check significant-token string fuzzy distance
      const sigCand = getSignificantTokens(normCandidate).join(" ");
      const sigMaxDist = allowedFuzzyDistance(sigCand.length);
      if (sigMaxDist > 0 && normInputSig.length >= 4) {
        const sigDist = levenshteinDistance(normInputSig, sigCand);
        if (sigDist <= sigMaxDist) {
          answerMatchedFuzzy = true;
          break;
        }
      }
    }

    if (answerMatchedFuzzy) {
      fuzzyMatches.push(answer);
    }
  }

  if (fuzzyMatches.length === 1) {
    return { status: "fuzzy", answer: fuzzyMatches[0] };
  }

  // Rule 5: Otherwise: no match ("Not in the files yet"), 0 ft.
  return { status: "none" };
}
