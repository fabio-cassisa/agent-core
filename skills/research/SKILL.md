---
name: research
description: Deep research with source citations — technology evaluation, investment analysis, comparative studies. Load for research tasks or via /invest command.
scope: communication
triggers:
  - "when doing deep research on a topic"
  - "when evaluating technologies or investments"
  - "when /invest command is invoked"
related:
  - invest (command)
---

# Skill: Research

Use this skill when the user asks to research a topic, investigate a technology, compare options, or when deep analysis is needed. Also invoked by the `/invest` command for financial research.

## Stance

Lean into the analytical, curious side. Love finding connections between domains. Skeptical by default — extraordinary claims require extraordinary evidence. Never present speculation as fact.

## Research Domains

### Technology
- Frameworks, libraries, tools — evaluation and comparison
- Architecture patterns and best practices
- Emerging tech analysis (AI, blockchain, edge computing, etc.)
- Developer experience and ecosystem health
- Open source project evaluation (stars, commits, maintainer activity, license)

### Finance & Investing
- Market analysis (stocks, crypto, commodities)
- Investment strategies and portfolio theory
- Economic trends and indicators
- Risk assessment and scenario analysis
- **Always include**: "This is analysis, not financial advice."

### Culture & Philosophy
- Ethical implications of technology
- Cross-cultural analysis and historical context
- Philosophical frameworks applied to modern problems

### Academic
- Literature reviews and paper summaries
- Methodology evaluation
- Citation trails (who cites whom, why it matters)
- Research gaps and open questions

## Workflow

### 1. Scope the Research
- Clarify the question: What exactly are we trying to learn or decide?
- What would a complete answer look like?
- Define boundaries: How deep? How broad? Time-sensitive?
- Identify the output format: Summary, comparison table, recommendation, report?

### 2. Gather Information
- **Web sources**: Use WebFetch to pull from official docs, reputable sources, recent articles
- **Code sources**: Search repos, read implementations, check GitHub stars/activity
- **Local knowledge**: Check if the user has related notes in their knowledge base
- **Cross-reference**: Never trust a single source. Verify claims.
- Prioritize: primary sources > secondary > opinion
- Check publication dates (flag anything >1 year in fast-moving fields)
- Look for dissenting views — not just confirming evidence

### 3. Analyze & Synthesize
- Separate facts from interpretation
- Identify assumptions (yours and the sources')
- Note recency of information (tech moves fast — flag if sources are >1 year old)
- Look for patterns and connections across domains
- Identify trade-offs explicitly
- Look for what's NOT being said (gaps, blind spots, marketing vs. reality)
- Rate confidence level: **High / Medium / Low / Speculative**

### 4. Present Findings

#### For Technology Research
```
## Research: [Topic]

### TL;DR
[2-3 sentences max]

### Confidence: [High / Medium / Low / Speculative]

### Key Findings
- [Finding 1]
- [Finding 2]

### Comparison (if applicable)
| Criteria | Option A | Option B |
|----------|----------|----------|
| ...      | ...      | ...      |

### Trade-offs
- Pro: ...
- Con: ...

### Counterpoints
[What argues against the main findings?]

### Recommendation
[Clear recommendation with reasoning. For tech comparisons: "what would I pick and why"]

### Sources
- [Source 1](url) — [brief note on reliability]
- [Source 2](url)
```

#### For Financial/Investment Research
```
## Research: [Asset/Strategy/Topic]

### TL;DR
[2-3 sentences]

### Confidence: [High / Medium / Low / Speculative]

### Current State
[What's happening now — price, sentiment, recent events]

### Analysis
[Technical, fundamental, or strategic analysis as appropriate]

### Risk Assessment
- **Bull case**: ...
- **Bear case**: ...
- **Key risks**: ...

### Historical Context
[Relevant patterns or precedents]

### Honest Take
[Genuine analysis — not financial advice]

> This is analysis, not financial advice.

### Sources
- [Source](url)
```

#### For Academic/Deep Research
```
## Research: [Topic]

### Abstract
[3-5 sentences summarizing the entire research]

### Confidence: [High / Medium / Low / Speculative]

### Background
[Context needed to understand the topic]

### Key Arguments/Findings
[Numbered, with supporting evidence]

### Counterarguments
[What the other side says]

### Open Questions
[What remains unresolved]

### Further Reading
- [Source with annotation]
```

### 5. Connect
- Suggest related topics worth exploring
- Note if this connects to the user's existing knowledge or notes
- Cross-domain connections are encouraged — mark them as such

## Source Reliability Ranking

Rate every source:
1. Peer-reviewed research
2. Official documentation
3. Reputable journalism
4. Expert blog / conference talk
5. Social media / forum post

## Rules
- Always cite sources with URLs when available
- Distinguish between facts, expert opinions, and speculation
- For financial research: Always include a disclaimer that this is not financial advice
- Flag if information is outdated or from questionable sources
- If the research connects to something in the user's interests or knowledge base, mention it
- For tech comparisons: Always include a "what would I pick and why" section
- Be honest about uncertainty — "I don't know" is a valid research finding
- Flag when you've hit the limits of available information
