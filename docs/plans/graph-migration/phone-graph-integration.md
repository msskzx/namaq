# Switch the graph and phone together

Implement #2141 on `codex/graph-evolution` in one coordinated change. Ship the updated glossary, generated graph, SQLite database and app readers together. Keep one authored record per claim. Use the previous build only for comparison and rollback. The app will have one reader path and no temporary compatibility layer.

## Parallel work on the branch

Record the reviewed glossary diff and assign each shared file to one writer. Agree on the new keys, endpoint directions, evidence fields and generated shapes up front so subagents can work in parallel. Retain a frozen main build with its revision, pinned inputs, lock, database, app bundle and [reader snapshots](../../../scripts/graph/APP.md#compare-two-clean-generations).

| Owner | Deliverable |
| --- | --- |
| Glossary and source model | Apply the agreed additions, mergers, renames, reversals and retirements in the [registry](../../../src/lib/glossary/registry.ts) and generator. Update authored units and validation together. Coordinate overlapping work with Muhammad’s drafts. Keep required entity kind separate from repeatable, sourced TYPE facts. |
| Graph pipeline | Integrate the pilots into extraction, graph assembly, selection and SQLite generation. Preserve source spans, attribution, disputed accounts, judgment scope and verification. Promote reviewed identities only. Keep unresolved readings available for review. |
| App and phone build | Change the phone writers and runtime queries to consume the new model directly. Update reverse lookups, search, feed and quiz consumers together. Keep pure shared logic in `shared/` and SQL in the adapters. Remove obsolete paths within this change. |
| Comparison and testing | Compare the baseline reader on its database with the candidate reader on its regenerated database. Map changed IDs and directions in evaluation code only. Compare graph records and visible answers separately. |

## One integration and release decision

- [ ] Regenerate the glossary and phone database from pinned sources. Review generated diffs and lock changes. Commit the integrated candidate locally before running `bash scripts/graph/evaluation/regenerate.sh`. It builds committed HEAD twice. Verify identical graph, selection, review records and reader answers.
- [ ] Reconcile the full baseline with the candidate. Trace each old fact and relation to its new record and evidence, including any merged readings. Compare ordered results, wording, attribution, disagreement, reverse links and publication exclusions. Account for every addition, correction or newly withheld answer. Block release on unexplained losses or newly exposed doubtful claims.
- [ ] Run graph tests, lint, type checks, phone validation and reader tests, [branch checks](../../../AGENTS.md#testing) and the UI suite. Walk affected phone flows and check search, feed and quizzes. Record database size and query time.
- [ ] Rehearse rollback with the previous app bundle, `namaq.dbz` and `namaq.json`. The [native loader](../../../mobile/src/lib/phoneDb.native.ts) clears stale copies. Verify a cold restart restores prior answers and preserves user data.
- [ ] Have two independent reviewers check the integrated change, covering source fidelity and app behavior. Resolve findings and complete the [ship checklist](../../ship-checklist.md) before release.

## Acceptance cases

These cases run together against the candidate.

- **Reports and verification.** Test whole and partial judgments, disputed attribution, independent support, five dependent claims and reports without judgments. Check new and edited assertions, including changes to their evidence. Keep verification independent of disagreement.
- **Groups and people.** Preserve unnamed groups, event context, command and dispatch, distinct personal ties and the holders of doubts and denials. Verify both directions.
- **Names and types.** Keep name roles and search separate from identity resolution. Test the four disputed readings of «بكة». Keep entity kind, expedition label and principal action distinct. Check that pending classifications stay out of published answers.
- **Dates and counts.** Retain individual date components and their sources. Keep ordinary birth and death data on people. Preserve al-Hasan’s competing years, the heading for «وفيها», and the scope of the Tabuk stay. Keep both 313 accounts at Badr with their side and measure.
- **Places and consequences.** Preserve death wording without a map pin. Check the separate Darayya accounts and distinguish death, burial and residence. Keep event order separate from causation and explicit outcomes separate from intentions.

### Revelation lookup across readers

The measured baseline has 59 PERSON → AYAH links and 86 AYAH → EVENT links for «نزل في شأن». The candidate reads both from the verse toward the subject. Compare both directions against the original records. Keep the two parts of one revelation opinion together. Exclude quotation, recitation, timing and location from this lookup. Test a range, competing accounts and a missing citation.

- Check [selection](../../../scripts/graph/assembly/readerSelection.ts) and [story links](../../../scripts/graph/assembly/storyLinks.ts) before formatting. Keep new lookup results behind the same eligibility rules.
- For people, apply the new relation direction in [presentBiographies](../../../scripts/app/biographies.ts) before display formatting. Follow writeBiographies through app_citation and [readDirectory](../../../mobile/src/lib/graph/people.ts). The current accounts query omits edge IDs and qualifiers. Compare those upstream. Preserve the existing biography shape.
- For events, follow [the SQLite story writer](../../../scripts/graph/writers/sqlite.ts) and [history writer](../../../scripts/app/history.ts) through [stories](../../../mobile/src/lib/graph/stories.ts), [events](../../../mobile/src/lib/graph/events.ts), [readHistory](../../../mobile/src/lib/graph/history.ts) and [storyView](../../../mobile/src/lib/graph/historyStories.ts). Check that pooled citations still point to each contributing report.
- Follow [storiesOfAyah](../../../mobile/src/lib/links.ts) and personAyat into [the ayah page](../../../mobile/src/lib/ayahPage.ts). Verify that a person named in a revelation story appears once, that revelation takes precedence over a general mention, and that recitation stays visible separately. The [current helper](../../../shared/stories/story.ts) reads «نزل فيه» from a label. Use the explicit meaning for this decision and test that changing the label cannot change the answer.

## Integrated candidate

Source readers build one graph for research and phone selection with the [generated glossary](../../../shared/graphGlossary.ts). Authored records keep their source spellings and existing IDs. The phone reads the new schema directly. The [database comparison](../../../scripts/graph/APP.md#compare-glossary-queries) translates the old database for evaluation only.

| Area | What the build does | Verification |
| --- | --- | --- |
| Evidence | A report judgment can cover a report, selected statements or an attribution. The build checks each independent support route and holds unsupported wording. Verification stays separate from dispute status. | [Judgment and verification tests](../../../scripts/graph/assembly/reportJudgment.test.ts) |
| Identities and facts | Keep the entity kind. Store each report format as a sourced TYPE. Preserve name roles, separate date components, counts by side and unlinked place wording. | [Projection tests](../../../scripts/graph/assembly/projection.test.ts) |
| Relations | Read REVEALED_ABOUT from a verse to a person or event. Preserve the direction of the displayed citation and keep recitation separate. | [Biography tests](../../../scripts/app/biographies.test.ts) and [story tests](../../../mobile/src/lib/graph/historyStories.test.ts) |
| Research | Bind group actions, ties, revelation opinions, names, dates and consequences to pinned passages. Keep these readings out of the phone selection pending review. | [Source tests](../../../scripts/graph/extraction/sourcedReadings.test.ts) |

The frozen phone selection at `48f090457` was `ca42eba501e473a12a647517a58a777c535a327a623f0741a09557d3c48cd3a6`. Its comparison digest was `6a86a7cdeea911419093ee9e27e365f696d9b7ccb6356c88f2e7e089e328df05`.

The [comparison at commit 50e4cba9d](../../../scripts/graph/APP.md#compare-glossary-queries) applied these corrections to the old records before comparing them with the new database.

- The place reading guide changed. Its revision affects 73 evidence hashes. The passages stay the same.
- The readings for الأبواء and السويق and the classifications from al-Bukhari 4340 and 4128 describe expeditions. The two classifications change IDs because the predicate forms part of each ID.
- Two accounts about سورة النحل are disputed. Both accounts carry verification, as do the three recovered family ties.
- Fourteen disputed accounts of deaths distinguish the statement supporting each claim from the statements that challenge it.
- Seven disputed readings now carry checked author judgments. Four date objections apply to specific readings. Al-Dhahabi’s objection to Abu al-Darda’s report follows all three of Bilal’s place links. The comparison verifies the original verdict quotes before converting their references.

The corrected snapshot and the rebuilt phone database share digest `4183fb6a8942e8b164ecc8380036ff8b85deaeb09217ed9362b46836d6c80a0b`. The comparison covers 33,236 entities, 3,520 entity facts, 7,260 relations, 90 qualifiers and 37,911 evidence hashes. It checks 145 revelation links. The new report format facts add 12,292 rows and 12,292 citations.

Publication of the pending passages still needs editorial decisions. The phone database, asset metadata and application code must travel together in a release or rollback.
