# Source files kept in the repo

Quranpedia replaces its files at the same address without keeping the old ones. The builds read these copies and never
its website. The other pinned files still come from their own hosts, through `.cache/inputs`.

Source: [Quranpedia, الموسوعة القرآنية](https://quranpedia.net), run by OsoulCenter, from
[its data page](https://quranpedia.net/dumps). [Its licence](https://quranpedia.net/dumps/LICENSE.md) allows
republishing with its name, a link and the version of each file. It also asks whoever publishes a copy to keep it
current: «فمَن نشر نسخةً، فعليه تحديثها». We do that by hand. A person checks Quranpedia for a newer version and brings
it in through a pull request, as described under "Taking a new version".

| File | Content | Version | Full file or cut |
| --- | --- | --- | --- |
| `quranpedia-e3rab-book-309.json.gz` | «التبيان في إعراب القرآن», al-'Ukbari | 2026-12-22 | full |
| `quranpedia-qiraat.json.gz` | the readings of each ayah | 2026-12-22 | full |
| `quranpedia-surahs.json.gz` | the topics of each surah | 2026-12-22 | cut |
| `quranpedia-tafsir-book-3.json.gz` | «تيسير الكريم الرحمن», al-Sa'di | 2026-12-22 | cut |
| `quranpedia-tafsir-book-346.json.gz` | «الكشاف», al-Zamakhshari | 2026-08-10 | cut |

These are the versions Namaq was checked against, not the newest. For any other use, take the current files from
Quranpedia, which keeps correcting them.

## The three cut files

The licence leaves modern works to their authors, so three files are kept without the parts our builders never read.
`scripts/inputs/cut.ts` makes the cut. `data/inputs.lock.json` records what was removed and the sha256 of the full file.

- `quranpedia-surahs`: only the topics notes that cite «التفسير الموضوعي لسور القرآن الكريم» stay, because
  `surahTopics.json` takes its headings from them.
- `quranpedia-tafsir-book-3`: only the printed pages 39 to 937 stay, without the editor's footnotes. The introductions by
  the author's sons, Ibn 'Aqil, Ibn 'Uthaymin and the editor are out.
  This is not the whole book. Some of al-Sa'di's own words are out too, because no builder reads them: pages 27 to 38 (his
  note, introduction and «فوائد»), everything after page 937 («أصول وكليات» and the passages that differ between his two
  manuscripts), and the margin notes of his that the editor quotes.
- `quranpedia-tafsir-book-346`: the notes printed under the text are out. Some are older works, others are the edition's own.

Never commit the full version of these files. The repo is public and keeps its history.

## Taking a new version

No build changes these files. Someone chooses to, in a pull request:

1. `npm run graph:ingest -- --pin quranpedia-qiraat` downloads the current file, cuts it if it has a cut, replaces the
   copy and updates its pin. Add `--from <file>` to read a file you already have.
2. Before the first push, read what is left in the copy. Look for introductions, notes and closing pages, which
   Quranpedia files under surah 114. If a modern author wrote any of it, widen the cut. A pushed copy can't be taken back.
3. Compare the old and new copies, run the builders that read the file, and review what changes in their output.
4. Update the version above and in `shared/sources.ts`.
