---
title: "Knowledge Contribution Guide"
domain: core
type: guide
status: active
visibility: open
created: 2026-04-19
updated: 2026-04-19
pdf: true
tags: [contribution, shared-knowledge, governance, maintainer-path]
summary: >
  How team members grow from consuming shared agent knowledge to actively maintaining it — the three-level path from consumer to contributor to maintainer.
---

# Knowledge Contribution Guide

> Shared agent knowledge belongs to the team. Here is how to make it better.

---

## The Three Levels

### Level 1 — Consumer

You use the agent with shared knowledge as-is. You notice when things are wrong and report them.

**What you do:**
- Use your agent daily
- Notice when it gives wrong or outdated advice
- Report issues in the team feedback channel

No repository knowledge required. Just flag issues.

### Level 2 — Contributor

You propose specific changes to shared knowledge files via pull requests.

**What you do:**
- Identify what is wrong in a knowledge file
- Create a branch, edit the file, open a PR
- Describe the change and link relevant work items
- Your change is reviewed and merged

Requires: basic branch-commit-PR workflow.

### Level 3 — Maintainer

You co-own parts of the shared knowledge layer — reviewing proposals, keeping files current, and suggesting structural improvements.

**What you do:**
- Review and approve knowledge PRs from others
- Proactively update knowledge files when workflows change
- Propose new files, skills, or rules
- Triage feedback from the team channel

Requires: deep understanding of the agent system and team trust.

---

## How to Propose a Change

### Step 1: Identify the Change

Write down clearly:
- **What is wrong now** — the current state of the knowledge
- **What it should say** — the corrected version
- **Why** — evidence or reasoning

### Step 2: Find the Right File

Shared knowledge is typically organised by domain:

| Domain | Typical file |
|--------|-------------|
| Coding patterns | `coding-standards.md` |
| Workflow and delivery | `delivery-conventions.md` |
| Platform facts | `platform.md` |
| Team directory | `team-directory.md` or equivalent |

If nothing fits, propose a new file — discuss first.

### Step 3: Create a Pull Request

1. Branch from the shared branch (typically `develop` or `main`)
2. Edit the knowledge file
3. Commit with a clear message: `fix(shared-knowledge): update overlay positioning rule`
4. Open a PR targeting the shared branch
5. Link relevant work items

### Step 4: Review and Merge

Knowledge PRs are reviewed before merge. Once merged, every agent on the team picks up the change on their next sync.

---

## What Makes a Good Contribution

### Ready for shared knowledge
- Correcting a factual error
- Adding a pattern validated by multiple team members
- Removing outdated information
- Clarifying ambiguous wording

### Not yet ready
- Personal preferences untested by others
- Unvalidated patterns
- One-off workarounds for a specific case
- Opinion without supporting evidence

**Rule of thumb**: if three people on the team would agree, it belongs in shared knowledge. Otherwise, keep it in your private learnings until validated.

---

## Proposing New Files or Skills

To add an entirely new knowledge file, skill, or rule:

1. Describe what it would cover and why existing files do not
2. Get buy-in from at least one other team member
3. Create the file in a PR following existing naming patterns
4. Skills need a `SKILL.md` in the appropriate skills directory
5. Knowledge files go in the shared memory directory

---

## The Contribution Loop

```
Notice something wrong
        |
Report in feedback channel
        |
   +---------+-----------+
   | Quick   | Complex   |
   | fix     | change    |
   +---------+-----------+
        |           |
   Direct PR   Discussion first
        |           |
     Merged      PR when agreed
        |           |
   Announced    Announced
        |           |
   All agents learn it
```

---

## Toward Active Maintainership

As a team matures with agent tooling:
- Shared files gain designated **owners**
- Changes trigger **automated consistency checks**
- The feedback channel becomes a **structured triage inbox**
- Contributors can **review each other's** knowledge PRs
- Major updates are **versioned** with a changelog

This is how a shared knowledge system stays alive instead of rotting. The more people contribute, the smarter every agent gets.
