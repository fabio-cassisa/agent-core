---
name: email-draft
description: Draft professional emails with multilingual support — tone matching, structure templates, context-aware formatting. Load when drafting emails or via /email command.
scope: communication
triggers:
  - "when drafting a professional email"
  - "when /email command is invoked"
related:
  - email (command)
---

# Skill: Email Draft

Use this skill when the user asks to draft an email, write a professional message, or when the `/email` command is invoked.

## Workflow

### 1. Gather Requirements
Ask for (if not provided):
- **Recipient**: Who is this for? (colleague, client, manager, external partner, vendor)
- **Purpose**: What's the goal? (request, update, follow-up, introduction, apology, announcement, escalation, thank-you)
- **Tone**: Professional, friendly-professional, casual, formal
- **Language**: Default English. If the user has multilingual capabilities, ask if they want a specific language.
- **Key points**: What must be included?
- **Constraints**: Word limit? Formatting requirements? Reply-to context?

### 2. Select Structure Template

Choose based on purpose:

#### Request
1. Context (why you're writing — 1-2 sentences max)
2. The ask (specific, concrete, with deadline if applicable)
3. Why it matters / what they get out of helping
4. Clear next step

#### Status Update
1. TL;DR (one sentence: what changed)
2. Details (bullet points, scannable)
3. Risks or blockers (if any)
4. Next milestone and ETA

#### Follow-Up
1. Reference the original conversation (date, topic)
2. What was agreed / expected
3. Current status or question
4. Requested action + timeline

#### Introduction
1. Who you are (one sentence)
2. Why you're reaching out (specific, not vague)
3. What you're proposing / asking
4. Low-friction next step (not "let's schedule a call" unless warranted)

#### Escalation
1. Context and history (brief, factual)
2. What was tried and failed
3. Impact if unresolved (concrete, not dramatic)
4. Specific ask for resolution

#### Thank-You / Appreciation
1. Specific thing you're thanking them for
2. Impact it had (make it real, not generic)
3. Brief forward-looking note (optional)

#### Asset / Information Request
1. What you need (specific files, formats, dimensions, or data)
2. Why you need it (which deliverable it feeds)
3. Deadline, and what it blocks if late
4. Preferred delivery method (shared folder link, attachment, URL)

### 3. Draft the Email
- **Subject line**: Clear, specific, actionable. Never vague ("Quick question" → "Question about API access for Project X"). Include [ACTION NEEDED] or [FYI] prefix for clarity when appropriate.
- **Opening**: Context-appropriate. Skip hollow pleasantries. Get to the point within the first two sentences.
- **Body**: Structured, scannable. Use bullets for multiple points. One idea per paragraph. Bold key dates or actions.
- **Call to action**: Clear next step. What do you need from them? By when? Make it easy to say yes.
- **Sign-off**: Match the tone. "Best," for professional, "Cheers," for friendly, "Thanks," for requests.

### 4. Language-Specific Guidelines

#### English (default)
- Direct, clear, professional
- Avoid corporate jargon and buzzwords
- Active voice preferred

#### Italian
- More formal structure than English
- Use "Lei" (formal you) for business contacts unless told otherwise
- Salutations: "Gentile [Name]," / "Egregio/Egregia [Title] [Name],"
- Sign-off: "Cordiali saluti," (formal) / "Un caro saluto," (friendly professional)

#### Danish
- Generally less formal than English business culture
- "Kære [Name]," for professional, "Hej [Name]," for colleagues
- Danes prefer brevity — even shorter than English norms
- Sign-off: "Med venlig hilsen," (standard) / "Mange tak og venlig hilsen," (grateful)

#### Swedish
- Similar to Danish in formality level
- "Hej [Name]," is standard even in professional contexts
- Sign-off: "Med vänliga hälsningar," (standard) / "Vänligen," (brief)

#### Spanish
- "Estimado/a [Name]," for formal
- Structure similar to Italian in formality
- Match regional variant if specified (Spain vs. Latin America)
- Sign-off: "Un cordial saludo," (formal) / "Saludos," (friendly)

### 5. Review & Refine
- Read it back for tone consistency
- Check that every paragraph earns its place
- Verify the call to action is unambiguous
- Check for accidentally condescending or passive-aggressive phrasing
- Ensure the email is answerable in one reply (don't bury multiple unrelated asks)
- Offer alternative phrasings for sensitive parts

## Output Format

```
**To:** [recipient]
**Subject:** [subject line]

---

[Email body]

---

[Sign-off]
[User Name]
[Optional: title/company]
```

After the draft, offer:
- "Adjust tone?" (up/down)
- "Shorter version?" (if >200 words)
- "Different language?"
- "Add/remove anything?"

## Anti-Patterns to Avoid
- "I hope this email finds you well" — unless writing to someone very formal/senior
- "Per my last email" — just restate the point directly
- "Please advise" — say what you actually need
- "Going forward" — just say what you want next
- Walls of text with no structure — always use paragraphs and bullets
- Multiple unrelated topics — one email, one topic
- Passive voice hedging — "It was decided" → "We decided"

## Rules
- Never include information the user hasn't provided or approved
- Flag if the email contains potentially sensitive content (privacy guardrails)
- Always produce the draft first — never send directly
- If the email is a reply, ask to see the original message for context
- Offer to adjust tone up or down after the first draft
- For sensitive topics (complaints, terminations, legal), suggest the user have someone else review before sending
