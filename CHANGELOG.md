# Changelog

All notable changes to the `my-architect` plugin are documented here.

This project follows [Semantic Versioning](https://semver.org/).

## [3.6.0] — 2026-12-31

### Added
- The **check passport**: when a "passed" can be trusted, for any project (a site, an API, an app, data, a game). The new reference `skills/myarchitect/references/check-passport.md` has:
  - thirteen kinds of check, chosen by one question: where would the mistake be seen? Each kind says when it is the main one, which fault to plant and what it does not see;
  - the passport itself, eleven lines, seven of them before the run: the promise, the rule with its version, the kind, the conditions another person can repeat, the expected result counted from the rule and not read from the system, who is right if the two differ, a fault planted on purpose next to a control on a known-good case; then the actual result, the proof, the runs with build, date and place, and a second checker who tries to refute it;
  - eight questions to a finished "passed" with three answers: it holds, it does not hold, it is not proven;
  - what each fact becomes in My Architect: "passed" and "passed in part" are recorded, "not proven", "only measured" and "not run" are not;
  - how to sort a red check before anyone files a defect: already known, the environment, the check itself, a question about the rule, the product;
  - one passport filled in completely and one "passed" that cannot be trusted, with the reasons.
- Ordinary tests and small edits need no passport: the test with its requirement ID and the mutation from Trace stay enough.
- Seven paired scenarios with a rubric, written before the text. With the method an agent meets 113 of 126 expectations, without it 86 of 126, and no scenario got worse. Results, misses and limits are in `skills/myarchitect/evals/CHECK_PASSPORT_RESULTS.md`.
- Tests that keep the worked example true: every line filled, the sums recomputed, the documented `record_verification` call executed against the fields the server accepts.

### Changed
- The passport stands inside the existing chain, not next to it. Trace asks for its first seven lines before a costly check runs for the first time and for the eight questions before someone else's, an earlier or a manual green result is accepted; a fresh ordinary test that has just failed on its mutation needs neither. Workflow A, the epic confirmation reference and the `record_verification` guidance use the same questions.
- Closing a requirement where a permanent test has nothing to repeat (only a person can judge it, or the operation happens once): a passport that holds confirms it, and the missing test stays an explicit waiver. Until now Workflow A asked for a test in every case. Everywhere else a test is still required.
- Workflow B registers a problem found by a check as an issue, not only one named by the user or a maintainer.
- `record_verification`: when only a part of the cases was checked, the outcome is `partial` and `reason` starts with «не проверено: …»; the plan of a product still lists it under `build`, and the guidance now says that nothing has to be built there. No new fields: the kind, the rule, the planted fault, the runs and the second checker go as lines of `evidence`.
- The method in one line is always in context: in the "Working practices" block that `/my-architect:init` adds to a project's rules file and in the always-on core of the practices. Live sessions showed why: an agent that was not told opened neither the reference nor a separate skill with the same text. A project that already has the block keeps its text; add the line by hand. `/my-architect:personal-rules` reports the core as changed.
- The `practices` skill, section «Проверка и приёмка», treats "passed" as a claim, and its description also triggers on "can this passed be trusted" and on sorting failed checks.
- `run-practices-evals.mjs` takes a scenario file with its own set of plugin files, repeats and a run of one side only; `run-live-evals.mjs` compares two editions of the plugin and lists the files each session opened.
- The directory edition on `main` is rebuilt as usual; the `directory-scan` branch is not touched.

## [3.5.0] — 2026-12-28

### Added
- `/my-architect:init` gives a project its **Architecture principles**: clean architecture, SOLID, KISS, DRY, YAGNI and TDD in one short table, marked `<!-- my-architect:principles -->`, with what each principle means and the check that guards it. Unlike the other two blocks it belongs to the project: the agent fills it in together with the person, and the plugin never edits it.
- `workflow-contract.mjs blocks` adds the missing blocks (owner decisions, practices, architecture principles) to the project's rules file, so the result no longer depends on an agent copying text. It writes to `AGENTS.md`, or to `CLAUDE.md` when there is no `AGENTS.md`, and creates `AGENTS.md` with a `CLAUDE.md` that imports it when there is neither. Existing text and blocks stay byte for byte, a second run changes nothing, and the output names what was added and what was kept. Symbolic links, text that is not UTF-8 and a file that changes during the run are refused. The texts live once, in `references/work-visibility.md`.
- Tests that run the action on every layout of the two files, and a test that the directory edition shows the same block and leaves adding it to the user.

### Changed
- Workflow contract version 5: a receipt of version 4 or older gets one startup reminder, and `check` reports a rules file without the architecture principles block.
- The `practices` skill, section «Архитектура», starts with the project's own principles: a change follows them, and a departure is a short decision record in the same change.
- The directory edition shows the third block next to the other two; as before, it writes no instruction files.

## [3.4.7] — 2026-12-26

### Fixed
- The directory edition carries the icon of the version the directory serves, byte for byte, and its manifest has no `icon` field, as in that version. The directory refused 3.4.6 because an update may not change images. The full edition keeps the current My Architect mark.

### Added
- A test that pins every image of the directory edition to the live version and keeps image file names out of its text.

## [3.4.6] — 2026-12-26

### Changed
- The directory edition names no tool, package or plugin from outside it, even as an optional helper: Graphify, the `my-architect-mcp` command, Context7 and the superpowers skills are gone from its text. The attribution of the `design` skill stays.
- `recursive-context` in the directory edition starts with the size check and finds the callers of a symbol with `grep`. The code graph reference is not shipped there.
- Project migration in the directory edition no longer makes an offline copy of a local folder. The agent reads the local files itself, marks them `captured-client` and lists what it did not read. Backup of the server project is unchanged.
- The directory edition asks before a multi-agent `Workflow` run instead of declaring that step approved. It no longer suggests community plugins, sends a lesson to a GitHub repository or tells how to update and restart a local client.
- The full edition keeps all of this; only its version number changes.

### Added
- Tests for the directory edition: the text may not name an outside tool, package or plugin, bring in another plugin, send anything outside My Architect or waive a confirmation.

## [3.4.5] — 2026-12-26

### Changed
- The directory edition works on its own. It no longer mentions the hooks, scripts and commands it does not ship, and no longer points to the full edition or another marketplace. `/my-architect:init` looks for a traceability gate the project already has instead of running an installer. Migration packages go through the MCP server only: a package too large for a tool call is split into independent slices or reported, and the local projection of an applied package is not built.
- The epic-flow reference of the directory edition no longer sends the agent to `details.howTo` in a server reply for instructions: the steps are in the reference itself.
- The full edition keeps its hooks, scripts and wording; only its version number changes.

### Fixed
- The directory edition said that the plugin installs a SessionStart hook. A directory reviewer asked to remove that line on 2026-12-13, and 3.4.4 still had it.

### Added
- Tests for the directory edition: the text may not name a hook, script or command that is not shipped, link to a missing file, or send anyone to another edition or plugin of ours. The list of names comes from the full plugin's folders.

## [3.4.4] — 2026-12-26

### Added
- `SECURITY.md`: how to report a vulnerability privately. The README of the directory edition links to it (policy 3.B).
- The README of the directory edition has four example requests (policy 3.E asks for at least three).
- `docs/directory-publishing.md`: the requirements of the Anthropic directory, the steps to publish a new version there and the history of refusals. `CLAUDE.md` points to it.
- Tests for what the directory refuses or asks for: no advice to an agent to update or install a package, client or plugin; example requests and a private vulnerability channel in the README; one current icon in both editions.

### Changed
- The directory edition no longer tells the agent to update an old MCP client. It names the version limit, tells the person and works through the plugin's remote server. The full edition keeps its wording.
- Both editions carry the current My Architect mark, the same as on my-architect.app.

## [3.4.3] — 2026-12-07

### Changed
- The owner answers an epic decision in Claude instead of on the website. The reference `skills/myarchitect/references/epic-flow.md` has a section «Решение владельца в окне Claude»: when the owner has to allow an action (an `account-session` policy, a confirmation of the agent's own work that it may not make, or any choice that is the owner's), the agent records `request_decision` with the full blocked action, for delivery the whole `confirm_delivery`, then calls `ask_owner_decision`. My Architect 1.24 shows the owner a dialog in Claude and records the choice from the owner's account. The agent cannot answer for the owner and is told not to look for another channel to confirm its own work.
- Each answer code (`OWNER_DIALOG_OAUTH_REQUIRED`, `OWNER_DIALOG_REMOTE_ONLY`, `OWNER_DIALOG_UNSUPPORTED`, `EPIC_DECISION_REQUIRED`, `EPIC_DECISION_STALE`) has what to do. The dialog needs Claude Code with the plugin's signed-in connector; an API-key connection is refused because agents can read the key.
- The directory edition on `main` is rebuilt as usual; the `directory-scan` branch that the Claude directory reads is not touched while the appeal is open.

## [3.4.2] — 2026-12-07

### Changed
- Handing an epic over for review (`submit_review`) now explains the map decision that My Architect 1.20 and later require. The reference `skills/myarchitect/references/epic-flow.md` has a section «Решение по карте при передаче»: find the catalog features the epic and its work items touch through impacts, link a changed feature first, give one decision per feature (`live` only after the catalog is saved with the feature available or retired and evidence in its summary, `not-yet` with a reason), pass `outsideMapReason` only for an epic that links to no feature, and expect `confirm_delivery` to check `live` again. Each refusal code (`EPIC_MAP_DECISION_REQUIRED`, `EPIC_MAP_LINK_REQUIRED`, `EPIC_MAP_DECISION_UNLINKED`, `EPIC_MAP_DECISION_MISMATCH`, `EPIC_MAP_DECISION_INVALID`, `EPIC_MAP_SOURCE_UNAVAILABLE`) has what to do. Before, an agent learned the rule only from the server's refusal.
- The close workflow and the epic-flow behavior scenarios include the map decision in the hand-over.
- The guidance names the clients that send `map`: the remote server and the npm package `@my-architect/mcp` from 1.22.0. A client from an older npm package refuses the field before it reaches the server; update the package and restart the process.
- The directory edition on `main` is rebuilt as usual; the `directory-scan` branch that the Claude directory reads is not touched while the appeal is open.

## [3.4.1] — 2026-12-01

### Changed
- The `practices` skill, section «Проверка и приёмка», adds a rule: merge only after reading a green CI result for the same commit. Waiting for CI and merging are separate steps; a red run is investigated and rerun even when the cause is outside the code (network, a tool download); a command that waits for CI and merges without checking the result is not used. When the repository cannot require the check itself (branch protection unavailable), the agent's own check is the guard.

## [3.4.0] — 2026-12-01

### Added
- Product lines: a new reference `skills/myarchitect/references/product-line.md` for projects that ship several products of one kind from shared features (games on one engine, sites of one builder). It covers setting up the line and its products, the requirement level derived from where a requirement lives (core of the line, a feature, a condition on features, one product), the plan of a product before tasks, verification records by the implementation a product takes, handoff contracts between disciplines, art and animation inside the feature, and the release record. Needs My Architect 1.14 or later; on an older server the skill says the line is not supported and keeps the ordinary workflow.
- `/my-architect:init` asks the owner, one question at a time, whether the project is a product line, what its unit is called, which products exist and which areas are core; the agent builds the rest from sources.
- Workflow Z and the `feature-author` agent propose a requirement's level in a product line; moving an existing requirement between levels stays the owner's decision. Workflow A records the release of a line product with `get_release_draft` and `record_release` before delivery is confirmed.
- Behavior scenarios `product-line-evals.json` (authored, not yet run) and a static guidance test.

## [3.3.5] — 2026-12-01

### Changed
- The directory edition follows the Anthropic Software Directory Policy as a whole, not one finding at a time. The full edition is unchanged. `scripts/directory-edition/rewrites.json` lists, as exact text, each passage of the full edition that the directory edition replaces, with the policy point behind it, and the build fails when a passage no longer matches:
  - it installs and downloads nothing: Graphify, Context7 and the `my-architect-mcp` command are used only when the user already has them, and the edition no longer offers to install Graphify or its git hook (policy 2.D, 3.F, the security scan "Loads code or instructions from outside the plugin");
  - it reads no key from the environment: the helpers that used `MCP_API_KEY` are marked as full-edition only (pre-submission checklist);
  - it shows rules for `AGENTS.md` and `CLAUDE.md` instead of writing them, at init, in the workflow contract and in lesson routing (policy 1.G);
  - it has no personal level: no personal rules from a repository and no host memory (policy 1.G, 2.F).
- The directory README gains "What it runs, reads and sends".
- Version 3.3.4 was used only for a scan check on a separate branch and was never released.

### Added
- Directory-edition tests: no install, download or environment key anywhere in the edition; no personal rules, host memory or writes to agent instruction files; every rewrite lands and names its reason.

## [3.3.3] — 2026-12-01

### Fixed
- The directory portal showed the letter "M" instead of the plugin icon: `plugin.json` had no `icon` key, and the directory reads the listing icon only from that key. Both editions now set `"icon": "./.claude-plugin/icon.png"`.
- The icon was a 180 px picture stretched to 512 px and looked blurry. It is now redrawn as a vector and rendered at 512 × 512.
- Tests require the `icon` key in both editions and a square PNG from 512 px, under the 256 KB limit of the directory edition.

## [3.3.2] — 2026-12-01

### Fixed
- The Anthropic directory security scan refused 3.3.1: "Loads code or instructions from outside the plugin". The only such step added since the accepted 3.0.2 is `/my-architect:personal-rules`, which clones the user's git repository and copies its rules into agent instruction files. The directory edition now leaves that command out (it also needs `scripts/personal-rules.mjs`, which the edition does not ship), and the practices pages that mention it say it comes only with the full edition and that rules must not be fetched from a repository by hand. The full edition is unchanged. A directory-edition test keeps clone and download steps out of the edition.

## [3.3.1] — 2026-12-01

### Fixed
- The Anthropic directory refused 3.3.0 because component descriptions called parts of the plugin read-only while its MCP server has tools that write. The descriptions of `context-reviewer`, `initiative-reviewer`, `progress-auditor` and `/my-architect:bo-review` now say what they return instead of calling themselves read-only; their bodies still keep them from changing the project. Both READMEs gain a section "What it reads and changes" that lists what the write tools create, update and delete. A directory-edition test keeps read-only wording out of descriptions and the manifest and requires that section.

## [3.3.0] — 2026-11-30

### Added
- `/my-architect:personal-rules` and `scripts/personal-rules.mjs`: the user's personal rules live in one file in their private git repository and are delivered into `~/.claude/CLAUDE.md` and `$CODEX_HOME/AGENTS.md` (default `~/.codex/AGENTS.md`) inside a marked block `<!-- my-architect:personal-rules … -->`. `check` and `diff` are read-only; `apply` writes only with `--yes` after the user has seen the diff, only between its markers, with a backup, refuses a malformed block or a file changed meanwhile, and never creates an agent that is not installed. Never run from hooks. The block also carries `skills/practices/core.md`, a short always-on core of the general practices from the installed plugin: in live Claude Code sessions with the plugin but without the user's full instruction file, the agent invoked the `practices` skill on its own in 2 of 6 ordinary tasks and scored 18/24 against 23/24 with the full file; with the core in the block it scored 24/24.

### Changed
- Workflow contract version 4: `AGENTS.md`, tracked by git, is the project rules canon read by both agents; `CLAUDE.md` imports it with a line `@AGENTS.md` and keeps only Claude-specific lines, so the plugin blocks live once. `workflow-contract.mjs check` counts blocks found through that import and reports a `CLAUDE.md` that does not import `AGENTS.md`, an `AGENTS.md` ignored by git, or one larger than 32 KiB (Codex reads no further). `/my-architect:init` shows diverged files and proposes a semantic merge, written only after the owner's yes; a Claude-only project is not nagged.
- Lesson routing: a personal rule goes into the personal-rules canon and reaches the agents through `/my-architect:personal-rules`; a project rule goes into `AGENTS.md`; a project lesson goes into the project lessons file (for example `docs/agent-lessons.md`, imported by `CLAUDE.md` and pointed to from `AGENTS.md`), and lessons kept in host memory move there after a review of each.
- The evals runner gains `--compare release` (same file set at the previous release and now). Three new scenarios (personal lesson, project rule canon, diverged files at init): 12/12 against 8/12 on 3.2.0.

## [3.2.0] — 2026-11-30

### Added
- New `practices` skill: general working practices that recurred across projects, written without personal or project details. Sections: task size and pace (size before the first action; for work longer than about two hours one line with the finish time in the person's clock, the first show and any additions with their cost in hours; before the first paid call name who pays, never use a key shared with production for local runs, stop and report when the actual cost runs more than a quarter over the estimate, no per-step approval inside an agreed budget; code work in its own working copy with only its own files committed; the main thread delegates self-contained work to subagents on a model matched to the task and verifies their result; small items go to the tracker; fix-or-ship after the final check), the owner (only meaning, goal, priority and authority go to the owner, one question at a time; argue on substance; never act on the owner's behalf; step-by-step instructions; messages carry news), verification and acceptance (check every change at once, test scope matches the change, check from the person's own surface, reproduce production defects in the real environment, acceptance by a direct run after the full rollout, rubric-based acceptance of an agent's analysis, blind exams for model-graded processes), facts and numbers (only verified claims, numbers only from data, no generalising from one or two cases) and architecture (free human text is read by a model and checked by code, deterministic facts in code, one path, no silent loss, production changes only through the repository and CI, incremental rollout, safe defaults, client data stays in its project, agent systems built from phases and skills).
- Lesson routing (`practices/references/lesson-routing.md`): a new lesson or rule is phrased atomically, assigned to one group (general practice, personal, project, tool), checked against existing rules, proposed in one line ("not in the general practices yet, propose adding") and written only after the owner's yes. A rule repeated in two or more projects is proposed for the plugin; contradictions between projects go to the owner as a question, and a decided project exception is marked in that project's rules so the next comparison does not raise it again.
- Paired evals for the skill: a rubric, twelve scenarios on fictional projects and a runner that compares "without" and "with" the skill in a clean `claude -p` context on the signed-in subscription, graded by a blind judge. On the final text: 47/47 expectations with the skill against 31/47 without across twelve scenarios (nine wins, three ties, no regressions); the run log and limits are in `PRACTICES_RESULTS.md`.

### Changed
- Workflow contract version 3. `/my-architect:init` and the contract upgrade add a short **Working practices and lessons** block, marked `<!-- my-architect:practices -->`, to the project's `AGENTS.md` and `CLAUDE.md`; a version 1 or 2 receipt gets one startup reminder, and `check` reminds while a file lacks either block. Nothing is written to the user's personal instruction files.
- `design` section 2: showing mockups and interface choices (labels checked against the owner's meaning, explicit patterns followed, 2–3 visual variants, a shared mechanism shown on a fictional or two different projects, one place per feature for all roles, a live progress indicator).
- `solution-discovery`: maintenance claims are backed by numbers (stars, authors, recent commits); another skill is adopted after a with/without run on one's own data; external API contracts come from live documentation and important parameters are checked by an actual call.
- `design` section 3 now points the time estimate to that one-line deadline instead of only labelling it an estimate. Workflow A links the human-facing definition of done; Trace sizes the local test run to the change and reruns after any late edit; `user-artifacts` keeps one place a person opens and human-readable content; the core skill lists `practices`, and **Ask twice** does not cover recording a lesson or rule: its place is proposed and written after the owner's yes.

## [3.1.0] — 2026-11-30

### Changed
- The level and reach of a new user-visible setting, style, rule or policy (where it lives: product, project, a group inside a project, a single item; what it applies to) is the owner's decision. `design` section 1, `references/solution-discovery.md`, the decision rubric and **Ask twice** say it comes only from the owner's words, notes and accepted specs, never from how the current code stores it. Without those words the agent asks one question with options before the mockup and asks it on its own when presenting, not as a "decided by default" line under a general approval.
- Workflow Z, `references/forming-nodes.md` and the `feature-author` agent: an epic that introduces such a setting carries the line `Уровень и охват: <level>, <what it applies to> — «<owner's quote>»`. Without a quote it gets an `OQ` requirement «Уровень и охват <setting>», and no mockup goes for approval while the `OQ` is open.
- Workflow contract version 2. `/my-architect:init` and the contract upgrade add a short **Owner decisions** block, marked `<!-- my-architect:owner-decisions -->`, to the project's `AGENTS.md` and `CLAUDE.md`; the full rule stays in the skills. A version 1 receipt gets one startup reminder, and `workflow-contract.mjs check` also reminds while an existing instruction file lacks the block. The plugin writes nothing to the user's personal `~/.claude/CLAUDE.md`.
- Regression tests: documentation contracts for the three rules and executable checks of the contract upgrade and the missing-block reminder. They do not prove how every agent session behaves.

## [3.0.2] — 2026-11-24

### Added
- `directory/my-architect` — the edition submitted to the Anthropic plugin directory, built from `plugins/my-architect` by `node scripts/build-directory-edition.mjs`. The directory accepts hooks, scripts and some frontmatter keys only from Verified organizations, so this edition has the skills, agents, commands and the remote MCP server without them. Agent tool limits and preloaded skills become instructions in the agent text; steps that run `scripts/*.mjs` say they need the full edition. Its README has no key examples.
- `tests/directory-edition.test.mjs` fails when the edition is stale or holds a file type, frontmatter key or credential read the directory refuses. CI runs it.

The full plugin in this marketplace is unchanged.

## [3.0.1] — 2026-11-24

### Fixed
- The MCP server URL is the literal `https://my-architect.app/mcp`. The `${MY_ARCHITECT_MCP_URL:-…}` form from 3.0.0 is refused by the Anthropic plugin directory ("MCP server URL is not https"), and Claude chat and Cowork do not expand it. For local development add your own server instead.
- The plugin folder has its own README, a square icon (`.claude-plugin/icon.png`) and `privacyPolicyUrl`, as the directory requires.
- The README leads with installing the plugin in Claude Desktop, claude.ai and Cowork, where it also syncs into Claude Code.

## [3.0.0] — 2026-11-24

### Changed
- The plugin's MCP server is now the remote endpoint `https://my-architect.app/mcp` (MCP Streamable HTTP) instead of a local `npx @my-architect/mcp` process. The server name and tool names are unchanged, so skills, agents and commands keep working.
- No API key in env: `/mcp` → **Authenticate** signs in once with OAuth through Google. Claude Code keeps and refreshes the sign-in.
- **Breaking for key installs:** the plugin no longer reads `MCP_API_KEY`. After updating, authenticate once in `/mcp`. Claude Code turns off OAuth for any server with a fixed `Authorization` header or a headers helper, so the plugin server cannot offer both; for headless use add your own server with `--header` (see README).
- `MA_API_URL` and `MCP_API_KEY` remain for the traceability sync script.
- Requires app 1.13.0, which serves `/mcp` and the OAuth authorization server. Running sessions need a restart to pick up the new server definition.
- Regression tests for the server definition (`remote-mcp-auth.test.mjs`). They do not prove the sign-in in every Claude Code version.

## [2.8.0] — 2026-11-09

### Changed
- An epic is a finite outcome: its "before → after", scope and out-of-scope are fixed when it is created, and its done criterion does not grow with each new request. A standing direction or product capability ("… cycle", "… platform", "… improvements" with no end state) is a catalog area or an initiative, not an epic.
- Choosing a parent (work visibility, Workflow B, `forming-nodes.md` → Parent) puts work into an open epic only when that epic's fixed outcome needs it. A matching topic or area is not enough; otherwise the work becomes a new epic or separate work. Previously "use the active epic if one exists" let a broadly named open epic absorb every related request.
- The 6–8 features budget is checked on every addition to an existing epic, not only at creation. Scope grows only by an explicit owner-approved scope change.
- Documentation-contract regressions for this guidance (`finite-epic-guidance.test.mjs`). They do not prove the behaviour of every agent session.

## [2.7.0] — 2026-10-28

### Changed
- Tree depth equals the project's level count. When work needs a deeper level, agents add one with the new MCP tool `add_hierarchy_level` (app/MCP 1.12.0) instead of placing nodes higher or around the limit. Presets are listed with five levels; at the app 1.12.0 release, projects on the earlier presets and projects without level names received their preset's levels once.
- Documentation-contract regressions for this guidance. They do not prove the behaviour of every agent session; running sessions need a restart to see the new MCP tool.

## [2.6.1] — 2026-10-26

### Fixed
- Separate ordinary child progress from explicit epic acceptance, including legacy epics outside the board. Agents continue authorized enqueue, claims, review and confirmation under the actual policy without an extra owner gate.
- Inspect historical legacy `done` only within the assigned scope: preserve verified acceptance and unknown evidence, require proof and fresh ownership for corrections, and never bulk-reset or automatically enqueue history. Raw legacy epic `done` alone does not justify issue closure.
- Keep managed child completion evidence in its release event or document and omit `summary` from completion to preserve the original scope. Progress readers distinguish epic acceptance gaps from ordinary rollup lag; unavailable verifiers do not erase historical confirmations.
- Read optional MCP `epicCompletion` observations without treating them as delivery readiness. Missing fields and older servers require parent/flow readback; updating the plugin cache does not hot-reload active MCP processes or prove that remote cascade behavior changed.
- Add permanent guidance regressions and bounded written completion scenarios. These checks are not proof of every agent session or live historical migration.

## [2.6.0] — 2026-10-13

### Added
- Optional immutable migration source bindings relate historical source text to exact inspected inventory records while preserving originals. Preparation requires explicit protocol-v3 capability; old packages, account holds, review decisions and exact replay remain intact.
- Bounded source-binding and HTML/export behavior scenarios plus executable helper/contract regressions. These are scoped checks, not proof of every agent session or automatic migration.

### Changed
- Artifact guidance distinguishes saved originals from derived static previews. The updated viewer blocks external resources and navigation; older sandbox-only viewers do not establish network isolation. Verified original references stay outside the iframe; do not weaken policy or silently overwrite source content.
- Server PNG export supports owning-node hierarchy WBS/USM. Unsupported renderers and detached DSL require a verified specific reference or actual UI export, never substitution with an unrelated whole-project diagram.
- Discover actual app/MCP support before using new bindings. Installations must refresh their running sessions; plugin updates alone do not update the deployed viewer.

## [2.5.0] — 2026-10-11

### Added
- Capability-gated explicit requirement conflict recovery: read every same-snapshot full-source detail window, bind each output or archived source to an accepted decision, preserve original bytes and review references after splitting IDs. Applicable existing decisions are reused without asking the owner again for each ID.
- Opt-in requirements/issues availability readers retain accessible facts and explicit conflicts. Partial results cannot replace the full registry/index, prove absence, or satisfy readiness/closure with missing required evidence.
- Bounded conflict, status-drift, source-window, reference-review, unknown-outcome and partial-read scenarios plus executable documentation payload checks. These are not claims of live project repair or universal agent reliability.

### Changed
- Keep existing identical-only inspection/consolidation and strict default readers unchanged. New resolution requires observed app/MCP support; plugin installation does not hot-update an existing process or authorize replay of old status plans.
- Local continuation guidance distinguishes unresolved semantic choices from already authorized recovery, preserving read-only scope, real owner constraints, exact-request retry and recovery conflicts.

## [2.4.1] — 2026-10-11

### Fixed
- User artifact verification distinguishes saved content/docIds from a visible HTML artifact on its owning node and genuinely related product feature. First-open HTML Preview must be observed without manually switching from Split.
- Unavailable or older UI leaves an explicit presentation gap. Reuse the same document and existing associations; no duplicate document, synthetic feature, extra index or invented viewer/upload API is required to hide that gap.
- Added bounded presence/default-mode/revision scenarios and executable document-example/guidance checks. These do not claim live UI or native agent-evaluation evidence; existing canonical lineage, read-only and static sandbox limits remain.

## [2.4.0] — 2026-10-11

### Added
- Accepted implementation work becomes visible through proportional work reuse/creation, agent enqueue and own claims without a second owner permission round. Existing constraints, read-only scope, historical work and other agents' ownership remain protected.
- Portable repository workflow review receipt with exact project identity, owner instruction source and hashes of reviewed AGENTS.md/CLAUDE.md. Read-only startup/resume checking and the same explicit skill route for hosts without hooks detect stale generated guidance without re-auditing everything or rewriting user rules automatically.
- Capability-gated holder-only root/child `update_progress` guidance, preserving stage, claim, wait, review and delivery rules. Unsupported progress remains an explicit unsynchronized board field.

### Fixed
- `next` uses atomic `claim_child` for coordinators as well as independent workers; legacy task recommendation no longer implies child ownership or a managed `start_task` bypass.
- Data/capability failures do not become invented owner enqueue gates; no mass activation of historical roots, duplicate microfix epics or claims forged for external agents.

## [2.3.0] — 2026-10-11

### Added
- Targeted requirement-copy inspection and recovery guidance for ambiguous IDs, read-after-write mismatches and migration findings. Discover the remote schema/actions, page a bounded report and consolidate only explicitly selected, fully equal parsed records with a registry copy.
- Persistent operation IDs, observed snapshot tokens, exact-request recovery after uncertain outcomes, private archived originals and post-operation readback. Written behavior scenarios cover conflicts, unsupported servers, stale pages, retry and read-only boundaries.

### Changed
- Requirement closure classifies failures before retrying; `successful` without matching readback is not confirmed synchronization. Ordinary work does not require a new global copy audit.
- Plugin version is never a signal to retry old writes. Conflicting statuses/content, malformed sources and stale recovery state remain explicit; the workflow does not choose the newest copy, treat the registry as a semantic winner or replay a historical bulk plan.

## [2.2.0] — 2026-10-11

### Added
- Keep meaningful user-facing reports, research, designs and demos discoverable from their work and epic through existing node-bound documents. Prefer portable single-page HTML/CSS when useful; retain a real accessible original reference.
- Shared artifact guidance covers source/version/status, updates without duplicate canons, child-to-epic links, readback and actual UI checks.

### Changed
- Route ordinary work, handoff, document authoring and design through the artifact guidance without requiring HTML for trivial replies or code edits.
- Explain static versus JavaScript-dependent previews, local-only access gaps and authorized publishing boundaries. No upload API or broader sandbox permission is introduced.

### Fixed
- Remove the inaccurate claim that the existing iframe sandbox prevents all network requests. Self-contained artifact authoring forbids remote assets; viewer network enforcement is a separate capability.

## [2.1.0] — 2026-10-11

### Added
- Proportional solution discovery before a new implementation choice: check native host capabilities, existing code, community plugins, OSS and services for the whole outcome or a component.
- Compare fit, integration and continuing ownership: prefer a suitable maintained upstream plus thin integration; make copying, forks and custom implementation deliberate decisions.
- Compact sourced rationale, refresh triggers and written behavioral scenarios; scenario definitions alone do not establish executed agent behavior or savings.

### Changed
- Route design, feature authoring, ordinary work/resume and initiative sketches through one shared procedure, including thin command/agent wrappers.
- Reuse decisive requirements and accepted choices; ask only material missing questions, and do not run a market survey for each small fix. Restricted tools produce a precise caller research gap rather than a false claim that no solution exists.
- Existing authorization, delivery, migration and source-preservation contracts remain unchanged; discovery grants no additional installation, purchase or data-transfer authority.

## [2.0.0] — 2026-10-11

### Changed
- Major version: routine sourced classification, placement and design inside an existing authorized scope no longer require blanket owner confirmation or a default STOP. Real unresolved goals, semantic conflicts, material scope/priority/UX choices and missing authority still require an addressed decision; independent work can continue. Commands and agent/design wrappers follow the same rule.
- Decomposition follows independently useful acceptance, delivery or ownership. One outcome can be one supported node; no duplicate child is required for ceremony. Existing IDs, work and live preset constraints remain intact.
- Event Storming, WBS and USM are selected for actual flow risk or usefulness. An epic label alone no longer forces a new diagram, extra review or duplicated plan/spec file.
- TDD/Trace is self-contained, including expected failing behavior, minimal correction, permanent requirement-linked tests, CI and evidence checks. External skills are optional extensions; project-specific requirements are preserved.
- The skill core links to release history rather than embedding superseded defaults. Updated written scenarios and cross-entry consistency checks are not claims of native-agent success or reduced cost.

### Fixed
- Clarifies the write-route boundary: new authorized work in a factually understood, mapped scope uses catalog CAS; mapping inherited unclassified/orphan sources requires the migration package even for a small sourced v2 edit. Missing package capability leaves that mapping pending while independent work continues; no alternative writer or repeated routine approval. A new explicitly proposed feature without current behavior does not require re-migration. Written catalog/migration cases follow the same boundary; earlier frozen trials remain unchanged.

### Preserved
- Global discovery, nested product areas, aliases, stable feature/work IDs, current/base/proposed and ordinary lifecycle synchronization.
- Actual user scope, read-only requests, unresolved product decisions, account-only policy/review holds, claims, evidence, CAS/exact retries, safe migration, backups and historical records. No automatic global adoption or deletion of previous work.
- Existing compatible APIs remain usable; actual capabilities and authority determine support. MCP 1.9.2 corrects stale owner-only catalog guidance without introducing a new API requirement.

## [1.23.0] — 2026-10-10

### Changed
- Extends the existing scoped-context handoff with independent review behavior, so this release uses a minor version. The unpublished 1.22.1 r2/r3 trials remain preserved under their exact original versions and hashes.

### Fixed
- Scoped context avoids redundant server-detail requests only when a fully read manifest proves a missing record has no content and its compact provenance is complete. Every key, gap and partial-context limitation remains recorded; available, conflicting, invalid, omitted or deferred sources retain their required reads.
- Missing server content does not imply absence from all project sources. Applicable local counterparts are read with separate origin, hashes and freshness; matching IDs or newer dates do not silently resolve the server gap or establish current behavior.
- Scoped workflow checks every source-justified affected scope and applicable shared constraints, then reconciles read rules with the brief/next step, supported exclusions or explicit residuals. Search candidates and read ledgers alone do not establish semantic coverage.
- Extracts a compact source-bound rule ledger as applicable records arrive, retaining triggers/timing, observable results, conditions and exceptions before final reconciliation. Equivalent actions under different events or source bindings remain separate obligations; no extra reads or external ledger file are required for already complete current evidence.
- Adds a portable, bounded source-to-draft coverage review for complex briefs: a fresh read-only reviewer, one sourced repair and independent preservation verification. Host availability, full source provenance, partial results and total cost remain explicit; the Claude wrapper is not a claim of automatic registration in other hosts. Earlier single-pass and interrupted integration outcomes remain preserved. A bounded native verifier consumed the installed procedure and detected additional source-backed omissions in a recovered draft; this demonstrates detection and an honest partial result, not an automatically complete brief. The final ordinary integration correction is recorded separately from the frozen experiment.
- Added written evaluation scenarios for complete versus truncated missing metadata, local counterpart conflicts, conservative exclusions, fresh-snapshot resume, cross-feature shared requirements, rules retained during synthesis, distinct temporal obligations, unsupported review hosts, incomplete/conflicting/untrusted handoffs, schema-valid omissions, unsupported reviewer demands, bounded stops and repair regressions. These are expected behaviors, not an executed agent validation or a performance claim. Earlier trials remain bound to their exact source revisions. Existing regression tests and official plugin validation pass; the measured comparisons do not establish lower cost or universal losslessness.

## [1.22.0] — 2026-10-06

### Prepared update — 2026-10-10
- Added entry-first migration intake and `/my-architect:migrate`, with universal agent-led source classification and escalation for actual conflicts/authority boundaries instead of mandatory human taxonomy approval.
- Documented opt-in migration capability v2, explicit automation review, preserved legacy account-session behavior and source-based account review holds.
- Added offline full-metadata compose and explicit authenticated prepare file bridge, preserving physical variants and immutable requests without dependencies, credential output or redirects. Full-result export accepts correctly attributed automation review only for explicit automation-mode packages.
- Added complete post-catalog adoption guidance for current/proposed specifications, context/scenarios, active queue and scoped handoff, plus executable helper regressions and written first-session evaluation cases. Unknown current and missing delivery policy remain precise residuals; synthetic trials and catalog verification do not establish universal/live adoption.
- These changes were prepared as 1.22.0 and published on 2026-10-10; prior trials retain their original commit/content hashes and their stated validation limits.

### Added
- Prepared local-source workflow for the offline `my-architect-mcp local-migration` subcommand (preserving the existing single npm executable): actual capability discovery, saved operation IDs, same-ID recovery, isolated raw restore checks and explicit local/server/semantic coverage boundaries. No upload, release, installation or taxonomy acceptance is implied.
- Epic-flow protocol for capability discovery, atomic ownership, scoped child work, waits/review, compact detail/history reads and exact operation retries. Compatible providers advertise automation or explicit account-session confirmation separately; active credential and accepted policy determine support.
- Fifteen fictional epic-flow evaluation scenarios and explicit baseline/updated intention records; simulations do not prove runtime execution or deployed support.
- Nested product areas with one primary location per feature, stable IDs across moves, project-specific aliases/tags and category-independent `search_product_features` guidance. Search pages expose candidates and provenance, not semantic-completeness or inventory guarantees.
- Product catalog pilot guidance: verify remote read support, reuse a permanent product feature, preserve source requirements and relate delivery work through creates/changes/retires impacts.
- Legacy-project review reference for source inventory, ID-set reconciliation, proposed mappings, owner decisions and a project-local checkpoint for continuation. A separately capability-gated migration package supports exact review/apply/verify/resume/rollback of an additive catalog delta; it does not automatically reconcile every source or approve a taxonomy.
- Behavioral scenarios for unsupported backends, empty legacy catalogs, existing-feature changes, concurrent writes, unknown write outcomes, corrupt/future formats, missing references, resumed reviews, normalized reads from old remotes, cross-category discovery, stable-ID moves and incomplete search pages.

### Changed
- Entry routing, design and init follow global discovery, new/change/fix/technical intent, exact current/base/proposed context and explicit provider authority. Existing work IDs and applicable approval are reused. README records host and data-format compatibility separately from publication or installed-host acceptance.
- Next/progress, completion/traceability and audit agents distinguish managed delivery from legacy status. Issue closure uses explicit managed `delivered` before raw node status. Missing capability, policy or verifier fails closed without blocking unrelated authorized work.
- Init does not enroll/migrate epics or invent policy. Full transfers must preserve flow order, claims, policy and history or stop before lossy writes; permanent product IDs remain independent.
- Setup/init inspects catalog support without treating a failed read as empty data or automatically classifying the old hierarchy. Independent traceability setup remains available on older servers.
- Authoring, work, deferred-item and initiative workflows look up existing product features when supported. Delivery completion does not imply accepted classification or implemented source requirements.
- Catalog v1 reads normalize to v2 without mutation; agents inspect remoteSchemaVersion and stop v2 writes against an old or unverified backend. V2 fields and migration checkpoints are documented without changing the prepared 1.22.0 release version.
- Catalog writes preserve the full latest registry and use expectedRevision; conflicts require rereading and recomputing the intended change, while failed or ambiguous outcomes remain explicit.
- Plugin/marketplace metadata is prepared at 1.22.0. Local metadata does not establish publication or deployment of compatible catalog tools/backend.

## [1.21.0] — 2026-09-24

### Changed
- `design`: when the person deciding is not an engineer, the decision page is capped at ~400 words plus mockups; every decision is phrased as its consequence in their words, while engineering diagrams and self-review stay in the spec.
- `design`: after approval, state the timeline in one line — deadline, when the first result will be shown (in their time), each addition beyond their minimum with its cost in hours, and a "thorough ~N h / faster ~M h" choice.
- `design`: if the project's CLAUDE.md keeps the spec canon in the repository, the node gets a summary card with `Source:` instead of a verbatim copy; the review gate and checklist name either location.
- `design`: probes that proved a defect are kept as acceptance checks and rerun after the first screen-changing task, so user-visible results are checked early rather than at the end.

## [1.20.0] — 2026-09-13

### Added
- A first-setup guide for choosing an existing Architect project or creating one, verifying its exact ID, and saving a local repository binding for future sessions. Users do not need to look up `pid` manually.
- Permanent setup scenarios covering single-project ambiguity, already-authorized creation, saved/conflicting bindings, connection errors, restart persistence, and empty new projects.

### Fixed
- Health detection requires an explicit tracker-use declaration or project configuration. Bare mentions, comparison prose, references to another repository, and quoted/fenced examples no longer trigger missing-setup warnings.
- Missing-setup guidance explains how `/my-architect:init` reuses a confirmed link or offers project selection/creation before synchronization, tests and CI.
- A single project or the first project in a recency-sorted list is no longer automatically selected. Connection errors are not treated as an empty project list; existing selections are reused without repeated permission questions.

### Changed
- Document that repository binding is local, linking an empty project is distinct from completing traceability, and invalid issue closures are reported by validation rather than rejected by the write API.

## [1.19.1] — 2026-09-13

### Fixed
- Architect health recognizes `my_architect` or `my-architect` usage in `CLAUDE.md` before `pid:` or traceability initialization exists. Missing setup now produces `/my-architect:init` guidance, including when invoked from a nested Git directory.
- Keep detection separate from project identity: the hook makes no MCP calls or repairs, and init still resolves the required project ID before accessing project data.
- Mark the health hook and both traceability scripts executable, consistent with their shebangs and the neighboring code-graph hook.
- Add permanent regressions for uninitialized Architect usage and Git-root lookup; healthy and unrelated projects retain their existing behavior.

## [1.19.0] — 2026-09-13

### Added
- `/my-architect:init` with reusable project scripts for authoritative issue/requirement export, coverage declarations, and local instructions.
- Silent `architect-health` SessionStart hook: reports missing synchronization, coverage/CI wiring, and completed requirements without any issue records; identifies the corrective command.
- Traceability reference: permanent regression tests, mandatory composition with `superpowers:test-driven-development`, requirement declarations, CI execution, and mutation evidence.
- Executable regression scenarios for missing coverage declarations, shrinking/replaced requirement sets, missing CI gates, and hook silence.
- Existing-project update guidance: rerun `/my-architect:init` to inspect preserved project tooling, migrate custom indexes without losing requirement IDs, and verify the actual tests and CI gate. Plugin updates do not automatically replace project runtime/configuration or deploy the backend.

### Changed
- Trace is required before Close. Workflow A explicitly completes only proven requirements with `done`, reads fresh issue links, and closes an issue only when every closing requirement/node is `done`; `approved` remains distinct. Partial solutions stay open. Workflow B and direct completion commands use this same sequence, followed by index synchronization and validation in the same turn.
- Architect is the source of truth for issue text/status. Repository synchronization rejects loss of any requirement ID; exceptions require an explicit requirement ID and reason.

## [1.18.2] — 2026-08-22

Три находки с живой работы по графу (репозиторий на 9.5к узлов, полный цикл фичи от спеки до кода).

### Added
- **«Убирай из запроса общие существительные»** — замер: `query "listPrompts createPrompt updatePrompt deletePrompt prompts owner_id"` вернул одноимённый файл `src/lg/prompts.ts` (про совсем другое) и родовой узел `Store`; тот же запрос БЕЗ слова `prompts` — ровно нужные методы с номерами строк. Одно частотное слово перетягивает выдачу на файл с тем же именем. Дополняет правило «спрашивай именами»: мало избегать прозы, надо ещё выкинуть родовые слова.
- **`graphify explain` часто лучше `query`** — когда символ известен, он отдаёт точный `файл:строка` плюс список ВЫЗЫВАЮЩИХ, чего `query` не даёт вовсе.
- **В монорепо каждый вызов из подкаталога падает.** `graphify` ищет `graphify-out/` относительно CWD, а индекс лежит в корне. Из `<repo>/<subproject>/` приходит `error: graph file not found`, и это легко принять за «графа нет». Лечится флагом `--graph <repo>/graphify-out/graph.json`.
- **Экспортируемые константы верхнего уровня в граф не попадают** (`export const X = {…}` / `= […]`). Экстрактор публикует функции и классы. Обидно конкретно потому, что реестры (`CONSUMPTION`, `FREE`, `API_PREFIXES`, `SCHEMA`, таблицы моделей) — ровно те места, куда чаще всего надо попасть.

## [1.18.1] — 2026-08-22

Багфикс-релиз: 1.18.0 научил сессию знать о графе, но три инструкции, которые он в неё впрыскивал, оказались неверными. Все правки ниже подтверждены прогонами на живом репозитории (9.5к узлов), а не рассуждением.

### Fixed
- **`graphify query "<question>"` → `graphify query "<SYMBOL AND FILE NAMES>"`** (`code-graph-context.sh`, `code-graph.md`). Прожитый отказ: агент честно пошёл в граф первым делом, задал прозаический вопрос — и получил маркетинговые документы вместо кода, после чего решил, что граф бесполезен, и разослал веер агентов. Замер A/B на одном вопросе: `"LibraryModal kindLock onPick uploadArtifact"` вернул нужные файлы и функции; «как пользователь выбирает картинку из библиотеки медиа» вернул чужой README и доки, кода — ноль. Причина структурная: doc-узлов в индексе почти столько же, сколько code-узлов (3870 против 5837), а метки у них — заголовки разделов, поэтому естественно-языковой запрос садится на заголовки и до символов не доходит. Инструкция сама вела в яму: она буквально предлагала спрашивать вопросом.
- **`graphify . --update` → `graphify update .`** (там же, 3 места). Форма из документа не обновляет индекс: голый путь трактуется CLI как полное извлечение и на репозитории с документами падает с `error: no LLM API key found (481 doc/paper/image file(s) need semantic extraction)`. Владелец, которому агент предложил эту команду по STALE-ветке, получал ошибку про ключ вместо обновления. `/graphify <path> --update` — слэш-команда скила, не CLI.
- **Свежесть — по `built_at_commit` внутри `graph.json`, а не по mtime файла.** mtime отвечает на вопрос «файл трогали», а не «с какого дерева собран индекс»: его двигает любая прерванная пересборка, копирование и сохранение в редакторе. Поле пишется каждой сборкой и сравнивается с `git rev-parse HEAD` точно. mtime оставлен фолбэком для индексов, собранных до появления поля, и в этом случае формулировка честно говорит, что судит слабее. Проверено мутацией: подменённый `built_at_commit` даёт STALE с обоими SHA.

### Added
- **`code-graph.md` → «Чего граф НЕ ВИДИТ вовсе: символов внутри тел функций».** Экстрактор берёт объявления верхнего уровня и внутрь тела не заходит. Замер: React-компонент на 4131 строку дал 17 узлов, последний из которых — сам компонент на L524, то есть 3600 строк тела дали ноль символов; верхнеуровневые функции того же файла извлеклись нормально. Плотность по расширениям: `.ts` 72.6 узла на 1000 строк, `.mjs` 40.7, `.tsx` 24.1. Опасное следствие, ради которого раздел и написан: **отсутствие символа в графе не доказывает, что его нет в коде** — это самая тихая форма ложного вывода из индекса.
- **`code-graph.md` → «Известные грабли эксплуатации»** — три отказа, каждый прожит:
  - *Визуализация исчезает молча и уносит старый файл.* Потолок HTML-виза — 5000 узлов; выше него хук печатает `Skipped graph.html` **и удаляет ранее собранный `graph.html`** (`watch.py`, `except ValueError` → `stale.unlink()`). Владелец видит только пропавшую картинку: пересборка идёт отсоединённым процессом, в терминал не пишет. Лечится строкой `export GRAPHIFY_VIZ_NODE_LIMIT` в git-хуках (её сотрёт повторный `graphify hook install` — так и написано). Альтернативы для больших графов: `graphify tree` и агрегат по сообществам. Заодно зафиксировано, что **`graphify export html` из SKILL.md в CLI 0.9.5 не существует** — есть только `export callflow-html`.
  - *Вендорные каталоги перевешивают свой код.* Механизма ignore нет; `.vite/deps` дал 661 узел, и чужой пре-бандл стал самым «густым» файлом проекта в графе. Лечится `rm -rf <vendor-dir> && graphify update . --force` (`--force` обязателен: при уменьшении числа узлов перезапись иначе отклоняется).
  - *Журнал пересборок общий на машину и не помечает репозиторий.* Всё пишется в `~/.cache/graphify-rebuild.log`; у владельца с двумя графифай-репо строки идут вперемешку, и подряд идущие `9110 → 405 → 9674` читаются как сбой сборки, хотя это два проекта. Перед диагностикой — сверить, сколько на машине `graphify-out/`. Скачки внутри одного репо объясняет `post-checkout`: смена ветки запускает полную пересборку, а не инкремент.

### Не сделано (осознанно, решение владельца)
- **Хук по-прежнему молчит, когда графа нет.** Предложение поставить graphify живёт только в `code-graph.md` → «Bootstrap по согласию», то есть срабатывает, лишь если агент сам решит вызвать скил — ровно та замкнутая петля, которую 1.18.0 разомкнул для случая «граф есть». Разомкнуть её и для «графа нет» — это впрыск контекста в каждую сессию каждого не-graphified проекта, а нулевая цена для таких проектов была явным решением 1.18.0. Менять её без владельца нельзя.
- Судьи по `trigger-evals.json` (21 кейс) с 1.18.0 так и не прогонялись.

## [1.18.0] — 2026-08-20

### Added
- **SessionStart-хук `code-graph-context.sh`** — граф кода перестаёт быть триггером, который надо вспомнить, и становится фактом в контексте. Если в корне есть `graphify-out/graph.json`, сессия стартует уже зная путь, дату сборки, `fresh`/`STALE` относительно HEAD и правило композиции; графа нет — хук молчит (нулевая цена для не-graphified проектов). Причина бага: описание скила может сказать «используй меня, когда есть `graphify-out/`», но модель это условие проверить не может — в контекст на момент решения загружены только `description` скилов, а чтобы сходить на диск, надо уже решить сходить. Замкнутый круг; вся graph-дисциплина 1.15–1.16.1 лежала в lazy-reference и не доезжала до точки принятия решения. Хук едет в поставке — после `/plugin update` работает без правок пользовательского конфига.
- **Правило композиции** (`code-graph.md`, новый раздел «Композиция: граф заменяет Discovery, а не весь прогон») — порядок `graph → verify регионами → Workflow/агенты` не был записан нигде, из-за чего ultracode («всегда workflow») и graph-first читались как конкурирующие, а не как последовательные. Явно зафиксировано, что граф закрывает ориентацию, но НЕ даёт поведенческих фактов, и честная экономия — порядка половины Discovery, не всего прогона.

### Changed
- **`recursive-context`: Step 0 — code graph, перед размер-гейтом.** Проверка `graphify-out/graph.json` поднята из lazy-reference в тело скила: один `Bash`-вызов до `grep`/`Read`/`Workflow`/fan-out.
- **Триггеры `recursive-context` расширены формами задач, которые выглядят «не про кодовую базу»** (1018/1024): оценка трудозатрат, планирование, ревью, «где реализовано X», онбординг-доки, написание `CLAUDE.md` — включая `/init`. Наблюдавшийся отказ: агент классифицировал собственную задачу по жанру формулировки, а не по наличию индекса на диске, и разослал шесть агентов грепать структуру уже проиндексированного репозитория. Решение принимается по наличию файла, а не по жанру.
- **`myarchitect` → «Composes with»** получил явный пункт про граф перед любой фазой Discovery (раньше слова `graphify`/`graph.json` не встречались ни в одном `SKILL.md` — только в референсе).
- Red flags `recursive-context`: «это же не вопрос о кодовой базе, а оценка / план / ревью / доки» и «разослал агентов грепать структуру, не проверив `graphify-out/graph.json`».

### Не сделано (осознанно, к следующему проходу)
- `trigger-evals.json` расширен с 13 до 21 кейса (новые: оценка трудозатрат ×2, написание CLAUDE.md, `/init`, «где реализовано X», планирование раскатки + два near-miss отрицательных — docstring по готовому телу, bump версии в package.json). **Судьи по ним не прогонялись** — цифр покрытия для 1.18.0 нет, в отличие от 1.16.0/1.17.0. Прогнать до релиза.
- Хук проверен вручную по трём веткам (граф+git STALE, граф без git, графа нет → тишина, exit 0); end-to-end в живой сессии Claude Code — после `/plugin update`.

## [1.17.0] — 2026-07-06

### Added
- **Skill `design`** (feature-013) — architecture-aware дизайн-сессии: форк superpowers:brainstorming v5.1.0 (MIT-атрибуция). Диалоговое ядро сохранено (HARD-GATE, один вопрос за раз, 2–3 подхода, self-review); переопределены explore (get_project_context + code-graph + recursive-context), место спеки (док на узле, не docs/superpowers/specs/) и терминал (Workflow Z → writing-plans; план = файл-канон + зеркальный док с Source). Sketch mode отдаёт оцениваемый вариант в гейт Workflow I; эпики презентуются Event Storming канвасом до sequence.ok. Команда `/my-architect:design`; superpowers отключать не нужно (CON-008) — в проектах без my_architect продолжает работать оригинальный brainstorming.
- **Оверлей в myarchitect 1.15** — таблица переопределений трёх шагов оригинального brainstorming (на случай его срабатывания) + мосты: systematic-debugging Phase 4.5 → Workflow I/B; finishing-a-development-branch → ship=sync. Workflow I шаг 2 роутит в design (фолбэк — оригинал).
- Evals `skills/design/evals/design-evals.json`: RED→GREEN — триггеры 8/8 (3 судьи единогласно, 24/24 голосов), behavior dry-runs 4/4 (14/14 assertions), кросс-регрессия myarchitect 29/29 без дрейфа. README: секция design-sessions + 3-строчный CLAUDE.md-шаблон + совет skillListingBudgetFraction.

## [1.16.1] — 2026-07-03

### Added
- **Region-reads на verify** (code-graph, правило честности): кандидат графа приходит с `путь:строка` — verify читает регион ±30 строк (offset/limit или `sed -n`), не файл целиком; это главный конвертер пользы графа в экономию токенов. Assertion в behavior-кейсе 7; живьём наблюдалось в A/B-эксперименте.
- **A/B-замер «граф vs без графа»** на NestJS (2125 файлов, идентичные клоны, 3 класса вопросов, Sonnet): impact — паритет токенов (A: −16% вызовов); понимание подсистемы — **A дешевле в ~3.5×** (75.9k соло против ~262k у B с вложенным 5-агентным fan-out, вложенные 205.8k измерены из транскриптов); полный аудит — паритет (fan-out у обоих). Вывод в RESULTS.md: экономия графа реальна и селективна по классу задач; наивные сравнения недооценивают плечо со скрытой оркестрацией.

## [1.16.0] — 2026-07-03

### Added (закрытие пробелов покрытия по аудиту «до чего агент не додумается»)
- **Impact-вопросы по символам — самостоятельный вход**: «кто зовёт X», «что сломается при смене сигнатуры» (RU/EN) добавлены в description recursive-context (755/1024) и recipe map; в карте запросов — `graphify affected "X"` → verify по задетым файлам. Раньше такой вопрос вне трекаемой задачи не имел ни одного роутинга к графу. Триггеры: 30/30 голосов, дрейфа нет.
- **GRAPH_REPORT.md первым**: repo-audit шаг 0 и карта запросов велят читать готовую сводку (god-ноды, communities, surprising connections) до одиночных запросов — она уже посчитана. Behavior-кейс 10 (3/3).
- **Хук против вечного STALE**: если граф протух и git-хук не установлен — агент один раз предлагает `graphify hook install` (одним оффером с `--update`, без спама). Assertion в кейсе 8 (5/5).

## [1.15.0] — 2026-07-03

### Added
- **Bootstrap по согласию** (recursive-context/code-graph): графа нет + big-corpus задача по коду → агент один раз за сессию предлагает владельцу поставить и собрать граф (честная цена/выгода: `uv tool install graphifyy` (фолбэк pipx), локальная code-only сборка за секунды, git-хук, выбор коммитить/gitignore для `graphify-out/` — команде README рекомендует коммитить); на «да» — сам ставит, собирает, хук, и продолжает graph-first; на «нет» — базовые рецепты без повторных предложений. Молчаливые установки по-прежнему запрещены — ask-first доведён до действия. Behavior-кейс 9 (5/5 двумя независимыми грейдер-прогонами).

### Fixed
- **Роутинг в code-graph.md стал безусловным** для big-corpus задач по коду (recipe map + шаги 0 repo-audit/requirements-mining): раньше все указатели вели в рецепт только при НАЛИЧИИ графа — bootstrap-ветка была недостижима (Important, найдено ревью). Workflow D осознанно остаётся presence-gated (одиночная задача ≠ big-corpus).
- Оффер выровнен с README Graphify: uv-first; команде — коммитить `graphify-out/` (merge-driver из `hook install`), в .gitignore только `cost.json`/`cache/`; соло-вариант — весь каталог.

## [1.14.0] — 2026-07-03

### Added
- **Рецепт `code-graph`** в скиле recursive-context (`references/code-graph.md`) — персистентный локальный граф кода (Graphify-класс, `graphify-out/graph.json`) как источник КАНДИДАТОВ для repo-audit / requirements-mining / Workflow D: presence+freshness-check (mtime vs последний коммит, GNU-first stat-фолбэк — Linux-баг пойман ревью в docker), карта запросов (`/graphify query|path|explain`, MCP `query_graph`/`get_neighbors`/`shortest_path` — имена сверены с README), правило честности «граф = навигация и кандидаты, факт = только verify по живому файлу», фолбэк без деградации, запрет молчаливой установки инструмента.
- Evals: behavior-кейсы 7 (fresh → graph-first + verify) и 8 (stale → предупредить, предложить `--update`, не доверять), RED→GREEN 2/2 (8/8 assertions). LIVE на реальном репо: граф 2655 нод за секунды, дисциплина соблюдена включая незапланированный stale-кейс (граф старше HEAD на 16с — обнаружено и обработано), 10 verified-фактов; стоимость честно: навигация — да, экономия на needle-вопросе — нет (амортизация = гипотеза до статистики).

### Changed
- **myarchitect 1.14** — Workflow D шаг 1: при свежем локальном графе кода связи символов сперва у графа, факты — после verify по файлам (правила в recursive-context/references/code-graph.md).

## [1.13.0] — 2026-07-03

### Added
- **Skill `recursive-context`** — дисциплина Recursive Language Models (arXiv:2512.24601) нативными средствами Claude Code для oversized-входов: размер-гейт ДО чтения (>256 КБ / >5000 строк; пробы ≤50 строк), index-don't-ingest (нарезка кодом в scratchpad, coarse-pass grep для needle-задач), fan-out изолированных суб-агентов через Workflow `pipeline()` со schema-возвратами, рекурсия = loop-until-small с доказуемой терминацией (no-progress guard), честное покрытие (`failedGroups`, никаких silent caps), фолбэк на параллельные plain `Agent` без Workflow. Рецепты: `giant-file`, `repo-audit`, `requirements-mining` (факты `{claim, evidence_path, confidence}`, «факт без пути — не факт», дыры → `[факт: …]`); канонический map-reduce скрипт с защитным парсом `args` (живая находка L1: args может прийти JSON-строкой).
- Evals `recursive-context`: `trigger-evals.json` (6 позитивных + 4 негативных), `behavior-evals.json` (6 dry-run кейсов + live-критерии L1/L2), детерминированный генератор фикстуры `gen-fixture.sh` (~49 МБ, 12 иголок, guard аргументов). RED→GREEN→LIVE в `RESULTS.md`: триггеры **60/60 голосов** (3 судьи × 20 запросов, включая кросс-регрессию против myarchitect), поведение **6/6 кейсов (19/19 assertions)** с живой проверкой фолбэк-ветки, live L1 **12/12 иголок** настоящим Workflow-прогоном (60 map-агентов, 0 упавших групп), live L2 — **40 verified-фактов с путями** на реальном репо + 5/5 выборочных проверок.

### Changed
- **myarchitect 1.13** — Workflow Z шаг 3 и Workflow I шаг 3: при доступном репозитории факты из кода добывает `recursive-context`/requirements-mining (пометка `[факт: код <path>]`); секция Composes with — новый сосед-скил. Description не тронут.

## [1.12.0] — 2026-07-03

### Added
- **Initiative gate** (`references/initiative-gate.md`) — свод правил формирования инициатив (гейт 7 вопросов, правила текста, процесс «две корзины»); единственный источник истины для правил — воркфлоу и агенты ссылаются, не дублируют.
- **Workflow I — Authoring an initiative (DECIDE)**: фильтр «две корзины» (с ask-first при неясном объёме) → интервью по гейту только по дыркам (правило фактов: факт / оценка / цель, дырка → литеральный `[факт: …]`) → спина 7×1 → PROPOSE-then-CONFIRM → эпик фиксированной структуры + ноды по живым `levelNames`; «не делаем» (Опция 0 / нет потребителя) и «не сейчас + триггер пересмотра» — легитимные успешные исходы.
- **Workflow R — Business-Owner review (read-only)**: 5 проверок (generic-фразы, «было → станет» + чужая дельта, статус-кво-тест, «если не делать», противоречия и регистр) + блокер-скан незакрытых `[факт: …]`; выход — таблица «цитата → почему слабо → фикс из фактов дока → needs_user_fact» со счётом блокеры/рекомендации; «одна слабость — одна категория».
- Команды `/my-architect:initiative` и `/my-architect:bo-review` (тонкие обёртки); агенты `initiative-author` (Write/Edit для файла-канона эпика, субагентная WAIT-семантика) и `initiative-reviewer` (read-only: 4 читающих тулла + 15 мутаторов в `disallowedTools`).
- Evals: `initiative-evals.json` (роутинг в обе стороны / поведение / фикстура) + `fixtures/00-EPIC-weak.md` (13 заложенных слабостей с манифестом, включая обе CTO-фразы и противоречие «опора ↔ уже работает»); `trigger-evals.json` +9 кейсов. RED→GREEN в `RESULTS.md`: триггеры 9/9 + регрессия 20/20, роутинг 6/6, поведение 7 dry-run'ов, фикстура **13/13** (порог ≥10).

### Changed
- Workflow Z шаг 3: **четыре правила гейта** на upfront-требования (потребитель поимённо; «Сделаем X → актор сможет Y → увидим по Z»; модальность ЦЕЛЬ/СЕЙЧАС; стоп-лист) + мост к ask-first шага 1.
- SKILL.md: карта цикла — шаг «0. Decide → Workflow I» и publish-check Workflow R; триггеры инициатив в description (923 символа, ≤1024); Event Storming-абзац уточнён (после Decide-гейта); новый само-триггер про структурную работу без решения «делать ли».

## [1.11.0] — 2026-06-29

### Added
- **Event Storming canvas guidance** in the `myarchitect` skill. A new `event-storming` diagram type for collaborative domain/event modeling: author it with `create_diagram({diagramType:'event-storming', dsl})` on an epic/initiative, or embed a ` ```event-storming ` block in a node doc. The DSL is line-based, agent-native and round-trippable — `group "Context"` swimlane frames (cards inside move together), nested `[event|command|policy|readmodel|actor|aggregate|external|hotspot] "label"` cards, free cards with an `@x,y` pin, and `connect "A" -> "B"` causal arrows. It can also be created from the hierarchy node menu. Documented in `references/forming-nodes.md`; positions it as the "where the HOW lives" for domain flow + open questions (hotspot = neon-pink rotated diamond), above box/ASCII relationship graphs.
- **Event Storming as a sequencing control (process rule + MCP).** New SKILL.md lifecycle rule: when working an **epic/initiative**, by default run Event Storming as a sub-task before code and re-validate the sequence during implementation (strong default; skip only for trivial 1–2-step nodes). Backed by the MCP surface — `create_diagram(nodeId:…)` authors the board on the node; `get_diagram` returns a `sequence` analysis surfacing story breaches (event with no cause, command with no resulting event, policy that doesn't bridge, isolated cards, unresolved hotspots); `update_diagram` refines it until `sequence.ok`. WHY: at the epic/initiative altitude this catches missing steps and wrong order before and during coding, and keeps open questions visible.

### Compatibility
- **Skill-text only, but gated:** requires an app + `@my-architect/mcp` build where the `event-storming` diagram type is registered AND the MCP tools `create_diagram(nodeId)`, `get_diagram` (sequence analysis), `update_diagram` ship (feature-006). Until it ships to my-architect.app, `create_diagram` rejects this type and the sequence tools are absent — do not advertise it as live before the app/MCP deploy (avoids the "done-locally-not-shipped" trap).

## [1.10.0] — 2026-06-25

### Added
- **Verify-before-elevate guidance** (story-078) in `references/forming-nodes.md` + a `Don't` in `SKILL.md`: a node that asserts an integration ("X reads via Y", "calls service Z") must be verified against the code BEFORE creation. Unverified → a `draft` with a `VERIFY:` marker, not a confident block — a fabricated integration in the tree is worse than its absence (it steers work wrong). Altitude is about value; this is about truth — both checked pre-`build_hierarchy`.
- **Design-doc location guidance** (story-079) in `SKILL.md` "Composes with": when the architect is the project workspace, final design docs live ON nodes via `create_doc` (Workflow C), not in a local `docs/superpowers/specs/` — `brainstorming` yields, so the source of truth is not split between repo and nodes. Notes `update_doc` `find`/`replace`/`section` for long-doc edits.
- **Decomposition evals** (story-076) — `evals/decomposition-evals.json`: 4 prose-feature prompts that grade the proposed `build_hierarchy` tree for *altitude* (building blocks vs task-slices), the behavioral regression net for story-074/075. Embeds the MM case + over-split, multi-block, and order-as-dependency cases. Documented in `evals/RESULTS.md`.

### Compatibility
- Skill-text only. Best paired with `@my-architect/mcp` ≥ 1.5.3 (update_doc patch edits, `add_requirements`, `get_project_context` summary view) shipped alongside.

## [1.9.0] — 2026-06-25

### Added
- **HTML-wireframe recommendation** in the `myarchitect` skill (`references/forming-nodes.md`, Altitude section): when a building block needs a UI wireframe or a conceptual block-diagram, **prefer** authoring it as a self-contained ```html fragment (inline CSS, no external scripts) in the node's doc — My Architect renders it as a live preview in an isolated `sandbox` iframe next to Documents, at higher fidelity than ASCII art, and keeps the artifact attached to the block. This is where the "how" lives for design. ASCII/`box`/`mermaid` stay for quick sketches and relationship graphs; conceptual screen layouts go to HTML. Motivated by the MM-test post-mortem (the "Layers" wireframe had to be drawn in low-fidelity ASCII).

### Changed
- **Altitude lint is now live, as a warning.** `build_hierarchy` / `update_node` return non-blocking `altitude_warnings` when a title leads with a code-artifact noun (Коллекция/Поле/Endpoint/Hook/Migration/…) or a task verb (добавить/создать/прокинуть/add/create/wire/…) — the title names an artifact or a step, not a building-block outcome. It complements the RFC-013 *formulation* lint (which hard-rejects): formulation catches *how a node is named*, altitude catches *how high it is sliced*. Re-name to the observable result; the artifact stays in the description. Requires `@my-architect/mcp` ≥ 1.5.2.

### Compatibility
- Skill-text + MCP-client change. The wireframe rendering ships in the My Architect app (sandboxed iframe for ```html blocks and node docs); the `altitude_warnings` ship in `@my-architect/mcp` ≥ 1.5.2.

## [1.8.0] — 2026-06-24

### Added
- **Feature-altitude guidance** in the `myarchitect` skill (story-074): a new **Altitude** section in `references/forming-nodes.md` teaches feature-as-**building-block** — the thinnest independently-shippable slice with an observable result (may cut across services), not a code-layer task. Adds the **merge-test** and **demo-test** (run pre-flight before `build_hierarchy`), result-not-artifact title grammar, "implementation + `file:line` → acceptance/doc, not child nodes" (anchors become impl-notes, never lost), cross-cutting≠feature, order = dependencies + releases, and a granularity-budget smell. A lean pointer from the core lifecycle map. Complements — does not replace — the RFC-013 formulation lint: that catches *how a node is named*, this catches *how high it is sliced*.

### Compatibility
- Skill-text only; no MCP/API change. The matching server-side title-lint extension (flagging artifact/task titles) ships separately.

## [1.7.0] — 2026-06-22

### Changed
- **Progressive-disclosure refactor of the `myarchitect` skill** (story-062): `SKILL.md` is now a lean ~100-line core (3 principles + setup ladder + always-first + the feature-lifecycle map as a *router* + decision rubric + Don't guardrails). The detailed procedures moved into `references/` and load on demand: `references/workflows.md` (full Workflow Z/D/A/B/C bodies + Description template + the `plan_release` note) and `references/forming-nodes.md` (preset/level model, granularity tests, title lint, `build_hierarchy`, `move_node`/`set_node_type`). Behaviour and the workflow letters (A/B/C/D/Z) are unchanged — the slash commands stay wired and the map tells the agent which reference to open at each step. All behavioural content preserved (verified token-by-token); regression-checked with trigger + behavioural evals (`evals/`).

### Compatibility
- No behavioural or API change — `description` (the trigger) is byte-identical. Same `@my-architect/mcp` requirements as 1.6.0.

## [1.6.0] — 2026-06-22

### Added
- **/my-architect:feature** command — the CREATE entry point of the lifecycle. A thin wrapper over Workflow Z: dispatches the new feature-author agent to turn prose into a proposed `build_hierarchy` tree + upfront requirements + optional doc, presents it, and writes only after you confirm (propose-then-confirm gate), then `validate_project` + echoes the created IDs.
- **Four plugin agents** (`agents/`, auto-discovered, each runs in its own context): **feature-author** (Workflow Z — the engine behind `/feature`), **reconciler** (verify draft nodes against the codebase and close what shipped, only with evidence), **debt-scanner** (Workflow A scan-for-gaps + Workflow B — file each surfaced deferred/caveat/known-issue, de-duped), **progress-auditor** (read-only status audit with drift flags; uses `disallowedTools` to stay read-only).
- **Debt-scan hook** (`hooks/hooks.json`): a single `PostToolUse` hook matched to the `complete_task` MCP tool (`mcp__plugin_my-architect_my-architect__complete_task`) that, on feature close, reminds Claude to run the scan-for-gaps pass and dispatch the debt-scanner. Exactly one hook, scoped to one tool — nothing fires on unrelated turns.
- Skill **drift-prevention guidance**: a **ship = sync** rule (any user-visible release — a feature-shipping commit or a tagged version — moves the matching node to its done/next status in the SAME turn) added to the lifecycle map and the Don't section; Workflow Z step 2 hardened so a shippable feature is never authored as one childless node (always ≥1 child slice per the project's `levelNames`), cross-referencing the new `validate_project` **status-rollup-lag** warning.

### Changed
- README: documents the commands, agents, and hook; clarifies that there is no marketplace-author auto-update toggle (auto-update is a per-user setting; the manual `/plugin update` path is reliable, and the MCP server always runs `@latest`).

### Compatibility
- No new MCP tools required. The `status-rollup-lag` warning is server-side (live on my-architect.app); the `delete_node` fix ships in `@my-architect/mcp` ≥ 1.5.1. Still requires `@my-architect/mcp` ≥ 1.5.0 for `move_node`/`set_node_type` + the title lint.

## [1.5.0] — 2026-06-16

### Added
- Skill **Workflow Z — Authoring a feature from scratch (CREATE)**: the missing front of the lifecycle — prose → `build_hierarchy` tree (feature + stories, tasks lazily) → **upfront requirements** (`add_requirement` FR/NFR/SAR/CON, no longer a deferred-only afterthought) → optional node doc (Workflow C) → release via `bulk_update_nodes` → `validate_project` + echo created IDs. Includes a story/task **breakdown heuristic** (when a feature needs stories, when a story needs tasks).
- Skill **"Feature lifecycle — the map"**: orders the workflows as Create (Z) → Work (D) → Close (A) → File deferred (B), with Docs (C) woven through. Authoring now **leads** the skill instead of closure.
- **Preset-aware hierarchy**: Forming-nodes, Workflow Z, and Setup now read the project's level scheme (fixed at init by the `scaffold_project` preset — `agile` Epic→Feature→Story→Task, `safe` Initiative→Epic→Feature→Story, `simple` Category→Item, or `custom`) instead of assuming the agile stack. Granularity tests carry across presets, and the skill won't invent a level absent from `levelNames` (e.g. SAFe has no Task). Verified against product source.

### Changed
- **Workflow D** moved into the WORK slot (after Z, before A) and now reads `get_requirements({inherited:true})` alongside the node docs before coding. Workflow **letters kept stable** (A/B/C/D) so the `/next`, `/doc`, `/progress`, `/reconcile` commands stay wired; the map — not the alphabet — defines the sequence.

### Compatibility
- No new MCP tools required. Still requires `@my-architect/mcp` ≥ 1.5.0 (for `move_node`/`set_node_type` + the title lint introduced in plugin 1.4.0).

## [1.4.1] — 2026-06-10

### Fixed
- README: token location updated to the new app UI — **API Keys** page (user menu → API Keys) replaces the old *Settings → Connect Agent* path. The app now also features a **Claude Skills** tab (first, recommended) on that page with the exact `/plugin marketplace add` + `/plugin install` commands from this README. Doc-only release; skill and plugin config unchanged.

## [1.4.0] — 2026-06-07

### Changed
- **Forming nodes** title rule sharpened to RFC-013: *name the entity (noun/outcome), not the work (verb/steps/acceptance/scope)*, with the real ❌→✅ rewrite. Adds lint awareness — `build_hierarchy` / `update_node` now **reject** step/scope/acceptance titles (arrow-pipelines, `+`-lists, `a/b/c`/`×` matrices, comma-lists, impl-in-parens, >10 words; `(RFC-NNN)` + single-arrow allowed), so the skill tells the agent to name it right the first time.

### Added
- **Reclassification guidance**: when a node is mis-typed or mis-placed, use `move_node` (re-parent, levels/type reconcile, cycle/depth guards) or `set_node_type` (relabel in place, refs preserved) instead of `delete_node` + recreate. Notes that `validate_project` surfaces ladder inversions (epic under a story).

### Compatibility
- Requires `@my-architect/mcp` ≥ 1.5.0 for `move_node` / `set_node_type` and the creation-time title lint.

## [1.3.0] — 2026-06-07

### Added
- Four slash commands (auto-discovered from `commands/`): **/my-architect:next** (pull + work the next task via Workflow D), **/my-architect:progress** (project progress + routing), **/my-architect:doc** (author/update a node's source-of-truth doc via Workflow C), **/my-architect:reconcile** (sweep draft nodes against the codebase, close what's already shipped). Thin prompt wrappers over the my_architect MCP flow + the myarchitect skill.

### Compatibility
- No new MCP tools required beyond 1.1.0's set; still requires `@my-architect/mcp` ≥ 1.4.0.

## [1.2.0] — 2026-06-05

### Added
- Skill section **Forming nodes — the hierarchy model**: level/granularity table (Epic → Feature → Story → Task, read live from `project.levelNames`), what makes a good node (outcome title, lead-with-fact description, correct parent + release, one granularity per node), and `build_hierarchy` to create a feature tree in one call before coding.
- Skill **Workflow D — Working a task against the architect**: the during-work loop — read the node + its docs before coding, form child nodes as scope emerges, `update_doc` the moment understanding changes, `validate_project` → `complete_task` at close.

### Changed
- Scope reframed: the skill now covers using the architect as a **living source of truth during work**, not only backlog touchpoints. New opening principle, during-work load triggers, narrowed "when NOT to load", and a `Don't` against letting a node/doc go stale (sync in-turn or mark `blocked`).
- `description` extended with during-work triggers (starting/implementing a tracked feature, forming a node tree, keeping a doc current).

### Compatibility
- No new MCP tools required beyond 1.1.0's set; still requires `@my-architect/mcp` ≥ 1.4.0.

## [1.1.0] — 2026-05-29

### Added
- Skill **Workflow C — Authoring docs as source of truth**: when to write a doc, the create / read / update / delete lifecycle, and the `validate_project` gate before `complete_task`. Covers `list_docs`, `get_doc`, `create_doc` (`nodeId` attaches), `update_doc`, `delete_doc` (`nodeId` detaches), `validate_project`.

### Compatibility
- Requires `@my-architect/mcp` ≥ 1.4.0 (new doc tools + `GET /api/projects/:pid/validate` route on the server).
- Plugin MCP config still resolves `@my-architect/mcp@latest`, so the new tools reach users automatically once the npm release publishes; no user-side change beyond updating the plugin to 1.1.0 for the new skill text.

## [1.0.1] — 2026-05-03

### Added
- `author` field in `plugin.json` (name, email, url) — silences the "No author information provided" warning from `claude plugin tag` and provides attribution metadata for the plugin registry.

### Changed
- No functional or behavioural changes. Skill content, MCP config, and decision rubric are unchanged from 1.0.0.

## [1.0.0] — 2026-04-29

### Added
- Initial release of the `my-architect` plugin.
- Skill `myarchitect` — proactive backlog tracker that creates my_architect nodes for surfaced gaps (deferred / caveat / known issue), with a 3-lane decision rubric (tech-debt / future-with-trigger / strategic-ASK).
- Auto-configured MCP server `@my-architect/mcp@latest` via `mcpServers` in `plugin.json`. User supplies `MCP_API_KEY` from shell env; `MA_API_URL` defaults to `https://my-architect.app`.

### Compatibility
- Claude Code 2.0+
- `@my-architect/mcp` ≥ 1.2.1
- Node ≥ 20
