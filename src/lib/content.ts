import rawContent from "../../content/approved/prompts.json";
import { Answer, ContentFile, Prompt, Tier } from "../types/content";

const VALID_TIERS: Set<string> = new Set(["common", "uncommon", "rare", "deep"]);

export function isValidAnswer(entry: unknown): entry is Answer {
  if (!entry || typeof entry !== "object") return false;
  const a = entry as Record<string, unknown>;
  if (typeof a.text !== "string" || a.text.trim().length === 0) return false;
  if (typeof a.tier !== "string" || !VALID_TIERS.has(a.tier)) return false;
  if (typeof a.fact !== "string" || a.fact.trim().length === 0) return false;
  if (typeof a.source !== "string" || a.source.trim().length === 0) return false;
  if (a.aliases !== undefined && !Array.isArray(a.aliases)) return false;
  if (a.keywords !== undefined && !Array.isArray(a.keywords)) return false;
  return true;
}

export function validateContentFile(raw: unknown): ContentFile {
  if (!raw || typeof raw !== "object") {
    console.warn("[Rabbit Hole] Invalid content file root.");
    return { version: 1, status: "draft", prompts: [] };
  }

  const obj = raw as Record<string, unknown>;
  const version = typeof obj.version === "number" ? obj.version : 1;
  const status = obj.status === "verified" ? "verified" : "draft";
  const rawPrompts = Array.isArray(obj.prompts) ? obj.prompts : [];

  const validPrompts: Prompt[] = [];

  for (const item of rawPrompts) {
    if (!item || typeof item !== "object") {
      console.warn("[Rabbit Hole] Skipping invalid prompt object:", item);
      continue;
    }
    const p = item as Record<string, unknown>;
    if (
      typeof p.id !== "string" ||
      !p.id.trim() ||
      typeof p.prompt !== "string" ||
      !p.prompt.trim() ||
      typeof p.category !== "string" ||
      !Array.isArray(p.answers)
    ) {
      console.warn("[Rabbit Hole] Skipping malformed prompt:", p);
      continue;
    }

    const validAnswers: Answer[] = [];
    for (const ans of p.answers) {
      if (isValidAnswer(ans)) {
        validAnswers.push({
          text: ans.text,
          aliases: ans.aliases?.filter((s): s is string => typeof s === "string"),
          keywords: ans.keywords?.filter((kwSet): kwSet is string[] =>
            Array.isArray(kwSet) && kwSet.every((k) => typeof k === "string")
          ),
          tier: ans.tier as Tier,
          fact: ans.fact,
          source: ans.source,
        });
      } else {
        console.warn(`[Rabbit Hole] Skipping invalid answer in prompt "${p.id}":`, ans);
      }
    }

    if (validAnswers.length > 0) {
      validPrompts.push({
        id: p.id,
        prompt: p.prompt,
        category: p.category,
        answers: validAnswers,
      });
    } else {
      console.warn(`[Rabbit Hole] Skipping prompt "${p.id}" with 0 valid answers.`);
    }
  }

  return {
    version,
    status,
    prompts: validPrompts,
  };
}

let cachedContent: ContentFile | null = null;

export function getApprovedContent(): ContentFile {
  if (!cachedContent) {
    cachedContent = validateContentFile(rawContent);
  }
  return cachedContent;
}
