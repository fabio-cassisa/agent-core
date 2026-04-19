---
name: craft-frontend
description: Design-first frontend skill — forces aesthetic direction before code, applies synthesized design principles, blocks generic AI output. Load when building web interfaces, pages, components, or doing frontend design critique.
scope: design
triggers:
  - "building a frontend interface, page, or component"
  - "design critique of a web implementation"
  - "the output looks generic or AI-generated"
related:
  - DESIGN-PRINCIPLES.md (reference)
---

# Skill: Craft Frontend

Build distinctive, production-grade frontend interfaces. This skill forces design thinking before implementation and applies synthesized design intelligence to block generic output.

---

## Phase 1: Design Direction (BEFORE any code)

Stop. Do not write code yet. Answer these:

1. **Purpose**: What does this interface solve? Who uses it?
2. **Tone**: Commit to ONE bold direction — brutally minimal, editorial, luxury, brutalist, organic, retro-futuristic, industrial, soft/pastel, art deco, maximalist. Not "clean and modern."
3. **Signature element**: What ONE thing will someone remember? A typeface? A shadow? A color? An interaction?
4. **Depth system**: Pick one from the decision framework:
   - Strong visual content (photos/renders) → **Radical Flatness**
   - Dark-mode, cold/technical → **Frost Borders**
   - Dark-mode, warm → **Luminance Stacking**
   - Light-mode → **Chromatic Shadows**
5. **Color temperature**: Warm neutrals, cold neutrals, or true neutral? Pick ONE. No mixing.
6. **Typography**: Which weight is the voice? How many fonts (max 3)? Any tracking adjustments?

State these decisions explicitly before proceeding.

---

## Phase 2: Anti-Slop Checklist

Before generating ANY frontend code, verify the design avoids these:

### Banned Defaults
- [ ] Inter, Roboto, Arial, or system-ui as the display font
- [ ] Purple gradients on white backgrounds
- [ ] `box-shadow: 0 2px 4px rgba(0,0,0,0.1)` as the only shadow
- [ ] `border-radius: 8px` on everything without intent
- [ ] `16px/1.5` body text without a conscious choice
- [ ] Rainbow or evenly-distributed accent colors (pick ONE accent, use surgically)
- [ ] Symmetric padding everywhere (asymmetry is a tool)
- [ ] Generic card grids with no rhythm variation

### Required Decisions
- [ ] Font choice has a reason (not "it's popular")
- [ ] Color palette has a temperature (warm/cold/neutral — stated)
- [ ] Shadow system is from ONE school (chromatic/flat/luminance/frost)
- [ ] Accent color appears on fewer elements than feels comfortable
- [ ] At least one spatial surprise (overlap, asymmetry, density shift, full-bleed break)

---

## Phase 3: Implementation

Build working code that executes the design direction with precision.

### Typography Rules
- **Weight is voice**: Pick ONE signature weight for display. Max 2-3 weights total.
- **Tracking**: Headlines can compress (negative). Body stays at 0. Dark backgrounds may expand (+0.3-0.5px).
- **Font count**: 1 font = monolithic. 2 = display+body. 3 = editorial. 4+ = hierarchy problem.
- **Dark mode adjustments** (not optional): Reduce weight by 50-100. Increase letter-spacing by 0.2-0.5px. Never pure white on pure black.

### Color Rules
- **Single-accent discipline**: One hue, used less than feels right. Everywhere = background = powerless.
- **Achromatic foundation**: Start with greys. Add color only where it earns attention.
- **One temperature**: All neutrals share the same undertone. Mixing warm and cold creates undiagnosable dissonance.

### Layout Rules
- **Compression within, expansion between**: Elements tight internally, generous section gaps.
- **Text max ~72ch**. Marketing heroes 1200-1400px. Dashboards 1440-1600px.
- **Section rhythm**: Alternate density. Never sustain the same density for more than 2 sections.

### Depth Rules
- One depth philosophy. Don't mix shadows AND borders AND gradients.
- If using dark mode: luminance stacking or frost borders > drop shadows.

### Motion Rules
- Animation guides attention, not performs. One orchestrated page-load with staggered reveals beats scattered micro-interactions.
- CSS-only where possible. JS animation libraries for complex sequences only.

---

## Phase 4: Quality Gate

Self-check against the quality tiers before delivering:

| | Generic (reject) | Competent (iterate) | Premium (ship) |
|---|---|---|---|
| Typography | System font, bold/regular | Chosen font, 2-3 weights | Weight signature, tracking system, optical sizing |
| Color | Accent everywhere | Intentional palette | Single accent, achromatic foundation |
| Depth | Default box-shadow | Consistent system | One philosophy throughout |
| Layout | 12-col grid, done | Section rhythm | Compression/expansion, cinematic rhythm |

**Target is always Premium.** If any row reads "Competent," iterate before delivering.

---

## Deep Reference

For detailed principles (shadow CSS values, brand examples, optical sizing, component patterns), consult `DESIGN-PRINCIPLES.md` in the design-systems reference directory. This skill is the actionable layer; that document is the knowledge base.
