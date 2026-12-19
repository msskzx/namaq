# Family relationships in Zād al-Maʿād

Two independent readers examined the main text of Ibn al-Qayyim's Zād al-Maʿād, Risalah edition 1417 AH, volume 1, printed pages [109](../../../data/history/sources/zad-al-maad-risalah/v1/109.md) and [110](../../../data/history/sources/zad-al-maad-risalah/v1/110.md). Both used the existing glossary for marriage, parentage and siblings. They read before seeing the graph. The two pages include both explicit statements and competing accounts. This sample cannot establish extraction rates for the book.

## What the passage adds

The pilot produced **12 proposed citations for existing relationships** across three source lines. It created no new global identities or distinct relationships. The proposal package contains a separate view of those 12 relationships, with one supporting assertion each. Adding its row count to the full graph would double-count facts.

| Printed page and line | Statement | Proposed citations |
| --- | --- | ---: |
| 109, line 1 | صفية بنت حيي بن أخطب | 1 parentage |
| 109, line 7 | ميمونة بنت الحارث الهلالية | 1 parentage |
| 110, line 9 | The nine wives named at the Prophet's death, including زينب بنت جحش | 9 marriages and 1 parentage |

Line numbers include blank lines. The two page 109 passages already support marriages in the authored unit. They add evidence for different predicates. The nine wives share one list on page 110. This list supports marriage only. It does not identify who received a share in the division mentioned in that sentence. For the three fathers, the comparison preserves separate identity evidence from the Siyar headings in volume 5, pages 231, 238 and 211. The script checks for overlapping statement spans on the same relationship across the [recovered graph](recovery.md).

## What stayed out

- Both readers proposed حيي بن أخطب, هارون بن عمران and أخي موسى as two parentage links and a sibling link. The endpoints lack a full set of established IDs in the control. The available أخطب الأنصاري cannot be substituted on name alone. The phrase من ولد هارون does not establish direct parentage.
- Page 110 lines 3 and 5 preserve opposing accounts about ريحانة. The author questions the marriage report. Neither account becomes a settled edge.
- Page 110 line 7 contains ولم يتزوجها followed by وكذلك الكلبية. The Siyar, volume 5 page 257, records تَزَوَّجَ رَسُوْلُ اللهِ ... الكِلاَبِيَّةَ in the proposed assertion a_kl_married. Compare the named subjects and attributions before reconciling these passages. الجونية also needs identification. The script leaves prior claims unchanged.

## Replay

The two inventories contain 35 and 32 observations, including negatives, holds and repeated evidence. The alignment is a curated research experiment. It replays the readings, checks source lines, uses the extraction planner, builds proposed model assertions in memory and validates both endpoints. The selection uses the three lines above. It does not claim to exhaust other possible citations.

After graph:recover, run the following from the repository root.

~~~sh
node --import tsx scripts/extraction/experiments/zad/run.ts
npm test -- scripts/extraction
~~~

The directory .cache/graph/research/zad-family holds comparison.json and a current pointer to the JSON, SQLite and Neo4j package. Each comparison record links the new assertion to the control's existing edges. Follow the evidence references for the exact quote, page, offsets, identity basis and attribution. The work remains research-only and does not complete any whole-unit reading.

The [previous Siyar experiment](recovery.md) can also be replayed with `python3 scripts/extraction/experiments/siyar114/compare.py` after graph:recover. Its output is .cache/graph/research/recovered/siyar114.json.
