# Rabbit Hole: fixes before real players (playtest 13 Dec 2026)

**Verdict:** the idea and the look are good enough for real players. The game itself isn't ready yet. Three things would make a new player quit on day one: right answers marked wrong, a perfect round that only reaches "Topsoil", and the same prompts every day. Fix those three and it's playable.

**Where to run these:** in the AI Studio **Build** chat where you made the game. The game is already a React app, so keep it in Build. Rebuilding it in Chat mode would throw away work. Run one prompt at a time, push, and tell me. I check each push before the next.

Order: 1, then 2, then 3. Prompt 1 is the big one.

---

## Prompt 1: more answers and more prompts

```
The answer lists are too short. Players type obvious correct answers and get told they're wrong (for "Name a famous inventor", Gutenberg, James Watt and Eli Whitney are all rejected). Fix the content in content/approved/prompts.json:

1. Expand every existing prompt to 30 to 40 answers. Keep the answers that are there. Include every obvious answer a normal adult would type first. Tiers: common 6 to 8, uncommon 8 to 10, rare 8 to 10, deep 6 to 10.
2. Add 17 new prompts, for 30 total. Use these from my topic list: famous-heists, unsolved-mysteries, vanished-people, hoaxes, con-artists, cryptids, ufo-cases, urban-legends, lost-treasures, weird-wars, famous-rivalries, extinct-animals, strange-animals, abandoned-places, famous-flops, internet-mysteries, famous-brands-origins. Each one is "Name a ___" with 30 to 40 answers.
3. Every answer keeps the same fields: text, aliases (last names alone, short forms, common misspellings, lowercase), tier, fact (one true surprising sentence, max 30 words), source (the exact English Wikipedia article URL). Only include facts you are sure of. If you are not sure of a source URL, leave that answer out.
4. Reword the answer "Chess anal beads cheating scandal" to "Carlsen–Niemann chess cheating controversy" and keep its fact clean. Nothing sexual anywhere: ads get limited on that.
5. Set "status" to "draft" at the top of the file. I'll source-check every answer before it goes live.
Do not change any code in this step.
```

---

## Prompt 2: make the dig feel good

```
Two changes to how the game feels. Don't change anything else.

1. Depth layers: right now a player who gets all 8 right with common answers reaches 80 ft, which is still "Topsoil". That feels like losing. Change the layers to: Topsoil 0–39 ft, Roots 40–99, Burrow 100–179, Bedrock 180–279, The Vault 280–399, Eyes Only 400+. Keep the feet per tier (10/25/50/100). Update the layer bar, the How to Play table, the end screen and the share text to match.
2. Timer: raise PROMPT_TIMER_SECONDS from 30 to 45. On a phone, 30 seconds is barely enough to think and type.
```

---

## Prompt 3: cleanup and ready to deploy

```
Clean up the game so it's ready to go live on GitHub Pages. Don't change the look.

1. End screen: remove the "Collected Answer Data" box and the "Inspect Data" button and export. That's a developer tool, and players shouldn't see it. Keep saving unmatched guesses to localStorage silently.
2. End screen: remove "Pull New File". Keep "Replay Same File" (practice, doesn't count for the streak).
3. When the timer runs out, the log should say "Time's up", not "Skipped (Miss)".
4. Answer screen: remove the "Deepest answers in the files" block under the breakdown. Those answers are already in the breakdown, so they show twice.
5. Layer bar on small phones (375px wide): the names get cut off ("Bedro…", "The V…"). Make them fit: shorter font size or two lines, no ellipsis.
6. src/config.ts: set SITE_URL to "https://welles-carbert.github.io/Rabbit-hole/" and CONTACT_EMAIL to "{{CONTACT_EMAIL}}". The share text must use SITE_URL. rabbithole.game is not my domain.
7. Remove server leftovers: the express, @google/genai and dotenv packages, @types/express, .env.example, and the server capability in metadata.json. Fix package.json so "npm install" works with no peer-dependency errors (the esbuild version clashes with vite 8). Rename the package from "react-example" to "rabbit-hole".
8. GitHub Pages: set vite base to "./" and make "npm run build" output to docs/ instead of dist/. Add a docs/.nojekyll file. Commit the built docs/ folder.
9. Add real pages for About, Privacy and Contact as plain HTML files in public/ (about.html, privacy.html, contact.html) so they get their own URLs for AdSense. Copy the text from the in-app About and Privacy views. Link them in the footer. Contact uses {{CONTACT_EMAIL}}. No ads on these pages.
```

After Prompt 3, I check it, then you turn on Settings > Pages > main /docs and it's live.

---

## What's already good (don't touch)
- The pixel look, the shaft and the rabbit. It looks like a real game, not an AI template.
- The first screen explains the game in one line, and How to play is clear.
- Typo matching works ("Iran-Conta" counted as Iran-Contra) and aliases work.
- The receipts (fact + source) are the best part and make it different from other daily games.
- Daily file number, streak and the spoiler-free share text are all there.
- No console errors, and the tests pass.
