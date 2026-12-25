---
status: accepted
---

# A fact says whether it was checked

Issue #1936. The full reading saves everything a passage says, and release 1 checks only the important part of it. The
app must not show a new fact before someone has checked it, and a saved unit had no way to say which facts those are.

An assertion can now hold `verification`, with one of two values.

- `AS_PRINTED`. A reader saved the fact from the page, and nobody has checked it since.
- `CHECKED`. Someone who did not settle the fact opened the page again and agreed with it.

[scripts/graph/README.md](../../scripts/graph/README.md), "Mark a checked fact", says who sets the mark and when.

## What each value does

An `AS_PRINTED` fact stays in `data/works`. The graph build leaves it out and lists it among the excluded facts, so it
reaches neither the research graph nor the phone database. The integrity check also leaves it out of a battle's roster,
a battle's date and a person's ties. A catalog value therefore cannot rest on a fact that the app does not hold.
`heldBack` in `src/lib/model/types.ts` is the one rule, and `verify` refuses a graph that holds such a fact.

The model check still reads an `AS_PRINTED` fact. Its quotes, names and numbers follow the same rules as any other fact.
It also has two rules of its own.

- Only a `PROPOSED` or `DISPUTED` fact takes the mark.
- A day or month that the app shows needs a month or year that the app shows too.

## Why it is a field of its own

`status` says whether scholars differ, and a disputed fact can be a checked one. The records in `data/reviews` name a
qualified reviewer and gate a production release. This mark is about our own reading, and it comes before that review.

## Facts from before this change

They have no `verification`, and the app shows them as before. We did not mark them `CHECKED`, because nobody has
checked all of them in this way.

## Limits

- The checks accept a new fact with no mark, and the app would show it. Until every fact has a mark, the reviewer of a
  reading looks for facts without one.
- The mark does not notice when a checked fact changes later. Whoever changes it sets it back to `AS_PRINTED`.
