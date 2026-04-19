# Examples: OpenCode Setup

This directory shows how one team implements the universal principles from `surfaces/core/` using [OpenCode](https://github.com/sst/opencode) as their agent platform.

**This is not Core** — it is one opinionated configuration. Fork and adapt for your own editor, platform, and team structure.

## Contents

### `reference/`
Implementation-specific configs showing file structures, pre-flight sequences, maintenance schedules, and tool routing for an OpenCode-based setup.

### `commands/`
Commands that depend on OpenCode-specific paths, scripts, or tooling. These work with OpenCode's `~/.config/opencode/` structure and its environment resolver.

### `craft-frontend/`
A frontend-focused skill with design sensitivity. Opinionated toward specific frameworks and tooling.

## How to Use

1. Read the **universal principles** in `surfaces/core/rules/` first
2. Browse these examples to see how they translate into a real setup
3. Adapt for your editor (VSCode, Cursor, Claude Code, etc.) and your team's conventions
