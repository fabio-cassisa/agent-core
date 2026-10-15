# Agent Core

Drop-in markdown instruments for AI coding agents: rules, slash commands, skills, and an agent role. They work with Claude Code, OpenCode, Cursor, or any tool that reads markdown configuration. A small Node toolkit backs the design commands.

Nothing here is a framework or a package. You copy the files you want into your agent's config, then edit them to fit. The files have no runtime and no import system, so nothing upstream breaks your setup.

## What you get

| Type | Count | What it does |
|------|-------|--------------|
| **Rules** | 4 | Always-on principles: working discipline, memory, coding standards, docs |
| **Commands** | 14 | Slash commands for reviews, deploy checks, writing and design work |
| **Skills** | 4 | Longer workflows loaded when needed: PR review, releases, email, research |
| **Agents** | 1 | A writing role |
| **Design scripts** | 9 | Node scripts behind the design commands (in `scripts/`) |

### Rules

| File | Purpose |
|------|---------|
| `rules/behavioral.md` | Working discipline: plan before acting, verify, surgical changes, error recovery, secret-file guardrails, no AI attribution in shipped work, file-output hygiene |
| `rules/memory.md` | How to run a persistent knowledge system across sessions: capture, consolidation, compaction |
| `rules/coding-standards.md` | Universal TypeScript and JavaScript quality rules |
| `rules/docs.md` | Keeping docs in step with changes, and which source wins when sources conflict |

### Commands

| Command | Purpose |
|---------|---------|
| `/review` | Code review that picks a review mode from the changed-file paths; `--follow-up` answers the review threads after fixes |
| `/deploy-check` | Pre-deployment checklist that runs build, test and lint itself |
| `/summarize` | Summarize a file, PR, thread or pasted content |
| `/email` | Draft a professional email (uses the `email-draft` skill) |
| `/memory-recall` | Two-layer memory lookup (wiki first, then vector search). Needs a memory MCP server that exposes `query_compiled_wiki` and `search_merged_knowledge` |
| `/brand-audit` | WCAG contrast matrix and accessibility grades for a brand palette |
| `/design-tokens` | Generate CSS, Tailwind, SCSS or JSON tokens from brand colors |
| `/brand-guide` | Multi-page PDF brand guideline from brand colors |
| `/design-pipeline` | Render HTML (or a prompt, via the optional Stitch SDK) to images at several sizes |
| `/presentation` | Build a PDF slide deck from JSON or Markdown |
| `/pdf-utils` | Create, merge, watermark and inspect PDFs |
| `/psd-utils` | Inspect and extract Photoshop files without Photoshop |
| `/design-principles` | Load the bundled design-principles reference for critique or building |
| `/design-ref` | Load one brand's design spec from a local brand library (see [Design references](#design-references)) |

### Skills

| Skill | Purpose |
|-------|---------|
| `pr-review` | Mode-aware PR review with a check registry (security, silent failures, code quality), confidence scoring, a false-positive filter and follow-up replies |
| `git-release` | Semantic versioning, changelog generation, tags and release notes |
| `email-draft` | Email structure templates, tone matching and multilingual guidance |
| `research` | Deep research with cited sources and a structured recommendation |

### Agents and docs

- `agents/writer.md`: a writing role for docs, posts and proposals.
- `docs/guides/agent-care-guide.md`: keeping an agent setup healthy (context, drift, maintenance).
- `docs/guides/contribution-guide.md`: how to add or improve an instrument.

## Quick start

Clone this repo next to your project, then copy what you want into your agent's config.

**Claude Code**

```bash
mkdir -p .claude/commands .claude/skills
cp agent-core/commands/review.md agent-core/commands/deploy-check.md .claude/commands/
cp -R agent-core/skills/pr-review .claude/skills/
```

For rules, reference them from your `CLAUDE.md` with an import line such as `@agent-core/rules/behavioral.md`, or paste in the sections you want. The extra frontmatter fields (`scope`, `triggers`, `related`) are documentation, and tools that don't use them ignore them.

**OpenCode**: copy commands to `~/.config/opencode/commands/`, skills to `~/.config/opencode/skills/`, and list rule files under `instructions` in `opencode.json`. A full worked setup is in [`examples/opencode-setup/`](examples/opencode-setup/).

**Cursor and others**: put the rule text in your project rules file, and keep commands and skills as prompts you can call up.

## Design scripts

The design commands call Node scripts in `scripts/`. They need Node 22 or newer.

```bash
cd agent-core/scripts
npm install
npm run browsers   # Chromium for html-to-image and design-pipeline (Playwright)
node brand-audit.js --primary '#0A66C2' --secondary '#111111'
```

Each script prints its options with `--help`. If you copy a design command somewhere else, keep it pointing at this `scripts/` folder. The `/design-pipeline` prompt mode is optional: it uses the Google Stitch SDK and reads a `STITCH_API_KEY` environment variable. The HTML mode runs entirely locally.

### Design references

`references/design-systems/DESIGN-PRINCIPLES.md` ships with this repo. It is a synthesis of typography, color, depth and layout patterns drawn from well-known product design systems.

The per-brand specs that `/design-ref` reads are **not** redistributed here. Get them from [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) and save each brand as `references/design-systems/{brand}.md`.

## How to layer it

Agent Core is meant as the bottom layer, the defaults you start from:

```
Agent Core          ← universal defaults (this repo)
  ↓
Your team layer     ← your stack, your board, your conventions
  ↓
Your personal layer ← your taste and shortcuts
```

Copy, don't depend. Your copies are yours. When Agent Core changes, read the diff and take what's useful. A worked example of a team layer is in [`examples/opencode-setup/`](examples/opencode-setup/), which includes commands tied to that setup's own tooling.

## Principles

- **Agnostic**: no company, team or personal references. An automated gate checks every publish.
- **Standalone**: each file is useful on its own.
- **Proven**: instruments come from real daily use before they land here.
- **Small**: improving an existing instrument beats adding a new one.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short, instruments must stay fully agnostic, standalone and proven in real workflows.

## License

[MIT](LICENSE)
