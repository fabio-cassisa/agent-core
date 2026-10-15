---
description: Load synthesized design principles for critique, building, or reference
scope: design
triggers:
  - "when needing cross-cutting design intelligence"
  - "when checking design quality against premium standards"
related:
  - design-ref (command)
  - design-critique (command)
---

# Command: /design-principles

Load the synthesized Design Principles reference — cross-cutting design intelligence distilled from 15 Tier 1 brands.

## Arguments
- `$ARGUMENTS` — Optional: a specific section to focus on. One of:
  - `typography` — weight signatures, tracking systems, optical sizing, font count
  - `shadows` or `depth` — 4 shadow schools + decision framework
  - `color` — single-accent discipline, achromatic foundations, warm/cold neutrals
  - `dark-mode` — native vs applied, mandatory typography adjustments
  - `layout` — compression/expansion, content widths, section rhythm
  - `components` — border radius, buttons, cards
  - `rules` — do's and don'ts (including ad-specific)
  - `quality` — agent quality tiers (generic → competent → premium)
  - If omitted: load the full principles file

## When to use
- before starting any design work to calibrate quality expectations
- during critique to check specific patterns (e.g. "is this shadow system consistent?")
- when building UI to pick the right depth system, typography approach, or color strategy
- when reviewing agent-generated design output against the premium tier checklist

## Instructions

1. **Load the relevant section(s)** from `references/design-systems/DESIGN-PRINCIPLES.md`:
   - If a section argument is given, load only that section
   - If no argument, load the full file but present a brief summary first before details
   - The file ships with this repo. If it is absent from your setup, say so and fall back
     to general design fundamentals — do not invent quoted principles from a file you
     cannot read.

2. **Apply contextually**:
   - If the user is in a critique flow: use the principles as the evaluation framework
   - If the user is building: use them as the design decision guide
   - If the user is comparing brands: cross-reference with `/design-ref {brand}`

3. **Always highlight the quality tier check** (§8):
   - Generic → Competent → Premium
   - The target is always premium. If the output reads as "competent," iterate.

## Examples
- `/design-principles` — Load full principles overview
- `/design-principles shadows` — Load just the shadow/depth philosophy + decision framework
- `/design-principles typography` — Load weight-as-voice, tracking systems, font count discipline
- `/design-principles quality` — Load the agent quality tiers checklist
