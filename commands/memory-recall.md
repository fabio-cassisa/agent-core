---
description: Recall durable context with layered wiki plus vector search
scope: memory
triggers:
  - "when resuming work on a topic"
  - "when needing prior context before coding or planning"
  - "when telemetry shows repeated wiki then vector search"
related:
  - memory-audit (command)
  - memory-sync (command)
subtask: true
---

# Command: /memory-recall

Run a layered memory pre-flight for a topic. Use the compiled wiki for broad orientation first, then vector/merged search for exact facts. This prevents repeated ad-hoc `query_compiled_wiki → search_merged_knowledge` churn while keeping retrieval honest.

## Arguments

- `$ARGUMENTS` — Required. Topic, project, decision, file path, workflow, or question to recall.

## Instructions

### Step 1: Classify the recall target

Identify what kind of context is needed:

- **Broad orientation** — user needs topic shape, history, or operating model.
- **Specific fact lookup** — user needs exact paths, commands, decisions, gotchas, or recent state.
- **Resume context** — user is continuing prior work and needs current status plus next step.
- **Decision support** — user needs previous rationale, trade-offs, or constraints.

### Step 2: L1 compiled wiki search

Use the memory MCP server's `query_compiled_wiki` tool with the topic from `$ARGUMENTS`.

- Start with `topK: 3`.
- If one result is clearly dominant, read that article by slug.
- Summarize only the relevant orientation: topic shape, stable decisions, known constraints.
- If no useful wiki article exists, say so and continue to L2.

### Step 3: L2 merged/vector search

Use the memory MCP server's `search_merged_knowledge` tool for exact details.

- Start with `topK: 5`.
- Use `scope: "all"` unless the user explicitly needs private-only or shared-only context.
- Search for specific names from L1 plus the original topic.
- Pull exact facts: file paths, commands, dates, decisions, gotchas, blockers.

### Step 4: Synthesize as operator context

Return a compact result:

```markdown
## Recall: <topic>

### Orientation
- <2-4 bullets from compiled wiki / broad memory>

### Exact facts
- <3-7 bullets from merged/vector search>

### Current implication
- <what this means for the next action>

### Confidence / gaps
- <high/medium/low confidence and what was not found>
```

### Step 5: Avoid memory theater

- Do not dump every retrieved fact.
- Do not call L2 repeatedly with near-identical queries unless the first search clearly missed.
- Do not store new knowledge during recall unless the user asks or the session produced a durable new fact.
- If the topic is sensitive, flag privacy before retrieving or restating details.

## Success Criteria

- L1 and L2 are both used when useful.
- The user gets a next-action-ready summary, not raw search output.
- Repeated wiki/vector calls are reduced to one intentional retrieval pass.
