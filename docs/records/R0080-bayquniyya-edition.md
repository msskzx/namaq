---
title: "The Bayquniyya comes from al-Qasim's critical edition, with its hamzat al-wasl from the print"
summary: "The hadith terms page needed one trusted edition of al-Bayquni's poem. The audit in PR #1134 proposed Dar al-Mughni (Shamela 8567). Al-Qasim's «متون طالب العلم، المستوى الثالث» (5th printing 1441, turath 573) is a critical edition from twelve manuscripts, and its digital text matches the printed PDF except for twelve alif-wasla signs, which the build restores from the print."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "Two editions of the poem were within reach on turath. Dar al-Mughni (Shamela 8567, 1st 1420) has pages that match its print, but its readings differ from the manuscript-based text in places (verse 31 «كرد» where al-Qasim prints «يرد», and verse 34), and its second printing's scan shows digital slips such as «يخلف» for «يخالف» (v21) and «متقق» for «متفق» (v29). Al-Qasim's edition is collated on twelve manuscripts and fully vocalised. Read against the printed PDF (files.turath.io/pdf/motoon_qassim/motoon_3.pdf, pp. 27-32), turath's text writes a plain alif where the print has «ٱ» (hamzat al-wasl) twelve times: verses 2, 3, 5, 12, 18, 23, 25, 26, 27 (twice), 29 and 31."
approach: "Pin the turath JSON (data/inputs.lock.json, turath-573). scripts/hadith/buildBayquniyya.ts reads pages 27-32, takes each numbered verse and its two halves, checks the numbers run 1 to 34, and replaces the twelve words by their printed form. It finds each word by its bare letters, so a change in the source fails the build instead of passing silently. Every other letter and mark is turath's, which matched the print. While VOWELS_PERMITTED is false in that script, the build then writes the letters alone: every vowel mark is dropped and «ٱ» becomes a plain alif. The poem is carried whole as one Preserved book (shared/hadith/bayquniyya.ts); the 32 terms are named lists of whole verses, nothing cut inside a verse."
outcome: "solved"
conditions: "turath.io book 573 as pinned on 2026-12-04; the 5th printing of al-Qasim's collection (1441)."
evidence: "data/inputs.lock.json (turath-573); scripts/hadith/buildBayquniyya.ts; shared/data/hadith/bayquniyya.json; the print pp. 27-32; PR #1134 (docs/audits/2026-11-21-hadith-sciences.md)"
implication: "When a digital host and its print differ only in signs such as hamzat al-wasl, take the print's form with a named list in the build that fails if the source moves. Prefer a critical edition built on manuscripts over one whose only check is the digital copy. The collection's copyright page says «حقوق الطبع محفوظة»; the poem is the old author's and the vocalisation is the editor's. The owner decided on 2026-12-31 that the vocalisation stays out until the rights holder, مؤسسة طالب العلم, permits it in writing."
date: "2026-12-04"
topics: ["source-extraction","text-matching"]
---

The verse-to-page map is 1-5 on p. 27, 6-11 p. 28, 12-17 p. 29, 18-23 p. 30, 24-29 p. 31, 30-34 p. 32.

To bring the vowels back after a written permission:

1. Set `VOWELS_PERMITTED` to true in `scripts/hadith/buildBayquniyya.ts`.
2. Run `npm run graph:ingest`, then `npm run graph:build -- --artifact=hadith:bayquniyya`. The pinned turath file is
   downloaded and never committed.
3. Remove the test in `shared/hadith/bayquniyya.test.ts` that forbids the marks, and the three `bayquniyya:complete`
   exemptions in `shared/quiz/giveaway.test.ts`. The voweled «أَوْ» is not flagged there, so they would fail as unused.
4. Restore the licence line in `shared/sources.ts` with the date of the permission.
5. Refresh `data/graph.lock.json` with `npm run graph:build -- --target=phone --offline --update-lock`.
