# 2. Correct source attribution in the dashboard

Approved and implemented for the PR into `main`. This stage uses the existing export. [Return to the review order](README.md).

## Scope

Show which work supplied each displayed claim or explanation. Keep the shared identities and combined references that [main uses](../../../../src/lib/catalog/appLinks.ts). A book can support a relationship without establishing the person's complete identity on its own. Leave extraction, identity resolution and graph validation unchanged.

## Reproduced problems

The Siyar row for `person:anas-ibn-an-nadr` explains the name using Bukhari 2805. The Sahih row for `ayah:24:11` cites `siyar-v5-19-aisha#a_a_ifk`. Both occurred in a fresh evaluation.

## Work

1. In [sourceCoverage.ts](../../../../scripts/graph/evaluation/sourceCoverage.ts), collect each main record's references by source and logical key. Keep all eligible references when several links point to the same entity. Avoid taking the source of the last link visited.
2. In [coverage.ts](../../../../scripts/graph/evaluation/coverage.ts) and [coverage.html](../../../../scripts/graph/evaluation/coverage.html), use the selected source's citations and reasons. Label any outside explanation with its own source. A shared display name may identify a row without implying that the selected book supplied the name. Check both columns and titles.
3. If main cites Siyar and the graph cites only Sahih for the same link, show “Supported elsewhere” in the Siyar comparison and point to the Sahih reference. Keep one global match. Report the additional source without counting a new relationship. Apply the same rule in reverse and to [titles](../../../../scripts/graph/evaluation/titleCoverage.ts).
4. For Muslim 868, distinguish the report from the commentary identifying the speaker. Show each turn's recorded page in al-Kawkab al-Wahhaj 10/343–345, following [R0070](../../../records/R0070-a-bare-qala-is-read-from-the-sharh.md). Keep one logical link for repeated turns by the same speaker in that report.

## Verification

- Extend [sourceCoverage.test.ts](../../../../scripts/graph/evaluation/sourceCoverage.test.ts) and [coverage.test.ts](../../../../scripts/graph/evaluation/coverage.test.ts) with small fixtures for a shared endpoint, a supplementary witness and contrary accounts. Change or remove an unrelated citation and compare the other source's complete rendered row.
- Run `npm test -- --no-cache scripts/graph/evaluation/sourceCoverage.test.ts scripts/graph/evaluation/coverage.test.ts`. Repeat the [pinned evaluation](README.md#replay-check).
- Inspect the two reproduced rows, the speaker example and both directions of “Supported elsewhere”. Check that a shared name remains visible without borrowing another book's explanation.
- Compare source overlaps and global keys before and after. Explain any changed attribution. The graph and app outputs must stay unchanged. A missing dashboard excerpt alone does not invalidate a link.

## Replay results

| Row | Previous report | Updated report |
| --- | --- | --- |
| Siyar · `person:anas-ibn-an-nadr` | Named directly in Bukhari 2805 | The row cites Siyar. It makes no claim that the passage names him directly. |
| Sahih · `ayah:24:11` | `siyar-v5-19-aisha#a_a_ifk` | Bukhari 4146 and 4141 |
| Muslim 868 · Dimad al-Azdi | The commentary pages appeared only under Record details. | Expanding the speaker link shows each turn with its page in al-Kawkab al-Wahhaj 10/343–345. |

In the Siyar view, the Prophet’s role in al-Isra and al-Miraj points to Bukhari 3887 as support elsewhere. In the Sahih view, Ibn Masud’s role on the night of the jinn points to Siyar 1/160. For Aisha and ayah 24:11, the Sahih tab keeps Bukhari 4141 on the main side. The graph cites Siyar 5/159 for the relationship.

[Source counts and overlaps](README.md#review-results) stayed the same. All previous baseline and additional keys still occur in the same tabs.
