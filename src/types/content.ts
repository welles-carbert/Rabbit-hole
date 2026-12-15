export type Tier = "common" | "uncommon" | "rare" | "deep";

export type LevelName =
  | "Topsoil"
  | "Roots"
  | "Burrow"
  | "Bedrock"
  | "The Vault";

export interface HoleIndexEntry {
  n: number;
  id: string;
  theme: string;
}

export interface HoleAnswer {
  name: string;
  aliases: string[];
  desc: string;
  url: string;
  rank: number;
  tier: Tier;
}

export interface HoleLevel {
  level: LevelName;
  prompt: string;
  answers: HoleAnswer[];
}

export interface HoleData {
  id: string;
  theme: string;
  levels: HoleLevel[];
}

export interface LevelResult {
  level: LevelName;
  prompt: string;
  playerInput: string;
  matchedAnswer: HoleAnswer | null;
  tier: Tier | "miss";
  feet: number;
  totalAnswers: number;
  gaveUp?: boolean;
  outOfTries?: boolean;
}

export interface HoleRunResult {
  holeNumber: number;
  holeId: string;
  theme: string;
  dateKey: string;
  results: LevelResult[];
  totalFeet: number;
  finalLevel: LevelName;
}

export interface PlayerStats {
  currentStreak: number;
  bestStreak: number;
  holesPlayed: number;
  deepestDigEver: number;
  totalFeetAccumulated: number;
  lastCompletedDateKey: string | null;
  lastCompletedHoleNumber: number | null;
}

export interface PendingSuggestion {
  holeId: string;
  level: LevelName;
  inputText: string;
  date: string;
}
