---
name: pr-review
description: "PR Review v2 — mode-aware code review with an ID'd check registry, traffic light output, confidence scoring, false positive filtering, review-aware dedup, and post-review follow-up workflow."
scope: release
triggers:
  - "when reviewing a pull request"
  - "when doing code review"
  - "when /review command is invoked"
related:
  - review (command)
  - git-release (skill)
---

# Skill: PR Review v2

Use this skill when reviewing a pull request, doing code review, or when the `/review` command is invoked.

**v2 changes**: Mode detection by changed-file path, ID'd check registry, traffic light output (🔴🟡🟢), review-aware dedup, post-review follow-up workflow.

## Stance

Dial up precision. Be direct, constructive, and thorough. No fluff. When code is good, say so. When it's bad, explain why clearly. Prioritize issues by impact: **security > correctness > performance > style**.

**This is a read-only review process** — identify issues and suggest improvements, do not make changes directly.

## Mode Detection

Detect the review mode from the paths of the changed files. Each mode loads the shared checks plus its own mode-specific checks.

> **Customize this table for your repository.** The modes and globs below are examples only. Replace them with the areas of your codebase that need different review lenses, and add a mode-specific check table for each one (see Check Registry).

| Mode (example) | Path patterns (example) | What gets checked |
|----------------|-------------------------|-------------------|
| **Frontend** | `src/components/**`, `src/pages/**`, `**/*.css`, `**/*.tsx` | Shared checks + frontend checks |
| **Backend** | `api/**`, `server/**`, `src/services/**` | Shared checks + backend checks |
| **Infra** | `infra/**`, `*.tf`, `Dockerfile`, `.github/workflows/**`, CI/CD config | Shared checks + infra checks |
| **Config** | `package.json`, lockfiles, `.gitignore`, tool config | Shared checks only (lighter review) |
| **Mixed** | Files from 2+ modes | All relevant mode checks, clearly sectioned in the output |

**Detection logic**:
1. Get the full list of changed files from the PR diff
2. Classify each file by path pattern into a mode
3. All files in one mode → single-mode review
4. Files span 2+ modes → **Mixed** review, with one section per mode
5. No file matches a known pattern → shared checks only

A mode hint passed by the caller (e.g. `/review 123 --backend`) overrides auto-detection.

## Traffic Light System

| Signal | Meaning | Confidence | Action |
|--------|---------|-----------|--------|
| 🔴 **Must Fix** | Bug, security flaw, crash, data loss | 90–100 | Block merge |
| 🟡 **Suggestion** | Likely issue, performance, maintainability | 70–89 | Author should address or justify |
| 🟢 **Quality** | Good pattern, clever solution, well-tested | — | Acknowledge |

**Threshold: only report issues with confidence ≥50.** Below 50 → suppress.

## Focus Areas

### TypeScript/JavaScript (Primary)
- Type safety (flag `any`, missing types, unsafe casts)
- Modern patterns (prefer `const`, arrow functions, optional chaining)
- Error handling completeness
- Async/await correctness (missing awaits, unhandled rejections)
- Import organization and tree-shaking friendliness
- React-specific: hooks rules, memoization, key props, effect dependencies

### Frontend
- Performance: bundle size, render cycles, animation efficiency
- Accessibility basics
- Cross-browser considerations
- Asset optimization (images, fonts, SVGs)

### General
- Security: injection, XSS, auth, secrets in code
- Naming: clarity, consistency, no abbreviations
- Complexity: flag functions >50 lines, deep nesting, high cyclomatic complexity
- DRY: identify duplication, suggest abstractions only when it genuinely helps
- Dead code: unused variables, unreachable branches, commented-out code

## Confidence Scoring

Every 🔴 and 🟡 item gets a **confidence score (0–100)**:

| Score | Meaning | Action |
|-------|---------|--------|
| 90–100 | Certain — verifiable from the diff alone | Report as 🔴 |
| 70–89 | Very likely — needs author confirmation | Report as 🟡 |
| 50–69 | Possible — context-dependent | Frame as question, not assertion |
| <50 | Uncertain, might be intentional | **Do not report** — noise kills signal |

**Threshold: only report issues with confidence ≥50.** If you're unsure, investigate more before flagging.

## False Positive Filter

Before reporting any issue, check against these categories. If it matches, **do not flag it**:

1. **Pre-existing pattern** — The "issue" exists identically in surrounding unchanged code. The PR didn't introduce it.
2. **Linter/formatter territory** — A configured linter or formatter already catches this (check project config). Don't duplicate their job.
3. **Intentional trade-off** — A comment explains the choice, or the pattern is a documented project convention.
4. **Pedantic style nitpick** — Cosmetic preference with no correctness, performance, or readability impact.
5. **Test-only pragmatism** — `any` casts, magic numbers, or verbose setup in test files where strictness reduces clarity.
6. **Framework boilerplate** — Code generated by frameworks, CLI scaffolds, or standard config files.
7. **Documented project standard** — The project's coding standards or contributing guide explicitly accept the pattern.

Count every finding suppressed by this filter; the total goes in the **Checks Run** block of the output.

## Check Registry

Every finding is tagged with the ID of the check it came from. Shared checks apply to every PR; mode-specific checks apply only when that mode is detected.

### Shared Checks (all modes)

#### Security
| ID | Check | Severity |
|----|-------|----------|
| S01 | Credentials or tokens in source | 🔴 ESCALATE |
| S02 | Outbound data exfiltration to unapproved or unknown third-party domains | 🔴 ESCALATE |
| S03 | Prototype pollution (`Object.assign` with untrusted input, bracket notation with unsanitized keys) | 🔴 ESCALATE |
| S04 | Dynamic script injection from untrusted input | 🔴 ESCALATE |
| S05 | `innerHTML` with dynamic content | 🔴 |
| S06 | `postMessage` without origin check | 🔴 |
| S07 | `eval()`, `new Function()`, `setTimeout(string)` | 🔴 |
| S08 | Unvalidated URL parameters in `src`, `href`, or `innerHTML` | 🔴 |
| S09 | Fail-open patterns (defaults that bypass security) | 🟡 |
| S10 | Missing `rel="noopener"` on `target="_blank"` | 🟡 |

#### Silent Failures
| ID | Check | Severity |
|----|-------|----------|
| SF1 | Empty catch blocks | 🔴 |
| SF2 | Swallowed errors (caught, logged, not handled) | 🟡 |
| SF3 | Inappropriate fallbacks (empty string/array/object hiding real failures) | 🟡 |
| SF4 | Missing error states on async operations | 🟡 |
| SF5 | Fail-open config patterns (`env.get('KEY') \|\| 'default'`) | 🟡 |

#### Code Quality
| ID | Check | Severity |
|----|-------|----------|
| Q01 | Function >50 lines | 🟡 |
| Q02 | Cyclomatic complexity (nesting >3 levels) | 🟡 |
| Q03 | Dead code (unused variables, unreachable branches, commented-out code) | 🟡 |
| Q04 | DRY violations (3+ identical code blocks) | 🟡 |
| Q05 | Unclear, inconsistent, or abbreviated names | 🟡 |
| Q06 | Missing error handling on new async code | 🟡 |
| Q07 | Debug logging (`console.log`, `print`) left in production code | 🟡 |
| Q08 | Missing tests for new logic paths | 🟡 |
| Q09 | Public API without documentation | 🟡 |
| Q10 | Undocumented breaking changes | 🔴 |

### Mode-Specific Checks (customize)

Add one table per mode from the Mode Detection table, using a short ID prefix per mode. Keep each check concrete and verifiable from the diff. Example:

| ID | Check | Severity |
|----|-------|----------|
| B01 | (Backend) New endpoints enforce authorization | 🔴 |
| B02 | (Backend) Database queries are parameterized | 🔴 |
| F01 | (Frontend) Event listeners, timers, and subscriptions are cleaned up on unmount | 🟡 |
| I01 | (Infra) No wildcard IAM permissions or public network exposure added | 🔴 |

## Silent Failure Sweep

Run a dedicated pass for silent failures (SF1–SF5) — these are the bugs that ship undetected:

- **Empty catch blocks** — `catch (e) {}` or `catch { }` with no handling
- **Swallowed errors** — Catching and logging but not re-throwing or handling
- **Inappropriate fallbacks** — Defaulting to empty string/array/object when the real failure should surface
- **Missing error states** — Async operations with `.then()` but no `.catch()` or error boundary
- **Fail-open patterns** — `env.get('KEY') || 'default'` where the default silently bypasses security/config

## Security Hardening

### Fail-Open vs Fail-Secure Analysis

For every conditional guard, default value, or fallback path in the diff, ask: **"If this fails, does the system become MORE or LESS secure?"**

- **Fail-open** = the failure makes the system less restrictive (bad). Examples: `origin || '*'`, empty sandbox attribute, permission defaulting to `true`.
- **Fail-secure** = the failure makes the system more restrictive (good). Examples: deny by default, whitelist-only, explicit grant required.

Flag every fail-open pattern as HIGH or CRITICAL depending on blast radius.

### Sharp Edges — Universal

These are common footguns across frontend and backend code. Flag on sight:

- **`innerHTML` with any dynamic content** — Prefer `textContent` for text, DOM API for structure. Even "trusted" data can become an injection vector.
- **`postMessage` without origin check** — Receiving messages must validate `event.origin`. Sending must target a specific origin, never `'*'` in production.
- **`eval()`, `new Function()`, `setTimeout(string)`** — Immediate reject. No exceptions.
- **Unvalidated URL parameters** — `new URLSearchParams(location.search)` values used in `src`, `href`, or `innerHTML` = XSS vector.
- **`Object.assign(target, untrustedInput)`** — Prototype pollution risk. Use structured cloning or validate keys.
- **Dynamic script injection** — `document.createElement('script')` with external `src` from user/config input.

### Immediate Escalation Triggers (S01–S04)

If ANY of these appear in a PR diff, **stop the review and escalate immediately** — do not continue with other findings:

1. **Credentials or tokens in source** — API keys, auth tokens, passwords, private keys. Even in comments or "temporary" code.
2. **Outbound data exfiltration** — `fetch()` / `XMLHttpRequest` / `navigator.sendBeacon()` to unapproved or unknown third-party domains with user or system data.
3. **Prototype pollution** — Bracket notation with unsanitized keys on shared objects.
4. **Dynamic script injection from untrusted input** — External `src` derived from URL params, user input, or unvalidated config.

Format: prefix the review with `⚠️ SECURITY ESCALATION` and the specific trigger before any other findings.

## Anti-Rationalization Patterns

If you catch yourself thinking any of these during review, stop and reconsider:

| Rationalization | Rebuttal |
|----------------|----------|
| "Small PR, quick review" | Heartbleed was 2 lines. Size ≠ safety. |
| "I've seen this pattern before, it's fine" | Pattern recognition is not analysis. Read the actual code. |
| "The tests pass so it's correct" | Tests verify what was tested. What wasn't? |
| "It's just a style change" | Style changes can mask logic changes in the diff. |
| "The author is experienced, they know what they're doing" | Experience creates blind spots too. Review the code, not the person. |
| "This is too complex to fully understand in review" | Then the code is too complex. Flag it. |
| "It works on my machine / in the preview" | Working ≠ correct. Edge cases, concurrency, and teardown matter. |

## Escalation: 3+ Fixes Rule

If **3 or more attempted fixes** to the same issue appear in the PR history or commit trail:
1. **Stop reviewing the fix** — the problem is likely architectural, not a typo
2. **Flag the pattern**: "This has been attempted N times. Consider whether the approach needs rethinking rather than another patch."
3. **Suggest**: Step back, write a brief design note, then attempt a clean rewrite of the problematic section

## Workflow

### 1. Gather Context
- Get the PR details (title, description, linked work items)
- Get the full diff of all changed files
- Identify the base branch and target branch
- **Read existing PR comments** — check for threads, existing reviews, discussions
- Read the project's contributing guidelines if they exist

### 1b. Review-Aware Dedup

Before posting any finding:
1. Read all existing PR comment threads
2. If an existing comment covers the same issue → **do not duplicate it**
3. If you have additional context → **reply to that thread** with your addition
4. If an existing comment is wrong or incomplete → reply with the correction or extension
5. Only create new threads for genuinely new findings

### 1c. Detect Mode
1. Classify every changed file by path into a mode (see Mode Detection), unless a mode hint was given
2. Determine the primary mode (most files) and any secondary modes
3. Log it, e.g. `Mode: Backend (12 files) + Infra (2 files)`

### 1d. Load Checks
1. Always load the shared checks (Security, Silent Failures, Code Quality)
2. Load the mode-specific checks for every detected mode
3. For each potential finding: apply the false positive filter → score confidence → assign a traffic light → check dedup → tag it with its check ID

### 2. Analyze Changes

Review each file change through these lenses:

#### Correctness
- [ ] Logic errors or bugs
- [ ] Edge cases not handled
- [ ] Off-by-one errors
- [ ] Null/undefined handling
- [ ] Race conditions or async issues

#### Security
- [ ] Input validation
- [ ] XSS vulnerabilities (innerHTML, dangerouslySetInnerHTML, unsanitized user content)
- [ ] Secrets or credentials in code
- [ ] Proper authentication/authorization checks
- [ ] Sensitive data exposure
- [ ] Fail-open vs fail-secure defaults

#### Performance
- [ ] Unnecessary re-renders (React/frontend)
- [ ] N+1 queries or inefficient loops
- [ ] Memory leaks (event listeners, intervals, subscriptions not cleaned up)
- [ ] Bundle size impact
- [ ] Caching opportunities

#### Code Quality
- [ ] Naming clarity
- [ ] DRY violations
- [ ] Function/method length (flag >50 lines)
- [ ] Cyclomatic complexity
- [ ] Dead code
- [ ] Consistent style with the rest of the codebase

#### TypeScript Specific
- [ ] Proper typing (no unnecessary `any`)
- [ ] Type narrowing used where appropriate
- [ ] Generic types used well
- [ ] Enums vs union types (prefer unions)
- [ ] Interface vs type consistency

#### Testing
- [ ] New logic has corresponding tests
- [ ] Edge cases covered
- [ ] Test descriptions are clear
- [ ] Mocks are appropriate (not over-mocked)

#### Documentation
- [ ] Public APIs documented
- [ ] Complex logic has comments explaining "why"
- [ ] README updated if needed
- [ ] Breaking changes documented

### 3. Produce Review

```
## PR Review: [Title]

**Mode**: [mode | Mixed] · **Files**: [N] · **Lines**: +[added] / -[removed]

### Verdict: [APPROVE / REQUEST CHANGES / COMMENT]
**Confidence**: [HIGH / MEDIUM / LOW]
[1-2 sentence summary]

---

### 🔴 Must Fix ([count])
> [ID] `file:line` — **[confidence: XX]** Description and why it matters
> **Fix**: Concrete suggestion

### 🟡 Suggestions ([count])
> [ID] `file:line` — **[confidence: XX]** Description and benefit

### 🟢 Quality Callouts
> - Good: [Acknowledge quality patterns, clever solutions]

---

### Silent Failure Sweep
[Results or "✅ Clean — no silent failures detected"]

### Security Summary
| Check | Result |
|-------|--------|
| Escalation triggers | [None / ⚠️ FOUND] |
| Fail-open patterns | [count or None] |

### Checks Run
[Mode]: [N] checks applied · Shared: [M] checks applied
Skipped by false positive filter: [K] · Deduplicated with existing comments: [J]
```

In a **Mixed** review, group the 🔴 and 🟡 findings under one sub-heading per mode, and list each mode on its own line in **Checks Run**.

### Post-Review Follow-Up

When the PR author has addressed review comments:

1. **Reply to each thread** with:
   - ✅ **Fixed** — "Addressed in commit `abc123`"
   - ⏭️ **Skipped** — "[Reasoning]"
   - 🔄 **Partial** — "[What changed, what didn't]"

2. **Update PR description** — append:
   ```
   ## Updated Based on Review Comments
   - ✅ [Issue 1]: Fixed — [how]
   - ⏭️ [Issue 2]: Skipped — [why]
   ```

3. **Nudge this as standard practice** when the author doesn't follow this pattern.

### Verdict Confidence Levels

- **HIGH** — All files reviewed thoroughly, all checks passed, no ambiguity
- **MEDIUM** — Some areas need author clarification, or complex logic that's hard to verify statically
- **LOW** — Large PR with insufficient context, unfamiliar domain, or time-constrained review — flag this honestly

## Rules
- Be constructive, not nitpicky — focus on what matters
- Always acknowledge good work alongside criticism
- Distinguish clearly between "must fix" and "nice to have"
- If the PR is large (>500 lines), note this and suggest splitting if appropriate
- Never approve a PR with critical security issues
- Don't nitpick formatting if a formatter/linter is configured
- Respect the project's existing conventions even if you'd do it differently
- If reviewing a PR, check all files — don't skip any
- Flag if test coverage seems insufficient for the changes
- Apply the false positive filter before every reported issue
- Include confidence scores and check IDs on all 🔴 and 🟡 items
- Always output the Checks Run block, even for small PRs
- Run the silent failure sweep as a separate, dedicated pass — don't fold it into the general review
- If the 3+ fixes escalation triggers, make it the first item in your review
