// Checks every answer list against the rule book (content/prompts/rabbit-hole-rules.md, R4).
// Run: node tools/check-lists.mjs   (exit code 1 if any ERROR)
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "public/data");
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".json") && !["index.json", "schedule.json"].includes(f)) files.push(p);
  }
})(root);

// Every { prompt, answers } object in a file, for both the holes and the prompts formats.
function lists(json) {
  if (Array.isArray(json.levels)) return json.levels;
  if (Array.isArray(json.answers)) return [json];
  return [];
}
const norm = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ").replace(/^(the|a|an) /, "").replace(/\s+/g, " ").trim();

let errors = 0, warnings = 0, prompts = 0, answers = 0;
const err = (where, msg) => { errors++; console.log(`ERROR  ${where}: ${msg}`); };
const warn = (where, msg) => { warnings++; console.log(`warn   ${where}: ${msg}`); };

for (const file of files) {
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  for (const L of lists(json)) {
    prompts++;
    const where = `${path.basename(file)} "${L.prompt}"`;
    const A = L.answers;
    answers += A.length;
    if (A.length < 15) err(where, `only ${A.length} answers (R4.6 needs 15)`);
    if (A.length === 400) warn(where, `exactly 400 answers: looks capped, real answers may be cut (R4.1)`);
    const names = new Map();
    for (const a of A) {
      const n = norm(a.name);
      if (names.has(n)) err(where, `duplicate answer "${a.name}"`);
      names.set(n, a);
      if (!a.url || !a.url.startsWith("https://en.wikipedia.org/wiki/")) err(where, `"${a.name}" has no English Wikipedia link (R4.5)`);
      if (!a.desc) warn(where, `"${a.name}" has no description (R4.5)`);
      if (/^Q\d+$/.test(a.name)) err(where, `"${a.name}" is a raw Wikidata id`);
    }
    // Ambiguous aliases (R3.4) and tiny aliases (R3.6)
    const aliasOwners = new Map();
    for (const a of A) for (const al of a.aliases || []) {
      const n = norm(al);
      if (n.length <= 2) continue;
      if (names.has(n) && names.get(n) !== a) warn(where, `alias "${al}" of "${a.name}" is another answer's name (R3.4)`);
      aliasOwners.set(n, [...(aliasOwners.get(n) || []), a.name]);
    }
    let shared = 0;
    for (const [, owners] of aliasOwners) if (owners.length > 1) shared++;
    if (shared) warn(where, `${shared} aliases point to more than one answer (R3.4: most famous wins)`);
    // Ranks and tiers (R4.2, R4.3)
    for (let i = 1; i < A.length; i++) if (A[i].rank < A[i - 1].rank) { err(where, "answers not sorted by rank"); break; }
    const t = { common: 0, uncommon: 0, rare: 0, deep: 0 };
    for (const a of A) if (a.tier in t) t[a.tier]++;
    if (A.length >= 20 && t.common === 0) err(where, "no Common answers");
    // Must-include checks, if the prompt lists them
    for (const m of L.mustInclude || []) if (!names.has(norm(m))) err(where, `missing must-include answer "${m}"`);
  }
}
console.log(`\n${prompts} prompts, ${answers} answers, ${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
