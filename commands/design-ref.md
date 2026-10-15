---
description: Load a brand's DESIGN.md reference from a local brand library
scope: design
triggers:
  - "when looking up a specific brand's design system"
  - "when needing brand-specific typography, color, shadow, or layout specs"
related:
  - design-principles (command)
---

# Command: /design-ref

Load a brand's DESIGN.md reference from a local brand library (sourced from awesome-design-md, 60+ brands).

## Arguments
- `$ARGUMENTS` — Required: brand name (e.g. `stripe`, `linear`, `nike`, `ferrari`). Case-insensitive. Use the filename without `.md`.

## When to use
- before building something inspired by a specific brand's design language
- during design critique when comparing against a known reference
- when a client says "make it feel like [brand]" and you need the actual specs
- when extracting typography, color, shadow, or layout patterns from a specific brand

## Instructions

1. **Load the brand file**:
   - Read `references/design-systems/{brand}.md`
   - The brand files are an **optional local reference** and are not vendored with this
     repo (only the synthesized `DESIGN-PRINCIPLES.md` is). Get them from the upstream
     library, [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md),
     and save each brand as `references/design-systems/{brand}.md`. If no brand files
     are present, say so, point to that source, and stop — do not fabricate brand specs.
   - If the brand name doesn't match a file, list the directory for the correct filename (e.g. `linear` → `linear.app.md`)
   - If the brand doesn't exist in the library, say so and suggest the closest match from the files present

2. **Present the key specs** (don't dump the whole file):
   - **Visual theme** — 1-2 sentence signature
   - **Color palette** — primary, accent, neutrals with hex values
   - **Typography** — font family, signature weight, tracking approach
   - **Depth system** — shadow philosophy (chromatic/flat/luminance/frost)
   - **Layout** — key spacing patterns, border radius, responsive approach
   - **Do's and Don'ts** — the most distinctive 3-4 rules

3. **Cross-reference with DESIGN-PRINCIPLES.md** when relevant:
   - Where does this brand sit in the weight-as-voice spectrum?
   - Which shadow school does it use?
   - What's its accent color discipline?

4. **If the user wants to go deeper**: offer to load the full file section by section, or pivot to `/design-critique` for comparison work.

## Examples
- `/design-ref stripe` — Load Stripe's design system specs
- `/design-ref nike` — Load Nike's radical flatness approach
- `/design-ref cursor` — Load Cursor's three-font warmth system
