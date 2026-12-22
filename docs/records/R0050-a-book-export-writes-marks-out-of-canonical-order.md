---
title: "A book export writes marks out of canonical order"
summary: "Turath's export of al-Itqan writes shadda before fatha, so vowelled patterns typed in canonical order matched nothing until both sides were NFC-normalized; its headings are bare short lines, told from verse by their neighbours."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The balagha sheet shows al-Suyuti's al-Itqan paragraphs under his own headings. Reading kinds 52 to 58 from Turath's export of Shamela 11728, the regex for «النَّوْعُ … وَالْخَمْسُونَ» found no kind at all, though the text looked identical. Then, with kinds found, short lines of poetry were taken for device headings, and one kind's title was a plain line rather than a marked title."
approach: "NFC-normalize the page text and the source file holding the patterns. Read a short line (five words or fewer, no Quran, no closing colon or full stop) as a heading only when neither neighbour is as short as a line of verse (eight words); a kind's title never counts as that neighbour. Generic headings (a note, a rule, a closing word) leave the device heading before them in force."
outcome: "solved"
conditions: "Turath books-v3/11728.json, sha 56e52b86…; Shamela pages 884-1095."
evidence: "scripts/quran/itqanBalagha.ts, scripts/quran/itqanBook.ts, scripts/quran/itqanBook.test.ts, scripts/quran/buildItqanBalagha.ts, scripts/quran/itqanBalagha.test.ts, shared/quran/itqanBalagha.test.ts"
implication: "Before matching vowelled Arabic from any export, normalize both sides to NFC: the same word can be stored with its marks in another order and look the same on screen. A heading in a flat text is known by its neighbours, not by its own length."
date: "2026-11-16"
topics: ["text-matching","source-extraction"]
buildsOn: ["namaq/R0043-a-book-quoting-the-quran-in-its-own-spelling-meets-the-mushaf-by-consonants","namaq/R0049-a-tafsir-that-vocalizes-only-the-quran-marks-its-quotes"]
---

Page 942 looked like a stray piece: it sits after 3/178 under a second title of kind 55, is numbered 3/68, and starts with «...». Until 2026-12-22 it was left out by id. It is printed page 3/168. The copy has no 168, page 167 ends «ووجه إفادته الحصر أن», 942 goes on «الاستثناء المفرغ لا بد أن يتوجه» and ends «لو كان اجتماع تأكيدين يفيد الحصر», and 169 opens «لأفاده». Leaving it out had joined 167 to 169 in the middle of a sentence. So before dropping a page as stray, look for a gap in the printed numbers and read the sentences on both sides of it.

The «...» is the export's own mark where it moved a title to the top of a page. Volumes 2 to 4 open the same way, and there the book's own title follows the dots. Pages 1 to 7 are served a second time as 8 to 14.

## Tried

- Match the kind titles as typed → no match; the export's «النَّوْعُ» stores shadda then fatha.
- Any short line is a heading → half-lines of poetry became device names.
