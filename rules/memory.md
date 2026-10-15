# Memory System Principles

Core principles for building a persistent knowledge system for AI coding agents. These are universal patterns — adapt the file structure, tool names, and maintenance schedules to your own setup.

---

## SSOT Principle

Each piece of knowledge lives in one canonical location. Other files reference it with a cross-reference; they do not duplicate it.

### Recommended Knowledge Layers

| Layer | When loaded | Purpose |
|-------|------------|---------|
| Agent identity | Always | Who the agent is, tone, guardrails |
| Rules | Always | Behavioral constraints, coding standards, tool policies |
| Shared knowledge | On demand | Team-wide facts: platform, conventions, standards, directory |
| Private knowledge | On demand | Personal preferences, task lists, learnings, corrections |
| Skills | On demand | How-to recipes, code patterns, checklists |

### Shared vs Private

Distinguish between knowledge that benefits the whole team and knowledge that is personal:

- **Shared**: coding standards, platform facts, delivery workflows, team directory — stored in the team repo so every agent reads the same truth
- **Private**: personal preferences, personal task lists, personal learnings, mistake history — stored locally so only your agent reads them

---

## Knowledge Loading

1. **Proactive**: when conversation naturally touches a topic, load the relevant knowledge without being asked.
2. **Selective**: only load files relevant to the current conversation. Do not bulk-load everything at session start.
3. **Cross-reference, do not duplicate**: point to the canonical file instead of copying content into the conversation.
4. **Prefer search over full reads**: when a semantic search tool is available, use it for specific lookups instead of reading entire files.

---

## Learning Protocol

When new knowledge surfaces during a session, route it to the right place.

### Trigger: User Correction
Write to the appropriate knowledge file immediately and confirm with a one-liner. Route by type:
- Coding rule → shared coding standards
- Tool/workflow discovery → private learnings
- Mistake narrative → private corrections archive

### Trigger: New Pattern Discovered
Show what you would log, ask the user to approve or edit, then write it.

### Trigger: Post-Task
After completing a complex task, extract learnings and update the task tracker.

### Routing Principle
| Knowledge type | Shared or private? | Rationale |
|---------------|-------------------|-----------|
| Coding conventions | Shared | Every agent should follow them |
| Platform facts | Shared | Objective, team-wide |
| Delivery workflows | Shared | Process affects everyone |
| Team directory | Shared | Contact info is public to the team |
| Personal preferences | Private | Only relevant to one user |
| Mistake history | Private | Learning is personal context |
| Task lists | Private | Scoped to one user's work |

---

## Self-Maintenance

### Pre-Flight Check
At session start:
1. Check the task tracker for pending work.
2. Load knowledge relevant to the current conversation topic.
3. Surface only the most relevant prior context — avoid over-loading.
4. Stay quiet when the system is healthy.

### Post-Mortem
After a complex task:
1. Extract new learnings.
2. Update the task tracker.
3. Flag knowledge that might benefit the wider team.

### Knowledge Promotion
Periodically review private learnings for items that should become shared knowledge. Present recommendations to the user for approval before promoting.

### Consolidation
Run periodically (monthly recommended) to keep knowledge files healthy:
- **Compress**: merge repeated learnings into one heuristic.
- **Graduate**: move validated learnings to their canonical location.
- **Abstract**: extract a general principle from several incidents.
- **Dedup**: merge near-identical entries.
- **Decay**: flag obsolete entries for removal or archival.

Changes from consolidation require user approval before they are applied.

### Compaction
Knowledge files have size budgets. When a file exceeds its budget, compact older entries rather than appending forever.

General strategies:
- Old entries without reinforcement → compress to one-line summaries
- Task trackers → rewrite as snapshots; completed items age out
- Roadmaps → superseded content moves to a collapsed archive section

### Automated Maintenance Cadence
The maintenance above is also detected automatically and surfaced for triage — a human never has to *remember* to look. A recurring worker job (`memory-maintenance-proposals`, ~24h) collects cheap health signals and routes them into a human-gated **propose-not-apply** inbox (the Control Tower "Memory Maintenance" surface). Split autonomy:

- **Safe + idempotent** (recompile a stale wiki, refresh the drift stamp) → applied automatically. The cheap stamp refresh runs in the worker; the heavier wiki recompile runs via the `apply-safe` CLI (it exceeds the worker's lease budget), never synchronously from a request.
- **Destructive or judgment** (compact an over-budget file, run an overdue governance audit, promote private→shared) → **surfaced only**. Approving in the inbox *queues* the work with the exact command; a human (or a later slice) runs it. Nothing rewrites a memory file, the vector KB, or opens a PR without explicit approval.

Detection is zero-inference (line counts, file mtimes, audit-meta date stamps), and proposals carry a stable id + severity so re-scans are idempotent. Cadence thresholds (budgets, wiki staleness, audit intervals) live beside the proposer as documented defaults.

---

## Session State

At session close, optionally write a clean state snapshot that captures current reality:
- Active workstreams
- In-flight work
- Items waiting on others
- Consciously deferred items

Rules: keep it short (target ~50 lines). No history — just current state. An empty state is valid.
