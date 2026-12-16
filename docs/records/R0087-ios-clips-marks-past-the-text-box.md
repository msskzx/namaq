---
title: "iOS draws a text only inside its own box, so Arabic marks past the line box are cut"
summary: "Tashkeel at the top of large Amiri text and the mushaf's sakta sign were cut on iPhone; each font's ink reaches past its line box, so ui/Text gives every text box that room inside it and takes it back outside."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "On the owner's iPhone the marks above large Arabic text (the Umar scene title, then many places) were cut flat at the top, and in the mushaf the sakta sign over «مَنۡۜ» (al-Qiyamah 27) was cut at its end. The web build showed every mark whole."
approach: "React Native on iOS draws a paragraph in drawRect of a view as big as the Text's own box (RCTParagraphComponentView), so ink outside that box is never drawn. Amiri's line box is 1.758 em (ascent 1.124, descent 0.634), but its vowelled words reach 1.48 em up and 1.04 em down, and 0.3 to 0.4 em past their advance; the KFGQPC Hafs mushaf words reach 1.23 em up (ascent 1.172) and up to 0.94 em to the side (sakta, madd over a word's edge). A lineHeight under 1.758 em makes it worse: iOS keeps the descent and cuts the top. `node scripts/ink-reach.mjs` in mobile/ measures each font's reach over every word the app ships (Chromium's canvas ink box) into `mobile/src/lib/inkReach.ts`, keyed by font role (`FONT_ROLE` in `mobile/src/lib/fonts.ts`, the one place that names the fonts). On native, ui/Text gives every outermost text the padding its size, line height and font need, takes the same amount back as a negative margin (layout unchanged), a negative hitSlop (the added room takes no taps, so the next mushaf word keeps its own), and reports onLayout, measure, measureInWindow and measureLayout without it (measured lines and the word boxes a long press searches keep their sizes)."
outcome: "solved"
conditions: "React Native 0.88 Fabric on iOS; fonts Amiri and KFGQPC Hafs v18. The web build draws outside a text's box, so it never showed the bug; the screenshots imitated iOS by clipping every text."
evidence: "mobile/src/ui/inkRoom.ts, mobile/src/ui/Text.tsx, mobile/scripts/ink-reach.mjs, mobile/src/ui/inkRoom.test.ts"
implication: "A taller lineHeight does not fix cut marks: the first line's top and the last line's bottom are cut by the box itself. Give the box room inside and take it back outside. A text that paints its own box (background, border, overflow hidden) is left alone, since its box would grow: a word drawn with its own band (a tree word with `backgroundColor`) can still lose a mark while highlighted; give such a text room in its own style. After a font changes, measure the reach again."
date: "2026-12-16"
topics: ["mobile"]
buildsOn: ["R0030"]
---

The owner saw it first in the Umar scene's large title, then in the mushaf, and
said it was everywhere. The Umar thread found the scene's lineHeight (1.6 em)
below Amiri's natural 1.76 em. That is one cause, but even at the natural line
height Amiri's own vowelled words draw outside its line box: «خَطَأٌ» reaches
1.48 em above the baseline, «بَقِيٍّ» 1.04 em below.

Reading React Native's iOS text code settled where the cut comes from:
`RCTParagraphTextView` takes the paragraph view's bounds and draws in
`drawRect`, which cannot paint outside them. Padding grows those bounds, and a
negative margin of the same size keeps every neighbour where it was.

Room is given only on the native platforms; the web build already draws marks
outside the box, and growing boxes there would change what the UI tests click.

## Tried

- A taller lineHeight: only moves the cut, since iOS centres the glyphs in the line and the box still ends at the first line's top.
- Font metrics alone (hhea, OS/2 win ascent): the win metrics are the designer's clipping box but stacked marks still pass them (Amiri's below 0.91 em, words reach 1.04 em), so the reach is measured from the words themselves.
