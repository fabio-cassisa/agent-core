# Reference: Memory Configuration

> **This is a reference implementation** showing how one agent system implements the principles from `rules/memory.md`. Fork and adapt for your own setup.

---

## File Structure

```
memory/
├── platform.md              # Shared: product types, URLs, Slack channels
├── coding-standards.md      # Shared: CSS, animation, asset handling rules
├── slack-directory.md       # Shared: user IDs and roles
├── delivery-conventions.md  # Shared: git workflow, kanban, deployment
├── user-profile.md          # Private: personal interests, side projects
├── learnings-log.md         # Private: preferences, workflow quirks, decisions
├── corrections-archive.md   # Private: mistake history and why rules exist
├── roadmap.md               # Private: phase status, future plans
├── todos.md                 # Private: cross-session task tracker
├── state.md                 # Private: current session state snapshot
└── compiled/                # Private: compiled wiki articles (optional)
    ├── index.md
    └── {topic}.md
```

## Memory Index — Topic Routing

| File | Load when mentioning... |
|------|------------------------|
| `platform.md` | platform, format, canvas, banner, suite, Slack channel, app URL, preview |
| `coding-standards.md` | CSS, layout, animation, GSAP, image, asset, z-index, responsive |
| `slack-directory.md` | Slack, message, DM, channel, user lookup, @mention |
| `delivery-conventions.md` | ticket, kanban, delivery, ship, git, branch, PR, pull request |
| `user-profile.md` | personal, side project, interests |
| `learnings-log.md` | learnings, preferences, tools, workflow |
| `corrections-archive.md` | correction history, mistake pattern |
| `roadmap.md` | roadmap, phase, plan, backlog |
| `todos.md` | todos, pending, what is open, active tasks |

## Dual-Write Pattern

When logging new knowledge, write to both:
1. The appropriate memory file (for structured retrieval)
2. A vector knowledge store via `store_knowledge` (for semantic search)

## Pre-Flight — Full Sequence

1. Read `memory/todos.md` for pending work context.
2. If `memory/compiled/index.md` exists:
   - Read the index to identify relevant compiled topics.
   - Read the relevant topic articles (typically 1-3, not all).
   - Skip raw file reads for topics already covered.
3. If no compiled wiki or topic not covered:
   - Use `search_knowledge` with `EPISODE: {task type}` for prior task context.
   - Fall back to loading raw memory files per the index above.
4. Check `memory/.audit-meta.json` for maintenance schedule.
5. Apply tiered maintenance:
   - **T0** (every 3 days): drift check — are files in sync?
   - **T1** (weekly): quick audit — any obvious stale entries?
   - **T2** (biweekly): full consolidation — compress, dedup, graduate
   - **T3** (monthly): shared audit — review team-wide files

## Compaction Budgets

| File | Max size | Strategy |
|------|----------|----------|
| `learnings-log.md` | ~350 lines | Entries older than 60 days without reinforcement → one-line summaries |
| `todos.md` | ~200 lines | Rewrite as snapshot. Completed items age out after 30 days |
| `roadmap.md` | ~250 lines | Superseded content → collapsed `<details>` with date prefix |
| Compiled wiki articles | ~500 words each | Recompile periodically, not append |

## Recompilation

If a session produces significant new knowledge (5+ new facts, corrections, or new topic areas), run:
```bash
tsx memory/compilation/cli.ts compile
```

## Knowledge Promotion Workflow

1. Read the `Promotion Candidates` section in `learnings-log.md`.
2. Assess whether each item is team-relevant and stable.
3. Present recommendations to the user.
4. For approved promotions, queue an apply plan item; apply local/private changes explicitly and route shared/repo-backed changes through the appropriate PR workflow.
