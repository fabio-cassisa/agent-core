---
title: "Agent Care Guide"
domain: core
type: guide
status: active
visibility: open
created: 2026-04-19
updated: 2026-04-19
pdf: true
tags: [agent-care, maintenance, troubleshooting, memory, knowledge-system]
summary: >
  How to maintain and care for an AI coding agent with a persistent knowledge system — recognising stale knowledge, correcting mistakes, understanding memory loading, and basic troubleshooting.
---

# Agent Care Guide

> An AI coding agent is only as good as the knowledge it reads. This guide shows you how to keep it sharp.

---

## How Agent Memory Works

A well-structured agent reads knowledge from two layers:

### Shared Knowledge (team-wide)

Files that every agent on the team reads. Typically stored in a shared repository under a dedicated memory or config directory.

| Type | Examples |
|------|---------|
| Coding standards | CSS patterns, animation conventions, asset handling rules |
| Delivery conventions | Git workflow, PR rules, folder structure, deployment steps |
| Platform facts | Product types, URLs, service names, team channels |
| Team directory | User IDs, roles, contact information |

### Private Knowledge (per-user)

Files stored locally on your machine. Only your agent reads these.

| Type | Purpose |
|------|---------|
| Learnings log | Your personal preferences, workflow quirks, tool choices |
| Todos | Your pending tasks across sessions |
| Corrections archive | Mistakes your agent made and what it learned |

### Loading Priority

When a conversation starts, the agent:
1. Loads **rules** (behavioural, memory, tools) — always
2. Loads **shared knowledge** files that match the conversation topic
3. Loads **private knowledge** if personally relevant
4. Loads **skills** when a specific workflow is triggered

**Key insight**: if shared knowledge has wrong information, the agent will confidently repeat it. Corrections to shared files improve every agent on the team.

---

## Recognising Problems

### Stale Knowledge
- Agent suggests patterns you know were deprecated
- Agent references channels, URLs, or names that changed
- Agent follows workflows that no longer apply

### Missing Knowledge
- Agent does not know about recently added features or services
- Agent asks basic questions it should already know the answer to

### Conflicting Knowledge
- Agent gives different answers to the same question across sessions
- Agent cites a rule but the advice contradicts what the shared file actually says

---

## Correcting the Agent

### Session-Only Fix
Tell it directly in conversation. It will remember for this session but may forget next time.

### Permanent Fix (shared)
If the correction applies to the whole team:
1. Identify which shared knowledge file is wrong
2. Edit it on a branch, open a pull request
3. Once merged, every agent on the team learns the fix

### Permanent Fix (private)
If it is specific to your workflow, ask the agent to log it in your private learnings file.

---

## Regular Maintenance

### Weekly (2 minutes)
- Notice when the agent gives wrong advice — correct it or flag it
- If something feels outdated, check the relevant shared file

### Monthly (10 minutes)
- Review your private learnings: is anything there that should be shared?
- Pull the latest shared knowledge from the repository

### When Things Change
If a workflow, tool, or convention changes:
- Check if the relevant shared file has been updated
- If not, that is a contribution opportunity

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Agent keeps ignoring a rule | Rule is only verbal (in chat), not written down | Write it to a memory file |
| Agent is slow to load | Too many large memory files loading | Request compaction of oversized files |
| Agent gives different advice than colleague's | Private knowledge conflicts with shared, or one has stale branch | Pull latest shared files, check private conflicts |
| Agent does not use a skill | Skills load on demand, not always | Mention the skill by name, or check if it is registered |

---

## Escalation

If something is fundamentally broken:
1. Describe what happened, what you expected, and which file might be wrong
2. Post in the team feedback channel
3. It will be triaged and fixed in the next shared knowledge update
