---
title: "A basmala on its own line opens the next section"
summary: "In the Shamela copies of al-Bukhari (Sultaniyya) and Muslim (Abd al-Baqi) the basmala before a kitab or a new part is printed on its own line before the heading, so a builder that cuts a hadith at the heading hands the basmala to the hadith before it."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The owner saw al-Bukhari 7 (Heraclius) end with ﷽ in the app, where the print sets it over «كتاب الإيمان» on the next page. 78 Bukhari and 45 Muslim hadith ended the same way. Looking at every kitab boundary showed the same cut also dropped text: words printed after a kitab title and before its first bab («كتاب الإكراه», «كتاب الغسل», Muslim's opening khutba) went nowhere, a kitab whose heading has no «كتاب» in the copy («أبواب صلاة الخوف», printed «باب صلاة الخوف» after the basmala) swallowed hadith 942 into the kitab before it, and Muslim's kitab headings («٥ - كتاب المساجد…») were never found because of the number before «كتاب», so 92 Muslim hadith sat in the wrong kitab and «كتاب صفات المنافقين» was missing."
approach: "A basmala that starts a line (﷽, or «بسم الله الرحمن الرحيم» written out in Muslim) starts the heading after it, unless a hadith comes before that heading or it is the first line of the current heading's own text (the tafsir's ﷽ explained after «كتاب التفسير»). The hadith ends there and the basmala becomes the kitab's or bab's `opening`. A kitab heading may carry a number and brackets before «كتاب»; a kitab the copy prints with no «كتاب» starts at the last basmala before its first bab. Words between a kitab heading and its first bab or hadith become an untitled first bab («في أول الكتاب، قبل أول باب»)."
outcome: "solved"
conditions: "scripts/hadith/buildSahihayn.ts on turath 1681 and 1727, 2026-12-02."
evidence: "Shamela 1681 pages 17 (Sultaniyya 1/10), 1533, 10013; Shamela 1727 «٥ - كتاب المساجد» before 520 (1/370); the count of basmalas before and after the change (each one moved, one in each book shown for the first time); hadith-api section starts for al-Bukhari agree except where the print joins two numbers."
implication: "When a builder cuts a text at headings, check what sits between the last item and the heading (basmala, part titles, the author's words) and give it a home, then count each kind of mark before and after so nothing is dropped or doubled. A downloaded book must carry a stamp of the build it came from, or a phone keeps an old copy whose positions no longer match the shipped index."
date: "2026-12-02"
topics: ["source-extraction","text-matching"]
buildsOn: []
---

## Left for the data week

- al-Bukhari 3488 ends with «المناقب»: the copy puts its heading mark after «المناقب / باب».
- «كتاب الحولات» is Shamela's table of contents; the print says «الحوالات».
