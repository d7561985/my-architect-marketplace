# my-architect-marketplace

Official plugin marketplace for **[My Architect](https://my-architect.app)** — visual architecture diagrams with AI integration via MCP. Works in Claude Desktop, claude.ai, Cowork and Claude Code.

Install once and you get:
- The `myarchitect` skill — Claude proactively tracks deferred items, caveats, and known issues as my_architect backlog nodes, and asks before making ambiguous priority calls.
- The My Architect MCP server (`https://my-architect.app/mcp`) — you sign in once with Google; no API key.

**Claude Desktop, claude.ai, Cowork:** Customize → Plugins → Add → Add marketplace → `d7561985/my-architect-marketplace` → install **my-architect** → on its **Connectors** tab press **Connect**. The plugin then also appears in Claude Code signed in with the same account. The Claude Code-only steps follow below; see [the plugin README](plugins/my-architect/README.md) for details.

---

## Prerequisites

1. A My Architect account at [my-architect.app](https://my-architect.app).
2. Claude Desktop, claude.ai, Cowork, or Claude Code (CLI or IDE extension).
3. A browser to sign in once. No API key and no Node.js are needed for the MCP server.

---

## Install

### 1. Add the marketplace and install the plugin

In Claude Code:

```
/plugin marketplace add d7561985/my-architect-marketplace
/plugin install my-architect@my-architect-marketplace
```

### 2. Sign in

Run `/mcp`, choose `my-architect` and **Authenticate**. Your browser opens my-architect.app: sign in with Google and press **Allow**. No key to copy or store.

Claude Code keeps the sign-in and refreshes it; you sign in again only after about a month without use or after disconnecting the app in My Architect settings.

Need an API key instead (CI, headless `claude -p` on a machine where nobody can sign in)? Add the server yourself with the key in a header:

```bash
claude mcp add --transport http my-architect-key https://my-architect.app/mcp --header "Authorization: Bearer $MCP_API_KEY"
```

The plugin's own server cannot use a key: Claude Code turns off its OAuth sign-in for any server that sends a fixed `Authorization` header.

### 3. Verify

```
/mcp
```

You should see `my-architect` listed and connected. The skill `myarchitect` becomes available automatically — Claude will load it when surfacing deferred items, closing features, or asked about the backlog.

### 4. Connect your repository to a project

Open the repository you want to track and run:

```
/my-architect:init
```

You do not need to look up a project ID. The agent checks for a saved project link first. If none exists, it lists your actual projects and asks:

> This repository has no selected Architect project yet. Which existing project should it use, or would you like to create a new one?

Choose an existing project, or provide a name and hierarchy for a new one. You can also defer setup. A single available project is still a choice; the agent does not assume it belongs to this repository. If you already chose a project or requested creation, that decision is reused.

The agent verifies the project and saves the link locally in `CLAUDE.md` and, when traceability tooling is configured, `.architect/traceability.json`. Future sessions reuse it. It then configures synchronization, permanent tests and CI, and adds three short marked blocks to the project's rules file: owner decisions, working practices and architecture principles (clean architecture, SOLID, KISS, DRY, YAGNI, TDD). The principles block is yours: the agent fills it in together with you, and running init again never adds it twice or changes what you wrote. A newly created empty project can be linked successfully while traceability remains incomplete; the agent reports what is missing without creating sample requirements to hide it.

An authentication or network error leads to connection guidance, not another project. Conflicting saved project IDs require a choice before any switch. This is a local repository link, not a server-side Git integration. See the [setup workflow](plugins/my-architect/skills/myarchitect/references/setup.md) for the agent's exact procedure.

---

## What's in the plugin

```
plugins/my-architect/
├── .claude-plugin/
│   └── plugin.json     # MCP server config + plugin metadata
├── commands/           # slash commands (auto-discovered)
├── agents/             # subagents (auto-discovered)
├── hooks/
│   ├── hooks.json      # SessionStart context + PostToolUse closure/scan reminder
│   ├── code-graph-context.sh
│   └── architect-health.sh
├── scripts/            # reusable init + standalone project traceability runtime
├── tests/              # executable traceability regressions
└── skills/
    ├── myarchitect/
    │   └── SKILL.md    # Proactive backlog tracker skill (source of truth)
    ├── recursive-context/
    │   └── SKILL.md    # RLM discipline for oversized inputs + code-graph recipes
    └── design/
        └── SKILL.md    # Architecture-aware design sessions (fork of superpowers:brainstorming)
```

**MCP server (auto-configured):** the remote server `https://my-architect.app/mcp`; Claude Code signs in with OAuth. A My Architect connector you added on claude.ai uses the same URL, so it does not appear twice.

**Commands** (type `/my-architect:<name>`): **init** (install or repair project traceability, verify tests/CI and add the missing rule blocks, including the architecture principles, to the project's rules file), **feature** (author permitted work with minimal useful decomposition, product links and requirements), **next** (claim an eligible epic, then work within its scope), **progress** (status + routing), **doc** (author/update a node's source-of-truth doc), **reconcile** (sweep draft nodes against the codebase, close what shipped), **design** (address actual design uncertainty within the authorized scope and keep one project canon), **initiative** (evaluate an undecided initiative or record its authorized value case), **bo-review** (read-only Business-Owner review of an epic).

**Agents** (dispatched by the commands/skill, run in their own context): **feature-author** (prose → spec'd feature node, the engine behind `/feature`), **reconciler** (verify drafts against code, close what shipped — with evidence), **debt-scanner** (scan a closed feature + commit + chat for deferred/caveat/known-issue items and file them), **progress-auditor** (read-only status audit with drift flags).

**Traceability (1.19.0):** `/my-architect:init` installs project synchronization, requirement coverage, and local instructions. Architect owns issue text and status; repository indexes are generated from it. Before closing work, Trace requires a permanent test declaring its requirement, a demonstrated failing mutation, and the gate running in CI. Proven requirements receive explicit `done`; `approved` means approved, not implemented. The agent closes an issue only when all linked elements are complete: requirements/ordinary nodes are `done`, managed epics have explicit `delivered: true`. Raw legacy status does not override delivery; partial solutions stay open. The API can store an invalid closure; `validate_project` reports it as an error. Issue updates, index refresh and validation happen in the same turn. These capabilities require compatible backend/MCP issue tools and the explicit requirement `done` status; check the connected tool schema. Project commands live in local `CLAUDE.md`; see [the traceability reference](plugins/my-architect/skills/myarchitect/references/traceability.md).

**Check passport (3.6.0):** a green check is a claim, and the passport shows what stands behind it. When a mistake costs money, data, access or the main path, or when a person checks by eye, by ear or on a device, the agent fills eleven lines. Seven come before the run: the promise, the rule with its version, the kind of check (where the mistake would be seen), the conditions another person can repeat, the expected result counted from the rule, who is right if the two differ, and a fault planted on purpose next to a control on a known-good case. Four come after it: the actual result, proof others can open, runs with build, date and place, and a second checker who tries to refute the result. Eight questions decide whether a finished "passed" holds, does not hold or is not proven. "Passed", "passed in part", "only measured" and "not run" stay different facts, and only the ones the server has an outcome for become verification records. A red check is sorted before anyone files a defect: already known, the environment, the check itself, an open question about the rule, or the product. Ordinary tests and small edits need no passport. See [the reference](plugins/my-architect/skills/myarchitect/references/check-passport.md) with one passport filled in completely.

**Hooks:** narrowly scoped.
- `PostToolUse` on the `complete_task` MCP tool — reminds Claude to finish requirement/issue/index synchronization and validation, then run the debt-scan pass. Scoped to that one tool; nothing fires on unrelated turns.
- `SessionStart` architect health — reports missing synchronization, coverage or CI wiring, and completed requirements alongside an empty issue registry. It recognizes project MCP/traceability configuration or explicit tracker-use declarations in `CLAUDE.md`, such as `Use my_architect to track project work.`, `my_architect MCP project <id>`, or `my_architect pid: "<id>"`. A bare name, comparison, reference to another repository, or quoted/fenced example is insufficient. Healthy and unrelated projects produce no output. The hook names `/my-architect:init`, which reuses a confirmed link or guides project selection/creation and local setup. Detection does not resolve a project ID, call MCP, or perform repairs.
- `SessionStart` code-graph context — if the project root has `graphify-out/graph.json`, the session starts already knowing the index exists, when it was built, whether it is `fresh` or `STALE` relative to HEAD, and the composition rule (graph → verify against live files → Workflow/agents for what the graph cannot know). **No graph → the hook prints nothing**, so non-graphified projects pay zero. This exists because a skill description cannot express "fire when `graphify-out/` exists": only skill *descriptions* are in context at decision time, and checking the disk requires already deciding to look. A fact in context cannot be forgotten; a trigger has to be remembered.

**Skill `myarchitect`:** triggers when you (or Claude) say "deferred", "known issue", "caveat", "not yet wired", "to be tested when…", "could improve later", or after closing a feature. Encodes the workflow:
- Resolve the project through safe intake/Setup, discover affected product capabilities globally, then read the required addressed context on a fresh snapshot.
- Closing work → Trace → ordinary child `complete_task` or managed epic review/delivery → proven requirements explicitly `done` → fresh issue links → close issues only when every closing element is complete → sync index → validate → scan commit/chat for surfaced gaps.
- Each gap → de-dup → record the actual issue or authorized work with sourced placement and product links; preserve unknown release/priority rather than inventing it. Verify each write.
- Routine sourced decisions stay with the agent inside authorized scope. Ask only for unresolved goal, semantic conflict, material scope/priority/UX tradeoff or authority; pause the dependent action while independent work continues. Assessment-only stays read-only.

**Skill `design` (design sessions):** uses global product discovery and complete addressed current/base/proposed context. The agent chooses a proportionate explanation, diagram and plan, reuses applicable decisions and asks about real unresolved product choices. Specs follow one project canon with a Source summary on the work node; simple work does not require a separate plan file. The skill is derived from `superpowers:brainstorming` v5.1.0 (MIT), but external planning/testing skills are optional extensions.

**Skill `practices` (general working practices):** triggers when sizing, planning or reporting work, asking the owner a decision, calling something done, stating that something exists or not, giving numbers, designing how free-text human input is handled, changing production or recording a lesson ("запомни", "lesson learned"). Practices that recurred across many projects, written without personal or project details: task size and pace (including a one-line deadline and first show for work over ~2 h, and naming who pays before paid calls), questions and messages to the owner, verification and acceptance, facts and numbers, architecture. A new lesson or rule is routed by level — general practice, personal, project or tool — proposed in one line and written only after the owner's yes; a rule repeated in two or more projects is proposed for the plugin. `/my-architect:init` adds to the project's rules file a short marked block that points to this skill; the project's own architecture principles live next to it. Project rules have one canon, `AGENTS.md` tracked by git, which `CLAUDE.md` imports with `@AGENTS.md`, so Claude Code and Codex read the same rules. Personal rules live in one file in the user's private repository; `/my-architect:personal-rules` shows the change and, after a yes, copies them into the instruction files of Claude Code and Codex inside a marked block. Paired evals (`skills/practices/evals/`) compare behaviour with and without the skill.

Дополнительные инструкции в проектный `CLAUDE.md` (имеют высший приоритет и усиливают выбор нужного skill'а). Строку `pid` ниже агент сохраняет при `/my-architect:init`; вручную искать ID не требуется:

```
- Дизайн-сессии: skill my-architect:design (не superpowers:brainstorming); спеки дизайна — доками на узлах my_architect.
- Планы имплементации: по сложности задачи; один канон и связанный Source на ноде, без дублирующего полного текста.
- my_architect pid: "<your-pid>"
```

Если установлено много плагинов и описания skills обрезаются (проверьте `/doctor`) — поднимите бюджет описаний: `"skillListingBudgetFraction": 0.02` в settings.json.

---

## Workflow defaults in 2.0.0

This is a major release because the decision rubric and authoring defaults change. Agents autonomously maintain authorized product/work links and sourced classification; they no longer request approval for every routine placement or repeated design step. One outcome may use one work node when the live preset supports it. Event Storming, WBS and USM are chosen for actual uncertainty or usefulness, rather than created for every epic. Existing nodes and IDs are preserved.

TDD/Trace now includes its own test-first procedure; missing `superpowers` skills alone do not block implementation. Project-specific TDD, permanent regression tests, requirement links, CI and evidence obligations remain. Read-only scope, real product decisions, account policy/review holds, claims, current/proposed, CAS, exact retries and migration history are unchanged. This release does not automatically migrate projects, remove old work or establish cost savings. Behaviour trials and runtime verification must be reported separately from static guidance checks.

## Updating

When a new plugin version is released, pull it manually:

```
/plugin marketplace update my-architect-marketplace
/plugin update my-architect
```

The plugin's MCP launch command requests `@my-architect/mcp@latest`. Restart the session or reconnect MCP after updating, then verify the connected tools. Updating the plugin does not deploy the backend; traceability requires the compatible server capabilities listed below.

For each existing project, open its repository in Claude Code and run:

```
/my-architect:init
```

This command guides the agent through the actual project's configuration, existing index, tests and CI, then synchronizes real Architect data and verifies the full gate with intentional failure checks. For HTTP synchronization, supply `MA_API_URL` from the configured MCP connection and any required `MCP_API_KEY` through the shell environment; the MCP child process does not export its environment back to the shell. A complete JSON export from Architect is also supported.

Project files are preserved by the installer: an existing `.architect/traceability.mjs`, configuration and marked `CLAUDE.md` block are not overwritten. The agent must inspect and update them when needed. There is no runtime version/hash drift check or automatic migration of custom index formats. Existing indexes must retain every previous requirement ID during migration. A silent health hook confirms only the checks it performs; it does not prove that a project's runtime is current or that hosted CI and branch protection passed. See [the init workflow](plugins/my-architect/commands/init.md) for the complete procedure.

The product catalog pilot separates permanent product features from delivery nodes. Catalog v2 supports nested product areas, one primary area per feature, and project-specific aliases/tags. The agent searches globally with `search_product_features` regardless of the selected UI category, then reads the candidate's original requirements and sources; moving a feature preserves its ID and links.

Init verifies remote support with `get_product_catalog`. Its normalized `catalog.schemaVersion: 2` is separate from `remoteSchemaVersion`: v1 reads can normalize without mutation, but an old or unknown remote format must stop v2 writes. A local tool name or plugin update does not establish backend support. On a verified compatible backend, the agent preserves all unrelated entries in a complete replacement using the fresh expected revision; a search page is not a replacement payload. Failed reads stop catalog writes while independent traceability work can continue. See [catalog guidance](plugins/my-architect/skills/myarchitect/references/product-catalog.md).

Epic flow adds a shared queue with explicit claims, waits, review and delivery. The agent verifies the remote flow capability, claims authorized eligible work atomically, and selects children with the current `scopeEpicId`, `claimId` and `assignee`. Compact projections have bounded detail/history reads; they are not full snapshots. Unknown command outcomes use the exact saved operation request, while catalog replacement keeps its separate read-and-compare rule.

On a compatible backend, `get_epic_flow_capabilities` reports whether the current credential can confirm delivery. A verified MCP key establishes an automation identity; an ordinary browser request or an `actor` string does not establish account approval. Confirmation still requires a recorded policy and current review with checks for its criteria. Policy acceptance and structured decision answers use the explicit authenticated account action; MCP cannot self-accept them. Account authentication does not prove physical human presence, and this transport does not verify external evidence content. Init does not invent policy or enroll epics. See [epic-flow guidance](plugins/my-architect/skills/myarchitect/references/epic-flow.md) and the [historical evaluation record](plugins/my-architect/skills/myarchitect/evals/EPIC_FLOW_RESULTS.md).

Every first-time or unknown legacy-project intake starts with safe discovery **before** ordinary setup/project GETs that can repair old storage. The [write-route boundary](plugins/my-architect/skills/myarchitect/SKILL.md#граница-обычной-записи-и-adoption) distinguishes new authorized work in an already understood, mapped scope (ordinary catalog CAS) from mapping inherited unclassified or unlinked sources (scoped adoption through a migration package). Valid v2 data, a small task or an obvious classification does not waive the package; missing capability leaves dependent mapping pending while independent work continues. A new explicitly proposed feature lacking current behavior does not itself trigger migration. The agent derives product-specific areas and mappings from sources; no preapproved taxonomy or separate migration command is required. Compatible v2 capability supports automation review of the exact package, preserving legacy/account-session review and account reject/defer holds. The [migration adoption workflow](plugins/my-architect/skills/myarchitect/references/migration-adoption.md) continues through current/proposed specifications, active work, scoped context and residuals. Catalog verification alone is not completed adoption or product delivery. `/my-architect:migrate` enters this route; `/init` does not expand the authorized scope.

The `my-architect-mcp local-migration` subcommand preserves an explicitly declared local source directory offline, with a saved operation ID, status recovery and exact isolated restore verification. It never uploads local files or treats a selected audit record subset as full acquisition. Agents inspect its actual capability; neither plugin version nor the existing MCP bin proves local support. Capability probing uses closed stdin and a bounded timeout because older bins can ignore the subcommand. A complete raw root still leaves other roots, semantic reconciliation and taxonomy decisions open. See [local source guidance](plugins/my-architect/skills/myarchitect/references/local-migration-sources.md).

---

## Configuration

| Env var | Required | Default | What it controls |
|---|---|---|---|
| `MCP_API_KEY` | no | — | API key for the traceability sync script and for a server you add yourself with `--header`; the plugin's server signs in with OAuth |
| `MA_API_URL` | no | `https://my-architect.app` | Backend URL for the traceability sync script (not the MCP server) |

---

## Troubleshooting

**`/mcp` shows my-architect as needing authentication.**
Choose it and **Authenticate**, then sign in with Google in the browser and press **Allow**. If you disconnected the app in My Architect settings, authenticate again.

**Plugin install fails with "marketplace not found".**
Confirm the marketplace is added: `/plugin marketplace list`. Re-add if missing: `/plugin marketplace add d7561985/my-architect-marketplace`.

**Skill doesn't load when expected.**
The skill description triggers on specific phrases (deferred, known issue, caveat, etc.). You can force-load it with `/myarchitect` or check `/skills` to confirm it's installed.

---

## Compatibility

The declared plugin host is **Claude Code 2.0+** (CLI or IDE extension). This marketplace does not declare a tested Codex, Cursor or Gemini plugin installation contract. Reading these skill files in another agent is distinct from loading the plugin's commands, hooks, agents and MCP configuration in that host.

Baseline workflows require `@my-architect/mcp` ≥ 1.5.0. Traceability requires ≥ 1.8.0 plus a backend exposing issue tools, `closes`, explicit requirement `done` and issue validation. Product Evolution workflows were released in plugin 1.22.0 and MCP 1.9.0. Plugin 2.0.0 changes agent defaults without requiring a new API or schema: inspect existing capabilities and authority. MCP 1.9.2 aligns the catalog tool description with delegated routine classification; this wording correction is not a reason to reject otherwise compatible 1.9.1 APIs. Package versions alone do not establish support in the connected backend or authority for the current credential: inspect actual capabilities before using the catalog, queue, evolution or migration protocols.

| Client/provider combination | Supported behavior and boundary |
|---|---|
| Existing plugin 1.21.0 or older MCP/backend without the new tools | Existing legacy workflows only. Missing tools, 404 or a failed read do not mean an empty catalog/queue or permission to bypass managed work. New workflow instructions require a compatible plugin and runtime/backend. |
| Compatible plugin + new reader + catalog schema v1 | Normalize the read to v2 without rewriting source bytes/revision; retain `remoteSchemaVersion`. A remote v1 response does not authorize a v2 write. |
| Compatible plugin + v2 catalog provider | Global discovery, nested areas, stable IDs and full-replacement CAS writes after a successful supported read; never replace the catalog with a search page. |
| Old strict v1 catalog reader + v2 data | Explicit unsupported-format failure; no lossy downgrade. Compatibility is not a promise that arbitrary historical clients safely roundtrip new data. |
| Compatible server + flow/evolution capabilities | MCP automation confirmation or explicit authenticated account action only as advertised and allowed by accepted policy. Ordinary cookie requests and actor strings do not create account authority. Claims, review baselines and exact operation replay remain required. |
| Browser/local provider | Supported local catalog/evolution/context reads use their provider contracts. Offline mode has no authenticated automation/account verifier. Server migration packages require the server provider; a matching local project ID must not select a remote project. |
| Unknown/future or malformed catalog, flow or evolution sidecar | Preserve the payload and stop dependent reads/writes visibly. Full legacy transfer must stop before destination writes if it cannot preserve the sidecars and history. An absent supported sidecar is distinct from an unreadable one. |

Complex briefs use [bounded source coverage review](plugins/my-architect/skills/myarchitect/references/context-coverage-review.md): a supported fresh reviewer, one source-backed repair and independent preservation verification. An unavailable host route, missing source, conflict or exhausted limit stays explicit; it does not become a successful review or a mandatory human approval. The portable procedure and the Claude agent wrapper are separate from registration in other hosts. A successful check of one task does not establish universal completeness or lower cost.

These are capability and data-preservation contracts, not a version-only rollout guarantee. Package validation is separate from an installed-host workflow smoke, and neither establishes production deployment. See [product evolution](plugins/my-architect/skills/myarchitect/references/product-evolution.md), [epic flow](plugins/my-architect/skills/myarchitect/references/epic-flow.md), and [migration package](plugins/my-architect/skills/myarchitect/references/migration-package.md) for the current protocols and limits.

---

## Versioning

This plugin uses semantic versioning. The current version is in [`plugins/my-architect/.claude-plugin/plugin.json`](./plugins/my-architect/.claude-plugin/plugin.json). See [CHANGELOG.md](./CHANGELOG.md) for release history.

---

## Maintaining this repository

This repo is a Claude Code plugin marketplace — a thin distribution layer. There is one plugin (`my-architect`) with four skills (`myarchitect`, `recursive-context`, `design` and `practices`), commands, agents, hooks and project traceability scripts. The skill content (`SKILL.md`) lives here as the **single source of truth** — do not maintain copies in `~/.claude/skills/` or in the private product repo.

### Repo layout

```
.claude-plugin/marketplace.json          ← marketplace manifest (owner, plugin list)
plugins/my-architect/
├── .claude-plugin/plugin.json           ← plugin manifest + mcpServers config + version
└── skills/myarchitect/SKILL.md          ← skill source of truth
directory/my-architect/                  ← generated edition for the Anthropic plugin directory (no hooks or scripts)
scripts/build-directory-edition.mjs      ← builds it: node scripts/build-directory-edition.mjs [--check]
CHANGELOG.md                             ← release history (semver)
README.md                                ← user-facing docs (this file)
CLAUDE.md                                ← guidance for Claude when editing this repo
```

### Release workflow

When changing the skill or plugin config:

1. **Edit** the relevant file (`SKILL.md`, `plugin.json`, etc.).
2. **Bump `version` in `plugin.json`** — semver:
   - **patch** for typos, doc fixes, non-behavioural tweaks
   - **minor** for new triggers, additional workflows in the skill, new MCP tools surfaced
   - **major** for breaking changes in the decision rubric, removed workflows, or MCP config that breaks existing installs
3. **Add a CHANGELOG entry** — date + bullets under a new `## [X.Y.Z] — YYYY-MM-DD` heading.
4. **Validate locally:**
   ```bash
   node --test plugins/my-architect/tests/traceability.test.mjs
   claude plugin validate plugins/my-architect
   claude plugin validate .
   git diff --check
   ```
5. **Commit** with a message like `chore: release v<X.Y.Z>` summarising the change.
6. **Tag the release** — Claude Code's CLI verifies that `plugin.json` and the marketplace entry agree:
   ```bash
   claude plugin tag plugins/my-architect
   git push --follow-tags
   ```
   This produces a tag of the form `my-architect--v<X.Y.Z>`.

Users pick up the new version via `/plugin marketplace update my-architect-marketplace` followed by `/plugin update my-architect`.

### Adding a new skill (future)

```bash
mkdir -p plugins/my-architect/skills/<new-skill-name>
$EDITOR plugins/my-architect/skills/<new-skill-name>/SKILL.md
```

`SKILL.md` must start with YAML frontmatter `name:` + `description:`. Bump plugin version (minor) and add a CHANGELOG entry. Skills are discovered automatically — no plugin.json edit needed unless you also need to add commands/hooks/agents.

### Coordinating with the private product repo

The MCP server (`@my-architect/mcp`) lives in the private product repo and is published to npm. Changes there can affect this plugin:

- **New MCP tool added** — consider updating `SKILL.md` to mention it where useful.
- **MCP env vars renamed** — update `mcpServers.env` in `plugin.json` and bump major version (breaking change for existing installs).
- **MCP API changes** — verify the workflows in `SKILL.md` still match (`get_project_context`, `complete_task`, `bulk_update_nodes`, etc. are referenced by name).

Conversely, when the install instructions change here, update `packages/mcp/README.md` in the product repo to match.

### What not to do

- **Never put `MCP_API_KEY` (or any user token) in `plugin.json` or this repo.** It comes from the user's shell env. The repo is public.
- **Don't reference the private product repo path** in `SKILL.md` — the skill must work for any user, not just this maintainer.
- **Don't skip `claude plugin validate .`** before push. Invalid manifests break installs silently for everyone.

---

## Background & deep dives

A 10-part engineering series on how My Architect was designed and built — the architecture decisions behind the MCP server and skills in this marketplace.

- [Giving an AI agent memory and a plan](https://harupa.pro/articles/my-architect-1-pamyat-dlya-agenta.html)
- [An architecture with no database](https://harupa.pro/articles/my-architect-2-arhitektura-bez-bazy.html)
- [A planning model that makes agents think like architects](https://harupa.pro/articles/my-architect-3-model-planirovaniya.html)
- [The agent's working loop](https://harupa.pro/articles/my-architect-4-rabochiy-cikl-agenta.html)
- [Shipping skills and MCP via the Claude Code marketplace](https://harupa.pro/articles/my-architect-5-marketplace.html)
- [The human side — WBS, Building Blocks and the User Story Map](https://harupa.pro/articles/my-architect-6-storona-cheloveka.html)
- [Obsidian vs Claude Code docs vs OpenClaw](https://harupa.pro/articles/my-architect-7-obsidian-openclaw-claude-code.html)
- [Event Storming as sequence control, not another diagram](https://harupa.pro/articles/my-architect-8-event-storming.html)
- [Recursive context — teaching the agent to admit what it hasn't read](https://harupa.pro/articles/my-architect-9-recursive-context.html)
- [A repo memory the agent isn't allowed to trust](https://harupa.pro/articles/my-architect-10-code-graph.html)

---

## License

MIT — see [LICENSE](./LICENSE).

---

## Links

- Product: [my-architect.app](https://my-architect.app)
- MCP server (npm): [`@my-architect/mcp`](https://www.npmjs.com/package/@my-architect/mcp)
- Issues: file in this repo
