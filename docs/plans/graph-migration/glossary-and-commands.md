# Namaq knowledge pipeline

Release 1 implementation plan · `codex/graph-migration` · Baseline `f68355bc0`

## Outcome

An editor changes a definition once under `data/glossary/`. Discovery, extraction, validation, coverage and every writer use the same registry revision. One build from saved inputs produces the phone database. Adding a book, accepting knowledge and publishing a release remain separate actions.

The inventory below records the original planning baseline. After #1799 removed three batch scripts, #1749 consolidated the remaining 61 knowledge entries into ten commands. See [the generation lock](../../../scripts/graph/APP.md#verify-a-generation) for frozen builds and explicit updates. For the commands that work today, see the [phone build](../../../scripts/graph/APP.md), [graph tools](../../../scripts/graph/README.md) and [npm scripts](../../../package.json). The [pipeline diagram](../data-pipeline/diagram.md) defines L0–L7. The five phases below describe the implementation order.

```mermaid
flowchart TD
  Source[Original book or dataset] --> Ingest[L0 Fetch and L1 witness]
  Ingest --> Read[L2 Extract and save cited readings]
  Registry[Glossary and controlled values] --> Read
  Registry --> Validate[L3 Shape, L4 text fidelity, L5 integrity]
  Read --> Validate
  Decisions[Explicit review decisions] --> Validate
  Validate --> Graph[L6 Validated graph]
  Graph --> Select[Select revisions and derive once per target]
  Select --> SQL[sqliteWriter]
  Select --> JSON[jsonWriter]
  Select --> Neo[neo4jWriter]
  SQL --> DB[Read-only namaq.db]
  DB --> App[L7 Offline readers, search, quizzes, feed and screens]
```

## Phase 1. Record the baseline and agree on the command contract

- [x] Integrate main `71099907e` and regenerate `mobile/src/lib/rahmanSizes.json`. Both parent versions and the merged build have identical heights for all 98 blocks. The two measurement tests passed.
- [ ] Capture the current base registry and effective `researchGlossary()`, generated predicates, reading prompts, approved values, fingerprints, saved decisions and package identities. Record the source revision and pin hashes.
- [ ] Build the Preview graph and phone database. Compare canonical content by stable ID, including relations, endpoint direction, evidence, conflicting reports, ordering, holds, quiz answers, search results and presentation. Store reports outside authored inputs. Track known differences in `docs/plans/graph-migration/review.md`.
- [ ] Inventory each npm entry, direct CLI invocation, CI job, documentation link and package script. Give every operation a destination, test and owner. Preserve diagnostic options, exit status and output paths where callers need them.

**Acceptance criteria**

A reviewer can reproduce the baseline and trace every current operation to a proposed command, internal step or retained project tool.

## Phase 2. Consolidate the glossary

Today the model loader reads the glossary files, while graph extraction modifies those definitions in TypeScript. For example, the graph adds place properties and combines title and epithet reading cues. The following design gives both paths the same definitions.

```mermaid
flowchart TD
    A["data/glossary by domain"] --> R["registry.ts validates IDs, endpoints and values"]
    R --> T["Generated predicates and metadata"]
    R --> P["Reading checklists and extraction prompts"]
    R --> V["Validation and review rules"]
    R --> H["Definition and value fingerprints"]
    H --> D{"What changed?"}
    D -->|Display| L["Refresh affected labels"]
    D -->|Reading cues| E["Flag affected passages for a new reading"]
    D -->|Meaning or values| M["Revalidate affected facts and links"]
    D -->|Removed ID| B["Block if references remain"]
```

- [ ] Keep domain files under `data/glossary/<domain>/` and one validated loader in `src/lib/glossary/registry.ts`. Use the existing schema and stable identifiers. Keep proposals out of the active registry. Generate `src/lib/glossary/generated.ts` from that loader.
- [ ] Diff every row transformed by `scripts/graph/extraction/glossary.ts`. Move the effective place and event rules, names on places, participation cues, prompt exclusions and title guidance into the authored definitions. Cover `event.type`, `place.type`, `location.description`, `latitude`, `longitude`, `location.precision` and the location prompt. Preserve order and revision semantics.
- [ ] Trace `TITLE`, `title`, `prompt.title`, `name.laqab` and `title-names.json` through saved units, validation and projections. Preserve source references and the graph's current treatment of shared epithets. Represent any required distinction between source and published predicates explicitly in the registry. Bring genuine changes of meaning to the owner before migrating records.
- [ ] Move the controlled values currently in `data/graph/vocabulary/vocabulary.json` into the glossary directory as a distinct validated collection keyed by predicate. Update the loader's file rules, vocabulary review, approval writes and fingerprints together. Keep historical names, entity evidence and approval records with their respective data. Check title names individually before classifying them as vocabulary.
- [ ] Update discovery, reading checklists, extraction, model validators, graph assembly, package metadata, coverage, cache keys and tests to read the same registry. Remove the runtime overlay and duplicated definitions once all callers have moved.
- [ ] Extend the existing glossary diff to distinguish display, extraction, meaning, controlled value, revision and removal changes. Show affected predicates, sources and dependent outputs. A prompt change marks readings for review. A label change preserves evidence. A deleted predicate with live references blocks validation.

**Acceptance criteria**

The generated tuple and all writers use the same validated definitions. Replaying the baseline preserves the selected knowledge and source links. Explain expected fingerprint changes separately. Tests cover duplicate IDs, invalid endpoints, stale approvals, invalid values, removed references and relevant change types.

## Phase 3. Introduce the ten pipeline commands

Use one argument parser and shared TypeScript operations. npm scripts dispatch to them. Keep CLI modules free of work at import time. Give each command help, a clear failure status and a machine-readable report where automation needs it.

| Proposed npm script | Stages | Scope and existing work to absorb |
|---|---|---|
| `graph:glossary` | L2–L6 | List and inspect terms and values, compare with `--diff --base=<ref>`. Generate types internally and check freshness in validation. |
| `graph:ingest` | L0–L1 | Register or fetch a source by ID, verify pins, capture editions and page witnesses. Include explicit pin updates and cache preparation. Ingest the whole source without a domain filter. |
| `graph:extract` | L2 | Discover, plan, prepare packets and save validated reading work. Support focused readings by source, unit, predicate or optional domain. Preserve the existing human or agent reading step. |
| `graph:validate` | L3–L5, L6 output checks | Run glossary, source model, catalog, quotation, witness, integrity and graph checks. Support targeted diagnostics and verification of a completed artifact. Keep baseline-changing operations explicit. |
| `graph:review` | L2–L5 | Show proposed readings, vocabulary, disputes and source comparisons. Include review packets, proposal imports and review records. |
| `graph:approve` | L2–L5, L6 publication decisions | Apply an explicit decision to named revisions. Separate vocabulary approval, evidence review and publication eligibility. Require exact scope, reviewer and revision. Reject stale decisions. |
| `graph:build` | L3–L6 | Rebuild from saved readings and decisions. Accept source or domain scope. A phone target runs selection, derivation, SQLite writing and verification. Keep fixture, integrated and recovery modes distinct where their inputs differ. |
| `graph:export` | L6 | Read a validated build by ID, select for the requested target and serialize with SQLite, JSON or Neo4j. Reopen and verify. Reject invalid target and writer combinations. |
| `graph:coverage` | L2–L6 | Report reading coverage, graph coverage and dashboard comparisons. Preserve the baseline commit and candidate build ID. Report held, disputed and unpublished items separately. |
| `graph:inspect` | L1–L6 | Inspect sources, entities, paths, evidence, identity references, unsourced values, stories, ledgers and witness differences. |

Keep ordinary app, website, party, video, lint, typecheck, test and deployment scripts in their packages. Keep `graph:test-readers` and `graph:test-phone` as test scripts. They verify different things. Count the ten commands as the public knowledge operations only. Keep device measurements and network-dependent audio size refreshes separate.

**Acceptance criteria**

Exercise each command on a small fixture. Test invalid scopes and missing inputs. Ensure read-only operations leave authored files untouched and bulk approval cannot happen through a build. Keep the current entry points until their callers switch in phase 5.

### Proposed npm inventory

The root currently has 94 scripts. The tables below account for 64 pipeline scripts and one audio maintenance script. Replacing the 64 with ten operations leaves 40 root scripts if the other 29 project and test scripts stay as they are. Mobile, party and video keep their own package scripts. CI should check capabilities and outputs instead of enforcing these counts.

### Current commands and their destinations

The table groups current entry points by the work they perform. Move shared logic into typed operations so the CLI, tests and CI invoke the same code. Keep source edits, approval writes and release publishing explicit.

| Current npm scripts | Destination |
|---|---|
| `inputs:fetch`, `inputs:pin`, `history:extract` | `graph:ingest` with fetch, explicit pin update or source import |
| `glossary:diff`, `glossary:generate`, `glossary:validate` | `graph:glossary --diff`, internal type generation and `graph:validate --only=glossary` |
| `graph:discover`, `graph:extract`, `extraction:plan`, `extraction:people`, `people:identity` | `graph:extract` with discovery, planning, reading and identity operations |
| `data:check`, `model:check`, `catalog:validate`, `history:validate`, `adhkar:check`, `hadith:sahihayn-check` | `graph:validate` with checks selectable by name and scope |
| `history:review`, `quran:card-review`, `quran:card-proposals` | `graph:review` with review type and explicit import or recording options |
| `graph:approve-values`, `history:approve`, `quran:compare-apply`, `quran:card-apply`, `quran:story-apply` | `graph:approve` with the specific operation and revision. Preserve editorial decisions separately from publication. |
| `graph:build`, `graph:integrate`, `graph:reuse`, `graph:fixture`, `data:build`, `phone:db` | `graph:build` with explicit modes and targets. Use `--target=phone` for the complete app build. |
| `graph:recover` | `graph:extract` for replaying saved source decisions and `graph:build` for materializing the recovered graph. Preserve the audit report. |
| `graph:export`, `graph:phone` | `graph:export` with a validated build ID. Use the phone target and SQLite writer to reuse a snapshot. |
| `graph:coverage`, `model:coverage`, `extraction:coverage` | `graph:coverage` with separate metrics and baselines for each scope |
| `history:search`, `history:sweep`, `catalog:ledger`, `catalog:quoted-report`, `catalog:story`, `data:unsourced`, `hadith:witness-diff`, `quran:missing-roots` | `graph:inspect` with named reports. Keep baseline updates separate from read-only inspection. |

## Phase 4. Make the build reproducible and domain-aware

```mermaid
flowchart TD
    Request["graph:build with a target and optional scope"] --> Inputs{"Required inputs verified?"}
    Inputs -->|No| Stop["List missing pins and stop before writing"]
    Inputs -->|Yes| Scope{"Can we prove the dependency set?"}
    Scope -->|Yes| Partial["Rebuild changed inputs and all dependents"]
    Scope -->|No| All["Rebuild from all saved inputs"]
    Partial --> Validate["Validate the complete graph"]
    All --> Validate
    Validate --> Select["Select revisions for the target"]
    Snapshot["graph:export with a verified build ID"] --> Select
    Select --> Output["Derive and write temporary artifacts"]
    Output --> Check{"Reopen and verify"}
    Check -->|Pass| Publish["Replace the local artifact"]
    Check -->|Fail| Retain["Keep the previous verified artifact"]
```

For example, a corrected participation assertion may change a biography, a battle roster, a timeline and a quiz. A people-only request must follow those dependencies. A phone build always delivers a complete database.

| Current generators | Planned treatment |
|---|---|
| `quran:gharib`, `quran:itqan-balagha`, `quran:balagha-terms`, `quran:topics`, `hadith:bayquniyya` | Trace each source to its reader. Reuse existing graph records and add only missing, sourced definitions or derived views. |
| `quran:kashshaf`, `quran:mutashabih-books`, `quran:mutashabih-answers`, `quran:mutashabih-quotes` | Keep original editions, cited passages and editorial selection. Generate the app views from the same selections. |
| `quran:irab`, `quran:ayah-quizzes`, `quran:book-pages`, `books:files` | Track edition dependencies. Preserve the seven optional book packages. Resolve the morphology and syntax review before replacing the existing grammar inputs. |
| `quran:similar`, `quran:compare-pairs`, `quran:within-pairs`, `quran:passage-pairs`, `quran:compare-cards` | Share a single comparison calculation across cards, trees and quizzes. Retain authored verdicts. |
| `battles:land` | Build the independent map geometry from the pinned dataset. |
| `quran:recitation-sizes`, mobile `tree-sizes` and `rahman-sizes` | Keep explicit measurement commands. Ordinary builds verify the saved measurements without network calls or browser launches. |

- [ ] Inventory the eleven manifest builders, their 24 outputs and unregistered generators. For each output record its source, consumers, dependencies and destination. Load builders only after prerequisites are ready. Prove a clean build works without an existing Itqan output or phone database.
- [ ] Share the comparison calculations used by cards and quiz pools. Repair the six commands currently failing with an unopened Quran corpus. Pair and ayah quiz generators must use the build's corpus. Card review and missing-root diagnostics must open an explicit valid input.
- [ ] Integrate sourced knowledge and derived app content into L6. Keep map geometry and optional downloadable editions as declared artifacts with provenance. Respect the pending grammar edition review. Never substitute a new dump silently.
- [ ] Make offline execution enforceable. Resolve the pins actually needed by the requested operation, including graph dependencies outside the manifest. Report all missing or corrupt inputs before writing. Reserve downloads and intentional pin changes for ingestion. A new source format may require an adapter.
- [ ] Compute dependencies from source hashes, glossary changes, saved readings, decisions, tools and target. Rebuild affected cross-domain links, evidence indexes, search, feed, quizzes and presentation. Start with a full rebuild whenever the affected set is uncertain. Report when this happens.
- [ ] Share selection and writing between build and export. Use `scripts/graph/writers/sqlite.ts` and the existing `scripts/app/` derivations. Verify the graph and phone-specific tables before replacing the installed file. Keep user data separate. A failed build leaves the last verified database intact.

**Acceptance criteria**

Rebuild one domain after a cross-domain change. Compare it with a full rebuild by stable IDs, evidence and reader results. Repeat from an empty output directory with a verified input cache and network disabled. Confirm export never repeats extraction.

## Phase 5. Switch CI and verify the app

- [ ] Update `.github/workflows/ci.yml`, `expo-update.yml`, `inputs-cache.yml`, `AGENTS.md`, the pipeline documentation and the graph and phone guides. Remove superseded npm entries in the same change as their last caller. Replace hard-coded script assumptions in manifest tests. Check for stale names in live callers.
- [ ] Preserve the current verification order. Run graph typechecking and isolated reader tests, build one SQLite artifact, verify people, history and books, then run the Expo reader tests against that artifact. Reuse it across CI jobs.
- [ ] Run graph lint, typecheck and tests, app lint, typecheck and tests, mobile lint and typecheck, the UI suite and the repository phone walkthrough. Check search, source navigation, attributed disputes, quizzes, saved items and offline reopening. Verify the iOS export contains the checked database. Record native-only checks separately.
- [ ] Report the final public commands, deleted scripts, changed outputs, build time, artifact size and discrepancies. Keep Preview and publication policy distinct. No approval or deployment is implied by this plan.

**Acceptance criteria**

CI can build and verify from a clean checkout. A developer can rebuild a phone database with one command after source preparation. The same validated selection yields equivalent knowledge across writers.

### Rollback

Keep the glossary migration, CLI changes, build changes and caller switch in separate reviewable commits. On a mismatch, retain the failing report and the last verified package. Revert the affected code together with its generated files and rerun the baseline checks. Preserve newer source readings and owner decisions. Never overwrite personal data during a rebuild.

## Command examples

```sh
npm run graph:glossary -- --diff --base=origin/main
npm run graph:ingest -- --source=siyar-alam-al-nubala
npm run graph:extract -- --source=siyar-alam-al-nubala --plan
npm run graph:review -- --type=vocabulary
npm run graph:inspect -- --entity=abu-bakr-as-siddiq
npm run graph:validate -- --source=siyar-alam-al-nubala
npm run graph:build -- --target=phone --offline
npm run graph:build -- --domain=people --target=phone --offline
npm run graph:export -- --build="${BUILD_ID}" --target=research --writer=json
npm run graph:coverage -- --base="${BASE_COMMIT}" --build="${BUILD_ID}"
```

The examples show independent operations. Set `BUILD_ID` to a verified research build and `BASE_COMMIT` to the matching baseline revision. Reading plans still need completed readings before they can change the graph. The phone target currently uses Preview selection. Any change to publication rules requires a separate decision.
