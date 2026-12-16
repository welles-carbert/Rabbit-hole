# Rabbit Hole: fix the answer lists (16 Dec 2026)

The matching is fixed (PR 4). What's left are the **lists themselves**: some famous answers aren't in them at all, so no matching can accept them. Found by playing and by `tools/check-lists.mjs`:

- **Missing famous answers:** Bigfoot (cryptids), Python (programming languages), Hermes (Greek gods), Freemasons (secret societies), Bloody Mary (urban legends), Grandfather paradox (paradoxes). The Wikidata queries are too narrow.
- **Wrong answers in lists:** Orson Welles and Neil Patrick Harris as magicians, Daniel Defoe and Graham Greene as spies. "stone-circles" is really "Name a famous archaeological site".
- **Empty lists:** art-forgers, outlaws, ufo-sightings (0 answers; not scheduled yet).
- **Duplicates:** heist-films has Getaway, The Criminal and The Heist twice.
- **Cut off at 400:** 12 lists. Already fixed in the builder (no cap); it needs a re-run.

**Before you paste:** merge PR 4 on GitHub first. Then make sure AI Studio is working from the latest GitHub code, or its next push could undo the new answer matching (`src/lib/match.ts`) and the live correction. I haven't confirmed how AI Studio Build syncs from GitHub, so check that the code it shows matches GitHub.

```
Fix the answer lists for Rabbit Hole. Don't change src/lib/match.ts, src/components/PromptCard.tsx or the tests in src/lib/match.test.ts. Those follow the rule book in content/prompts/rabbit-hole-rules.md.

1. In scripts/prompts-src.json, give every prompt a "mustInclude" list of 5 to 10 answers that any fan would expect (the famous ones). Make scripts/build-prompts.mjs stop with an error if any must-include answer is missing after the query runs.
2. Fix the queries so these are found: Bigfoot (cryptids), Python (programming languages), Hermes (Greek gods), Freemasons (secret societies), Bloody Mary (urban legends), Grandfather paradox (paradoxes). Usually the fix is to also include subclasses (wdt:P31/wdt:P279*) or a second class with UNION.
3. Tighten queries that let wrong answers in: magicians must have occupation magician or illusionist (not just appear in a magic film); spies must have occupation spy or intelligence officer. Rename "stone-circles" to "archaeological-sites" with the prompt "Name a famous archaeological site".
4. art-forgers, outlaws, ufo-sightings: fix their queries so each returns at least 15 real answers, or remove them.
5. Remove duplicate answers inside a list (keep the one with more sitelinks).
6. Make "npm test" also run "node tools/check-lists.mjs public/data" and fail on any ERROR.
7. Then run the build-prompts GitHub Action (Actions > build-prompts > Run workflow) so every list is rebuilt with no 400 cap.
```

After the Action finishes, tell me. I'll run the checker and play a full dig.
