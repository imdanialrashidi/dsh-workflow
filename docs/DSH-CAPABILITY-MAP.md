# DSH capability map

Original profile survey on 2026-10-25 against the installed `@deepseek-ai/dsh` **0.2.1-rc.2** and the official repository at commit [`22ddee3`](https://github.com/deepseek-ai/deepseek-harness/commit/22ddee3792402c3e70ec5f86a63c3e3e895a2f60) (2026-10-23). DSH is a developer preview; re-verify before claiming support for another version.

## Workflow 0.4 compatibility

On 2026-12-12 the [compatibility test](../tests/dsh-load.mjs) ran on Linux with Node 26.13.1. Each runtime used a temporary home, an initialized `--large` project, a synthetic credential and a fixed loopback response.

| DSH version | Seven provider loads and scoped instruction checks | Headless sessions passed | Plain task message |
| --- | --- | ---: | ---: |
| `0.2.1-rc.2` | Passed | 13/13 | 5,554 bytes |
| `0.2.2-rc.5` | Passed | 13/13 | 5,791 bytes |
| `0.3.0-rc.1` | Passed | 13/13 | 5,791 bytes |

**Confirmed for local instruction loading.** At the project root, creating package rules did not change the baseline. Starting in the editor package included its own rule, local overlay and project instructions. Its sibling's marker and a heading from `docs/PLAN.md` were absent. Adding a nested `.git` marker excluded outer project instructions while retaining the global and inner rules. These assertions used the baseline loader. The 13 CLI cases per version used the same inputs as [Workflow 0.3](#workflow-03-compatibility) at the root.

The tests cover instruction delivery and direct invocations. They cannot establish autonomous skill selection, plan maintenance, compliance with instructions, behavior after compaction or the quality of generated products. The separate [tool experiment](#nested-project-instructions-in-a-large-workspace) used an earlier pack on one runtime.

## Workflow 0.3 compatibility

On 2026-12-12 we ran `node tests/dsh-load.mjs /path/to/directory-containing-node_modules` on Linux with Node 26.13.1. The [test](../tests/dsh-load.mjs) now models an absent optional execution host service and checks the requested service name. The headless CLI uses its own real context.

| DSH version | Seven provider loads and baseline order | Independent headless sessions passed | Plain task message |
| --- | --- | ---: | ---: |
| `0.2.1-rc.2` | Passed | 13/13 | 5,697 bytes |
| `0.2.2-rc.5` | Passed | 13/13 | 5,934 bytes |
| `0.3.0-rc.1` | Passed | 13/13 | 5,934 bytes |

**Confirmed for local headless requests.** Each version delivered the full descriptions and both instruction layers. The cases cover one plain task, seven individual invocations, a repeated name in a multi-skill request, a backtick-quoted mention, two Persian punctuation cases and a project override. The [responder](../tests/dsh-session.mjs) checks the selected bodies and absence of unrequested ones. It returns a fixed response. Other profiles, remote hosts and model judgment remain unverified. Compare message sizes within a version because the surrounding DSH text can differ.

### Nested project instructions in a large workspace

On 2026-12-12 we used the installed Linux `0.2.2-rc.5` headless CLI with Node 26.13.1 and Workflow 0.3 in five disposable sessions. A loopback responder returned fixed tool calls and text. Distinct markers in the root, billing and web instruction files, a billing local overlay and two ordinary text files let us distinguish seeing code from seeing instructions. The [upstream loader notes](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.2.2-rc.5/packages/context/agent-instructions/README.md) describe this distinction.

| Starting directory and action | Markers observed in outgoing task history |
| --- | --- |
| Root, then native `read` on billing twice and web once | Initially only the project root marker. The next request after reading billing included the billing rule, overlay and code. Reading web added the web rule and code. Billing markers remained in history. |
| Root, then `bash` running `cat packages/billing/example.txt` | Billing code appeared alongside the root marker. Neither billing instruction marker appeared. |
| Billing directory | The first request included root, billing and local overlay markers. |
| Billing directory with an oversized root file | With a root marker followed by 65,536 ASCII characters, the root marker was absent. Billing, overlay and a budget notice remained. |
| Billing directory with its own `.git` marker | The inner root and its overlay appeared. The outer project marker was absent. |

**Confirmed only for these five cases on this profile and version.** A marker establishes delivery, not model compliance. No edits, remote hosts, context compaction or real model selection were tested. The [large-project study](RESEARCH.md#large-projects-and-multi-session-work) informed the pre-edit check in Workflow 0.4.

## December 2026 routing experiment

On 2026-12-12 we compared the installed `0.2.2-rc.5` with [DSH 0.3.0-rc.1](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.1) on Linux with Node 26.13.1 and pack revision `cb887ce`. We installed the exact npm package `@deepseek-ai/dsh@0.3.0-rc.1` in a temporary directory with install scripts disabled. These observations concern the local filesystem and headless profile. The experiment predates the Workflow 0.3 test update above.

| Surface | Observation | Confidence and limits |
| --- | --- | --- |
| Repository compatibility test | [dsh-load.mjs](../tests/dsh-load.mjs) passed unchanged on `0.2.2-rc.5`. On `0.3.0-rc.1` the provider constructor threw `TypeError: ctx.inject is not a function` before listing skills. | **Confirmed test fixture incompatibility**. The test supplies a partial context. The new [provider constructor](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.1/packages/skill/skill-filesystem/src/index.ts) registers an optional execution host service. |
| Local provider with the fixture adapted | In a scratch copy, add `inject(keys) { assert.deepEqual(keys, ['execHosts']) }` to the test context. Leave the optional service absent. The seven loads, origin, rank, flags, baseline order and original headless assertions then passed on the new version. | **Confirmed for local roots**. The real headless processes used their own contexts. Remote hosts, Web, Desktop, subagent behavior and general compatibility remain unverified. |
| Initial routing information | Both catalogs included seven full descriptions and zero full `whenToUse` values. Replacing only those seven values with distinct markers left the catalog unchanged. The plain task contained no skill body. | **Confirmed on outgoing requests**. The [tool implementation](https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.3.0-rc.1/packages/skill/tool-skill/src/index.ts) projects name and description. Metadata available to a provider may be absent from the model's catalog. |
| Direct gestures | Each of the seven names alone delivered its complete body. A whitespace-delimited `/review` inside a sentence also invoked it. Backticks immediately surrounding the token or a trailing Persian comma (U+060C) prevented direct injection. The same token surrounded by spaces in a Persian sentence worked. | **Confirmed on both versions**. A plain-language model request could still load the skill later. No inference was involved. |
| Selection and precedence | The input `/build /verify /review /verify` followed by a task injected three bodies in first-seen order. A synthetic project `.dsh/skills/review/SKILL.md` replaced the user description and body for `/review`. | **Confirmed on both versions** for this collision and a single direct message. A name match alone cannot establish the origin of the instructions. |
| Scripted tool use | A loopback responder requested `skill` for build, verify and review in consecutive steps. The fourth task request included all three bodies. Two consecutive calls for verify in another session left two complete copies in the third request. | **Confirmed for short histories**. The responder chose the calls. Autonomous decisions, long-session compaction, provider caching and billed usage remain unmeasured. |

The [December research notes](RESEARCH.md#optimizing-skill-selection-and-delivery) describe the comparisons and proposed trials. At that revision, the standard test covered the narrower November scope below. For the extended experiment we adapted [the responder](../tests/dsh-session.mjs) in a temporary copy. We matched the original task text in user content, excluded unrelated requests, and counted the complete trimmed bodies from the source files in each matching request. Scripted responses used a single `skill` tool call per step followed by fixed text. No external model or account was used.

## November 2026 compatibility check

On 2026-11-22 the official npm `latest` tag resolved to `0.2.2-rc.5`. The newer CLI was installed at that exact version in a disposable directory with npm install scripts disabled. Upstream release information is available in the [DSH release notes](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.5).

| Surface | 0.2.1-rc.2 | 0.2.2-rc.5 | Evidence |
| --- | --- | --- | --- |
| Seven installed skill bodies, names, origin, rank and invocation flags | Passed | Passed | Real filesystem provider parsed every installed file and returned its source body. |
| Global and initialized project instructions in order | Passed | Passed | Real baseline loader rendered both complete files without truncation or omission. |
| Headless model-facing catalog and direct `/verify` and `/production` instruction injection | Passed | Passed | Separate headless CLI sessions sent both instruction layers, the catalog and their complete invoked skill to a loopback responder and returned its fixed answer. |
| Model chooses a skill, interprets a verdict or honors a denial | Unproven | Unproven | The responder returns a fixed text reply. It exercises transport and instruction delivery without inference. |
| Customer deployments and production outcomes | Unexecuted | Unexecuted | Assess these in the owning release environment. |

Reproduce with `node tests/dsh-load.mjs /path/to/directory-containing-node_modules`. The arguments point to the installation under test. The script creates its own temporary project and DSH home and reads no user credentials. Version-specific profile defaults and tools in the table below come from the October survey unless explicitly retested.

Status meanings:

- **Confirmed** — verified in installed package source/docs, official documentation, live runtime configuration, or a direct call to the installed package API. This does not imply an end-to-end model test.
- **Unverified** — supported by documentation or static inspection but not exercised in a running session.
- **Unavailable** — not present in the default installation or not reachable from the current session.

## Capabilities

| Capability | Verified behavior and evidence | Design implication | Status |
| --- | --- | --- | --- |
| DSH home resolution | `$DSH_HOME`, else `~/.dsh`; `$DSH_AGENTS_HOME`, else `~/.agents`. Blank environment values are ignored. [home-paths README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/util/home-paths/README.md) | Resolve the installer target the same way; allow an explicit `--dsh-home` for isolated tests. Never touch credentials, profiles, sessions, or storages. | Confirmed, source and docs |
| User-global instructions | `$DSH_HOME/AGENTS.md`, then `$DSH_AGENTS_HOME/AGENTS.md`. Both are injected as a bounded baseline. [agent-instructions README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/context/agent-instructions/README.md) | Install the workflow's global instructions at `$DSH_HOME/AGENTS.md`. Keep them short. | Confirmed by loader and headless request for the baseline files |
| Project instructions | Nearest ancestor containing `.git`; every existing `AGENTS.md`/`CLAUDE.md` from project root to cwd, broad to specific; `AGENTS.local.md`/`CLAUDE.local.md` overlays; nested files discovered after a successful first-party `read`/`write`/`edit` reaches a deeper directory. Duplicate content is collapsed; changes/removals are announced. [README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/context/agent-instructions/README.md) | The root project template is enough as an entry point; no need to create `CLAUDE.md` or copy global rules into every directory. Update nested instructions only when a subtree needs different rules. | Confirmed by loader and headless request for the baseline files |
| Instruction budget | Configured `maxBytes` is 65,536 in the Web profile's `agent-instructions` row. In 0.2.1-rc.2, the user-global and project chains are budgeted separately (at most twice the value in one baseline). Broader files are omitted before the most-specific file is truncated. [config.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/context/agent-instructions/src/config.ts) | Keep global instructions under a few kilobytes. Do not treat the budget as permission to write a giant file. | Confirmed, runtime config dump and source |
| Skill roots and precedence | Rank 100 `<project>/.dsh/skills`, 200 `<project>/.agents/skills`, 300 custom dirs, 400 `$DSH_HOME/skills`, 500 `$DSH_AGENTS_HOME/skills`. Project root is the nearest `.git` ancestor. [skill-filesystem README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md) | Install user skills at `$DSH_HOME/skills/<name>/SKILL.md`. A same-name project skill shadows the global one. | Confirmed, source and live config |
| Skill format | Directory bundle `<name>/SKILL.md` or flat `<name>.md`; only one directory level deep. YAML frontmatter requires `name` and `description`; optional `whenToUse`, `metadata`, `disable-model-invocation`, `user-invocable`. Name must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Every load re-reads the body. [skills subsystem](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md) | Seven skill directories with one `SKILL.md` each. Keep bodies self-contained because only the skill file is installed. | Confirmed, DSH parser |
| Skill invocation | DSH injects a model-facing catalog and exposes the `skill` tool. A whitespace-bounded `/name` token in direct user input invokes a user-invocable skill. These are not generated slash-command files. [tool-skill README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/tool-skill/README.md) | Document `/quick-fix`, `/spec`, etc. as skill names. Rely on the catalog and tool; do not ship command files. | Confirmed for all seven direct invocations in headless requests. Autonomous model selection untested |
| Skill reload | Chokidar watches existing roots; first-party `write`/`edit` invalidates synchronously. New, renamed, and deleted skills reach the next catalog without restart. Global instructions are not continuously watched; resume reconciles the baseline. | A new session is the safe default after installation. Skill file edits can appear without restart. | Confirmed, source; live reload unverified |
| Native tools | The current session exposes filesystem, shell, search, web, todo, goal, schedule, presentation, skill, and subagent tools. The exact set is composition-dependent. [tool catalog](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/tool-catalog.md) | Use native tools. Do not add MCP servers or plugins for functionality already available. | Confirmed, live session and docs |
| Subagents | `subagent` starts a fresh in-process child that does not see the parent conversation; `subagent_fork` seeds a child from completed history. Starts are asynchronous and return a child id; completion arrives as a notice. Default delegation depth is 1. [tool-subagent README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/subagent/tool-subagent/README.md) | Use `subagent` for fresh-context review, only when independent work adds value. Never require subagents for every task. | Confirmed, live session and docs |
| Permissions | Approval policies `ask` and `never`; `ask` fails closed when no answerer exists, while `never` rejects approval-requiring actions deterministically. Sandbox modes `read-only`, `workspace-write`, `danger-full-access`; default presets pair `workspace-write`+`ask` and `danger-full-access`+`never`. [approval](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/approval.md), [sandbox](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/sandbox.md), [presets](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/permission-presets.md) | Never claim approval or add instructions that bypass it. Report denied work as blocked. Prefer the narrowest sandbox. | Confirmed, docs and runtime policy |
| Configuration and profiles | Profiles live at `$DSH_HOME/profiles/<name>` with `cordis.patch.yml` and a package manifest; user patches also exist at `$DSH_HOME/cordis.patch.yml`. Profiles are composed bundles. [CLI README](https://github.com/deepseek-ai/deepseek-harness/blob/master/apps/cli/README.md) | The installer must not modify profiles or `cordis.patch.yml`. Installation is file-based, not plugin-based. | Confirmed, docs and filesystem |
| Browser automation | Human sidebar browser is a client UI feature (disabled by default in Web). Optional experimental browser-use providers (Playwright MCP, Chrome DevTools MCP, Stagehand) exist upstream, but are not installed or enabled in this environment and expose no browser tool in the current session. [browser-use subsystem](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/browser-use.md), [sidebar browser README](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-sidebar-browser/README.md) | Do not require browser verification. Run the project's own browser tests when they exist and the tool is available; otherwise mark the check unexecuted. | Unavailable by default; upstream optional |
| Review reference | Anthropic's code-review article describes layered checks, verified findings, risk-tiered human review, noise measurement, diff-only re-review, and a round cap. [Article](https://claude.dev/blog/solving-code-review-at-anthropic/) | Require evidence, validate important findings, cap repairs at two rounds, and re-review only new changes. | Confirmed, source article |
| Harness engineering reference | OpenAI's article describes a short `AGENTS.md` as a map, structured repository docs, mechanical checks, feedback loops, and invariant enforcement. The original URL returned HTTP 403; content was retrieved through a text mirror on the same date. [Article](https://openai.com/index/harness-engineering/) | Keep the global file short, use a small project docs set, discover real commands, and prefer enforceable checks over prose. | Secondary retrieval; treat claims with caution |
| GitHub Actions | GitHub recommends full-length commit SHAs for third-party actions and least-privilege workflow permissions. [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use) | Pin checkout to an immutable SHA, grant only `contents: read`, and run no secrets. | Confirmed, official docs; CI not executed here |

## Runtime observations

Collected locally on 2026-10-25 without model calls:

```text
npx @deepseek-ai/dsh --version
0.2.1-rc.2

npx @deepseek-ai/dsh --profile web --dump-config
- id: agent-instructions
  config:
    maxBytes: 65536
- name: '@deepseek-ai/dsh-skill'
- id: skill-filesystem
- id: tool-skill
```

The live session exposed the `skill`, `subagent`, and `subagent_fork` tools, and no browser tool.

### Direct package-API checks

These checks exercised the installed DSH package code directly, without a model or a network request:

- Installed the six skills into a temporary `$DSH_HOME`, constructed the exported `FileSystemSkillProvider` with `watch: false`, and loaded every skill. All six parsed as `user-dsh` at rank 400 with their description, `whenToUse`, instruction body, and a directory resource base. This confirms the installed directory layout and frontmatter against the real provider.
- Built a temporary `$DSH_HOME`, `$DSH_AGENTS_HOME`, project root, nested directory, and local overlay, then called the exported `loadBaselineInstructions` with `maxBytes: 65536`. The rendered baseline contained `$DSH_HOME/AGENTS.md`, `$DSH_AGENTS_HOME/AGENTS.md`, `AGENTS.md`, `sub/AGENTS.md`, and `sub/AGENTS.local.md`, in broad-to-specific order. This confirms the paths and precedence used by the installer and project template.

The October checks covered the package APIs. The November headless test added direct `/verify` and `/production` requests. The [Workflow 0.3 check](#workflow-03-compatibility) covers all seven direct invocations.

## Research limitations

- The loopback session verifies transport and explicit skill injection. Model judgment, autonomous skill selection and the other UI profiles remain unverified by that test.
- The OpenAI article's canonical URL returned HTTP 403. The text used for this research came from `https://r.jina.ai/https://openai.com/index/harness-engineering/`, a third-party text mirror. No claim in this repository depends on an unverified detail from it.
- On 2026-11-23, GitHub-hosted Ubuntu and macOS runners each passed the 188 repository checks, including installer and initializer behavior. [GitHub Actions run 45136810552](https://github.com/imdanialrashidi/dsh-workflow/actions/runs/45136810552)
- The DSH loader and headless session checks ran on Linux. DSH model behavior on macOS and Windows remains unverified.
- DSH's developer-preview status means paths, defaults, and tool names can change. The capability map must be updated with evidence when they do.
- OMP conventions, Claude Code slash-command files, and other harness-specific mechanisms were not assumed or tested. The only invocation mechanisms documented here are DSH's skill catalog, `skill` tool, and `/name` user gesture.
