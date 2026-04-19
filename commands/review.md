---
description: Code review on a PR or files
subtask: true
---

# Command: /review

Trigger a structured code review on a PR or set of files.

## Arguments
- `$ARGUMENTS` — Required: PR number (e.g., `123`), PR URL, or file path(s) to review

## Instructions

1. **Load the PR Review skill** — use the `pr-review` skill for the full checklist and workflow.

2. **Identify the target**:
   - If a PR number/URL is given: Fetch the PR diff from the hosting platform (GitHub, GitLab, Azure DevOps, etc.)
   - If file paths are given: Read those files and review them in the context of the current repo

3. **Execute the full review** following the pr-review skill's checklist:
   - Correctness, Security, Performance, Code Quality, TypeScript, Testing, Documentation

4. **Output the structured review** in the format defined by the skill.

5. **If the platform supports it**: Offer to post the review as a PR comment. Ask first: "Want me to post this as a PR comment?"

6. Focus on substance — skip trivial formatting issues if a linter is configured.
