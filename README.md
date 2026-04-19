# Agent Core

Universal building blocks for AI coding agents. Rules, commands, skills, and patterns — editor-agnostic, org-agnostic, ready to fork and layer on top of.

## What This Is

A curated set of **instruments** (markdown files) that make AI coding agents better at their job. Not a framework. Not a runtime. Just good defaults you copy into your workspace.

These instruments work with any AI coding tool that reads markdown configuration: [OpenCode](https://github.com/opencode-ai/opencode), [Claude Code](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code), [Cursor](https://www.cursor.com/), [GitHub Copilot](https://github.com/features/copilot), or anything else that follows the pattern.

## Structure

```
agent-core/
├── rules/          → Behavioral principles your agent follows
├── commands/       → Slash commands for common workflows
├── skills/         → Opt-in specialized workflows (PR review, releases, etc.)
├── agents/         → Agent role definitions
├── docs/           → Guides for working with agents effectively
└── examples/       → Reference implementations for specific editors
```

## What's Inside

### Rules (always-on principles)

| File | Purpose |
|------|---------|
| `behavioral.md` | Coding discipline: think before coding, simplicity first, surgical changes, goal-driven execution |
| `memory.md` | How agents should manage persistent knowledge across sessions |
| `coding-standards.md` | TypeScript/JavaScript conventions and quality standards |
| `docs.md` | Documentation update discipline |

### Commands (on-demand workflows)

| Command | Purpose |
|---------|---------|
| `/review` | Structured code review with security, performance, and correctness checks |
| `/deploy-check` | Pre-deployment verification checklist |
| `/email` | Draft professional emails with tone and structure awareness |
| `/summarize` | Summarize conversations, documents, or code changes |

### Skills (specialized recipes)

| Skill | Purpose |
|-------|---------|
| `pr-review` | Deep pull request review with confidence scoring |
| `git-release` | Semantic versioning, changelog generation, tag management |
| `email-draft` | Multilingual email drafting with context-aware formatting |
| `research` | Deep research with source citations and structured analysis |

### Agents

| Agent | Purpose |
|-------|---------|
| `writer` | General-purpose writing agent for docs, content, and communication |

### Docs

| Guide | Purpose |
|-------|---------|
| `agent-care-guide.md` | How to maintain agent health, manage context, and avoid drift |
| `contribution-guide.md` | How to contribute new instruments or improve existing ones |

## How to Use

### Quick Start

1. **Fork or clone** this repo
2. **Copy** the instruments you want into your editor's config directory
3. **Layer your own** rules, commands, and skills on top

For OpenCode specifically, see [`examples/opencode-setup/`](examples/opencode-setup/).

### The Layering Model

Agent Core provides **universal defaults**. You're expected to layer organization-specific and personal instruments on top:

```
Agent Core (universal)        ← this repo
    ↓
Your Org Layer (team rules)   ← your private config
    ↓
Your Personal Layer (taste)   ← your local overrides
```

Each layer can override or extend the one above it. Agent Core never assumes anything about your org, your tools, or your preferences.

### Vendor-From, Not Depend-On

These are **files you copy**, not a package you install. Your copies are yours — modify them, extend them, delete what you don't need. If Agent Core updates, you choose what to pull in.

This is intentional. AI agent configs are flat files read at startup. There's no import mechanism, no override system, no framework complexity. Just files.

## Design Principles

- **Editor-agnostic**: Works with any tool that reads markdown config
- **Org-agnostic**: Zero references to any specific company, team, or person
- **Opinionated but not rigid**: Strong defaults, easy to override
- **Instruments over frameworks**: Each file is self-contained and useful alone
- **Quality over quantity**: 15 instruments that work well > 100 that don't

## Examples

The `examples/` directory contains reference implementations showing how to wire these instruments into specific editors:

- **[OpenCode Setup](examples/opencode-setup/)** — Commands, skills, and reference configs for [OpenCode](https://github.com/opencode-ai/opencode)

Want to add an example for your editor? See the [contribution guide](docs/guides/contribution-guide.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines. The short version:

- Instruments must be **fully agnostic** — no company names, no tool-specific paths, no personal references
- Quality over quantity — propose improvements to existing instruments before adding new ones
- Every instrument should be useful **standalone**

## License

[MIT](LICENSE)
