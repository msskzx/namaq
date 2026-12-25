# Compare a reading with the free lists

After two readers finish a section and we settle the facts, this command shows what other projects list that we don't. A list only points to a place to look. A fact enters our data only when we find it in our own book.

## Run it

Download the lists. They are not in the repo.

- [Tafsir Center](https://huggingface.co/datasets/tafsircenter/tafsir-mcp-data), the file `quran.db`, CC BY 4.0. We compare where the surahs and ayat came down, and why.
- [Quranpedia](https://quranpedia.net/dumps?lang=en), the file `sayings.json.gz`, free to use inside apps. Republishing the data needs a credit with a link and the version. We compare the people, places and events its reports on revelation name.

```sh
npm run graph:coverage -- --lists --book=al-itqan --pages=1/36-1/90 \
  --tafsir-center=/path/quran.db --quranpedia=/path/sayings.json.gz --save
```

`--book` and `--pages` pick the readings in this folder. On part of a reading, a fact from its other pages still counts as found. One list is enough. `--save` adds each new difference to `list-answers.txt` beside the reading, with the answer `open`. `--all` also prints the differences that have an answer.

A reading takes part when its folder has a `section.json`. It names the book, the pages, the text, the settled facts, and the people the section is about, if it is about a person.

The command finds the ayah of a fact when its subject is a number such as `48:24`, a surah and a number such as «الفتح: ٢٤», «سورة الفتح», or a quote in braces. A surah's name alone, such as «المطففين», is enough when the fact gives its place or class. The command prints the facts on revelation whose ayah it cannot read, so nobody takes them for missing.

`facts` in `section.json` is one file or a list of files.

## Answer a difference

Open the paragraphs the command names, then write one answer and a short note.

| Answer | Meaning |
| --- | --- |
| `missed` | The book says it and we don't have it. Add the fact to `settled-facts.txt`. |
| `have` | We have it in other words. |
| `list-wrong` | The list says something its own source does not. |
| `outside` | The section does not say it. |
| `misread` | The script took the wrong thing from the list's text. |

An answered difference is not printed again. The file also records the version of each list. If a list changes, the command says which version the answers came from. The output and the saved file hold names, ayat, and the numbers of records and paragraphs, never a list's own text.

## What it cannot see

- It compares only what is tied to an ayah or a surah: Makki or Madani, ayat left out of that, place, event, and people. It says nothing about family ties, battles or dates of death.
- It skips list entries on ayat the section does not mention, and prints how many. When the section is about a person, it also prints the ayat whose reports name that person.
- It finds a name only after words such as «نزلت في». A report that tells a story without them is skipped.
- It cannot tell a list's mistake from a report in another book. A reader decides.

## First results, 24 December 2026

| | al-Itqan 1/36-1/90 | Bilal, Siyar 4/347-4/360 |
| --- | --- | --- |
| List entries that agree with our facts | 141 | 8 |
| Differences | 136 | 20 |
| `missed` | 0 | 0 |
| `have` | 2 | 0 |
| `outside` | 130 | 20 |
| `misread` | 4 | 0 |

The two readings of al-Itqan had missed nothing that these lists show. That does not prove they are complete. Of the 570 facts on revelation there, the lists also have 177, which is 31%. Only one of the two readers found 29 of the facts, and the lists have 7 of those 29. So with one reader and the lists we would still have missed most of what the second reader found.

Most differences come from reports in other books. They say nothing against al-Itqan, but they are places to look when we read «لباب النقول». Bilal's entry quotes only 6:52-53. The lists also tie him to ayat the entry does not quote.

The answers were given from our digital copy of each book, by one worker.
