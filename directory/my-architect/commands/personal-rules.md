---
description: Deliver your personal rules from one private file into Claude Code and Codex instruction files, shown first and written only after your yes
---
> **Directory edition.** This edition has no helper scripts. A step below that runs `scripts/*.mjs` needs the full edition from the `d7561985/my-architect-marketplace` marketplace in Claude Code. Without it, tell the user which step was skipped and why; do not imitate the script by hand.

Personal rules are the user's own preferences that hold across their projects (who pays for model calls, commit attribution, writing style, tool choices). Their canon is **one file in a private git repository** the user owns; this command copies it into the instruction files of the agents installed on this machine, inside a marked block, together with the short always-on core of the general practices (`skills/practices/core.md` of the installed plugin). The core is there because a skill loads only when the agent calls it: live sessions without it followed the practices noticeably worse. A plugin update that changes the core makes `check` report the block as stale. General practices come with the plugin (`practices` skill), and project rules live in the project's `AGENTS.md`; neither goes into the personal file. See `skills/practices/references/lesson-routing.md`.

Run only when the user asked for it (this command, "set up my rules on this machine", "update my personal rules"). Never from hooks, never as a side effect of other work.

1. **Find the source.** Use the path or repository the user named; on a machine where it is not yet present, ask once for the private repository and clone it (for example `gh repo clone <owner>/<repo> ~/agent-rules`). If it exists, refresh it with `git -C <repo> pull --ff-only` and report a failed pull instead of using a stale file silently. Do not create a repository, make one public or push to it without the user's explicit yes.
2. **Check and show.** Run
   ```sh
   node "${CLAUDE_PLUGIN_ROOT}/scripts/personal-rules.mjs" check --source <repo>/personal.md
   node "${CLAUDE_PLUGIN_ROOT}/scripts/personal-rules.mjs" diff --source <repo>/personal.md
   ```
   (resolve the installed plugin directory if `CLAUDE_PLUGIN_ROOT` is not set). Show the user the diff for each file: `~/.claude/CLAUDE.md` for Claude Code, `$CODEX_HOME/AGENTS.md` or `~/.codex/AGENTS.md` for Codex. An agent that is not installed is skipped, never created. A malformed block is reported for manual repair.
3. **Write after yes.** Only after the user says yes to the shown change, run the same command with `apply --yes`. The script writes only between `<!-- my-architect:personal-rules begin … -->` and `<!-- my-architect:personal-rules end -->`, keeps every other line of the file, saves a backup next to it and refuses if the file changed meanwhile.
4. **Verify.** Run `check` again: every installed agent reports `current`. Tell the user which files changed and where the backups are. New sessions pick the rules up; running sessions do not.

To change a personal rule later: edit the source file, commit it in its repository after the user's yes, then run this command again — the block is replaced, not duplicated.
