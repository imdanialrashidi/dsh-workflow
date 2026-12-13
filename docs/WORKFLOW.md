# Workflow

DSH Workflow is a small instruction and skill pack for coding work in DeepSeek Harness. It keeps direct implementation as the default and adds structure only where risk or uncertainty justifies it.

## Principles

1. **One primary writer.** A change has one writer responsible for the working tree. Delegated agents are for independent work such as review or investigation, not parallel edits to the same files.
2. **Plan only as much as needed.** Planning is a tool for complexity and risk, not a mandatory stage.
3. **Small, coherent changes.** Tie every change to explicit acceptance criteria and keep unrelated refactors out.
4. **Evidence over confidence.** Completion depends on executed checks and inspectable output, not a plausible narrative.
5. **Independent review where it adds value.** Review is risk-based and evidence-driven, not a ceremony.
6. **Repository-local context.** Instructions and project knowledge live with the code, stay concise, and have one owner per fact.
7. **Native DSH first.** Use DSH's instruction loading, skills, tools, permissions, and optional subagents. Do not build parallel orchestration.
8. **No silent authorization.** Workflow text never grants permission, bypasses an approval policy, or makes a sensitive action look routine.
9. **Repository independence.** The workflow does not assume a language, framework, package manager, or build system.

## Decision model

Start from the requested outcome. Carry the original edit scope, agreed criteria and current evidence across phases. An explanation may need no skill. A standalone specification, test design, verification, review or readiness assessment ends with its requested output. A finding or a skill invocation cannot authorize a repair.

| Situation | Path | Required evidence | Independent review |
| --- | --- | --- | --- |
| Small, clear, low risk | Inspect → implement → targeted verification → diff review | A real check for the changed behavior and the inspected diff | Not required |
| Normal feature | Brief acceptance criteria → implement → verify → review | Criteria mapped to checks; diff self-review | Optional |
| Complex change | Inspect dependencies and architecture → concise plan → implement in bounded steps → verify each stage → review | Staged evidence; integration or contract checks where relevant | Recommended |
| High-risk change | State invariant and risks → resolve open decisions → implement with negative tests → verify → security review → independent review | Negative paths, failure/rollback evidence, security review | Required when a reviewer is available |
| Production readiness or hardening | Identify candidate and workload → select applicable gates → exercise failure and recovery → hand off to release owner | Evidence for required gates, rollout stop condition, recovery method and accountable owner | Follow the project’s release review policy |
| Existing change review | Inspect the actual diff and context → review only | Findings with scenarios; no edits during review | Optional second reviewer |
| Verification only | Match criteria to current evidence → run missing or requested checks → report verdict | Check results and gaps without implementation edits | Report separately if required |

Risk is set by the change, not by the author's confidence. A small diff in authentication, billing, migrations, CI, installers, or data deletion is still high risk.

Use [the production skill](../skills/production/SKILL.md) for a launch, an operational readiness assessment or an explicit hardening request. It can run on an existing release candidate. Routine development continues to use the paths below.

### Small and low risk

Use `quick-fix`. Locate the cause, make the smallest fix, run the narrowest real check and inspect the diff. These steps are part of the skill. Load additional procedures only for a separate need. When the expected result is clear but the cause is unknown, reproduce and trace the failure. Move deeper investigation to `build`.

### Normal feature

Use `spec` only when the request leaves a real decision open. Otherwise state acceptance criteria in the response or task, then use `build`, `verify`, and `review`. The criteria need not be a separate file.

### Complex change

Inspect the relevant architecture, dependencies, and callers before editing. Write a concise plan with bounded steps and a verification point for each step. Use `build`; verify each meaningful stage instead of waiting until the end. Keep the plan in the conversation unless the repository already treats plans as artifacts; do not add process files speculatively.

### Large products and work across sessions

Choose the rows relevant to the change. A local typo in a large workspace still follows the short path.

| Decision | Procedure | Useful output |
| --- | --- | --- |
| Which experience will users choose? | [Spec](../skills/spec/SKILL.md#new-products-and-open-ended-features) | One demonstration, compared alternatives, priority and non-goals |
| Which design can survive the next change? | [Architecture choices](../skills/spec/SKILL.md#architecture-choices) | Decision, cost, reversible experiment and a reason to reconsider |
| Who depends on this behavior? | [Build](../skills/build/SKILL.md#when-a-boundary-changes) | Affected paths, owners, deployed versions and checks |
| Can a later session continue? | [Continuing across sessions](../skills/build/SKILL.md#continuing-across-sessions) | Current checkpoint and a fresh observation on resumption |
| Which regression would invalidate the design? | [Test design](../skills/test-design/SKILL.md#changes-that-span-components-or-milestones) and [review](../skills/review/SKILL.md#changes-across-boundaries) | A concrete counterexample, enforcement point and check |
| Did the outcome survive the whole path? | [Integration](../skills/verify/SKILL.md#integration) | Readback through the affected consumer, including replay where relevant |
| Can the user finish and recover? | [User experience](../skills/verify/SKILL.md#user-experience) | Separate observations for appearance and interaction |
| Is the claim about speed or scale supported? | [Performance](../skills/verify/SKILL.md#performance) and [release readiness](../skills/production/SKILL.md) when applicable | Matched comparison and observed operating limits |

Use the project's existing issue, plan or decision records. An optional [PLAN.md](../templates/project/docs/PLAN.md) suits a single active effort. For concurrent efforts in a project that already uses `docs/plans/active/`, keep one named plan per effort and move completed records to `docs/plans/completed/` under its conventions. Link lasting choices to `docs/decisions/` or the design document. A package-specific `AGENTS.md` can name a different generator, owner or check. Keep common rules at the root. See the [loader observations](DSH-CAPABILITY-MAP.md#nested-project-instructions-in-a-large-workspace).

#### Example of a resumable feature

A video editor wants a collaborator to see a comment on the exact frame even after a connection loss. The following is an illustrative plan with synthetic input.

1. **Choose the interaction.** Compare a timeline pin and a side panel on a crowded clip. Choose the panel with a jump-to-frame action if readable long comments matter most. Revisit if users lose track of the frame. Defer live presence.
2. **Prove the risky assumption.** Seek to frame 125 in a 25 fps sample, close the player and reopen the saved position. Also test a supported variable-rate clip before relying on frame arithmetic. Bind the comment to a media revision. If seeking drifts, resolve the timebase before expanding.
3. **Deliver the first path.** Save a note, reload it and jump back to the exact frame. Trace the editor, shared schema, generated client, write service and collaborator feed. Keep this check when adding offline retries.
4. **Resume from evidence.** A sample checkpoint reads “Editor A with local queue changes, service B unchanged. Reload passed on fixture v1. Lost acknowledgement still untested. One repair round used. Next, recheck the clip revision and simulate a lost response after saving.” If the fixture changed, repeat the seek observation first.
5. **Observe both users.** Reconnect and retry the same logical submission. The collaborator must see one comment on the same revision and frame. Two visible copies fail the criterion. No access to the collaborator feed blocks readback. Separately check the narrow layout with long mixed-direction comments and keyboard recovery of the draft. Compare seek latency on the same clip and device if speed is part of acceptance.

### High risk

High risk includes authentication or authorization, secrets, payments, personal data, destructive operations, migrations, public API or schema changes, concurrency, dependency/runtime upgrades, CI or release automation, installers, and sandbox or approval behavior.

For these changes:

- state the threat or failure being prevented;
- test the denied, invalid, cancelled, and rollback paths, not only the happy path;
- perform a security-focused review using `review`;
- obtain independent review with a fresh-context subagent when available; otherwise report it as unexecuted;
- record accepted risks and their owners explicitly.

## Verification and statuses

`verify` discovers and runs the project's actual commands. Every check is reported as passed, failed, blocked, unproven, or unexecuted. The definitions and evidence requirements live in [QUALITY-POLICY.md](QUALITY-POLICY.md); the execution procedure is in [the verify skill](../skills/verify/SKILL.md). The final report must not collapse these categories into "done".

## Review and repair

Review looks for actionable defects with a concrete failure scenario and location. In an implementation or hardening task, return in-scope findings to the primary writer. Keep the same repair count when switching phases or resuming. Follow [REVIEW-POLICY.md](REVIEW-POLICY.md) and [the review skill](../skills/review/SKILL.md) for validation, repair limits and escalation.

## Context and project knowledge

A short entry point plus focused documents beats a giant instruction file. The project template uses this structure:

| Document | Owns |
| --- | --- |
| `AGENTS.md` | Non-obvious project rules, ownership, boundaries and links to deeper documents |
| `docs/PRODUCT.md` | Problem, users, outcomes, non-goals, and success signals |
| `docs/ARCHITECTURE.md` | System map, components, boundaries, invariants, and failure modes |
| `docs/DESIGN.md` | Interfaces, states, error behavior, compatibility, and design decisions |
| `docs/QUALITY.md` | Verification commands, test layers, risk areas, and definition of done |
| `docs/PLAN.md` (optional) | Milestones, current evidence and the next safe step for one effort |

Update the owning document in the same change when behavior, contracts, commands, or architecture change. Keep the entry point short and link to detail instead of duplicating it. Delete stale sections rather than letting them mislead the next agent.

## Skill usage in DSH

DSH discovers skills from the project and user skill roots, injects a catalog into the session, and lets the model load a skill with the `skill` tool. A user can also invoke a user-invocable skill with a `/name` token in direct input, for example `/spec` or `/review`. These names are not generated slash-command files; they are DSH skill names.

Select skills by the current action. Use `test-design` when coverage or failure modes need deliberate design. Reuse an instruction body already present for the same trusted source, including direct invocations. After a scope change, override, edit or lost context, confirm the applicable source and load missing or stale instructions. A catalog summary alone cannot replace a body. If a skill is unavailable, follow the same phases manually.

Keep one writer. Give optional reviewers an independent question about a specific risk and the exact candidate. Mandatory reviews follow the [review policy](REVIEW-POLICY.md#when-review-is-required) and the project's approval rules.

## Workflow completion

A handoff should communicate the following, including when work is incomplete:

- every acceptance criterion is met or explicitly reported as unmet;
- the actual checks have been run and their statuses are recorded;
- the diff has been reviewed and actionable findings are resolved or explicitly accepted;
- documentation owned by the change is updated;
- the verification verdict follows the [quality policy](QUALITY-POLICY.md) and the review verdict follows the [review policy](REVIEW-POLICY.md).

For a high-risk delivery, also record the exact candidate, the owner's release decision, the first signal of harm and the recovery path. Record an unavailable review or staging check explicitly. A required gap keeps the handoff blocked. For a localized fix, a check result and a diff review usually suffice.
