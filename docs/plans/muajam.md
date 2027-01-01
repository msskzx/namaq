# The dictionary («المعجم»)

Agreed with the owner on 2026-12-04 (sketch: `/mnt/project-files/muajam/sketch-dark.png`).

## Books

| Book | Edition | Host copy | In the app |
| --- | --- | --- | --- |
| مختار الصحاح, al-Razi (d. 666) | ed. Yusuf al-Shaykh Muhammad, al-Maktaba al-'Asriyya, 5th ed. 1420/1999 | turath 23193 (pinned as `turath-23193`) | built in |
| معجم مقاييس اللغة, Ibn Faris (d. 395) | ed. 'Abd al-Salam Harun, Dar al-Fikr 1399/1979 | turath 21710 (pinned as `turath-21710`) | a download, through the app's book downloads (`shared/books.ts`) |

Left out: لسان العرب (48 MB, no per-root index on the host; a download later if wanted), القاموس المحيط (too terse for an average learner), المعجم الوسيط (a modern work under copyright).

## Mukhtar al-Sihah

`npm run lexicon:mukhtar` (`scripts/lexicon/buildMukhtar.ts`) writes `shared/data/lexicon/mukhtar.js`.

- **Text.** Each entry is the edition's text. Only the host's marks go: its HTML tags, and its printed-page marks «⦗٦٤⦘» with the line break the host put before them (the entry then cites both pages, «ص ٦٣–٦٤»). The edition's own marks stay: the parentheses round headwords, its bracketed headings («[كيد] ك ي د:») and its ayah references such as «[الطور: ٤١]», as al-Raghib's references stay. This edition has no footnotes. Where the host split a word or a bracket across two of its pages («(ال» / «ْأَمْتُ)»), the two halves are joined again.
- **Entries.** An entry opens at a root heading («ب ر م:»), whether or not the host marked it, or at the top of a host page. Lines before the first heading on a page (al-Razi's pointers, «آفَةٌ فِي أوف.») are an entry with no root. A heading line with nothing after it gives no root, so the entry under it owns the root alone.
- **Quran roots.** A Quranic Arabic Corpus root reaches an entry through `headingsOf`: the exact heading first, then the weak-letter forms al-Razi files under (علو and قري under «ع ل ا» and «ق ر ا»; a weak middle letter only under alif, never swapping و and ي), then doubled roots. Only a root with exactly one entry is linked. `scripts/lexicon/aliases.json` links the rest by hand, each with the page id and a word that must be in the entry, for example كوكب under «ك ك ب», or أمت, whose heading the host dropped. Roots with no entry in our copy (نكح, طمث) stay unlinked until the data pass checks them against the print.
- **Drawing.** `shared/lexicon/mukhtar.ts` is the reader: it makes each entry's `Passage`, whole, with no cut. `MukhtarCard` draws it with `Preserved`, its source line under it.
- **The «المعجم» page.** It opens on the 28 letters (owner, 2026-12-25), read from the book's own chapters (`mukhtarLetters`). A letter opens its chapter: every entry in the book's order, with no cap, and the next letter at its end. A row shows the entry's opening, cut by one named rule (`mukhtarHead`): the heading before its colon («ك ت ب»), the whole entry when it is a short cross-reference («آفَةٌ فِي أوف.»), or else its first line, up to the first full stop or comma when that line is long. The book's own chapter openings («بَابُ الْبَاءِ») are rows too, drawn larger. The search («ابحث في المعجم») folds vowels and hamza forms. It lists a root typed with or without spaces first, then the entries that open with the word, then those that hold it anywhere.
- **The entry page.** It draws the whole entry, with no heading for the book: the source line names it (owner, 2026-12-30). A cross-reference («فِي أوف») is the heading, said once, and the entry it names is drawn under it, followed by `mukhtarPointsAt`, which reads both places of «فِي X وَفِي Y». Under the entries, outside any card, are the Quran words whose root links to the entry, each opening its word page.

## Maqayis al-Lugha

- **Text.** `scripts/lexicon/maqayis.ts` reads the pinned export from volume 1 on, so Harun's introduction stays out and Ibn Faris's own preface is the first entry. Each page loses the editor's footnotes (everything after the host's «_________» line) and their marks «(^١)». Marks the host wrote inside an ayah's braces («سَبَبًا (¬٣﴾») or as «(¬*)» go too. Where the host wrote a mark over a headword's closing parenthesis («(تَبَلْخَصَ (^٢»), the parenthesis comes back, but only when a parenthesis is open on that line; otherwise the mark just goes (1/508 «جِعْظَارٌ (^٢».»). Harun's bracketed headings and insertions («[بقر]», «[ابنُ]») stay, as with Mukhtar. A sentence cut by a printed page runs on with a space; a page that ends a sentence, a colon or a verse line starts a new line.
- **Entries.** An entry opens at each heading the host marks, and the heading stays as its first line, with what the print sets beside it («عت *»). A mark the host put around part of a word or a verse (`خَرج</span>نا`) is not a heading, and a bare root line before «الخاء والراء…» that the host did not mark is one. Each volume stops at the editor's «تم الجزء…» line, so his reference lists stay out, and so does his key to references at the end of volume 6. The book ends at Ibn Faris's «…الطيِّبين الطَّاهرين.»: the copyist's «قد وقعت الفراغة من كتابة…» (Harun's note: «كذا وردت عبارة ناسخ الأصل») and Harun's dated note and name after it stay out. A footnote number the host left after a heading is dropped. A heading of two to five letters, once vowels, shadda and the editor's brackets are set aside, gives the root key («أبّ» → ءب); a heading that gives two forms («عرو عرى») is keyed by the first. Chapter headings («باب الهمزة والراء وما يثلثهما», «كتاب الهاء») are entries with no root. Each entry keeps the Shamela page id of its first page, so its source line opens that page.
- **Quran roots.** They link through the same `headingsOf` as Mukhtar. Five roots match two headings and stay unlinked. 114 have no heading in our copy, among them عون, غلظ and يقظ, whose entries the export does not hold at all. Whether the print has them is a data-pass check.
- **In the app.** The book is `maqayis` in `shared/books.ts`, not built in, and the library downloads it from `data/books/maqayis.json`. Once it is downloaded, the word page gets the tab «ابن فارس», and the dictionary entry page shows his entry on the same root under al-Razi's.

## Quiz «في أي مادة؟»

The owner picked it on 2026-12-05 (sketch /mnt/project-files/muajam/feed-quiz/sketch-dark-v2.png, option أ). It teaches the skill a dictionary needs: finding a word's root.

- **Asked words.** A word of an ayah whose corpus lemmas carry one root, linked to a Mukhtar entry with a heading of spaced letters («س ر ا»). A word that writes its root's letters plainly in order («حَرَّمَ» under «ح ر م») is not asked: there is nothing to find. Hamza in any seat counts as one letter.
- **Choices.** The right heading and three of the book's own headings, written as the book writes them. A wrong heading has as many letters as the right one and shares two of them with it; every other letter is in the word, or is a weak letter or hamza that the word may have dropped. A heading whose entry writes the word itself is never a wrong choice, so only one choice holds it. A quiz asks each heading once.
- **Roots checked by hand (2027-01-01).** All 975 asked words were read beside their headings. `ALSO_ITS_ROOT` lists the second roots that scholars or the book itself give a word («مُسَمًّى» from «س م ا» or «و س م», «ذُرِّيَّة» from «ذ ر ر» or «ذ ر أ»), and none of them is offered as a wrong choice. Four words are not asked: «تَارَةً» and «هَلُمَّ», whose entries are «ت ي ر» and «هـ ل م» while the corpus gives «ت و ر» and «ل م م», «جِيد» (the neck), since the book has only «جَيِّد» under «ج و د», and «زَالَ يَزَالُ», which it puts under «ز و ل» though the corpus gives «ز ي ل». Nor is a word of the heading our copy misprints as «ش ك أ».
- **Where the right answer comes from.** The right heading comes from the word's QAC root and the reviewed root-to-heading link (`mukhtarOfRoot`, PR 1), not from the entry's text. Al-Razi files a word under its root, so a word is "found" under that heading even where the entry does not write that form of it (for example «ٱللَّه» under «أ ل هـ»). The wrong choices are the ones checked against the text.
- **Wording.** The question names no person and no book (owner, 2026-12-05). The source line names the book from the start, with no page, because the page would point to the root's letter. The page shows after the answer.

## Order of work

1. Mukhtar al-Sihah built in, as a tab on the word sheet and the word page.
2. The «المعجم» page and the entry page. The feed card and the quiz wait for the owner's sketch.
3. Maqayis as a download.

## A person's «صفته»

The person page shows each appearance report as the book prints it, with the book's own words that bring it in («وعن الزهري، قال:», «وقيل:») when they come right before it (`lead`, from the report's frame in `src/lib/model/appPeople.ts`). There are no labels of ours over it. Under the reports, «معاني كلماته» lists the trait words that Mukhtar al-Sihah explains, and a tap opens that entry in a sheet. `TRAIT_HEADINGS` (`shared/tarajimTraits.ts`) gives each trait the heading it is filed under and the word as the entry holds it, and a test checks that the entry has that word. A trait whose word the entry lacks gets no chip: «معروق» is not under «ع ر ق», and «مرادف» is not under «ر د ف». The list covers the words an average reader may not know; common ones (طويل، أبيض) have no chip.
