export type Tier = "common" | "uncommon" | "rare" | "deep";

export interface Answer {
  text: string;
  aliases?: string[];
  keywords?: string[][];
  tier: Tier;
  fact: string;
  source: string;
}

export interface Prompt {
  id: string;
  prompt: string;
  category: string;
  answers: Answer[];
}

export interface ContentFile {
  version: number;
  status: "draft" | "verified";
  prompts: Prompt[];
}

export interface PromptResult {
  promptId: string;
  promptText: string;
  playerInput: string;
  matchedAnswer: Answer | null;
  tier: Tier | "miss";
  feet: number;
  timedOut?: boolean;
}

export interface DailyResult {
  fileNumber: number;
  dateKey: string;
  results: PromptResult[];
  totalFeet: number;
  layer: string;
}

export interface PlayerStats {
  currentStreak: number;
  bestStreak: number;
  gamesPlayed: number;
  deepestDigEver: number;
  lastCompletedDateKey: string | null;
  lastCompletedFileNumber: number | null;
}

export interface PendingSuggestion {
  promptId: string;
  inputText: string;
  date: string;
}

export interface AnswerTelemetryEvent {
  promptId: string;
  promptText: string;
  category: string;
  inputText: string;
  matchedAnswerText: string | null;
  tier: Tier | "miss";
  feet: number;
  timestamp: string;
}
