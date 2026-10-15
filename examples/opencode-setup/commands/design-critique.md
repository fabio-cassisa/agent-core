---
description: Run a practical design critique on a visual reference or implemented creative
scope: design
triggers:
  - "when reviewing a design for quality and craft"
  - "when critiquing a visual reference or Figma target"
related:
  - design-inspect (skill)
---

# Command: /design-critique

Run a practical design critique on a visual reference, Figma target, or implemented creative.

This command is for **design judgment and implementation direction**, not pre-ship QA.

## Arguments
- `$ARGUMENTS` — Required: a screenshot path, visual reference, Figma URL/node, workbench project path, or short design description

## When to use
- before building from a design reference
- when a creative feels visually weak but not technically broken
- when feedback is subjective and the team needs sharper design judgment before coding more
- when implementation feels overcomplicated and needs a simpler visual/structural direction

## Instructions

1. **Identify the critique target**:
   - If given a Figma URL/node: run `/figma-inspect` first or load the `design-inspect` skill if you need structural interpretation.
   - If given image/screenshot paths: inspect the visuals directly.
   - If given a workbench project: inspect both the implementation and any linked design/reference if available.

2. **Critique in this order**:
   - hierarchy and composition
   - spacing, alignment, and proportion
   - typography and readability
   - colour / contrast / emphasis
   - motion or interaction direction (if relevant)
   - implementation simplicity: what should stay simple, what is overbuilt, what should be made more reusable or DRY

3. **Keep the critique practical**:
   - prefer 3-7 concrete findings over generic praise
   - mention what is working, but spend most time on changes that would materially improve the result
   - if the problem is really implementation complexity rather than visual design, say so directly
   - do not invent a full redesign unless the current direction is fundamentally weak
   - reference your design-principles document (e.g. `references/DESIGN-PRINCIPLES.md` in your config directory), if you keep one, for quality benchmarks — check shadow consistency, accent discipline, typography weight signature, and the quality tier (generic → competent → premium)

4. **Design bias**:
   - stronger design intent over safe/generic banner layouts
   - simpler implementation over ornamental abstraction
   - reusable patterns only where they genuinely reduce repetition
   - better design-to-build translation before adding more tools or motion

5. **Output format**:
   - `What works`
   - `Main issues`
   - `Implementation guidance`
   - `Suggested next pass`

6. If the user wants, follow the critique with a build or fix pass in the same session instead of stopping at analysis.
