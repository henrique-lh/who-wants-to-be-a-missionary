---
description: Run the game tests and a syntax check on current changes
---

# Quality Check — Verify

Run the **mechanical verification tier** (steps 1 and 2) on your current changes.

Read [`.claude/quality-check-reference.md`](../quality-check-reference.md) first for scope, tooling, and fast-path hints.

Use this command alone for a quick pass after a fix. When invoked as part of `/quality-check`, do not proceed to review or audit if this tier fails.

## Pipeline (run in this order)

### 1. Tests

```bash
node game.test.js
```

- Fix only failures caused by the current changes, then re-run.
- Do not proceed to the next step until tests pass.
- If the diff has no `.js` changes, mark this step **pass (skipped)**.

### 2. Syntax

```bash
node --check <changed .js files>
```

`main.js` is only reached here, because the tests do not load the canvas code. If no `.js` file changed, mark this step **pass (skipped)**.

## Final report

Emit the **verify-tier report** from [`.claude/quality-check-reference.md`](../quality-check-reference.md).
