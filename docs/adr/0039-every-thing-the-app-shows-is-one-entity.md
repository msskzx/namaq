---
status: accepted
---

# Every thing the app shows is one entity

Owner, 2026-12-08. A person, a title, a battle, an event, a place, a story and an ayah are each one entity: one
stable key and one row in its own table. A relation between two entities is a row that points at both keys and at
the book's words that state it. Nothing about an entity is written in a second place. This is the shape the
throwaway database of `npm run data:check` already loads (docs/plans/data-pipeline/plan.md, L5), and the same
files can later fill a database for the phone and the website.

People and titles are files under `data/entities/` (docs/person-identity.md). A person's file holds the name and sex.
Everything else about them is an assertion in `data/works`. A title's file holds its chip name. A person holds a
title through an assertion in the book's words. Every person an identification names has a file, so
`data/known-failures.json` is empty, and a title, an identification or a record's `nameFrom` that points at nothing
fails as a foreign key.

This replaces the step in ADR 0023 that archives the whole catalog at once. Catalog person files go in three steps.
First, the entities exist (this record). Second, the app reads the ayat and title names only from entities and
assertions. Third, `data/catalog/people` is deleted after a `pre-model` tag. Its 815 cited values are not converted
by matching their quotes. Two reviewers found that a quote found on its page often does not state the value (none
of the eight companionship quotes names the other person), and an assertion needs a reading of its statement,
speaker and identifications. The values stay in the history batches, and the data pass reads them by hand.

We considered a name for each new person built from their nasab, which adds words the mention does not print. We
also considered no name in the file, which leaves a key without a label. The name is the fullest printed mention in
the nominative, and the file names that mention.
