# AI Studio Build Prompt — Rabbit Hole (v1)

Paste everything below the line into Google AI Studio → Build.

---

Build a complete, production-quality, mobile-first web game called **Rabbit Hole**. It is a free daily browser trivia game. Read every section before writing code and follow it exactly.

## 0. Hard rules

- **No AI calls at runtime.** Do NOT use the Gemini API or any other API, SDK, API key or backend. The app must be 100% static and deployable to GitHub Pages, Vercel or Netlify with no environment variables.
- **Do not invent or add any facts, answers or sources.** Use ONLY the content in section 9. If something seems missing, leave it missing.
- Stack: React + TypeScript + Vite + Tailwind CSS. No other UI libraries.
- No accounts, no sign-up, no tracking scripts, no cookies. Player data lives only in `localStorage`.
- Respect `prefers-reduced-motion` (replace animations with simple fades).
- All art must be original and made in code (CSS/SVG pixel grids). Do not use or imitate any existing game character, logo or brand. No ocean, sea creatures, sonar or "meters" theming anywhere.

## 1. The premise

Easy prompts that dig interesting real-world knowledge out of people's heads: secret programs, scandals, accidental inventions, whistleblowers, myths and more. Each prompt says "Name a ___." Any correct answer counts, but the rarer and more niche your answer, the further your pixel rabbit falls down the hole. Final depth is your score. Everyone gets the same file of prompts each day. After each answer you get a short "receipt": the real fact behind it, with a source link.

Tagline (show on the home screen): **"How deep does your knowledge go?"**

## 2. Game loop

1. Home screen: title, tagline, today's file number ("File #N"), a big **Start digging** button, a small "How to play" link, and the player's streak.
2. A round is **8 prompts**. Each prompt shows:
   - the prompt text (large)
   - a text input with autofocus and a **Dig** submit button
   - a **30-second** timer bar; when it runs out, the prompt counts as a miss
   - a small **Skip** link (counts as a miss)
   - the rabbit and tunnel visible above the input
3. One answer per prompt. After submitting, show the **reveal** (section 5), then a **Next** button.
4. After prompt 8, show the **end screen** (section 6).
5. One completed round per day. If today's round is already done, Home shows the end screen for today plus a countdown to the next file.

## 3. Daily file selection

- `LAUNCH_DATE = "2026-12-09"` as a constant in `src/config.ts`.
- File number N = (whole days between LAUNCH_DATE and the player's local date) + 1. A new file starts at local midnight.
- Pick 8 prompts from the bank with a deterministic seeded shuffle (use mulberry32 or similar, seeded by N). Everyone on the same date gets the same 8 prompts in the same order. If the bank has fewer than 8 prompts, use all of them.

## 4. Answer matching (implement exactly, with unit tests)

For each prompt, each answer has `text`, optional `aliases`, optional `keywords` (array of keyword sets), and `tier`.

**Normalize** both input and candidates: lowercase → strip accents → replace `&` with "and" → remove all characters except letters, digits and spaces → collapse spaces → trim → remove a leading "the ", "a " or "an ".

Match in this order:
1. **Exact:** normalized input equals normalized `text` or any normalized alias → match.
2. **Keywords:** for each keyword set, if the normalized input contains every keyword in the set (each keyword normalized) → match.
3. **Fuzzy:** compute Levenshtein distance from the input to `text` and every alias. Allowed distance: 0 if the candidate is 4 characters or fewer, 1 if 5–8, 2 if 9 or more. If exactly one answer is within range, show a **"Did you mean *{text}*?"** prompt with **Yes** and **No** buttons. Yes = match. No = return to the input (the timer keeps running).
4. Inputs shorter than 3 characters never match.
5. Otherwise: **no match** ("Not in the files yet"), 0 ft.

Write tests in `src/lib/match.test.ts` (Vitest) covering exact, alias, keyword, fuzzy confirm, too-short and no-match cases.

## 5. Scoring, depth and reveal

Tier → feet dropped:
- `common` = 10 ft
- `uncommon` = 25 ft
- `rare` = 50 ft
- `deep` = 100 ft
- miss / no match = 0 ft

Depth layers by total feet (max 800):
- 0–99: **Topsoil**
- 100–199: **Roots**
- 200–349: **Burrow**
- 350–499: **Bedrock**
- 500–649: **The Vault**
- 650+: **Eyes Only**

**The reveal** (after each answer):
- The rabbit animates falling by the number of feet earned, and the tunnel scrolls.
- A tier badge (Common / Uncommon / Rare / Deep) and "+X ft".
- The **receipt card**: the matched answer's `fact` and a "Source" link (`source`, opens in a new tab, `rel="noopener noreferrer"`). Styled as an index card with a small red "VERIFIED RECEIPT" stamp in the corner.
- On a miss or no match: "Not in the files yet" plus a hint showing **one** common answer from that prompt, with its receipt.
- Below the receipt: **"Deepest answers in the files"**, showing up to 3 answers with `deep` or `rare` tier (not the player's own answer), as tappable chips. Tapping one expands its receipt. Label it honestly; do NOT claim these are other players' answers.
- Unmatched inputs are saved to `localStorage` under `pendingSuggestions` (prompt id + input text + date) for future review. No network calls.

## 6. End screen

- Big result: "**{total} ft — {Layer}**" with the rabbit sitting at that layer.
- A per-prompt summary row: prompt text, your answer, tier, feet.
- **Share** button that copies this text to the clipboard (with a "Copied!" toast), using the Web Share API on mobile if available:

```
🐇 Rabbit Hole #{N}
{one emoji per prompt}
{total} ft · {Layer}
{site URL}
```

Emoji per prompt: miss ⬜, common 🟫, uncommon 🟨, rare 🟥, deep ⬛.
- Stats: current streak, best streak, games played, deepest dig ever.
- A countdown to the next file.

## 7. Look and feel

- **Pixel-art, dug-into-the-earth aesthetic.** Original pixel rabbit drawn as a 16×16 SVG grid in code: a small white/cream rabbit with long ears and a dark eye. Two or three frames: idle, falling (ears up), landed.
- **Tunnel:** a vertical shaft with soil layers that change color by depth (warm brown → dark brown → gray stone → near-black vault with a faint metal-door texture). Scatter small original pixel "artifacts" in the walls: a manila folder with black redaction bars, a cassette tape, a rusty key, an old light bulb, a rolled map, a coil. Purely decorative.
- **Fonts:** "Press Start 2P" (Google Fonts) for headings, numbers and badges only. A readable system sans-serif for prompts, receipts and body text.
- **Palette:** soil browns, cream paper (#F4EBD9) for cards, ink black text, one accent red (#C0392B) for stamps. Good contrast, WCAG AA.
- Mobile-first, centered column of max 480px on desktop. Thumb-friendly buttons (min 44px).
- Small touches: a "thud" bounce when the rabbit lands, the stamp slamming onto the receipt, dirt particles on a deep answer. Keep everything snappy (animations under 600ms).
- No sound by default. Include a mute/unmute toggle, but leave the sound hooks empty for now.

## 8. Pages and structure

Use simple in-app view state or hash routing (static-host friendly):
- **Play** (home / round / end)
- **How to play** (modal): 3 short steps + the tier/feet table + the layer list.
- **About:** "Every answer in Rabbit Hole has a receipt. We only use facts with a source, and every answer is checked before it goes in the files." Add a line: "Spot something wrong? Tell us," with a placeholder `mailto:` link in `src/config.ts`.
- **Privacy:** no accounts, no tracking; game stats stay on your device in local storage.
- Footer: About · Privacy · How to play.

Add an `<AdSlot id="..."/>` component that renders **nothing** by default and only shows a dashed "Ad" placeholder when the URL has `?ads=preview`. Place one slot on the end screen below the stats and one on the home screen below the button. Do not add any ad network code.

### Repository folder structure (create exactly)

```
/content
  README.md            explains the pipeline below
  /approved
    prompts.json       the ONLY file the app reads (content from section 9)
  /pending
    .gitkeep
  /blocked
    .gitkeep
  /receipts
    .gitkeep
/src
  config.ts            LAUNCH_DATE, SITE_URL, CONTACT_EMAIL
  /lib                 match.ts, seed.ts, scoring.ts, storage.ts, share.ts (+ tests)
  /components          Rabbit, Tunnel, PromptCard, Reveal, ReceiptCard, EndScreen, AdSlot, etc.
  /types               content.ts
README.md
```

`/content/README.md` text: "Content pipeline: AI drafts answer lists into /pending. Each answer must pass the verification laws (source exists, source is trusted, source supports the answer, high-stakes answers need two sources, answer fits the prompt, no duplicates). Passing answers move to /approved; failures move to /blocked; every decision writes a receipt to /receipts. The game only ever reads /approved."

The app imports `/content/approved/prompts.json` at build time and validates it on load with a type guard. Each answer needs `text`, `tier`, `fact` and `source`. Skip invalid entries and log a console warning.

### Types

```ts
type Tier = "common" | "uncommon" | "rare" | "deep";
interface Answer { text: string; aliases?: string[]; keywords?: string[][]; tier: Tier; fact: string; source: string; }
interface Prompt { id: string; prompt: string; category: string; answers: Answer[]; }
interface ContentFile { version: number; status: "draft" | "verified"; prompts: Prompt[]; }
```

README.md: how to run (`npm i`, `npm run dev`, `npm test`, `npm run build`), how to deploy as a static site, and how to add content (edit `/content/approved/prompts.json` only after verification).

## 9. Content — write this exactly to `/content/approved/prompts.json`

```json
{
  "version": 1,
  "status": "draft",
  "prompts": [
    {
      "id": "secret-programs",
      "prompt": "Name a secret government program that's been declassified",
      "category": "Spycraft",
      "answers": [
        {"text": "MKUltra", "aliases": ["mk ultra", "mk-ultra", "project mkultra", "mkultra program"], "tier": "common", "fact": "A CIA mind-control research program (1953–1973) that dosed people with LSD, often without their knowledge.", "source": "https://en.wikipedia.org/wiki/MKUltra"},
        {"text": "Manhattan Project", "aliases": ["the manhattan project"], "tier": "common", "fact": "The secret WWII program that built the first atomic bombs.", "source": "https://en.wikipedia.org/wiki/Manhattan_Project"},
        {"text": "COINTELPRO", "aliases": ["cointel pro", "cointel"], "tier": "uncommon", "fact": "An FBI program (1956–1971) that spied on and disrupted US political groups. It was exposed after activists took files from an FBI office in Media, Pennsylvania, in 1971.", "source": "https://en.wikipedia.org/wiki/COINTELPRO"},
        {"text": "Project Blue Book", "aliases": ["blue book"], "tier": "uncommon", "fact": "The US Air Force's study of UFO reports, which ran from 1952 to 1969.", "source": "https://en.wikipedia.org/wiki/Project_Blue_Book"},
        {"text": "Operation Paperclip", "aliases": ["paperclip", "project paperclip"], "tier": "uncommon", "fact": "After WWII, the US secretly brought over German scientists, including former Nazi Party members, to work on American programs.", "source": "https://en.wikipedia.org/wiki/Operation_Paperclip"},
        {"text": "Operation Northwoods", "aliases": ["northwoods"], "tier": "rare", "fact": "A 1962 proposal from the Joint Chiefs of Staff to stage attacks blamed on Cuba to justify war. The Kennedy administration rejected it.", "source": "https://en.wikipedia.org/wiki/Operation_Northwoods"},
        {"text": "Stargate Project", "aliases": ["project stargate", "stargate", "star gate"], "tier": "rare", "fact": "A US Army and intelligence unit that studied psychic 'remote viewing' for spying. It was shut down in 1995.", "source": "https://en.wikipedia.org/wiki/Stargate_Project"},
        {"text": "Operation Mongoose", "aliases": ["mongoose", "cuban project"], "tier": "rare", "fact": "A covert US campaign (1961–1962) to overthrow Fidel Castro's government in Cuba.", "source": "https://en.wikipedia.org/wiki/Operation_Mongoose"},
        {"text": "Operation Midnight Climax", "aliases": ["midnight climax"], "tier": "deep", "fact": "An MKUltra subproject in which CIA safehouses in San Francisco were used to dose unsuspecting men with LSD while agents watched.", "source": "https://en.wikipedia.org/wiki/Operation_Midnight_Climax"},
        {"text": "Project Azorian", "aliases": ["azorian", "project jennifer", "glomar explorer"], "tier": "deep", "fact": "A secret 1974 CIA effort to raise a sunken Soviet submarine, using a ship presented to the public as a deep-sea mining vessel.", "source": "https://en.wikipedia.org/wiki/Project_Azorian"},
        {"text": "Operation CHAOS", "aliases": ["chaos", "mhchaos", "operation mhchaos"], "tier": "deep", "fact": "A CIA program (1967–1974) that spied on Americans in the antiwar movement and other groups.", "source": "https://en.wikipedia.org/wiki/Operation_CHAOS"},
        {"text": "Operation Popeye", "aliases": ["popeye"], "tier": "deep", "fact": "A US cloud-seeding program during the Vietnam War meant to extend the monsoon season over enemy supply routes.", "source": "https://en.wikipedia.org/wiki/Operation_Popeye"}
      ]
    },
    {
      "id": "political-scandals",
      "prompt": "Name a political scandal",
      "category": "What Really Happened",
      "answers": [
        {"text": "Watergate", "aliases": ["watergate scandal"], "tier": "common", "fact": "A 1972 break-in at Democratic headquarters and its cover-up led to Richard Nixon's resignation in 1974.", "source": "https://en.wikipedia.org/wiki/Watergate_scandal"},
        {"text": "Clinton–Lewinsky scandal", "aliases": ["lewinsky", "monica lewinsky", "lewinsky scandal", "clinton lewinsky"], "tier": "common", "fact": "It led to Bill Clinton's impeachment by the House in 1998. The Senate acquitted him.", "source": "https://en.wikipedia.org/wiki/Lewinsky_scandal"},
        {"text": "Iran-Contra", "aliases": ["iran contra", "iran contra affair"], "tier": "uncommon", "fact": "Reagan administration officials secretly sold arms to Iran and used the money to fund Nicaraguan Contra rebels despite a congressional ban.", "source": "https://en.wikipedia.org/wiki/Iran%E2%80%93Contra_affair"},
        {"text": "Pentagon Papers", "aliases": ["the pentagon papers"], "tier": "uncommon", "fact": "A secret government history of the Vietnam War, leaked in 1971, that showed officials had misled the public.", "source": "https://en.wikipedia.org/wiki/Pentagon_Papers"},
        {"text": "Teapot Dome", "aliases": ["teapot dome scandal"], "tier": "rare", "fact": "In the 1920s, Interior Secretary Albert Fall took bribes to lease federal oil reserves. He became the first cabinet member sent to prison.", "source": "https://en.wikipedia.org/wiki/Teapot_Dome_scandal"},
        {"text": "Abscam", "aliases": ["abscam sting"], "tier": "deep", "fact": "A late-1970s FBI sting with a fake Arab sheikh that led to the convictions of a US senator and several congressmen for bribery.", "source": "https://en.wikipedia.org/wiki/Abscam"},
        {"text": "Whiskey Ring", "aliases": ["whiskey ring scandal", "whisky ring"], "tier": "deep", "fact": "In the 1870s, distillers and Treasury officials skimmed millions in liquor taxes during the Grant administration.", "source": "https://en.wikipedia.org/wiki/Whiskey_Ring"},
        {"text": "Crédit Mobilier scandal", "aliases": ["credit mobilier"], "tier": "deep", "fact": "A railroad construction company handed out its stock to members of Congress. It was exposed in 1872.", "source": "https://en.wikipedia.org/wiki/Cr%C3%A9dit_Mobilier_scandal"},
        {"text": "Keating Five", "aliases": ["keating 5"], "tier": "deep", "fact": "Five US senators were investigated in 1989 for intervening on behalf of savings-and-loan executive Charles Keating.", "source": "https://en.wikipedia.org/wiki/Keating_Five"}
      ]
    },
    {
      "id": "accidental-inventions",
      "prompt": "Name something invented by accident",
      "category": "Who Really Invented It",
      "answers": [
        {"text": "Microwave oven", "aliases": ["microwave", "microwaves"], "tier": "common", "fact": "Engineer Percy Spencer noticed a candy bar melting in his pocket while working near radar equipment in the 1940s.", "source": "https://en.wikipedia.org/wiki/Microwave_oven"},
        {"text": "Post-it Notes", "aliases": ["post it", "post its", "postit", "sticky notes", "post it notes"], "tier": "common", "fact": "Chemist Spencer Silver made a 'failed' weak adhesive in 1968. It found its use years later as the Post-it Note.", "source": "https://en.wikipedia.org/wiki/Post-it_Note"},
        {"text": "Penicillin", "aliases": [], "tier": "common", "fact": "In 1928, Alexander Fleming noticed that mold in a forgotten petri dish was killing bacteria.", "source": "https://en.wikipedia.org/wiki/Penicillin"},
        {"text": "Super Glue", "aliases": ["superglue", "crazy glue", "krazy glue", "cyanoacrylate"], "tier": "uncommon", "fact": "Discovered in the 1940s while researchers were trying to make clear plastic gun sights. It was rejected at first for being too sticky.", "source": "https://en.wikipedia.org/wiki/Cyanoacrylate"},
        {"text": "Teflon", "aliases": ["ptfe", "nonstick coating", "non stick"], "tier": "uncommon", "fact": "In 1938, DuPont chemist Roy Plunkett found that a refrigerant gas had turned into a slippery white solid.", "source": "https://en.wikipedia.org/wiki/Polytetrafluoroethylene"},
        {"text": "Corn flakes", "aliases": ["cornflakes", "kelloggs corn flakes"], "tier": "rare", "fact": "Flaked cereal came out of an accident by the Kellogg brothers, who left cooked grain out and then rolled it anyway.", "source": "https://en.wikipedia.org/wiki/Corn_flakes"},
        {"text": "Play-Doh", "aliases": ["playdoh", "play doh"], "tier": "rare", "fact": "It was first sold as wallpaper cleaner before being remarketed as a children's toy.", "source": "https://en.wikipedia.org/wiki/Play-Doh"},
        {"text": "Slinky", "aliases": ["slinkies"], "tier": "rare", "fact": "Naval engineer Richard James got the idea after watching a spring fall off a shelf in 1943.", "source": "https://en.wikipedia.org/wiki/Slinky"},
        {"text": "X-rays", "aliases": ["xray", "x ray", "xrays", "x rays"], "tier": "rare", "fact": "In 1895, Wilhelm Röntgen noticed a screen glowing across his lab during cathode-ray experiments.", "source": "https://en.wikipedia.org/wiki/X-ray"},
        {"text": "Vulcanized rubber", "aliases": ["vulcanization", "vulcanized"], "tier": "rare", "fact": "Charles Goodyear said he discovered it in 1839 when a rubber-and-sulfur mix touched a hot stove.", "source": "https://en.wikipedia.org/wiki/Vulcanization"},
        {"text": "Saccharin", "aliases": ["sweet n low", "sweetnlow"], "tier": "deep", "fact": "In 1879, chemist Constantin Fahlberg noticed a sweet taste on his hands after lab work.", "source": "https://en.wikipedia.org/wiki/Saccharin"},
        {"text": "Safety glass", "aliases": ["laminated glass", "shatterproof glass"], "tier": "deep", "fact": "In 1903, chemist Édouard Bénédictus dropped a flask coated with plastic that cracked but didn't shatter.", "source": "https://en.wikipedia.org/wiki/Laminated_glass"},
        {"text": "Implantable pacemaker", "aliases": ["pacemaker", "pacemakers"], "tier": "deep", "fact": "Wilson Greatbatch installed the wrong resistor in a circuit, and it pulsed like a heartbeat.", "source": "https://en.wikipedia.org/wiki/Wilson_Greatbatch"}
      ]
    },
    {
      "id": "whistleblowers",
      "prompt": "Name a famous whistleblower",
      "category": "Whistleblowers",
      "answers": [
        {"text": "Edward Snowden", "aliases": ["snowden"], "tier": "common", "fact": "An NSA contractor who leaked documents about mass surveillance programs in 2013.", "source": "https://en.wikipedia.org/wiki/Edward_Snowden"},
        {"text": "Chelsea Manning", "aliases": ["manning", "bradley manning"], "tier": "common", "fact": "An Army intelligence analyst who leaked classified military and diplomatic records to WikiLeaks in 2010.", "source": "https://en.wikipedia.org/wiki/Chelsea_Manning"},
        {"text": "Daniel Ellsberg", "aliases": ["ellsberg"], "tier": "uncommon", "fact": "He leaked the Pentagon Papers in 1971. His Espionage Act case was dismissed in 1973 because of government misconduct.", "source": "https://en.wikipedia.org/wiki/Daniel_Ellsberg"},
        {"text": "Mark Felt", "aliases": ["deep throat", "felt", "w mark felt"], "tier": "uncommon", "fact": "The FBI's number two official was 'Deep Throat', the secret Watergate source. He revealed his identity in 2005.", "source": "https://en.wikipedia.org/wiki/Mark_Felt"},
        {"text": "Frances Haugen", "aliases": ["haugen"], "tier": "uncommon", "fact": "A former Facebook product manager who leaked internal research about the platform's harms in 2021.", "source": "https://en.wikipedia.org/wiki/Frances_Haugen"},
        {"text": "Reality Winner", "aliases": ["winner"], "tier": "uncommon", "fact": "An NSA contractor who leaked a report on Russian interference in the 2016 election. She was sentenced to more than five years in prison.", "source": "https://en.wikipedia.org/wiki/Reality_Winner"},
        {"text": "Jeffrey Wigand", "aliases": ["wigand"], "tier": "rare", "fact": "A tobacco executive who went public in the 1990s about what his company knew about nicotine addiction.", "source": "https://en.wikipedia.org/wiki/Jeffrey_Wigand"},
        {"text": "Sherron Watkins", "aliases": ["watkins"], "tier": "rare", "fact": "An Enron vice president who warned CEO Kenneth Lay about accounting fraud in 2001.", "source": "https://en.wikipedia.org/wiki/Sherron_Watkins"},
        {"text": "Karen Silkwood", "aliases": ["silkwood"], "tier": "rare", "fact": "A plutonium plant worker who raised safety concerns. She died in a 1974 car crash on her way to meet a reporter.", "source": "https://en.wikipedia.org/wiki/Karen_Silkwood"},
        {"text": "Frank Serpico", "aliases": ["serpico"], "tier": "rare", "fact": "An NYPD officer who exposed widespread police corruption and testified before the Knapp Commission in 1971.", "source": "https://en.wikipedia.org/wiki/Frank_Serpico"},
        {"text": "Peter Buxtun", "aliases": ["buxtun"], "tier": "deep", "fact": "A Public Health Service employee who exposed the Tuskegee syphilis study to the press in 1972.", "source": "https://en.wikipedia.org/wiki/Peter_Buxtun"},
        {"text": "Thomas Drake", "aliases": ["drake", "thomas andrews drake"], "tier": "deep", "fact": "An NSA senior executive who raised concerns about waste and privacy. His Espionage Act case collapsed in 2011.", "source": "https://en.wikipedia.org/wiki/Thomas_Andrews_Drake"},
        {"text": "Cynthia Cooper", "aliases": ["cooper"], "tier": "deep", "fact": "A WorldCom internal auditor who uncovered billions of dollars in accounting fraud in 2002.", "source": "https://en.wikipedia.org/wiki/Cynthia_Cooper_(accountant)"}
      ]
    },
    {
      "id": "companies-caught",
      "prompt": "Name a company that got caught hiding something",
      "category": "Cover-ups",
      "answers": [
        {"text": "Enron", "aliases": ["enron scandal"], "tier": "common", "fact": "Used accounting tricks to hide billions in debt, then collapsed in 2001.", "source": "https://en.wikipedia.org/wiki/Enron_scandal"},
        {"text": "Volkswagen", "aliases": ["vw", "dieselgate", "volkswagon"], "tier": "common", "fact": "Used software to cheat diesel emissions tests. It was exposed in 2015.", "source": "https://en.wikipedia.org/wiki/Volkswagen_emissions_scandal"},
        {"text": "Theranos", "aliases": ["elizabeth holmes"], "tier": "common", "fact": "Claimed its device could run many blood tests from a finger prick. Founder Elizabeth Holmes was convicted of fraud in 2022.", "source": "https://en.wikipedia.org/wiki/Theranos"},
        {"text": "Facebook", "aliases": ["meta", "cambridge analytica"], "tier": "uncommon", "fact": "The 2018 Cambridge Analytica scandal revealed that data from up to 87 million Facebook users had been harvested without consent.", "source": "https://en.wikipedia.org/wiki/Cambridge_Analytica"},
        {"text": "Purdue Pharma", "aliases": ["purdue", "oxycontin", "sackler", "sacklers"], "tier": "uncommon", "fact": "The maker of OxyContin pleaded guilty to federal charges over how it marketed the drug, in 2007 and again in 2020.", "source": "https://en.wikipedia.org/wiki/Purdue_Pharma"},
        {"text": "Wells Fargo", "aliases": ["wellsfargo"], "tier": "uncommon", "fact": "Employees opened millions of fake accounts to hit sales targets. The bank was fined in 2016.", "source": "https://en.wikipedia.org/wiki/Wells_Fargo_cross-selling_scandal"},
        {"text": "Boeing", "aliases": ["737 max", "boeing 737 max"], "tier": "uncommon", "fact": "In a 2021 settlement, Boeing admitted that employees misled the FAA about the 737 MAX, which was involved in two crashes that killed 346 people.", "source": "https://en.wikipedia.org/wiki/Boeing_737_MAX_groundings"},
        {"text": "Big Tobacco", "aliases": ["philip morris", "tobacco companies", "tobacco", "rj reynolds", "brown and williamson"], "tier": "uncommon", "fact": "Internal documents showed the tobacco industry knew about smoking's harms and addictiveness. That led to the 1998 Master Settlement Agreement.", "source": "https://en.wikipedia.org/wiki/Tobacco_Master_Settlement_Agreement"},
        {"text": "Exxon", "aliases": ["exxonmobil", "exxon mobil"], "tier": "uncommon", "fact": "Exxon's own scientists studied and modeled global warming in the 1970s and 80s, while the company publicly emphasized doubt.", "source": "https://en.wikipedia.org/wiki/ExxonMobil_climate_change_denial"},
        {"text": "Ford", "aliases": ["ford pinto", "pinto"], "tier": "rare", "fact": "The 1970s Pinto's fuel tank could catch fire in rear-end crashes. Ford faced criminal charges over it and was acquitted in 1980.", "source": "https://en.wikipedia.org/wiki/Ford_Pinto"},
        {"text": "DuPont", "aliases": ["dupont c8", "c8", "pfoa"], "tier": "rare", "fact": "Lawsuits revealed DuPont knew about health risks of PFOA (C8), a chemical used in making Teflon.", "source": "https://en.wikipedia.org/wiki/Perfluorooctanoic_acid"},
        {"text": "WorldCom", "aliases": ["world com", "mci worldcom"], "tier": "rare", "fact": "An accounting fraud worth billions was uncovered in 2002, and the company went bankrupt.", "source": "https://en.wikipedia.org/wiki/WorldCom_scandal"}
      ]
    },
    {
      "id": "inventors",
      "prompt": "Name a famous inventor",
      "category": "Who Really Invented It",
      "answers": [
        {"text": "Thomas Edison", "aliases": ["edison"], "tier": "common", "fact": "He held 1,093 US patents and ran an 'invention factory' at Menlo Park with a team of workers.", "source": "https://en.wikipedia.org/wiki/Thomas_Edison"},
        {"text": "Nikola Tesla", "aliases": ["tesla"], "tier": "common", "fact": "Pioneered the AC power system that runs the grid today. He died broke in a New York hotel room in 1943.", "source": "https://en.wikipedia.org/wiki/Nikola_Tesla"},
        {"text": "Alexander Graham Bell", "aliases": ["graham bell", "bell"], "tier": "common", "fact": "He got the first US telephone patent in 1876. Italian inventor Antonio Meucci had done earlier work, which the US House honored in 2002.", "source": "https://en.wikipedia.org/wiki/Alexander_Graham_Bell"},
        {"text": "Wright brothers", "aliases": ["wright brothers", "orville wright", "wilbur wright", "the wrights"], "tier": "common", "fact": "Bicycle shop owners who made the first powered, controlled airplane flight in 1903.", "source": "https://en.wikipedia.org/wiki/Wright_brothers"},
        {"text": "Benjamin Franklin", "aliases": ["ben franklin", "franklin"], "tier": "common", "fact": "Invented the lightning rod and bifocals, and chose not to patent his inventions.", "source": "https://en.wikipedia.org/wiki/Benjamin_Franklin"},
        {"text": "Leonardo da Vinci", "aliases": ["da vinci", "davinci", "leonardo"], "tier": "common", "fact": "He sketched flying machines and other inventions, but most of them were never built in his lifetime.", "source": "https://en.wikipedia.org/wiki/Leonardo_da_Vinci"},
        {"text": "Henry Ford", "aliases": ["ford"], "tier": "uncommon", "fact": "He didn't invent the car. He made it affordable by introducing the moving assembly line for cars in 1913.", "source": "https://en.wikipedia.org/wiki/Henry_Ford"},
        {"text": "George Washington Carver", "aliases": ["carver", "george carver"], "tier": "uncommon", "fact": "He developed hundreds of uses for peanuts, but he did NOT invent peanut butter. That's a myth.", "source": "https://en.wikipedia.org/wiki/George_Washington_Carver"},
        {"text": "Grace Hopper", "aliases": ["hopper", "admiral hopper"], "tier": "uncommon", "fact": "A computing pioneer who built early compilers. Her team logged a real moth found in a computer in 1947 as the 'first actual case of bug being found.'", "source": "https://en.wikipedia.org/wiki/Grace_Hopper"},
        {"text": "Hedy Lamarr", "aliases": ["lamarr"], "tier": "rare", "fact": "A Hollywood star who co-patented a frequency-hopping system in 1942, an idea later used in wireless communication.", "source": "https://en.wikipedia.org/wiki/Hedy_Lamarr"},
        {"text": "Garrett Morgan", "aliases": ["morgan"], "tier": "rare", "fact": "He patented a three-position traffic signal in 1923 and a smoke hood used in a 1916 tunnel rescue.", "source": "https://en.wikipedia.org/wiki/Garrett_Morgan"},
        {"text": "Philo Farnsworth", "aliases": ["farnsworth"], "tier": "rare", "fact": "He built the first fully electronic television system.", "source": "https://en.wikipedia.org/wiki/Philo_Farnsworth"},
        {"text": "Madam C. J. Walker", "aliases": ["madam cj walker", "cj walker", "madame cj walker"], "tier": "rare", "fact": "She built a hair-care empire and is widely cited as America's first female self-made millionaire.", "source": "https://en.wikipedia.org/wiki/Madam_C._J._Walker"},
        {"text": "Thomas Midgley Jr.", "aliases": ["thomas midgley", "midgley"], "tier": "deep", "fact": "He gave the world both leaded gasoline and the CFCs that damaged the ozone layer.", "source": "https://en.wikipedia.org/wiki/Thomas_Midgley_Jr."}
      ]
    },
    {
      "id": "once-legal",
      "prompt": "Name something that used to be legal (or sold in stores) that's wild now",
      "category": "Not Advertised",
      "answers": [
        {"text": "Cocaine in Coca-Cola", "aliases": ["cocaine", "coke with cocaine", "coca cola cocaine"], "keywords": [["coca", "cocaine"], ["coke", "cocaine"]], "tier": "common", "fact": "Coca-Cola's original recipe contained coca leaf extract, the source of cocaine. It was effectively removed around 1903.", "source": "https://en.wikipedia.org/wiki/Coca-Cola"},
        {"text": "Heroin cough medicine", "aliases": ["heroin"], "keywords": [["heroin"]], "tier": "uncommon", "fact": "Starting in 1898, Bayer marketed heroin as a cough suppressant.", "source": "https://en.wikipedia.org/wiki/Heroin"},
        {"text": "Leaded gasoline", "aliases": ["leaded gas", "lead gas", "tetraethyllead"], "keywords": [["lead", "gas"]], "tier": "uncommon", "fact": "Leaded gasoline was banned for US cars in 1996.", "source": "https://en.wikipedia.org/wiki/Tetraethyllead"},
        {"text": "Lead paint", "aliases": ["lead based paint"], "keywords": [["lead", "paint"]], "tier": "uncommon", "fact": "Lead-based paint was banned for US homes in 1978.", "source": "https://en.wikipedia.org/wiki/Lead_paint"},
        {"text": "DDT", "aliases": ["ddt pesticide"], "tier": "uncommon", "fact": "This pesticide was sprayed widely, even around people, before being banned for most US uses in 1972.", "source": "https://en.wikipedia.org/wiki/DDT"},
        {"text": "Cigarette ads on TV", "aliases": ["tv cigarette ads", "cigarette commercials"], "keywords": [["cigarette", "ad"], ["cigarette", "commercial"], ["tobacco", "ad"]], "tier": "uncommon", "fact": "Cigarette commercials were on US TV until a federal ban took effect in 1971.", "source": "https://en.wikipedia.org/wiki/Public_Health_Cigarette_Smoking_Act"},
        {"text": "Asbestos", "aliases": [], "tier": "rare", "fact": "Used everywhere in buildings for decades. The EPA banned the last type still in use in the US in 2024.", "source": "https://en.wikipedia.org/wiki/Asbestos"},
        {"text": "Radium products", "aliases": ["radium water", "radithor", "radium"], "keywords": [["radium"]], "tier": "rare", "fact": "Radioactive 'health' drinks like Radithor were sold in the 1920s. One famous user died of radiation poisoning in 1932.", "source": "https://en.wikipedia.org/wiki/Radithor"},
        {"text": "Laudanum", "aliases": ["opium tincture"], "tier": "rare", "fact": "An opium-based medicine that was sold freely for all kinds of complaints in the 1800s.", "source": "https://en.wikipedia.org/wiki/Laudanum"},
        {"text": "Mrs. Winslow's Soothing Syrup", "aliases": ["mrs winslows soothing syrup", "soothing syrup", "winslows syrup"], "keywords": [["soothing", "syrup"]], "tier": "deep", "fact": "A syrup for teething babies that contained morphine.", "source": "https://en.wikipedia.org/wiki/Mrs._Winslow%27s_Soothing_Syrup"}
      ]
    },
    {
      "id": "secret-societies",
      "prompt": "Name a secret society or private club of powerful people",
      "category": "Circles",
      "answers": [
        {"text": "Freemasons", "aliases": ["freemasonry", "masons", "the masons"], "tier": "common", "fact": "A fraternal order traced to London in 1717. George Washington was a member.", "source": "https://en.wikipedia.org/wiki/Freemasonry"},
        {"text": "Illuminati", "aliases": ["the illuminati", "bavarian illuminati"], "tier": "common", "fact": "The real Bavarian Illuminati was founded in 1776 and banned by 1785. Most modern claims about it are myths.", "source": "https://en.wikipedia.org/wiki/Illuminati"},
        {"text": "Skull and Bones", "aliases": ["skull & bones", "skull n bones"], "tier": "uncommon", "fact": "A Yale secret society. Both major 2004 presidential candidates, George W. Bush and John Kerry, were members.", "source": "https://en.wikipedia.org/wiki/Skull_and_Bones"},
        {"text": "Bilderberg", "aliases": ["bilderberg group", "bilderberg meeting"], "tier": "uncommon", "fact": "A private yearly conference of politicians, executives and royals, held since 1954.", "source": "https://en.wikipedia.org/wiki/Bilderberg_meeting"},
        {"text": "Knights Templar", "aliases": ["templars", "the templars"], "tier": "uncommon", "fact": "A medieval military order that grew rich and powerful before it was dissolved in 1312.", "source": "https://en.wikipedia.org/wiki/Knights_Templar"},
        {"text": "Bohemian Grove", "aliases": ["bohemian club"], "tier": "rare", "fact": "The Bohemian Club's private summer camp in the California redwoods, whose members have included US presidents.", "source": "https://en.wikipedia.org/wiki/Bohemian_Grove"},
        {"text": "Trilateral Commission", "aliases": ["trilateral"], "tier": "rare", "fact": "A private group founded in 1973 by David Rockefeller to bring together North American, European and Japanese elites.", "source": "https://en.wikipedia.org/wiki/Trilateral_Commission"},
        {"text": "Council on Foreign Relations", "aliases": ["cfr"], "tier": "rare", "fact": "Not secret: an influential foreign-policy think tank that publishes the journal Foreign Affairs.", "source": "https://en.wikipedia.org/wiki/Council_on_Foreign_Relations"},
        {"text": "Rosicrucians", "aliases": ["rosicrucian", "rosicrucianism"], "tier": "rare", "fact": "A mystical movement that began with anonymous manifestos published in the early 1600s.", "source": "https://en.wikipedia.org/wiki/Rosicrucianism"},
        {"text": "Hellfire Club", "aliases": ["hell fire club"], "tier": "deep", "fact": "Eighteenth-century clubs of British aristocrats. One group met in caves at West Wycombe.", "source": "https://en.wikipedia.org/wiki/Hellfire_Club"},
        {"text": "Scroll and Key", "aliases": ["scroll & key"], "tier": "deep", "fact": "Yale's second-oldest senior secret society, after Skull and Bones.", "source": "https://en.wikipedia.org/wiki/Scroll_and_Key"}
      ]
    },
    {
      "id": "common-myths",
      "prompt": "Name a \"fact\" lots of people believe that's actually a myth",
      "category": "Myth or Real",
      "answers": [
        {"text": "We only use 10% of our brains", "keywords": [["10", "brain"], ["ten", "brain"]], "tier": "common", "fact": "Myth. Brain scans show we use virtually all of our brain.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Napoleon was short", "keywords": [["napoleon"]], "tier": "common", "fact": "Myth. He was about average height for his time. The confusion comes from French vs English units, plus British propaganda.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "The Great Wall is visible from space", "keywords": [["great wall"]], "tier": "common", "fact": "Myth. Astronauts say it's not visible to the naked eye from orbit.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Einstein failed math", "keywords": [["einstein"]], "tier": "uncommon", "fact": "Myth. He was excellent at math from a young age.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Vikings wore horned helmets", "keywords": [["viking"]], "tier": "uncommon", "fact": "Myth. The look mostly comes from 1800s costume designs, including Wagner's operas.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Goldfish have a 3-second memory", "keywords": [["goldfish"]], "tier": "uncommon", "fact": "Myth. Studies show goldfish can remember things for months.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Bulls hate the color red", "keywords": [["bull", "red"]], "tier": "uncommon", "fact": "Myth. Bulls react to the cape's movement, not its color.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Lightning never strikes the same place twice", "keywords": [["lightning"]], "tier": "uncommon", "fact": "Myth. The Empire State Building gets hit around 20 times a year.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Sugar makes kids hyper", "keywords": [["sugar"]], "tier": "rare", "fact": "Myth. Controlled studies haven't found that sugar causes hyperactivity.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Cracking your knuckles causes arthritis", "keywords": [["knuckle"]], "tier": "rare", "fact": "Myth. One doctor cracked the knuckles of only one hand for 60 years and found no difference.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "George Washington had wooden teeth", "keywords": [["washington", "teeth"], ["wooden teeth"]], "tier": "rare", "fact": "Myth. His dentures were made of ivory, metal and real teeth, and records show some teeth were bought from enslaved people.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Columbus proved the Earth was round", "keywords": [["columbus"]], "tier": "rare", "fact": "Myth. Educated people had known the Earth was round since ancient Greece.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"},
        {"text": "Marie Antoinette said 'Let them eat cake'", "keywords": [["antoinette"], ["eat cake"]], "tier": "deep", "fact": "Myth. The line appears in Rousseau's writing from when she was still a child in Austria.", "source": "https://en.wikipedia.org/wiki/List_of_common_misconceptions"}
      ]
    },
    {
      "id": "died-broke",
      "prompt": "Name a famous person who died broke",
      "category": "What Really Happened",
      "answers": [
        {"text": "Nikola Tesla", "aliases": ["tesla"], "tier": "common", "fact": "He died in debt in a New York hotel room in 1943. Days later, the government seized his papers.", "source": "https://en.wikipedia.org/wiki/Nikola_Tesla"},
        {"text": "Vincent van Gogh", "aliases": ["van gogh", "vincent"], "tier": "common", "fact": "He sold very few paintings in his lifetime and relied on his brother for money.", "source": "https://en.wikipedia.org/wiki/Vincent_van_Gogh"},
        {"text": "Edgar Allan Poe", "aliases": ["poe", "edgar poe"], "tier": "uncommon", "fact": "He died poor in Baltimore in 1849, and the circumstances of his death are still a mystery.", "source": "https://en.wikipedia.org/wiki/Edgar_Allan_Poe"},
        {"text": "Mozart", "aliases": ["wolfgang amadeus mozart", "wolfgang mozart"], "tier": "uncommon", "fact": "He died in debt at 35. His 'pauper's grave' was a common grave, standard practice in Vienna at the time.", "source": "https://en.wikipedia.org/wiki/Wolfgang_Amadeus_Mozart"},
        {"text": "Oscar Wilde", "aliases": ["wilde"], "tier": "rare", "fact": "After prison, he died nearly penniless in a Paris hotel in 1900.", "source": "https://en.wikipedia.org/wiki/Oscar_Wilde"},
        {"text": "Rembrandt", "aliases": ["rembrandt van rijn"], "tier": "rare", "fact": "He went insolvent in 1656, and his house and art collection were auctioned off.", "source": "https://en.wikipedia.org/wiki/Rembrandt"},
        {"text": "Ulysses S. Grant", "aliases": ["grant", "ulysses grant"], "tier": "rare", "fact": "A business partner's fraud ruined him in 1884. He wrote his memoirs while dying to support his family.", "source": "https://en.wikipedia.org/wiki/Ulysses_S._Grant"},
        {"text": "Thomas Jefferson", "aliases": ["jefferson"], "tier": "rare", "fact": "He died deeply in debt in 1826. Monticello and the people he enslaved were sold to pay it.", "source": "https://en.wikipedia.org/wiki/Thomas_Jefferson"},
        {"text": "Joe Louis", "aliases": ["louis"], "tier": "deep", "fact": "The boxing champion owed the IRS more than $1 million in back taxes.", "source": "https://en.wikipedia.org/wiki/Joe_Louis"},
        {"text": "Stephen Foster", "aliases": ["foster"], "tier": "deep", "fact": "America's first great songwriter died in 1864 with only a few cents in his pocket.", "source": "https://en.wikipedia.org/wiki/Stephen_Foster"},
        {"text": "Mathew Brady", "aliases": ["matthew brady", "brady"], "tier": "deep", "fact": "The famous Civil War photographer died broke in 1896.", "source": "https://en.wikipedia.org/wiki/Mathew_Brady"}
      ]
    }
  ]
}
```

Note on short aliases: aliases like "ford", "bell", "grant", "foster", "winner", "felt", "cooper", "drake", "louis", "morgan" belong to that prompt only. Matching runs per prompt, so they won't collide across prompts.

## 10. Quality bar

- Clean, typed, componentized code. No dead code.
- `npm run build` must succeed with zero TypeScript errors. `npm test` must pass.
- Lighthouse-friendly: fast load, no layout shift, alt text on images, labeled inputs.
- It must not look AI-generated: no generic gradients, no glassmorphism, no stock emoji in the UI (emoji only in the share text). The pixel-earth theme should be consistent everywhere.
