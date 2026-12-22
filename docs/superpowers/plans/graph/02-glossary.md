# 2 • Make the glossary executable

Start from phase 1. Read [decision B](contract.md). Keep syntax in data and executable logic in TypeScript.

## 2.1 Validate and publish a catalog of meanings

- [ ] Create `src/lib/glossary/schema.test.ts`. Reject duplicate IDs across domains, cyclic parents, unknown endpoints, ambiguous aliases within a scope, invalid inverses, proposal leakage and extractor keys without a registered handler.
- [ ] Implement `schema.ts` with Zod and `registry.ts` in that directory. Load `data/glossary/<domain>/{entities,relations,properties,vocabulary}.json`. Make proposals separate. Each entry carries a stable ID, kind, owning domain, Arabic label, definition, lifecycle, revision, applicable ADRs, evidence requirements and extraction handler key. Relation entries add endpoint types, direction, inverse presentation and qualifiers. Properties specify value type and cardinality. Vocabulary entries include context, positive and negative examples with source references when factual.
- [ ] Seed existing meanings only. For CHILD_OF, require identified people and statement evidence. “ابن” schedules a reading. “ابن عم” must never produce parentage from the shared token. Preserve cousin wording and orientation. Capture “لم يشهد” and battle shares as counterexamples to attendance. Treat narrator as a role of a person.
- [ ] Add proposed `npm run glossary:validate` and `glossary:docs` via `scripts/glossary/validate.ts` and `docs.ts`. Generate a searchable Markdown table sorted by domain and ID with definitions, endpoint rules, examples, status and decision links. Run `npm test -- src/lib/glossary`. A proposal can appear in a clearly marked draft appendix only.

## 2.2 Transfer authority without drift

- [ ] Test exact parity against the baseline, including dotted IDs, case and the model's existing predicate tuple order. Detect collisions between export names and Neo4j tokens. Preserve title, status and office distinctions under ADR 0025. Never convert an existing literal into an entity reference by spelling alone.
- [ ] Implement proposed `scripts/glossary/generate.ts` and `glossary:generate`. Emit `src/lib/glossary/generated.ts` as const tuples with typed endpoint metadata. Reuse in model/types.ts and existing relationship readers after comparison. Migrate one family at a time. Remove the old declaration when switching authority. Keep the generator independent of its output.
- [ ] Validate idempotence and unchanged app outputs. Record a separate hash for semantics, extraction vocabulary and display labels. Keep deprecated keys resolvable for old snapshots. An alias preserves meaning and ID. A replacement follows tombstone and migration rules.

**Exit** • All supported definitions accounted for, no added scholarly claims. On drift restore the former declaration and reader together.

**Manual definitions** • Register a manual handler that emits the reading checklist and requires a recorded reading outcome. Keep these definitions in coverage even when no recognizer exists. Machine aliases must be unambiguous in scope. Arabic expressions may match several entries and yield several candidates. Test that “عن” alone cannot establish direct hearing.
