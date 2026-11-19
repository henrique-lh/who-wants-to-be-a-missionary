---
description: Run tests, syntax, feature-shape, Scripture, code-quality, blast-radius/docs, security, and performance checks on your changes
---

# Quality Check (full pipeline)

Run the full pre-ship quality pipeline on **your current changes**.

Use this command when implementation is done and the branch should be checked before a PR. Leave unrelated refactors alone. A commit the user already asked for is not blocked by this pipeline.

Read [`.claude/quality-check-reference.md`](../quality-check-reference.md) once at the start for scope, tooling, fast-path hints, and the report template.

## When to use sub-commands alone

| Command | Use when |
| --- | --- |
| `/quality-check-verify` | Quick rerun after fixing a test or a syntax error |
| `/quality-check-review` | Targeted feature-shape, Scripture, code-quality, or blast-radius/docs pass |
| `/quality-check-audit` | Targeted security or performance pass |
| `/quality-check` | Default before a PR, runs all tiers |

## Pipeline (run in this order)

Follow each tier in order. **Stop if a tier fails** and cannot be fixed without user input.

1. **[`quality-check-verify.md`](quality-check-verify.md)**: steps 1 and 2, tests and syntax
2. **[`quality-check-review.md`](quality-check-review.md)**: steps 3 to 6, feature shape, Scripture, code quality, blast-radius/docs
3. **[`quality-check-audit.md`](quality-check-audit.md)**: steps 7 and 8, security and performance

The verify tier gates the pipeline: tests and syntax must pass before review or audit steps run in a full `/quality-check` invocation.

## Final report

When all tiers complete, emit the **full 8-row report** from [`.claude/quality-check-reference.md`](../quality-check-reference.md), aggregating results from every tier.

Report **all** findings from review and audit steps, including minor and non-blocking items. Group by severity when helpful (blocking, should-fix, nitpick).

Leave out review details for steps that pass with zero findings. Elaborate on every step that has issues or required fixes.

If any step fails and cannot be fixed without user input, stop and explain what is blocking.
