#!/usr/bin/env node
/**
 * Rabbit Hole v2 — Static Hole Builder (Node 20+, zero extra packages).
 *
 * Reads hole definitions from scripts/holes-src.json, runs each level's
 * Wikidata SPARQL query against https://query.wikidata.org/sparql, ranks
 * answers by sitelinks (most language Wikipedias = most famous), assigns
 * tiers (20% common / 30% uncommon / 30% rare / 20% deep), caps at 400
 * answers per level, and writes public/data/holes/*.json + index.json.
 *
 * Usage:
 *   node scripts/build-holes.mjs                # build all holes
 *   node scripts/build-holes.mjs --hole space   # build one hole
 *   node scripts/build-holes.mjs --from 0 --to 9
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const SRC_PATH = path.join(__dirname, "holes-src.json");
const OUT_DIR = path.join(ROOT_DIR, "public", "data", "holes");

const ENDPOINT = "https://query.wikidata.org/sparql";
const USER_AGENT =
  "RabbitHoleBuilder/1.0 (https://github.com/welles-carbert/Rabbit-hole)";
const DEFAULT_DELAY_MS = 2000;
const MAX_ANSWERS = 400;
const MIN_ANSWERS_WARNING = 15;
const LEVEL_NAMES = ["Topsoil", "Roots", "Burrow", "Bedrock", "The Vault"];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseArgs(argv) {
  const args = {
    holeIds: [],
    from: null,
    to: null,
    delayMs: DEFAULT_DELAY_MS,
  };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--hole" && argv[i + 1]) {
      args.holeIds.push(argv[++i]);
    } else if (token === "--from" && argv[i + 1]) {
      args.from = Number.parseInt(argv[++i], 10);
    } else if (token === "--to" && argv[i + 1]) {
      args.to = Number.parseInt(argv[++i], 10);
    } else if (token === "--delay" && argv[i + 1]) {
      args.delayMs = Math.max(2000, Number.parseInt(argv[++i], 10) || DEFAULT_DELAY_MS);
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
  if (trimmed.length < 2 || trimmed.length > 90) return false;
  if (/^Q\d+$/.test(trimmed)) return false;
  if (/^(List of |Category:|Template:|Portal:|Wikipedia:|Index of )/i.test(trimmed)) {
    return false;
  }
  if (/disambiguation/i.test(trimmed)) return false;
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

function processBindings(bindings) {
  const byName = new Map();

  for (const row of bindings) {
    const name = row.itemLabel?.value?.trim() ?? "";
    const url = row.article?.value?.trim() ?? "";
    const sitelinks = Number.parseInt(row.sitelinks?.value ?? "0", 10) || 0;
    const desc = cleanDescription(row.itemDescription?.value ?? "");
    const aliases = cleanAliases(row.aliases?.value ?? "", name);

    if (!isValidEnglishWikiUrl(url)) continue;
    if (!isCleanAnswerLabel(name)) continue;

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
      // Merge extra aliases if duplicate label appeared across items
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

  const sorted = [...byName.values()]
    .sort((a, b) => b.sitelinks - a.sitelinks || a.name.localeCompare(b.name))
    .slice(0, MAX_ANSWERS);

  const total = sorted.length;
  return sorted.map((entry, idx) => {
    const rank = idx + 1;
    return {
      name: entry.name,
      aliases: entry.aliases,
      desc: entry.desc,
      url: entry.url,
      rank,
      tier: getTierForRank(rank, total),
    };
  });
}

async function runSparqlQuery(sparql) {
  const params = new URLSearchParams({ query: sparql, format: "json" });
  const requestUrl = `${ENDPOINT}?${params.toString()}`;

  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 55000);
      const res = await fetch(requestUrl, {
        method: "GET",
        headers: {
          Accept: "application/sparql-results+json",
          "User-Agent": USER_AGENT,
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) {
        const retryAfter = Number.parseInt(res.headers.get("retry-after") ?? "0", 10);
        const waitMs = Math.max(retryAfter * 1000, attempt * 4000);
        console.warn(`  [HTTP ${res.status}] retrying in ${waitMs}ms (attempt ${attempt}/3)...`);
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
        console.warn(`  [Error: ${err.message}] retrying in ${waitMs}ms (attempt ${attempt}/3)...`);
        await sleep(waitMs);
      }
    }
  }

  throw lastError ?? new Error("SPARQL query failed");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawSrc = await fs.readFile(SRC_PATH, "utf8");
  const allHoles = JSON.parse(rawSrc);

  if (!Array.isArray(allHoles) || allHoles.length === 0) {
    throw new Error("scripts/holes-src.json must be a non-empty JSON array.");
  }

  await fs.mkdir(OUT_DIR, { recursive: true });

  // Determine which holes to build in this invocation
  const targetHoles = allHoles.filter((hole, index) => {
    if (args.holeIds.length > 0) {
      return args.holeIds.includes(hole.id);
    }
    if (args.from !== null && index < args.from) return false;
    if (args.to !== null && index > args.to) return false;
    return true;
  });

  if (targetHoles.length === 0) {
    console.log("No matching holes selected.");
    return;
  }

  console.log(
    `Building ${targetHoles.length} of ${allHoles.length} holes (delay ${args.delayMs}ms between queries)...\n`
  );

  let queryCount = 0;
  const warnings = [];
  const summaryLines = [];

  for (const hole of targetHoles) {
    console.log(`=== Hole: ${hole.id} (${hole.theme}) ===`);
    const builtLevels = [];

    if (!Array.isArray(hole.levels) || hole.levels.length !== 5) {
      throw new Error(`Hole "${hole.id}" must define exactly 5 levels.`);
    }

    for (let i = 0; i < hole.levels.length; i++) {
      const def = hole.levels[i];
      const levelName = def.level || LEVEL_NAMES[i];

      if (queryCount > 0) {
        await sleep(args.delayMs);
      }
      queryCount++;

      let answers = [];
      try {
        const bindings = await runSparqlQuery(def.sparql);
        answers = processBindings(bindings);
      } catch (err) {
        console.error(`  ERROR [${hole.id} / ${levelName}]: ${err.message}`);
        warnings.push(`${hole.id} · ${levelName} ("${def.prompt}"): ERROR ${err.message}`);
      }

      const flag = answers.length < MIN_ANSWERS_WARNING ? "  <-- WARNING (<15 answers)" : "";
      const sample = answers
        .slice(0, 3)
        .map((a) => a.name)
        .join(", ");
      const line = `  ${levelName.padEnd(9)} | ${String(answers.length).padStart(3)} answers | ${def.prompt}${flag}${sample ? ` [e.g. ${sample}]` : ""}`;
      console.log(line);
      summaryLines.push(`${hole.id}:${levelName}=${answers.length}${flag ? " WARNING" : ""}`);

      if (answers.length < MIN_ANSWERS_WARNING) {
        warnings.push(`${hole.id} · ${levelName} ("${def.prompt}"): only ${answers.length} answers`);
      }

      builtLevels.push({
        level: levelName,
        prompt: def.prompt,
        answers,
      });
    }

    const outPayload = {
      id: hole.id,
      theme: hole.theme,
      levels: builtLevels,
    };

    const outPath = path.join(OUT_DIR, `${hole.id}.json`);
    await fs.writeFile(outPath, JSON.stringify(outPayload, null, 2) + "\n", "utf8");
    console.log(`  Wrote ${path.relative(ROOT_DIR, outPath)}\n`);
  }

  // Always write full index.json covering all holes defined in holes-src.json that exist on disk
  const indexEntries = [];
  for (let i = 0; i < allHoles.length; i++) {
    const hole = allHoles[i];
    const filePath = path.join(OUT_DIR, `${hole.id}.json`);
    try {
      await fs.access(filePath);
      indexEntries.push({
        n: indexEntries.length + 1,
        id: hole.id,
        theme: hole.theme,
      });
    } catch {
      // Hole not yet generated on disk
    }
  }

  const indexPath = path.join(OUT_DIR, "index.json");
  await fs.writeFile(indexPath, JSON.stringify(indexEntries, null, 2) + "\n", "utf8");

  console.log("========================================");
  console.log(`Index written: ${path.relative(ROOT_DIR, indexPath)} (${indexEntries.length} holes)`);
  console.log(`Queries run: ${queryCount}`);
  if (warnings.length > 0) {
    console.log(`\nWARNINGS (${warnings.length}):`);
    for (const w of warnings) {
      console.log(`  WARNING: ${w}`);
    }
  } else {
    console.log("All processed levels passed with >= 15 answers!");
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
