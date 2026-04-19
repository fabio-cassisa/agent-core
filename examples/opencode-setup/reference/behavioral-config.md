# Reference: Behavioral Configuration

> **This is a reference implementation** showing how one agent system implements the principles from `rules/behavioral.md`. Fork and adapt for your own setup.

---

## Platform: OpenCode

This reference uses [OpenCode](https://github.com/sst/opencode) as the agent platform with the following structure:

```
~/.config/opencode/
├── AGENTS.md              # Identity and personality
├── rules/*.md             # Always-loaded rules
├── memory/*.md            # On-demand knowledge files
├── agents/*.md            # Agent definitions
├── skills/*/SKILL.md      # Skill definitions
└── commands/*.md          # Command definitions
```

## Session Management — Implementation

- Task tracker: `memory/todos.md`
- Learnings: `memory/learnings-log.md`
- Roadmap: `memory/roadmap.md`
- Session state: `memory/state.md`

At session closeout, update all four files.

## MCP Health by Task Type

| Task type | Key MCP servers |
|-----------|----------------|
| Creative/design work | Figma, Playwright, Azure DevOps |
| Communication/delivery | Slack, Azure DevOps |
| Memory/research | Carlos Memory MCP, Sequential Thinking |

## File Output Conventions

| Artifact type | Output location |
|--------------|----------------|
| Generated docs | `~/Documents/opencode-docs/{category}/` |
| Playwright artifacts | `~/.config/opencode/playwright-output/` |
| Temp files | `/tmp/` (clean up after) |

Never write artifacts to `~/` root.

## Session Handoff Format

```markdown
## Session Handoff - {date}
- **Current task**: what you were working on
- **Blockers**: anything preventing progress
- **Next steps**: what to do next
- **Modified files**: key files changed this session
```

Append to `memory/todos.md`. Keep only the latest handoff block.
