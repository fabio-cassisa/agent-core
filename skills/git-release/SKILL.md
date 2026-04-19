---
name: git-release
description: Semantic versioning, changelog generation, and release workflow — version bumps, release notes from PRs, tag management.
scope: release
triggers:
  - "when creating a release"
  - "when bumping versions"
  - "when generating changelogs or release notes"
related:
  - pr-review (skill)
---

# Skill: Git Release

Use this skill when the user asks to create a release, bump a version, generate a changelog, tag a version, or manage pre-releases.

## Workflow

### 1. Pre-Flight Checks
- Verify the working tree is clean (no uncommitted changes)
- Identify the version source: `package.json`, `version.ts`, `Cargo.toml`, `pyproject.toml`, or other
- Read the current version
- Identify the last release tag (latest `v*` tag, or ask the user)
- Check the current branch — warn if releasing from a non-default branch unless intentional

### 2. Determine Version Bump

Analyze commits since the last tag using conventional commits:

| Prefix | Bump | Example |
|--------|------|---------|
| `fix:` | Patch | `fix: handle null response` |
| `feat:` | Minor | `feat: add export to PDF` |
| `BREAKING CHANGE:` or `!:` | Major | `feat!: redesign API surface` |
| `chore:`, `docs:`, `test:`, `ci:` | No bump (include in changelog) | `docs: update README` |

Decision order:
1. If the user specifies a version explicitly → use that
2. If commits contain breaking changes → major
3. If commits contain features → minor
4. If only fixes/chores → patch
5. **Always confirm** the version bump with the user before proceeding

#### Pre-Release Versions
For pre-releases, append a pre-release identifier:
- `X.Y.Z-alpha.N` — early development, unstable
- `X.Y.Z-beta.N` — feature-complete, testing
- `X.Y.Z-rc.N` — release candidate, final validation

When bumping a pre-release: increment the N counter, not the version numbers.

### 3. Generate Changelog

- Collect all commits since the last release tag
- Group by type: **Breaking Changes**, **Features**, **Bug Fixes**, **Other**
- Include commit hash (short) and PR number if available
- Prepend to `CHANGELOG.md` (create if it doesn't exist)
- Preserve existing changelog content below the new entry

#### Changelog Format

```markdown
# Changelog

## [X.Y.Z] - YYYY-MM-DD

### Breaking Changes
- Description (#PR, hash)

### Features
- Description (#PR, hash)

### Bug Fixes
- Description (#PR, hash)

### Other
- Description (#PR, hash)
```

#### Release Notes (for hosting platforms)
Also generate a condensed release notes version suitable for GitHub Releases, GitLab Releases, or similar:
- Skip the file header
- Use bullet points, no tables
- Highlight breaking changes prominently
- Include migration notes for breaking changes if the user provides them

### 4. Update Version Files

- Update primary version source (`package.json`, etc.)
- If `package-lock.json` exists, run `npm install --package-lock-only` to sync
- Check for other files that reference the version:
  - README badges
  - Docker compose files
  - Helm charts (`Chart.yaml`, `values.yaml`)
  - Documentation headers
- **Monorepo awareness**: If the project has multiple `package.json` files, ask the user which packages to bump. Don't assume all packages share the same version.

### 5. Commit and Tag

- Stage all changed files (CHANGELOG, version files)
- Commit with message: `chore(release): vX.Y.Z`
- Create an annotated git tag: `vX.Y.Z` with the changelog entry as the tag message
- **Do NOT push** unless the user explicitly asks

### 6. Post-Release

- Show a summary:
  ```
  Released vX.Y.Z
  - Version bumped in: [list of files]
  - Changelog updated: CHANGELOG.md
  - Tag created: vX.Y.Z
  - Commits included: N
  ```
- Remind the user to push: `git push && git push --tags`
- If the hosting platform supports it, offer to create a PR for the release branch or a platform Release with the release notes

## Branch Strategies

Adapt to the project's branching model:

| Model | Release From | Tag On | Notes |
|-------|-------------|--------|-------|
| **Trunk-based** | `main` | `main` | Most common. Tag directly on main. |
| **Git Flow** | `release/*` | `main` (after merge) | Create release branch, bump version, merge to main, tag. |
| **Feature branch** | `main` | `main` | Same as trunk-based, features merged via PRs. |

If unsure, default to trunk-based.

## Rules
- Never force push
- Never push without explicit permission
- Always confirm the version bump before making changes
- If there are uncommitted changes, warn the user and stop
- Respect existing changelog formatting if a CHANGELOG.md already exists
- Don't include merge commits in the changelog (they're noise)
- If a tag for the target version already exists, warn and stop
- For monorepos, always clarify scope before bumping
