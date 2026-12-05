---
title: "A host heading mark is not a heading"
summary: "Reading Maqayis al-Lugha from turath.io by its heading marks looked right, but the host also marks parts of words and verses as headings, leaves headings unmarked, puts footnote numbers after headings, and runs on past each volume's end into the editor's lists."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The first build of Maqayis al-Lugha (turath 21710) opened an entry at each `data-type='title'` mark. A blind review of the output found several faults. The host marked «خَرج» inside the verse «خَرجنا نُغالى» as a heading, so the Quran root خرج linked to a verse fragment, while the real «خرج» heading had no mark and sat inside خرث. Footnote numbers left after headings («كون ١») came out as lines of the author's text. Each volume's «تم الجزء … بتقسيم محققه» line and the editor's reference lists were glued onto the volume's last entry, which cited «ج ١ ص ٥١٣–٣». Chapter headings were keyed as the root «باب»."
approach: "scripts/lexicon/maqayis.ts reads a mark as a heading only when nothing follows it on the line but the rest of the heading. A mark followed directly by letters goes back into its line as plain text. A bare line of root letters followed by «الخاء والراء…» becomes a heading. A footnote number after a heading is dropped. Each volume stops at «تم الجزء», volume 6 stops at the editor's key to references, and an open entry closes when the volume changes. Only a heading of one or two words gives a root key."
outcome: "solved"
conditions: "turath.io books-v3 export of Shamela 21710, pinned 2026-12-05."
evidence: "scripts/lexicon/maqayis.ts, scripts/lexicon/maqayis.test.ts, shared/preserved.test.ts (no footnote mark or HTML in any entry)."
implication: "In a turath export, a heading mark is the host's guess. Check what follows it on the line, look for headings it missed by the author's own formula, and stop at the edition's own end-of-volume line."
date: "2026-12-05"
topics: ["source-extraction"]
---

R0081 found the same kind of host faults in Mukhtar al-Sihah, at page boundaries rather than at heading marks.
