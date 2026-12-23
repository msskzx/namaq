---
name: collaboration
description: Coordinate GitHub issues and pull requests when starting, updating or finishing work in a shared repository. Use for issue ownership, preventing overlapping edits and dependent branches.
---

# Contributor workflow

Every active issue has exactly one owner, the sole GitHub assignee. That contributor owns the linked PR through implementation, testing, review fixes and closure. An independent reviewer merges.

## Start with an issue

Before branching or editing, claim one GitHub issue for the task. Keep each PR to that one task. For app-wide or architectural changes, agree on the steps first. Give each step its own issue and PR.

1. Search open and closed issues by symptom, affected area and related terms. Check linked PRs, open PRs and active branches for work already underway.
2. Reuse an open issue covering the same outcome. If someone else owns the work, coordinate before proceeding. For a closed match, verify whether the fix still works. If the problem returned, link the original issue in a new regression report.
3. If no issue covers the work, create one. Link related issues and explain what differs.
4. Claim only an unassigned issue. Refresh it after claiming and before branching. Proceed only if you are the sole assignee. List the likely files on the issue.

If two contributors claim the same issue, the first assignment in the GitHub timeline takes precedence. The later claimant removes their own assignment. Both wait until the issue shows one owner. If the order is unclear, agree on one owner in an issue comment before continuing.

If you stop work, leave a progress note and release the issue or transfer it to one agreed successor.

### Issue format

| Field | Convention |
| --- | --- |
| Title | Use `type(scope): action and outcome`. Choose a type such as `fix`, `feat`, `docs`, `refactor`, `test` or `chore`. Start the summary with a verb. |
| Labels | Apply the closest existing type label, such as `bug`, `enhancement` or `documentation`. Add an area label if available. |
| Body | Describe the problem, intended outcome and how to verify it. For bugs, include steps to reproduce. |

For example, use `fix(search): preserve filters when clearing a query`.

## Trunk-based development

Keep the target branch working. Use short-lived branches and submit finished work for review each day. Keep unfinished steps unused or switched off until the final step. When replacing an implementation, both versions may coexist until the final step switches consumers and removes the old version.

## Choose the base

- **Independent work** starts from the latest target branch.
- **Dependent work** needs code from an open PR. Mark your issue as **Blocked by** the base issue. Branch from the base PR's branch and target it with your draft PR. Link the base PR in the description.

Use a separate branch and worktree for each active task. Open one PR per issue. With the first commit, open a draft PR using the issue title format. Include `Closes #<issue-number>` for your own issue.

**Only one active branch may edit a file at a time.** Check the files changed by open PRs and active branches before editing and whenever scope changes. If another branch is changing a file, wait until its PR merges or it drops the file from its changes. Refresh your base before editing it. This applies even to different lines and stacked PRs. You may continue work on other files.

Announce scope changes that affect others in a new issue comment. Get permission before changing another contributor's branch.

## Finish the work

Notify contributors with dependent PRs before rewriting branch history or changing a shared interface. Keep your branch current as its base changes. Review can start in parallel. Merge the base PR first, then verify that your PR targets the intended branch and contains only your changes. Retarget and rebase if needed.

Complete the required checks and checklist before marking the PR ready. Address review findings and verify the final revision. Once checks and required approvals are complete, the last approving reviewer merges. Verify the merge and close the issue if it remains open.

## Workflow

```mermaid
flowchart TD
    S[Search issues, PRs and branches] --> T{Already covered?}
    T -- Yes --> U{Someone else owns it?}
    U -- Yes --> V[Coordinate with the owner]
    U -- No --> A[Claim the issue]
    T -- No --> W[Create and label an issue]
    W --> A
    A --> X{Sole assignee after refresh?}
    X -- No --> Y[Resolve competing claims]
    Y --> Z{Are you the sole owner?}
    Z -- No --> P[Leave the task to its owner]
    Z -- Yes --> B
    X -- Yes --> B{Needs unmerged code?}
    B -- No --> C[Branch from the target branch]
    B -- Yes --> D[Link the base issue and branch from its PR]
    C --> L{Another branch editing this file?}
    D --> L
    L -- Yes --> M[Wait for merge or release, then refresh the base]
    M --> L
    L -- No --> E[Commit and open a linked draft PR]
    E --> F[Finish checks and request review]
    F --> G{Base PR still open?}
    G -- Yes --> H[Wait for the base PR to merge]
    H --> I[Verify the target, diff and checks]
    G -- No --> I
    I --> J[Last approving reviewer merges]
    J --> K[Owner verifies and closes the issue]
```
