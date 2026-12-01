# Owner decisions

All points from the 2026-12-01 discussion are decided. See [plan.md](plan.md).

| # | Point | Decision (owner, 2026-12-01) |
| --- | --- | --- |
| 1 | Network features in release 1 | Only the three that need it today: group quiz, book download, listen sync. Any other needs the owner's yes. Everything else works offline. |
| 2 | CI as a required check | Yes, once main is green. |
| 3 | When agents may approve data guards alone | After the owner approves 10 data guards without change, a second fresh agent may approve one alone. A disagreement between the two agents goes to the owner. |
| 4 | Ties to a person without a record | Ties connect only people who both have a record. A tie to someone without one fails the L5 foreign key; the fix is to add the record. (Relatives already named as a plain name, `src/lib/catalog/unprofiled.ts`, get records in the data work.) |
| 5 | Neo4j (ADR 0006) | Graph answers are computed in L6 and with SQL first. Neo4j runs in the cloud only when a measured query needs it. |
| 6 | Catalog vs model | The model is the authority. Catalog fields move to it one at a time; a new ADR replaces ADR 0023's all-at-once archive. |
| — | Start building | Yes, from step 1 (main green). |
