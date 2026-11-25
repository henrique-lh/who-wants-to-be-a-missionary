---
description: Run feature-shape, Scripture, code-quality, and blast-radius/docs checks on current changes
---

# Quality Check — Review

Run the **code review tier** (steps 3 to 6) on your current changes.

Read [`.claude/quality-check-reference.md`](../quality-check-reference.md) first for scope, common rules, and fast-path hints.

Use this command alone for a targeted pass. When invoked as part of `/quality-check`, run only after the verify tier passes.

The authority for product behavior is the current PRD in `docs/prd/`. The authority for how to write the diff is `.claude/CLAUDE.md` and `.claude/rules/coding-style.md`. Where a personal rule and the game disagree, the game wins.

## Pipeline (run in this order)

### 3. Feature shape

Skip with **pass (skipped)** when the diff adds no file, map or puzzle type.

Flag:

- Text the player reads written inline in `game.js` or `main.js`. It belongs in `bible.js`.
- A game rule in `main.js`. Rules are pure functions in `game.js`, and `main.js` only draws and reads keys.
- State mutated in place. `update` returns a new state.
- A loose string compared where a frozen set (`Mode`, `Key`, `Tile`, `PuzzleType`, `MapId`) already names the value.
- A new `PuzzleType` whose behavior an existing type (ORDER, FIND, TYPE) can already carry.
- A map whose rows differ in length, or a landmark without its door or reading. `game.test.js` checks every area map this way; a new map joins `AREAS` there.

### 4. Scripture

Skip with **pass (skipped)** when no verse or story text changed.

Flag:

- A verse that differs by a single letter or mark from the BLT (Bíblia Livre Para Todos) text the author supplied.
- An NAA verse without "(NAA)" in its reference, or NAA used where the PRD does not call for it.
- A verse retyped on screen instead of shown through `quote(ref)`.
- A puzzle whose answer depends on a claim outside its passage, or a link in the margins that the text itself does not make.
- Story text that states something about Scripture the text does not say.
- Game text not in Brazilian Portuguese, or not addressed to the player as "você".

### 5. Code quality

Read `.claude/CLAUDE.md` (Less Is More, Coding) and `.claude/rules/coding-style.md`, plus the language rule `.claude/rules/javascript.md`.

Review changed files against those guidelines and against the surrounding file.

**Be rigorous.** Flag bugs, naming that breaks the file around it, duplication past a third copy, missing early returns where the file already uses them, dead code, commented-out code, leftover `console.log` / `debugger`, a new abstraction with a single caller, and scope past the current change.

Apply the simplicity check to the diff:

- Note net lines as a signal, not a rule.
- List new files, functions, and exports. Each one needs a reason the existing module could not hold it.
- Flag drive-by refactors.

Read the full file when the diff is hard to judge alone. Legacy issues inside a file you are already changing are in scope. Legacy issues in untouched files are not.

Simplicity lives in this step. Step 6 is caller and doc consistency.

### 6. Blast-radius and docs sync

Run when an exported function, a `bible.js` key, a map character or a control changed. Otherwise mark **pass (skipped)**.

#### Code impact

1. List the exports, keys and tile characters the diff changed.
2. Search callers in `game.js`, `main.js`, `game.test.js` and the map files.
3. Fix call sites that still use the old name or shape.

#### Docs impact

| Doc | Check when |
| --- | --- |
| `docs/how-to-play.md` | Controls, areas or puzzles changed |
| `docs/prd/` | The change records or contradicts a product decision |
| `assets/credits.txt` | New art or a new text source |
| `.claude/skills/**`, `.claude/commands/**`, `.claude/agents/**`, `.claude/quality-check-reference.md` | An agent workflow this change proves stale |

Update a doc when this change made a claim false. Leave style rewrites and new policy alone. If the doc change is large or contested, report it instead of rewriting it.

#### Outcome

- **pass**: callers and listed docs match the change
- **fail**: a broken caller or a false doc remains
- **pass (skipped)**: no trigger in the diff

## Final report

Emit the **review-tier report** from [`.claude/quality-check-reference.md`](../quality-check-reference.md).
