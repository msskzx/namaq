# Complete the graph migration

**In progress** · [@mohamedazab](https://github.com/mohamedazab) · [Coordination in #1730](https://github.com/msskzx/namaq/issues/1730)

[#1733](https://github.com/msskzx/namaq/pull/1733) covers [#1732](https://github.com/msskzx/namaq/issues/1732). It moves the phone to SQLite and keeps the existing batch reader for historical citations. [#1740](https://github.com/msskzx/namaq/issues/1740) tracks the 105 batches in a separate PR after #1733 merges. I will confirm the handoff in #1730 so [@msskzx](https://github.com/msskzx) can resume overlapping corrections. Both PRs require independent review and the owner's agreement before merge.

The first PR covers steps 1–3 and 6. The second covers steps 4–5 and repeats step 6. Step 7 describes the handoff.

## Architecture

Books and pinned inputs supply passages and authored assertions. The knowledge graph records facts, relationships and evidence. Publication rules select the records eligible for each build.

The SQLite writer writes that selection to `namaq.db`. The application build adds derived tables to the same database and verifies that the graph rows and schema remain unchanged. Readers use the finished database offline.

| Layer | Contents |
| --- | --- |
| Graph | Entities, relations, facts, citations and evidence |
| Application | Reader presentations, Quran study data, quiz pools, navigation indexes and, in a follow-up, search indexes |

## 1. Establish the baseline

Record the SQLite build and reader comparison results at `d761e07e9`. Inventory the remaining consumers of historical batches, including indirect imports and commands. Classify all 27 open items in [the migration review](review.md) and record the evidence for each decision.

| When | What must be resolved |
| --- | --- |
| Before merge | Broken readers, lost evidence, unintended changes to answers or source text, and other migration regressions |
| Before production | Scholarly approvals, publication eligibility and production policy |
| Follow-up | Improvements that preserve current behavior and correctness |

Keep Preview and production decisions separate. Document intentional differences and obtain the owner's agreement where the comparison cannot settle them.

## 2. Fix the confirmed regressions

- In `mobile/src/lib/graph/events.ts`, preserve nested evidence arrays across SQLite versions. Check event years and roster qualifiers on the local and CI runtimes.
- In `.github/workflows/expo-update.yml`, restore pinned inputs before fetching them. Retain checksum validation and the current pins.
- In `mobile/src/components/BattleView.tsx`, correct the height handling for «العدد». Check Badr, the quiz presentation and access to all references.

Verify each change independently.

## 3. Check what the graph can represent

| Requirement | Check |
| --- | --- |
| Places | Distinguish birth, residence, death, revelation, the location described in a report and its place of transmission. Require evidence for each relationship. Map pins alone cannot establish one. |
| Scholarly opinions | Preserve the matter, each opinion, its holder, its transmitter, supporting passages and any rejection or disagreement. |
| Report attribution | Connect exact spans to speakers and transmitters, including narration outside dialogue. Distinguish the narrator, author and editor. Preserve unknown roles. |
| Unsourced interpretations | Retain research notes separately. Exclude them from Preview and production builds, search, quizzes and generated content until eligible. |

Implement the extensions needed to preserve existing information. Agree on remaining model changes before extracting additional facts from books.

## 4. Migrate the historical batches

Start with the 105 batches in `data/history/batches`. Inventory each claim and citation, resolve identities and duplicates, and connect supported facts to exact passages in ingested editions. Keep competing accounts and their attributions distinct.

Record one disposition for every claim and compare the results with the previous reader output.

| Disposition | Required record |
| --- | --- |
| Migrated | Graph assertion and supporting passages |
| Duplicate | Existing assertion and retained evidence |
| Corrected | Source-backed correction and reason |
| Held | Research record and unresolved question |
| Excluded | Reason for exclusion and reference to the original claim |

## 5. Retire batch dependencies

Switch `scripts/app/history.ts` to the migrated sources. Trace callers in `scripts/graph/evaluation`, `scripts/graph/extraction`, `scripts/history`, `scripts/data`, `src/lib/catalog`, `src/lib/history`, `src/lib/model` and `src/lib/relationship`.

Replace active reads and retire obsolete commands, validators and tests. Keep catalog and model code that still serves readers. Delete batches only after reconciling every claim and citation and demonstrating a clean build and checks without them.

## 6. Verify the migration

- Build from pinned inputs and verify graph integrity, SQLite contents, citations and offline access.
- Compare Quran, hadith, biography, history and quiz readers. Account for every reader-visible difference.
- Run graph, app, mobile and UI checks. Exercise the changed screens and check installation, offline reopening and saved items. Record any outstanding physical-device checks separately.
- Obtain independent code and data reviews and resolve merge blockers.

## 7. Merge and hand off

For each PR, complete the [ship checklist](../../ship-checklist.md), publish comparison results and verify the Expo update after merge. Start the batch migration from updated main after the first merge. Confirm the handoff to @msskzx in #1730 after the second merge.

## Follow-up work

Use small PRs for database size and performance, FTS5 search with BM25 ranking, and [glossary and command consolidation](glossary-and-commands.md). Coordinate additional book extraction separately. Complete production publication approvals before go-live.
