# Rabbit Hole v2: the complete game (AI Studio prompt)

**What changes:** the game becomes "one hole a day". There are 5 prompts on one theme, each narrower than the last, with typed answers and no timer. Answers come from complete lists built from Wikidata, so every real answer counts, and rarity comes from data instead of a guess. It replaces the 30 hand-written prompts.

**What survives:** the pixel look, the rabbit and shaft, typo matching, the receipts idea, the share grid, the streak, the trust pages and the GitHub Pages setup.

**Assumptions I made (change any in the block before you paste):**
- No timer. You get 3 tries per prompt, and the first real answer locks in. (Wordle has no timer. Krillion uses 25 seconds, and we want to feel calmer than that.)
- Rarity = how many language Wikipedias have a page on that answer (Wikidata "sitelinks"). More languages = more famous = common. It's free and comes in the same query, so there are no extra calls.
- The answer lists are built by a script that runs as a free GitHub Action when you click "Run". No backend.
- First batch: 30 holes (150 prompts, a month of days). The script makes more later; the target is 100 holes = 500 prompts.

**Where to run it:** the same AI Studio **Build** chat. Push when it's done and tell me. I run the GitHub Action, check every hole's list, and fix what comes back thin.

```
Rebuild Rabbit Hole's gameplay around "one hole a day". Keep the pixel look, colors, fonts, the rabbit and shaft art, the trust pages, the GitHub Pages build (vite base "./", output to docs/), and the typo-matching code in src/lib/match.ts. Replace the content system and the round flow as described below. Static only: no server, no API calls from the game at runtime.

1. THE DAILY HOLE
- Each day has one hole: a theme with 5 prompts that go from broad to narrow, like digging down. Example "Space": Name a planet → Name a moon of Jupiter or Saturn → Name a NASA mission → Name an astronaut → Name a person who has walked on the Moon.
- The 5 levels are named Topsoil, Roots, Burrow, Bedrock, The Vault. Each prompt is one level.
- Hole N is the day's file number (days since LAUNCH_DATE + 1). Holes play in order from data/holes/index.json; after the last one, loop from hole 1.

2. ONE PROMPT (fits a 390x844 phone screen, no scrolling)
- Shows: "Topsoil · 1/5", the prompt in big text, the input with a "Dig" button on the same row (Enter also digs), and a small "Give up" text link under it. Nothing else tappable. No timer.
- Header: "RABBIT HOLE", "Hole #N", and the hole's theme name. The sound toggle lives in the How to play modal. Footer links are hidden during a round.
- The player has 3 tries. A try is used only by a guess that isn't on the list. Show "Not in the files" with a short shake and 3 small pips for tries left.
- Matching: normalize (lowercase, strip accents and punctuation, drop "the", "a" and "an"), then check the answer's name and every alias, then the existing fuzzy match with "Did you mean ___?" (Yes / No). Yes/No don't use a try.
- If the guess is a real answer that already showed up in an earlier level of today's hole, accept it normally.
- After the 2nd miss, show one clue line under the input: the most common answer with its letters masked, like "J _ _ _ _ _ _ (common)".

3. SCORING
- The first valid answer locks the level. Points by its tier in that prompt's list: common 10 ft, uncommon 25 ft, rare 50 ft, deep 100 ft. Max per day 500 ft.
- Tiers come from the data file (see 6). Also show the answer's rank: "#87 of 214 in the files" (1 = most famous).
- 3 misses or Give up = 0 ft for that level, and the hole continues to the next level.

4. ANSWER CARD (one screen; only "Source" and "Next" are tappable)
- Tier badge and "+50 ft", the answer name, its one-line description from the data, the rank line, and "Source" (the Wikipedia link, new tab).
- One plain-text line: "Deepest answer: ___ (#214 of 214)".
- On a miss: "The files had 214 answers. People usually say: X, Y, Z" (the 3 most common), then Next.
- The rabbit drops down the shaft by the feet earned, with the existing thud animation.

5. END SCREEN
- "Hole #N · Space · 235 ft". Below it, the 5-level bar with the rabbit's final level, Share (main button), and "Replay this hole" (small text link; practice that doesn't count for the streak).
- Log: one row per level with the prompt, the player's answer, its tier and feet. Each row has an "All answers" toggle (collapsed) that lists that prompt's full list by tier, as plain text.
- Stats from localStorage: streak, best streak, holes played, deepest dig, average ft.
- "Past holes": a list of earlier holes, playable as practice (no streak). This is how people keep playing after the daily.
- Share text:
  🐇 Rabbit Hole #N · Space
  🟫🟨🟥⬛⬜
  235 ft
  SITE_URL
  (one square per level: common 🟫, uncommon 🟨, rare 🟥, deep ⬛, miss ⬜)

6. DATA FORMAT (the game reads these JSON files from docs/data/ at runtime)
- data/holes/index.json: [{ "n": 1, "id": "space", "theme": "Space" }, ...]
- data/holes/space.json:
  { "id": "space", "theme": "Space", "levels": [
    { "level": "Topsoil", "prompt": "Name a planet", "answers": [
      { "name": "Mars", "aliases": ["red planet"], "desc": "fourth planet from the Sun", "url": "https://en.wikipedia.org/wiki/Mars", "rank": 3, "tier": "common" } ] } ] }
- Answers are sorted by rank. Tiers by rank within each prompt: top 20% common, next 30% uncommon, next 30% rare, last 20% deep.
- Hand overrides: a level in holes-src.json may have "overrides": { "Pluto": "common" } to pin an answer's tier, and "gem": { "name": "...", "fact": "one true sentence" } for one hand-picked deep answer per level. A gem always scores 100 ft and its answer card shows the fact with a small "Gem" stamp. The builder applies overrides after ranking.

7. THE LIST BUILDER (runs once per batch, not in the game)
- scripts/holes-src.json: the hole definitions. Each hole has id, theme, and 5 levels, each with a prompt and a Wikidata SPARQL query. Every query returns ?item, ?itemLabel, ?itemDescription, ?sitelinks (wikibase:sitelinks), the English Wikipedia article URL, and English aliases (skos:altLabel), grouped per item.
- scripts/build-holes.mjs (Node 20, no extra packages): for each level, run the query against https://query.wikidata.org/sparql with the header "User-Agent: RabbitHoleBuilder/1.0 (https://github.com/welles-carbert/Rabbit-hole)". Wait 2 seconds between queries. Drop items with no English Wikipedia article. Rank by sitelinks (most first), assign tiers, cap at 400 answers, and write data/holes/*.json and index.json into public/data/. Print a report: answers per level, and a WARNING for any level with fewer than 15 answers.
- .github/workflows/build-holes.yml: a manually run workflow (workflow_dispatch) that runs the script, runs npm ci and npm run build, and commits public/data and docs/ back to main. Give it "permissions: contents: write".
- Write 30 holes in holes-src.json. Each prompt must be a closed set (a complete list exists: countries, planets, Pokémon, US presidents, dog breeds, Beatles songs, Olympic host cities, chemical elements, NBA teams, Disney animated films). Never open-ended prompts like "Name a famous hoax". Every level must have at least 15 real answers. Mix themes: space, animals, geography, history, music, film, sport, food, science, games, inventions, art. Nothing sexual, no gore, no hate groups, no living private people.

8. CLEANUP
- Remove the old content/approved/prompts.json flow, the old "In this file" tier counts, the 4-tier dossier screen and the Clue button. Keep content/prompts/ (my notes).
- Update How to play to the new rules in 4 short lines. Update the About page: "Every answer comes from Wikipedia and Wikidata. Rarity is based on how many language Wikipedias cover it."
- Ad spots: keep one under the Start button on the home screen and one on the end screen below the stats, at least 150px from any button. None during play.
- Update the tests in src/lib for the new matching and scoring rules.

Before you finish: confirm the prompt screen and the answer card don't scroll at 390x844, that the prompt screen has exactly 3 tappable things (input, Dig, Give up), and that the game runs with only the docs/ folder served.
```
