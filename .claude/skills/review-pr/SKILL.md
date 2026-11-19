---
name: review-pr
description: Review a pull request against its attached context and the full diff. Look for real issues, gaps, codebase pattern drift, and code that could be shorter, stay pragmatic, and end with whether the PR is ready to merge.
---

# /review-pr

Review the PR. Do not change code unless the user asks.

`$ARGUMENTS` may be a PR URL, PR number, or branch. If it is missing, use the PR or branch already in context. If you still cannot tell which PR to review, ask.

## Gather context first

Read everything attached to the PR before judging the diff. That includes the PR description, linked issues, Slack links, review comments, and any other references in the description or conversation.

- GitHub: `gh pr view`, `gh pr diff`, and `gh issue view` for linked issues.
- Slack links: open the message or thread and read it.
- If context is missing or a link cannot be read, say so and continue with what you have. Do not invent the expected behavior.

State, in a sentence or two, what the PR is expected to do. Use that as the bar for the review.

## Review the entire diff

Read the full diff, not a sample. Check whether the changes address what is expected.

Find only:

- REAL potential issues and gaps
- codebase pattern drifting
- added code that could be deleted or made smaller (see below)

Be pragmatic, don't nitpick. Skip style preferences, naming taste, hypothetical bugs with no realistic failure path, and drive-by suggestions outside the PR's purpose. Compare new code with existing patterns in the same codebase. A different approach is pattern drift only when the codebase already has a clear pattern the change should have followed.

If the diff is too large to read completely, say what you did not review. Do not claim the PR is ready to merge on a partial read.

## Check if the change can be smaller

Less is more: every extra line must be read, tested, and fixed later. Look for added code that could be deleted or shortened without losing behavior:

- **delete:** dead code, unused options or params, speculative "for later" code nobody asked for
- **reuse:** the codebase already has this helper, component, or pattern (name the path)
- **stdlib / native:** the standard library, platform, or an installed dependency already does it; a new dependency added for a few lines
- **yagni:** an abstraction, wrapper, or interface with one implementation; config nobody sets
- **merge:** near-copies that must change together

Only report it when you can show the shorter version and roughly how many lines it saves. A shorter version must keep the same behavior and fit the codebase's existing structure. A one-liner that needs decoding is not shorter. Never suggest cutting validation at trust boundaries, error handling that prevents data loss, security, accessibility, tests, or anything the PR's purpose requires. A shortcut with a code comment that names its limit is a decision, not a finding.

## Follow the change past the diff

When new or changed code depends on code outside the diff for its behavior (shared helpers, callers, configuration, external services), read that code too. Check how the change behaves under realistic conditions: production data volume, the first run after deploy, concurrent use, and failure paths. Problems found there are in scope when the PR triggers them. If the fix belongs outside the PR, report it as a **Gap** and say it should be tracked separately.

## Check merge state

Check that the PR can merge into its base branch and that its required checks pass on the current head. A conflict or a failing required check is an **Issue**; name the conflicting files when you can.

## Re-reviews

When asked to review again after changes, run the whole review again, not only the new commits:

- Recheck merge state and checks on the new head.
- Judge each earlier finding against the original risk, not against the smallest fix you suggested. A risk that remains is still a finding.
- Review the new commits for new findings.

## Output

Show findings, then a final line on merge readiness.

Each finding names the file (and line when you know it), what is wrong, and why it matters. Group as **Issue**, **Gap**, **Pattern drift**, or **Lean**. Each **Lean** finding shows the shorter version or names what to delete or reuse. When there are lean findings, add `Lean: -<N> lines possible.` before the final line. If there is nothing worth reporting, say there are no findings.

Every risk you mention is either a finding or dismissed with a one-line reason. Do not list unresolved risks as side notes next to a `yes`. When you suggest several fix options, say which one is required before merge.

End with exactly one of these lines:

`Ready to merge: yes`

`Ready to merge: no`

Use `yes` only when the changes address what was expected and you found no real issues, gaps, or pattern drift that should be fixed before merge. **Lean** findings alone do not block `yes`, unless the extra code is a new dependency or duplicates an existing helper that must change together with it.
