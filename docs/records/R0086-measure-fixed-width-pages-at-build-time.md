---
title: "Measure fixed-width pages at build time, not on the reader's phone"
summary: "The Rahman scene drew all its blocks hidden on the phone and waited 600 ms before showing page 1; its heights depend only on the content and the text engine, so they now ship measured from the web export."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "A paged scene measured every block of every part on the reader's phone (about 5,000 hidden views), then waited a fixed 600 ms before showing the first page. Opening it took about 1.4 s on a fast Mac and longer on a phone."
approach: "The pages are laid out at one fixed width and scaled to the screen, so a block's height depends only on its content, the fonts and the text size. `npm run rahman-sizes` measures every block once from the static web export (the same helper as `npm run tree-sizes`) and ships the heights with a fingerprint of the files that draw them. A test fails when the fingerprint no longer matches. Each page also shrinks itself when its real content is taller than the room, so a phone whose text runs taller than Chromium's still fits. With a larger text size the scene measures live, the first two parts first and the rest in batches, with no fixed wait."
outcome: "solved"
conditions: "Pages of fixed logical width scaled to the screen; fonts loaded before the app renders (`useFonts` in the root layout); one shipped set at the default text size."
evidence: "mobile/src/lib/rahmanSizes.ts, mobile/scripts/rahman-sizes.mjs, mobile/scripts/webMeasure.mjs, mobile/src/lib/rahmanSizes.test.ts"
implication: "Before measuring hidden content on the phone, ask what the layout depends on. If it is only fixed-width content and the text engine, measure it at build time and ship it, with a test that fails when the content changes."
date: "2026-12-16"
topics: ["mobile","build-tooling"]
---

The owner noticed that the «الرحمن» scene took a long time to open. It had to
know every block's height before it could split the blocks into 9:16 pages, so
on every first open it drew all 98 blocks hidden. That one draw took about
0.5 s before even the loading dots showed. It then waited a fixed 600 ms after
the last height arrived. On the web build the whole open took about 1.4 s.

Phone size plays no part: every page is laid out at one width
(`PAGE_W`) and scaled to fit the screen. A block's height depends only on its
content, the fonts and the reader's text size. The owner asked why not measure
it ahead of time, then, since "the user will not invent the phone".

The heights now ship in `mobile/src/lib/rahmanSizes.json`. The scene lays out
its pages from them in its first render, and the first page shows in about
0.42 s on the same web build. The 600 ms wait is gone everywhere: fonts are
loaded before the app renders, so heights do not change after the first
layout.

The heights come from Chromium, not from iOS. A line can wrap differently on a
phone, so each page measures its own content as it is drawn and scales it down
when it is taller than the room. A slightly taller block costs a slightly
smaller page, never cut text.

The same pattern is met in two other places, both lighter. The mushaf page
measures its words' natural widths hidden on its first open per session
(`MushafPageView`). `SharePages` measures every block before a share, with a
fixed 150 ms wait. Neither is on a screen's first open for every reader.

## Tried

- Measuring on the iOS simulator through Expo Go, reading the heights from the Metro log → the simulator's SpringBoard aborted and Expo Go hit the launch watchdog under memory pressure on an 8 GB Mac running Metro, a web server and the simulator at once. Dropped for the web export, which needs no dev server and no simulator.
- Keeping the 600 ms settle "for late fonts" → not needed: the root layout loads every font before it renders the app.
