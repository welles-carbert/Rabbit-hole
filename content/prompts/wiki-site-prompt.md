# Rabbit Hole wiki site: AI Studio prompt

**Who would search for it:** Someone who just heard about a strange story, mystery or piece of internet lore and types "what happened to ___", "is ___ real" or "___ explained". They stay because each page goes deeper (Surface, Deep, Vault) and links to the next hole they can fall into.

**What it builds:** Rabbit Hole: The Files, a separate wiki site with its own repo. The game links to the wiki and the wiki links back to the game. A hub page, one page per topic, and the trust pages. Each topic page is built from a topic file made with Prompt B in `rabbit-hole-wiki.md`.

**Assumptions I made (change any in the block before you paste):**
- It is its own site in its own repo, suggested name `rabbit-hole-files`, live at https://welles-carbert.github.io/rabbit-hole-files/ until it gets a domain. (Welles, 2026-12-11: separate wiki, game and wiki point to each other.)
- The game's address is a placeholder, {{GAME_URL}}, filled in at the domain step.
- Working name is "Rabbit Hole: The Files", to match the game's "File #12". Easy to rename later.
- Look: the game's colors and pixel font for headings only, with body text on a light paper background so long pages are easy to read.
- Use topic files I've already source-checked (from `content/approved/`) when you can. Unchecked files work for a draft, but they have to be checked before launch.

## How to start it

1. Open a new chat in Google AI Studio. Use the normal **Chat** screen, not **Build**. Build makes a React app, and the wiki should be plain pages.
2. Attach `site-kit/site-kit.zip` and 3 to 10 topic `.json` files.
3. Paste the block from `site-kit/master-prompt.md` into **System instructions**.
4. Paste the block below into the chat.
5. It replies with a plan. Change anything, or type `go`. If a reply gets cut off, type `continue`.
6. Make a new public GitHub repo named `rabbit-hole-files`, push the files with their `docs/` paths, and tell me. I review them. Then turn on Settings > Pages > main /docs.

```
IDEA: "Rabbit Hole: The Files", a separate wiki site for my game Rabbit Hole, a daily trivia game where rarer answers drop a pixel rabbit deeper underground. The game lives on its own site at {{GAME_URL}}. Every page of the wiki links to the game, and the game links back here. Each page covers one rabbit-hole topic (strange history, unsolved mysteries, internet lore, weird science, odd true stories, famous people and things) and reads like digging down: Surface, then Deep, then the Vault. Readers should finish one page and fall into the next.

INPUT: I attached topic files in JSON. Each one has "slug", "game" and "wiki". Build one page per file from its "wiki" part. The "game" part is for the game; on the page, use only its answer list for a short "Can you name one?" box (see below). Use only the text and sources in the files. Do not add facts of your own. If a section or claim has the source "UNSURE", or no source, leave it out of the page and list it under Unverified items in NOTES-before-launch.md. If a file breaks the JSON shape, skip it and tell me which one.

PAGES
- docs/index.html: the hub. A short intro (2 to 3 sentences), then topics grouped by category, each with its title and hook. A "Play today's file" link to the game at {{GAME_URL}} near the top.
- docs/SLUG.html: one page per topic file, in this order:
  1. Title, the hook as the subtitle, and a small depth bar (Surface / Deep / Vault) that shows where the reader is as they scroll.
  2. SURFACE: the surface text.
  3. Can you name one?: the game prompt, then 3 common answers shown and the rest counted ("plus 27 more in the files, from common to deep cuts"), and a button "Play today's file" linking to {{GAME_URL}}. Do not list every answer; the game needs them to stay a challenge.
  4. DEEP: each deep section with its heading.
  5. What people believe vs. what's verified: a two-column table (Claim | What the evidence shows) from believed_vs_verified. Leave the whole section out if the list is empty.
  6. THE VAULT: each vault entry, inside a <details> block with the summary "Open the Vault". It stays in the page HTML so search engines can read it.
  7. Fell in from here?: links to the topics in fell_in_from. If a linked topic has no page yet, show it as plain text, not a dead link.
  8. Sources: every source used on the page, numbered, each with the section it supports. Sources open in a new tab with rel="noopener".
- docs/assets/wiki.css and docs/assets/wiki.js for the style and the depth bar.
- Header on every page: the site name (links to the hub), "All files" (the hub), "Play the game" ({{GAME_URL}}), About. Footer: trust pages plus "Play Rabbit Hole" ({{GAME_URL}}).
- Trust pages at docs/ (about, contact, disclosure, privacy) from the kit's base, written for this wiki. About says it is the companion to the Rabbit Hole game, that every claim links to a source, and that readers can email corrections. Privacy says the site keeps no accounts and that ads may use cookies.
- docs/sitemap.xml and docs/robots.txt listing every page.
- No upload, paste or build tool pages. The site is only the finished pages.

LOOK FOR THIS SITE (replaces the kit's white style for this site only)
- Page background #21150D (dark soil). Reading area is a paper card #F4EBD9 with ink text #1A1612, max width about 720px, line height 1.65, system fonts at 18px.
- Headings and the depth bar use the "Press Start 2P" pixel font from Google Fonts (the game already uses it; this one font is allowed). Body text stays in system fonts.
- Section labels change shade as you go down: Surface #5C3D24, Deep #343438, Vault #1D1E22, with the stamp red #C0392B as the one accent for links and buttons.
- Flat, no gradients, no glow, no emoji, no rows of icon cards. Small pixel touches only: square corners, a 2px solid border, a hard 3px offset shadow on buttons.

MONEY
- AD SPOTs on topic pages: one after SURFACE, one after DEEP, one before Sources. Never inside a section, the table or the Vault, never right next to a button. Keep 150px between any ad spot and the "Play today's file" button. One AD SPOT on the hub between category groups. Trust pages have no ads.
- No affiliate links on this site for now. Keep disclosure.html anyway so it's ready.

SAFETY AND HONESTY
- For mysteries, conspiracies and legends, the page always says what people claim and what the evidence shows. Never state a claim as fact.
- Nothing sexual, no gore, no medical or legal advice. If a topic file has any, leave that part out and say so at the end.
- Every page: title, meta description (from the hook), canonical tag, Open Graph tags, and JSON-LD Article schema with the page's sources in "citation".

SITE_URL is https://welles-carbert.github.io/rabbit-hole-files/. Leave {{CONTACT_EMAIL}} and {{GAME_URL}} as they are. Do not copy any existing wiki or site.
```

---

## Follow-up: convert the version you already built

Paste this into the same AI Studio chat where you built the wiki.

```
Change of plan: the wiki is now its own website, "Rabbit Hole: The Files", in its own repo. The game is a separate site at {{GAME_URL}}. Rewrite the files you made to fit that, and give me every changed file in full:

1. Move everything from docs/wiki/ up into docs/. The hub becomes docs/index.html, topic pages become docs/SLUG.html, and wiki.css and wiki.js go in docs/assets/. Fix every link, asset path, canonical tag, Open Graph URL and JSON-LD URL to match. SITE_URL is https://welles-carbert.github.io/rabbit-hole-files/
2. Every "Play today's file" link and button goes to {{GAME_URL}}. Add "Play the game" to the header and "Play Rabbit Hole" to the footer, both to {{GAME_URL}}. Keep the 150px gap between any ad spot and these buttons.
3. Delete the Build Docs page and anything that uploads, pastes or builds files. The live site is only the finished pages. List every file I should delete.
4. Rewrite the trust pages for this wiki only. About: the companion wiki to the Rabbit Hole game, every claim links to a source, readers can email corrections. Privacy: no accounts, ads may use cookies. Remove anything about the game saving stats.
5. Update sitemap.xml and robots.txt to the new paths.
6. The six topic pages were written without topic files, so their facts came from you. In NOTES-before-launch.md, list each of the six pages under "Unverified items: needs a source check before launch". Do not change their wording otherwise.
Leave {{CONTACT_EMAIL}} and {{GAME_URL}} as they are.
```

## The game's link back to the wiki

When the game gets its next round of fixes, add this to the request: "Add a 'Read the files' link to the footer and to the end screen, pointing to {{WIKI_URL}}. On each answer's receipt card, if the wiki has a page for that prompt's topic, add 'Go deeper in the Files' linking to it." I'll fill in both addresses at the domain step.
