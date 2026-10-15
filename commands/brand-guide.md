---
description: Generate a multi-page PDF brand guideline from brand colors
scope: design
triggers:
  - "when creating a brand reference PDF from color values"
  - "when a client needs a visual brand guide document"
related:
  - brand-audit (command)
  - design-tokens (command)
  - design-ref (command)
---

# Command: /brand-guide

Generate a multi-page PDF brand guideline document from brand colors.

Produces a 6-page PDF: cover, color swatches, shade ramps, contrast matrix, typography samples, and usage recommendations. Uses `scripts/brand-guide.js` from the Design Studio toolkit.

## Arguments
- `$ARGUMENTS` — Brand colors as named hex values, plus optional brand name. Accepts flexible natural language input.

## When to use
- when a project needs a shareable brand reference document
- when extracting colors from a DESIGN.md reference and turning them into a deliverable
- after a `/brand-audit` to produce a visual companion PDF
- when a client says "can you make me a brand guide?"

## Instructions

1. **Parse the input**:
   - Extract named colors: `--primary`, `--secondary`, `--accent`, `--dark`, `--light`
   - Extract optional `--name` (brand name) and `--tagline`
   - Extract optional `--heading-font` and `--body-font`
   - If the user provides a brand name from the Design Intelligence Library, load `/design-ref {brand}` first and extract the colors from it

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node brand-guide.js \
     --primary '#HEX' \
     --secondary '#HEX' \
     [--accent '#HEX'] \
     [--dark '#HEX'] \
     [--name 'Brand Name'] \
     [--tagline 'Tagline'] \
     [--heading-font FontName] \
     [--body-font FontName] \
     --output /path/to/output.pdf
   ```

3. **Default output path**: `{core_root}/artifacts/brand-guide-{name}.pdf`
   - If no name given, use `brand-guide-{timestamp}.pdf`

4. **After generation**:
   - Confirm the PDF was created and its page count
   - Offer to open it: `open /path/to/output.pdf`
   - If the user wants tokens too, suggest `/design-tokens` as a follow-up

## Examples
- `/brand-guide --primary '#3B82F6' --secondary '#10B981' --name "Acme Corp"` — Generate a brand guide PDF
- `/brand-guide stripe` — Extract Stripe's colors from the design library, then generate a guide
- `/brand-guide --primary '#00C2B7' --dark '#0A1628' --accent '#FF6B35' --heading-font Montserrat` — Guide with custom fonts
