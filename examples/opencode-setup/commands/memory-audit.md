---
description: Audit the health, structure, and governance quality of the memory system
scope: memory
triggers:
  - "when checking memory system health"
  - "when auditing shared vs private memory governance"
related:
  - memory-sync (command)
---

# Command: /memory-audit

Audit the health, structure, and governance quality of the memory system. This command works across both private and shared memory, with extra privacy checks whenever shared files are involved.

## Arguments
- `$ARGUMENTS` — Optional. One of:
  - `quick` — default. Fast health check with stats, file size warnings, and obvious drift.
  - `full` — run the full Memory Consolidation Protocol and present an approval report.
  - `shared` — audit shared memory quality, coverage, and governance compliance only.
  - `facts` — list vector DB facts grouped by category. Optional second argument filters category.

Examples:
- `/memory-audit`
- `/memory-audit quick`
- `/memory-audit full`
- `/memory-audit shared`
- `/memory-audit facts`
- `/memory-audit facts coding-standards`

## Scope

- **Private memory**: the local OpenCode memory root, resolved from `OPENCODE_ROOT` (default `~/.config/opencode`) -> `memory/*.md` plus `.audit-meta.json`
- **Shared memory**: shared memory files exposed through the currently configured shared repo / symlink target
- **Vector layer**: the currently configured local agent memory MCP / vector index

### Resolution Contract

Prefer these roots in this order:

1. environment variables like `OPENCODE_ROOT`, `OPENCODE_SHARED_REPO`, and any agent-specific runtime vars
2. optional pointer files under `~/.config/opencode/` such as `agent-repo.path` and `shared-repo.path`
3. local-agent contract defaults (for example `~/{agent-name}-agent` and `~/Documents/opencode-docs`)

Do not assume user-specific repo paths when auditing a different local agent setup.

## Instructions

### Mode: `quick` (default)
1. Call `get_learning_stats` for overall DB health.
2. Read `.audit-meta.json` if it exists. If it does not exist, note that the audit system has not been initialized yet.
3. Read the memory files relevant to the requested scope:
   - Private: `user-profile.md`, `learnings-log.md`, `corrections-archive.md`, `roadmap.md`, `todos.md`
   - Shared: `platform.md`, `coding-standards.md`, `slack-directory.md`, `delivery-conventions.md`
4. For each file, record:
   - line count
   - top-level section count
   - `Last updated` header date if present
5. Flag obvious health issues:
   - file exceeds ~300 lines
   - a section exceeds ~50 lines
   - stale `Last updated` header relative to active use
   - empty or placeholder sections that should be populated
   - mismatches between markdown activity and DB stats that suggest drift
6. If shared files are included, run the always-on privacy scrub described below.
7. Update `.audit-meta.json` with `last_t1_quick_audit` and a human-readable summary in `memory/todos.md` if the audit found anything actionable.
8. Return a concise report. If everything is healthy, keep it short.

### Mode: `full`
1. Read all private and shared memory files in full.
2. Follow the Memory Consolidation Protocol in `rules/memory.md` Section 6:
   - Compress
   - Graduate
   - Abstract
   - Restructure
   - Dedup
   - Decay
3. Use `search_knowledge` where useful for similarity spot checks and duplicate validation.
4. If any proposed action touches shared files, run the always-on privacy scrub before presenting the report.
5. Present a Consolidation Report using the format already defined in `rules/memory.md`.
6. Do not apply any changes until the user approves individual items or says `approve all`.
7. After approved changes are applied:
   - update `.audit-meta.json` with `last_t2_full_consolidation`
   - append a short entry to `memory/learnings-log.md` under `## Consolidation Log`
   - add a summary note in `memory/todos.md`
   - if any markdown-sourced memory changed, suggest `/memory-sync resync`

### Mode: `shared`
1. Read the four shared memory files only.
2. Audit for:
   - stale or weak guidance
   - overlap across shared files
   - gaps between real team workflows and documented team knowledge
   - governance compliance with `shared-private-governance.md` and `shared-private-decision-matrix.md`
3. Run the always-on privacy scrub.
4. Return a shared-memory health report with:
   - strengths
   - issues
   - promotion candidates worth moving from private to shared
   - suggested next edits or PR-sized follow-ups
5. Update `.audit-meta.json` with `last_t3_shared_audit`.

### Mode: `facts`
1. Parse an optional category filter from `$ARGUMENTS`.
2. Call `get_learning_stats` with `detailed: true`.
3. Group facts by category.
4. If a category filter is present, show only that group.
5. Use this mode to inspect what the vector DB actually holds before deduping, promoting, or re-syncing.

## Always-On Privacy Scrub (for shared scope)

Whenever the audit touches shared files, automatically scan for:
- absolute paths that expose usernames or local machine structure
- tokens, secrets, API keys, PATs, bearer strings, or auth examples that should stay private
- user-specific or personal preferences that belong in private memory
- references to private-only files as if they were shared truth
- narrative incident details that should remain in `learnings-log.md` or `corrections-archive.md`

If anything looks sensitive:
1. Flag it explicitly.
2. Recommend whether to remove, rewrite, anonymize, or keep private.
3. Do not silently normalize questionable content.

## Output Shape

Prefer this structure when it helps:

```markdown
## Memory Audit — {mode}

### Healthy
- ...

### Issues
- ...

### Recommended Actions
- ...
```

For `full`, use the Consolidation Report format from `rules/memory.md` instead.

## Safety Rules
- Do not edit shared or private memory files during `quick`, `shared`, or `facts` unless the user explicitly asks you to apply fixes.
- During `full`, analysis is automatic but edits still require approval.
- Never move private knowledge into shared files without explicit review.
- When in doubt about sensitivity, keep it private and explain why.
