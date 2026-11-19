---
name: create-pr
description: >-
  Open a pull request on this repository after the relevant checks, with a
  Summary, an Agent test plan (checked by the opening agent), and a Test plan
  (checked by whoever runs it). Use when opening or updating a PR, or when
  implement-issue reaches the PR step.
---

# create-pr

Open a PR against `main` after the checks that apply to the diff. Structured body. Assignee is the GitHub login of the person who invoked the command (`gh api user --jq .login`). Do not hardcode a login. The game's checks run with `node game.test.js`.

## Before opening

1. Confirm the branch is pushed and tracks `origin` (`git push -u origin HEAD` if new).
2. Follow `.claude/rules/git-workflow.md`: no force push, no rebase, no squash, PR-only to `main`.
3. Run the checks that match the diff. Fix failures before opening. Do not open a red PR.
   - When a `.js` file changed: run `node game.test.js`.
   - When a verse changed: compare it with the BLT (Bíblia Livre Para Todos) text the author supplied, or with the author's NAA text when the reference carries "(NAA)".
   - When only skills, docs, or other non-game files changed: read the diff against the issue's acceptance criteria. Do not run the game suite for a change that cannot fail it.

## Test plan sections

Always split verification into two checklists. Do not mix them.

### Agent test plan

Commands or checks an agent can run. The opening agent must execute them and mark them done. Do not leave agent items unchecked for the reviewer.

- Run each listed command successfully before opening or updating the PR.
- Write the PR body with `- [x]` for every agent item that passed.
- If a command fails, fix it and re-run. Do not check the box until it passes.
- When editing an existing PR body, keep agent boxes in sync with what you actually ran.

```markdown
## Agent test plan

- [x] `node game.test.js`
- [x] New verses checked against the BLT text the author supplied
```

For a skills-only or docs-only PR, list the check you actually did, still checked:

```markdown
## Agent test plan

- [x] Read the new skills against the issue acceptance criteria
```

### Test plan

Steps that exercise the change in the game. No shell commands beyond starting it (`python3 -m http.server` in the project root, then `localhost:8000`). Anyone can run them and tick the boxes, a person or an agent.

- Write each item unchecked (`- [ ]`) until someone runs it.
- Tick only what was actually run. When a step ran under different conditions, such as emulated instead of on a real device or against changed data, say so on the item.

```markdown
## Test plan

- [ ] Abrir `localhost:8000`, sair da casa do ancião e entrar na trilha do Éden
```

For a change with no screen to exercise, one line is enough: `- [ ] N/A: sem interface. Conferir os arquivos da skill.`

## Create

```bash
gh pr create \
  --assignee "$(gh api user --jq .login)" \
  --base main \
  --title "TITLE" \
  --body "$(cat <<'EOF'
## Summary
- …

## Agent test plan
- [x] …

## Test plan
- [ ] …

Closes #N
EOF
)"
```

Title: short summary of the change. Body **Summary** is 1 to 3 bullets of what landed. Use `Closes #N` when this PR fully completes the issue.

If the PR already exists without an assignee, add the caller:

```bash
gh pr edit N --add-assignee "$(gh api user --jq .login)"
```

After create, paste the PR URL onto the issue's `(PR)` execution-checklist line via `gh issue edit` (body-file), not as a status comment.

## Do not

- Force-push to `main`.
- Leave Agent test plan boxes unchecked for the reviewer.
- Ask the reviewer to run the tests.
