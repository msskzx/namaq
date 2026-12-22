# 4. Test answer quality on equal terms

Deferred until after the enhancement PR. This plan awaits separate review before measuring answer quality or independent discovery. [Return to the review order](README.md).

## Decision to verify

Keep three questions separate. Did the cleanup preserve the graph reader's answers? How well do the graph and app answer the same question? What does a fresh reading discover without access to earlier selections? The first question already has a recorded result in [evolution.md](../evolution.md).

## Work

1. Inventory the query kinds in [readerComparison.ts](../../../../scripts/graph/evaluation/readerComparison.ts) and [readerCases.json](../../../../scripts/graph/evaluation/readerCases.json). Specify the required identifiers and expected evidence for each kind. Reject malformed questions. Make each reader either handle the kind explicitly or return an unsupported result.
2. Remove the fixed unresolved-identity response on both sides. A reader must find competing candidates or an explicit hold to claim ambiguity. Separate insufficient data, unsupported queries, contradictory answers and an actual negative finding. Prevent a speaker or role question from falling through to attendance.
3. Pin the baseline assets to a verified commit and the candidate to its build ID. Record the case file, extraction rules and source revisions. Keep prior frozen runs intact. Compare the old ten cases as regressions first. Document any expected change, such as a former fixed answer.
4. For answer quality, select unseen questions and agree on the rubric before looking at either output. Include direct answers, contrary accounts, ambiguous names and unsupported claims. Use [blindReview.mjs](../../../../scripts/graph/evaluation/blindReview.mjs) to randomize sides. Render both with equivalent fields for wording, attribution, uncertainty and citation. Keep the assignment key separate until judgments are recorded. Report unsupported cases and ties explicitly.
5. For a separate discovery pilot, choose unseen complete entries and pin the glossary first. Give the reader the original text and glossary without main's expected links, saved selections or prior answers. Follow the [extraction method](../extraction-plan.md), including entries without cues. Compare against an independent passage review after reading. Keep proposed discoveries out of the saved research inputs until reviewed.

## Verification

- Run `npm test -- --no-cache scripts/graph/evaluation/readerComparison.test.ts scripts/graph/evaluation/compareMain.test.ts`. Test both readers with supported and unsupported cases. Remove the identifying evidence and check that the answer changes. A report containing speech must never turn into attendance by fallback.
- Reproduce the answer files from the pinned inputs. Check the blind presentation against the underlying citations before scoring. Record per-case judgments for correctness, completeness, attribution and appropriate uncertainty. Report the sample size and selection method.
- For discovery, report entries read, selections supported, missed passages, unsupported additions and unresolved cases. Exclude reused readings from fresh discovery totals. A scheduled job or a cue hit does not count as an entry read.

**Review handoff.** Present the query support table, answer differences and blind judgments separately from discovery results. If no unseen entries or independent reviews are available, mark that measurement pending. No change to the app reader follows from this plan.
