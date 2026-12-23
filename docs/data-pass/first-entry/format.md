# How the entry is read

`entry.txt` has numbered paragraphs. Read only what they say. Add nothing from memory.

Write `reading.txt`, one record per line, fields split by ` | `. An empty field is `-`. `p` is a paragraph number. A quote is exact, vowels included, and from that paragraph.

1. First label every paragraph, using `labels.md`: `L | p or p-p | kind | topics, comma separated`. No paragraph is left out.
2. Then record:

- `N | p | quote | who` for each person, people or group, once per wording. Names inside a chain are left out, because a script marks them.
- `P | p | quote | which place` for each place, once per wording.
- `F | p | subject | relation | object | place | time | holder | passed on by | quote` for each fact. A fact ties two things, or gives a place, time, age, office, number, price, opinion or verdict. The steps of a story are not facts.
- `S | p | quote of the first words | speaker | passed on by | text or own view` for each saying, and for each «قال» that hands the words on.
- `X | p | what it is | quote` for useful information no line above can hold.

Write one `F` line per holder. The holder of an unnamed view («قيل»، «يقال») is `unnamed`. The author holds what he says for himself. Names are in Arabic.

Use a relation or property id from `data/glossary` when one fits, in the direction of its definition. For the rest use these provisional names, always from the first thing to the second:

| Name | From, to | Example |
| --- | --- | --- |
| `BORN_AT`, `LIVED_AT`, `DIED_AT`, `BURIED_AT` | person, place | قثم `BURIED_AT` سمرقند |
| `ORIGIN` | person or people, place or people | ذو عمرو `ORIGIN` اليمن |
| `WENT_TO` | person, place; where from goes in the time field if given | ضماد `WENT_TO` مكة |
| `HAPPENED_AT` | event or report, place | |
| `STAYED_WITH` | guest, host | سعد بن خولة `STAYED_WITH` كلثوم |
| `ALLY_OF` | ally, person | أبو مرثد `ALLY_OF` حمزة |
| `BOUGHT`, `FREED` | buyer or freer, person | |
| `AGE_AT` | person, event with the age | |
| `RANKED` | person, the rank or order he is given | |
| `VERDICT` | the thing judged, the judgment | |
| `NEW: words` | anything else | |
