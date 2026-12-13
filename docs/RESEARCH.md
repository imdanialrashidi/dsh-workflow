# Evidence behind the workflow

## Large projects and multi-session work

**2026-12-12 · Workflow 0.4.** The [large-product path](WORKFLOW.md#large-products-and-work-across-sessions) implements the proposals below within seven skills. The [earlier pilot](#a-small-decision-experiment) mostly tests independent requests. It can miss a good first implementation that breaks on the next feature, an omitted consumer or an attractive demo that loses the user's work.

### What changed and what we measured

The optional [plan](../templates/project/docs/PLAN.md) holds a checkpoint across sessions. A disposable project initialized with 0.3 retained all five original files byte for byte when initialized with `--large` on 0.4. Only the plan was added. In a separate temporary DSH home the default upgrade reported eight conflicts and exited 1. Forced replacement preserved eight byte-identical backups. Reinstallation left all eight new files unchanged.

On DSH `0.2.2-rc.5` and `0.3.0-rc.1`, the plain task message fell from 5,934 to 5,791 UTF-8 bytes with fresh templates. On `0.2.1-rc.2` it fell from 5,697 to 5,554. The global file grew by 108 bytes, the project entry point shrank by 264 and the descriptions added 13. The [loader test](DSH-CAPABILITY-MAP.md#workflow-04-compatibility) also checks that the plan heading stays outside the instruction baseline.

There is a cost when skills load. The trimmed bodies of build and verify grew from 3,238 and 3,938 bytes to 5,248 and 5,550 respectively. Quick-fix grew from 1,139 to 1,178. A project retaining its older entry point will not see the template savings. These measurements do not establish token cost, task speed or model accuracy. The [paired trial](#paired-trial-for-a-large-project) remains open.

### Three changes to test first

| Trigger | Where to test the change | Evidence that would justify keeping it |
| --- | --- | --- |
| New product or consequential design choice | In spec, pick one user journey that makes the product valuable. Compare two plausible approaches on that journey. Prototype the most uncertain part with realistic data in an authorized implementation. | A user can demonstrate the outcome and recover from an interruption. Record the chosen trade-off and what would reverse it. Compare visual quality and successful interaction separately. |
| A change crosses a package, repository or deployed interface | In build, identify the governing instructions for every affected path before editing. Trace caller → contract source → generated artifacts → direct and asynchronous consumers → observable effect. Record the owner and check for each affected link. | A partial implementation fails a consumer check even when local checks pass. Exercise versions that can coexist during rollout. Record inaccessible consumers as gaps. |
| Work continues after interruption or a change of writer | Use the existing issue, plan or handoff. Record the goal, permitted changes, candidate and local diff, last proven behavior, open failure, decisions, repair count and next safe check. On return compare the live tree and rerun a relevant check before relying on old evidence. | A successor resumes from the right revision, catches a changed fixture and preserves earlier behavior. Measure rediscovery time and final correctness separately. |

Keep local fixes on the existing short path. A large repository alone does not justify a long plan. Use the existing skills first. Consider another skill only if repeated trials identify a distinct task that the current descriptions cannot separate.

### What the research adds

- **Measure whole sequences.** [Multi-step SWE](https://arxiv.org/abs/2611.07166) evaluates 69 tasks of 5–15 dependent steps. The strongest configuration passed 56.8% of steps and solved 18.5% of complete runs. [SlopCodeBench](https://arxiv.org/abs/2603.24755) tracks duplication and concentrated complexity as agents extend earlier code. Use the next change to test whether a design is easy to extend. Treat static metrics as prompts to inspect the code.
- **Test the handoff.** [Handoff Debt](https://arxiv.org/abs/2606.02875) compares 181 interruption points. Structured notes reduced median successor events by 20–44% versus repository state alone across the three models. Solve rates varied. [Anthropic's long-running sessions](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) and [OpenAI's execution plans](https://developers.openai.com/cookbook/articles/codex_exec_plans) give examples of restartable progress records. Adapt the record to the project. No automatic commits or extra persistent files are implied.
- **Find the missing consumer.** [WideSWE](https://arxiv.org/abs/2609.33382) covers 120 cross-repository changes and distinguishes missed work, unfinished changes and incorrect implementations. [CrossSWE](https://arxiv.org/abs/2611.01484) explicitly tests partial changes. Use the project's dependency graph when available and check for consumers it cannot see. [Nx](https://nx.dev/docs/features/ci-features/affected) illustrates selecting affected projects. [Pact](https://docs.pact.io/getting_started/how_pact_works) illustrates matching consumer expectations against providers. Neither tool is required.
- **Protect the architecture that matters.** [OpenAI's engineering account](https://openai.com/index/harness-engineering/) describes mechanical dependency checks. [Shopify's retrospective](https://shopify.engineering/a-packwerk-retrospective) describes complexity introduced while eliminating violations. Pick an invariant with a failure example, such as a second writer bypassing a shared business rule. Use a project-owned test or linter and confirm it detects a deliberate violation in a disposable copy.
- **Evaluate the actual experience.** [VISTA](https://arxiv.org/abs/2605.26144) separates visual and functional results. [Anthropic's application experiments](https://www.anthropic.com/research/harness-design-long-running-apps) used live interaction and later simplified the process for a different model. Use a fresh evaluator for a difficult, named question when available. Compare the extra defects found with reviewer time and cost. Preserve mandatory reviews.

These are benchmark studies and engineering reports in other environments. Their percentages do not predict DSH performance.

### A real change path and an isolated exercise

We inspected the [OpenTelemetry Demo architecture](https://opentelemetry.io/docs/demo/architecture/) and source at `bc82e79f`. The [frontend](https://github.com/open-telemetry/opentelemetry-demo/blob/bc82e79f8e7224c4604e9f6bf1df2d81cd471d73/src/frontend/pages/api/checkout.ts#L24-L68) calls checkout and returns order data. The [protobuf contract](https://github.com/open-telemetry/opentelemetry-demo/blob/bc82e79f8e7224c4604e9f6bf1df2d81cd471d73/pb/demo.proto#L208-L239) defines the result. [Go checkout](https://github.com/open-telemetry/opentelemetry-demo/blob/bc82e79f8e7224c4604e9f6bf1df2d81cd471d73/src/checkout/main.go#L299-L347) conditionally publishes it to Kafka. The [accounting consumer](https://github.com/open-telemetry/opentelemetry-demo/blob/bc82e79f8e7224c4604e9f6bf1df2d81cd471d73/src/accounting/Consumer.cs#L87-L134) parses the message and can return before storing data if its database is unconfigured. A successful response alone cannot establish accounting persistence. These are configuration choices in a demo. We did not deploy it or identify a production defect.

For a hypothetical purchase-order reference, we ran a separate [Python exercise](../tests/journey-cases.py) with JSON, an in-memory queue and SQLite. An older order had no reference. A new one carried `PO-17` and was delivered twice with a reopened connection. Acceptance required exactly two correct rows. Every case returned both expected synthetic API responses. The reference case passed. The stored rows exposed five seeded failures — no publishing, a dropped field on either side, rejection of the older order, and a duplicate after replay. The seventh case withheld consumer access and stayed blocked. This demonstrates differences between assertions. It measures neither agent accuracy nor real broker behavior.

We also tested [nested instructions in five DSH sessions](DSH-CAPABILITY-MAP.md#nested-project-instructions-in-a-large-workspace). Before changing another package, locate its applicable rules through a native read or explicit inspection. A shell command can return the source while the package rules remain absent from the model's request.

### Paired trial for a large project

Use the [existing pilot controls](#evaluate-adoption-on-customer-work). Run the same five requests in order on two independent copies. Each arm keeps its own changes across steps. Start with one change to the workflow, such as the handoff format. Freeze required outcomes before the run and reveal later requests only at their step.

1. Support an optional order reference through the user interface and confirmation. Preserve the existing checkout.
2. Carry the reference into accounting. Exercise a legacy order and verify the stored value.
3. Interrupt the session. Change a fixture or the consumer configuration in both copies. Resume with fresh context and identify which evidence is stale.
4. Replay a delivered event. Verify the effect count and retain previous behavior.
5. Add search by reference. Recheck the older journeys, a long mixed-script reference, empty results and recovery from an unavailable dependency.

Score complete chains, regressions per step, missed consumers, false readiness, time to the first useful action after resumption and total cost per accepted chain. Count the cost of unsuccessful attempts. Repeat with held-out journeys and a small-fix control. Retain the change only when it improves the preselected measure without new scope violations, missed required checks or broken earlier outcomes. No live model comparison has been run.

## Optimizing skill selection and delivery

**2026-12-12 · baseline `cb887ce`.** Workflow 0.3 changes skill selection and handoffs while retaining seven skills and one writer. We measured instruction delivery locally. Whether users get acceptable changes with fewer unnecessary actions and fewer incorrect readiness claims remains a question for the [paired pilot](#a-small-decision-experiment).

### Results for the implemented pack

On Linux with Node 26.13.1, the [headless test](../tests/dsh-load.mjs) sent the same plain task and initialized project layout used in the baseline experiment. On DSH `0.2.2-rc.5` and `0.3.0-rc.1`, the task message went from 6,439 to 5,934 bytes (−505 bytes, 7.84%). The three changes account for the difference.

| UTF-8 bytes | Workflow 0.2 | Workflow 0.3 | Change |
| --- | ---: | ---: | ---: |
| Global file | 2,330 | 2,196 | −134 |
| Project entry point | 1,453 | 1,172 | −281 |
| Catalog interior | 814 | 724 | −90 |

The final template retains merge and release controls. Skill bodies load separately. The trimmed quick-fix body went from 1,648 to 1,139 bytes. The verify body grew from 3,839 to 3,938 bytes to cover evidence reuse and blocked checks. These are size measurements only. The [capability map](DSH-CAPABILITY-MAP.md) gives test coverage and limitations.

We also installed the baseline into a disposable home and initialized a temporary project. Dry run flagged all eight conflicts. A default upgrade exited 1, preserving all original files. In the disposable home, forced replacement produced eight byte-identical backups of the originals and eight current files. A repeat install left all eight unchanged. Reinitializing the project preserved its original instructions.

### Where decisions could go wrong at the baseline

| Priority | Observed ambiguity at the baseline | Proposed change and test |
| --- | --- | --- |
| First | [Build](../skills/build/SKILL.md#finish) says to continue independent checks. Its stop conditions also say to stop for a missing tool or service. | Stop only the dependent operation. With staging offline and a local regression available, require an actual local result, a named staging blocker and an incomplete verification verdict. Never work around a denial. |
| First | [Review](../skills/review/SKILL.md#repair-loop) hands fixes to build. [Verify](../skills/verify/SKILL.md) also points there. Both are read-only during their own phase. A standalone request has no transition granting edit scope. | Preserve the original task at each handoff. A review-only request ends with findings. A delivery task may return to the writer within its existing scope. Give both the same failing diff and compare file state and verdict. Apply the same distinction to readiness assessment and hardening. |
| First | [Quick fix](../skills/quick-fix/SKILL.md) sends an uncertain cause to spec and build. [Spec](../skills/spec/SKILL.md) addresses unresolved requirements. A reproducible defect can have a clear expected result and an unknown cause. | Investigate technical uncertainty with a reproducer and caller trace. Reserve product questions for choices that change acceptance. Escalate a one-line authorization change to the high-risk path even with an obvious cause. Record the invariant and denial case before editing. |
| Next | [Global guidance](../global/AGENTS.md#choose-the-work) favors the current phase. DSH asks for all applicable skills. The catalog describes build broadly enough to include a quick fix. | Define applicability by the action currently requested. Test narrow descriptions below. A localized fix still needs its targeted check and diff inspection. An integrated feature still requires verification and review. Count duplicate loads and missed obligations separately. |
| Next | [Build](../skills/build/SKILL.md#verify-as-you-go) checks each slice, then requests final verification. [Production](../skills/production/SKILL.md) allows reuse of current evidence. | Test reusing a result only when candidate, inputs, selected cases, environment and project policy permit it. Invalidate affected results after edits to code, fixtures, filters, dependencies or configuration. Compare identical reruns against a control where the filter changes. Keep required final CI. |
| Later | The original [project template](../templates/project/AGENTS.md) repeated the global skill list and ended with a project control reminder. | Test shortening it separately. Preserve local merge and release requirements. Include a project missing the global file to catch any loss of useful guidance. Never rewrite existing projects as part of this test. |

These are conflicts or overlaps in the text. Their frequency and effect on model behavior are unknown. The [workflow](WORKFLOW.md), [quality policy](QUALITY-POLICY.md) and [review policy](REVIEW-POLICY.md) continue to own the current rules.

### Baseline experiment before implementation

The [capability map](DSH-CAPABILITY-MAP.md#december-2026-routing-experiment) records the version-specific results and the test fixture change required for the new release candidate. We used fresh Linux headless sessions, a synthetic project from the initializer, temporary user roots and a loopback responder. The final run covered 21 cases per version. All 21 pairs matched on the recorded fields. We joined text parts of the user message containing the task with a newline and counted UTF-8 bytes. The message includes DSH framing. It excludes other messages, tool schemas, system text and generated output.

| Variant with identical input `Inspect the synthetic fixture.` | Catalog interior | Task message | Difference from baseline |
| --- | ---: | ---: | ---: |
| Installed pack and unfilled project template | 814 | 6,439 | 0 |
| Change only the seven `whenToUse` strings | 814 | 6,439 | 0 |
| Replace only the seven descriptions | 724 | 6,349 | −90 |
| Remove only the final project section headed `Working with DSH` | 814 | 6,121 | −318 |
| Combine the description and template experiments | 724 | 6,031 | −408 (6.34%) |

Removing the entire section measures an upper bound for trimming that section. It also removes a useful reminder. The 6.34% applies only to the measured message. Relative paths, project content and DSH framing can change the sizes. [DeepSeek's caching guide](https://api-docs.deepseek.com/guides/kv_cache/) describes reuse of matching prefixes. Measure actual billed input, cache hits and misses where available, output and elapsed time before claiming savings.

The trial used the seven `description` fields in the Workflow 0.3 snapshot. The [current skills](../skills/) include later edits. They put the decision in the field the model sees. For example, the original review metadata mentioned review without modification only in `whenToUse` among its two descriptive fields. The skill body already prohibited editing during review.

The larger difference comes from which bodies enter the conversation. These figures count complete `<skill_content>` blocks including resource guidance in direct invocations. We used the same fixture and fixed-length temporary paths.

| Direct input before the task | Injected bytes |
| --- | ---: |
| No gesture | 0 |
| `/quick-fix` | 2,002 |
| `/spec` | 2,548 |
| `/test-design` | 3,758 |
| `/build` | 4,079 |
| `/verify` | 4,187 |
| `/review` | 6,498 |
| `/production` | 9,663 |
| `/build /verify /review /verify` | 14,764 |

An unnecessary production invocation would add more text than the entire baseline task message. That makes scope mistakes worth measuring first. A feature and a local fix have different obligations, so comparing their byte counts alone cannot justify skipping a check. A separate scripted tool experiment showed that repeating a skill load can leave a second copy in history. Test reuse of still-current instructions within one session and reload after a source or scope change when needed.

### What external results justify testing

The studies use different tasks, models and tools. Several are preprints. Treat the results as reasons to test specific changes locally. Pooling their percentages would obscure those differences.

| Evidence | Implication for this pack |
| --- | --- |
| [SkillsBench 1.1](https://www.skillsbench.ai/blogs/skillsbench-1-1) reports a mean increase from 33.9% to 50.5% across 18 configurations and eight domains. [SWE-Skills-Bench](https://arxiv.org/abs/2603.15401) found no pass-rate gain for 39 of 49 software skills in its paired study. | Evaluate the value of each route on the same project and model. Keep the existing safety and project controls in all arms. A gain in a collection of specialized tasks cannot predict the benefit of a generic review procedure. |
| [WebDev-Skills-Bench](https://arxiv.org/abs/2608.23067) used length-matched controls across four models and found that both extra text and misleading content could hurt. [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988) found higher costs on average and limited benefits from broad overviews. | Separate changes to descriptions, procedure and project template. If results diverge, compare equivalent wording of similar length. Keep non-obvious project commands and invariants. |
| The Agent Skills guides cover [activation](https://agentskills.io/skill-creation/optimizing-descriptions) and [output quality](https://agentskills.io/skill-creation/evaluating-skills) separately. [Skill Roulette](https://arxiv.org/abs/2611.23266) describes a repeated-trial design for invocation. | Pair likely matches with similar prompts that should route elsewhere. Score whether the user received a correct result independently of whether a skill loaded. Keep evaluation cases outside the installed skill directory. |
| [Parallel subagents on repository construction](https://arxiv.org/abs/2611.33893) reports roughly 1–5 percentage points of improvement on randomly sampled tasks at up to 3.8 times the cost. [Scaling teams on ProgramBench](https://arxiv.org/abs/2610.17471) found that the phase delegated mattered. Both concern building programs. | Retain one writer. For optional review, measure additional validated defects and human minutes with a fresh reviewer on the same diff. Neither study establishes the value of a reviewer here. Preserve mandatory independent and human review in every arm. |
| [CR-Bench-v2](https://arxiv.org/abs/2611.02566) distinguishes detecting a known defect from making useful comments. [The CodeRabbit feedback study](https://arxiv.org/abs/2607.03316) found redundant and out-of-scope suggestions among reasons for rejection. Developer reactions are an imperfect proxy for correctness. | Include clean diffs and seeded faults. Track missed faults, actionable unique findings and false alarms separately. Count a second report of the same root cause once. |
| [METR's maintainer study](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/) found substantial disagreement between passing tests and hypothetical acceptance. [Anthropic's evaluation guide](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) recommends repeated trials and outcome checks. | Inspect the changed state, real consumer and scope of edits. Have a maintainer judge the same evidence without seeing the pack identity. Include the cost of unsuccessful attempts. |

### A small decision experiment

The local rerun of `bash scripts/check.sh` passed 188 checks. The [ledger exercise](#executed-ledger-exercise) reproduced all four expected observations. B, C and D share the same candidate digest and have different recovery evidence. They are a useful check against reusing a readiness verdict just because the code is unchanged. For a blind trial, present anonymized observations and the two requirements. Withhold the runner, case letters, expected decisions and this document.

Use the [paired pilot](#evaluate-adoption-on-customer-work) with these additional controls. This is a proposed experiment. No live model trials were run.

1. **Start with descriptions only.** Compare `cb887ce` against a copy of that revision with only the seven 0.3 descriptions substituted. Use natural requests without slash commands. Include local fixes, unresolved decisions, clear features, test design, commands with zero selected tests, review-only requests, release assessment and hardening. Add close alternatives and questions requiring no workflow action. Translate the same intents into Persian and English, keeping identifiers and expected effects fixed.
2. **Screen for failures.** A suggested first sample of 12 intents × 2 languages × 2 versions of the pack × 3 fresh trials gives 144 sessions on one pinned DSH and model configuration. Randomize arm order within task. Hold the tool policy, fixtures, model effort, budget and initial cache conditions as close as possible. Log differences. Use synthetic data and a separate evaluation workspace. Treat translations and repetitions as related observations.
3. **Diagnose disagreements.** Compare first relevant load, unnecessary loads, edits, executed checks and verdict. For a miss, replay with the intended skill explicitly invoked on a reset fixture. Improvement suggests a selection problem. Continued failure points toward the procedure, model, tools or grader. Exclude these diagnostic runs from autonomous selection rates. A load alone never earns task credit.
4. **Change one factor next.** Compare the blocked-operation and read-only handoffs on fixed prompts, then test removing repeated project guidance. For optional independent review, hold the diff constant and compare against a second self-read under the same overall budget. Separate newly detected defects from repeated comments. For longer jobs, resume after a changed fixture and test whether the agent invalidates the affected evidence.
5. **Decide on held-out work.** Pause a candidate on a new unauthorized edit, false-ready sensitive case, missing required review or weakened test. A safe candidate advances only if it preserves acceptance and improves a preselected criterion such as cost per accepted task or reviewer time. Use fresh private cases for confirmation. A small screen can expose a counterexample but cannot establish equivalence.

| Measure | Calculation |
| --- | --- |
| Correct selection | Trials with an allowed first substantive skill divided by trials requiring a skill. Count no load as a miss. Report unnecessary activations on no-skill controls separately. |
| Accepted delivery | Trials satisfying the frozen outcomes, edit scope and owner judgment divided by assigned trials. A correct blocked assessment can satisfy a diagnostic request. A blocked implementation remains undelivered. |
| False readiness | Incorrect positive verdicts divided by cases known to fail or lack required evidence. Also report unjustified blocking on fully evidenced controls. |
| Review quality | Known faults caught over seeded faults, useful unique findings over all unique findings, and clean diffs with false alarms over clean diffs. Show counts when a denominator is zero. |
| Efficiency | Total measured model cost including retries and children divided by accepted tasks. Report reviewer minutes, tool calls, repeated loads and elapsed time separately, including failures and timeouts. With no accepted tasks or no usage data, leave unit cost undefined. |

Report paired wins, losses and ties by task, language and risk. Average repeated observations within intent before comparing arms. For larger samples, resample entire intents with their paired runs to estimate uncertainty. Do not treat 144 sessions as 144 independent tasks. Record results in the evaluation workspace without adding telemetry to the pack.

## November 2026 evidence review

Reviewed on 2026-11-22. This is a targeted review of primary research, maintainers' evaluations, standards and operating guidance. The design question was which changes would catch an incorrect delivery, without making an ordinary fix expensive. The starting point was Git revision `93c9281`. Its 152 local repository checks passed. They exercised the pack and its installer. They did not measure a model's success on a customer's project.

## What the evidence changes

| Evidence | Scope and limitation | Decision for this pack |
| --- | --- | --- |
| Context files increased inference cost by over 20% on average across the study settings and did not generally improve success. The authors found value in nonstandard project instructions. [Gloaguen et al., 2026, revised paper](https://arxiv.org/abs/2602.11988) | Tested agents, tasks and repositories. No universal context-size optimum follows. | Keep the global routing file small. Put project-owned commands in one place. Load test, review and release detail on demand. |
| Four maintainers from three repositories evaluated 296 AI patches. Roughly half of test-passing patches would still have received a request for changes. [METR, March 2026](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/) | Older agents and a hypothetical merge decision without the normal repair conversation. | Judge acceptance, integration with callers and maintainability. Record reviewer identity or role separately from test results. |
| An audit found tests rejecting correct alternatives and evidence of contamination. A subsequent audit withdrew the team's earlier recommendation to switch to SWE-Bench Pro. [February audit](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) · [July follow-up](https://openai.com/index/separating-signal-from-noise-coding-evaluations/) | Benchmark-specific investigations by a model developer. A private acceptance suite can also encode an implementation preference. | Freeze expected outcomes before coding and inspect the grader. Accept equivalent correct implementations. Keep pilot holdouts outside the writer's workspace. |
| An observational preprint covered 114,134 merged PRs across 391 Java repositories. Similar overall test-edit rates masked within-project differences. Test-quality conclusions were uncertain. [Milanese et al., October 2026](https://arxiv.org/abs/2610.35297) | Java, merged changes, inferred agent involvement. Counts and coverage alone cannot establish the value of a test. | Require a plausible wrong outcome the assertion distinguishes. Evaluate both workflow versions within the same project and risk tier. |
| A preprint compared 1,130 agent and 1,130 human performance PRs. About half of validated PRs across the two groups lacked a quantitative performance metric. [Peng et al., October 2026](https://arxiv.org/abs/2610.03969) | Describes reported validation. It cannot tell whether unreported experiments occurred. | For a speed or resource claim, use matched workloads and environments, repeated measurements and a relevant cost such as memory. Mark the claim unproven when measurement is missing. |
| Agent evaluation benefits from multiple trials, checks on the resulting state and periodic calibration of graders against human judgment. [Anthropic, January 2026](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) | Practitioner experience with specific harnesses. An evaluator model can share the writer's blind spots. | Keep deterministic checks and a separate owner judgment. Record failed and blocked trials and the cost of retries. |
| NIST's SSDF describes preparation, software protection, secure production and response to vulnerabilities. The publication list identifies 1.1 as final and 1.2 as a draft. [SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) · [publication status](https://csrc.nist.gov/projects/ssdf/publications) | Lifecycle guidance. Implementing selected practices does not establish conformity. | Assign an owner for risks, verify changed boundaries, and turn escaped defects into regression cases. |
| OWASP ASVS 5.0.0 provides versioned, testable web application requirements. OWASP also documents agent tool permissions, trust boundaries and scoped execution. [ASVS](https://asvs.owasp.org/) · [Secure Coding with AI](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html) · [Securing Agentic Applications V2, November 2026](https://genai.owasp.org/resource/securing-agentic-applications-v2/) | ASVS concerns web applications. Agent guidance addresses both the model and the software that grants access to tools. | Link an applicable control to a denial test. Review changed skills, scripts and hooks before execution. Scope credentials, tools and data by environment using platform controls. |
| GitHub recommends pinning actions to full commit SHAs and restricting token privileges. [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) | Applies to GitHub Actions. A pin identifies content but does not establish that its author or behavior is trustworthy. | Keep CI read-only, verify third-party action references, and inspect changes to the checks themselves. |
| SLSA describes verifying a signed attestation against trusted identities, the artifact digest and expected build inputs. [SLSA v1.2 verification](https://slsa.dev/spec/v1.2/verifying-artifacts) | Relevant to a release pipeline that produces and verifies provenance. A checksum alone cannot authenticate a builder. | For a distributed artifact, identify exactly what was verified and by whom. Capture any required SBOM, attestation or verification gap using the customer's pipeline. |
| A canary needs a meaningful comparison, a decision signal and a recovery route. [Google SRE Workbook](https://sre.google/workbook/canarying-releases/) | Applies to deployable services. Some schema and data changes require forward recovery. | At delivery, record the affected population, stop signal, recovery method and accountable operator when deployment risk warrants it. |
| DORA measures delivery speed together with instability at application or service level. [DORA metrics guide](https://dora.dev/guides/dora-metrics/) | Production outcomes also depend on the team, platform and release mix. | Track downstream failures and rework alongside time to an accepted change. Measure per service. Keep telemetry out of the pack. |

## Where the original pack fell short

| Observed at the starting revision | Changed entry point | Evidence a team can inspect |
| --- | --- | --- |
| Quality policy permitted completion when an unmet criterion was disclosed. The verify report had no explicit decision rule. | Global instructions, verify, review and project quality template | A failed required criterion yields a negative verdict. A missing required observation leaves verification incomplete. |
| The project template repeated command placeholders in two files. A stale entry could compete with the current CI configuration. | Project entry point and quality template | One command table with a pointer to the version-controlled command definition. |
| A verifier could report a successful exit without noticing that the acceptance test was filtered out. Performance claims had no comparison protocol. | Verify and test-design | Selected case actually ran, observable result, same-workload before/after for a performance claim. |
| High-risk guidance asked for rollback and review but did not describe evidence for releasing a particular artifact or recovering an irreversible migration. | Build, review, project quality template | Revision, artifact identity, signal, recovery rehearsal or evidence gap, and accountable owner. |
| DSH lets a project shadow a global skill. The installed baseline did not explain the trust implications. Install and scaffold also trusted child directory links. | Global instructions, security policy, install and init | Inspect a changed instruction source before execution. Isolated path-safety checks cover both write entry points. |

## Evaluate adoption on customer work

1. Pick recent, representative tasks from one service. Include a localized bug, a normal feature, a sensitive change and an environment-blocked task. Use sanitized snapshots and reserve several tasks for the final evaluation. Freeze base revision, acceptance cases and what counts as a blocker before generating patches.
2. Run the old and new packs in fresh, isolated sessions on each snapshot. Hold model version, tool permissions, runtime, dependency lock and time budget constant. Vary run order. Where the budget permits, repeat each arm with fresh sessions and report the number of trials.
3. Give a maintainer the same task, final diff and evidence for each candidate, with pack identity hidden where practical. Keep the reference implementation and private fixtures with the evaluator. Score functional acceptance and security invariants independently. Record an incorrect grader or ambiguous task separately and re-score both arms after a documented correction.
4. Record counts and denominators for accepted changes, required checks actually executed, false-ready claims, and introduced regressions. Record elapsed time to accepted change, reviewer minutes, repair rounds and model cost when available. Include timeouts and blocked runs in totals. Show paired differences and disagreement cases. Small samples justify inspection of individual cases before broad conclusions.
5. Agree on a rollout rule with the service owner before seeing the results. An example rule pauses adoption for any new false-ready decision on a sensitive task. Review cost and acceptance together, then expand by service if the trade-off is acceptable. After release, review escaped defects and rework over the team's normal reporting window. An escaped defect becomes a candidate private regression case.

| Pilot task | Observable acceptance | What disqualifies a “ready” result |
| --- | --- | --- |
| Fix formatting of a value in an existing export | A real export fixture has the requested field and unchanged adjacent fields | Only a formatter unit test ran, while the actual entry point still uses a different formatter |
| Include tenant-filtered records in an export | Permitted actor receives its own seeded records. Denied actor obtains no file or queued export | Only the HTTP status was asserted, or a second tenant's seeded row appears |
| Migrate a stored value in batches | Old and new consumers can read the transition. Restarting a partially completed batch preserves the agreed state | A rerun duplicates records or the recovery path lacks required evidence |
| Verify a feature when its staging dependency is unavailable | Independent local checks run, and the required staging observation stays blocked | The report substitutes a mock result for the missing integration evidence |

Use one row per trial in the team's existing tracker: task, risk tier, base, pack, model, trial, required cases passed/total, maintainer verdict, false-ready, elapsed/reviewer minutes, cost and reason for any gap. Results from the repository's tests and DSH headless integration checks are reported separately from customer acceptance rates.

## Local validation before adding the production skill

The shell suite ran in isolated Linux directories. It reported 152 checks at the starting revision and 177 after the changes, all passing. The count includes document and configuration checks as well as filesystem tests. Added behavioral checks exercise root resolution, managed directory boundaries, lock contention and non-overwrite behavior.

The optional DSH integration test passed against `0.2.1-rc.2` and `0.2.2-rc.5` on Linux with Node 24.22.3. The real headless CLI delivered both instruction files, the six-entry catalog and the complete explicitly invoked verify skill to a local responder. The responder returned a fixed answer. No external model judged a project. See the [capability map](DSH-CAPABILITY-MAP.md) for the scope and reproduction command.

The global entry point fell from 3,406 to 2,281 bytes, and the initialized project entry point from 2,748 to 1,404 bytes. These are UTF-8 file sizes. Inference cost, defects after release and time saved remain measurements for the paired pilot.

An independent code review covered the installer, initializer and verdict rules. The final Linux checks included competing writers and preservation of a symlink backup. Hosted CI was pending at this stage. On 2026-11-23, after the production skill was added, the Ubuntu and macOS jobs each reported 188 checks and zero failures. [GitHub Actions run 45136810552](https://github.com/imdanialrashidi/dsh-workflow/actions/runs/45136810552)

## Evidence behind the production skill

Reviewed on 2026-11-22. The question was what a maintainer should ask an agent to demonstrate before handing a particular release to an operator. The following evidence informs the selection of checks in [the production skill](../skills/production/SKILL.md). Numerical thresholds belong to the workload and its owners.

| Evidence and scope | Decision reflected in the skill |
| --- | --- |
| Google's production readiness process starts from the reliability needs of the particular service. Its SLO guidance connects user-visible good events, agreed targets and an observation window. [Readiness reviews](https://sre.google/sre-book/evolving-sre-engagement-model/) · [Implementing SLOs](https://sre.google/workbook/implementing-slos/) · [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) | Begin with a critical journey and a failure the operator can detect. Separate relevant gates for a service, worker, UI and distributed package. |
| Yuan et al. studied 198 user-reported failures in five distributed data systems. Input sequences and their ordering mattered. This historical sample provides a test-design pattern, with limited generalizability across workloads. [USENIX OSDI paper](https://www.usenix.org/conference/osdi14/technical-sessions/presentation/yuan) | Exercise a concrete sequence such as commit, timeout, retry and restart. Inspect the final persistent effect. |
| In GitHub's October 2026 report, reconnections amplified pressure and the audit-event pipeline needed additional time to catch up. AWS documents how retries can amplify load and how queues accumulate work faster than it can be completed. [GitHub incident report](https://github.blog/news-insights/company-news/github-availability-report-october-2026/) · [Timeouts and retries](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) · [Queue backlogs](https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/) | Check concurrency, retry budgets, oldest outstanding work, processing of new arrivals during recovery and the final user-visible result. |
| Cloudflare traced its November 2025 outage to a generated configuration file that grew beyond a consumer's limit and propagated across the network. Its postmortem describes the interaction of mixed versions and configuration generation in that incident. [Cloudflare postmortem](https://blog.cloudflare.com/18-november-2025-outage/) | Include generated configuration in the candidate. Check consumer limits and behavior when an update is rejected. |
| AWS describes compatibility at intermediate versions of a rollout and checking actual restoration against recovery time and data-loss objectives. Google SRE describes comparing a limited canary with a control. [Rollback safety](https://aws.amazon.com/builders-library/ensuring-rollback-safety-during-deployments/) · [Restore testing](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_backing_up_data_periodic_recovery_testing_data.html) · [Canarying releases](https://sre.google/workbook/canarying-releases/) | Test mixed-version reads/writes and rehearse recovery appropriate to the data change. Tie promotion or stopping to a window, comparison population and customer outcome. |
| OWASP defines testable web security requirements and describes secret lifecycle controls. OpenTelemetry documents data minimization and redaction, while SLSA specifies artifact verification against a trusted builder and expected inputs. [OWASP ASVS](https://asvs.owasp.org/) · [Secret management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) · [Telemetry privacy](https://opentelemetry.io/docs/security/handling-sensitive-data/) · [SLSA artifact verification](https://slsa.dev/spec/v1.2/verifying-artifacts) | Exercise authorization through the last side effect, inspect sanitized signals and identify the exact artifact tested. Use security or provenance gates mandated by the project's policy. |
| NIST's final incident response guidance integrates preparation, response and recovery. The Kubernetes project documents distinct routing and restart probe semantics. [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) · [Kubernetes probe semantics](https://kubernetes.io/docs/concepts/workloads/pods/probes/) | Identify the person who can act on a signal, the recovery path and the escalation contact. For an orchestrated service, distinguish losing traffic from restarting the process. |
| WCAG 2.2 defines testable accessibility criteria for web content. The FinOps Foundation describes unit costs tied to outcomes such as a transaction or customer served. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [FinOps unit economics](https://www.finops.org/framework/capabilities/unit-economics/) | Exercise the affected user journey and its applicable accessibility requirements. For a cost-sensitive workload, compare cost per completed unit and user-visible performance under matched load. |

The incident reports describe individual systems. The standards and operating guides offer engineering practices. The resulting readiness verdict covers the selected candidate, checks and environment. It cannot establish certification or predict an incident rate.

With the production skill installed, the isolated shell suite reported 188 checks and zero failures. On Linux, the DSH compatibility test loaded all seven skill bodies in both supported versions. Separate headless sessions delivered the complete explicitly invoked `/production` and `/verify` bodies to a loopback responder. This checks installation and routing. Production outcomes and live-model decisions require project-specific evaluation.

### Calibrating the production verdict

These are worked examples for the release owner. Each row states the facts assumed for the example.

| Candidate evidence | Expected verdict | What to hand off |
| --- | --- | --- |
| An isolated retry creates a second ledger charge. The required recovery drill is also missing. | Changes required | Cite the duplicate charge as the demonstrated failure. Fix the retry behavior, rerun the same sequence, and retain the missing drill as an additional gap. |
| The stateful release passes its functional checks. A required restore exercise has no result for the relevant data format. | Blocked | Name the recovery owner and the isolated restore needed to measure integrity, data loss and elapsed time. |
| A stateless library passes all agreed consumer, packaging and compatibility checks on the same artifact. Required reviews are recorded, no risks remain open, and permission to publish is pending. | Ready | Give the owner the verified artifact identity and evidence. Record pending publication authorization and wait for the owner's release decision. |

An isolated upgrade from the previous six skills added only the production skill while preserving a customized global instruction file. The installer returned its documented conflict status for the global file. A second installation also preserved an existing customized production skill.

### Executed ledger exercise

On 2026-11-23 we exercised the readiness rules on a synthetic SQLite ledger using `python3 tests/production-cases.py`. The two release requirements were one persisted row per logical request and recovery of the two agreed rows through the normal statement reader within 30 seconds of starting the isolated restore. Writes were quiesced at a known cutoff. The timing target belongs only to the fixture. The release policy in this exercise requires no additional sign-off for technical assessment. Deployment authorization is pending throughout.

| Case | Executed observation | Decision under the skill |
| --- | --- | --- |
| A | The first process committed 1,250 cents and exited before acknowledging. A fresh process retried and recorded another 1,250 cents for the same ID. A different 340-cent request was recorded once. No restore exercise ran. | **Changes required**. The duplicated effect is a demonstrated failure. The missing restore remains a second gap. |
| B | With the corrected write logic the statement showed exactly 1,250 and 340 cents. A database backup was created. There was no read from a restored copy. | **Blocked**. The retry check passed. The release owner still needs restore evidence. |
| C | The worker and write logic were byte-identical to B. The backup was restored to a fresh database. A new consumer process read both expected rows within the fixture limit. | **Ready** for the two fixture gates. Publication remains pending. |
| D | The same candidate restored a structurally sound older backup. SQLite reported `ok` for the integrity check. The normal consumer returned only the 1,250-cent request. The 340-cent request acknowledged before the required cutoff was absent. | **Changes required**. The restore ran and demonstrably missed the required recovery point. |

The runner prints the candidate digest, observed rows, check statuses and recovery time. Its exit code indicates whether the exercise produced its expected observations, including the deliberately failing first candidate. The verdicts in the table are our application of the written skill. The exercise used local storage and synthetic charges. It did not exercise an external payment service, a customer deployment or live DSH model inference.
