# Open points

Points the owner still decides, after the 2026-12-01 discussion. See [plan.md](plan.md).

1. **Network features.** Which features may need the network in release 1, beyond party, book download and listen sync?
2. **CI required.** May CI become a required check once main is green?
3. **Guard threshold.** Is "about 10 data guards approved without change" the right point for a second agent to approve guards alone?
4. **Reverse ties with unknown sex.** Show them without a word, or hide them?
5. **Neo4j.** ADR 0006 keeps offline-computed derived properties (such as graph measures) in Neo4j. Replace that with precomputing in L6 and SQL first?
6. **Catalog vs model.** ADR 0023 makes the model files the authority and archives the whole catalog at once at a `pre-model` tag; the 2026-11-24 debate made the catalog the one source again. This plan proposes a new ADR: the model is the authority, and catalog fields move one at a time.
