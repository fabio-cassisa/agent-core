---
description: Check and repair drift between markdown memory files and the vector index
scope: memory
triggers:
  - "after editing memory files"
  - "when search results feel stale"
  - "after memory consolidation"
related:
  - memory-audit (command)
---

# Command: /memory-sync

Check and repair drift between markdown memory files and the vector memory index. Use this after memory edits, after approved consolidations, or whenever search results feel stale.

## Arguments
- `$ARGUMENTS` — Optional. One of:
  - `check` — default. Detect drift only.
  - `resync` — show drift, confirm, then re-embed markdown-backed memory.

## Scope

- Markdown source of truth: memory files under the resolved OpenCode root (default `~/.config/opencode/memory/`) plus configured shared memory files
- Vector layer: the resolved local agent memory MCP / vector index
- Audit metadata: the resolved OpenCode memory root `.audit-meta.json`

### Resolution Contract

Use the same root-resolution order as `/memory-audit`:

1. explicit environment variables
2. optional pointer files in `~/.config/opencode/`
3. local-agent contract defaults

The command should describe and inspect the active local setup, not any specific user's machine history by assumption.

## Instructions

### Mode: `check` (default)
1. Read `.audit-meta.json` if present.
2. Read all memory markdown files that currently feed the vector DB.
3. For each file, record:
   - line count
   - top-level heading count
   - `Last updated` date if present
4. Call `get_learning_stats` to retrieve DB totals and category distribution.
5. Compare markdown activity vs DB distribution to spot likely drift:
   - markdown changed recently but DB has not been re-synced
   - category counts look implausibly stale relative to file growth
   - new sections exist in markdown but corresponding DB categories did not move
6. Separate markdown-backed chunks from `fact-*` entries conceptually. Facts are expected to persist across re-ingestion and should not be treated as drift.
7. Return a drift report with statuses like `in sync`, `possible drift`, or `needs resync`.
8. Update `.audit-meta.json` with `last_t0_drift_check`.

### Mode: `resync`
1. Run the `check` flow first and summarize the current state.
2. Ask for explicit confirmation before re-ingesting.
3. Prefer the resolved helper script when it exists: `$OPENCODE_ROOT/scripts/memory-resync.sh` (default `~/.config/opencode/scripts/memory-resync.sh`).
4. If the helper is not present, choose the resync command that matches the active local memory implementation instead of assuming one package shape:
   - if the resolved local agent memory server exposes `npm run migrate`, use that
   - if the active runtime has moved vector rebuild/resync into a core toolkit, use the corresponding command (for example `EMBEDDING_PROVIDER=ollama npm run memory:vector:rebuild`)
   - if neither path is available, stop and report that the local memory/vector implementation does not expose a known resync command yet
5. After the migration, call `get_learning_stats` again and compare before vs after totals.
6. Update `.audit-meta.json` with:
    - `last_t0_drift_check`
    - `last_resync`
7. Report:
    - whether the resync succeeded
    - what changed in the totals or category counts
    - whether another audit is recommended

## When to Suggest This Command
- after `/memory-audit full` approves markdown changes
- after editing memory files directly
- when search results look stale or contradictory
- after onboarding a teammate to verify their local vector layer matches current docs

## Safety Rules
- `check` never changes source files or the DB.
- `resync` should only run after a clear user confirmation.
- Never delete `fact-*` entries manually; the migration preserves them.
- If the migration fails, report the failure and stop. Do not improvise a destructive recovery.
- Do not assume a specific user's migration path if the active local runtime has already moved the vector rebuild path elsewhere.
