# Quality Check — Shared Reference

Shared scope, tooling, and report templates for `/quality-check` and its sub-commands. Read this file at the start of any quality-check tier.

## Scope

1. Use `git status` and `git diff` (staged, unstaged, and untracked) to list changed files.
2. The game is plain JavaScript modules in the project root: `bible.js` (all text and puzzle data), `game.js` (pure rules), `main.js` (canvas and input), map grids such as `creation.js`, and `game.test.js`. Art lives in `assets/`. Product decisions live in `docs/prd/`, and play is described in `docs/how-to-play.md`.
3. Limit code fixes to those files. Step 6 (blast-radius and docs sync) may also update the docs listed in that step.
4. If nothing in those files changed, say so and stop.

## Tooling

Run every command from the repository root. No install step: Node is the only tool.

### Tests

```bash
node game.test.js
```

One script, `node:assert`, prints `ok` when everything passes.

### Syntax

```bash
node --check <changed .js files>
```

This is the only check that reaches `main.js`, because the tests do not load the canvas code.

## Common rules

- Every pipeline step is strict. A pass with no findings is valid only when the changed code satisfies the guideline for that step.
- Feature-shape, Scripture and blast-radius steps flag only what the current diff introduces or extends. Skip them when the diff has no relevant trigger.
- Simplicity is an output standard. When fixing a finding, prefer deleting or inlining over a new helper. Keep the fix inside the current work.
- Fix in place. Re-run the tests after code fixes.
- A commit the user already asked for is not blocked by this pipeline. `.claude/rules/git-workflow.md` owns that rule. This command does not commit or push on its own.

## Fast-path skip hints

Skipped steps still appear in the report as **pass (skipped)**.

- **No `.js` changes** (docs, art or agent files only): skip tests and syntax. Still run blast-radius/docs when a doc could be stale.
- **No verse or story text changed**: skip the Scripture step.
- **No new file, map or puzzle type**: skip the feature-shape step.
- **No in-scope changes at all**: stop before running any tier.

## Report templates

Report every finding from the review and audit steps, including minor ones. Group by severity when helpful (blocking, should-fix, nitpick).

Leave out explanations for steps that pass with zero findings. Elaborate on every step that has issues or required fixes.

If a step fails and cannot be fixed without the user, stop and say what is blocking.

### Full pipeline (`/quality-check`)

```markdown
## Quality check

**Scope:** [N] files

| Step | Status | Notes |
| --- | --- | --- |
| Tests | pass/fail/skipped | |
| Syntax | pass/fail/skipped | |
| Feature shape | pass/fail/skipped | |
| Scripture | pass/fail/skipped | |
| Code quality | pass/fail | |
| Blast-radius + docs | pass/fail/skipped | |
| Security | pass/fail | |
| Performance | pass/fail | |

**Fixes applied:** [brief list, or "none"]

**Remaining issues:** [all unfixed findings, or "none"]
```

### Verify tier (`/quality-check-verify`)

The same table with only the Tests and Syntax rows.

### Review tier (`/quality-check-review`)

The same table with only the Feature shape, Scripture, Code quality and Blast-radius + docs rows.

### Audit tier (`/quality-check-audit`)

The same table with only the Security and Performance rows.
