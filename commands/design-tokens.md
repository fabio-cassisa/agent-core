---
description: Generate design tokens (CSS, Tailwind, SCSS, JSON) from brand colors
scope: design
triggers:
  - "when converting brand colors into usable code tokens"
  - "when generating CSS custom properties or Tailwind config from a palette"
related:
  - brand-audit (command)
  - brand-guide (command)
  - design-ref (command)
---

# Command: /design-tokens

Generate design tokens from brand colors in multiple output formats.

Uses `scripts/design-tokens.js` from the Design Studio toolkit. Produces CSS custom properties, Tailwind config, SCSS variables, JSON tokens, or all formats at once.

## Arguments
- `$ARGUMENTS` — Brand colors as named hex values, plus output format. Accepts flexible natural language input.

## When to use
- when setting up a new project's design system from brand colors
- when converting a DESIGN.md reference into code-ready tokens
- when a Figma export needs conversion to CSS/Tailwind
- after a `/brand-audit` to generate the token files

## Instructions

1. **Parse the input**:
   - Extract named colors: `--primary`, `--secondary`, `--accent`, `--dark`, `--light`
   - Extract format: `--format css|tailwind|scss|json|all` (default: `css`)
   - Extract optional spacing base: `--spacing-base 8`
   - Extract optional radii: `--radius-sm 4 --radius-md 8 --radius-lg 16`
   - If the user provides a brand name, load `/design-ref {brand}` first and extract colors

2. **Run the script**:
   ```bash
   cd {core_root}/scripts && \
   node design-tokens.js generate \
     --primary '#HEX' \
     --secondary '#HEX' \
     [--accent '#HEX'] \
     --format {format} \
     --output /path/to/output
   ```

   For all formats at once:
   ```bash
   node design-tokens.js generate \
     --primary '#HEX' --secondary '#HEX' \
     --format all \
     --output-dir /path/to/tokens/
   ```

   For Figma variable conversion:
   ```bash
   node design-tokens.js convert \
     --input figma-variables.json \
     --format css \
     --output tokens.css
   ```

3. **Default output path**: `{core_root}/artifacts/tokens/`

4. **After generation**:
   - Show a preview of the generated tokens (first 20-30 lines)
   - Confirm file(s) created with paths and sizes
   - If the user wants a visual guide too, suggest `/brand-guide`

## Examples
- `/design-tokens --primary '#3B82F6' --secondary '#10B981' --format css` — CSS custom properties
- `/design-tokens stripe --format tailwind` — Extract Stripe's colors, generate Tailwind config
- `/design-tokens --primary '#00C2B7' --format all --output-dir ./tokens` — All formats at once
- `/design-tokens convert figma-export.json --format css` — Convert Figma variables to CSS
