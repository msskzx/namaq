---
title: "A check file can drop the words another view draws"
summary: "The al-Adhkar witness file held report 207 without «قُلْ هُوَ اللَّهُ أحَدٌ وَالمُعَوِّذَتَيْنِ», because that item draws the surahs from the mushaf. Shown as the full report, the file would have dropped words of al-Nawawi's text."
disclosure: "open"
sourceProject: "namaq"
kind: "obstacle"
problem: "shared/adhkar/author-excerpts.json was built (by a script since lost) to check that each shown dhikr's words are in its report. For the one item whose content is Quran ranges, the builder left the Quran words out of the report. Every content test still passed, since they only ask that our words are inside the report, not that the report is whole."
approach: "npm run adhkar:check now rebuilds every report from the pinned edition (turath 1956): from «N - » to the next report or chapter title, editor footnote marks removed, lines joined. The file must equal that span, except a later author's note named in EDITOR_ADDITIONS (R0059). Report 207 was taken back from the book's own span."
outcome: "solved"
conditions: "al-Adhkar, al-Arna'ut edition (Dar al-Fikr 1414/1994), turath 1956, report 207, printed page 77. 2026-12-04."
evidence: "scripts/adhkar/checkWitness.ts (reportSpans); shared/adhkar/author-excerpts.json, report 207"
implication: "A file written to check a selection is not yet the book's text. Before showing it as the whole passage, rebuild it from the pinned edition and compare the two in full, not by containment."
date: "2026-12-04"
topics: ["source-extraction","evidence-model"]
buildsOn: ["namaq/R0059-a-later-author-can-be-in-the-main-text"]
---

Containment tests (our words are inside the report) cannot see a report that is
missing words. Equality with the pinned page span can.
