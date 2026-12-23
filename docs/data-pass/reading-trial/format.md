# Reading trial: how a reader records a passage

Two readers record the same passages separately. Neither sees the other's file until both are done.

Read only what the passage says. Do not add a fact from memory. Use `commentary/` only to settle who a speaker is.

Write one file per passage, `<passage>.txt`, one record per line, fields split by ` | `. A field with nothing to say is `-`. A quote is copied exactly from the passage, vowels included, on one line, as short as still proves the record. Where a line break falls inside, quote one side of it.

| Line | Fields | Use |
| --- | --- | --- |
| `L` | label, quote of the first words | What each report or paragraph is: chain, author's words, report, ayah, editor's note, poem |
| `N` | quote of the name, who it is | Each person, tribe or group named outside a chain, once per wording. Pronouns only when they hide who acts |
| `P` | quote of the place, which place | Every place named anywhere, once per wording |
| `F` | subject, relation, object, place, time, holder, transmitter, quote | One fact. Holder is the scholar or narrator whose statement it is; transmitter is who passes it on; the book's author counts as holder when he speaks for himself |
| `S` | quote of the opening word and the first words said, speaker, who passes the words on, reference | Each saying and each «قال». Reference is `text` when the passage settles it, a file in `commentary/` when a commentator does, or `own view` when no book says |
| `X` | what it is, quote | Useful information that no `F` line can hold |

Relations that exist in `data/glossary` are written by their id. For anything else write `NEW:` and plain words, for example `NEW: visited`. Facts include ties between people, ties of people, ayat, reports and events to places, times, where and when an ayah came down, who it came down about, attendance, offices, ages, dates, opinions and disagreements. When scholars differ, write one `F` line per opinion with its holder. A fact with a place always fills the place field.
