# Rabbit Hole wiki site: AI Studio prompt

**Who would search for it:** Someone who just heard about a strange story, mystery or piece of internet lore and types "what happened to ___", "is ___ real" or "___ explained". They stay because each page goes deeper (Surface, Deep, Vault) and links to the next hole they can fall into.

**What it builds:** the wiki part of Rabbit Hole, in the same repo as the game. A hub page, one page per topic, and the trust pages. Each topic page is built from a topic file made with Prompt B in `rabbit-hole-wiki.md`.

**Assumptions I made (change any in the block before you paste):**
- It lives at `/wiki/` on the same site as the game. Same reader, so the same site. The wiki also gives AdSense the written content a game alone lacks.
- Working name for the wiki section is "The Files", to match the game's "File #12". Easy to rename later.
- Look: the game's colors and pixel font for headings only, with body text on a light paper background so long pages are easy to read.
- Use topic files I've already source-checked (from `content/approved/`) when you can. Unchecked files work for a draft, but they have to be checked before launch.

## How to start it

1. Open a new chat in Google AI Studio. Use the normal **Chat** screen, not **Build**. Build makes a React app, and the wiki should be plain pages.
2. Attach `site-kit/site-kit.zip` and 3 to 10 topic `.json` files.
3. Paste the block from `site-kit/master-prompt.md` into **System instructions**.
4. Paste the block below into the chat.
5. It replies with a plan. Change anything, or type `go`. If a reply gets cut off, type `continue`.
6. Upload the files to the rabbit-hole repo, keeping the `docs/` paths, and tell me. I finalize them and connect the wiki to the game.

```
IDEA: The wiki for my game Rabbit Hole, a daily trivia game where rarer answers drop a pixel rabbit deeper underground. The wiki section is called "The Files". Each page covers one rabbit-hole topic (strange history, unsolved mysteries, internet lore, weird science, odd true stories, famous people and things) and reads like digging down: Surface, then Deep, then the Vault. Readers should finish one page and fall into the next.

INPUT: I attached topic files in JSON. Each one has "slug", "game" and "wiki". Build one page per file from its "wiki" part. The "game" part is for the game; on the page, use only its answer list for a short "Can you name one?" box (see below). Use only the text and sources in the files. Do not add facts of your own. If a section or claim has the source "UNSURE", or no source, leave it out of the page and list it under Unverified items in NOTES-before-launch.md. If a file breaks the JSON shape, skip it and tell me which one.

PAGES
- docs/wiki/index.html: the hub. A short intro (2 to 3 sentences), then topics grouped by category, each with its title and hook. A "Play today's file" link to the game at ../ near the top.
- docs/wiki/SLUG.html: one page per topic file, in this order:
  1. Title, the hook as the subtitle, and a small depth bar (Surface / Deep / Vault) that shows where the reader is as they scroll.
  2. SURFACE: the surface text.
  3. Can you name one?: the game prompt, then 3 common answers shown and the rest counted ("plus 27 more in the files, from common to deep cuts"), and a button "Play today's file" linking to ../. Do not list every answer; the game needs them to stay a challenge.
  4. DEEP: each deep section with its heading.
  5. What people believe vs. what's verified: a two-column table (Claim | What the evidence shows) from believed_vs_verified. Leave the whole section out if the list is empty.
  6. THE VAULT: each vault entry, inside a <details> block with the summary "Open the Vault". It stays in the page HTML so search engines can read it.
  7. Fell in from here?: links to the topics in fell_in_from. If a linked topic has no page yet, show it as plain text, not a dead link.
  8. Sources: every source used on the page, numbered, each with the section it supports. Sources open in a new tab with rel="noopener".
- docs/wiki/assets/wiki.css and docs/wiki/assets/wiki.js for wiki-only style and the depth bar.
- Trust pages at docs/ (about, contact, disclosure, privacy) from the kit's base, written for the whole site: the game and the wiki. About explains that every answer and every claim links to a source, and that readers can email corrections. Privacy covers that the game saves stats in the browser only (localStorage) and that ads may use cookies.
- docs/sitemap.xml and docs/robots.txt listing the wiki pages and trust pages. Do NOT write docs/index.html: that spot is for the game, which I add later.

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

SITE_URL is https://welles-carbert.github.io/Rabbit-hole/ and the wiki lives under wiki/. Leave {{CONTACT_EMAIL}} as it is. Do not copy any existing wiki or site.
```
