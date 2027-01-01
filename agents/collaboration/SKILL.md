---
name: collaboration
description: Coordinate GitHub issues and pull requests when starting, updating or finishing work in a shared repository. Use for issue ownership, preventing overlapping edits and dependent branches.
---

# Contributor workflow

**One task, one issue, one owner, one PR.**

The issue assignee is responsible for implementation, testing, review fixes and completion. An independent reviewer merges.

## 1. Start with an issue

- Search open and closed issues, open PRs and active branches before starting.
- Reuse an existing issue when it covers the same task. Otherwise, create a new one.
- Claim only unassigned issues. Refresh after claiming to confirm sole ownership.
- If two contributors claim simultaneously, the first assignment recorded in GitHub takes precedence.
- Announce scope changes affecting others in a new issue comment.
- If you stop working on a task, document progress and release or transfer ownership.

## 2. Issue format

| Field | Convention |
| --- | --- |
| Title | `type(scope): action and outcome` |
| Types | `feat`, `fix`, `refactor`, `docs`, `test`, `chore` |
| Labels | Apply existing type and area labels where available. |
| Milestone | Follow the [milestone rules](../../AGENTS.md#github-milestones) when creating or claiming an issue. |
| Description | State the problem, intended outcome, affected files and verification criteria. |
| Dependencies | Use GitHub's **Blocked by** relationship. |

For example, use `fix(search): preserve filters when clearing a query`.

Use the same naming convention for issues, PRs and commits.

## 3. Branches and dependencies

- Use a dedicated branch and worktree for each task.
- **Independent work** starts from the latest target branch. Independent branches must not modify the same files.
- **Dependent work** starts from the parent PR's branch and may extend its changes. Link the issues and target the parent branch with the dependent PR.
- Never modify another contributor's branch without permission.
- Keep dependent branches synchronized with their parent.

## 4. Trunk-based development

- Keep the default branch stable and working.
- Prefer small, focused PRs and short-lived branches.
- Split large changes into agreed, independently reviewable steps.
- Merge completed work as soon as it passes review and verification.
- Keep incomplete functionality isolated when necessary.
- Remove obsolete implementations once their replacements are verified.

## 5. Review and completion

- Open a linked draft PR with the first meaningful commit. Include `Closes #<issue-number>`.
- Complete the required checks and checklist before marking the PR ready for review.
- Add few tests, each about something important. The reviewer asks for the removal of a test that only checks a word, button or heading is there. The rule and the guards it does not cover are in `AGENTS.md`, Testing.
- Merge dependent PRs in order, starting with the parent.
- After the parent merges, verify the dependent PR's base and changes. Rebase and retarget when necessary.
- The last independent approving reviewer merges once all required checks and approvals pass.
- Verify the merge and close the issue.

## 6. Workflow

```mermaid
flowchart TD
    A[Receive task] --> B[Check issues, PRs and active branches]
    B --> C{Existing issue?}
    C -- Yes --> D{Already owned?}
    D -- Yes --> E[Leave to existing owner]
    D -- No --> F[Claim issue]
    C -- No --> G[Create and label issue]
    G --> F
    F --> H[Confirm sole ownership]
    H --> I{Depends on active PR?}
    I -- No --> J[Branch from target branch]
    I -- Yes --> K[Link dependency and branch from parent]
    J --> L[Open linked draft PR]
    K --> L
    L --> M[Implement and verify]
    M --> N[Independent review]
    N --> O[Merge in dependency order]
    O --> P[Verify merge and close issue]
```
