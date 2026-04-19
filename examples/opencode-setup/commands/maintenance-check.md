---
description: Run a maintenance and hygiene audit for the local agent and shared package stack
scope: maintenance
triggers:
  - "when running periodic maintenance"
  - "when checking dependency health"
related:
  - memory-audit (command)
---

# Command: /maintenance-check

Run a maintenance and hygiene audit for the local agent + shared package stack.

## Resolution Contract

This command relies on the shared maintenance script environment resolver in `scripts/opencode-env.sh`.

Resolved roots should come from:

1. environment variables like `OPENCODE_ROOT`, `OPENCODE_AGENT_REPO`, `OPENCODE_SHARED_REPO`, `OPENCODE_DOCS_ROOT`
2. optional pointer files such as `~/.config/opencode/agent-repo.path` and `~/.config/opencode/shared-repo.path`
3. local-agent contract defaults

The command should be reusable across local agents and should not assume user-specific repo paths unless the active environment resolves to them.

## Arguments
- `$ARGUMENTS` — Optional. One of:
  - `check` — default. Run the maintenance audit only.
  - `full` — run the maintenance audit, then do memory-health and drift follow-up.
  - `shared` — run the maintenance audit, then focus on shared-memory quality and promotion candidates.
  - `docs` — preview markdown files whose PDFs are stale or missing.
  - `docs-write` — regenerate stale/missing PDFs in `~/Documents/opencode-docs/`.

## Instructions

### Mode: `check` (default)
1. Run the resolved maintenance loop script (`$OPENCODE_ROOT/scripts/maintenance-loop.sh`, default `~/.config/opencode/scripts/maintenance-loop.sh`).
2. Summarize results by section:
   - dependency drift
   - local agent build/test status
   - shared MCP build status
   - shared config incoming updates
   - doc/PDF drift
   - shared propagation hints
3. Call out anything that requires manual review or approval.

### Mode: `full`
1. Run the `check` flow first.
2. Then run the same analysis intent as `/memory-audit quick` across private and shared memory.
3. If the maintenance results or memory audit suggest markdown/vector drift, follow the `/memory-sync check` logic and report whether a resync is likely needed.
4. Review recent learnings in private memory and surface anything that looks like a stable promotion candidate for shared memory, shared docs, or shared package behavior.
5. Return a concise maintenance report with sections for:
   - stack health
   - memory health
   - drift or resync risk
   - promotion candidates
   - manual actions still needed

### Mode: `shared`
1. Run the `check` flow first.
2. Then run the same analysis intent as `/memory-audit shared`.
3. Surface:
   - shared-memory issues
   - stale docs or weak guidance
   - private learnings that may deserve promotion
   - changes that should become PR-sized follow-ups
4. If shared markdown appears materially ahead of the vector layer, note that `/memory-sync check` or `/memory-sync resync` may be needed after approval.

### Mode: `docs`
1. Run the resolved doc/PDF sync script from the active OpenCode root.
2. Summarize which docs need PDF refresh.

### Mode: `docs-write`
1. Run the resolved doc/PDF sync script with `--write` from the active OpenCode root.
2. Report which PDFs were regenerated.

## Safety Rules
- Do not update major dependencies automatically.
- Do not mutate the shared package just because the local agent changed; surface it as a sync candidate, then review.
- `docs-write` is safe; it only regenerates PDFs next to markdown files.
