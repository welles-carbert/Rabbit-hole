#!/usr/bin/env node
/**
 * Rabbit Hole v2 — Static Prompt & Schedule Builder (Node 20+, zero extra packages).
 *
 * Reads prompt definitions from scripts/prompts-src.json, runs each prompt's
 * Wikidata SPARQL query against https://query.wikidata.org/sparql, ranks
 * answers by sitelinks (most language Wikipedias = most famous), assigns tiers
 * (20% common / 30% uncommon / 30% rare / 20% deep), applies optional tier
 * overrides and hand-picked Gem answers, keeps every answer (cap 5000), writes
 * public/data/prompts/<id>.json, and builds public/data/schedule.json
 * (7 prompts/day, no two from the same topic on one day, ordered by list size
 * descending so bigger/easier lists come first, no repeats until all used).
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const SRC_PATH = path.join(__dirname, "prompts-src.json");
const PROMPTS_OUT_DIR = path.join(ROOT_DIR, "public", "data", "prompts");
const SCHEDULE_OUT_PATH = path.join(ROOT_DIR, "public", "data", "schedule.json");

const ENDPOINT = "https://query.wikidata.org/sparql";
const USER_AGENT =
  "RabbitHoleBuilder/1.0 (https://github.com/welles-carbert/Rabbit-hole)";
const DEFAULT_DELAY_MS = 2000;
const MAX_ANSWERS = 5000; // rule book R4.1: keep every real answer (was 400, which cut real answers)
const MIN_ANSWERS_WARNING = 15;
const PROMPTS_PER_DAY = 7;

const UNSAFE_CONTENT_RE =
  /\b(holocaust denial|protocols of the elders of zion|ku klux klan|neo-?nazi|white supremac|pornograph|hentai|rule 34|goatse|tubgirl|lemon ?party|meatspin|two girls one cup|2 girls 1 cup|blue waffle|incel|school shooting|mass shooting|serial killer|genocide denial|antisemitic|blood libel|child abuse|pedophil|rape|suicide challenge|blue whale)\b/i;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseArgs(argv) {
  const args = {
    ids: [],
    from: null,
    to: null,
    delayMs: DEFAULT_DELAY_MS,
    scheduleOnly: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--id" && argv[i + 1]) {
      args.ids.push(argv[++i]);
    } else if (token === "--from" && argv[i + 1]) {
      args.from = Number.parseInt(argv[++i], 10);
    } else if (token === "--to" && argv[i + 1]) {
      args.to = Number.parseInt(argv[++i], 10);
    } else if (token === "--delay" && argv[i + 1]) {
      args.delayMs = Math.max(
        2000,
        Number.parseInt(argv[++i], 10) || DEFAULT_DELAY_MS
      );
    } else if (token === "--schedule-only") {
      args.scheduleOnly = true;
    }
  }
  return args;
}

function normalizeKey(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isValidEnglishWikiUrl(url) {
  if (!url || typeof url !== "string") return false;
  return /^https?:\/\/en\.wikipedia\.org\/wiki\/.+/.test(url.trim());
}

function isCleanAnswerLabel(label) {
  if (!label) return false;
  const trimmed = label.trim();
  if (trimmed.length < 2 || trimmed.length > 95) return false;
  if (/^Q\d+$/.test(trimmed)) return false;
  if (
    /^(List of |Category:|Template:|Portal:|Wikipedia:|Index of |Timeline of )/i.test(
      trimmed
    )
  ) {
    return false;
  }
  if (/disambiguation/i.test(trimmed)) return false;
  return true;
}

function isSafeAnswer(name, desc) {
  const combined = `${name} ${desc}`;
  if (UNSAFE_CONTENT_RE.test(combined)) return false;
  if (/^69\b/i.test(name.trim())) return false;
  return true;
}

function cleanDescription(desc) {
  if (!desc || typeof desc !== "string") return "";
  let text = desc.replace(/\s+/g, " ").trim();
  if (/^Wikimedia\s+(list|disambiguation|category|template)/i.test(text)) {
    return "";
  }
  if (text.length > 130) {
    text = text.slice(0, 127).trimEnd() + "...";
  }
  return text;
}

function cleanAliases(rawAliases, primaryName) {
  if (!rawAliases || typeof rawAliases !== "string") return [];
  const primaryNorm = normalizeKey(primaryName);
  const seen = new Set([primaryNorm]);
  const out = [];

  for (const part of rawAliases.split("|")) {
    const trimmed = part.trim();
    if (trimmed.length < 2 || trimmed.length > 70) continue;
    if (/^Q\d+$/.test(trimmed)) continue;
    const norm = normalizeKey(trimmed);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(trimmed);
    if (out.length >= 10) break;
  }

  return out;
}

function getTierForRank(rank, total) {
  if (total <= 1) return "common";
  const ratio = (rank - 1) / total;
  if (ratio < 0.2) return "common";
  if (ratio < 0.5) return "uncommon";
  if (ratio < 0.8) return "rare";
  return "deep";
}

function processBindings(bindings, overrides = {}, gem = null) {
  const byName = new Map();

  for (const row of bindings) {
    const name = row.itemLabel?.value?.trim() ?? "";
    const url = row.article?.value?.trim() ?? "";
    const sitelinks =
      Number.parseInt(row.sitelinks?.value ?? row.sl?.value ?? "0", 10) || 0;
    const desc = cleanDescription(row.itemDescription?.value ?? "");
    const aliases = cleanAliases(row.aliases?.value ?? "", name);

    if (!isValidEnglishWikiUrl(url)) continue;
    if (!isCleanAnswerLabel(name)) continue;
    if (!isSafeAnswer(name, desc)) continue;

    const norm = normalizeKey(name);
    if (!norm) continue;

    const existing = byName.get(norm);
    if (!existing || sitelinks > existing.sitelinks) {
      byName.set(norm, {
        name,
        aliases,
        desc,
        url: url.replace(/^http:\/\//, "https://"),
        sitelinks,
      });
    } else if (existing) {
      const merged = new Set(existing.aliases.map(normalizeKey));
      merged.add(norm);
      for (const a of aliases) {
        const an = normalizeKey(a);
        if (an && !merged.has(an) && existing.aliases.length < 10) {
          merged.add(an);
          existing.aliases.push(a);
        }
      }
      if (!existing.desc && desc) {
        existing.desc = desc;
      }
    }
  }

  const allSorted = [...byName.values()].sort(
    (a, b) => b.sitelinks - a.sitelinks || a.name.localeCompare(b.name)
  );

  const gemNorm = gem?.name ? normalizeKey(gem.name) : "";
  let capped = allSorted.slice(0, MAX_ANSWERS);
  if (gemNorm) {
    const inCapped = capped.some((e) => normalizeKey(e.name) === gemNorm);
    if (!inCapped) {
      const gemEntry = allSorted.find((e) => normalizeKey(e.name) === gemNorm);
      if (gemEntry) {
        capped = [...capped.slice(0, MAX_ANSWERS - 1), gemEntry];
      }
    }
  }

  const overrideMap = new Map();
  if (overrides && typeof overrides === "object") {
    for (const [key, val] of Object.entries(overrides)) {
      if (["common", "uncommon", "rare", "deep", "gem"].includes(val)) {
        overrideMap.set(normalizeKey(key), val);
      }
    }
  }

  const total = capped.length;
  return capped.map((entry, idx) => {
    const rank = idx + 1;
    const norm = normalizeKey(entry.name);
    let tier = getTierForRank(rank, total);
    if (overrideMap.has(norm)) {
      tier = overrideMap.get(norm);
    }
    const out = {
      name: entry.name,
      aliases: entry.aliases,
      desc: entry.desc,
      url: entry.url,
      rank,
      tier,
    };
    if (gemNorm && norm === gemNorm) {
      out.tier = "gem";
      if (gem.fact) {
        out.fact = String(gem.fact).trim();
      }
    }
    return out;
  });
}

async function runSparqlQuery(sparql) {
  const params = new URLSearchParams({ query: sparql, format: "json" });
  const requestUrl = `${ENDPOINT}?${params.toString()}`;

  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      const res = await fetch(requestUrl, {
        method: "GET",
        headers: {
          Accept: "application/sparql-results+json",
          "User-Agent": USER_AGENT,
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (
        res.status === 429 ||
        res.status === 502 ||
        res.status === 503 ||
        res.status === 504
      ) {
        const retryAfter = Number.parseInt(
          res.headers.get("retry-after") ?? "0",
          10
        );
        const waitMs = Math.max(retryAfter * 1000, attempt * 4000);
        console.warn(
          `  [HTTP ${res.status}] retrying in ${waitMs}ms (attempt ${attempt}/3)...`
        );
        await sleep(waitMs);
        continue;
      }

      if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
      }

      const json = await res.json();
      return json?.results?.bindings ?? [];
    } catch (err) {
      lastError = err;
      if (attempt < 3) {
        const waitMs = attempt * 3500;
        console.warn(
          `  [Error: ${err.message}] retrying in ${waitMs}ms (attempt ${attempt}/3)...`
        );
        await sleep(waitMs);
      }
    }
  }

  throw lastError ?? new Error("SPARQL query failed");
}

function buildSchedule(builtMeta) {
  const usable = builtMeta.filter((m) => m.count >= MIN_ANSWERS_WARNING);
  if (usable.length < PROMPTS_PER_DAY) return [];

  const byTopic = new Map();
  for (const item of usable) {
    const arr = byTopic.get(item.topic) ?? [];
    arr.push(item);
    byTopic.set(item.topic, arr);
  }

  for (const [topic, arr] of byTopic.entries()) {
    arr.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
    const interleaved = [];
    let lo = 0;
    let hi = arr.length - 1;
    while (lo <= hi) {
      interleaved.push(arr[lo++]);
      if (lo <= hi) interleaved.push(arr[hi--]);
    }
    byTopic.set(topic, interleaved);
  }

  const schedule = [];
  const totalDays = Math.floor(usable.length / PROMPTS_PER_DAY);

  for (let day = 0; day < totalDays; day++) {
    const availableTopics = [...byTopic.entries()]
      .filter(([, arr]) => arr.length > 0)
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

    if (availableTopics.length < PROMPTS_PER_DAY) {
      break;
    }

    const picked = [];
    for (let i = 0; i < PROMPTS_PER_DAY; i++) {
      const [, topicList] = availableTopics[i];
      picked.push(topicList.shift());
    }

    picked.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
    schedule.push(picked.map((p) => p.id));
  }

  return schedule;
}

async function rebuildScheduleFromDisk(allDefs) {
  const builtMeta = [];
  for (const def of allDefs) {
    const filePath = path.join(PROMPTS_OUT_DIR, `${def.id}.json`);
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.answers) && parsed.answers.length > 0) {
        builtMeta.push({
          id: parsed.id,
          topic: parsed.topic,
          count: parsed.answers.length,
        });
      }
    } catch {
      // Prompt not built yet
    }
  }

  const schedule = buildSchedule(builtMeta);
  await fs.writeFile(
    SCHEDULE_OUT_PATH,
    JSON.stringify(schedule, null, 2) + "\n",
    "utf8"
  );
  return { builtCount: builtMeta.length, days: schedule.length };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawSrc = await fs.readFile(SRC_PATH, "utf8");
  const allDefs = JSON.parse(rawSrc);

  if (!Array.isArray(allDefs) || allDefs.length === 0) {
    throw new Error("scripts/prompts-src.json must be a non-empty JSON array.");
  }

  await fs.mkdir(PROMPTS_OUT_DIR, { recursive: true });

  if (args.scheduleOnly) {
    const info = await rebuildScheduleFromDisk(allDefs);
    console.log(
      `Schedule rebuilt: ${info.days} days (${info.days * PROMPTS_PER_DAY} prompts scheduled from ${info.builtCount} files).`
    );
    return;
  }

  const targetDefs = allDefs.filter((def, idx) => {
    if (args.ids.length > 0) return args.ids.includes(def.id);
    if (args.from !== null && idx < args.from) return false;
    if (args.to !== null && idx > args.to) return false;
    return true;
  });

  console.log(
    `Building ${targetDefs.length} of ${allDefs.length} prompts (delay ${args.delayMs}ms between queries)...\n`
  );

  let queryCount = 0;
  const warnings = [];

  for (const def of targetDefs) {
    if (queryCount > 0) {
      await sleep(args.delayMs);
    }
    queryCount++;

    let answers = [];
    try {
      const bindings = await runSparqlQuery(def.sparql);
      answers = processBindings(bindings, def.overrides, def.gem);
    } catch (err) {
      console.error(`  ERROR [${def.id}]: ${err.message}`);
      warnings.push(`${def.id} ("${def.prompt}"): ERROR ${err.message}`);
    }

    const flag =
      answers.length < MIN_ANSWERS_WARNING ? "  <-- WARNING (<15 answers)" : "";
    const sample = answers
      .slice(0, 3)
      .map((a) => a.name)
      .join(", ");
    console.log(
      `  ${def.topic.padEnd(15)} | ${def.id.padEnd(28)} | ${String(
        answers.length
      ).padStart(3)} answers${flag}${sample ? ` [e.g. ${sample}]` : ""}`
    );

    if (answers.length < MIN_ANSWERS_WARNING) {
      warnings.push(
        `${def.id} ("${def.prompt}"): only ${answers.length} answers`
      );
    }

    const payload = {
      id: def.id,
      prompt: def.prompt,
      topic: def.topic,
      answers,
    };

    const outPath = path.join(PROMPTS_OUT_DIR, `${def.id}.json`);
    await fs.writeFile(
      outPath,
      JSON.stringify(payload, null, 2) + "\n",
      "utf8"
    );
  }

  const scheduleInfo = await rebuildScheduleFromDisk(allDefs);
  console.log("\n========================================");
  console.log(
    `Schedule written: public/data/schedule.json (${scheduleInfo.days} days from ${scheduleInfo.builtCount} prompt files)`
  );
  console.log(`Queries run: ${queryCount}`);
  if (warnings.length > 0) {
    console.log(`\nWARNINGS (${warnings.length}):`);
    for (const w of warnings) {
      console.log(`  WARNING: ${w}`);
    }
  } else {
    console.log("All processed prompts passed with >= 15 answers!");
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
