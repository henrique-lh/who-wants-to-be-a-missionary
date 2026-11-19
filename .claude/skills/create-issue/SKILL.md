---
name: create-issue
description: >-
  Create or update GitHub issues for this repository from a feature request,
  a bug, a follow-up, or a PRD handed off by po. The issue is written for the
  developer who implements it: it names the files to change and the patterns
  to reuse. Use when the user asks to create or update a GitHub issue. Do not
  invent labels.
---

# create-issue

Open GitHub issues for this repository with a consistent body and only labels that already exist. Issues come from the user's request or from a PRD that `po` handed over as text. The issue is the only record of that PRD: nothing is saved in `docs/prd/`.

The reader is the developer who will implement it. The issue says why, what and where. Do the codebase reading here, once, and write down what you found, so `implement-issue` starts from the map instead of scouting again.

## Before creating

1. Confirm the remote with `gh repo view --json nameWithOwner`. It is `henrique-lh/who-wants-to-be-a-missionary`.
2. Check existing issues so you do not duplicate: `gh issue list --state all --limit 50`.
3. Read the current PRD in `docs/prd/` (the newest file that is not superseded). Issues follow its decisions. If the issue will change what the player sees, read `docs/how-to-play.md`. If it quotes Scripture, apply the PRD's Scripture rules so acceptance criteria can require them: every verse word for word from the Bíblia Livre Para Todos (BLT, `bible.js`) as the author supplies it, NAA only where the PRD says so, and no puzzle depends on a claim outside its passage.
4. Map the change. When `po` handed over scout context, start from it and verify the paths still exist. Otherwise read the code yourself. Find: the files to change (with `path:line` where it helps), the closest existing feature to copy, helpers and components to reuse instead of rewriting, the tests to add or extend, and the verses involved (`bible.js`). Every path you write must be one you opened.

## Allowed labels (do not invent)

Use only labels `gh label list` already returns. The ones that fit most issues:

- `enhancement` for a new capability
- `bug` for something that is broken
- `documentation` for docs and agent skills
- `accessibility` when the barrier is for people with disabilities

Leave the issue unlabeled if none of those fit. Do not create new labels.

## Feature and documentation issues

1. Title: short and specific, in English. Write the issue body in English.
2. Body must include these headings:

```markdown
## Context

<the problem or the gap>

## Scope

<what lands, as bullets>

## Acceptance criteria

<what must be true when the issue is done>

## Where to change

- `<path>`: <what changes there>
- Reuse: `<existing helper, component, or pattern>` in `<path>`
- Tests: `<test file to extend or create>`
- Verses: `<references>` in `bible.js` (omit when no verse changes)

## Scripture

<the passages this issue quotes, and the translation: the Bíblia Livre Para Todos (BLT) by default, with verses supplied by the author, NAA only where the PRD says so, with "(NAA)" in the reference>
<!-- If the issue quotes no new verse, write: No new verse. -->
```

Include **Decisions** when the issue comes from a PRD, right after **Context**: each product decision taken, dated, as a numbered list. The PRD's must haves and should haves go in **Scope**, its out of scope as the last bullet of **Scope**, its acceptance criteria in **Acceptance criteria**. Keep **Context** to one paragraph.

```markdown
## Decisions

Taken on <YYYY-MM-DD>:

1. <decision, and the reason when it is not obvious>
```

Include **Depends on** only when the issue depends on another issue. Omit the heading when there are no dependencies.

```markdown
## Depends on

- #<number>
```

3. Create with `gh` (HEREDOC for the body). Add `--label` only from the allowed set. Add `--assignee "$(gh api user --jq .login)"` when the user is driving the work. Do not hardcode a login.

```bash
gh issue create \
  --title "TITLE" \
  --label "documentation" \
  --assignee "$(gh api user --jq .login)" \
  --body "$(cat <<'EOF'
…body…
EOF
)"
```

4. Return the issue URL to the user.

## Bugs and follow-ups

- Title: short, specific.
- Body: **What happens**, **Expected**, **Steps / context**, **Acceptance criteria**, **Where to change** (where the fault is, or the suspects you narrowed it to), **Scripture** (same wording as above, or `No new verse.`).
- Label: `bug`, plus `accessibility` when that fits.
- Do not reopen a product decision recorded in a `docs/prd/`. Point at a follow-up.

## Update an existing issue

```bash
gh issue edit N --body "…"
# or add a comment:
gh issue comment N --body "…"
```

Prefer editing the body when the change is the execution checklist from `implement-issue`. Comments are for conversation, not status.

## After create

- Return the issue URL to the user.
- Do not start implementing unless asked (`implement-issue`).

## Do not

- Invent labels.
- File the issue on any repository other than this one.
- Omit the **Scripture** or **Where to change** sections from new issue bodies.
- Write a path in **Where to change** you did not open.
