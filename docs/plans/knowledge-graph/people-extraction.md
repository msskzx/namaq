# Can People rebuild without the old pipeline?

December 20, 2026. The Siyar pilot rebuilds 13 proposed identities from local pages, glossary rules and [recorded readings](../../../data/graph/readings/person-readings.json). Its graph contains no relationships. The full build replays the saved selections alongside earlier authored units.

## Architecture audit

| Stage | Current path | People pilot and remaining work |
| --- | --- | --- |
| Source | The [page inventory](../../../scripts/graph/extraction/pages.ts) loads the old model to measure what has been mapped. | The pilot enumerates local numbered Siyar body files directly. It excludes editor notes. Missing volumes or pages before the first scan require a separate edition inventory. |
| Normalization | [Page anchors](../../../src/lib/history/sourceStore.ts) locate the printed paragraph. The scanner normalizes tokens. | Keep the unmodified paragraph and its hash. Mention offsets are zero-based UTF-16 positions within the trimmed paragraph, with an exclusive end. |
| Discovery | The general [scanner](../../../scripts/graph/discovery/discover.ts) writes cues. The earlier graph build never consumed its queue. | The People reader uses the People glossary, positive cues and numbered entry headings. It retains negative cues for the reader. Unflagged paragraphs can contain people. |
| Extraction | The old agents selected claims and wrote model units. [The earlier audit](extraction-audit.md) found instructions and examples but no complete runnable agent. | A reader supplies the name selection, reason and proposed identity or hold. Fresh mode reruns discovery. All modes use recorded judgments. No automated LLM reader runs here. |
| Resolution | Earlier work used the app registry and authored identifications. | The reader assigns a stable ID. The scanner never looks up missing names. Alias resolution and collision review remain manual. |
| Validation | The recovery workflow checks its original integrated snapshot. Its [plan](../../../scripts/graph/discovery/plan.ts) hashes unrelated event code into People work. | The pilot checks the page, anchor, paragraph hash, unique literal selection and discovery eligibility. The package verifier rebuilds the proposed witnesses. A valid selector cannot prove the reader chose the right person. |
| Assembly | [Reuse](../../../scripts/graph/assembly/reuse.ts) starts from a recovered package and merges catalog stories. | The standalone build starts empty. The full Siyar build also consumes the People layer. Existing people gain evidence without duplicate IDs. |
| Output and evaluation | JSON, SQLite and Neo4j exports share a package verifier. | The [dashboard generator](../../../scripts/graph/evaluation/coverage.ts) compares the result to main after assembly. Only the evaluator searches for still-missing names. |

The standalone build reproduced the same graph with an empty working cache and access to the app catalog, identity registry, old model units, history batches, recovered packages and evaluation files blocked. The shared verifier still imports static event readings and Quran metadata from the checkout. Neither supplies a People decision. An attempt to defer loading the event file invalidated prior history jobs because their key includes the event reader. Keep those jobs reproducible while moving other domains to narrower dependencies.

## Run and review

Run from the repository root.

```sh
npm run extraction:people -- fresh
npm run extraction:people -- incremental
npm run extraction:people -- replay
npm run extraction:people -- replay 6/417-p3
```

Fresh scans every available body page. Incremental reuses results when the page bytes and reader rules match. Replay checks the cached scan and refuses a missing, changed or stale input. It still validates the reviewed passages. The optional paragraph argument prints a candidate instead of building a graph. The scan lives in `.cache/graph/discovery/people` and the package in `.cache/graph/research/people-mentions`. A rules change invalidates the People scan. Changes to reading decisions rebuild the graph without rescanning all pages.

For a new reading, follow the [extraction checklist](../../extraction-checklist.md) and [ADR 0024](../../adr/0024-read-the-text-and-stop-where-it-is-unclear.md). Read the surrounding entry. Distinguish the subject, relatives, namesakes and transmitters. Check the printed patronymic and other distinguishing words. Select a unique exact name span, copy the paragraph hash and record the basis. Preserve the old claim key when reusing a selection. Hold names that occur only in transmission chains. A cue alone creates no node. If the text requires another page to settle the identity, gather that evidence before proposing it. This pilot validates one paragraph per selection.

Use `npm run graph:build` and then `npm run graph:evaluate` for the full comparison. Do not use the baseline name search as a fresh discovery score.

## First pass

All three modes produced scan `5a9cbec4` and standalone build `4bf0217c`. Fresh scanned 2,976 pages and 27,275 paragraphs. Incremental and replay rescanned zero unchanged pages. The scanner flagged 14,773 paragraphs. These are reading candidates, not identified people or completed readings.

Eleven selections reuse prior work. Two new readings distinguish Utbah ibn Abd in entry 68 from Utbah ibn al-Nudhdhar in entry 69. Both IDs already existed. A transmitter in the latter entry stayed on hold. This small review tests the workflow and cannot estimate recall on unseen biographies.

The full graph gained 11 proposed people. Of 206 remaining missing people, 189 have a normalized multiword name match in at least one candidate paragraph. The search found 811 name and paragraph pairs. For 67 names it found only one paragraph. Inspect these first, checking for lineage fragments, namesakes and transmission chains. A single hit does not establish identity. The other 17 include names too short for this search and spellings that may need variants. No relationship was inferred.
