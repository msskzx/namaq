---
status: accepted
---

# A tie to a place rests on words that name it

Issue #1830. Until now only an event could be tied to a place (`event.place`). Where a person was born, lived, died or
was buried was kept as words, and one place could not be put inside another.

A person is tied to a place by `BORN_AT`, `DIED_AT`, `BURIED_AT`, `LIVED_AT`, `WENT_TO`, `GOVERNED` and `ORIGIN`. A
place is tied to a place by `PART_OF` and `NEAR`. Each scholar's view is its own assertion, resting on
the statement that names the place. `model:check` fails a tie when:

- an end is not a person or a place as the glossary asks
- a statement it rests on does not name the place, or for a tie between places does not name both
- places lie inside each other, unless the views are recorded as disputed

`ORIGIN` keeps the book's own word («من مولدي السراة»), because a word for origin is not always a birthplace. `NEAR`
keeps a stated distance the same way, and the distance never gives a map point. The graph now records alternate place names as sourced `NAME` facts on one place. The
`name.variant` reading cues replace `SAME_PLACE_AS`. Attribute disputed names to their holders.
When two places may be distinct, keep their records separate and leave the identification open.

Choices that Azab can still change:

- **`GOVERNED` is a relation.** `office` is a property and cannot point to a place.
- **No field for who passes a view on.** The report's `origin` holds the view, and its chain has those who passed it on.
- **Several ties may rest on one statement.** One view can name two places, and that is not a dispute.
- **An event keeps `event.place`.** When a hadith or an utterance needs a place, `event.place` is widened, so the map
  reads one relation.

`died.place` stays, because it keeps the words when the place is not identified. Ties from an ayah to a place wait for
an identification that can name an ayah.
