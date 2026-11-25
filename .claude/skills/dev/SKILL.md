---
name: dev
description: >-
  Pre-coding development philosophy: simplicity, minimal diffs, read existing
  patterns before writing code. Use before writing feature code, when the user
  runs /dev, and when implement-issue starts a (CODE) checklist item.
---

# Dev

Coding-only mindset, applied before and during implementation. Issue, branch, and PR workflow stay in `implement-issue` and `.claude/rules/git-workflow.md`.

**Invocation:** read and apply this skill before the first line of feature code. `implement-issue` does that before each `(CODE)` checklist item. `/dev` on its own is the same gate for work that is not an issue.

Product rules: the current PRD in `docs/prd/` (the newest one that is not superseded). How to write the diff: `.claude/CLAUDE.md` and `.claude/rules/coding-style.md`. Where a personal rule and the game disagree, follow the game.

## Pre-coding gate

Complete these steps before the first line of feature code for the current change.

### 1. Restate the smallest change

One sentence: what is the minimal diff that satisfies this checklist item or request?

### 2. Read existing patterns

Search and read the files you are about to touch. The game is plain JavaScript modules in the project root, served as a static page.

- `bible.js` holds every word the player reads: verses (`VERSES`, keyed by reference), story lines, and each map's readings and puzzles as data. The author reviews all Bible content there without reading game code.
- `game.js` holds the rules as pure functions over an immutable state: `initialState()` and `update(state, key)` return a new state, never mutate. Closed sets are frozen objects (`Mode`, `Key`, `Tile`, and `PuzzleType`, `MapId` in `bible.js`).
- `main.js` draws the state on a canvas (240x160, scaled) and turns keys into `update` calls. No game rules live here.
- A map is a text grid, one character per tile (`creation.js`, `fall.js`). Its legend is the comment at the top and `Tile` in `game.js`.
- `game.test.js` is one `node:assert` script run with `node game.test.js`. It drives `update` with keys, the way the player does.

Match the density and structure of the file next to yours.

### 3. Challenge the plan

For each file or symbol you intend to add, ask whether an existing path can take the change.

- A new module needs a reason the existing file cannot hold it.
- A new map is a new grid file plus its entry in `ROWS` (`game.js`) and in `CHAPTERS` (`bible.js`).
- A new puzzle kind is a new `PuzzleType` only when no existing type (ORDER, FIND, TYPE) can carry it.
- New text the player reads goes in `bible.js`, never inline in `game.js` or `main.js`.

### 4. Apply the simplicity checklist

From `.claude/CLAUDE.md`:

| Principle | Apply before coding |
| --- | --- |
| Every line has a purpose | Drop anything that does not serve this change |
| Deletion beats addition | Look for a removal or a reuse before adding |
| Challenge every addition | A helper, wrapper, or parallel map needs a payoff now |
| No scope creep | No drive-by refactor and no speculative branch |

Output checklist:

1. What is the smallest change that solves the stated problem?
2. Does each new symbol or file have no existing home?
3. Can any planned line be omitted without losing behavior?
4. Is any code preparing for a hypothetical later need? Remove it.

## During coding

- Identifiers are English. Everything the player reads is Brazilian Portuguese, addressed as "você".
- Every verse is word for word from the Bíblia Livre Para Todos (BLT), the source of `bible.js`, as the author supplies it. Never fetch or write a verse yourself: ask the author. NAA only where the PRD says so, with "(NAA)" in the reference. Show verses through `quote(ref)`, never retyped.
- No puzzle depends on a claim outside its passage. Event labels are paraphrases, not quotes.
- Rules stay pure in `game.js`. Drawing and input stay in `main.js`.
- If the work grows past the current checklist item, stop. Add a checklist line or propose a follow-up issue.

## After coding (same item)

Before marking the `(CODE)` item done, confirm the diff still passes the simplicity checklist. Prefer deleting or inlining over adding a helper when fixing a review finding.
