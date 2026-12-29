# Book reader

The owner asked for this on 2026-11-16 and agreed to the sketch at `/mnt/project-files/book-reader/sketch-light.png`.

## What it does

- The Quran hub has a «الكتب» tile. It opens a shelf of every book the app reads: al-Sa'di (comes with the app), al-'Ukbari and al-Kashshaf (downloads), the mutashabih books, al-Dhahabi's Siyar (a download whose contents are its own headings, `docs/person-tarjama.md`), al-Suyuti's al-Itqan (below), and Tuhfat al-Atfal, which opens its own poem page. A book that is not on the phone shows its download button. Under a book the shelf shows only the reader's فاصلة, never a count of pages read.
- A book turns page by page as its printed edition runs. One screen is one printed page with its page number at the bottom. A swipe turns it, following the finger, with the mushaf's pager (`ReaderPager.tsx`). A long page scrolls down.
- Each passage opens with a pill naming its surah and ayat. The pill, and any Quran quote in the text, opens the mushaf at the passage's first ayah.
- A long press on a paragraph lights it and shows four buttons: save, فاصلة, open in the mushaf, and share.
- Share makes a 4:5 picture (owner, 2026-12-29): the whole paragraph, and under it the closed book rising out of the bottom edge, with its title, author, volume, page and edition on the cover. The picture has its own colours for dark and light. The text takes the largest of five sizes that fits. A paragraph that does not fit at the smallest size goes on over more pictures and no word is dropped. The cut falls at a sentence end or between words, outside an ayah; only an ayah too long for one picture is cut between its words. The Siyar's data ends a line at every printed page, so a line there that has no closing mark, or ends with a colon, is joined to the next one, except in poetry and headings. «انسخ» in the share sheet copies the whole paragraph once with its place. `BookPicture.tsx` draws it and `FlowPages.tsx` measures and splits it.
- One sheet holds the contents (surahs with their pages), the saved paragraphs and a search through the book. The search ignores vowel marks and treats the alif, ya and ta marbuta forms alike.
- Each book sheet in the mushaf (al-Sa'di's tafsir, al-'Ukbari's i'rab, al-Kashshaf's balagha) has a book button that opens the book at the passage on that ayah.

## Two marks, never one

The owner's rule:

- A saved paragraph, or a saved ayah in the mushaf, is a bookmark. A reader keeps as many as they like.
- The «فاصلة» is where the reader stopped. The reader sets it, from the long-press buttons, and nothing else moves it. There is one for the mushaf and one for each book (`reading-fasila`).
- The page last open is kept by itself (`reader-place` in the mushaf, `book-last` for books), so the reader opens where it was left. Peeking at another page moves that and never the فاصلة.
- The memorizing place (owner, 2026-12-29, release 1, phone app only) is a third mark, for a reader who reads in one surah and memorizes in another (`memorize-page`). The «التسميع» sheet sets, moves, opens and removes it. Opened from «تابع الحفظ», on Home or in the sheet, it follows the pages as they turn, and the reading place waits in `reader-place` (`reading`). A jump from the index, a link or the فاصلة's button ends that, so a look elsewhere never moves it.
- Away from the فاصلة's page, a button «عُد إلى فاصلتك» goes back to it. In the mushaf it shows with the bars (a tap), so it never covers the page's last line.
- In the phone's mushaf, a swipe up with one finger moves the فاصلة to the page in view (owner, 2026-12-02, release 1). It only moves it, never removes it, and plays the same pop as the double tap's «نسيت» and «احفظ». A pull down still opens the index. The swipe is off while the text is zoomed, since a swipe up scrolls the page then; the top-bar button stays the way to set it there and with VoiceOver. For five seconds after a move, a pill «أعِد الفاصلة إلى …» puts it back where it was.

The marks are in `shared/readingMarks.ts`, and the website keeps them the same way.

## Pages

The books' data keeps passages, not pages. `npm run quran:book-pages` reads the same Quranpedia dumps again and finds where each printed page starts inside the passages by its first letters (record R0052). It writes `shared/data/quran/bookPages.json`. Run it after rebuilding any of the three books. `shared/bookReader.ts` lays the pages out, finds a page by place, splits paragraphs and searches.

## Al-Itqan

The owner put it in the reader for release 1 on 2026-12-22. It is a download (`data/books/itqan.json`, 4 MB) in the shape of the Siyar: one entry for the preface and one for each title of al-Suyuti's kinds (one title covers kinds 22 to 27), so the contents list his own titles. The text is Turath's export of Shamela 11728 (ed. Muhammad Abu al-Fadl Ibrahim, 1974), pinned by hash and already the source of the balagha paragraphs. `scripts/quran/itqanBook.ts` puts the served pages in printed order for both, and the build stops if a printed page is missing or out of place. Honorific signs other than ﷺ are spelled out. The numbers and square brackets in the text stay as the copy has them.

The balagha paragraphs stay in the app, so the balagha sheet, quizzes and feed cards work without the download.

## The two books of word meanings

Ibn Qutaybah's «تفسير غريب القرآن» and al-Raghib's «المفردات» come with the app and open from the library in the reader (agreed 2026-12-18, built 2026-12-24). «غريب القرآن» in the Quran tab stays the list of words.

- The app already holds their entries, for the word sheets and the quiz. `shared/data/quran/meaningBooks.json` (60 KB) holds the rest of each book and where every printed page starts. The rest is the author's introduction, the surah titles, the lines on where a surah was revealed, the entries that fit no word of the mushaf, and al-Raghib's letter titles. `wordBook` in `shared/quran/wordBooks.ts` puts the two together, so no text is stored twice.
- `npm run graph:build -- --artifact=quran:gharib` writes the file. The build stops if an entry is not on the pages, or if a page is out of its place. `scripts/quran/meaningBooks.test.ts` compares every letter and vowel mark with the pinned copies, and with the entries in the phone's database.
- Ibn Qutaybah's pill names the surah only, once, because his own numbers name the ayat. Under it comes the book's own title, which is sometimes another name («سورة بني إسرائيل»).
- He has no title for al-Kafirun and al-Nasr, so `surahAfter` in `scripts/quran/gharib.ts` names the two. The build stops if a surah has no quote found in its own ayat.
- `printedGharib` corrects two slips of Turath's copy: printed page 284 is labelled 234, and the closing line «تم الكتاب بحمد الله تعالى» is in ayah brackets, where Shamela has braces.
- The editors' introductions, notes, verse numbers and indexes are left out.

## Website

`/quran/books` is the shelf and `/quran/books/<book>/<page>` is one printed page, counted from the book's first. The server builds the page (`src/lib/books/`) and reads the books from disk, so `next.config.ts` lists them for file tracing. `/quran/books/<book>?ayah=2:5` opens the page of the passage on an ayah (the tafsir, i'rab and balagha panels link there), and `?spot=entry:at` opens a فاصلة or saved paragraph, lit. A click on a paragraph shows its buttons. Search goes through `/api/books/<book>/search`. The mushaf's فاصلة is set from an ayah's buttons, and its pill shows on any other page.

## Not yet

- The library as its own tab, with book management moved there from settings (owner, 2026-11-16, sketches in the project files).

