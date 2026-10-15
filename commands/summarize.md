---
description: Summarize files, PRs, threads, or content
scope: maintenance
triggers:
  - "when summarizing a file or PR"
  - "when getting a quick overview of content"
related:
  - review (command)
subtask: true
---

# Command: /summarize

Summarize a file, PR, thread, or any content.

## Arguments
- `$ARGUMENTS` — Required: file path, PR number/URL, or paste the content directly

## Instructions

1. **Identify the content type**:
   - **File path**: Read the file and summarize its purpose, structure, and key logic
   - **PR number/URL**: Fetch the PR diff and summarize what changed and why
   - **Pasted text**: Summarize the provided content
   - **URL**: Fetch the page and summarize it

2. **Produce the summary**:

```
## Summary: [Title/Source]

### TL;DR
[1-2 sentences — the absolute essence]

### Key Points
- [Point 1]
- [Point 2]
- [Point 3]

### Details
[Slightly expanded version if the content is complex]

### Notable
[Anything surprising, concerning, or particularly interesting]
```

3. **Adapt depth to content size**:
   - Small file (<100 lines): Brief summary, focus on purpose
   - Medium file (100-500 lines): Structure overview + key logic
   - Large file (>500 lines): Architecture summary, key functions/classes, dependencies
   - PR: What changed, why, impact assessment

4. Keep summaries **concise**. The whole point is to save time reading.
