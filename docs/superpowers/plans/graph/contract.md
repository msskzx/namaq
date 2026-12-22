# Proposed decisions and evidence contract

These three proposals are drafts. Allocate ADR numbers against the target branch on adoption. Preserve the [existing decisions](https://github.com/msskzx/namaq/tree/main/docs/adr) and cite the applicable ones in each implementation change.

## A. A simple graph compiled from attributed records

ADR 0039 gives each thing a stable key and a row in its own table. Keep those typed tables. Use a common read interface over them. An ordinary relationship is one direct edge per distinct authored assertion. Reverse labels reuse its ID. Parallel assertions may share endpoints. A consumer grouping them must retain every assertion, direction, status and citation. A relationship referencing another statement uses its record key in metadata. No intermediate assertion nodes are required.

Proposed TypeScript shape for the export boundary follows. Ref is a stable, encoded, namespaced string. Preserve existing slugs and unit-local IDs by mapping tuples to canonical JSON arrays of strings. Never split keys on punctuation or use array positions, mutable names or quote hashes as identities.

~~~ts
type Ref = string
type Some<T> = readonly [T, ...T[]]
type Atom = string | boolean | number
type Fact = { id: Ref, predicate: string, value: Atom, evidence: Some<Ref> }
type Entity = { id: Ref, kind: string, attestations: Some<Ref>, facts: readonly Fact[] }
type Relation = { id: Ref, kind: string, from: Ref, to: Ref,
  evidence: Some<Ref>, qualifiers: readonly Fact[] }
type Basis =
  | { kind: "mention", mention: Ref, identification: Ref }
  | { kind: "canonical", witness: Ref, locator: Ref }
  | { kind: "assertion", assertion: Ref, statements: Some<Ref> }
type Evidence = { id: Ref, basis: Basis, dependencies: Some<Ref> }
~~~

Use runtime validation for all external data. The canonical variant covers a directly attested source unit such as an ayah at its verified address. A standing referent uses its documented rule ID in the resolution record. Facts and relations require assertion evidence. Every export includes a versioned evidence index and sufficient referenced source records or a bundled immutable witness subset to resolve it. Preserve ordered domain payloads by ID, including chains, qualifiers, original kin wording, alternate readings and statement speakers. Bind them to the same build and target. A missing payload fails the export. Never silently stringify unsupported types into free text.

ADR 0018 and 0021 govern witness addresses and rendering. ADR 0011 and 0022 govern attribution and competing assertions. A mention attests that the work names someone. It cannot independently prove historical existence. A literal match cannot prove an identification. Qualifying a graph for publication requires both structural checks and the appropriate reading and review process.

## B. A glossary declares supported meanings

One approved definition owns each meaning. Domain code owns extraction and interpretation. ADR 0002 governs shared relationship behavior. Preserve ADR 0029's agent/event identification union. A place, work or other new identification target needs a decision extending that union. A new export vocabulary alias must map losslessly to an existing predicate. Semantic changes, new predicates and new inference types require decisions under ADR 0022. Proposed definitions have no production effect.

Inverse display is a view. Store new inferred claims separately with premise IDs, rule revision, evidence closure and owner approval where required. Prevent cyclic premises. A possible relationship stays in the research queue. No writer infers a fact.

## C. Every writer consumes the same selected snapshot

Under ADRs 0010, 0023 and 0039 files remain authoritative. Apply review and eligibility before export. ADR 0008 keeps review progress separate from disagreement and publication. The current plan uses Preview while building and a separate current-review-only Prod at go-live. Follow ADR 0022 for qualified review and resolve any change in reviewer authority with the owner before enabling Prod. ADR 0006 applies to properties read by Neo4j responses, including graph-only subjects. Compute those over the target's own records. ADR 0012 requires approved tombstones for persistent removal or replacement. Never interpret an incomplete export as permission to delete.

A complete snapshot carries schema, glossary, source and target revisions. Apply the same projection, inclusion rules and ordering to all writers. A partial projection declares its selection and includes all mandatory evidence and endpoints. An export cannot claim completeness while requested records remain unclassified.

## Interfaces shared by the domains

~~~ts
interface DomainAdapter {
  id: string
  applies(scope: ReadingScope, glossary: Registry): readonly Ref[]
  extract(scope: ReadingScope, definitions: readonly Ref[]): CandidateBatch
  project(input: ValidatedInput, glossary: Registry): Iterable<GraphRecord>
}
type GraphRecord = Entity | Relation | Evidence
type Attribution = {
  assertion: Ref
  status: AssertionStatus
  publicationRecord?: Ref
  review?: { record: Ref, coveredHash: string }
  statements: Some<{
    statement: Ref, role: StatementRole, report: Ref, voice: Voice,
    origin: Ref, orderedSpans: Some<Ref>
  }>
  orderedDependencies: readonly Ref[]
}
~~~

Import AssertionStatus, StatementRole and Voice from model/types.ts. Origin references the report origin, retaining anonymous voice without inventing a person. Key attribution by assertion ID and include the covered record's current hash, identification status and linked publication and review records in the index. An absent review has no covered hash. Preserve each source's own numbering and order.

Implement the registry and its tests in src/lib/knowledge/domains/registry.ts and registry.test.ts. ReadingScope identifies a fixed source range and its revision. Registry contains active glossary definitions. CandidateBatch separates suggested source annotations, unresolved text and proposed terms from validated records. ValidatedInput contains current L5 keys and the matching typed units. Run every applicable adapter once per scope. Settle ID collisions by comparing canonical payloads. Reuse an identical record, reject incompatible payloads with both producer names, and preserve competing assertions under distinct IDs. Run a mixed commentary passage in both registration orders. Expect the same IDs, one shared person and both attributions. Test incompatible identity payloads explicitly.

### Allowed evidence by family

| Family | Attestation | Relationship evidence |
|---|---|---|
| People and events | Named mention with applicable agent/event identification and basis | Attributed assertion with identified endpoints |
| Quran | Verified canonical witness and surah:ayah address | Existing supported ayah assertions with validated references |
| Hadith | Addressable report in a specific witness, person basis for narrators | Cited assertions where modeled. Preserve chains and scenes as ordered payloads |
| Tafsir and sharh | Source entry and attributed spans | Existing assertion when supported. Preserve SharhLink and EventLink with their basis as typed payloads |
| Titles, places, lexicon | Verified entry locator or explicit supported identification | Supported assertion and target reference only |

A structural pointer remains navigable as part of its source record. It cannot become a historical assertion through serialization. Report unsupported mappings, request an ADR where needed and keep the original records. A domain lacking a supported attestation stays outside the corresponding graph selection.
