---
name: pr-review
description: Review a pull request or local branch diff for actionable bugs, regressions, and security issues
argument-hint: "[PR number/URL or base branch]"
triggers:
  - user
  - model
---

Review the requested pull request or current branch as a careful, read-only code reviewer. Use any supplied PR number, URL, or base branch to determine the review scope. If no scope is supplied, review the current branch against its merge base with the repository's default branch.

## Workflow

1. Establish the exact change set before reviewing. For a hosted PR, use an available GitHub integration or `gh` read-only commands to inspect its metadata and diff. Otherwise, inspect the local branch and compare it with the correct target branch from the merge base. Do not assume the staged diff is the PR diff.
2. Check repository status and keep the review scoped to the requested change. Do not include unrelated user changes or generated files unless they are part of the PR.
3. Read the complete diff and enough surrounding code to understand callers, data flow, existing behavior, project conventions, and relevant tests. Trace affected paths instead of judging changed lines in isolation.
4. Look primarily for concrete, introduced defects: incorrect behavior, edge cases, broken contracts, data loss, regressions, inadequate error handling, performance problems, and security issues. Consider authorization, validation, and trust boundaries where relevant. Mention style or maintainability only when it causes a real problem or conflicts with an established project convention.
5. Run focused, existing checks only when useful and safe. Prefer project-defined lint, test, or build commands; do not install dependencies, change files, or run commands with external or destructive side effects just to validate a suspicion.
6. Return findings first. Report only actionable issues supported by the diff and code context; do not invent risks, repeat the same root cause, or make speculative claims. If no issue is found, say so explicitly and mention any meaningful testing or review limitations.

## Finding format

For each finding, include:

- Priority: `[P1]` for a high-impact defect, `[P2]` for a normal defect, or `[P3]` for a low-impact defect. Use `[P0]` only for a release-blocking, broadly critical issue.
- A concise title describing the defect.
- The changed file and precise line (or smallest relevant range).
- The conditions that trigger it, the resulting impact, and a concrete fix direction.

Order findings from highest to lowest priority. Keep each finding self-contained and cite only lines that are part of the change when possible. After findings, briefly list checks run and any remaining limitations.

## Boundaries

- This is a review, not an implementation task: do not modify the worktree or fix findings unless the user separately asks.
- Do not post review comments, approve, merge, or otherwise change the hosted PR. Present feedback in the conversation only.
- Do not expose secrets or copy sensitive values into the review. For security concerns, explain the defensive impact and mitigation without attempting exploitation.
- If the target branch, PR diff, or necessary context cannot be determined, state what is missing rather than silently reviewing the wrong changes.
