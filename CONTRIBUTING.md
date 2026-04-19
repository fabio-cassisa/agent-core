# Contributing to Agent Core

Thank you for considering a contribution. This guide covers what we're looking for and how to submit changes.

## The Core Rule

Every instrument in this repo must be **fully agnostic**:

- No company names, team names, or person names
- No editor-specific paths or config (those go in `examples/`)
- No tool-specific assumptions (works with any AI coding agent)
- No OS-specific paths without platform-aware alternatives

If your contribution references a specific organization, tool, or person, it belongs in `examples/` or in your own layered config — not in the core instruments.

## What We Accept

### Improvements to Existing Instruments
The highest-value contributions. Found a gap in a rule? A missing step in a command? A better pattern for a skill? Open a PR.

### New Instruments
We're selective. Before proposing a new instrument:

1. **Is it universal?** Would developers across different orgs, editors, and languages find it useful?
2. **Is it self-contained?** Does it work without depending on other instruments?
3. **Is it proven?** Has it been tested in real workflows, not just theorized?

### New Examples
Reference implementations for editors not yet covered are welcome. Each example should include a README explaining how to wire the instruments.

### Documentation
Fixes, clarifications, and improvements to guides are always welcome.

## How to Submit

1. Fork the repo
2. Create a branch from `main`
3. Make your changes
4. Ensure all instruments pass the agnosticism check (no identity references)
5. Open a PR with a clear description of what changed and why

## Instrument Format

### Rules
Markdown files in `rules/`. Always-on principles the agent follows. Should be concise — under 200 lines. Focus on the *why* and *when*, not just the *what*.

### Commands
Markdown files in `commands/`. Triggered by the user with a slash command. Should include:
- Clear trigger description
- Step-by-step workflow
- Expected output format

### Skills
Each skill gets its own directory under `skills/` with a `SKILL.md` file. Skills are opt-in specialized workflows. Should include:
- When to load the skill
- Workflow steps
- Constraints and anti-patterns
- Verification criteria

### Agents
Markdown files in `agents/`. Role definitions that shape agent behavior for specific tasks. Should define the agent's scope, biases, and rules clearly.

## Style Guide

- **American English** for all core instruments
- **Concise over comprehensive** — shorter files that are actually read beat long files that aren't
- **Imperative mood** for instructions ("Do X", not "You should do X")
- **No marketing language** — describe what things do, not how great they are

## Questions?

Open an issue. We'd rather discuss first than review a large PR that doesn't fit.
