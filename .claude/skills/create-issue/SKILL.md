---
name: create-issue
description: >-
  Create or update GitHub issues for this repository from a feature request,
  a bug, or a follow-up. Use when the user asks to create or update a GitHub
  issue. Do not invent labels.
---

# create-issue

Open GitHub issues for this repository with a consistent body and only labels that already exist. Issues come from the user's request.

## Before creating

1. Confirm the remote with `gh repo view --json nameWithOwner`. It is `henrique-lh/who-wants-to-be-a-missionary`.
2. Check existing issues so you do not duplicate: `gh issue list --state all --limit 50`.
3. Read the current PRD in `docs/prd/` (the newest file that is not superseded). Issues follow its decisions.

## Allowed labels (do not invent)

Use only labels `gh label list` already returns. The ones that fit most issues:

- `enhancement` for a new capability
- `bug` for something that is broken
- `documentation` for docs and agent skills
- `accessibility` when the barrier is for people with disabilities

Leave the issue unlabeled if none of those fit. Do not create new labels.

## Feature and documentation issues

1. Title: short and specific, in Brazilian Portuguese like the existing issues.
2. Body must include these headings:

```markdown
## Por que agora

<the problem or the gap>

## Escopo

<what lands, as bullets>

## Critérios de aceite

Para jogar no PR: `python3 -m http.server` na pasta do projeto e abrir `localhost:8000`.
<what must be true when the issue is done, as "Dado / quando / então", plus the `node game.test.js` coverage>

## Escritura

<the passages this issue quotes, and the translation: Almeida 1911 by default, NAA only where the PRD says so, with "(NAA)" in the reference>
<!-- If the issue quotes no new verse, write: Nenhum versículo novo. -->

## Depende de

<other issues, or "Nada">
```

3. Create with `gh` (HEREDOC for the body). Add `--label` only from the allowed set. Add `--assignee henrique-lh` when the user is driving the work.

```bash
gh issue create \
  --title "TITLE" \
  --label "enhancement" \
  --assignee henrique-lh \
  --body "$(cat <<'BODY'
…body…
BODY
)"
```

4. Return the issue URL to the user.

## Bugs and follow-ups

- Title: short, specific.
- Body: **O que acontece**, **Esperado**, **Passos / contexto**, **Critérios de aceite**, **Escritura** (same wording as above, or `Nenhum versículo novo.`).
- Label: `bug`, plus `accessibility` when that fits.
- Do not reopen a product decision recorded in `docs/prd/`. Point at a follow-up.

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
- Omit the **Escritura** section from new issue bodies.
