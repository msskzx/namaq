# Graph baseline on main

[Implementation plan](../../superpowers/plans/2026-12-18-namaq-graph.md) • Task 1.1 • Node v24.22.3 on Linux. CI uses Node 22. The feature branch starts at main by owner decision. No release branch was modified.

| Ref | Revision | Unique commits |
| --- | --- | --- |
| main | 8edc1b1373d4f6752d1f812ab7d4114686e9343c | 177 |
| release-2 | c476d6d9c31f73cd937d5695f59e068baefe5679 | 13 |

Compare AGENTS.md, package.json, src/lib/model, scripts/build and docs/plans/data-pipeline with both `git diff main...origin/release-2` and `git diff main origin/release-2` limited to those paths. The first comparison found no release-only changes there. The second found 27 changed files. Main has buildAll.ts, appFiles.ts, appFiles.test.ts and ADR 0039. The release branch lacks those files and has earlier versions of catalog/identity.ts, model/database.ts and the manifest. Reconcile the 13 release-only commits at integration. Recheck both tips before proposing a merge.

## Reproduction

In a clean worktree install the locked root dependencies. The baseline used npm ci with lifecycle scripts disabled. Run the following in order. Snapshot tracked data before and after each rebuild.

~~~sh
npm run inputs:fetch
npm run model:check
npm run data:check
npm run model:coverage
npm run catalog:validate
npm run catalog:ledger
npm run history:validate -- data/history/batches/fatimah-bint-asad
git ls-files -z shared data/build-manifest.json | xargs -0 sha256sum | sha256sum
npm run model:app-people
npm run data:build
git diff --exit-code -- shared data
npm test -- src/lib/model/database.test.ts shared/tarajimGraph.test.ts src/lib/model/appPeople.test.ts
npm test -- src/lib/model/check.test.ts src/lib/model/review.test.ts src/lib/model/inference.test.ts scripts/build/appFiles.test.ts
~~~

## Observations

- All 39 pinned inputs fetched. The model check passed for 348 units in three works. SQLite reported zero failing or known rows. The baseline contains 1,077 person records and 26 titles.
- Coverage reported 8 of 36 sentences modeled for siyar-v6-114-umm-kulthum-bint-ali on pages 500–502, with three unresolved names. This unit has no matching historical batch. The Fatimah bint Asad batch is a separate CLI smoke test and passed with current approval.
- Catalog validation passed with 11 batches with missing or outdated approvals. The ledger counts 690 cited values and 136 awaiting evidence across 43 battles, 225 events and 42 utterances. Keep these gaps visible. No entry in the known-failures file changed.
- All 109 tests in the seven listed files passed. These are focused suites. Full CI also needs mobile dependencies and a generated Prisma client.
- The People rebuild and full data:build both preserved the SHA-256 over the ordered 1,231-line checksum list, `aadee2c246eac2d8fca4a7b1621294fdc3a73ba5316f76f2c269ae88ba5d4589`.

## Reuse before extending

The current manifest includes 32 builders, including app People, Sahihayn, battle outputs and quiz pools. Use the async Builder contract in scripts/build/manifest.ts and APP_FILES in scripts/build/appFiles.ts. Audit appFiles.test.ts and manifest.test.ts when registering outputs. The phone graph and quiz consumers read shared/tarajimGraph.ts, shared/peoplePairs.ts and generated files. Compare projections before changing these readers.

Reuse unitLookup, closureOf, revisionOf and selectForProd in src/lib/model/review.ts. Verify dependency coverage before extending them. Approved inferences already have helpers in src/lib/model/inference.ts. This checkout lacks data/reviews and data/inferences. Fixture tests cannot authorize real production exports.

## Inventory at task 1.2

Run `node --import tsx scripts/data/inventory.ts > inventory.json` in the checkout. The SHA-256 on stderr covers compact JSON without the final newline. Two runs at this baseline produced `3bbc25893c60d5139d56cfe8b543678fbcfa0149fb5ae71bc6f01dabd0f1793d`. Keep the report outside the authored data tree.

| Family | Rows |
| --- | ---: |
| Model properties and relations | 19 and 10 |
| Entities and candidate domain inputs | 6 and 7 |
| Structural records and qualifiers | 7 and 21 |
| Presentation terms and inferences | 61 and 2 |
| Historical field and relation names | 46 |

The 29 schema predicates include four with zero observed assertions (born.day, died.day, EXPLAINS_AYAH and is-sahabi). A null usage count means the inventory did not measure that family. Consumers are direct manifest dependencies. The 666 generated outputs include 13 auxiliary files outside the app import list. No output lacks a disposition.

The initial screen found no explicit model identification with a basis for 222 people, 17 battles and 219 events. These are investigation leads. Standing referents, source text and catalog evidence require separate checks. A hit is also insufficient to authorize an export. Witness metadata gaps refer to the source manifest itself. Check the pinned input lock and batch access dates before requesting new readings.

## People projection audit

Run `node --import tsx scripts/graph/evaluation/peopleAudit.ts`. This research comparison reads assertions before publication selection. It authorizes no publication.

1,112 resolved relationship assertions give 940 distinct ties after collapsing equivalent directions. Every one of the 908 distinct app ties matches. The app graph also exposes 908 inverse directions. The generated people pairs match the current builder. No application files changed.

Of the 32 additional source ties, 25 join people neither of whom has an app profile, such as abd-al-kabah-ibn-al-awwam and al-awwam-ibn-khuwaylid. Seven involve the Prophet and fall outside the appPeople shownSpouse policy. That policy requires an undisputed assertion in his own account. Preserve that restriction in the app. The remaining source audit exclusions are 11 unresolved identifications, including siyar-v4-10-qudamah-ibn-mazun#a_qd_wife, and one legacy assertion, siyar-v4-3-az-zubayr#a_cousin_hakim.

Real graph publication records are absent. Use scripts/graph/extraction/people.fixture.json for research readbacks. Its expected endpoints, locations and attribution are independent checks on each writer. It confers no review status.
