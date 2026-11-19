---
description: Run security and performance checks on current changes
---

# Quality Check — Audit

Run the **security and performance tier** (steps 7 and 8) on your current changes.

Read [`.claude/quality-check-reference.md`](../quality-check-reference.md) first for scope and fast-path hints.

Use this command alone for a targeted pass. When invoked as part of `/quality-check`, run only after the verify and review tiers pass.

Steps 7 and 8 are independent. Review them in parallel when running the full pipeline.

## Pipeline

### 7. Security

Review every changed file.

The game is a static page with no server, account or network call. Flag:

- A script or stylesheet loaded from another origin, or any network request at runtime. The game runs offline.
- Text the player types written into the page as HTML (`innerHTML` and friends). The canvas draws text; keep it that way.
- A secret, token or personal data committed to the repository.
- Art or text added without a license that allows it, or without a line in `assets/credits.txt`.

If none of these apply to the diff, mark this step **pass**.

### 8. Performance

Review every changed file.

The canvas redraws every frame. Flag:

- Work in the draw loop that grows with the map size instead of the view (drawing tiles off screen, scanning every row each frame).
- Images created or loaded inside the draw loop instead of once at start.
- Per-frame allocation that a constant could replace, on a path that runs every frame.
- A state update that copies a large structure on every key press without need.

If none of these apply to the diff, mark this step **pass**.

## Final report

Emit the **audit-tier report** from [`.claude/quality-check-reference.md`](../quality-check-reference.md).
