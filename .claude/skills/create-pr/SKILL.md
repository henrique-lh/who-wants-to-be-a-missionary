---
name: create-pr
description: >-
  Open a pull request on this repository after the relevant checks, with a
  Summary, an Agent test plan (agent-checked), and a Human test plan (left
  unchecked). Use when opening or updating a PR, or when implement-issue
  reaches the PR step.
---

# create-pr

Open a PR against `main` after the checks that apply to the diff. Structured body, assignee `henrique-lh`. The game's checks run with `node game.test.js`.

## Before opening

1. Confirm the branch is pushed and tracks `origin` (`git push -u origin HEAD` if new).
2. Follow `git-workflow`: no force push, no rebase, no squash, PR-only to `main`.
3. Run the checks that match the diff. Fix failures before opening. Do not open a red PR.
   - When a `.js` file changed: run `node game.test.js`.
   - When a verse changed: compare it with the Almeida 1911 source (CrossWire `PorAlmeida1911`), or with the author's NAA text when the reference carries "(NAA)".
   - When only skills, docs, or other non-game files changed: read the diff against the issue's acceptance criteria. Do not run the tests for a change that cannot fail them.

## Test plan sections

Always split verification into two checklists. Do not mix them.

### Agent test plan

Commands or checks an agent can run. The opening agent must execute them and mark them done. Do not leave agent items unchecked for the human reviewer.

- Run each listed command successfully before opening or updating the PR.
- Write the PR body with `- [x]` for every agent item that passed.
- If a command fails, fix it and re-run. Do not check the box until it passes.
- When editing an existing PR body, keep agent boxes in sync with what you actually ran.

```markdown
## Agent test plan

- [x] `node game.test.js`
- [x] Versículos novos conferidos com a Almeida 1911
```

For a skills-only or docs-only PR, list the check you actually did, still checked:

```markdown
## Agent test plan

- [x] Read the new skills against the issue acceptance criteria
```

### Human test plan

Manual steps in the running game only. No shell commands beyond starting the game. Leave these unchecked (`- [ ]`). The agent never checks human items.

```markdown
## Human test plan

- [ ] Rodar `python3 -m http.server`, abrir `localhost:8000`, sair da casa do ancião e entrar na trilha do Éden
```

For a change with nothing to play, one line is enough: `- [ ] N/A: nada novo no jogo. Conferir os arquivos da skill.`

## Create

```bash
gh pr create \
  --assignee henrique-lh \
  --base main \
  --title "TITLE" \
  --body "$(cat <<'BODY'
## Summary
- …

## Agent test plan
- [x] …

## Human test plan
- [ ] …

Closes #N
BODY
)"
```

Title: short summary of the change. Body **Summary** is 1 to 3 bullets of what landed. Use `Closes #N` when this PR fully completes the issue.

If the PR already exists without an assignee:

```bash
gh pr edit N --add-assignee henrique-lh
```

After create, paste the PR URL onto the issue's `(PR)` execution-checklist line via `gh issue edit` (body-file), not as a status comment.

## Do not

- Force-push to `main`.
- Leave Agent test plan boxes unchecked for the human.
- Ask the human to run the tests.
