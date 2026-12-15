# Rabbit Hole vs. top daily web games (14 Dec 2026)

## Where the game is now
All 3 fix prompts landed: 30 prompts, 31 to 34 answers each, new depth layers, 45 s timer, dev panel gone, GitHub Pages build in /docs, real About/Privacy/Contact pages. Tests pass (12 of 12). Answer coverage is much better (Gutenberg, James Watt, Eli Whitney and Assange now count) but still has holes (Isaac Newton is rejected for "famous inventor"). Content is still marked "draft" and needs the source check.

## What the top games do that Rabbit Hole should take
1. **Accept every valid answer.** Raph Koster's critique of NYT Connections: being marked wrong for a valid answer feels unfair, and games that accept any valid answer feel better. Immaculate Grid accepts any player who fits the square.
2. **Reward rare answers with a score.** Immaculate Grid added a rarity score "to encourage players to think of lesser known answers" (Wikipedia). That's Rabbit Hole's tiers, so the core idea is proven.
3. **Short sessions.** Josh Wardle built Wordle for "just three minutes" a day. Rabbit Hole at 8 prompts x 45 s can run 6 minutes. Recommendation: 5 prompts.
4. **Easy first, hard last.** Connections ranks its groups yellow (easy) to purple (hard). Rabbit Hole should order each day's prompts from easiest to hardest so the first answer always lands.
5. **Never make people feel dumb.** Koster says trivia-heavy puzzles make players who lack the knowledge "feel stupid". Every miss should still show 2 or 3 answers they'd recognize.
6. **Calm, not stressful.** NYT Games' Jonathan Knight talks about "thoughtful play" and restraint (Creative Review). Wordle has no timer. Recommendation: drop the per-prompt timer and use 3 guesses per prompt instead (like Immaculate Grid's limited guesses).
7. **Clean share grid.** Wordle's emoji grid spread the game. Rabbit Hole already has one with a color per tier. Keep it.
8. **Retention over reach.** Knight calls stickiness the top number. The streak and stats are already there.

## How to capture all the answers and score by rarity (no server)
- Build each prompt's answer bank from Wikipedia's own list pages and categories (e.g. "List of inventors"), not from model memory. That gives 100 to 300+ answers per prompt, each with its Wikipedia page as the source.
- Score rarity by Wikipedia pageviews over the last 12 months (free Wikimedia Analytics API). Within each prompt: top 20% most viewed = common, next 30% = uncommon, next 30% = rare, bottom 20% = deep. It's objective and sourced, and it's the closest thing to "how many people know this" without a server.
- This runs once as a script on your computer or mine before publishing, then the game stays fully static.
- Immaculate Grid scores rarity from what other players picked, which needs a server. Pageviews get close without one.

## Sources
- Immaculate Grid: https://en.wikipedia.org/wiki/Immaculate_Grid
- Raph Koster, "Why NYT's Connections makes you feel bad": https://www.raphkoster.com/2023/09/02/why-nyts-connections-makes-you-feel-bad/
- Josh Wardle on Wordle's design: https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success
- NYT Games design (Jonathan Knight): https://www.creativereview.co.uk/new-york-times-games-wordle-crossplay-design-jonathan-knight/
- NYT Connections (difficulty colors): https://en.wikipedia.org/wiki/The_New_York_Times_Connections
- Wikimedia pageviews API: https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/documentation/getting-started.html
