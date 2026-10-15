---
description: Release a subsystem (version bump + changelog + tag + propagation)
subtask: true
---

# Command: /release

Orchestrated release workflow for any T3-target subsystem. Handles version bump,
changelog generation, git tagging, downstream propagation, and announcements.

## Arguments
- `$ARGUMENTS` — Required: subsystem ID (`core-engine`, `workbench`, or `sidecar`), optionally followed by version bump type (`patch`, `minor`, `major`) or explicit version (`2.1.0`).

Examples:
```
/release sidecar              → auto-detect bump from commits
/release sidecar minor        → force minor bump
/release core-engine 1.0.0    → explicit version
```

## Prerequisites

- Load the **git-release** skill for the base semver/changelog/tag workflow
- Working tree must be clean (`git status --porcelain` returns empty)
- Must be on the `main` branch (warn if not, allow override)

## Instructions

### 1. Parse and validate

1. Extract subsystem ID and optional version/bump from `$ARGUMENTS`
2. Load release config from `core/release/release-config.ts`:
   - Import `getReleaseConfig(subsystemId)` to get version source, tag format, changelog path, etc.
3. If subsystem ID is invalid, show valid options and stop
4. Verify working tree is clean — if not, warn and stop

### 2. Determine version

1. Read current version from the version source:
   - `package-json` type: read `package.json` field
   - `version-file` type: read the `VERSION` export from the `.ts` file
2. If explicit version given → use it
3. If bump type given (patch/minor/major) → apply to current version
4. If neither → analyze commits since last tag matching the subsystem's tag format:
   - `feat:` → minor, `fix:` → patch, `BREAKING CHANGE:` or `!:` → major
   - If no matching tag exists, suggest `0.1.0` → `0.2.0` or ask
5. **Confirm** the version bump with the user before proceeding

### 3. Update version source

1. For `package-json`: update the version field in `package.json`
   - Run `npm install --package-lock-only` if `package-lock.json` exists
2. For `version-file`: update the `VERSION` export in the `.ts` file

### 4. Generate changelog entry

1. Collect commits since the last matching tag (or all commits if first release)
2. Group by type: Breaking Changes, Features, Bug Fixes, Other
3. Prepend entry to the subsystem's CHANGELOG.md:
   ```markdown
   ## [X.Y.Z] - YYYY-MM-DD

   ### Breaking Changes
   - Description (hash)

   ### Features
   - Description (hash)

   ### Bug Fixes
   - Description (hash)
   ```
4. Skip merge commits and `chore(release):` commits
5. Preserve existing CHANGELOG content below the new entry

### 5. Commit and tag

1. Stage all changed files (version source, CHANGELOG, package-lock if applicable)
2. Commit with the subsystem's commit format (e.g., `chore(release): v1.0.0`)
3. Create annotated git tag using the subsystem's tag format (e.g., `v1.0.0`, `creative-dist-v2.1.0`)
4. **Do NOT push** unless the user explicitly asks

### 6. Run propagation checklist

1. Load checklist from `core/release/propagation.ts`:
   - Import `getPropagationChecklist(subsystemId)`
2. Walk through each step:
   - **`verify`** steps: Check the condition (file exists, content matches). Report pass/fail.
   - **`automated`** steps: Run the command. Report output and exit code.
   - **`manual`** steps: Show the instruction. Mark as "pending human action".
3. Display the full checklist with completion status:
   ```
   ## Propagation Checklist — sidecar

   - [x] [?] CHANGELOG.md has entry for this version
   - [x] [?] version.ts matches the tag
   - [ ] [*] Create PR in the team repo
   - [x] [?] Sidecar README is current
   - [x] [?] Working tree is clean
   - [ ] [*] Announce in #team-creative
   - [ ] [*] Announce via Telegram
   - [ ] [*] Confirm the team-repo PR merged

   Legend: > automated · ? verify · * manual
   ```

### 7. Summary

Show a final summary:
```
Released [subsystem] v[version]

  Version bumped in: [file path]
  Changelog updated: [changelog path]
  Tag created:       [tag]
  Commits included:  [N]
  Propagation:       [X/Y] steps completed, [Z] pending manual action

  Next: git push && git push --tags
```

## Edge Cases

- **First release** (no prior tags): Use all commits. Suggest version based on current state.
- **No commits since last tag**: Warn "nothing to release" and stop unless user forces.
- **Sidecar release**: The vendor step copies files to an external repo. If the team repo isn't checked out, the automated step will fail — show the error clearly and continue with remaining manual steps.
- **Workbench release**: If `workbench/version.ts` doesn't exist yet, create it with the initial version.

## Rules

- Never force push
- Never push without explicit permission
- Always confirm the version bump before making changes
- If there are uncommitted changes, stop
- Respect existing CHANGELOG formatting
- Don't include merge commits in the changelog
