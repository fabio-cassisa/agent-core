---
description: Code review on a PR or files — auto-detects review mode from changed-file paths
scope: maintenance
triggers:
  - "when reviewing a pull request"
  - "when doing code review on files"
  - "when following up on addressed review comments"
related:
  - pr-review (skill)
subtask: true
---

# Command: /review

Trigger a structured code review on a PR or set of files.

## Arguments
- `$ARGUMENTS` — Required: PR number (e.g., `123`), PR URL, or file path(s) to review
- Optional mode hint: `--<mode>` (e.g. `--frontend`, `--backend`, `--infra`) — overrides auto-detection. Valid modes are the ones defined in the `pr-review` skill's Mode Detection table.
- Optional: `--follow-up` — switch to post-review follow-up mode (reply to existing review threads instead of running a new review)

## Instructions

1. **Load the PR Review skill** — use the `pr-review` skill for the full checklist and workflow.

2. **Identify the target**:
   - If a PR number/URL is given: Fetch the PR details, diff, and existing comment threads from the hosting platform (e.g. GitHub, GitLab, Azure DevOps) using whatever CLI or integration is available
   - If file paths are given: Read those files and review them in the context of the current repo

3. **Detect mode** (unless overridden by a mode hint):
   - Classify each changed file by path using the skill's Mode Detection table
   - One mode → single-mode review; 2+ modes → Mixed review with one section per mode
   - No match → shared checks only

4. **If `--follow-up` is set**:
   - Follow the skill's Post-Review Follow-Up workflow
   - Read all existing review comment threads
   - Reply to each thread: ✅ Fixed / ⏭️ Skipped (with reasoning) / 🔄 Partial
   - Update the PR description with an "Updated Based on Review Comments" section
   - Show the drafted replies and description update, and confirm before posting
   - Stop here — do not run a new review

5. **Execute the review** following the skill:
   - Gather context → detect mode → load checks → analyze → produce review
   - Use review-aware dedup: read existing comments first, don't duplicate them

6. **Output the structured review** in the traffic light format defined by the skill, including the Checks Run block.

7. **If the platform supports it**: Offer to post the review (or the follow-up replies) as PR comments. Ask first: "Want me to post this as a PR comment?"

8. Focus on substance — skip trivial formatting issues if a linter is configured.
