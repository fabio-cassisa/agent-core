---
description: Draft a professional email
scope: communication
triggers:
  - "when drafting a professional email"
  - "when writing to a client or teammate"
related:
  - email-draft (skill)
subtask: true
---

# Command: /email

Draft a professional email.

## Arguments
- `$ARGUMENTS` — Required: recipient and purpose. Examples:
  - `client update on project timeline`
  - `team announcement about new tool`
  - `manager request for time off`
  - `Italian formal to supplier about invoice`

## Instructions

1. **Load the email-draft skill** for the full workflow and formatting guidelines.

2. **Parse the arguments** to determine:
   - Who is the recipient (role/relationship)
   - What is the purpose
   - What language (default: English, detect from context like "Italian formal")
   - What tone (infer from recipient: client=professional, team=friendly, manager=professional)

3. **Ask for missing info** if needed:
   - Key points to include
   - Any specific deadline or call to action
   - Attachments to reference

4. **Draft the email** following the skill's format and language-specific guidelines.

5. **Present the draft** and offer to adjust tone, length, or language.

6. **Privacy check**: If the email content references sensitive data, flag it before finalizing.
