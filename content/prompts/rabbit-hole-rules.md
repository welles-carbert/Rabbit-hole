# Rabbit Hole: the rule book

This is the logic of the game, written down before the code. Tests are written **from these rules and examples**, not from the code. If code and rule book disagree, the code is wrong. If a rule is wrong, Welles changes it here first, then the code follows.

Version: 16 Dec 2026, forgiving matching added (Krillion-style play, rabbit-hole topics).

## R1. The day
- R1.1 Everyone gets the same Dig #N. N = whole days from LAUNCH_DATE to the player's local date, plus 1. A new dig starts at the player's local midnight.
- R1.2 A dig has 7 prompts, all different, from at least 5 different topics, ordered from the biggest list to the smallest (easier first).
- R1.3 No prompt repeats until every prompt in the bank has been used once.
- R1.4 A finished dig can't be replayed for score. Replays and Practice never change the streak or stats.

## R2. A prompt
- R2.1 The 25-second timer starts when the prompt is on screen and never pauses.
- R2.2 The player can submit as many guesses as they want before time runs out.
- R2.3 The first guess that matches an answer locks the prompt. Later typing does nothing.
- R2.4 A guess that matches nothing: shake, "Not in the files", the input clears. No penalty beyond lost time.
- R2.5 Time out or Skip = 0 ft, and the log shows "Time's up" or "Skipped" (they are different).
- R2.6 An empty guess or only spaces is ignored (no shake).

## R3. Matching (what counts as "the same answer")
Welles, 15 Dec: "anything remotely correct should be accepted" and "I should be able to type and get it corrected." So matching is forgiving, but a guess must never land on a different answer than the one the player clearly meant.
- R3.1 Normalize both sides: lowercase, strip accents (é → e), drop apostrophes (Xi'an → xian), "&" → "and", other punctuation → space, drop a leading "the", "a" or "an".
- R3.2 Exact: the answer's name, any alias, the name without its "(...)" part, its initials for names of 3+ words ("CIA"), or any of these with the spaces removed ("big foot" = Bigfoot).
- R3.3 Words, spelled right: if every meaningful word of the guess is in an answer, it counts ("krakatoa" → 1883 eruption of Krakatoa, "watergate" → Watergate scandal, "aldrin" → Buzz Aldrin, "yetis" → Yeti). Small words (of, the, de, von...) don't count as meaningful, and plurals count as singulars.
- R3.4 Describing words are optional: the player can add or leave out words like scandal, ship, mount, desert, treaty, god, famous ("watergate scandal", "the titanic ship"). A guess made only of describing words ("ship", "famous shipwreck") is not an answer.
- R3.5 Typos: the whole guess may be off by 1 letter (4–6 letters), 2 (7–10) or 3 (11+); a single word inside a longer name may be off by 1 (6–9 letters) or 2 (10+). Typos never change the first letter. Guesses of 3 letters or fewer must be exact.
- R3.6 A one-word guess must point to a specific answer: it counts only if that word appears in 3 answers or fewer ("houdini" yes, "john" no).
- R3.7 Order: exact (R3.2), then right-spelled words (R3.3), then typos (R3.5). When two answers fit equally, the most famous (lowest rank) wins.
- R3.8 Live correction: while typing, once the guess counts as an answer that's spelled differently, show that answer under the box ("↳ Harry Houdini"). Dig or Enter accepts it.
- R3.9 Answer names always match exactly, even 2 letters (Ra, Io, Go). Aliases of 2 letters or fewer are ignored.

## R4. The lists
- R4.1 A list holds **every** real answer Wikidata has for that prompt. There is no cap. (A cap of 400 currently cuts real answers: Chris Hadfield is rejected for "Name an astronaut".)
- R4.2 Rank = number of language Wikipedias with a page on it, most first. Ties are broken by English Wikipedia page length, then alphabetically.
- R4.3 Tiers by rank inside each list: top 20% Common, next 30% Uncommon, next 30% Rare, last 20% Deep. Lists under 20 answers: top 5 Common, the rest split evenly into Uncommon, Rare, Deep.
- R4.4 Hand overrides beat the formula. One Gem per prompt at most.
- R4.5 Every answer has a name, a Wikipedia link, and a description. An answer without a description shows its topic instead ("astronaut"), never a blank.
- R4.6 A prompt needs at least 15 answers to be used.

## R5. Scoring
- R5.1 Common 10 ft, Uncommon 25, Rare 50, Deep 85, Gem 100, miss 0. Max 700 ft a dig.
- R5.2 Total feet → final layer: Topsoil 0–59, Roots 60–139, Burrow 140–249, Bedrock 250–379, The Vault 380–519, The Core 520–700.
- R5.3 The share squares follow the 7 prompts in order, one per prompt.

## R6. Streak and stats
- R6.1 Streak +1 when you finish today's dig and you finished yesterday's dig. If you missed yesterday, streak = 1.
- R6.2 Opening the game without finishing doesn't count. Finishing with 0 ft still counts.
- R6.3 Best streak never goes down.

## Worked examples (every one becomes a test)
| # | Situation | Expected |
|---|---|---|
| E1 | "Name an astronaut", guess "Chris Hadfield" | Match, not a miss (R4.1) |
| E2 | "Name an Apollo astronaut", guess "aldrin" | Buzz Aldrin (R3.3) |
| E3 | "Name an Apollo astronaut", guess "armstrong" | Neil Armstrong (R3.3) |
| E4 | "Name a dog breed", guess "cocker spaniel" | The more famous cocker spaniel, same answer every time (R3.4) |
| E5 | "Name a planet", guess "io" | Exact only (R3.5): matches Io if Io is on the list, never a fuzzy hit |
| E6 | Guess "buz aldren" for an astronaut list | Buzz Aldrin by typo rule (R3.5) |
| E7 | Guess "Tom Hanks" for an astronaut list | Miss, shake, timer keeps going (R2.4) |
| E8 | Time runs out with "Neil Arm" typed | 0 ft, log says "Time's up" (R2.5) |
| E9 | Answers Common, Uncommon, Rare, Deep, Gem, miss, Common | 10+25+50+85+100+0+10 = 280 ft, Bedrock, squares 🟫🟨🟥⬛💎⬜🟫 |
| E10 | All 7 Gems | 700 ft, The Core |
| E11 | 0 ft | Topsoil, streak still counts (R6.2) |
| E12 | Played Dig 4 and Dig 5, skipped 6, played 7 | Streak 1 on Dig 7, best streak 2 |
| E13 | Replay of today's dig scores more | Stats and streak unchanged (R1.4) |
| E14 | Guess "  " | Ignored, no shake (R2.6) |
| E15 | "Name a famous hoax", guess "The Cardiff Giant" | Cardiff Giant ("the" dropped, R3.1) |
| E16 | Volcanic eruptions, guess "krakatoa" | 1883 eruption of Krakatoa (R3.3) |
| E17 | Political scandals, guess "watergate" | Watergate scandal, never Qatargate (R3.3 before R3.5) |
| E18 | Intelligence agencies, guess "cia" | Central Intelligence Agency (R3.2 initials) |
| E19 | Magicians, guess "houdni" | Harry Houdini (R3.5 word typo) |
| E20 | Shipwrecks, guess "ship" | Miss (R3.4) |
| E21 | Programming languages, guess "python" when Python is missing from the list | Miss, never Cython (R3.5 first letter); the missing answer is a list bug (R4) |
| E22 | Typing "houdi" | Nothing shown until it counts; at "houdini" the box shows "↳ Harry Houdini" (R3.8) |
| E23 | Egyptian gods, guess "ra" | Ra (R3.9) |
