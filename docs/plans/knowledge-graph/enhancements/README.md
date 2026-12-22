# Research pipeline enhancement plans

The owner approved plans 2 and 3 for the [pipeline enhancement PR](../../../release-plan.md) into `main`. Both are ready for review. The app keeps its current JSON readers.

Plans 2 and 3 change only the evaluation reports and dashboard. Keep the evidence and visibility rules used on `main`. Multiple works may support one claim. Proposed and disputed records still count when the relationship matches. Defer stricter evidence checks, independent identity validation for each book and any new review or publication requirements.

| Review order | Decision | Timing |
| --- | --- | --- |
| [2. Correct source attribution](02-sources.md) | Fix misleading citations, labels and cross-source explanations. | Before PR |
| [3. Separate coverage from review](03-coverage.md) | Count matching links once and show the recorded evidence status separately. | Before PR |
| [1. Check evidence before export](01-evidence.md) | Strengthen checks on qualifiers and quotations. | After PR |
| [4. Compare reader quality](04-reader-quality.md) | Use equivalent queries and measure fresh discovery separately. | After PR |

## What the restructuring settled

I checked feature commit `919f6549eef80f40c2dbe3d6f4b901a9ba4f0c59` against main `f9d007c711525ad51e4510478f8cd5f42fdcbdb9`. The [normal builder](../../../../scripts/graph/assembly/build.ts) replays saved readings and authored work units. The [evaluator](../../../../scripts/graph/evaluation/coverage.ts) reads the app baseline afterward. Earlier integration and recovery runs are optional.

A clean build without app catalogs, entity records, historical batches or evaluation scripts produced the same 32,260 entities and 7,067 relationships. All three export formats reopened. Restoring the comparison inputs reproduced 2,539 structural matches among 2,548 main links. The comparison includes reused readings. These observations describe this revision only.

Keep the [current architecture](../README.md), saved decisions and independent validator. No stage replaces the phone database, retires the app pipeline, rewrites authored history, approves publication or requires another extraction of existing entries.

## Review results

The replay preserved every baseline and additional key in all four reports. The dashboard now separates the 2,539 matches into 1,906 exact relationships and 633 event roles. Five corrections and four changed roles account for the other nine baseline links. The 164 additional relationships stay outside the denominator. The earlier build matched 2,346 relationships. Enrichment added 193 matches and lost none.

| Comparison against `f9d007c7` | Baseline links | Structural matches | Corrections | Changed roles | Missing in scope | Supported elsewhere among missing |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Full graph | 2,548 | 2,539 | 5 | 4 | 0 | 0 |
| Sahih | 1,114 | 1,076 | 4 | 0 | 34 | 33 |
| Siyar | 1,493 | 1,455 | 0 | 4 | 34 | 34 |

The source tabs share 60 links and 156 entity IDs. Adding their totals would count those records twice. The full comparison covers 1,895 entity IDs and 87 person–title pairs. Its 1,077 person IDs, including profiles, refer to 1,074 people. The frozen sample stays separate. Its 11 data files and two lock files match `400de2fe`. The manifest itself omits the revision.

## Replay check

Use a disposable copy with the repository's dependencies and registered source files. Leave the working dashboard intact. Start with an empty cache. Withhold `data/catalog`, `data/entities`, `data/history/batches` and `scripts/graph/evaluation` for the build and export. Keep `data/works` and the saved research inputs.

```sh
npm run graph:build
build=$(cat .cache/graph/research/pages/current)
npm run graph:export -- --build="$build" --target=research --writer=all
```

The control build is `f964471d06f52d69246e549d99523c0394ff91290910d0271d401f813fa50bf6`. Explain any changed build ID using the manifest and canonical record differences. Reopening the Neo4j files verifies the export. A live Neo4j import is a separate check.

Restore the comparison inputs in the disposable copy. Ensure Git can resolve the pinned main commit and check the comparison paths against it. In the same shell run

```sh
npm run graph:evaluate -- f9d007c711525ad51e4510478f8cd5f42fdcbdb9 "$build"
```

Compare baseline and additional rows by logical key in both directions. Preserve the old report for inspection. Keep the optional frozen comparison separate. If main advances, use a second disposable copy matching the new baseline inputs and explain drift separately.

## Before a PR

After plans 2 and 3, rerun the replay check and the focused graph suite. Confirm the app outputs remain unchanged and run the [main branch checks](../../../branches.md#ci) and [ship checklist](../../../ship-checklist.md). Follow [AGENTS.md](../../../../AGENTS.md) for review requirements. Present the source and coverage differences for a readiness decision.
