---
name: implement-issue
description: >-
  Implement a GitHub issue on this repository with an execution checklist in
  the issue body, item-by-item proof, the least code that fully does the job
  (ponytail), commits through commit, then a PR via create-pr. Use when
  the user runs /implement-issue or asks to implement a GitHub issue.
---

# implement-issue

Turn a GitHub issue into a PR with a living **Execution checklist** in the issue body (not in comments).

**Assignee:** assign the GitHub login of the person who invoked the command (`gh api user --jq .login`), on the issue and on the PR via `create-pr`. Do not hardcode a login.

## Companion skills

| When                          | Skill                                      |
| ----------------------------- | ------------------------------------------ |
| Before each `(CODE)` item     | `dev` and `ponytail:ponytail` (level full) |
| Every commit                  | `commit`                                   |
| Commits / push / branch rules | `.claude/rules/git-workflow.md` (rule)     |
| Open the PR                   | `create-pr`                                |
| File a follow-up issue        | `create-issue`                             |
| A bug with a failing test     | `bugfix`                                   |
| Browser smoke of a UI change  | `qa`, `browser`                            |
| A product write-up            | `po`                                       |
| Before the PR                 | `/quality-check` (always; not a commit gate) |

## Core rules

1. **Start from latest `main`.** First action: check for a dirty working tree. If dirty, ask the user how to proceed. When clean (or after they decide), `git checkout main && git pull --ff-only` before implementing.
2. **No issue comments for execution status.** Do not post checklist comments. The issue body is the tracker.
3. **Create `## Execution checklist` in the issue body before coding.** Append it. Preserve the original problem statement.
4. **Update the checklist in place** as work progresses (`gh issue edit … --body-file`).
5. **Work item by item.** Mark the current line `(IN PROGRESS)`, implement, prove, then `(DONE)` with proof (or `(BLOCKED)` with a reason).
6. **Assign the caller** at the start: the GitHub login from `gh api user --jq .login`. Open the PR with `create-pr` when ready.
7. **Agent owns the PR Agent test plan.** Run every agent test-plan command and mark those boxes `- [x]`. **Test plan** items stay unchecked until someone runs them, a person or an agent. Never ask the reviewer to run or check agent commands.
8. **Commit through the `commit` skill, always.** Running this skill is the request to commit: commit each finished `(CODE)` item, never with a raw `git commit`. The `commit` skill's rules apply (explicit `git add <file>`, small commits, no AI mentions), with the issue-linked format from `.claude/rules/git-workflow.md` on top: subject `#<number> <issue title>` from GitHub (`gh issue view <number> --json title -q .title`), then `- ` bullets for what that commit changed and why. Do not require quality checks before the commit.
9. **Follow the Scripture rules** from the PRD in `docs/prd/`. Every verse on screen is word for word from the Bíblia Livre Para Todos (BLT), as the author supplies it (NAA only where the PRD says so, marked "(NAA)"). Never fetch or write a verse yourself: ask the author for any verse the work needs, and no puzzle depends on a claim outside its passage. Everything the player reads is Brazilian Portuguese. Identifiers stay in English. If the issue body lacks **Scripture** and the issue quotes new verses, add that section when writing the checklist.
10. **Least code, same quality.** Write every `(CODE)` item under `ponytail:ponytail` (level full): the smallest change that fully meets the acceptance criteria, reusing what the codebase already has. Ponytail never cuts tests, validation at trust boundaries, error handling, security or accessibility.
11. **Always finish with `create-pr`.** When the checklist is done, open the PR with `create-pr` without waiting to be asked.

## Checklist format

Append if missing (derive items from the acceptance criteria; keep lines concrete, with proof):

```markdown
## Execution checklist

- [ ] (TODO) (SYNC) Checkout `main`, pull latest; if dirty tree, ask user how to proceed.
- [ ] (TODO) (PLAN) Confirm scope and acceptance criteria from the issue body. Start from **Where to change**; read beyond it only where it falls short. Read the PRD in `docs/prd/` it points to.
- [ ] (TODO) (ASSIGN) Assign the issue to the caller (`gh api user --jq .login`).
- [ ] (TODO) (CODE) Implement <specific behavior> under `dev` + `ponytail:ponytail`, commit with `commit`. Proof: <focused test or check>, commit SHA.
- [ ] (TODO) (BIBLE) Check every new verse against the BLT text the author supplied (or the author's NAA), or `(SKIP)` with Reason: no new verse.
- [ ] (TODO) (TEST) Add or update tests for <behavior>, or `(SKIP)` with Reason: no application behavior.
- [ ] (TODO) (DOCS) Update `docs/how-to-play.md` when play changes, and `docs/prd/` when the change records a product decision.
- [ ] (TODO) (VERIFY) `node game.test.js` when a `.js` file changed. Otherwise read the diff against the acceptance criteria.
- [ ] (TODO) (CHECK) Run `/quality-check` (`.claude/commands/quality-check.md`) on the change. Proof: the full report. Fix blocking findings before the PR.
- [ ] (TODO) (PR) Open PR with `create-pr` (agent checks the Agent test plan; the Test plan stays open for whoever runs it) and link it here.
```

Status rules:

| State             | Line form                            |
| ----------------- | ------------------------------------ |
| Not started       | `- [ ] (TODO) ...`                   |
| Active            | `- [ ] (IN PROGRESS) ...`            |
| Done              | `- [x] (DONE) ... Proof: ...`        |
| Blocked           | `- [ ] (BLOCKED) ... Reason: ...`    |
| Split / follow-up | `- [x] (SPLIT) ... Follow-up: <url>` |
| Skipped           | `- [x] (SKIP) ... Reason: ...`       |

Put proof on the checklist line (paths, commands, test counts). Do not dump status into issue comments.

## Workflow

### 0. Sync to latest `main` (first action)

Before loading the issue or writing code:

1. Inspect the working tree: `git status`.
2. **If there are uncommitted changes** (staged, unstaged, or relevant untracked files): stop. Summarize what is dirty and ask the user how to proceed. Do not stash, discard, commit, or overwrite without their explicit choice.
3. When the tree is clean (or the user has resolved it):

```bash
git checkout main
git pull --ff-only
```

Then create or switch to the feature branch:

```bash
git checkout -b feature/<N>-<short-slug>
```

Do not start implementation from a stale or dirty tree without the user deciding.

### 1. Load and assign

```bash
gh issue view N --json title,body,assignees,labels
gh issue edit N --add-assignee "$(gh api user --jq .login)"
```

### 2. Write or reuse the checklist in the body

```bash
gh issue view N --json body -q .body > /tmp/issue-body-N.md
# Edit /tmp/issue-body-N.md: append or update ## Execution checklist only
gh issue edit N --body-file /tmp/issue-body-N.md
```

If a checklist already exists, reuse it. Refine it only when it is vague or stale. Ensure a **(BIBLE)** line exists (DONE with proof, or SKIP with reason).

### 3. Execute one item at a time

For each item: mark `(IN PROGRESS)` in the body, implement, take focused proof, then mark `(DONE)` with proof (or `(BLOCKED)`). Do not wait until the end to sync the body.

Before each `(CODE)` item, read and apply `dev` (`.claude/skills/dev/SKILL.md`) and invoke `ponytail:ponytail` (level full): smallest change, existing patterns in the touched files, then code. Name what you skipped on the checklist line, and mark any known limit in code with a `shortcut:` comment.

When the item is proven, commit it with the `commit` skill: `#<number> <issue title>` from GitHub, then `- ` bullets for the changes in that commit (`.claude/rules/git-workflow.md`). No quality gates required before the commit. Fixes from `/quality-check` go in their own commits, the same way.

### 4. Closeout

1. Run the verification from the checklist (`node game.test.js` when a `.js` file changed, a read of the diff otherwise).
2. Always run `/quality-check` before the PR. Read and follow `.claude/commands/quality-check.md` (all tiers). Mark `(CHECK)` `(DONE)` with the report as proof. Fix blocking findings first. This is not a commit gate: a commit the user already asked for is not blocked by the pipeline.
3. Always open the PR with `create-pr`, unprompted, once the checklist is done. That skill runs the Agent test plan, marks those boxes `- [x]`, and writes the Test plan unchecked for whoever runs it. Put the PR URL on the `(PR)` checklist line as `(DONE)`.
4. Do not ask the reviewer to run or check agent test-plan commands.
5. Leave the issue body as the single source of execution-checklist truth.
