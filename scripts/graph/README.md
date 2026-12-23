# Research graph

Run these tools manually from the repository root with Node 22 and the repository dependencies installed. The [phone build](APP.md) runs with `npm run phone:db`. It validates the graph in memory and writes SQLite. The research export below checks all three writers separately. The graph builds from source units, saved readings and decisions. The comparison and some tests also need the app catalogs, entity records and the archived claims in `data/graph/decisions/history/`.

## Replay a build

```sh
npm run inputs:fetch
npm run graph:lint
npm run graph:typecheck
npm run graph:test
npm run graph:build
id=$(cat .cache/graph/research/pages/current)
npm run graph:export -- --build="$id" --target=research --writer=all
```

The build reads the source units and [saved decisions](../../data/graph/README.md), resolves identities, adds claims and their evidence, then validates the graph before writing it. Inspect the package under `.cache/graph/research/pages/`. Checking JSON, SQLite and Neo4j files does not exercise a running Neo4j server. Run `npm run graph:neo4j-test -- --pages` with Docker to import the full package twice in a disposable container.

For a comparison, set `base` to the full Git commit whose production inputs match this checkout. Save any previous dashboard first. Running `npm run graph:coverage -- "$base" "$id"` replaces reports under `.cache/graph/evaluation/`. Open `coverage.html` there. A matched link measures coverage. Check its source and review status before drawing conclusions about accuracy.

For the small people fixture, run `npm run graph:fixture` then `npm run graph:export -- --fixture=people --target=research --writer=all`. Regenerate a stale fixture receipt with the first command. For a source mismatch, check the edition and input hashes, fetch missing inputs and reread changed passages before updating decisions. Keep all generated files local.

## Plan a reading

```sh
npm run graph:extract -- --source=siyar-alam-al-nubala --domain=people --predicate=CHILD_OF --plan
```

Use a work slug or witness slug for the source. Add `--unit=<id>` for one unit and `--ledger=<file>` for a saved reading log. The planner checks the evidence and page intervals before reusing a completed reading. Without a ledger it reports pending work. The report includes coverage outside the requested scope. Omit `--plan` to include the reading guides. A reader still needs to record the findings.

## Battle evidence

The history adapter reads participation, absence, death, injury and capture from the same work units as the phone. Each relationship cites its own assertion. The `said` qualifier preserves the book’s words for an outcome or reason for absence. The `with` qualifier preserves the wording for a side or companion. The evidence retains the mention and any identification. A battle’s casualty count alone identifies nobody.

For example, the Siyar reports that Aqil went to Badr under coercion and was captured (4/218). The research graph preserves his participation with the opposing side and his capture. The [roster reader](assembly/graphRoster.ts) applies the [phone’s roster rules](../../src/lib/model/battleViews.ts) to source-unit assertions and existing witnessed attendance and absence links. It excludes him from the Muslim roster. The graph reader uses only the links and evidence in the snapshot. A person mentioned in a story does not qualify for the roster on that basis alone.

The dashboard counts a person, predicate and event once across sources. A martyr listing contributes a death. It takes separate evidence to count a participation assertion. The same death can put someone on the phone roster without generating a second relationship.

When a work unit replaces a saved reading, compare the person, event, wording, attribution and passage. Remove the repeated selection. Keep distinct testimony and recheck unrelated readings in that unit before updating their context hashes.

## Review new readings

Use `npm run graph:discover` to find candidates and `npm run graph:extract` to prepare reading material. Replay uses the saved selections. Distinguish a fresh reading from a reused extraction in the review notes.

Two readers independently check the passage and its context in the same edition. Each records the wording, locator, identity, role, direction and any uncertainty. Compare both readings with the passage. Preserve competing accounts with their own references and hold unresolved differences for review.
