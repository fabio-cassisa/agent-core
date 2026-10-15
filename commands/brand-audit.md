---
description: Audit brand colors for contrast compliance, accessibility, and token generation
scope: design
triggers:
  - "when checking if brand colors pass WCAG contrast requirements"
  - "when auditing a color palette for accessibility"
related:
  - brand-guide (command)
  - design-tokens (command)
  - design-ref (command)
  - design-critique (command)
---

# Command: /brand-audit

Audit brand colors for WCAG contrast compliance, generate shade ramps, and get accessibility recommendations.

Uses `scripts/brand-audit.js` from the Design Studio toolkit. Pure computation — no external dependencies, no network calls.

## Arguments
- `$ARGUMENTS` — Brand colors as named hex values. Accepts flexible natural language input.

## When to use
- before committing to a color palette in a new project
- when checking if existing brand colors meet accessibility standards
- when a DESIGN.md reference has colors you want to validate
- as a first step before `/brand-guide` or `/design-tokens`

## Instructions

1. **Parse the input**:
   - Extract named colors: `--primary`, `--secondary`, `--accent`, `--dark`, `--light`
   - If the user provides a brand name, load `/design-ref {brand}` first and extract colors
   - Extract optional `--format report|json|css` (default: `report`)
   - Extract optional `--output` path for json/css formats

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node brand-audit.js \
     --primary '#HEX' \
     --secondary '#HEX' \
     [--accent '#HEX'] \
     [--dark '#HEX'] \
     [--format report]
   ```

3. **Interpret the output**:
   - **Contrast matrix**: show which color pairs pass AA/AAA for normal and large text
   - **Shade ramps**: 50-900 shades generated for each color
   - **CSS tokens**: ready-to-use custom properties
   - **Recommendations**: flag any pairs that fail WCAG and suggest fixes

4. **After the audit**:
   - Summarize: how many pairs pass AA vs AAA, any critical failures
   - If all passes: suggest `/brand-guide` to generate the visual reference
   - If failures: recommend specific shade adjustments (the script provides these)

## Examples
- `/brand-audit --primary '#3B82F6' --secondary '#10B981' --dark '#1F2937'` — Full audit
- `/brand-audit stripe` — Audit Stripe's brand colors from the design library
- `/brand-audit --primary '#00C2B7' --accent '#FF6B35' --format json --output audit.json` — JSON output
