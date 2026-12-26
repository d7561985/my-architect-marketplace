# My Architect plugin

My Architect keeps a project's plan, requirements, issues and diagrams in one model that people and AI agents share. This plugin teaches Claude how to work with that model: it reads the relevant context before changing code, records deferred work and known issues instead of losing them, keeps requirements and tests linked, and claims, reports and delivers work through the shared queue. One install brings the skills, agents and commands together with the My Architect MCP server.

## Install

1. In Claude Desktop, claude.ai or Cowork open **Customize → Plugins**, find **My Architect** in the directory and install it.
2. On the plugin's **Connectors** tab press **Connect**, sign in to My Architect with Google and press **Allow**.

A plugin installed in your Claude account also appears in Claude Code when you sign in there with the same account. Run `/reload-plugins` or restart Claude Code to load it, then use `/mcp` to check that `my-architect` is connected.

## Examples

Ask in your own words, in any language. These requests work once the server is connected:

- **"Create a My Architect project for this app and break the first release into epics and features."** Claude proposes the structure, creates the project and shows you the tree it saved.
- **"What should I work on next in My Architect?"** Claude reads the shared queue and the project context, then names the next epic or task with its requirements and what blocks it.
- **"The export loses the last row on large files. Record it so we don't lose it."** Claude checks that the issue is not recorded yet, adds it to the project and links it to the feature it belongs to.
- **"Which requirements of the checkout feature are still open?"** Claude finds the feature in the product catalog and lists its requirements with their status.

## How it connects

The MCP server is `https://my-architect.app/mcp`. You sign in once with your Google account and approve the app on a consent screen; the plugin stores no key and reads nothing from your environment. You can see and disconnect every connected app in My Architect under **Connect agents → Connected apps** in the account menu.

## Directory edition

This is the edition published in the Anthropic plugin directory. It has the skills, agents, commands and the MCP connection, but no hooks and no helper scripts. The full edition from the `d7561985/my-architect-marketplace` marketplace adds checks at the start of each Claude Code session and the scripts behind `/my-architect:init` traceability and migration packages. Install one edition only; installing both loads the skills twice.

## What it reads and changes

The plugin's MCP server works on your My Architect projects in both directions. Read tools return project context, requirements, issues, documents and diagrams. Write tools create and update work items, requirements, issues, documents and diagrams, claim and report work in the shared epic queue and apply migration packages; some tools delete nodes, requirements or documents. Each tool declares whether it reads, changes or deletes data, so Claude can ask you before it runs a tool that changes or deletes something. Changes are saved to the project on my-architect.app, and everyone with access to that project sees them.

## What it runs, reads and sends

- **Sends:** requests only to the My Architect MCP server, `https://my-architect.app/mcp`, after you sign in.
- **Reads:** project files that Claude already works with when you ask it to, such as `AGENTS.md`, `CLAUDE.md` and the `.architect` folder of your repository.
- **Runs:** nothing on its own. The plugin installs and downloads nothing and reads no key from your environment. If tools such as Graphify, Context7 or the `my-architect-mcp` command are already installed or connected on your machine, the skills can use them; without them the skills still work.
- **Changes:** your projects in My Architect, through the write tools described above. It does not edit Claude's instruction files or memory: when a rule belongs in `AGENTS.md` or `CLAUDE.md`, Claude shows you the text and you add it.

## Privacy and support

The plugin sends requests only to My Architect. Read the [privacy policy](https://my-architect.app/privacy.html) for how project data is handled. Documentation lives at [my-architect.app/docs](https://my-architect.app/docs/), and questions or problems go to [GitHub issues](https://github.com/d7561985/my-architect-marketplace/issues). If you find a vulnerability, report it privately as [SECURITY.md](https://github.com/d7561985/my-architect-marketplace/blob/main/SECURITY.md) describes, not in a public issue.

## License

MIT
