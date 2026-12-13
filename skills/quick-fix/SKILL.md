---
name: quick-fix
description: "Fix a clear, local, low-risk defect. Exclude changes to permissions, data and public contracts."
whenToUse: "The task is narrow, the cause is easy to locate, acceptance is obvious, and the change has no security, data, API, or architecture impact."
---

# Quick fix

Check impact before editing. Route changes to security, data, public contracts, concurrency, dependencies or delivery infrastructure to `build` as high risk, even for one line.

## Procedure

1. Check the applicable instructions down to the target directory and the owning contract. Confirm the expected behavior and trace the caller.
2. Reproduce an unclear failure. Use `build` for deeper investigation, `spec` only for a decision changing scope or acceptance.
3. Make the smallest requested correction. Add a test if it would detect the defect. Preserve unrelated work.
4. Run the narrowest project check through the caller. Confirm the intended case actually ran. Honor other mandatory checks.
5. Inspect the diff and remove accidental edits. Report the change, check result and any gaps.

## Guardrails

- Avoid unrelated refactors and broad renames. Never weaken or skip a failing test.
- Report a missing tool as blocked and a skipped case as unexecuted. Missing required evidence leaves the fix incomplete.

## Completion report

```text
Change: <what changed and where>
Checks: <command> (cwd, exit code) — <result>
Gaps: <missing evidence or "none">
```
