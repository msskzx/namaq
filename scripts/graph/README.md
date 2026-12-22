# Research graph

Run these tools manually from the repository root with Node 22 and the repository dependencies installed. The phone uses `npm run phone:db`. Its build and automatic checks do not run this experiment. The research tools depend on saved readings, historical batches and catalog files that change as the production pipeline evolves.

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

The build reads the source units and [saved decisions](../../data/graph/README.md), resolves identities, adds claims and their evidence, then validates the graph before writing it. Inspect the package under `.cache/graph/research/pages/`. Checking JSON, SQLite and Neo4j files does not exercise a running Neo4j server. The separate `npm run graph:neo4j-test` needs Docker.

For a comparison, set `base` to the full Git commit whose production inputs match this checkout. Save any previous dashboard first. Running `npm run graph:evaluate -- "$base" "$id"` replaces reports under `.cache/graph/evaluation/`. Open `coverage.html` there. A matched link measures coverage. Check its source and review status before drawing conclusions about accuracy.

For the small people fixture, run `npm run graph:fixture` then `npm run graph:export -- --fixture=people --target=research --writer=all`. Regenerate a stale fixture receipt with the first command. For a source mismatch, check the edition and input hashes, fetch missing inputs and reread changed passages before updating decisions. Keep all generated files local.

## Review new readings

Use `npm run graph:discover` to find candidates and `npm run graph:extract` to prepare reading material. Replay uses the saved selections. Distinguish a fresh reading from a reused extraction in the review notes.

Two readers independently check the passage and its context in the same edition. Each records the wording, locator, identity, role, direction and any uncertainty. Compare both readings with the passage. Preserve competing accounts with their own references and hold unresolved differences for review.
