# Rabbit Hole: the rule book

This is the logic of the game, written down before the code. Tests are written **from these rules and examples**, not from the code. If code and rule book disagree, the code is wrong. If a rule is wrong, Welles changes it here first, then the code follows.

Version: 16 Dec 2026 (Krillion-style play, rabbit-hole topics).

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
- R3.1 Normalize both sides: lowercase, strip accents (é → e), remove punctuation, turn "&" into "and", drop a leading "the", "a" or "an", squeeze spaces.
- R3.2 Exact match on the answer's name or any alias → that answer.
- R3.3 **People: the surname alone counts** when only one person in that list has that surname ("Aldrin" → Buzz Aldrin). If two or more share it ("Armstrong" when the list has Neil and another Armstrong), the surname alone matches the most famous one (lowest rank).
- R3.4 If an alias belongs to more than one answer, it matches the most famous one (lowest rank). An alias that is exactly another answer's name never points away from that answer.
- R3.5 Typos: for guesses of 5+ letters, allow 1 wrong letter up to 8 letters and 2 wrong letters from 9 letters up. Guesses of 4 letters or fewer must match exactly. If two answers are equally close, take the most famous.
- R3.6 Aliases of 2 characters or fewer are not used for matching (they cause false hits).
- R3.7 A guess that's an exact match beats a typo match, always.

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
