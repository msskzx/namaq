# How the graph pipeline evolves

Implementation checklist for the research branch. See the [current commands](README.md). The owner decides the release and any schema changes. The app keeps its current data path.

Each reading adds to what we know about a source. We can reuse a verified passage, enrich it or read an entry for the first time. A rebuild must work from the sources, saved readings, glossary and review decisions, with an empty cache and no model calls. Keep one copy of each reading. Preserve who made the selection, where it came from and which decisions apply.

## Where to work

| Target path | Responsibility |
| --- | --- |
| `data/glossary/<domain>/` | Edit definitions, evidence requirements and discovery cues here. |
| `src/lib/glossary/` | Load and check the glossary. Expose the generated predicates to the model and data inventory. |
| `scripts/glossary/` | Generate, validate and compare the same glossary. |
| `data/graph/readings/` | Save selections with source references and context. |
| `data/graph/decisions/` | Store reviewed identities, classifications and role decisions with their evidence. |
| `data/graph/holds/` | Record unresolved cases and the reasons they need review. |
| `data/graph/vocabulary/` | Keep reviewed extraction vocabulary distinct from the definitions it uses. |
| `src/lib/knowledge/` | Own graph types, evidence checks, domain projections and publication rules. |
| `scripts/graph/discovery/` | Plan source coverage and find passages worth reading. |
| `scripts/graph/extraction/` | Prepare complete entries and verify new or saved selections. |
| `scripts/graph/resolution/` | Apply identity decisions, aliases, context and conflicting testimony. |
| `scripts/graph/assembly/` | Combine verified inputs, validate the graph and package it. |
| `scripts/graph/writers/` | Write and reopen JSON, SQLite and Neo4j exports. |
| `scripts/graph/evaluation/` | Compare frozen builds, audit evidence and render the dashboard. |
| `scripts/graph/experiments/` | Keep pilots that still answer a research question. |
| `shared/knowledge/readers/` | Read exported data for application queries. |

The branch introduced one glossary. Keep its existing paths because [model types](../../../src/lib/model/types.ts) and the [data inventory](../../../scripts/data/inventory.ts) consume the generated output. Edit definitions only in `data/glossary/`. Keep the generated fixture receipt at `data/graph/people.json` because the phone build checks its graph hash.

## 1. Record the starting point

- [x] Pin the feature and baseline commits, source revisions, glossary, cases, review decisions and tool versions. Capture both dashboard scopes and the domain filters. Use separate output directories so the current dashboard remains available.
- [x] Run the current commands in order with an empty scratch cache. Use `graph:integrate`, `graph:recover`, `graph:reuse`, `graph:reuse -- --pages` and `graph:coverage` through `npm run`. Record any prerequisites, including frozen comparison inputs. Identify every file the build reads that cannot be recovered from tracked inputs or registered sources.
- [x] Save canonical records keyed by ID, including facts, relations, endpoints, evidence spans, witnesses, review status, holds and exclusions. Save reader answers, fixture receipts and per-record dashboard results. Compare these after each step. Explain any changes to file hashes caused by paths or code fingerprints separately.

## 2. Move code without changing what it produces

- [x] Break the import cycle between `scripts/extraction/people.ts` and `scripts/graph/package.ts`. Put graph types and deterministic serialization below both callers. Export the writer list from `writers/index.ts` so extraction and assembly can share it without loading the fixture CLI.
- [x] Move `plan.ts` and `discover.ts` into discovery, entry readers into extraction, and identity matching into resolution. Separate evidence checks from the code that combines graph layers. Keep tests beside their modules. Move comparison, audit scripts and the dashboard together under evaluation.
- [x] Update npm entry points, imports, fixture inputs, mocks, command detection, fingerprint paths and documentation in the same change as each move. Rebuild from scratch, run incrementally, then replay. Preserve existing commands until their replacements produce equivalent results.
- [x] Move authored data last. Review `identityMatches.json` and `personHolds.json` by use. Keep comparison-only mappings inside evaluation. Update the [fixture inputs](../../../scripts/graph/buildFixture.ts), manifest and inventory when paths change. Verify the phone receipt and retain the existing app outputs.

## 3. Reuse earlier readings through the same checks

Trace each current dependency through assembly, export and reopening. For each source family, identify the original source, saved selection, review decision and any derived output. Reuse an existing reading wherever possible. If the only surviving selection lives in a catalog or batch, recover its source reference and review history once. Hold any selection whose evidence cannot be established. Avoid copying whole catalogs or creating a permanent migration stage.

| Current dependency | Work needed before removing it from normal builds |
| --- | --- |
| `integrated.ts`, `src/lib/knowledge/snapshot.ts` | Identify which model records are original readings. Resolve people, event IDs and titles from verified inputs. Preserve inference and endpoint checks when replacing catalog lookups. |
| `reconcile.ts`, `historyRecovery.ts`, `recover.ts` | Retain supported historical selections, exclusions and competing testimonies. Reconstruct the graph without a prior recovery package. Keep narration chains separate from event roles. |
| `reuse.ts`, `catalogStories.ts`, `pageStories.ts` | Retain exact report, turn and speaker evidence. Apply the same checks to previously selected stories and new readings. |
| `package.ts`, `utterances.ts`, `places.ts` | Replace collection-wide catalog dependencies with checks against the underlying sources and saved selections. Reject missing evidence, altered attribution and incomplete selections when reopening a package too. |

Start with people, then events and places, then links between verified endpoints. A discovery cue can change which passages we read next. It must never invalidate an otherwise supported selection by itself. Recheck the current evidence rules and identity against the full relevant context. Send substantive changes to review. Preserve each independent citation and keep opposing accounts attributed.

For example, take a saved Sahih story turn. Resolve its exact wording and the words identifying the speaker in the report. Resolve the person using the reviewed names and context. Build `SPEAKS_IN` only when the attributed turn supports it. Rebuilding with different search cues should retain the link. Changing the attribution must block that decision. A narrator's name alone cannot establish involvement.

## 4. Make the normal build explicit

| Command | Expected behavior |
| --- | --- |
| `npm run graph:discover` | Produce a work queue and show which entries have been considered. |
| `npm run graph:extract` | Prepare or enrich readings using the [existing method](extraction-plan.md). Keep unresolved cases available for review. |
| `npm run graph:build` | Read saved inputs, resolve identities and relations, assemble and validate before any writer runs. Recreate intermediate results as needed. |
| `npm run graph:export` | Export a verified build and check the reopened records. Keep the fixture path explicit. |
| `npm run graph:evaluate` | Compare a specified build with a frozen baseline and render one dashboard. |

Keep validation mandatory within the build. Add a separate validation command only if an existing package needs an independent check. Keep evaluation out of the build import tree. Review each former command and retire only the ones whose work is covered.

## 5. Prove independence and review the differences

- [x] In an isolated workspace, provide only declared source inputs, readings, decisions, glossary and build code. Leave out prior caches, app catalogs, old extraction runners, comparison data and model credentials. Build twice and compare canonical records. Verify JSON, SQLite and Neo4j exports and reader answers. Report any unavailable live Neo4j check separately.
- [x] Reject a duplicate selection, a changed speaker, a missing endpoint and a stale decision. Keep two citations for one fact and both sides of a sourced disagreement. Verify that changing a cue alone preserves a valid saved reading.
- [x] Replace the moving `origin/main` lookup and recovered-cache assumption in `coverage.ts` with explicit baseline and candidate inputs. Compare gains and losses by ID in both directions. Count each structural match once. Show proposed, disputed and reviewed evidence as overlapping filters. Separate role matches, corrections, changed roles, missing records and additions by source and domain. Report enrichment separately from results on unseen entries.
- [x] Require identical content for folder moves. For any later evidence correction, show the old record, new record, source and reason in a separate review. Never change matching rules to hide a loss.
- [x] Run glossary generation and consumer tests, graph and extraction tests, fixture and inventory checks, reader comparisons and the target branch checks in [AGENTS.md](../../../AGENTS.md). Confirm the app still reads its current outputs.

The folder moves, evidence changes and evaluation changes have separate commits. Update the [integration guide](integration.md), [recovery notes](recovery.md) and [comparison guide](coverage-comparison.md) when their commands change. Preserve historical results with the revisions that produced them.

## Verification on the research branch

The control used feature revision `0384e316` and main `f9d007c7`. The original command sequence and the independent builder produced the same build, `f964471d06f52d69246e549d99523c0394ff91290910d0271d401f813fa50bf6`, with 32,260 entities and 7,067 relations. A second run reproduced it. The isolated build omitted the app catalogs, historical batches, previous graph cache and evaluation scripts. The phone fixture hash stayed unchanged.

The JSON, SQLite and Neo4j exports reopened successfully. The live Neo4j import and readback passed twice. The previous and current graph readers returned identical results on the same ten cases. Some answers still differ from the app. This comparison checks preservation during the cleanup.

With the same frozen inputs, all four coverage JSON files matched byte for byte. A clean evaluation without that optional sample reproduced the main comparison rows. Main had 2,548 comparable links. The graph matched 2,539 and recorded five corrections and four improvements. All 1,895 comparable entity rows were covered. These counts include earlier readings. A fresh discovery measurement needs unseen source entries.

## Dashboard verification after the restructuring

The [evaluation changes](enhancements/README.md) on top of `919f6549` kept the same build and all 2,539 matches against `f9d007c7`. The report now distinguishes 1,906 exact links from 633 event membership links supported by a role. A proposal or dispute changes the evidence label while the relationship keeps its structural outcome.
