# Rabbit Hole: concise play area (14 Dec 2026)

**What I counted (iPhone-size screen, live build b8720f6):**
- Prompt screen: 10 things to tap, plus a depth shown twice (the shaft and the layer bar) and an "In this file: 7 Common (+10) · 9 Uncommon..." line.
- Answer screen: **40** things to tap. Every answer in the bank is its own button, so the screen runs about 5 phone screens long and you scroll a lot to reach Next.
- Home: 8. End: 8.

**Goal:** while playing, the player sees one thing to read and one thing to do. Everything fits one phone screen without scrolling.

**Where to run it:** the same AI Studio Build chat. Push when done and I'll check it.

```
Polish the gameplay so it feels simple and smooth. Fewer buttons, less text, nothing to scroll while playing. Keep the pixel look, colors and fonts exactly as they are. Don't change scoring, content or the end-screen share text.

PROMPT SCREEN (must fit a 390x844 phone screen without scrolling, with the keyboard closed)
1. Header: "RABBIT HOLE" and "File #N" only. Move the sound toggle into the How to play modal.
2. Merge the depth display: keep the shaft with the rabbit (make it about 40% shorter) and show "120 ft · Burrow" on it. Remove the separate 6-layer bar while playing; show it only on the end screen.
3. Prompt card: "1/8" and a thin timer bar at the top (no category name, no seconds number), then the prompt in big text, then the input. Remove the "In this file: 7 Common..." line.
4. Buttons: the input with "Dig" next to it on the same row (Enter also digs). Under it, one small text link "Skip". Remove the Clue button. Instead, after the 2nd wrong guess, show one clue line automatically under the input (the masked common answer, like "E_ _ _ _ _ Snowden").
5. Hide the footer links (About, Privacy, Contact, How to play) while a round is in progress. Show them on the home screen and the end screen.

ANSWER SCREEN (must fit one phone screen; Next must be visible without scrolling)
6. Show only: the tier badge and "+25 ft", the answer name, the one-line fact, a small "Source" link, and one line "Deepest answer: Mary Toft rabbit hoax (+100 ft)" in plain text (not a button). Then the Next button.
7. Remove the 4-tier dossier breakdown with all the answer buttons from this screen.
8. On a miss or time-out, show "Not in the files" and 2 common answers as plain text ("People said: Bigfoot, Crop circles"), then Next.
9. Scroll to the top of the answer card when it appears, so the player never has to hunt for it.

END SCREEN
10. Keep the depth result, the layer bar, Share (big, main button) and Replay Same File (small text link under it).
11. In the file log, each prompt row gets a small "All answers" toggle that expands that prompt's full answer list by tier (plain text, not buttons). Collapsed by default. This is where the full breakdown moved.
12. Keep the streak/stats box and the footer.

Test on a 390x844 screen: the prompt screen and the answer screen must not scroll. Count the tappable things: the prompt screen should have 3 (input, Dig, Skip) and the answer screen 2 (Source, Next).
```
