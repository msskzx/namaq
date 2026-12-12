# A person's «ترجمته»

The owner agreed on 2026-12-12 to a section «ترجمته» on every person page, at its end. It shows al-Dhahabi's whole
entry from the Siyar, word for word and in his order. «مناقبه» keeps only explicit praise, and everything else the
entry says is read here. The sketch is `/mnt/project-files/person-sections/tarjama/sketch-dark.png`.

- The card shows the entry's opening, cut at a whole line, with «افتح ترجمته». That button opens the page «نص الترجمة»
  (`/tarjama?slug=`), which holds the whole entry, page by page, with each printed page's number under it.
- `npm run model:app-people` writes `shared/data/tarajim/tarjama.json` through `scripts/model/buildTarjama.ts`. The
  phone reads it only when a person page asks for it (`shared/lazyDataFiles.json`).
- An entry runs from its heading to the next entry's heading: the next numbered heading in the Siyar's own volumes,
  and the next «[- …]» chapter heading in the caliphs' volume.
- Left out are the editor's footnote marks «(١)», the «*» after a heading that points to his note, and the entry's
  number, which is the editor's too (the laqab cards cut it the same way). The symbols after the name, such as
  «(بَخ، م، ٤)», are al-Dhahabi's, so they stay. Bracketed ayah references stay as printed, as in the dictionaries
  (owner, 2026-12-05).
- The Prophet ﷺ has no «ترجمته»: his entry is the two sira volumes, a book of its own.
- `src/lib/model/tarjama.test.ts` rebuilds the file, checks that every printed word is kept, and checks that no entry
  runs into the next one.
