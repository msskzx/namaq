---
title: "On iPhone a dot stays where its letter stood before kerning"
summary: "In the story-card font the dots are separate glyphs, placed before kerning; Apple's CoreText does not move them when kerning then shifts the letter, so «الجذع» lost its dot to the side. The font now kerns first."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "On the owner's iPhone the dot of the dhal in the card title «حنين الجذع» stood beside its letter. The web build, and so every screenshot of ours, showed it in place."
approach: "Aref Ruqaa builds a dotted letter from a bare letter and a dot, and attaches the dot with a mark lookup. Its kerning comes in later lookups and moves the letter by its XPlacement (the dhal before a final ain by 244 of 1000 units). HarfBuzz (Chromium, Android) settles attachments last, so the dot follows. CoreText places the dot when the mark lookup runs and leaves it there. `python3 scripts/fonts/kernBeforeMarks.py <font>` puts the lookups that move a letter sideways before the mark lookups. The kerning lookup also raises some letters, and that part stays after the marks: the font was drawn with dots that do not rise with them."
outcome: "solved"
conditions: "Aref Ruqaa Bold 1.003; CoreText on macOS 26.6 (the same engine as iOS). HarfBuzz gives the same positions for the old and the new font."
evidence: "scripts/fonts/kernBeforeMarks.py, mobile/assets/fonts/ArefRuqaa-Bold.ttf"
implication: "A Chromium screenshot cannot show this. Before adding an Arabic font with separate dots, compare its glyph positions in CoreText (CTRunGetPositions on a Mac) with HarfBuzz's for every word the app sets in it."
date: "2026-12-31"
topics: ["mobile"]
buildsOn: ["R0087"]
---

The text of the title was right and the font drew it well in the browser, so the
cause had to be the shaping engine. A small Swift script on the owner's Mac
printed the glyph positions: the dot stood 244 units to the right of where
HarfBuzz puts it, exactly the distance the letter had been kerned.

## Tried

- Moving only the pair kerning before the marks: changed nothing in CoreText, because this pair is kerned by the contextual lookup after it.
- Moving that contextual lookup whole: the dhal was right, but the two dots of a final ta marbuta after a waw or ra rose by 146 units, because the same lookup also raises letters. Splitting it in two kept both right.
