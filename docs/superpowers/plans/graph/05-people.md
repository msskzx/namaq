# 5 • Prove the People path

Create `src/lib/knowledge/domains/people.ts` and `people.test.ts`. Read [person identity](https://github.com/msskzx/namaq/blob/main/docs/person-identity.md) and [tie semantics](https://github.com/msskzx/namaq/blob/main/docs/person-ties.md).

## 5.1 Trace a real example before generalizing

Use [Umm Kulthum’s unit](https://github.com/msskzx/namaq/blob/main/data/works/siyar-alam-al-nubala/units/siyar-v6-114-umm-kulthum-bint-ali.json). Recheck IDs on the implementation branch. Read the complete entry.

| Lookup | Expected path |
|---|---|
| عون بن جعفر | awn-ibn-jaafar → m_ku_awn → i_ku_awn with NASAB basis sp_ku_awn_n |
| Marriage | a_ku_m_awn → MARRIED → m_ku_i, a pronoun linked by i_ku_i to umm-kulthum-bint-ali via sp_ku_heading on p. 500 |
| Source | st_ku_ishaq cites sp_ku_ishaq and separately names report r_ku_ishaq, transmitted wording in سير أعلام النبلاء, edition siyar-risalah-1405-arnaut, vol. 6 p. 501, main text |

- [ ] Resolve each reference independently. Verify the antecedent by reading its context. Test swapping the pronoun identification to a different entity and removing its basis. A structurally valid but wrong reading must be caught by the independently checked expected endpoint fixture or flagged for human review.
- [ ] Preserve PROPOSED status. Use a research fixture, with synthetic review metadata confined to tests for target selection. Never write approval to source data. Missing real publication metadata must be reported.
- [ ] Implement `projectPeople(snapshot, registry)` over identity records and source units using model/profile.ts resolution rules. Inspect source assertions before appPeople.ts merges ties. Include every supporting assertion, qualified identification, exact Arabic kin direction, and competing value. Keep source wording separate from the nominative display name.

## 5.2 Check the whole domain

- [ ] Compare normalized IDs and directions to appPeople.ts, shared/tarajimGraph.ts and scripts/model/buildPeoplePairs.ts. Classify differences as presentation inverse, excluded evidence, unresolved identity, projection scope or defect. A reversed spouse label uses the original evidence. مولى cannot acquire an automatic inverse. Do not create person ties solely from narrator co-occurrence.
- [ ] Add fixtures for an incidental person, one with no attestation, a disputed marriage, two witnesses of one relation, and a mistaken father inferred from a nisba. Report counts with example IDs per reason. Show any app-facing name or citation changes separately before migration.
- [ ] Run `npm test -- src/lib/knowledge/domains/people.test.ts`, `npm run model:coverage` and the existing People rebuild. Existing app assets remain unchanged.

**Exit** • Save a deterministic fixture manifest and expected paths for all writers. Rollback removes adapter registration only.

**Readback requirements** • Every writer must return both the heading on page 500 and the marriage wording on page 501. Check report origin m_ku_ishaq_by, frame sp_ku_ishaq_frame, TRANSMITTED voice and DEFERRED chain state. Do not invent a completed isnad. The excerpt is «تُوُفِّيَ عَنْهَا عُمَرُ، فَتَزَوَّجَهَا عَوْنُ بنُ جَعْفَرِ بنِ أَبِي طَالِبٍ».
