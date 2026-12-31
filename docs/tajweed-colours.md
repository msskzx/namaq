# Tajweed colours

A switch in the mushaf settings, off by default (owner, 2026-12-25), colours the letters that carry a tajweed rule.
The owner chose six colours over four and over one rule at a time, because four would show every madd in one colour
and hide its length.

| Code | Colour in the key | What it covers |
| --- | --- | --- |
| 1 | مد لازم | six counts |
| 2 | مد متصل ومنفصل | four or five counts, with the long silah («بِهِۦٓ») |
| 3 | مد عارض للسكون | two, four or six counts at the end of an ayah |
| 4 | غنة | doubled noon and meem, ikhfa, iqlab, and the letter that a noon or tanween merges into with ghunnah |
| 5 | قلقلة | the five letters with sukun, and at the end of an ayah |
| 6 | لا يُنطق | hamzat al-wasl, the lam before a sun letter, written letters that are not read, and a letter merged into the next |

The natural two-count madd and tafkhim have no colour. The names and order are `TAJWEED_RULES` in
`shared/quran/tajweed.ts`.

## Where the marks come from

[Quran.ws](https://github.com/quran-ws/quran-tajweed), pinned in `data/inputs.lock.json` to one commit: its marks, its
list of rules and the text the marks were made on. The marks are CC BY 4.0. The project names no reviewer, and 29 of
its 201 rules say they need review, so we do not take it on trust:

- **The text.** `scripts/quran/buildTajweed.ts` compares every letter of its text with our Complex text and stops the build
  at the first difference. The one difference it accepts is a tatweel in 33 ayat.
- **The marks, against a second data set.** We compared 6,227 ayat with
  [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed). The two disagreed on 94 words, and nine ayat could
  not be lined up. We read all of these on «مصحف التجويد والتحفيظ», printed by Dar al-Ma'rifa
  ([scan](https://archive.org/details/Quran26), scan page = mushaf page + 8).
- **The marks, against themselves.** We listed each rule by the letters it falls on and read the odd ones on the print.

A place where both data sets agree and the letters look usual was not read on the print.

## Corrections

`scripts/quran/tajweedCorrections.json` lists the words we changed, each with the codes the print gives. The build
fails if a correction no longer fits its word or no longer changes anything. Four rules in the builder replace longer
lists:

- A doubled letter that opens an ayah stays plain, because the ayah before it ends with a stop (61 ayat, 45 of them read
  on the print).
- A bare letter before a different doubled letter is not read («قَد تَّبَيَّنَ», «قُل رَّبِّ», «نَخۡلُقكُّم»). The source marks
  none of these 73 words. We read 64 of them on the print, and all are grey there. The ط of «أَحَطتُ» and «بَسَطتَ» stays
  plain, in the source and here, since part of it is still heard.
- A bare noon or meem before the same doubled letter stays plain, and only the second letter takes the ghunnah
  («لَن نَّصۡبِرَ», «لَكُم مَّا»). The other letters do the same («قُل لَّوۡ»). The source greys the noon (150 places) and
  gives the first meem a ghunnah (822 places).
- After a tanween that merges with ghunnah, only the next word's letter takes the colour. The source's mark also covers
  the alif of the tanween («مَرَضٗاۖ وَلَهُمۡ»), which has no ghunnah.

## What a colour cannot show

A colour covers a letter with all its marks, because splitting a vowel from its letter breaks the font's shaping. So a
merged tanween stays plain, the dagger alif takes its letter with it («ٱلرَّحۡمَٰنُ» at the end of an ayah), and a stop sign
takes the colour of the letter under it.

The marks assume a stop at the end of every ayah and nowhere else. So hamzat al-wasl is grey at the start of any word inside
an ayah («ٱلۡكِتَٰبُ»). The print greys it only after a prefix («بِٱلۡغَيۡبِ»), because a reader may start at the word.

## Drawing

The build writes one string for each ayah to `app_ayah.tajweed`: the words split by spaces, one digit for each letter (0 for
none). The app reads an ayah's string the first time that ayah is drawn with the switch on, so the switch costs nothing
while it is off.

`TajweedLetters` colours the mushaf page, and every word in an `AyahFlow` that has its place. A word on the
yellow, rose or green band keeps its colours. The yellow and green bands are quieter while the switch is on
(`tajweedBands`, owner 2026-12-29); the band of a forgotten word is the same with the switch on or off (owner
2026-12-31). A word stays in one colour when it sits on a band of the mutashabihat, when the recite check grades it, when its text is muted, and in a scene, whose text has its own
colour. Share videos and the tree have no tajweed colours.

The colours are ours, not a printed mushaf's. `palette.tajweed` holds them for both themes, and the contrast test checks
them as text ([contrast.md](quality/contrast.md)).
