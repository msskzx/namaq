# Integrate the graph pilots with the phone

Proposed sequence for #2141. The first production change reads the current database. Keep the existing source units, generated predicates and SQLite layout until a specific reader needs a change. Keep one authored record for each claim.

## What the branch proves

The [experiments](../../../scripts/graph/experiments/) run against selected passages and source units. The phone still uses the existing build and readers.

| Working code | Evidence from the pilot | Remaining work |
| --- | --- | --- |
| reportJudgment and verification | Rebuilt Bilal’s existing rejection references from a report judgment. Tested scoped and independent support and changes to checked assertions. | Encode scope and review decisions in authored inputs. Apply them during selection, publication and quiz generation. |
| groupActions and personalTies | Read dispatch and command in event context, and kept a reported tie separate from a critic’s denial through SQLite. | Register supported meanings and endpoint rules, validate identities and integrate both reader directions. |
| surahRevelation and placeReadings | Kept two parts of one revelation opinion together, kept four readings of «بكة» unresolved and retained unlinked death wording. | Connect grouped opinions, alias eligibility and place lookups to actual readers. |
| timeReadings and consequenceReadings | Preserved conflicting orders, a heading-based year, durations and the distinction between «قبل» and «أدّى إلى». | Define authoring and validation for the reviewed readings. The examples use manually selected events. |
| glossaryViews and [comparison](../../../scripts/graph/APP.md#compare-glossary-queries) | Across two frozen builds of the current phone selection, 1,783 facts, 145 revelation links and 2,039 citation occurrences matched. | Run the same questions through production readers before and after each change. |

The comparison ran at `172932085` against the frozen phone selection `ca42eba501e473a12a647517a58a777c535a327a623f0741a09557d3c48cd3a6`. Its comparison digest was `5d7152a4490758547a4200ff9de46d87de85e612428bb5f2b04c60ebe8c4e12b`. The comparison uses stored evidence hashes. Both databases use the current format. The measurements exclude proposed pilot-only predicates and do not establish parity with a newly generated glossary.

## 1. Capture reader answers before changing callers

- [ ] Freeze a current main build and retain the database, input lock, revision and [regeneration snapshots](../../../scripts/graph/APP.md#compare-two-clean-generations). Keep a separate candidate build. Comparing two runs of one revision tests reproducibility. Compare the two revisions separately for compatibility.
- [ ] Add a comparison that runs old and candidate readers against the same frozen database. Compare reader outputs, including ordered IDs, wording, citations, attribution, disputes, exclusions and reverse links. Record database size and query time separately.
- [ ] Trace each lookup from selection through the phone writer and reader to its search, feed and quiz consumers. Record which values the build prepares and which the reader fetches. Keep user data outside this work.

## 2. Deliver one complete lookup on the current database

Start with «نزل في شأن». It tests two directions and two existing app paths. There are 59 person links and 86 event links in the measured selection. Count them with `SELECT kind, count(*) FROM relation WHERE kind IN ('REVEALED_ABOUT','REVEALED_ABOUT_EVENT') GROUP BY kind`. These are graph edges. Visible answers need a separate comparison.

- [ ] Define a pure projection in `shared/` for an ayah and its subject. Carry the original edge ID, endpoint kinds, direction, evidence references and qualifiers. Preserve ranges and original opinions before display grouping. Keep SQL and storage access in the existing adapters. The experiments depend on Node and must stay outside the app bundle.
- [ ] Check [selection](../../../scripts/graph/assembly/readerSelection.ts) and [story links](../../../scripts/graph/assembly/storyLinks.ts) before formatting. Keep new lookup results behind the same eligibility rules.
- [ ] For people, apply the projection in [presentBiographies](../../../scripts/app/biographies.ts) before display formatting. Follow writeBiographies through app_citation and [readDirectory](../../../mobile/src/lib/graph/people.ts). The current accounts query omits edge IDs and qualifiers. Compare those upstream. Preserve the existing biography shape.
- [ ] For events, follow [the SQLite story writer](../../../scripts/graph/writers/sqlite.ts) and [history writer](../../../scripts/app/history.ts) through [stories](../../../mobile/src/lib/graph/stories.ts), [events](../../../mobile/src/lib/graph/events.ts), [readHistory](../../../mobile/src/lib/graph/history.ts) and [storyView](../../../mobile/src/lib/graph/historyStories.ts). Check that pooled citations still point to each contributing report.
- [ ] Follow [storiesOfAyah](../../../mobile/src/lib/links.ts) and personAyat into [the ayah page](../../../mobile/src/lib/ayahPage.ts). Verify that a person named in a revelation story appears once, that revelation takes precedence over a general mention, and that recitation stays visible separately. The [current helper](../../../shared/stories/story.ts) reads «نزل فيه» from a label. Use the explicit meaning for this decision and test that changing the label cannot change the answer.
- [ ] Compare the graph records and visible results from the verse and the subject. Verify the existing PERSON → AYAH direction and AYAH → EVENT direction independently. Exclude quotation, recitation, timing and location. Test a range, competing accounts and a missing citation. Keep missing evidence out of publication.
- [ ] Compare the existing reader with the candidate on the same data, then rebuild with the candidate writer and repeat. Switch callers only after the comparisons pass. Retain a matched prior build for rollback.

## 3. Move other queries one family at a time

| Order | Query | Acceptance case |
| --- | --- | --- |
| 1 | Full names and variants | Search aliases together. Keep full name, variant, kunya and laqab distinct. Search must never authorize identity resolution. Preserve unresolved «بكة» and separate place pins. |
| 2 | Death and event dates | Defer birth dates until the biography has a consumer. Preserve source components and calendar. Verify al-Hasan’s competing years and the existing biography, timeline and quiz answers. Do not combine unrelated day, month and year claims. |
| 3 | Army counts | Preserve side, measure and each evidence reference. Both 313 accounts at Badr must survive. Keep the event as the owner until a sourced group is available. |
| 4 | TYPE, only for a concrete browsing need | Keep entity kind, expedition label and principal action distinct. Confirm that a pending classification never enters the displayed results. |

Each family repeats the comparisons in step 2. Skip a wrapper that would only rename an existing lookup. An app query must retain the distinction between a candidate, a reviewed reading and a publishable fact.

## 4. Integrate new meanings through generation

- [ ] Start with report judgments and verification. Agree on scope, independent support, checks for changed assertions and the policy for unmarked new assertions with the source owners. Preserve disagreement independently of verification. Check partial reports, disputed attribution, ungraded reports and the five dependent claims before enabling new output.
- [ ] Coordinate the glossary and unit changes with Muhammad’s drafts. Extend the [registry](../../../src/lib/glossary/registry.ts) and generator, then source validation, extraction, graph assembly, selection, SQLite and phone readers for one family at a time. Start with group actions, then personal ties, revelation and places, then time and consequences. Use the pilot examples as acceptance cases. Replace local example keys with reviewed identities or keep them unresolved.
- [ ] Rebuild from pinned sources. Review intended changes to generated files and locks. Prove a second clean build reproduces the candidate. Compare with the retained baseline and explain every added, changed or withheld answer. Check that the old database still opens with the new reader. Where releases can mix, also verify the old reader against the new database or ship a matched pair.
- [ ] Retire a stored predicate only after all readers and writers have moved, no information is lost and rollback is demonstrated. Keep the original key when it still conveys meaning. No blanket retirement is planned.

## Review and release

Use independent review for each step. Stop the affected family on unexplained differences. Before release, rehearse restoration with the previous app bundle, `namaq.dbz` and `namaq.json`. The [native loader](../../../mobile/src/lib/phoneDb.native.ts) clears stale copies. Verify a cold restart restores prior answers and preserves user data. Use that matched bundle if the candidate fails. Keep editorial changes separate from query refactoring.

For implementation, run graph tests, lint and type checks, the frozen phone build and validator, phone reader tests and the [branch checks](../../../AGENTS.md#testing). For app changes, walk the affected phone flows and run the UI suite before review. Check search, feed and quizzes for both missing answers and newly exposed disputed claims. Review [the ship checklist](../../ship-checklist.md) before marking a pull request ready.
