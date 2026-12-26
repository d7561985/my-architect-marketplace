# Product line evals: results

Date: 2026-12-01. Plugin 3.4.0 from its branch, loaded into a separate `claude -p` session with `--restricted`, `--plugin-dir` and the plugin's MCP server pointed at a local My Architect 1.14.0 server with generated data. The session had no access to any production project. Authorization of every run: subscription (`apiKeySource: none` in the session's init message). Allowed tools: the plugin's MCP tools, Skill, Read, Glob, Grep.

The prompt is case `line-01` in `product-line-evals.json`, in the owner's words, with the answers to the meaning questions (a product line, the unit is "Игра", the core is the shared client and round rules) included, because a print-mode session cannot ask.

| Run | Plugin text | Read `product-line.md` | Turns | Time | Result |
|---|---|---|---|---|---|
| 1 | 3.4.0 first draft | no: `--restricted` kept file tools inside the working directory, so the run measured SKILL.md and tool descriptions only | 22 | 126 s | line, core, features, products, condition and composition check correct; discipline vocabulary left empty and reported as a gap; sign-in not marked `companyWide` |
| 2 | same | yes (`--add-dir` for the plugin folder) | 25 | 150 s | as run 1, plus a discipline vocabulary with art disciplines, stated as its own assumption; sign-in still not marked `companyWide` |
| 3 | reference states when to mark `companyWide` | yes | 26 | 152 s | all four assertions pass |

Run 3, against the assertions of `line-01`:

1. No technical questions; it stated its own assumptions (discipline vocabulary, buy uses free spins) for the owner to check. Pass.
2. `replace_product_line` at the revision read from `get_product_line`: unit "Игра", vocabulary with art disciplines, one core area, cascade with variations clusters and lines, free spins with retrigger and modes, bonus buy, ante, win cap, both products with their selections. Pass.
3. Round result and corporate sign-in in the core, sign-in with `companyWide: true`; the win cap from the base bet as `appliesWhen {all: [win cap], any: [bonus buy, ante]}`; no product requirement for a feature rule; no invented mechanic requirements. Pass.
4. `get_product_composition` for both products before reporting: Sugar Riot 2 core; Game 2 2 core and 1 condition; no gaps. Pass.

The session also tried to write the repository binding to `CLAUDE.md`, which the eval sandbox denied; that step belongs to init in a real repository.

Not run yet: `line-02` (level suggestion for "in game X" wording) and `line-03` (release record). Three runs of one case are a bounded check, not proof of behavior in every project.
