# Porting the knowledge-graph branch onto main

Owner decisions of 2026-12-20, after comparing `codex/knowledge-graph` (Mohamed Azab, who also commits as Mohamed Elzohairy) with this
plan. The full comparison: https://claude.ai/artifact/Q5Mbk7QRHBXiZy4ZLVBtGs. Written for whoever opens the PRs,
a person or an agent.

## Decided

- Four pieces of the branch come to main, **one pull request each**: the glossary, the evidence index, the reading
  coverage ledger and the two-reader method. The rest of the branch stays off main.
- **Azab ports them.** The data pipeline thread («Fix hadith search results and speed») owns
  `src/lib/model/database.ts`, so any schema change in these PRs is reviewed there too. Main keeps **one** database.
- The glossary can land any time. It does not wait for the data pass.
- Neo4j is parked on the release-2 list: harmless on the branch, not brought to main.
- The 128.9 MB research database and the branch's plan folders: the owner will settle them with Azab.

## Every PR

- Based on today's main, not the branch's base (it predates #1669 to #1680: battle entities, place ties, rosters,
  SQL views, the phone database file).
- No second schema. A table it needs goes into `src/lib/model/database.ts`.
- App output files stay byte-identical, or the diff is shown and explained.
- TypeScript only: lint clean, tests in vitest, no Python or TSV under `scripts/`. Reasons: the pipeline's checks,
  schemas (zod), normalizer and model types are shared TypeScript code that another language would copy and drift
  from; CI runs only Node; the build manifest traces only what TypeScript builders read. Results are JSON under `data/`
  (checked when loaded), or scratch files kept out of the repo. A step only Python can do runs outside the pipeline as
  a one-off tool whose output is reviewed, like `scripts/fonts/honorifics.py`.
- Nothing in CI needs Docker, Neo4j or more memory than the normal jobs.
- The repo's PR template. Two reviewers, skeptic first, for anything with a guard, a pipeline step or source text (the
  glossary, evidence index and ledger); one reviewer for a PR that only adds docs or moves code with byte-identical
  output and no new rule (owner, 2026-12-20). The last approving reviewer merges, never the writer.
- What is adopted gets a line in `docs/plans/data-pipeline/plan.md`; no new plan folder.

## Each piece

1. **Glossary.** One entry per predicate in data: meaning, direction, the words in a book that signal it, what is NOT
   it, and the evidence it needs. It generates exactly the 29 predicates `src/lib/model/types.ts` has today; a test
   compares them. It writes in the owner's rulings, for example: «يا ابن عمي» alone never makes a tie (2026-11-30); a
   cousin tie keeps its kin word (ابن عم, ابن عمة, #1284); «منقبة» is anything that raises the person's standing, and
   plain facts are not (2026-12-13).
2. **Evidence index.** Builds on what main has after the pipeline thread's next PR: the `claim` and `claim_quote`
   tables, `event_person_claim`, `named_in.entry`, the `roster_source` and `assertion_quote` views, and the
   `unquoted` view that makes `data:check` refuse any shown row with no quote to open. It extends these to the rest
   of the shown data. It adds no parallel table and no publication gate: the owner ruled on 2026-12-01 that nothing is
   gated now and gates return before go-live.
3. **Coverage ledger.** Recounted on today's main, not the branch's numbers (its «121 of 253 roster rows match» is out
   of date). It is a report and work list for the data pass: per unit, which predicates were read for and which pages
   have no text or no span. Nothing in the app reads it.
4. **Two-reader method.** A doc, plus a script if one is needed, for the data pass: two readers read the same pages
   separately, the results are compared, and disputes and unidentified names are held, never guessed. The Siyar v6
   #114 and Zad al-Ma'ad 1/109-110 experiments come along as examples. Their findings become model assertions only
   through normal review.

## Left on the branch (do not add to main)

The Neo4j writer and its Docker test; `src/lib/knowledge/database.ts` (the second schema); the publication gate; the
graph build (`scripts/graph`, `src/lib/knowledge/domains`, `graph:integrate`); the research database, its installer
and the shadow reader (step 8 reuses the installer's ideas, checksum, integrity check and rollback, in its own code);
`docs/plans/knowledge-graph` and `docs/superpowers/plans`; Python and TSV files.
