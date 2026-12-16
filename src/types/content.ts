export type Tier = "common" | "uncommon" | "rare" | "deep" | "gem";

export type DepthLayer =
  | "Topsoil"
  | "Roots"
  | "Burrow"
  | "Bedrock"
  | "The Vault"
  | "The Core";

export interface PromptAnswer {
  name: string;
  aliases: string[];
  desc: string;
  url: string;
  rank: number;
  tier: Tier;
  fact?: string;
}

export interface PromptFile {
  id: string;
  prompt: string;
  topic: string;
  answers: PromptAnswer[];
}

export type ScheduleData = string[][];

export interface PromptRunResult {
  promptId: string;
  prompt: string;
  topic: string;
  playerInput: string;
  matchedAnswer: PromptAnswer | null;
  tier: Tier | "miss";
  feet: number;
  totalAnswers: number;
  deepestAnswer: PromptAnswer | null;
  timedOut?: boolean;
  skipped?: boolean;
}

export interface DigRunResult {
  digNumber: number;
  dateKey: string;
  results: PromptRunResult[];
  totalFeet: number;
  finalLayer: DepthLayer;
}

export interface DailyHistoryEntry {
  dateKey: string;
  digNumber: number;
  totalFeet: number;
}

export interface PlayerStats {
  currentStreak: number;
  bestStreak: number;
  digsPlayed: number;
  deepestDigEver: number;
  totalFeetAccumulated: number;
  lastCompletedDateKey: string | null;
  lastCompletedDigNumber: number | null;
  recentHistory: DailyHistoryEntry[];
}
