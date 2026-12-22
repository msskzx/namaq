# 3 • Resolve evidence once

Use [decision A](contract.md). Create `src/lib/knowledge/{types,evidence,closure}.ts` and matching tests. Reuse model/load.ts, refs.ts, render.ts, check.ts, history/sourceStore and catalog/identity.ts.

## 3.1 Follow source references

- [ ] Test a duplicate quote without context, a uniquely disambiguated quote, main text vs footnote, a page break, a cross-unit basis, an unpaginated Hadith and two units with the same local ID. Missing, ambiguous and wrong-edition references must report the full path.
- [ ] Implement `resolveEvidence(ref, snapshot)`. For persons validate an identified mention and its basis against the entity key. A nameFrom is a candidate pointer. Check the target. For entities without nameFrom seek an explicit supported identification or canonical locator. Never infer identity from a matching label. Keep unclear mentions in the report.
- [ ] For properties and relations follow assertion → ordered statements → report and speaker → ordered spans. Resolve both endpoints and the evidence for their identifications including antecedents. Guard against a citation for one relation being attached to another. Include original wording, role, status, qualifiers and review record IDs. Preserve all alternatives.
- [ ] Use the existing span locator and renderer. Return work, edition, witness revision, volume, printed page or unit address, layer, span ID, prefix/suffix when needed, matched text, rendered text and a reader anchor. Keep digital carrier, URL or pinned input path, retrieval date and content hash separate from the printed citation. Bundle immutable records for offline lookup. Never fabricate missing retrieval details. Flag incomplete historical metadata, and hold items without a reproducible source address out of the graph.

## 3.2 Bind evidence to a revision

- [ ] Hash canonical ordered dependencies including the cited portion of the witness, edition and witness identity, selector, rendering rules, statements, report, identification basis, assertion and qualifiers. Include the witness revision even when the quote is unchanged. Keep approval and review metadata outside their own hash. Unrelated records must not change it.
- [ ] Test that editing a speaker, pronoun basis or witness invalidates the affected review. A missing statement or empty evidence list fails graph selection. An unsupported LEGACY value stays in the baseline ledger. A legitimate disagreement yields two values. A rejection never becomes positive evidence.
- [ ] Run `npm test -- src/lib/knowledge` and `npm run model:check`. Manually inspect a resolved Arabic quote in context. A text match proves location only.

**Exit** • Same stable IDs on rerun, precise evidence paths and actionable diagnostics. Rollback disables the new resolver without touching source files.
