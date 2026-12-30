---
name: namaq-extract
description: Extract historical claims from Namaq source units with two independent readers and a third verifier in Codex or Claude Code. Use when recording or rechecking readings for the graph.
---

# Review a source unit or an excerpt

Work from the repository root. Follow the historical evidence section of AGENTS.md and [the extraction checklist](../../docs/extraction-checklist.md). Run the skill for the requested scope only. The skill coordinates agents. Graph builds replay saved data offline.

## Review research excerpts

Use `npm run --silent graph:extract -- --excerpts --plan` for the source locations. Give the two readers only the listed passages, the returned glossary guide and the questions to check. Read the Siyar pages with `graph:extract -- --event-pages` and the listed Itqan entries with `headedEntries` from `shared/readerBooks.ts`. Read all intervening pages between a heading and its claim. An excerpt review covers the selected wording only. It cannot establish absence or whole-entry coverage.

Follow the independent reading and reconciliation steps below. Give the third agent the original sources, both reports and the final claims from `npm run --silent graph:extract -- --excerpts`. For each claim check the actors and their roles, the direction of the relation, the complete quantity including uncertainty, the relevance of the surrounding passage, who spoke and who transmitted it, and any objections. Distinguish an event date from a duration and a sequence from an explicit cause or result. Check each claim in a passage even when several share one reference.

Save a temporary JSON file containing the returned `base` and a `records` array. Each record has the exact job `id`, its `revision` and `review` with the two actual reader run IDs in `readers` and the third run ID in `verifier`. If unresolved, add `review.issue` with the cited span anchor in `page`, an exact `quote` and the `question`. Leave unchanged records intact. If inputs change, obtain fresh independent runs before using the new revision. Keep only the final verification record and original evidence.

Run `npm run graph:extract -- --excerpts --ledger=FILE --save`. Check the open questions with `--excerpts --plan`. Research excerpts stay outside phone publication regardless of the verification result. Excerpt reviews do not change scholarly review status.

## Prepare a unit

Run `npm run --silent graph:extract -- --unit=UNIT --predicate=PREDICATE`. Use the pending job, guide and listed pages. Check the unit bounds, edition and context. A `cited-pages` job may include pages scanned while looking for the end of the passage. Its page list can be incomplete. Keep it pending and establish the unit boundaries from the source before recording a finding or an absence. Use the guide's `unit.source` and `unit.target` to check which endpoints a unit can record. The glossary covers the whole graph. If either endpoint of a relation is unsupported, keep the quote outside the unit and flag it for review. For a shared predicate, use the guide's `owners` entry for the subject. Use its allowed roles and values. If the property has no entry for that subject in `owners`, keep the quote outside the unit and flag it for review. A complete matching job can be reused. For an explicitly requested fresh pass, supply an empty temporary ledger containing `{"runs":[],"intervals":[]}` with `--ledger=FILE`.

## Read independently

Launch two separate agents with fresh contexts using the client's subagent tool. Give both the same guide, passage, bounds and original page paths. Keep each reader blind to the other reading and existing assertions. Ask for read-only results in separate messages. Never invent a run ID or simulate an unavailable agent. If three distinct runs are unavailable, leave the job pending.

Each reader must read all listed pages, distinguish the author's words from editorial notes, and return the exact quote and location for every finding. Include identity, direction, speaker, transmitter, uncertainty and any objection. Report an explicit absence after a full pass. Flag missing pages or a meaning the glossary cannot express.

## Verify and reconcile

After both readers finish, launch a third fresh agent. Give it both responses, the original pages and guide. Have it reread every page to catch omissions even where the readers agree. Ask it to check every proposed claim and each absence. Resolve mistakes against the printed passage. Retain conflicting reports separately with their speakers, evidence and objections. Where the words remain ambiguous, send the quote, location and question to the human and keep the job pending.

For unit jobs, record final supported readings in the work's unit. Run the same scoped command with `--unit` to see `assertions`. Give the verifier the final readings and supporting spans. After confirmation, set each verified assertion's `verification` to `CHECKED` and copy that assertion's `revision` to `checkedRevision`. Each assertion has its own revision. Follow the scholarly review rules separately. Reissue the scoped command after authoring so the work ID includes the final revision of this predicate. If the source pages or guide changed during review, restart with fresh agents.

## Save one record per unit and predicate

Build a temporary JSON ledger outside the repository. Keep only final records in the saved ledger. Discard the two drafts after reconciliation.

- Copy the pending job into `runs`, removing `reason`. Keep `base` from the initial request, including a null value. If the saved review changed while you worked, compare the new review before retrying. Its `id` binds the unit, source pages, dependencies, guide and extractor.
- Add `review` with `readers` containing the two actual run IDs and `verifier` containing the third. Use fresh runs for a changed revision.
- For `outcome: "found"`, set `complete` to true. Include every active assertion for this reading in `evidence`. Each key is the string produced by `JSON.stringify(["assertion", unitId, assertionId])`. For a verified `"absent"`, use an empty evidence array.
- For either completed outcome, add an entry to `intervals` for each fully read segment. Copy `key`, `from` and `to` from `segments`, and `hash` from the matching page. Set `work` to the job ID. A page may contain several segments. Keep questions and evidence within the unit’s segments. Include pages cited by counterevidence and withheld statements. Record the segment outcome as `"found"` or `"absent"`.
- For an unresolved reading, use `outcome: "ambiguous"`, `complete: false`, and no intervals. List only independently verified assertion IDs in `evidence`. Leave it empty when no reading is confirmed. The question keeps the job open even if some readings are verified. Add `review.issue` with `page` set to the page key, an exact `quote` and a `question`. Ask the human before resolving it. An incomplete scan must stay pending.

Run `npm run graph:extract -- --unit=UNIT --predicate=PREDICATE --ledger=FILE --save`. If another save is in progress, wait for it to finish and retry. Check the scope again with `--plan`. Completed work should be reusable and unresolved work should remain pending. Run `npm run graph:validate -- --only=model` and the evidence checks in the checklist. Never commit temporary files, raw agent transcripts or draft extractions.
