---
title: "A host page is not a dictionary entry"
summary: "Reading Mukhtar al-Sihah from turath.io one host page per entry looked right, because almost every page holds one entry, but the host also splits words and brackets across pages, hides headings behind the editor's brackets and inserts printed-page marks, so five Quran roots got broken or wrong entries."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The first build of Mukhtar al-Sihah (turath 23193) opened a new entry at the top of every host page and at each heading line it could read. A blind review found: «[كيد] ك ي د:» was not read as a heading, so كيد stayed inside كيت and the Quran root fell through to «ك و د»; جيب reached «ج و ب» because the weak-middle fallback swapped ي for و; 235 entries showed the host's «⦗٦٤⦘» page marks with a line break mid-sentence; and four host pages began mid-word or mid-bracket («(ال» / «ْأَمْتُ)», a lone «[» ending ورد and ينع)."
approach: "Read the book as one stream of lines (scripts/lexicon/mukhtar.ts). A host page whose first line continues an open bracket or starts with a vowel mark is joined to the line before, and so is one whose line before ends in a pointer's «فِي» (sixteen pointers such as «أُجَاجٌ فِي» / «أج ج.» were cut there, each half showing as its own entry); a lone opening fragment at a page end moves forward onto the next page. A heading may sit behind the editor's [..] or (..) mark. The ⦗n⦘ marks and their line break are dropped and the entry cites both printed pages. The weak-middle fallback tries only the alif form, and the few roots al-Razi files elsewhere, or whose heading the host dropped, are listed by hand in aliases.json with a word the entry must contain."
outcome: "solved"
conditions: "turath.io books-v3 export of Shamela 23193, pinned 2026-12-04."
evidence: "scripts/lexicon/mukhtar.ts, scripts/lexicon/mukhtar.test.ts, shared/preserved.test.ts (no ⦗ in any entry)."
implication: "In a turath export, a page boundary is the host's, not the author's: check what sits on both sides of it before treating it as a break, and check that each root link lands on an entry that actually contains a word of that root."
date: "2026-12-04"
topics: ["source-extraction"]
---

R0040 already noted the ⦗page⦘ marks in turath exports; the Mukhtar build missed them because its first pass checked only headings and root counts, not the text inside entries.

The host dropped one heading outright: «أ م ت» on printed page 21 (host page 174) starts with «- (الْأَمْتُ)», so the entry has no key. An alias can point at an entry with no key, and أمت (Taha 107) reaches it that way.

Sixteen Quran roots still have no entry, among them حطب and نكح. مرا reaches «م ر ا» on page 3085 by alias: al-Razi spells two headings «م ر ا», and only the first holds «(الْمَرْءُ)». The host pages around them run without a gap (810 to 816 and 3397 to 3406), so the host lost no page there; whether the print has them is a check against the scans in the data pass.
