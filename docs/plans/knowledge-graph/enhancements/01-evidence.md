# 1. Check what the source supports before export

Deferred until after the enhancement PR. The current build already runs [the model checks](../../../../src/lib/knowledge/snapshot.ts#L15) used on `main`. This proposal adds checks at export and awaits separate review. [Return to the review order](README.md).

## Decision to verify

Keep the existing evidence model. Reject nonempty qualifiers until a supported predicate has a rule for them. Check quotations against their source before writing a research package. Preserve the distinction between a page we can open and a reviewed excerpt whose complete edition is unavailable.

## Why this comes first

At `919f6549`, two in-memory changes to the people fixture pass `verify(graph, graph)`. One adds an invented qualifier backed by the edge's existing reference. The other changes a citation's raw words and recalculates the evidence revision. Neither test changes source data. The full build has no populated qualifiers, so rejecting them should preserve existing output.

The existing readers already resolve source spans. The gap concerns the final input to the writers. See [R0005](../../../records/R0005-checks-that-dont-rederive-pass-the-wrong-inputs.md).

## Work

1. In [parity.test.ts](../../../../scripts/graph/parity.test.ts), reproduce both failures using separate clones of the fixture. Test the package entry point with a writer that records calls. A rejected input must leave both the writer and the current build pointer untouched.
2. In [package.ts](../../../../scripts/graph/assembly/package.ts), reject unsupported qualifiers before dispatching to projection-specific checks. Include the edge and qualifier IDs in the error. Retain the optional qualifier field in the export format.
3. Reuse [citation and resolveEvidence](../../../../src/lib/knowledge/evidence.ts) and the augmented units from [researchReading](../../../../scripts/graph/extraction/historyRecovery.ts). Resolve each distinct cited span against its authored selector and original page. Compare the edition, layer, location, source hash and exact words with the exported citation and its statement quotes. Include references into other units. Avoid a second parser or a page read per edge.
4. Keep specialized story, place and utterance checks. A reviewed excerpt can establish the saved wording only. Keep its edition and review hash visible. Never claim that the whole edition was checked. Keep disputed assertions with their attributions.
5. Run the source check once per build before the first writer. Compare each reopened format to that checked snapshot. When reopening independently, distinguish package integrity from rechecking the source. Document which check each command performs.

## Verification

- Run `npm test -- --no-cache scripts/graph/parity.test.ts scripts/graph/isolation.test.ts src/lib/knowledge/evidence.test.ts scripts/graph/extraction/historyRecovery.test.ts`.
- Reject a changed quotation even when both copies and the revision agree with each other. Reject a changed selector and a qualifier that points to genuine but unrelated evidence. Keep a valid cross-unit citation and competing accounts.
- Repeat the [isolated build](README.md#replay-check). Compare the canonical graph and each format with the control. If a real reading fails, report its ID, passage and failure separately. Do not edit the reading or regenerate its approval as part of this change.

**Review handoff.** Show the failing inputs, the rejection messages, writer call count, build comparison and any readings needing a decision. Stop before the next stage.
