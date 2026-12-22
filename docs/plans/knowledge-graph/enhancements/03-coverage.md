# 3. Separate structural coverage from evidence review

Approved and implemented for the PR into `main`. See [plan 2](02-sources.md) for source-specific support. [Return to the review order](README.md).

## Scope

Count a matching relationship once, including when its evidence is proposed, disputed or unreviewed. Display the recorded status and any disagreement alongside the match, following [ADR 0008](../../../adr/0008-separate-review-from-visibility.md). Leave approval, review eligibility and publication rules unchanged.

## What the control shows

Of 2,548 main relationships, 2,539 have a matching graph key. Five have recorded corrections and four have a documented change of role. Among the 2,539 matches, 1,225 rely only on proposed assertions, 38 only on disputed assertions, three on both and 1,273 on separate witnesses. Five matched rows flag conflicting accounts. These five overlap the support groups.

## Work

1. Keep the logical key and direction rules in [coverage.ts](../../../../scripts/graph/evaluation/coverage.ts). Assign one structural outcome per baseline key. Show exact links, role-based equivalents, corrections, changed roles and missing links separately. Keep additional records outside the baseline denominator. Do not count a replacement a second time as an addition.
2. Display existing assertion statuses and recorded decisions. If the export has no review information, show “Status unavailable”. Do not infer approval from a role, identity match or witness. Preserve mixed evidence and keep disagreement separate from review progress.
3. Show conflicts even when both edges exist. Group the opposing accounts for inspection without erasing either predicate. Keep the existing entity and title distinctions. Show counts of baseline IDs separately from canonical people. Use the same rules for graph-only records.
4. Generate summary counts, filters and row details from the same result. Update the method text in [coverage.html](../../../../scripts/graph/evaluation/coverage.html). A filter for disputed evidence must include mixed rows. A missing row must be distinguishable from an absent edge with a documented correction. Label gains between builds as enrichment unless the source of the gain is established.
5. Keep the frozen sample separate. Show its actual revision when known. Label the earlier table in [coverage-comparison.md](../coverage-comparison.md) as historical and link to the current commands. Update the proposal-counting claim in [evolution.md](../evolution.md) after verification.

## Verification

- Extend [coverage.test.ts](../../../../scripts/graph/evaluation/coverage.test.ts) with proposed-only, disputed-only, mixed, reviewed and witness-only cases. Changing only the recorded status must leave structural totals unchanged. Include opposing attendance predicates and a corrected participant. Reorder references and add a second citation. Neither change may increase the number of logical links.
- Run `npm test -- --no-cache scripts/graph/evaluation` and repeat the [pinned evaluation](README.md#replay-check). Compare logical keys in both directions, including losses. Explain every change. Keep the control totals as observations rather than test constants.
- Reconcile each scope and glossary domain independently. Structural groups must sum to the denominator. Overlapping evidence flags must never be added together. Check that each summary opens the exact rows counted. Inspect a disputed Badr account, a changed role, a proposed title and an additional link.

## Replay results

The [comparison](README.md#review-results) kept all 2,539 matches. The proposed filter returns 1,228 relationships. The disputed filter returns 41. Three links appear in both. Five matching links across three people have conflicting attendance accounts. The graph keeps both `PARTICIPATED_IN` and `ABSENT_FROM` for Abu Masud al-Badri at Badr.

| Outcome | Example |
| --- | --- |
| Exact match | The story of a treasure of Paradise links to Bukhari 4205. |
| Role match | Abu Musa al-Ashari’s role in that story matches the event membership on main. |
| Correction | Jabir narrates the account of al-Isra and al-Miraj. The graph records no separate event role for him. |
| Changed role | At Nakhlah the graph records the Prophet’s involvement separately from participation. |
| Missing in scope | The Sahih comparison lacks Ibn Masud’s role on the night of the jinn. The full graph cites Siyar. |
| Additional link | Al-Harith ibn Hisham’s involvement in `not-yours-is-the-matter` falls outside the baseline. |

Ibn Umm Maktum’s title «السابقون» counts as a match with proposed evidence. The person–title pair counts once even when several references support it. The dashboard checks covered all source views, the earlier build, the frozen sample and all glossary domains.
