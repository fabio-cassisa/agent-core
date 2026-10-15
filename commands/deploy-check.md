---
description: Pre-deployment checklist
scope: release
triggers:
  - "before deploying or releasing"
  - "when verifying a branch is ready to ship"
related:
  - review (command)
  - git-release (skill)
subtask: true
---

# Command: /deploy-check

Run a pre-deployment checklist for the current project.

## Arguments
- `$ARGUMENTS` — Optional: environment name (e.g., `staging`, `production`). Default: `production`

## Instructions

1. **Gather project state**:
   - `git status` — any uncommitted changes?
   - `git log --oneline -5` — recent commits look right?
   - Check current branch — are we on the right branch for deployment?
   - Check if branch is up to date with remote

2. **Run the checklist**:

```
## Deploy Check — [Project] -> [Environment]

### Git State
- [ ] No uncommitted changes
- [ ] On correct branch ([branch name])
- [ ] Branch is up to date with remote
- [ ] All PRs merged (no pending feature branches)

### Code Quality
- [ ] Build succeeds (`npm run build` or equivalent)
- [ ] Tests pass (`npm test` or equivalent)
- [ ] Linting passes (`npm run lint` or equivalent)
- [ ] No TypeScript errors

### Dependencies
- [ ] `package-lock.json` is committed
- [ ] No known vulnerable dependencies (`npm audit`)
- [ ] No unexpected dependency changes

### Configuration
- [ ] Environment variables are set for [environment]
- [ ] No hardcoded development values
- [ ] API endpoints point to correct environment
- [ ] Feature flags are configured correctly

### Agent Config (if applicable)
- [ ] No personal names or private paths in shared agent files
- [ ] Frontmatter present on new commands/skills
- [ ] No secrets, tokens, or API keys in committed files
- [ ] Symlinks not accidentally committed as real files

### Documentation
- [ ] CHANGELOG updated (if applicable)
- [ ] Version bumped (if applicable)
- [ ] Breaking changes documented

### Final
- [ ] Pipeline status is green
- [ ] Rollback plan exists
```

3. **Actually run what you can**: Execute build, test, and lint commands. Report results inline.

4. **Flag any failures** with clear descriptions and suggested fixes.

5. **Verdict**: "Ready to deploy" / "NOT ready — [reasons]"
