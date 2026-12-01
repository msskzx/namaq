# Data pipeline diagram

The plan is in [plan.md](plan.md). Boxes with a thick border are gates: `npm run data:check` runs them on every PR, and a failure stops the PR. Parts marked *planned* do not exist yet.

## The whole pipeline

```mermaid
flowchart TB
  subgraph EXT["Outside sources"]
    direction LR
    turath["turath / Shamela exports"]
    kfgqpc["KFGQPC hafsData_v18"]
    qpedia["quranpedia dumps"]
    second["second witnesses<br/>(print scans, other editions)"]
  end

  subgraph BRONZE["Raw: what the book says"]
    L0["<b>L0 Fetch</b> (planned)<br/>one adapter per source<br/>raw file + URL, date, sha256 per file and page<br/>NFC, named normalizer<br/>re-fetch = diff report, never overwrite"]
    L1["<b>L1 Witness</b><br/>page files, never edited<br/>fix records: span, unique, named witness, notation<br/>host/editor additions marked<br/>print check per page"]
  end

  subgraph SILVER["Checked: what we read from it"]
    L2["<b>L2 Extraction</b><br/>data/works/*/units: spans, mentions,<br/>identifications, assertions<br/>data/agents/people: identity records<br/>status: LEGACY | REVIEWED, run that produced it"]
    L3[["<b>L3 Shape</b> (planned)<br/>one zod schema per record kind in shared/<br/>→ TS types, load-time validation, JSON Schema"]]
    L4[["<b>L4 Text fidelity</b><br/>span resolves, exact quote, whole-word occurrence<br/>pieces rebuild the entry + coverage<br/>speaker turns, grade speaker<br/>second-witness diff: Prophetic words, grades, quiz text"]]
    L5[["<b>L5 Integrity and meaning</b> (planned)<br/>fresh SQLite file per run (node:sqlite)<br/>FKs, unique keys, allowed values<br/>collect every refusal, PRAGMA foreign_key_check<br/>rule queries return failing rows; LEGACY count only falls"]]
  end

  subgraph GOLD["Served: what the app reads"]
    L6["<b>L6 Build</b><br/>builders read only through adapters<br/>outputs carry builder version + input hashes<br/>manifest → one stale-file test<br/>graph answers precomputed"]
    L7["<b>L7 Serve</b><br/>shared/data/*.json (committed)<br/>later: SQLite per domain, cloud services"]
  end

  EXT --> L0 --> L1
  second -. "named in fix records" .-> L1
  L1 -- "spans point at pages" --> L2
  L2 --> L3 --> L4 --> L5
  L1 -. "text to compare" .-> L4
  L5 -- "same checked data" --> L6 --> L7

  classDef gate stroke-width:3px
  class L3,L4,L5 gate
```

## What runs where

```mermaid
flowchart TB
  subgraph PR["Every PR"]
    direction TB
    edit["edit data/ or a builder"] --> build["npm run data:build<br/>(regenerate outputs)"]
    build --> commit["commit data + shared/data outputs"]
    commit --> check[["npm run data:check<br/>L3 + L4 + L5 in one process"]]
    check --> stale[["stale-file test<br/>(manifest: builder, inputs, outputs)"]]
    stale --> tests["npm test, lint, tsc"]
  end
  subgraph MAIN["After merge to main"]
    direction TB
    ci["CI on main"] --> expo["expo-update.yml<br/>publishes committed shared/data"]
  end
  tests --> ci
```

## The throwaway database (L5)

```mermaid
flowchart TB
  files["repo files<br/>data/works, data/agents, data/books, data/history"] --> parse["parse with L3 schemas"]
  parse --> load["insert every record into a new SQLite file<br/>keep going on refusal, record it"]
  load --> fk["PRAGMA foreign_key_check<br/>(every broken link at once)"]
  load --> uq["unique / allowed-value refusals"]
  fk --> rules["rule queries<br/>each returns its failing rows"]
  uq --> report["report: file · record kind · record · rule"]
  rules --> report
  report --> drop["delete the SQLite file"]
```

Tables (planned): Source, Page, Span, Agent, Mention, Identification, Statement, Assertion, Review.

## Reading the data (proposed, under discussion)

```mermaid
flowchart LR
  feature["app feature<br/>(screen, feed card, quiz)"] --> api["data access layer<br/>questions the app asks:<br/>person(slug), tiesOf(slug), searchAyat(q) ..."]
  api --> json["JSON assets<br/>(today)"]
  api -. "pilot" .-> sqlite["SQLite per domain<br/>on the phone"]
  api -. "when online" .-> cloud["cloud services<br/>Postgres / graph built from L5 tables"]
```
