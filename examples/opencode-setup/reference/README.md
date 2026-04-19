# Reference Implementations

This directory contains **opinionated reference configurations** showing how one agent system implements the universal principles from `rules/`.

These are not required — they show one way to do it. Fork and adapt for your own setup.

## Files

| File | Implements | Shows |
|------|-----------|-------|
| `behavioral-config.md` | `rules/behavioral.md` | OpenCode platform config, file output conventions, MCP health routing, session handoff format |
| `memory-config.md` | `rules/memory.md` | File structure, topic routing index, dual-write pattern, pre-flight sequence, compaction budgets, tiered maintenance |

## How to Use

1. Read the **principles** in `rules/` — these are the universal "why"
2. Read the **reference configs** here — these show one "how"
3. Adapt the configs for your platform (VSCode/Copilot, Cursor, Claude Code, etc.) and your team's file structure
