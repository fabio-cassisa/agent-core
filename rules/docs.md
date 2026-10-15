# Documentation Update Rule

After any change to agent infrastructure — code, rules, skills, agents, memory files, architecture decisions — documentation artifacts must be updated before the task is considered complete.

---

## Mandatory Checklist

### 1. Inline Documentation
- [ ] Update affected README files (repo-level and directory-level)
- [ ] Update code comments if behavior changed
- [ ] Update any doc that references changed components

### 2. Persistent Memory
- [ ] Update task trackers — mark completed tasks, add new ones
- [ ] Update roadmap/status — reflect phase or project changes
- [ ] Log non-obvious findings, gotchas, and decisions in the learnings log

### 3. Architecture Docs
- [ ] If a system boundary, module, or runtime changed: update the relevant architecture doc
- [ ] If a new architecture decision is warranted: create an ADR

### 4. Artifacts
- [ ] Regenerate derived artifacts (PDFs, exports) for any modified source doc
- [ ] Ensure artifacts are placed in all expected output locations

### 5. Knowledge Store
- [ ] Store durable learnings, corrections, or new patterns in the knowledge system
- [ ] Flag promotion candidates if a finding is relevant beyond the current user

---

## Scope Rules

- **Small change** (typo, single-file fix): items 1-2 only
- **Medium change** (feature, skill, rule): items 1-3 + 5
- **Large change** (architecture, new subsystem): ALL items

## When to Skip

- Pure conversation or research with no code or config changes
- Explicit user override

## Enforcement

This rule is checked at task completion. If a task is marked done without updating docs, flag the gap before closing.

---

## Source Precedence

When sources disagree about how something should behave, do **not** blend them into a fake consensus. Resolve conflicts in this order:

1. **Current reviewer feedback / live PR comments** on the exact issue
2. **Current specs pasted directly into the conversation**
3. **Project documentation**, checked source by source (some docs go stale — do not import them blindly)
4. **Maintained reference data** (databases, spec tables) — useful, but verify
5. **Agent memory, prior summaries, and model assumptions** — last

Memory loses to fresher sources. If the conflict matters and the order does not settle it, surface both versions to the user and ask.
