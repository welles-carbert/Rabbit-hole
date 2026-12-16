# Rabbit Hole v2: the complete game (AI Studio prompt)

**Updated 15 Dec 2026, 11 PM: follows the rule book (rabbit-hole-rules.md), no cap on lists. Earlier: 14 Dec 9:35 PM: still rabbit-hole topics. Earlier: 9:20 PM (Welles: "played just like Krillion but in this different style").** It plays the way Krillion does: a daily set of quick "Name a ___" prompts, a timer, type any answer, and rarer answers score more. Rabbit Hole keeps its own look, names and extras: the pixel rabbit digging a shaft, feet instead of points, receipts with a source, and "Gem" answers.

**What stays different from Krillion (on purpose, so it's yours and not a clone):** soil and a rabbit instead of the ocean, feet and soil layers, our own tier names (Common, Uncommon, Rare, Deep, Gem), the source receipt on every answer, and Wikidata lists. Don't copy their name, tier names ("One in a Krillion", "Too Clever"), wording or look.

**Assumptions I made (change any in the block before you paste):**
- 7 prompts a day, 25 seconds each, same as Krillion. You can keep typing until you hit a valid answer or time runs out.
- Each day's prompts are mixed rabbit-hole topics (mysteries, spies, heists, hoaxes, lost places, cryptids, internet lore...), ordered easier to harder. Every list still comes complete from Wikidata.
- Rarity = how many language Wikipedias have a page on that answer (Wikidata "sitelinks"), plus my hand pass for overrides and gems.
- Lists are built by a script that runs as a free GitHub Action when you press Run. No backend. "% of players" comes later with a backend.
- First batch: 210 prompts (30 days). Target 500.

**Where to run it:** the same AI Studio **Build** chat. Push when done and tell me. I run the list builder, check every list, and do the hand pass.

```
Rebuild Rabbit Hole's gameplay to work like a fast daily "name a ___" rarity game. The rule book is content/prompts/rabbit-hole-rules.md: follow it exactly, and where this message and the rule book differ, the rule book wins. Keep the pixel look, colors, fonts, the rabbit and shaft art, the trust pages, the GitHub Pages build (vite base "./", output to docs/), and the typo-matching code in src/lib/match.ts. Replace the content system and the round flow as described below. Static only: no server, no API calls from the game at runtime.

1. THE DAILY DIG
- Every day everyone gets the same Dig #N (days since LAUNCH_DATE + 1): 7 prompts, each "Name a ___" about a rabbit-hole topic (see 7), mixed, ordered from easier to harder.
- The day's 7 prompts come from data/schedule.json. After the last scheduled day, loop from day 1.
- Also a Practice mode: random prompts from the whole bank, endless, doesn't count for the streak.

2. ONE PROMPT (fits a 390x844 phone screen, no scrolling)
- Shows: "3/7", a thin 25-second timer bar (no seconds number), the prompt in big text, and the input with a "Dig" button on the same row (Enter also digs). One small "Skip" text link. Nothing else tappable.
- Header: "RABBIT HOLE" and "Dig #N". The sound toggle lives in the How to play modal. Footer links are hidden during a round.
- The timer starts when the prompt appears and keeps running. The player can keep typing guesses until one is valid or time runs out.
- A guess that isn't on the list: a short shake and "Not in the files", the input clears, and the timer keeps going.
- Matching: normalize (lowercase, strip accents and punctuation, drop "the", "a" and "an"), then check the answer's name and every alias, then the existing fuzzy match. For a close typo (fuzzy match), accept it straight away; no "Did you mean" pop-up, it costs time.
- The first valid answer locks the prompt.

3. SCORING
- Tiers from the data file: Common +10 ft, Uncommon +25 ft, Rare +50 ft, Deep +85 ft, Gem +100 ft. Max per day 700 ft.
- The answer card also shows the rank: "#87 of 214 in the files" (1 = most famous).
- Time out or Skip = 0 ft.
- Total feet set the layer the rabbit ends in: Topsoil 0–59, Roots 60–139, Burrow 140–249, Bedrock 250–379, The Vault 380–519, The Core 520+.

4. ANSWER CARD (shows for 2.5 seconds then moves on by itself; tapping anywhere moves on sooner; only "Source" is a link)
- Tier badge and "+50 ft", the answer name, its one-line description, the rank line, and "Source" (Wikipedia, new tab).
- For a Gem: the hand-written fun fact and a "Gem" stamp.
- On a time-out or skip: "Time's up. People usually say: X, Y, Z" (the 3 most common).
- The rabbit drops down the shaft by the feet earned, with the existing thud animation.

5. END SCREEN
- "Dig #N · 310 ft · Bedrock" with the rabbit in its final layer. Share (main button), and Practice (small text link).
- Log: one row per prompt with the prompt, the player's answer, its tier and feet, and the deepest answer they could have given. Each row has an "All answers" toggle (collapsed) listing that prompt's full list by tier as plain text.
- Stats from localStorage: streak, best streak, digs played, deepest dig, average ft, and a small bar chart of the last 7 days.
- Share text:
  🐇 Rabbit Hole #N
  🟫🟨🟥⬛💎⬜🟫
  310 ft · Bedrock
  SITE_URL
  (one square per prompt: Common 🟫, Uncommon 🟨, Rare 🟥, Deep ⬛, Gem 💎, miss ⬜)

6. DATA FORMAT (the game reads these JSON files from docs/data/ at runtime)
- data/schedule.json: [["famous-hoaxes", "cryptids", ...7 ids], ...one array per day]
- data/prompts/cryptids.json:
  { "id": "cryptids", "prompt": "Name a cryptid", "topic": "Mysteries", "answers": [
    { "name": "Bigfoot", "aliases": ["sasquatch"], "desc": "ape-like creature in North American folklore", "url": "https://en.wikipedia.org/wiki/Bigfoot", "rank": 1, "tier": "common" } ] }
- Answers are sorted by rank. Tiers by rank within each prompt: top 20% common, next 30% uncommon, next 30% rare, last 20% deep. A gem is set by hand (see 7).

7. THE LIST BUILDER (runs once per batch, not in the game)
- scripts/prompts-src.json: the prompt definitions. Each one has id, prompt, topic, a Wikidata SPARQL query, and optional "overrides": { "Mothman": "common" } to pin a tier and "gem": { "name": "...", "fact": "one true sentence" } for one hand-picked answer worth 100 ft. Every query returns ?item, ?itemLabel, ?itemDescription, ?sitelinks (wikibase:sitelinks), the English Wikipedia article URL, and English aliases (skos:altLabel), grouped per item.
- scripts/build-prompts.mjs (Node 20, no extra packages): for each prompt, run the query against https://query.wikidata.org/sparql with the header "User-Agent: RabbitHoleBuilder/1.0 (https://github.com/welles-carbert/Rabbit-hole)". Wait 2 seconds between queries. Drop items with no English Wikipedia article. Rank by sitelinks (most first), assign tiers, apply overrides and the gem, keep every answer (no cap), and write public/data/prompts/*.json. Then build public/data/schedule.json: 7 prompts per day, no two from the same topic on one day, ordered by list size (bigger, easier lists first), and no prompt repeated until all have been used. Print a report: answers per prompt, and a WARNING for any prompt with fewer than 15 answers.
- .github/workflows/build-prompts.yml: a manually run workflow (workflow_dispatch) that runs the script, runs npm ci and npm run build, and commits public/data and docs/ back to main. Give it "permissions: contents: write".
- Write 210 prompts in prompts-src.json. The theme is RABBIT HOLES: every prompt is the kind of thing people fall down an internet rabbit hole about. Topics (spread evenly): mysteries and the unexplained (cryptids, UFO incidents, unexplained disappearances, undeciphered scripts, lost treasures), secrets and spies (declassified operations, spies, codes and ciphers, secret societies), crime and capers (heists, con artists, prison escapes, pirates, outlaws), strange history (hoaxes, forgeries, odd wars, mass hysterias, historic disasters, shipwrecks), lost and abandoned places (ghost towns, lost cities, abandoned places, micronations, underground cities), weird science and nature (extinct animals, deep-sea creatures, strange weather, space mysteries, failed space missions), internet and tech (lost media, internet memes, video game easter eggs, discontinued products, format wars), myths and culture (urban legends, mythical creatures, folklore monsters, famous curses).
- Every prompt must still be a closed set that Wikidata can list in full, usually through "instance of" a class (for example: instance of hoax, cryptid, UFO sighting, shipwreck, ghost town, heist, micronation, internet meme, lost film, legendary creature). Never a vague prompt that no list can cover. Every prompt must have at least 15 real answers.
- Conspiracy and legend prompts name the thing, never claim it's true: "Name a famous conspiracy theory" is fine; "Name a real alien encounter" is not. Nothing sexual, no gore or graphic crime detail, no hate groups, no living private people, no recent crimes (nothing in the last 20 years).

8. CLEANUP
- Remove the old content/approved/prompts.json flow, the "In this file" tier counts, the 4-tier dossier screen, the Clue button and the "Did you mean" pop-up. Keep content/prompts/ (my notes).
- Update How to play to the new rules in 4 short lines. Update the About page: "Every answer comes from Wikipedia and Wikidata. Rarity is based on how many language Wikipedias cover it, plus a hand-checked pass."
- Ad spots: one under the Start button on the home screen and one on the end screen below the stats, at least 150px from any button. None during play.
- Tests: write one test for every worked example (E1 to E15) in the rule book, named after it ("E2 surname alone matches"). Tests check the rule book's expected result, not whatever the code happens to do. Also make "npm test" run tools/check-lists.mjs on public/data and fail on any ERROR.
- Matching must follow rule book R3, including surnames alone for people (R3.3), the most famous answer winning a shared alias (R3.4), and ignoring aliases of 2 characters or fewer (R3.6).

Before you finish: confirm the prompt screen fits 390x844 with no scrolling, that the prompt screen has exactly 3 tappable things (input, Dig, Skip), that the timer keeps running while typing, and that the game runs with only the docs/ folder served.
```
